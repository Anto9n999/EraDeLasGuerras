# 04 · Menús, textos, claridad y aspecto (24-12-2026, versión 0.99.453) — agente «era-interfaz»

Solo apuntes: no se ha tocado `src/`. Códigos I001… Gravedad: grave / media / leve / idea.
**[captura]** = visto en pantalla · **[medido]** = lo dice el guion que revisa la ventana · **[código]** = solo leído.
Ciudad de prueba fabricada con `window.era` (un edificio de cada tipo, 900 de cada recurso): sirve para mirar ventanas, no para juzgar la dificultad.

## Resumen
(se completa al final)

## A. Letra y estilo común

### I001 · HECHO (0.99.460) · grave · En los títulos la «c» se lee como «o» y la «C» como «O» o «G»
- **Dónde se ve:** todas las pantallas, PC y móvil. «Conde Aldric I de Escama» se lee «Oonde Aldrio I de Esoama»; «Crear cuenta», «Orear ouenta»; «Cadena de mando», «Oadena»; «Colócala», «Oolócala»; «Campamento», «Gampamento». **[captura]**
- **Por qué:** es el dibujo de esa letra en Pixelify Sans, con un hueco de un solo píxel. Ya pasó con el 2 y el 6, que se arregló en la 0.99.437 poniendo otra letra solo a las cifras.
- **Debería:** leerse a la primera; es lo primero que ve el jugador en cada ventana.
- **Dónde:** `src/estilo.css` 5 (`Cifras claras`) y `--f-titulo` en `:root`; `index.html` 12 carga la letra.
- **Arreglo:** cambiar la letra de títulos por otra de píxel con la «c» abierta y con acentos y eñe (probar Jersey 15 o Jersey 20, licencia libre), a tamaño múltiplo de su rejilla. Comprobar con «Conde Aldric de Escama · 26 · Ñ á é». No vale cambiar solo la «c»: se notaría el parche.

### I002 · HECHO (0.99.460) · leve · La letra se baja de internet cada vez
- `index.html` 12 la pide a Google Fonts. Sin conexión (versión de PC, «Un jugador» dice «sin conexión») los títulos salen en otra letra y descuadran. **[código]** Arreglo: guardar los archivos de letra en `public/`.

### I003 · HECHO (0.99.460) · media · Cada ventana se cierra de una forma
- **Qué pasa:** hay al menos cuatro maneras: aspa roja arriba a la derecha (Vecinos, Rey, Mochila, Imperios, Informes), aspa redonda blanca (Libro), botón «Cerrar» abajo (Diario, Mando, Ajustes, Familia, Fama, Equipo), «Cerrar» arriba (Ayuda, Árbol del Saber). Y el rótulo cambia: «Cerrar», «Cerrar · R», «Cerrar · Esc». **[captura]**
- **Arreglo:** el aspa roja siempre en la misma esquina para todas, y Esc en todas. Quitar los «Cerrar» de abajo libera además una fila en el móvil. La regla ya existe en `hud.css` para cuatro ventanas (`#b-cerrar-…` con letra a 0): extenderla a `.dlg > .caja`.

### I004 · HECHO (0.99.460) · media · Ventanas que se quedaron con el estilo de antes
- **Cuáles:** Mapas de información (`#capas-info`), cartel «Salón del castillo de…», cofre (`.caja-cofre`), rueda de órdenes (`#rueda`), Libro (tarjetas redondeadas), Fama, Reinos y sus pestañas. Son blancas, lisas y con esquinas redondas al lado de marcos de madera y latón. **[captura 1366×768]**
- **Arreglo:** mismo marco y mismos botones que Vecinos o Rey (`.apt`, `.cas` de `hud.css`).

### I005 · HECHO (0.99.460) · media · Los menús tienen mucho marrón oscuro, y la regla del usuario es «nunca»
- La barra de arriba, la de abajo, las pestañas de la izquierda (`.apt`), las fichas de Ajustes y los avisos son de madera oscura con letra clara. **[captura]** Llegó con el HUD de la 0.99.449; no he encontrado en los apuntes que el usuario diera el visto bueno a esa excepción.
- **Arreglo:** PREGUNTARLE antes de tocar. Si se mantiene la regla: pestañas y avisos en crema con borde de madera, y dejar la madera solo como marco fino.

### I006 · HECHO (0.99.460) · media · Barras con el texto encima que no se lee
- «9999 de 10660 de experiencia» (Rey), «24 / 30» y «8 / 8 habitantes» (Árbol del Saber), «100 %» (Vecinos): la barra mide menos que la letra, el texto se sale y cruza la línea entre lo lleno y lo vacío. **[captura]**
- **Arreglo:** poner la cifra fuera (encima, a la derecha) o dar 20 px de alto a la barra.

### I007 · HECHO (0.99.460) · media · Iconos que no dicen lo que son
- Horda (barra de arriba), Sonido (Ajustes), Fiestas y lujos (Vecinos), Bestias (Saber) y Grito de guerra usan el mismo cuerno, que parece una zanahoria. **[captura]**
- Trabajadores = casco amarillo que parece una campana (ver P008), y en el juego la campana es la alarma.
- «Id allí» y «Modo táctico»: un arbolito verde. «Armadura» en la ventana del Rey: una pared de ladrillo; en Equipo: un castillo. «Cuchillo» en la del Rey: una flecha hacia arriba; en Equipo, una daga. «¡A mí!» y «Mi Rey» en la guía: una silla. Arma larga y arma corta, dos espadas cruzadas iguales. **[captura]**
- **Dónde:** casillas en `src/main.ts` 4968 (Rey) y 11922 (Equipo): una tabla distinta en cada una.
- **Arreglo:** una sola tabla de iconos por hueco; dibujar saurio o calavera para la horda, altavoz para sonido, farolillo para fiestas, casco de cuero o martillo para trabajadores, peto para armadura.

## B. Ventana por ventana (PC 1366×768)

### I008 · HECHO (0.99.460) · grave · Ayuda: la pestaña «Guía del Jugador» no se ve
- Al abrir la Ayuda, la pestaña elegida sale con letra casi blanca sobre crema, sin fondo: parece un hueco vacío; solo se lee «Controles». **[captura; contraste cercano a 1]**
- **Dónde:** `src/hud.css` 363 y 373 (`#dlg-ayuda .ay-cab button.on`): el color claro se aplica, pero el botón de fondo (`boton_rojo.png`) no se pinta.
- **Arreglo:** que mande un solo estilo; lo más corto, usar en esas dos pestañas la misma clase que «Línea del tiempo / Ejército / Transporte», que sí se ven.

### I009 · HECHO en 0.99.460 · media · Los números del mapa de información se quedan puestos dentro del castillo
- Con «Temperatura» activo, al entrar en el castillo el salón sale cubierto de «12°» sobre negro, y también detrás de los menús. **[captura]**
- **Dónde:** `ponerCapaInfo` / `capaInfo` en `src/main.ts` 2955 y 3005. **Arreglo:** `ponerCapaInfo(null)` al entrar en cualquier interior (castillo, mazmorra, cueva) y al pasar a manejar al Rey.

### I010 · HECHO en 0.99.460 · media · Árbol genealógico: el Rey no es el Rey
- En «La familia real» sale una cabeza cuadrada marrón antigua, y en la ventana del Rey, el retrato nuevo de 128. **[captura]** `nodoGen` en `src/main.ts`, cerca de 7585. **Arreglo:** usar `retratoRey` y los retratos nuevos de esposas e hijos (ya están hechos). De paso, «GENERACIÓN» mide 7 px: subir a 11 o quitarlo.

### I011 · HECHO en 0.99.460 · media · Rueda de órdenes: los textos se pisan
- La ayuda de arriba («Sin oficiales: las tropas solo te siguen…») se pinta encima de los avisos y no se lee ninguno. **[captura]** **Arreglo:** poner la ayuda en el centro de la rueda, donde ya dice «Elige una», y ocultar los avisos mientras está abierta.

### I012 · HECHO (0.99.460) · media · «Tus padres» tiene una lista dentro de otra lista
- La ventana mide 3 pantallas y tiene dos barras de desplazamiento; los botones «Al azar» y «Confirmar» tapan la segunda fila de retratos. «Al azar» además tiene otro estilo. **[captura; medido 3,1]**
- **Arreglo:** una sola lista (la de retratos) y los botones fijos fuera de ella.

### I013 · HECHO (0.99.460, con P005) · leve · «Crear cuenta» dice que es obligatoria para jugar
- «Gratis y obligatoria para jugar», cuando «Un jugador» no la necesita. **[captura]** `src/main.ts` 18871. Va con P005. **Arreglo:** «Gratis. Hace falta para el Mundial y para jugar con amigos.»

### I014 · HECHO (0.99.460) · leve · El objetivo se corta justo en lo importante
- En la tarjeta de la izquierda: «Haz clic en el cuartel y entrena lanceros. Cada soldado sale de tu…». Falta «población», que es la consecuencia. **[captura y medido: caben 36 de 55 px]** `#guia p.g-txt`. **Arreglo:** dejar tres líneas o abrirlo al tocar.

### I015 · HECHO (0.99.460) · leve · Textos con palabras de taller
- «En la Z4, bajo cero los colonos se mueren de frío» (Mapas de información), «Z1, tu continente», «Z2 · Piratas», «el Norte helado (Z4)», «cuevas del sur, Z5», «Tier 1 → toma islas…», «el tier 3 pega casi 5 veces más», «XP ×1,25». **[captura / código]**
- **Dónde:** `src/main.ts` 4782-4784, 6453, 6479, 13216, 13997-13998, 14837; `arsenalRey.ts` 111; `indice.ts` 91. **Arreglo:** Continente, Mar del Poniente, Tierras Reinadas, Norte helado y Cuevas del sur; «tier» → «categoría»; «XP» → «experiencia».

### I016 · HECHO (0.99.460) · media · Al cambiar de pestaña la ventana salta de sitio y de tamaño
- En «Rey», «Imperios», «Mochila» y «Ajustes» cada pestaña tiene otra altura y la ventana se vuelve a centrar: la lista de la izquierda sube o baja hasta más de 150 px y la siguiente pestaña ya no está bajo el ratón. **[captura: Rey › Equipo empieza a 17 px del borde; Rey › Crónica, a unos 110; Rey › Aspecto, a unos 160]**
- **Arreglo:** alto fijo para las ventanas con pestañas (`min(700px, 100vh - 32px)`) y que se desplace solo la parte derecha.

### I017 · HECHO (0.99.460) · media · Botones que parecen un renglón de texto
- «Proclamar · 180 oro» (Rey › Corte y leyes) y «Empezar campaña» (Rey › Campañas) son letra pequeña normal dentro de la tarjeta; las demás ventanas usan botón rojo. Lo mismo al comprar armas en Rey › Equipo: la tarjeta entera es el botón y nada lo dice. **[captura]**
- **Arreglo:** botón rojo a la derecha, como en Héroes («Reclutar») o Casar al Rey («Cortejar»).

### I018 · HECHO (0.99.460) · media · Tarjetas con icono al lado de tarjetas sin icono
- Edictos: «Toque de queda», «Racionamiento» y «Jornada larga» no llevan dibujo; los otros ocho, sí. El filtro que quita los emoticonos borra el que no tiene dibujo propio, así que pasa en muchos sitios: hay unos 90 signos sin dibujo repartidos por el código. **[captura y código]**
- Donde duele de verdad: cuando el signo era la unidad. En las gracias del Rey el coste se escribe «N 🏅» y queda un número suelto. **[código, sin ver en pantalla]** `src/main.ts` 4073.
- **Dónde:** `DE_EMOJI` en `src/render/iconos.ts`. **Arreglo:** un test que recorra los campos `icono:` de `src/juego` y falle si uno no tiene dibujo; dibujar primero: campana, medalla, máscara, poción, termómetro, tienda, ola.

### I019 · HECHO en 0.99.460 · media · Familias: el oficio no concuerda con la persona
- «Nora, relojero», «Kira, pescador», y «Orin» sale con retrato de hombre y de oficio «maestra». **[captura]**
- **Por qué:** `OFICIOS` y `RARAS` (`src/juego/familias.ts` 13-15) son una lista fija con unos en masculino y otros en femenino, y la línea 20 elige sin mirar el sexo.
- **Arreglo:** pares (herrero/herrera, panadero/panadera…) y elegir por `sexo`. Buscar también dónde se enseña el oficio en charlas y avisos.

### I020 · HECHO (0.99.460) · media · Rey › Equipo tiene demasiado texto y demasiadas mayúsculas
- Tres columnas de tienda, «Arsenal», «Armas», «Armas de fusión», «+70 tipos por conseguir», «+62 tipos»; frases cortadas a la mitad («y cada armadura para un… Más») y palabras a gritos (TIPO, ALEACIÓN, MADERA). Además hay dos ventanas de equipo distintas: esta y la del botón «Equipo» (Tab). **[captura]**
- **Arreglo:** dejar una sola ventana (la de seis huecos): al elegir hueco, «Lo que tienes» y «Lo que puedes forjar». Los «Más» que corten por frase entera, nunca a mitad.

### I021 · HECHO (0.99.460) · leve · Vecinos: 13 pestañas a la izquierda
- Es la ventana con más apartados del juego; un novato la abre a los 32 vecinos y las ve casi todas de golpe. **[captura]**
- **Arreglo:** agruparlas en cuatro (Gente · Seguridad · Leyes y trono · Fiestas y fe) o enseñar cada una cuando exista lo que cuenta (Estudios con escuela, Justicia con comisaría, Religión con oratorio).

### I022 · HECHO en 0.99.460 · leve · «Construye Parque de bomberos, Comisaría y Hospital (menú «Emergencias»)» cuando ya están los tres
- Sale debajo de los tres servicios al 100 %. Y no hay menú «Emergencias» en la barra: está dentro de «Servicios». **[captura]** `src/main.ts` 20596. **Arreglo:** decir solo lo que falta y «menú Servicios».

### I023 · HECHO (0.99.460) · código de administrador escondido: se tocan cinco veces la versión en Ajustes > Cuenta · leve · Ajustes › Cuenta
- En «Un jugador» dice «Sin cuenta: crea una o entra para poder jugar» mientras se está jugando. **[captura]** `src/main.ts` 18888.
- «Código de administrador (solo para el creador del juego)» lo ve cualquiera. `index.html` 448. **Arreglo:** enseñarlo solo con una combinación de teclas o al tocar cinco veces la versión.
- El dibujo de la pestaña es una silla.

### I024 · HECHO en 0.99.460 · leve · Nombres partidos por la mitad en la ofrenda del castillo
- «Aguamarin / a». **[captura, panel del castillo nivel 7]** **Arreglo:** letra de 11 px en esa rejilla o tres por fila.

### I025 · HECHO (0.99.460) · media · La tira de construir corta la columna de la izquierda
- En 1366×768, al abrir «Ciudad», «Recursos» o «Defensa», la tarjeta «Tu ciudad pide» se queda a medias con un difuminado y su botón rojo «Casa» sale por la mitad. Es justo el botón que ahorra pasos. **[captura]**
- **Arreglo:** plegar esa tarjeta a su fila de iconos cuando la tira está abierta, o dejar sitio (la tira mide 440 px y no llega a esa columna).

### I026 · HECHO (0.99.460) · leve · La mochila vacía enseña 18 casillas vacías
- Objetos, Ingredientes y Minerales: un recuadro grande en blanco y tres filas de huecos. **[captura]** **Arreglo:** una fila y un botón que lleve a lo que hay que hacer («Ver plantas cercanas», «Ir a una veta»).

### I027 · HECHO (0.99.460) · leve · El botón redondo del grito de guerra sale en la vista de ciudad
- Un círculo marrón con un cuerno, abajo a la derecha, sin letrero y con otro estilo, cuando el Rey no se está manejando. **[captura PC y móvil]** `#b-grito`. **Arreglo:** solo con el Rey a pie.

### I028 · HECHO (0.99.460) · leve · La primera ficha del tutorial del aserradero y el botón no se llaman igual
- El texto pide «Elegir parcelas de árboles»; en el panel, el botón se llama «Elegir parcelas» (hay otro sitio del código que sí lo escribe entero). **[código]** `src/main.ts` 6585 y 6601, `tutorial.ts` 22, `bosqueAserradero.ts` 106.
- También: el objetivo de la horda dice «Mira el contador «Próxima horda»», pero en la barra solo hay un cuerno y una cuenta atrás. **[captura]** `guia.ts` 21. Y el final del tutorial promete «la etiqueta NUEVO», que ahora es un punto rojo. `tutorial.ts` (paso `fin`), `hud.css` 32.
- **Arreglo:** poner «Horda» junto al contador (hay sitio) y repasar los textos contra los nombres reales de los botones.

## C. Móvil de pie (390×844)

### I029 · HECHO (0.99.460) · grave · Media barra de abajo no se ve y nada lo avisa
- Caben Calles, Ciudad, Recursos, Defensa, Vecinos y Tropas; **Palacio, Mundo, Saber y Rey** quedan fuera, a la derecha. Asoma un trozo de «P» y ya está. «Rey» es el botón para manejar al personaje. **[captura]**
- **Arreglo:** «Rey» fijo a la derecha, siempre visible; el resto en dos filas o con un difuminado y una flecha en el borde. En Kingdoms and Castles los grupos caben siempre y se abren hacia arriba.

### I030 · HECHO (0.99.460) · media · Títulos cortados con puntos suspensivos
- «Conde Aldric I de …», «Fama en las com…», «Inventario de r…», «Armas de mazm…», «Buscar en el jue…», «Informes de batalla», «Jaula de dragones del castillo», «Multijugador privado». **[captura y medido: caben 274 px]**
- **Dónde:** `h2` de `.dlg > .caja` en móvil. **Arreglo:** letra más pequeña si no cabe (`clamp`) o dos líneas, y títulos más cortos («Recursos», «Buscar», «Fama»).

### I031 · HECHO (0.99.460) · media · Equipo del Rey: la columna derecha se sale del marco
- Escudo, Armadura y Amuleto pisan el borde del cuadro de madera y asoma una franja blanca; en PC rozan también el borde. **[captura]** `.eqr-figura` / `.eqr-hueco`. Y el Rey sale diminuto en medio de un panel enorme. **Arreglo:** contar el marco en el ancho (`box-sizing` + relleno) y pintar al Rey al triple o poner su retrato.

### I032 · HECHO (0.99.460) · media · «Tus padres»: los dos círculos se montan
- «Tu padre» y «Tu madre» se pisan y tapan las letras del renglón de arriba («Al menos uno, noble»). **[captura]** Es la segunda pantalla que ve un jugador nuevo. `.pad-huecos` (`estilo.css` 2216). **Arreglo:** uno al lado del otro, con círculos de 56 px.

### I033 · HECHO (0.99.460) · leve · La tarjeta del hito tapa el objetivo
- «Primeras chozas» se abre encima de la tarjeta del objetivo y de su botón «–». **[captura y medido]** **Arreglo:** esconder el objetivo mientras está la tarjeta.

### I034 · HECHO (0.99.460) · leve · Sin cuánto ganas por minuto, ni hora, ni nombre de la ciudad
- En el móvil la barra de recursos solo enseña el total; el tutorial dice «y cuánto ganas por minuto… verde es bueno, rojo es que pierdes», y eso ahí no se ve. **[captura]** **Arreglo:** pintar el total en rojo si baja, o alternar total y ritmo al tocar.

### I035 · HECHO (0.99.460) · leve · Botones pequeños para el dedo
- Pausa y velocidades: 30×30 px, cuatro juntos. Barritas de la Guía del Jugador: 18 px de ancho. Cerrar la tarjeta del hito: 34×34. **[medido]** **Arreglo:** 40 px como mínimo; en el móvil basta un botón de velocidad que vaya pasando.

### I036 · HECHO en 0.99.460 · leve · Textos traducidos a dedo que quedan raros
- «Usa su botón para el grito de guerra (+30 % de ataque 12 s)». **[captura]** `src/interfaz/textoDedo.ts`, última regla. **Arreglo:** escribir a mano las frases más vistas con su versión para dedo, como ya hace el tutorial.

## D. Paneles de los edificios (abiertos 126 en PC, era 5)

### I037 · HECHO en 0.99.460 · media · Nombres de futuro en la Era del Éter
- «Láser de éter» (cantera), «Biodomo de éter» (criadero), «Matriz de éter» (incubadora), «Drones de éter» (cochera), «Holoteatro de éter» (teatro), «Dron extintor de éter» (bomberos), «Central de drones de éter» (central de bomberos). La regla del usuario es que el Éter es steampunk, nunca futurista. **[texto leído de los paneles abiertos]**
- **Dónde:** `src/juego/mejorasEra.ts` 28, 44, 46, 52, 54, 160, 167; `economia.ts` 257 («drones de éter»).
- **Arreglo:** «Taladro de éter», «Invernadero de éter», «Nido de éter», «Globos de carga de éter», «Gran ópera de éter», «Globo cisterna de éter», «Central de globos cisterna». Mirar también si el dibujo es de dron.

### I038 · HECHO en 0.99.460 · leve · Textos fabricados a trozos que quedan mal en los edificios de fe
- «crimen − +0,3» (signo menos y más juntos) en ermita, templo de la Luna, basílica, orfanato, oráculo y otros. «Altar del éter del éter». «ánimo -6» con guion corto, cuando el resto usa «−». **[texto leído de los paneles]**
- **Arreglo:** «crimen −0,3»; no añadir «del éter» si el nombre ya lo lleva.

### I039 · HECHO (0.99.460) · media · Descripciones cortadas con «…» en el panel
- «tus lagartos (raptores, basiliscos, iguanas…) son más…», «coches blindados y tanques…», «cada nivel da un 12 % más de comida a TODOS tus…», «un radio el doble de…». Se corta justo el dato que importa. **[texto leído: establo, corral, garaje, ahumadero, embajada, posada, central de bomberos, jefatura, hospital general, astillero, colonia, sala de armas, puesto]**
- **Arreglo:** una frase corta escrita a mano (menos de 90 letras) y el resto en «Más».

### I040 · HECHO en parte (0.99.460) · se pliega lo que no cabe; academia, Casa de Ultramar y sala de armas siguen cerca de 2 pantallas · media · Paneles demasiado largos
- Miden más de dos pantallas de su caja: academia 2,4, universidad 2,3, Casa de Ultramar 2,3, colonia 2,2 y sala de armas 2. **[medido]** **Arreglo:** pestañas dentro del panel (Resumen · Mejoras · Módulos).

### I041 · HECHO en 0.99.460 · leve · El mercado mezcla dos ideas en la misma línea
- La flecha dice si sube o baja y la palabra si es caro o barato: sale «▲ barato» en verde y «= caro» en rojo. Parece una contradicción. **[captura]** **Arreglo:** «barato, subiendo» o quitar la flecha.

### I042 · HECHO (0.99.460) · media · Con el cartel de un hito abierto, el centro de la pantalla se queda en nada
- En 1366×768: objetivo y «Tu ciudad pide» a la izquierda, dos avisos arriba, cartel del hito abajo y panel del edificio a la derecha. Del mundo queda libre un hueco central. **[captura; mi ciudad de prueba junta avisos, en una partida normal pasa en menos ocasiones]** **Arreglo:** el cartel del hito se encoge a una cinta de un renglón si hay un panel abierto.

## E. Móvil tumbado (844×390)

### I043 · HECHO (0.99.460) · media · La cabecera de «Ayuda» pierde el nombre de la pestaña activa
- La primera pestaña sale en blanco, con letra crema sobre blanco; el mismo fallo que I008. **[captura]**

### I044 · HECHO (0.99.460) · media · Equipo del Rey: los nombres «Escudo», «Armadura» y «Amuleto» salen cortados
- La columna derecha se sale del marco, como en I031, y aquí se comen la última letra. **[captura]**

### I045 · HECHO (0.99.460) · media · El cofre se queda casi vacío y descolocado
- Caja muy ancha con el cofre pegado a la izquierda y «ÉPICO» en morado claro sobre blanco (contraste 2,6). **[captura y medido; cofre de prueba sin premios]** **Arreglo:** centrar el cofre y morado más oscuro (#8a2aa0).

### I046 · HECHO (0.99.460) · leve · Más cosas en móvil tumbado
- La tarjeta del objetivo parte «OBJETIVO 6 / DE 16» y deja un «–» suelto que no parece botón. **[captura]**
- «Mapas de información» ocupa la mitad derecha entera. **[captura]** Bastaría una fila de iconos.
- «Armas de mazmorra» vacío: un texto en una columna estrecha y el resto en blanco. **[captura]**
- «Tus padres»: los dos círculos también se montan. **[captura]** Igual que I032.
- Bien: la barra de abajo cabe entera, incluido «Rey», y casi todas las ventanas caben con poco desplazamiento.

## F. El mundo en 3D

### I047 · HECHO en 0.99.460 · media · Edificios de la era 3 y la 4 casi iguales
- Granja, almacén, pozo, aserradero, cantera y casas: mismas paredes y tejado gris azulado; en la 4 solo se oscurece y aparecen claraboyas. El cuartel y su torre, igual, en naranja. Las eras 1, 2 y 5 sí se distinguen de un vistazo. **[capturas de la misma ciudad en las cinco eras]**
- **Dónde:** `ERA_DIB` en `src/render/edificios.ts`. **Arreglo:** cambiar la silueta en la era 4: chimeneas altas, tejado en diente de sierra, tubos de latón, depósitos; y tejado de cobre verde o ladrillo rojo.

### I048 · HECHO (0.99.460) · leve · El Rey casi no se distingue de lejos ni entre la gente
- A zoom normal mide como un vecino y solo lo marca una rayita de vida. **[captura]** **Arreglo:** corona pequeña flotando o un aro dorado en el suelo.

### I049 · PENDIENTE (dibujo lejano: lo lleva la sesión principal) · leve · Color del suelo distinto según la distancia
- De cerca, verde intenso; a zoom lejano, verde grisáceo con bordes lisos de mancha, y los árboles se quedan muy oscuros con un pie amarillo. Parecen dos juegos. **[capturas a zoom 5 y 1]** **Arreglo:** mismos colores base en el dibujo lejano y árboles más claros. (El usuario ya dijo que la cámara lejana no va fluida.)

### I050 · PENDIENTE (luz y sombras de la vista 3D) · leve · Noche muy oscura en el campo, y sombras largas muy marcadas
- Las sombras de los árboles forman rayas por todo el suelo a zoom medio. **[captura a zoom 12]** **Arreglo:** sombras más suaves cuando la cámara se aleja.

### I051 · HECHO (0.99.460) · leve · Avisos de «sin calle» encima de cada edificio
- Con varios edificios sin calle, cada uno lleva un cartel blanco; a zoom lejano tapan el tejado. **[captura, con mi ciudad de prueba sin calles]** **Arreglo:** agruparlos de lejos.

### I052 · PROBABLEMENTE DE LA PRUEBA: con números de edificio enteros existen todos los modelos (repasados todos, seis eras y quince niveles); falla si la ciudad inventada lleva un número no entero · leve · Error al dibujar el suelo, por confirmar
- `TypeError: Cannot read properties of undefined (reading 'c')` en `componer` (`src/tres/motor.ts`), al preparar un trozo de mapa. Ha salido en dos pasadas distintas, siempre con ciudades de prueba mías; no lo he visto en una partida normal. **[consola]**

## G. Más del móvil de pie

### I053 · HECHO (0.99.460) · media · La pestaña abierta no se ve en la tira de pestañas
- En «Vecinos» caben tres y media de catorce. Al estar en Horario, Justicia, Familias, Salón del trono, Religión o Fiestas la tira sigue al principio y ninguna sale marcada; en «Rey», lo mismo con Campañas, Crónica y Aspecto. No se sabe dónde se está. **[captura; abrí las pestañas con un guion, falta confirmarlo tocando]**
- **Arreglo:** `scrollIntoView({inline:'center'})` al pintar la pestaña activa, y en móvil una rejilla de iconos en vez de una tira.

### I054 · HECHO (0.99.460) · leve · El dibujo de cabecera ocupa sitio en cada pestaña
- En Vecinos, Imperios y Mochila la ilustración se lleva unos 100 px de 844 siempre. **[captura]** **Arreglo:** solo en la primera pestaña, o plegarla al bajar.

### I055 · HECHO (0.99.460) · leve · Los avisos tapan el objetivo
- «¡Larga vida al Rey de Bastión!» sale justo encima del texto del objetivo. **[captura]** **Arreglo:** avisos debajo de la tarjeta.

### I056 · HECHO (0.99.460) · leve · Territorios es una lista pelada
- Dos renglones con puntos («Tu ciudad: 223.200 casillas · +11,2/min») y el resto en blanco; además, el panel del castillo habla de «territorio de 26 casillas» (que es el radio). **[captura PC y móvil]** **Arreglo:** tarjetas como las demás y decir «26 casillas de radio».

### I057 · HECHO (0.99.460) · grave · Agujeros negros en el suelo, en las cuestas y bordes de roca
- Triángulos negros por los que se ve el vacío, y rayas estiradas al lado. **[captura en dos sitios: isla helada hacia x 17730, y −3730; y prado con escalones que me salió al ir a x 710, y 34010 (el juego me cambió de sitio, así que esa coordenada no es fiable)]**
- **Qué debería verse:** terreno cerrado, sin huecos. **Dónde mirar:** la malla de escalones y rampas de `src/tres/` (`motor.ts`, `vista.ts`); parece que falta la cara de unión donde un escalón acaba o hace esquina. Es una suposición, no he seguido el código.
- **Arreglo:** cerrar esa cara, y mientras tanto pintar el fondo del color del bioma para que no salga negro.

### I058 · HECHO (0.99.460) · media · El agua de la orilla parece cajas de plástico
- Al pie de los acantilados que dan al mar asoman cubos azules con el borde blanco, en escalera, más altos que el mar. **[captura: isla helada e isla de roca hacia x −7430, y 7370]**
- **Arreglo:** que el agua de la orilla quede a la altura del mar, con espuma encima.

### I059 · HECHO (0.99.460) · leve · Mensaje flotante que no se entiende
- «Un hueco en el mapa (25921)» con una flecha: es el título del siguiente capítulo de una historia y los metros que faltan, pero parece un error del juego. **[captura; texto en `src/juego/sagasDatos.ts` 115]** **Arreglo:** «Historia: Un hueco en el mapa · a 25.900 pasos», con el dibujo del libro, y no enseñarlo si está lejísimos.

### I060 · HECHO en parte (0.99.460) · ceniza gris clara, brea morada y chatarral de óxido; faltan los cinco biomas de hielo (arte) · leve · Biomas muy oscuros o muy parecidos
- Yermo de ceniza, ciénaga de brea, chatarral y tierra volcánica comparten un marrón casi negro; las criaturas y el Rey se pierden. Glaciar, cascada helada, agujas de hielo, iceberg y montaña de hielo son el mismo azul claro con rayas. **[capturas de unos 50 terrenos a zoom 34]** **Arreglo:** un color propio para cada uno (brea morada, chatarral óxido, ceniza gris clara) y una pieza grande que lo identifique.
- Muy logrados y fáciles de reconocer: bosque arcano, campos de cristal, tierras rojas, ciénaga, desierto, selva y bosque de pilares.

## H. ¿Lo entiende alguien que no ha jugado nunca?

### Toques para lo más común (contados sobre las pantallas)
| Qué | PC | Móvil | Nota |
|---|---|---|---|
| Construir una casa | 3 (Ciudad, Casa, sitio) | 4 (+ confirmar) | Desde «Tu ciudad pide», 2 y 3. Bien. |
| Entrenar un lancero | 2 (cuartel, Lancero) | 2 | Si no ves el cuartel, hay que buscarlo por el mapa. |
| Mejorar el castillo | 2 (castillo, Mejorar) | 2 | Igual: no hay atajo si estás lejos. |
| Saber por qué baja el ánimo | 3 (Vecinos, Ciudadanos, Ánimo) | 3 | El tanto por ciento ya se ve arriba en PC. |
| Aprender algo | 3 (Saber, árbol, Aprender) | 3 | «Te conviene ahora» ayuda mucho. |
| Manejar al Rey | 1 (Rey) | 2 (deslizar la barra, Rey) | Ver I029. |

### I061 · media · Demasiado que leer antes de jugar
- Un jugador nuevo pasa por portada, nombre del imperio, padres (30 fichas con ventajas), creador del Rey, elegir sitio y un tutorial de 14 pasos. **[captura]**
- **Arreglo:** un botón «Empezar ya» que lo elija todo al azar en un toque, y el tutorial en 6 pasos (sitio, calle, casa, granja, madera, cuartel); lo demás, cuando toque.
- En Kingdoms and Castles se coloca el castillo y se juega; en Cities: Skylines los servicios se abren de uno en uno con el tamaño del pueblo. Aquí ya existen los hitos («Primeras chozas»): falta apoyarse más en ellos y menos en ventanas.

### I062 · media · No hay una lista de «qué hago ahora» que lleve al sitio
- Hay cuatro voces a la vez: tutorial, objetivo, «Tu ciudad pide» y tarjeta del hito, que pueden pedir cosas distintas (en una captura: «entrena 3 soldados», «181 vecinos sin casa» y «Aserradero»). **[captura]**
- **Arreglo:** una sola tarjeta, ordenada por urgencia, y que al tocarla la cámara vaya al edificio. En Civilization VI hay un único botón, abajo a la derecha, que siempre dice lo siguiente que falta.

### I063 · idea · Atajos que tienen otros juegos y ayudarían
- Doble clic o botón en la barra para saltar al castillo, al cuartel o al edificio con problemas. No lo he visto.
- Al pasar el ratón por un recurso, de dónde sale y en qué se va (Civ VI, Cities: Skylines). Hoy se ve el total y el ritmo; el detalle no lo he visto.
- En modo Rey desaparecen los recursos de arriba: se tala sin ver cuánta madera hay. **[captura]** Dejar al menos cuatro.

### I064 · HECHO (0.99.460) · leve · «Capital de la Señorío de la Brea»
- Los rótulos y avisos de reinos escriben siempre «de la» (Reinadas) o «del» (hielo) delante del nombre. Falla con «Señorío», «Cónclave», «Legión»… y con «del Clanes del Mamut», «del Teocracia», «del Horda».
- Arreglo: usar el artículo que ya calcula `conArticulo` en `imperios.ts` («del Señorío», «de los Clanes»).
