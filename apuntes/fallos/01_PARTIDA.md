# Fallos encontrados jugando una partida nueva (0.99.453, 24-12-2026) — agente «era-partida»

Marcas: **[jugado]** = visto en pantalla jugando · **[medido]** = medido con el juego en marcha · **[código]** = deducido leyendo el código.
Solo son apuntes: no se ha tocado `src/`.

## Resumen de lo más grave
(se completa al final)

## Hasta dónde se jugó y con qué trucos
(se completa al final)

## Fallos

### P001 · HECHO en 0.99.459 · media · Crear partida: si se recarga o se cierra el juego antes de fundar, se pierde el creador del Rey
- **Qué pasa:** al volver, salen otra vez los padres, pero «Crear a tu personaje» solo cierra la ventana y el creador no se abre. La altura (que da vida, fuerza o velocidad y «no se puede cambiar después») se queda en Normal para siempre. **[jugado]**
- **Repetir:** Un jugador → Crear partida → poner nombres → recargar la página en «Tus padres» → elegir padres → «Crear a tu personaje».
- **Debería:** abrir el creador siempre que aún no haya ciudad.
- **Dónde:** `src/main.ts` 19122 (`if (padFlujo) crearPersonaje(); else guardar();`) y 19269 (`padFlujo = false` antes de `elegirPadres()`); si se recarga ya dentro del creador, tampoco se vuelve a abrir (19268 solo mira `bautizado`).
- **Arreglo:** guardar `estado.reino.creado = true` al pulsar «¡Que empiece el reinado!» y, al cargar sin ciudad y sin `creado`, volver al paso que falte.

### P002 · HECHO en 0.99.458 · grave · (U007) Árboles que se ven y no se pueden talar: todos los «de especie» de 12 biomas
- **Qué pasa:** el Rey solo puede talar si el bioma está en `FRAC_ARBOL`. Fuera de esa lista también se dibujan árboles, y esos nunca se talan: en **pradera, colina, sabana, estepa, tundra, montaña, alta montaña, desierto, tierras rojas, ciénaga, arena y volcán** no se puede talar NINGUNO de los árboles de especie (álamo, ciprés, frutal, redondo, abeto, pino, sauce, acacia, baobab, palmera, paraguas, manglar, helecho gigante, candelabro, seco). Al lado, los de adorno (`arbol`, `pino`) sí se talan, así que el jugador ve dos árboles iguales y solo uno responde. **[medido: censo de 4.000 sitios]**
- **Cifras alrededor de la ciudad de la partida (60 casillas):** en pradera, 55 árboles que no se talan frente a 235 que sí; en colina, 11 que no frente a 16 que sí. En sabana, tundra, montaña, desierto y arena no se tala casi ninguno.
- **Zonas:** Z1 los 12 biomas; Z2 pino verde de la isla acantilado (0 de 20) y algún árbol del prado marino; Z3 los árboles de las playas (arena) y dos tercios del bosque arcano (148 frutales y 356 redondos no, 79 y 211 sí); Z4 bien (675 de 675).
- **Dónde:** `src/mundo/mundo.ts` 1265 (`FRAC_ARBOL`) y 1269 (`hayArbol`); lo usa `talable` en `src/main.ts` 16719 y `arbolVisto` en `src/tres/arbolSuelto.ts` 17, que devuelve null cuando hay dibujo pero `hayArbol` dice que no. El dibujo lo decide otra función: `especieEn` (`src/mundo/arboles.ts` 260) y `spriteDe` (`src/render/mapa.ts`, casos `arbolEst`, `pinoVerde`, `arbolArcano`, `pinoTorcido`, `acacia`).
- **Arreglo:** una sola regla. `arbolVisto` debería devolver árbol siempre que el modelo empiece por `a_`, `arbol`, `pino` o `secuoya` (ya existe `MP.esArbol`, mapa.ts 655), marcado como `suelto: true` si `hayArbol` es falso; así `M.talar(..., suelto)` ya lo guarda. Ojo: `tipoEn` (mundo.ts 1456) solo cambia a pradera en `esArbolado`, así que ahí el tocón depende de `esTocon`, que sí funciona. Test: recorrer todos los biomas y exigir que todo modelo de árbol sea talable.
- **Coordenadas para probar (mapa actual):** pradera 8001,8082 (frutal) y 8018,8080 (redondo); colina 7966,8127; sabana 28176,11875 (baobab); arena 11016,8470 (palmera).

### P003 · HECHO en 0.99.459 · media · (U007) Parecen árboles y tampoco se talan: matorrales, árboles quemados, cactus y los árboles de adorno junto a las casas
- **Qué pasa:** los arbustos `mata` (muchísimos: 624 a 60 casillas de la ciudad, solo en pradera), los tocones quemados (`f_quemado`), los cactus y chumberas y los troncos caídos (`f_caido`) no hacen nada con el hacha y nadie lo explica. Junto a cada casa y granja sale además un arbolito de adorno (`arbolillo`). **[medido y visto]**
- **Dónde:** `src/tres/arbolSuelto.ts` 14 y 18 (`mata` excluida), `RAROS` en `src/tres/vista.ts` 31, `src/render/alrededores.ts` 5-6.
- **Arreglo:** que la mata se corte de un golpe (1-2 de madera o fibra), tronco caído y árbol quemado den madera, cactus algo de agua o fibra; y si algo es solo adorno (jardín de una casa), un aviso corto: «Es del jardín de un vecino».

### P004 · HECHO en 0.99.458 · media · (U006) Ya hay piedras dibujadas por todo el mapa que parecen picables y no lo son
- **Qué pasa:** `p_piedras`, `p_penasco`, `p_risco`, `p_cresta` (y menhires, agujas y arcos `f_*`) salen a cientos en montaña, alta montaña, cumbre, tierras rojas, tundra, desierto, taiga, arena, ceniza, cañón, etc.: ninguna se puede picar. En pradera, colina y bosque casi no hay (0,5 % en pradera, 1,2 % en colina), que es justo donde se empieza. **[medido]**
- **Por qué:** el pico solo mira yacimientos y filones de cueva: `picazo` en `src/main.ts` 6252 (`yacimientoCercaRey()` / `filonCercaRey()`); si no hay, solo suena un clic.
- **Arreglo:** función `rocaVista(x, y)` gemela de `arbolVisto` (mismo azar que el dibujo; en `RAROS` el penasco sale con `M.azar(x,y,87)`), 3-4 golpes, +10 piedra al fardo del Rey y la casilla marcada como `despejada` un tiempo (rebrote largo). Sembrar más peñascos en pradera, colina, bosque y taiga (subir su probabilidad en `RAROS`). Que con el pico salga el mismo resaltado que con el hacha.

### P005 · HECHO en 0.99.459 · leve · Portada: parece que siempre hace falta cuenta
- La primera vez sale marcado «Mundial» y el texto «Para jugar necesitas una cuenta (gratis)». No dice que «Un jugador» no la necesita hasta que ya has entrado ahí. **[jugado]**
- **Arreglo:** «Para el Mundial y para jugar con amigos necesitas una cuenta. "Un jugador" no la necesita», o empezar con Un jugador marcado.

### P006 · HECHO en 0.99.459 · leve · Nombres de reina para el «primer rey»
- El azar puede dar «Yo, Urraca I… soberano» (Urraca, Sancha, Elvira están en la lista y todo lo demás habla en masculino, y el retrato es de hombre). **[código]** `SUG_REY` en `src/main.ts`, justo antes de `proclamaBautizo`.
- **Arreglo:** dejar solo nombres de rey o permitir elegir Reina.

### P007 · HECHO en 0.99.459 · leve · El nombre de la capital se pide dos veces
- En «Funda tu imperio» y otra vez al colocar el castillo. **[jugado]** Arreglo: en la segunda ventana, enseñar ya el nombre como texto con un lápiz para cambiarlo.

### P008 · HECHO en 0.99.459 · leve · Tutorial «Tus trabajadores»: dibujo que no corresponde
- El texto dice «buscan trabajo solos (campana +1)»: el dibujo del casco/obrero se ha cambiado por una campana amarilla, que en el juego es la alarma. **[jugado, captura 055]** `src/juego/tutorial.ts`, paso `trabajadores`; el cambio lo hace el filtro de `render/iconos.ts`.

### P009 · HECHO en 0.99.459 · media · Tutorial del aserradero: «los árboles que ya están en pie cuentan», pero la mayoría de los que se ven no cuentan
- La parcela solo da por buenos los árboles de especie (`MP.esArbol`, modelos `a_`) y no los de adorno (`arbol`, `pino`), que son la mayoría alrededor de la ciudad (235 de 290 en pradera a 60 casillas). Es justo lo contrario que el hacha del Rey (P002): él solo tala los de adorno. **[código + censo medido]**
- Y al revés: cuando el leñador corta uno de especie en pradera, `M.talar(x, y)` devuelve falso (no está en `FRAC_ARBOL`), así que el árbol del mapa no se quita. **[código, sin ver en pantalla]**
- **Dónde:** `src/main.ts` 6590 (`silvestreEn`) y 6592 (`BA.alCaer.f`).
- **Arreglo:** misma función única de P002 para Rey, leñadores, plataforma y tutorial.

### P010 · HECHO en 0.99.459 · media · Fácil quedarse sin nada de madera al empezar y sin entender por qué
- Si se cierra la barra de parcelas (Esc) al poner el aserradero, o se eligen casillas sin pulsar «Plantar», el aserradero queda con 3 trabajadores y **0 madera para siempre**. En una prueba así, la ciudad estuvo 15 minutos con 0 de madera, 878 de oro y sin poder construir nada: ni «Próximo» ni el objetivo («Entrena 3 soldados», que también pide madera) lo decían; solo la tarjeta del tutorial, que ya se puede haber saltado. **[jugado con bot, minutos 5-20]**
- **Arreglo:** al cerrar la barra con huecos, plantar solos los brotes si hay oro (o preguntar); y cuando la madera es 0 y ningún aserradero da, cambiar el objetivo a «Tu aserradero no tiene árboles» con botón que lo abra. Marcar el edificio con su icono de aviso encima.

### P011 · HECHO en 0.99.462 (4-5 tipos en los primeros niveles, cuevas con 3 vetas de lo que falta, comprar con oro; sin botón «Llévame») · grave · La ofrenda del castillo 3 (obligatorio para la Era 2) es un muro
- **Qué pasa:** la Era del Hierro exige castillo 3, y su ofrenda pide 5 de cada uno de estos siete: sal gema, azufre, turba, carbón, lignito, cobre nativo y estaño. En la superficie hay vetas de sal gema a 44 casillas de la ciudad (8021,8138), azufre a 144 y turba a 237; de **carbón, lignito, cobre nativo y estaño no hay ninguna a menos de 260**. **[medido con las vetas del mapa]** El resto sale en cuevas, pero al azar: en las **8 cuevas más cercanas** (de 123 a 210 casillas, 576 vetas en total) hay 8 vetas de carbón, 12 de lignito, 9 de cobre y 10 de estaño, repartidas de modo que ninguna cueva tiene las cuatro cosas en cantidad, y cada veta da 1 o 2. **[medido]**
- Para la ofrenda del castillo 2 (siete tipos comunes) el Rey a pie tardó unos 9 minutos de paseo y gastó casi un pico entero: eso está bien. **[jugado con teclas]** El salto del 2 al 3 es enorme en comparación.
- Los castillos 4, 5 y 6 piden siete u ocho minerales más cada uno, cada vez más raros: hierro, plata, platino, tungsteno… Son otras tres excursiones de cuevas antes de la Era 3.
- El estudio de dificultad (`02_DIFICULTAD.md`) no cuenta estas ofrendas, así que sus minutos por era son demasiado optimistas.
- **Dónde:** `src/juego/ofrendas.ts` 16 (reparte los 100 minerales por orden, sin mirar dónde salen); `src/juego/cuevas.ts` 110 y `generarUno` (qué vetas pone cada cueva).
- **Arreglo:** (a) pedir 3 o 4 tipos por nivel, no 7; (b) que las dos cuevas más cercanas a la ciudad lleven siempre al menos 3 vetas de cada mineral que pide el siguiente castillo; (c) que el panel del castillo tenga un botón «Llévame» que marque la cueva o veta más cercana de lo que falta; (d) poder comprarlos en el mercado a cambio de oro, que sobra (D004).

### P012 · HECHO en 0.99.462 · media · Consejo de la mochila encima de la partida, con todo oscuro
- **Qué pasa:** en la vista del Rey sale el consejo «Tu Mochila» y la pantalla se oscurece entera hasta que lo cierras o abres la mochila. El Rey sigue andando, nadando y picando a oscuras, y la horda ataca la ciudad mientras tanto. En la prueba estuvo así más de cinco minutos.
- Además el recuadro amarillo señala el botón **«Palacio»**, no una mochila: con la vista del Rey no hay ningún botón que se llame así y el jugador no sabe qué tocar. **[jugado, capturas 122, 126 y 141]**
- **Dónde:** `src/juego/tutorial.ts` 43 (`INTROS.mochila`, foco `#b-mochila`).
- **Arreglo:** en la vista del Rey, no oscurecer: solo la tarjeta. Texto según la vista: «Pulsa U, o Palacio y luego Mochila». Que caduque solo a los 20 segundos.

### P013 · HECHO en 0.99.462 (aviso al salir) · media · Cuando el Rey sale a buscar minerales, sus soldados se van con él y la ciudad se queda sin defensa
- Con la orden de fábrica «Tropas: te siguen», los lanceros acompañan al Rey a 100 casillas; llega la horda y el informe dice «Derrota: 0 enemigos vencidos, 2 bajas propias». Pasó en dos salidas seguidas. **[jugado, captura 126]**
- La ofrenda obliga a salir, así que castiga justo a quien hace caso al objetivo. Nada avisa al salir.
- **Arreglo:** que al alejarse más de 30 casillas la mitad se quede de guardia sola, o que pregunte la primera vez. Con la horda a menos de 3 minutos, aviso «La ciudad se queda sola».
