# Ronda 1 · Comparador: qué le falta al juego frente a los grandes del género
Versión mirada: 0.99.516 (copia estable). 3 sesiones de navegador y 2 búsquedas en internet.
Marcas: [captura] visto en pantalla en una ciudad montada con el guion, no jugada desde cero · [medido] calculado con el propio código del juego · [código] leído · [idea] propuesta mía, números por ajustar.
Los archivos están en `src/`. Las capturas, en `E/com_*.png`. Lo que digo de los otros juegos es de conocimiento propio salvo donde pongo fuente.

## Lo que ya está bien (no tocar)
- Desglose de cada recurso por minuto, «de dónde sale y en qué se va» (`juego/desglose.ts`, `main.ts:9762`).
- «Qué hago ahora», con lo más urgente primero y botón que lleva al sitio (`juego/ahora.ts`).
- Vista previa al colocar: en verde lo bueno, en rojo lo malo, y las casas que ganan un servicio (`juego/balance.ts:127`, `main.ts:12041`).
- 8 mapas de información (`juego/mapasInfo.ts:9`), ficha de producción con sus porcentajes, Árbol del Saber con consejos, informes de batalla con quién mató a los tuyos.
Conclusión: no falta contenido. Fallan las conexiones: números que no cuadran con su explicación, dos consejos que se llevan la contraria y decisiones que no dicen qué cambian.

## Propuestas, por valor para el jugador entre esfuerzo

### COM-01 · valor alto · esfuerzo S · Que el consejo de defensa cuente con el clan que viene
- **Quién lo hace bien:** Hearts of Iron IV. Miras al enemigo y eliges con qué responder; acertar la respuesta es la gracia.
- **Hoy:** el mismo recuadro da dos consejos distintos. Con el clan del Hueso dice «Contra ellos: catapultas, granaderos y espadachines» y, debajo, «Te hacen falta rodeleros» [captura `com_b_horda.png`]. `juego/consejoHorda.ts` no recibe el clan: su `Entrada` (línea 10) solo lleva era, oleada, tropas, torres y muralla, y `recomendada` (línea 28) coge la primera tropa válida de una lista fija. El clan solo da un texto suelto (`contra`, `juego/hordas.ts:14-25`). Ojo: la armadura de hueso quita un 35 % a cualquier golpe, sea de quien sea (`factorDanoRecibido`, `juego/hordas.ts:108-112`), así que ahí no veo nada que favorezca a granaderos o espadachines [código].
- **Cambiar:** 1) en cada clan, además del texto, un dato `tropas: TipoU[]` con las que de verdad le van bien; 2) pasar el clan a `preparacion` y que `recomendada` prefiera, entre las que valen para la era, las de ese clan; 3) un renglón nuevo en la lista: «Contra el clan del Hueso: 3 de 8». Si el clan no pide tropa (Ceniza y Tormenta piden muralla y torres), ese punto sube al primer puesto.
- **Bien hecho si:** un test recorre los 10 clanes en las eras 2 a 5 y la tropa recomendada está en la lista del clan siempre que haya una que se pueda entrenar. Antes de publicar, comprobar con el simulador que esas tropas ganan más que las otras; si no, corregir el texto o hacer que la ventaja sea real (por ejemplo, que las explosiones y las máquinas atraviesen el hueso).

### COM-02 · valor alto · esfuerzo S · Que el ánimo sume: todas las causas a la vista
- **Quién lo hace bien:** Victoria 3 y Crusader Kings 3. Cualquier número se abre y la lista suma justo el total, así que te fías y sabes qué tocar.
- **Hoy:** con 62 % de ánimo, «Qué piensan» enseña una sola línea, «-20 Falta agua» [medido; mismo caso con 72 % en `com_b_vec.png`]. No aparecen la base de 80 ni lo que suman o restan vivienda, humo, sueldos, edificios alegres, luces, leña, fiestas, facciones y habilidades. `juego/economia.ts:1041-1046` lo calcula en una suma cerrada; el panel (`main.ts:22193`) solo pinta `causas` de `juego/sociedad.ts`.
- **Cambiar:** hacer con el ánimo lo mismo que con los recursos: `felicidad(e, apunta?)` avisa de cada sumando con su nombre, como ya hace `tasas`. El panel los pinta de mayor a menor, empezando por «Punto de partida +80» y acabando en el total. El `ajusteAnimo`, que hoy es una bolsa, se separa donde se rellena (por ejemplo `main.ts:21879` para las facciones). Al pasar el ratón por el porcentaje de arriba, la misma lista en corto.
- **Bien hecho si:** un test con varias ciudades comprueba que la suma de las causas, recortada entre 0 y 100, es igual a `felicidad`. Cada causa mala lleva a su edificio con un clic.

### COM-03 · valor alto · esfuerzo S · «Mejorar a nivel 2»: decir qué se gana
- **Quién lo hace bien:** Civilization VI y Cities: Skylines enseñan el resultado antes de pagar.
- **Hoy:** el botón solo dice el precio, «Mejorar a nivel 2 · 64 de madera» [captura `com_granja.png`, `com_casa.png`; `main.ts:9367`]. El dato existe: cada nivel da +60 % de la producción base (`multNivel`, `juego/economia.ts:454`).
- **Cambiar:** una línea junto al botón con el antes y el después, calculada con las mismas funciones del juego sobre una copia del edificio con un nivel más: «Comida 28 → 45 por minuto · trabajadores 3 → 5», «Caben 1 → 2 familias», «Almacén +200 → +400». Si la mejora no sirve de nada ahora mismo (sin trabajadores, almacén lleno, sin calle), decirlo en rojo: «Primero ponle calle: hoy rinde la mitad».
- **Bien hecho si:** un test recorre todos los edificios que se pueden mejorar y ninguno se queda sin frase; y el número prometido coincide con el de la ficha después de mejorar.

### COM-04 · valor alto · esfuerzo S para enseñar, M para el resto · Audiencias: ver las consecuencias, y que la petición importe
- **Quién lo hace bien:** Crusader Kings 3. Al pasar por cada respuesta ves a quién alegra y a quién ofende; por eso cuesta decidir.
- **Hoy:** la tarjeta trae la frase, «Rechazar» y «Conceder» con su coste (`main.ts:20105-20110`). No dice que conceder da +15 de favor y quita 4 al rival, que rechazar quita 10 ni que dejarlo pasar quita 8 (`juego/facciones.ts:39, 58 y 61`). Eso solo se explica por encima en Vecinos, Salón del trono (`main.ts:22078`). Además, las 12 peticiones hacen lo mismo: «que sus hijos no sean reclutados» solo cuesta oro y no toca el reclutamiento [código].
- **Cambiar, parte 1 (S):** en la tarjeta, el favor de ahora y el de después: «Campesinos 28 → 43 · Militares 50 → 46» y «Si rechazas: 28 → 18, enfadados: comida -8 %». Resaltar cuando se cruza un límite (25 o 70).
- **Parte 2 (M):** que cada petición tenga un efecto propio y pasajero que salga de su texto. Ejemplos: no reclutar = durante 10 minutos no se entrena, pero ánimo +4; rebaja de impuestos = menos oro y más producción; doble ración = la tropa come el doble y pega más. Y una tercera salida, a medias: mitad de coste y mitad de favor.
- **Bien hecho si:** leyendo solo la tarjeta se puede predecir el resultado, y un test comprueba que lo anunciado es lo aplicado.

### COM-05 · valor alto · esfuerzo M · Buenos y malos vecinos entre edificios
- **Quién lo hace bien:** Civilization VI. El sitio de cada distrito depende de lo que tiene al lado, y buscar el hueco perfecto es un rompecabezas pequeño en cada construcción.
- **Hoy:** entre edificios de producción solo existe una pareja, molino y granja (`RADIO_MOLINO`, `juego/economia.ts:784`). El resto del sitio se decide por el terreno, la calle y los servicios de las casas. La vista previa de una herrería dice solo «2 trabajadores (tienes 56 libres)» [medido].
- **Cambiar:** una tabla nueva, `juego/buenosVecinos.ts`, con unas 12 parejas fáciles de adivinar, a 6 casillas o menos y con tope de +20 % por edificio. Ejemplos: aserradero y taller; cantera o mina y herrería; mercado y taberna; escuela y biblioteca; pesquería y despensa; y en contra, forja junto a escuela u hospital. Se aplica en `tasas`, sale en el desglose, en la ficha y en la vista previa, marcando los edificios que ganan igual que ya hace el molino.
- **Cuidado:** no es que la ciudad se construya sola (eso está descartado). Empezar solo con premios y uno o dos castigos, y volver a medir el ritmo de la partida para no regalar producción.
- **Bien hecho si:** al mover el edificio por el mapa cambian los números; un test vigila el tope; y el bot de ritmo (`juego/ritmo.ts` y sus tests) no adelanta los hitos más de un 5 %.

### COM-06 · valor alto · esfuerzo M · Defender un lado con un botón
- **Quién lo hace bien:** Hearts of Iron IV. Dibujas el frente y las tropas se reparten solas; tú decides dónde, no mueves uno a uno.
- **Hoy:** el juego avisa con 2 minutos si tienes torre, 45 segundos si no: «Tus torres ven una horda por el norte… Lleva allí a tu tropa» (`juego/combate.ts:537 y 583-586`). Pero llevarla es cosa de las órdenes tácticas, a mano; la orden general solo es «seguir» o «defender» toda la ciudad (`juego/combate.ts:451`). El lado ya se sabe: `horda.prep.lado`, con su punto de salida.
- **Cambiar:** cuando se conoce el lado, el recuadro de la horda y el aviso llevan el botón «Defender el norte». Coloca primera fila delante, tiradores detrás y máquinas al fondo, entre la muralla (o el borde de la ciudad) y la salida del enemigo. Usa las órdenes `u.orden` que ya existen. En el suelo, una flecha roja con el camino que harán. Al acabar, cada uno vuelve a su orden de antes.
- **Bien hecho si:** con un clic la tropa está en su sitio antes de que lleguen, nadie queda fuera de la muralla cerrada ni atascado, las compañías destacadas lejos no se mueven, y en el simulador caen menos soldados que con «defender».

### COM-07 · valor medio-alto · esfuerzo S · El mapa de información sale solo cuando hace falta
- **Quién lo hace bien:** Cities: Skylines. Eliges la comisaría y la ciudad se tiñe al momento; no buscas el mapa, viene él.
- **Hoy:** el mapa solo se abre con su botón y empieza siempre en «Temperatura» (`main.ts:8245`). Al colocar bomberos, comisaría u hospital se ve su círculo (`main.ts:11385-11394`), pero no qué zonas están ya cubiertas. Y «Bomberos, guardia y sanidad» mezcla los tres en una media (`main.ts:3176`): si falta solo uno, no se ve cuál [código].
- **Cambiar:** 1) al elegir un edificio, abrir su mapa y cerrarlo al soltarlo: servicios para los tres de arriba, belleza para parques y plazas, tráfico para calzadas y paradas, aire para forjas; si el jugador ya tenía uno abierto, se respeta; 2) separar los tres servicios; 3) un mapa nuevo, «Lo que falta en las casas» (comida, agua, fe, ocio, educación), con los datos de `CF.cubiertas`; 4) el botón recuerda el último mapa usado.
- **Bien hecho si:** al coger la comisaría se ven en rojo las casas sin guardia y se ponen verdes al acercarla. Opción para apagarlo en Ajustes.

### COM-08 · valor medio-alto · esfuerzo S/M · Informe de la horda: por qué pasó y qué hacer
- **Quién lo hace bien:** Hearts of Iron IV y Kingdoms and Castles. Tras el ataque sabes por dónde entraron y arreglas ese punto.
- **Hoy:** el informe cuenta vencidos, caídos, quién los mató, duración y moral (`main.ts:15877-15888`, `Informe` en `juego/combate.ts:486`). No guarda por qué lado vino, qué edificios cayeron, cuánto se robó, cuánto hicieron las torres ni una conclusión.
- **Cambiar:** guardar en la batalla lado, clan, robado, edificios dañados y bajas causadas por torres, tropa y Rey. Arriba, una sola frase de conclusión con botón, sacada de reglas simples: «Entraron por el hueco del este: cierra la muralla», «Los tiradores se quedaron sin primera fila», «Las torres hicieron el 70 %: buen trabajo». Tras una horda, un aviso corto con «Ver qué pasó».
- **Bien hecho si:** cada derrota da una causa concreta y un botón que lleva a arreglarla; y la siguiente horda la compara: «La otra vez perdiste 9; hoy, 3».

### COM-09 · valor medio · esfuerzo M · Gráficas del reino
- **Quién lo hace bien:** Victoria 3, Cities: Skylines y Civilization VI. Ver la curva da orgullo cuando sube y avisa antes de que algo se rompa.
- **Hoy:** no hay ninguna gráfica ni se guarda el pasado: lo busqué en `src` y solo está el valor de ahora y una tabla de totales (`main.ts:3896`) [código].
- **Cambiar:** guardar una muestra por minuto de juego de vecinos, ánimo, oro, comida y soldados, juntando las viejas para no pasar de unos 200 puntos. Una pestaña con la línea y marcas en lo importante: cambio de era, horda, hambre, boda. Y una curva pequeña de los últimos 10 minutos en el desglose de cada recurso.
- **Bien hecho si:** el guardado crece menos de 10 KB, no da tirones y al pasar por una marca se lee qué ocurrió.

### COM-10 · valor medio · esfuerzo S/M · Líneas de transporte: cuáles van llenas y cuáles sobran
- **Quién lo hace bien:** la serie Transport Fever: lista de líneas con carga, espera y dinero, y vas afinando. De la 3 (anunciada para el 29-9-2026) solo encontré información previa a la salida, sin detalle de cómo gestiona las líneas, así que me baso en las anteriores: https://www.pcgamesn.com/transport-fever-3/release-date
- **Hoy:** la barra de paradas da el total de viajeros y de plazas de todas las líneas juntas, y por línea solo si funciona o por qué no (`main.ts:2983`). `servicio` reparte las plazas en un único montón (`juego/lineas.ts:77-96`), así que una línea llena puede usar las plazas de otra vacía al otro lado de la ciudad [código].
- **Cambiar:** repartir viajeros línea por línea y devolver los de cada una. En la barra, por línea: «34 de 40 plazas · quita 2 atascos · 3 de oro por minuto», con color, y consejo corto: «Va llena: añade 2 paradas» o «Casi vacía: pasa por las fábricas».
- **Bien hecho si:** un test con dos líneas separadas demuestra que no se prestan plazas, y la suma de las líneas es el total de arriba.

### COM-11 · valor medio · esfuerzo M · Aprender haciendo: ideas que nacen de lo que pasa en tu ciudad
- **Quién lo hace bien:** Civilization VI. Hacer algo relacionado te adelanta la tecnología, y así cada partida investiga según lo vivido.
- **Hoy:** la experiencia va a un fondo común y «la rama da igual» (`juego/arbolSaber.ts:364-373`); investigar es pagar y esperar (`juego/tecnologia.ts:127 y 162`). Lo que haces casi no cambia qué te conviene aprender.
- **Cambiar:** a unas 25 tecnologías de `TEC`, una «chispa» con condición pequeña y visible que recorta un 30 % su tiempo de investigación. Ejemplos: Rotación de cultivos, tener 3 granjas con todos sus campos; Formación cerrada, ganar una horda con 5 soldados de primera fila. Se ve en la ficha con su avance (2/3) y avisa al cumplirse.
- **Cuidado:** recorta tiempo, nunca da materiales («nada sale de la nada»). No adelanta edificios ni eras, para respetar el desbloqueo lento.
- **Bien hecho si:** cada chispa se puede cumplir en su era sin rodeos raros y un test comprueba que ninguna pide algo que se abre después.

### COM-12 · valor medio · esfuerzo M · Palabras que se explican solas
- **Quién lo hace bien:** Crusader Kings 3. Los términos van marcados; al pasar por encima sale su explicación, y dentro de ella se puede seguir.
- **Hoy:** hay más de 130 `title=` sueltos en `main.ts`: sin formato, tardan en salir y con el dedo no se ven. No hay un sitio único que explique moral, provisiones, desgaste, categoría de la casa, vocación, favor o puntos del saber [código].
- **Cambiar:** un archivo `interfaz/glosario.ts` con unas 40 palabras (una frase y, si se puede, tu valor de ahora) y una función que marca la palabra en los paneles. Con el ratón sale una tarjeta; con el dedo, al tocar. Un nivel dentro de otro como mucho. Empezar por ejército, casa y ánimo; la misma lista vale para la Ayuda.
- **Bien hecho si:** en esos tres paneles cualquier término propio se entiende sin salir, en PC y en móvil, y la tarjeta nunca tapa el botón que se iba a pulsar.

## Por dónde empezar
Tanda 1 (todo S): COM-01, 02, 03 y la parte 1 de COM-04. Tanda 2: COM-07, 08 y 06. Tanda 3: COM-05, que toca el equilibrio y pide medir después.

## Lo que he descartado
- Zonas que se construyen solas (Cities): el usuario ya dijo que no.
- Heridos que vuelven, partida nueva+ y caras con emociones: decisiones ya tomadas.
- Más recursos, más leyes o más clases sociales al estilo de Victoria 3: ya hay de sobra.
- Mercado entre jugadores o clasificaciones nuevas: piden servidor.

## Lo que no he podido comprobar
- No he jugado una partida entera: monté ciudades de era 3 a 70 vecinos con el guion. La urgencia real de cada punto la dirá el jugador.
- La tarjeta de audiencia abierta y el mapa al colocar una comisaría los he leído en el código, no visto en pantalla (en la prueba, la comisaría seguía cerrada por el Árbol del Saber).
- Que las tropas de «Contra ellos» ganen de verdad más: hay que pasarlo por el simulador.
