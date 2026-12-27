# Ronda 1 · BUSCADOR de errores

Copia probada: `equipo/estable`. 16 guiones de navegador terminados (`bus_1.cjs` a `bus_16.cjs`; 2 no sirvieron del todo, ver abajo) y 4 pruebas cortas con vitest en `equipo/bus_v/`. Ningún error de consola en ninguno.
Repetir un guion: `cd equipo; LIM=112 timeout 118 bash bus_conv.sh bus_16.cjs`.

Aviso sobre el método: los guiones colocan al Rey y corren el tiempo con `era.correr`; donde pone [medido] no es una partida jugada a mano. Dos fallos (B1 y B2) son el mismo error de fondo.

## Fallos demostrados

### B1 · ALTO · S · El jefe más duro del juego (y todos los de guarida) se vence huyendo
- Qué pasa: despiertas al jefe, te alejas unas 76-80 casillas sin darle un golpe y el juego lo da por muerto y te paga.
- Prueba [medido]:
  - Primer Rey (trono), `bus_4.cjs`: 23.400 de vida al despertar, ningún golpe. A 76 casillas: `trono=1`, unos 20.000 de oro directos (40.844 en total, no he separado de dónde sale el resto), Espada del Primer Rey, varios niveles y el aviso «Has vencido al Primer Rey».
  - Guarida, `bus_2.cjs`: «Grismalda», 2.600 de vida intacta a 76 casillas; a 80, jefa vencida, +4.404 de oro y arma única.
- Repetir: mapa de los cinco trozos completo (o una guarida), pulsar E, andar en línea recta 80 casillas.
- Causa: `src/juego/combate.ts:962` borra a los enemigos con `zona` a 75 casillas o más del Rey. `src/main.ts:10725` (`tickTrono`) entiende «ya no está» como «muerto». La vuelta a la guarida se comprueba a 140 casillas, así que nunca llega a pasar.
- Arreglo: en `combate.ts:962` no borrar las zonas `guarida` y `trono`, y en `tickTrono` bajar 140 a unas 60. Más seguro: dar el premio solo si la unidad llegó a vida 0 y, si falta sin haber muerto, tratarlo como huida (sin premio, se puede volver a retar). Prueba: retar, alejarse 80 y comprobar que no hay premio.

### B2 · ALTO · S · La caravana asaltada paga el rescate sin pelear
- Qué pasa: te acercas, salen 5 bandidos, te alejas y vuelves: ya no están y cobras.
- Prueba [medido], `bus_16.cjs`: caravana a 30 casillas, 5 bandidos. A 78 casillas quedan 0. Al volver: +640 de oro y +241 de comida (incluye lo que produjo la ciudad en ese instante) y la caravana se da por rescatada. Control en `bus_6.cjs`: con los 5 vivos, no paga nada.
- Repetir: evento «caravana asaltada» del mapa (sale a 22-50 casillas del Rey), alejarse hasta 78, volver y tocarla.
- Causa: la misma línea `combate.ts:962`; `main.ts:10226` cuenta los vivos y 0 vale como «rescatada».
- Arreglo: si la banda desaparece sin morir, borrar `ev.banda` para que vuelva a salir. Los asaltadores de caminos (`main.ts:985-1003`) ya miran la distancia: copiar esa idea.

### B3 · MEDIO · S · Derribar no pregunta y casi no devuelve lo gastado en mejoras
- Qué pasa: un clic en «Derribar» borra el edificio al momento. El botón dice «devuelve la mitad», pero solo es la mitad del edificio nuevo; lo pagado en mejoras se pierde.
- Prueba [medido], `bus_7.cjs`: almacén de nivel 3 derribado con el botón, sin ningún aviso; devuelve 30 de madera y 15 de piedra. Costó 310 y 155 (60+250 y 30+125): devuelve cerca del 10 %.
- El caso caro (cálculo con los precios del juego): una universidad de nivel 3 cuesta 2.580 de piedra y 2.580 de oro; devolvería 250 y 250.
- Causa: `main.ts:9674`.
- Arreglo: pedir confirmación con la cifra exacta que se devuelve (al menos si es de nivel 2 o más, o tiene algo dentro: tumbas, ingresados, gente) y sumar la mitad de `E.costeMejora` de cada nivel. Si se prefiere no devolver las mejoras, que el botón lo diga.

### B4 · MEDIO · S · Un cementerio puesto a vaciar se queda cerrado para siempre si falta el crematorio, sin avisar
- Qué pasa: pulsas «Vaciarlo en el crematorio» y luego derribas el crematorio. El cementerio deja de recoger fallecidos aunque tenga sitio, y no sale ningún aviso que diga por qué.
- Prueba [medido] con la lógica sola, `bus_v/fun.test.ts` caso C: 20 tumbas de 68; mueren 4 vecinos; en 500 segundos no recoge a ninguno, y los 4 cuentan como «la familia, harta, lo entierra por su cuenta». No lo he repetido en la pantalla.
- Tiene salida: pulsar «Dejar de vaciarlo». El problema es que nadie lo dice.
- Causa: `src/juego/funeraria.ts`, `sitio()` devuelve 0 mientras `vacia` esté puesto.
- Arreglo: en `tick`, si no hay ningún crematorio en pie, quitar `vacia` y avisar «Sin crematorio no se puede vaciar: el cementerio vuelve a abrir».

### B5 · MEDIO-BAJO · S · La reserva del castillo no vale para muros ni caminos, y el castillo crece encima de ellos
- Qué pasa: las casillas guardadas para ampliar el castillo rechazan edificios y cultivos, pero dejan poner muros y caminos. Con la obra ya empezada, los muros nuevos quedan dentro del castillo al terminar.
- Prueba [medido], `bus_9.cjs`: muros puestos durante la obra de nivel 2 a 3: 10 tramos quedan dentro del castillo (siguen guardados en la partida). De 1 a 2 y de 3 a 4: ninguno. Los caminos se aceptan en la reserva [código], no he medido si quedan debajo.
- Causa: `motivoNoCamino` (`main.ts:3073`) y `motivoNoMuro` (`main.ts:3130`) no miran `reservaMia`; `estorbanCastillo` solo se consulta al empezar la obra (`main.ts:9577`).
- Arreglo: al menos mientras `c.mejora` esté en marcha, rechazar muros en la reserva con el texto que ya usan los edificios. Fuera de la obra conviene avisar y no prohibir (puede que alguien quiera un camino hasta la puerta).

### B6 · BAJO · S · Enemigos de historia que nacen dentro de la roca
- Qué pasa: en algunas batallas uno o dos enemigos aparecen metidos en una pared y no se mueven de ahí.
- Prueba [medido], `bus_14.cjs`: Escudo cap. 1 (un mosquetero) y cap. 5 (un lanzador), Vapor cap. 3 (dos incendiarios), Tormenta cap. 10 (dos arponeros): tras 12 segundos siguen en el mismo punto. Como el mapa es fijo, le pasa a todo el mundo. Las otras 7 batallas miradas ahí salen bien.
- No bloquea la historia: pegándose a ellos se les puede matar (`bus_15.cjs`, en Escudo 1, Vapor 3 y Tormenta 10).
- Causa: `combate.ts:903-911` coloca la guardia en círculo sin mirar si la casilla se pisa.
- Arreglo: si la casilla no es transitable, acercarla al centro del campamento hasta que lo sea.

### B7 · BAJO · S · Los fallecidos que van en el carro se pierden al mejorar el cementerio
- Prueba [medido] con la lógica sola, `bus_v/fun.test.ts` casos A y B: mueren 3 y se mejora el cementerio con 2 ya en los carros: esos 2 desaparecen y al final solo consta 1 entierro. Vaciando 40 tumbas, con 12 en los carros, al recargar la partida quedan 28 tumbas y nada en el horno.
- Efecto real pequeño: solo cuadran mal las cuentas, y en el segundo caso sale gratis vaciar.
- Arreglo: al quitar un carro (`f.coches.filter`) o al cargar la partida, devolver su carga a `esperan` o a `tumbas`.

## Solo leído, sin demostrar [código]
- **C1 · bajo · S** · Derribar un cementerio con tumbas las borra (prueba D de `fun.test.ts`: 40 tumbas a 0) sin decir nada. Puede ser querido; bastaría con contarlo en la confirmación de B3.
- **C2 · bajo · S** · Los daños a las murallas de una ciudad enemiga no se guardan: al recargar a mitad de un asalto vuelve a estar entera. También se deshace al alejarse mucho, así que puede ser a propósito.

## Mirado y sin fallo
- Guardar y recargar una ciudad con obras, ingresados y cementerio vaciándose: todo vuelve (salvo B7).
- Muerte del Rey [medido]: con esposa libre hereda; con la esposa de luto y sin hijos se acaba la partida (es la regla); solo un bebé, regencia; hija virreina e hijo monje, regencia con el monje y ella sigue en su colonia.
- Hambre y todo a cero durante 10 minutos: la población baja hasta 1 y ahí se para; no hay fin raro ni error. No he comprobado que desde 1 vecino se pueda remontar.
- Asalto a un puesto de reino: irse a 85 casillas con 2 de 3 guardias muertos no da la victoria; al volver están los 3.
- Fortín topo del subsuelo tomado y ciudad del hielo atacada: los enemigos salen, pelean y mueren.
- Historias: las batallas del primer enemigo en adelante salen, y al vencerlas avanza la oleada o el capítulo en las que probé (Marfil, Escudo, Jade, Sal, Vapor, Ceniza, Latón, Brea, Éter, Tormenta, Legión, Draconis y Corona, al menos una de cada).

## Lo que no vale de mis pruebas (para que nadie lo repita)
- En `bus_4`, `bus_5` y `bus_10` el Rey cruzaba las murallas enemigas porque mi guion lo mueve a saltos; andando con el teclado la muralla sí lo para (`bus_12`).
- En `bus_13` había capítulos sin enemigos: era mi prisa (esa lista se refresca cada 0,2 segundos reales). Con espera salen (`bus_14`).
- En `bus_9` y `bus_11` una escena de historia tenía el juego en pausa.

## Sin mirar o a medias
- Asalto ENTERO a una ciudad de reino andando: con 32 soldados, en unos 90 segundos cayeron 19 de 92 piezas y 4 de 14 guardias; no llegué a tomarla, ni probé una capital ni el botín.
- Historias de principio a fin encadenadas: decisiones, entregas, tratados, guarniciones enteras, operaciones secretas y asaltos a tu ciudad.
- Ganar a un jefe peleando de verdad (sin trucos) y si la pelea es justa.
- Morir en el subsuelo (mis dos intentos no llegaron a matar al Rey, por el guion) y qué hace la tropa que se queda abajo; frío de la zona polar y colonias del hielo.
- Hospital y funeraria en tiempo real dentro del navegador; decoración del castillo; murallas en acantilados; pasar de era con un servicio en mejora (leído: cuenta, porque sigue en pie).

## Para el equipo
`conv.sh` (Vite) no arranca si otro agente ya tiene Vite abierto en `estable` (se bloquea). Yo uso una compilación propia servida como página fija: `bus_conv.sh` y `bus_dist`.
