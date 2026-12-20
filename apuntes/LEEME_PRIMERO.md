# Era de las Guerras — apuntes (léelos enteros: son cortos a propósito)

City builder 2D online con ejército: fantasía (lagartos, dinosaurios, dragones) + steampunk. Vite + TypeScript + canvas.
Web: https://anto9n999.github.io/EraDeLasGuerras/ · Repo `anto9n999/EraDeLasGuerras` (rama `main` → Actions → `gh-pages`).
Historial de versiones: `apuntes/FASES.md` (una línea por versión) y `git log`. Aquí solo lo que hace falta para trabajar.
Otros apuntes vigentes: `PREGUNTAS.md` (dudas para el usuario), `HISTORIAS.md` (diseño de los modos historia),
`PANTEON.md` (diseño de los dioses), `MAPA_MENTAL.html` (ideas; lo que no tiene ✓ está pendiente).

## Reglas del usuario (no romperlas)
- (18-12) PROHIBIDO usar emoticonos, ni en el juego ni en el chat (filtro global en `render/iconos.ts`).
- (16-12) Todo lo negativo del city builder (crimen, fuego, plagas, inundaciones, huelgas…) debe poder prevenirse y arreglarse con previsión y preparación.
- Español siempre; el usuario no programa: explicar en palabras sencillas. Modo autónomo; dudas en `PREGUNTAS.md`.
- **Nada sale de la nada**: sin premios del tutorial ni logros; lo comprado/comerciado/tributado llega en caravana, barco o tren
  hasta el almacén; las obras las hacen obreros que llevan los materiales; la producción la llevan transportistas; las
  reparaciones también. Todo ingreso nuevo tiene que tener un origen físico visible.
- **NPC con cabeza**: vecinos en su puesto con su herramienta; todos los NPC andan con la regla del Rey (`transitable`: nada de
  cruzar acantilados ni agua) usando `juego/andar.ts`.
- **Edificios útiles en varias eras**: 5 aspectos + 5 valores que nunca bajan (`juego/mejorasEra.ts`, test) + dibujos en
  `ERA_DIB` de `render/edificios.ts` (tsc falla si falta uno) + efecto jugable aplicado de verdad.
- Mapa procedural aprobado (semilla en `mundo/mundo.ts`): **ampliar, nunca rehacer**. Si cambia el terreno, regenerar
  `POSICIONES` de `imperios.ts` (un test lo vigila).
- Pixel art. Audio CC0 (créditos en `public/CREDITOS.txt`). Sin monetización. Prioridad: **PvE y ciudad**; PvP es un añadido.
- Versiones **0.x** (no hay 1.0 hasta que el usuario diga que está acabado). Anti-trampas en servidor: solo entonces.
- El juego NO ha salido: se pueden cambiar guardados, mundo y base de datos sin migraciones.
- Nunca secretos en el repo. El código/cuenta de admin está en `apuntes/ADMIN.md` **solo en el PC** (no en git).


## Decisiones ya tomadas (no volver a preguntar)
- (19-12-2026) **3 MODOS DE JUEGO** (petición del usuario, v0.99.293, `juego/modos.ts`): **Un jugador** (sin red ni cuenta, guardado en el navegador), **Multijugador privado** (amigos por nombre de Rey + salas con código; el anfitrión invita a amigos aceptados; red P2P en la sala `eradelasguerras-priv-CODIGO`; cada uno guarda su reino en su navegador) y **Mundial** (el mundo de siempre, un único servidor, sobrevive el más fuerte). En Un jugador y Privado se elige mapa: el ACTUAL (semilla original) o PROCEDURAL (otra semilla, mismas zonas Z1-Z4). Sin modo elegido = Mundial. El mundo compartido de la nube se apaga en un solo sitio: `N.usarMundoCompartido` (nube.ts). Tablas `era_perfiles`, `era_amistades`, `era_salas_privadas` (`supabase/modos_v099293.sql`, aplicado). En mapas procedurales los poblados NPC se buscan y se recuerdan en el navegador (`era.poblados.SEMILLA.id`).
- (18-12-2026) Todo lo que se desbloquea con la Z4 se llama «ERA POLAR» y es la ERA 6 (respuesta del usuario; se llega por la Z4, no por la Biblioteca).
- (17-12-2026) Los edificios polares nuevos son de PIEDRA AZUL (kit.MAT_POLAR), no nevados (respuesta del usuario).
- (17-12-2026) La Forja del Ascenso es de la ÉPOCA POLAR (respuesta del usuario): sin era, sólo la abre el hallazgo en las ruinas de la Z4; se dibuja siempre con materiales polares (kit.MAT_POLAR) y no sale en el menú hasta descubrirla.
- (17-12-2026) Respuestas del usuario: los edificios de las ciudades NPC se quedan con 1 cara (son decorado) · la Z4 va DESPUÉS de acabar bien los modos historia · las cartas de capítulo se pueden desactivar en Opciones (hecho v0.99.131) · las ciudades NPC tienen zona protegida (no se funda ciudad, colonia ni puesto en sus murallas ni en sus campos).
- (17-12-2026) Quitado el botón genérico «💍 Boda real» de Imperios: las esposas sólo salen de los modos historia (las bodas de partidas antiguas se siguen viendo y dando su efecto).
- (17-12-2026) Esposas alternativas «de la corte» (cortejo.ts, v0.99.122): hija del pueblo, de mercader, dama noble, hija de veterano, sabia y dama de la corte de otro jugador. Bonos pequeños: las de los modos historia siempre mejores (hay test). Una sola Reina entre todas.
- **Zonas del mundo (usuario, 15-12-2026):** Z1 = el continente donde se funda el castillo y la capital; Z2 = el Mar del Poniente (solo islas, oeste); Z3 = las Tierras Reinadas (zona final con ciudades enemigas, este). Barcos enemigos por zona en `src/juego/barcosEnemigos.ts`.
- (15-12) Partida nueva+: QUITADA (v0.99.56). Más adelante se hará otro sistema; no rehacerla sin preguntar.
- (15-12) Las rampas las ven y usan todos los jugadores (tabla era_rampas por semilla).
- (15-12) Ferrocarril importante: trenes con vagones según potencia (más vagones = más lento, hasta pararse).
- Minas (respuesta 14-12): la colonia minera funciona como una MINICIUDAD: hay que llevar colonos, tropas y recursos; y una
  línea de transporte colonia↔metrópoli, optimizada: la colonia sobrevive con lo justo y lo demás va a la metrópoli.
- De Cities Skylines NO quiere zonas que construyen solas (v0.72 deshecha): quiere transporte público tematizado (caballos, reptiles,
  vapor) y que la gestión eficiente de carreteras importe.
**Era del Éter = steampunk mejorado, NUNCA futurista** (nada de neón, hologramas, drones ni cristales flotantes): más latón,
cobre, engranajes, vapor; el éter solo como líquido azul en faroles/depósitos (`PAL_ETER`, `mejoraEter`, `crist` = farol) ·
Combate con órdenes tácticas (Z) · relevo del anfitrión al de mejor ping · jefes de mundo compartidos por la red y también
en solitario · caravana del mercado de ~12 min en Era 1: bien · puerto/estación solo cobran cuando llega el barco/tren ·
la niebla esconde vecinos e imperios · tiempo real, un mundo, máx. 4 reyes · sin facciones (diplomacia) · ser conquistado
solo cuesta recursos · cuenta con correo obligatoria en la web · todo se desbloquea poco a poco · mapa 32768² con 9 imperios NPC.


## Cómo trabajar
- `npm ci` (una vez) · `npx tsc --noEmit` (rápido) · `npm test` (~1160 tests, varios minutos) · `npm run build`.
- **Publicar = commit + push a `main`** (Actions pasa tests, compila y sube). Los tests deben pasar antes.
- Al acabar cada versión: subir `version` en package.json, añadir 1 línea en FASES.md y en «Últimas versiones» de aquí,
  y ✓ en MAPA_MENTAL.html (editar la línea exacta).
- **Probar en el navegador (nube)**: `npx vite --port 5199` en segundo plano + Playwright (Chromium ya instalado) contra
  `http://localhost:5199/?sinred`. Esperar `window.era.listo()`, `era.jugar()`, `era.buscarSitio()` (pone `{tx,ty}`) y
  `await era.fundar('Prueba')`; saltar el tutorial. Ganchos de `window.era`: estado, cam, construir(tipo,x,y), sel(id),
  simular(s), truco, avanzarEra, horda, mil. `localStorage era.clima='no'` apaga el tiempo visual. Los `scripts/*.mjs`
  usan Edge de Windows: solo en el PC.
- Base de datos Supabase (`lnhuvgfnlydddorzuvzm`): cambios en `supabase/*.sql`, aplicar con `node scripts/sql.mjs archivo.sql`
  (necesita `SUPABASE_TOKEN`). El proyecto gratis se pausa tras ~7 días sin uso (lo reactiva el usuario).

- (18-12) El artifact del mapa mental (slug a1cadff5-…) ya NO existe en esta cuenta: la copia buena es `apuntes/MAPA_MENTAL.html`.

## Cómo animar (directiva de animación, v0.99.276-282; código en `src/render/animar.ts`)
- Todo se mueve a PIXEL ENTERO: nada se escala, se gira en ángulo raro ni se emborrona. Cada fotograma vuelve a colocar las piezas
  del dibujo (piernas, cuerpo, arma) en su sitio, como un animador de sprites. Los píxeles que se mueve dependen del tamaño (`unidad`).
- Nadie dibuja las animaciones a mano: se DERIVAN de los 2 fotogramas de andar del sprite (`fotograma(base, anim, i, inerte)`).
  Animaciones y fotogramas (`FOTOGRAMAS`): reposo 4 (respira), andar 4, golpes 4 (tajo/estocada/mazazo/embestida), disparo 4, herido 2, muerte 4.
- Criatura nueva = darle BUENOS 2 fotogramas de andar: en el generador `gr(...)` de `render/criaturas.ts` (patas con hueco entre los pies
  para que el esqueleto separe las piernas; los que vuelan, 2 posiciones de ala: arriba y abajo). Sin patas (serpientes, aves) se mueve el torso.
- Gesto del ataque: `gesto(tipo)` decide por el nombre. Bestias y aves -> `embestida` (regex `RE_BESTIA`); armas grandes -> `mazazo` (`RE_MAZA`);
  lanzas -> `estocada` (`RE_LANZA`); el resto, `ataque` (tajo). Si añades una especie con un nombre nuevo, AÑADE su prefijo a `RE_BESTIA`
  (`animarZona.test.ts` lo vigila para las 36 de zona). Las tropas con arma llaman a `marcarArma` para que el arma gire sola alrededor de la mano.
- Los voladores en el mapa usan `['andar', (floor(now/160+id)%2)*2+1]` (aletean); vehiculos y maquinas: `inerte = true`.
- Comprobar siempre en una hoja de fotogramas (ver `hoja`/`anim` en el scratchpad: dibuja andar 0-3, golpe, herido y muerte) antes de dar por buena una criatura.

## Mapa del código
- `src/main.ts`: estado y guardado, entrada, cámara, HUD/paneles, construir (`motivoNoColocar`), dibujo, red, bucle
  (`actualizar` → obreros/transportistas/caravanas/mantenimiento). OJO: la niebla se declara al principio del archivo (TDZ).
- `src/mundo/`: `mundo.ts` (terreno: `tipoEn`, `VELOCIDAD`, `nivelEn`), `arboles.ts`. `src/render/`: mapa, sprites,
  edificios (`DIBUJO`, `ERA_DIB`), unidades, castillos, criaturas, flora, arboles. `src/red/`: p2p (PeerJS), nube (Supabase), moderacion.
- `src/juego/` (lógica pura con test): **economia** (recursos, `DEF` edificios, `REQUISITO`, `tasas`, `simular`, castillo) ·
  **combate** (tropas `DEFU`, hordas, bestias salvajes, torres, `Entorno`) · ruta (A*) · andar (A* para NPC) ·
  **obras** (obreros) · **transportistas** · **transporte** (caravanas) · mercantes (barco/tren) · mantenimiento ·
  habitantes (vecinos con oficio) · vida/sociedad/dogmas/emergencias (horarios, ánimo, religión, incendios, crimen, salud) ·
  bestias/trofeos/fauna/flora (mochila, recetas) · heroes (Rey, equipo) · imperios/ofertas/diplomacia/comercio/pvp/espionaje/pasos ·
  mar · minas/minerales/cuevas · tecnologia · mejorasEra · niebla · clima/eventosEstacion/eventosGlobales · leyendas (jefes) ·
  desbloqueos/tutorial/guia/logros/indice (libro) · caminos · castillo · escalas · ritmo (bot de equilibrio).

## Trampas conocidas
- Tests que vigilan reglas: todo ingrediente de `FL.ITEMS` debe estar en alguna receta; los valores de `mejorasEra` no bajan;
  `POSICIONES` de imperios válidas para el mapa actual.
- `eco.porteo = true` solo en directo: la producción espera en `b.stock` a los transportistas. En la simulación de «mientras
  estabas fuera» `porteo=false` y entra directa (y no hay desgaste ni barcos).
- Sin `e.obreros` (tests antiguos, ritmo.ts) las obras avanzan solas; con obreros, `ritmoObra` = 0 si faltan materiales.
- Los edificios se dibujan en 2×2 casillas; `b.x+1, b.y+1.5` es su centro/puerta para combate y caminos.
- Claves de casilla guardadas = `y*32768+x` (`caminos.ANCHO_MUNDO`).


## PENDIENTE (lo único que queda anotado)
- Pulir el juego y el contenido (pedido 19-12-2026): errores, cosas feas, equilibrio, textos. Sin inventar sistemas nuevos.
- Necesitan servidor/otros jugadores: rutas comerciales entre jugadores (asaltar/escoltar caravanas) · eventos de servidor
  (invasión gigante cooperativa).
- En el PC (no en la nube): probar los modos historia a mano de principio a fin. Historias de la Z4 (opcional).
- Preguntar al usuario (NO antes del 22-12, en el PC): ¿repositorio privado?
- Al final del todo, NO antes:
- **ÁRBOL DEL SABER (pedido del usuario, 19-12-2026, v0.99.281):** un ÚNICO árbol para aprenderlo todo, radial como el de Albion (`src/juego/arbolSaber.ts` + tablero `src/render/tableroSaber.ts`, botón «Saber» junto a Construir, Mayús+Y). Sustituye a las tecnologías de la Biblioteca, las habilidades del Rey y los grandes árboles. Al empezar solo se sabe: castillo, casa, campo y armas básicas. Se aprende con FAMA que se gana haciendo cosas (estilo Albion): construir y población → ciudad; golpear con un tipo de arma → fama de ese tipo; recibir golpes con una armadura → la suya; entrenar y abatir → ejército; cazar/domar/cabalgar → bestias; navegar → mar; experiencia y caminar del Rey → rey; un 10 % de todo → saber. Edificios se pagan con fama de ciudad, tropas con la de ejército, tecnologías con la de saber. Las armas de mazmorra NO se aprenden (decisión del usuario). Se genera solo a partir de los datos: **todo edificio, arma/armadura del Rey, tropa entrenable, pieza del arsenal, tecnología, habilidad o nodo de gran árbol nuevo entra solo en el árbol** (el test comprueba que esté). Bloqueos en `E.motivoNoEdificio` (`E.sabe(eco, 'ed:'+t)`), forja del Rey (`pz:`), entrenar (`tr:`) y arsenal (`ax:`). Partidas viejas: `asegurarSaber()` les da lo que ya tenían o podían hacer en su era.
  - **v0.99.284 (pedido del usuario): COMO CITIES SKYLINES.** Ya no hay fama por ramas para pagar. Los EDIFICIOS llegan solos con los HITOS DE POBLACIÓN (`HITOS` en arbolSaber.ts: 26 hitos, de 10 a 2.600 habitantes, cada uno en su era; los edificios clave para pasar de era van en el primer hito de su era). Lo demás se compra con PUNTOS que se ganan al SUBIR DE NIVEL el reino (experiencia = todo lo que antes daba fama) y con cada hito. Sin tiempo de estudio. El tablero dibuja un ANILLO POR ERA (las eras futuras en sombra con línea discontinua, la actual con borde dorado) y abajo la barra de nivel, los puntos y el siguiente hito. Plan y motivos: `apuntes/PLAN_RACIONAR.md`.
- **PLAN DE RETOQUES FINALES — DESBLOQUEO LENTO (pedido del usuario, 16-12-2026).** Cuando todo el contenido esté hecho y pasemos a los retoques finales, hay que hacer que edificios Y mecánicas se desbloqueen despacio, para que el jugador tenga tiempo de adaptarse. No solo edificios: también mecánicas (monstruos nocturnos, incendios y policía, calamidades, espías, rumores, facciones, plagas, etc.). Ejemplos: los monstruos nocturnos empiezan a aparecer al buen rato de empezar la partida; los incendios, la delincuencia y la policía no se activan ni se necesitan hasta que el jugador haya avanzado; así con todo. Las hordas deben ir a la par del TIEMPO ACTIVO que el jugador lleva jugando (no del reloj real). Método: una tabla única de «tiempo activo / nivel de ciudad / era mínima» por mecánica y edificio, y que cada mecánica la consulte antes de activarse. NO hacerlo todavía: primero terminar el contenido.
  - **HECHO en v0.99.285 (pedido del usuario): `src/juego/ritmo.ts`** = la tabla única. Cada mecánica (hordas, incendios, noches con monstruos, crisis, crimen y bandas, luna roja, calamidades, volcanes y migraciones, justicia y espías, traiciones) pide minutos de juego ACTIVO (ventana delante y tocando algo en los últimos 3 min; `eco.tActivo`) y habitantes; desde la Era del Vapor todo está activo. Avisa 5 min antes y al llegar (`eco.ritmoVisto`). Las partidas viejas con ciudad crecida quedan con todo activo. Lo NUEVO que ponga dificultad debe colgarse de esta tabla (`RTM.activa(eco, id)` en main). Los edificios ya llegan despacio por los hitos de población del Árbol del Saber (v0.99.284).
  - **v0.99.288 (pedido del usuario): estudios por tipos y soldados instruidos.** La Universidad lleva FACULTADES (módulos, `educacion.ts`: ingeniería, medicina, leyes, ciencias, artes) que convierten titulados superiores en especialistas; el efecto de cada una se aplica en el bloque de educación de main.ts (ciencias multiplica la xp en `famaS`). La Academia de oficiales lleva ESCUELAS (`instruccion.ts`: maniobras, esgrima, tiro, tácticas, estado mayor): las tropas que descansan en el territorio ganan grados (`u.ins`) que suben vida y ataque en `combate.ts` (`vidaMax`, `danio`).
  - **v0.99.289: más contenido de la Era del Éter y la Polar.** 12 tecnologías con mejoras reales (`ef` en `tecnologia.ts`, se suman en `arboles.ts` vía `EF_TEC`; las `polar: true` solo con `saber.polar`), 3 escalones más en cada rama de los grandes árboles (fila 6 = Éter, 7-8 = Polar) y 11 armas/armaduras del ejército (las `polar: true` van a la Era Polar del árbol). Las armas con `terreno`/`vsTerreno` ya pegan más en su terreno.
  - **v0.99.290: edificios y tropas de la Era Polar.** Bastión de las nieves (entrena las 6 tropas de `tropasHielo.ts`, que en los biomas del norte están «en su terreno»), Invernadero termal (comida fija, gasta carbón) y Baños termales (+20 de ánimo por nivel). Dibujos en `render/fachadasHielo.ts`; los tres piden el hallazgo `era_polar`, que se da en `mirarHitos` al entrar en la Era Polar. Las tropas del hielo NO piden el vuelo polar (eso es solo para las polares que vuelan).
  - **v0.99.291: edificios y tropas de la Era del Éter.** Colegio del Éter (entrena las 6 tropas de `tropasEter.ts`, una de ellas voladora: jinete de grifo), Destilería de éter (3 de éter/min en cualquier tierra, gasta 2 de carbón) y Jardín flotante (+16 de ánimo por nivel). Dibujos en `render/fachadasEter.ts`. Piden edificios previos (cuartel + universidad, latonería, parque), no hallazgos.
  - **v0.99.292: edificios y tropas de la Era Industrial.** Fuerte de ladrillo (entrena las 6 tropas de `tropasIndustria.ts`: infante de línea, tirador de élite, ametrallador de vapor, coracero de acero, pelotón de morteros y húsar de carabina), Hilandería (12 de oro/min, gasta 1 de carbón) y Galería comercial (+10 de ánimo por nivel). Dibujos en `render/fachadasIndustrial.ts`. Regla del usuario: NADA de soldados ni habitantes en silla de ruedas (ni nada que lo parezca, como un velocípedo visto de lado).
  - **v0.99.293: modos de juego.** Portada con Un jugador / Multijugador privado / Mundial (ventana `dlg-modos`); cambiar de modo guarda, apunta `era.modo` y recarga (cada modo tiene su semilla y su guardado: `MJ.sufijoGuardado`). Probado: mapa procedural nuevo carga en ~9 s y se funda; reglas de amigos y salas probadas en la base de datos (transacción deshecha). Sin probar con dos cuentas reales a la vez.
  - **v0.99.294: varias partidas y virrey.** Un jugador: índice `era.partidas.solo` (nombre, mapa actual/procedural, semilla), hasta 12, cada una con su guardado `…solo.<id>`; las de v0.99.293 (`solo.actual`, `solo.pN`) salen en la lista. Privado: cada sala con nombre (columna `nombre`). Virrey (`juego/virrey.ts`): `Colonia.vir`; lo es un hijo/hija mayor sin destino (`Hijo.virrey` = id de la colonia) o un oficial de teniente para arriba (deja su compañía; si se le destituye, se retira). Bonos en `colonias.ts`/`economia.ts`; tareas automáticas en `tickVirreyes` (main.ts) cada 20 s.
  - **v0.99.295: monstruos nocturnos por habitantes.** `NC.nivelNoche(poblacion)` sustituye al día del reino para decidir qué monstruos vienen y cuántos (la luna roja sigue con el calendario; los que no vienen cada noche se turnan con el día del calendario). 5 nuevos con mecánica propia: ratas de sombra (comen comida, no saquean), espectro de la fragua (prende edificios), madre de la camada (4 crías al morir), aullador del campanario (aturde a tus soldados), ánima del osario (cura a los monstruos). Pócimas nuevas: Humo de azufre y Tapones de cera. Mecánicas en `tickMecanicasNoche` (main.ts, cada fotograma).
  - **v0.99.296: biomas exclusivos por zona (etapa 1 de 3).** Z2 (`biomaPoniente`): pilares (`pilarPoniente`, columnas estrechas con terrazas y explanada arriba, archipiélago denso + sueltos), islas de acantilado, islas volcánicas (cono con cráter), bosque hundido y prado marino (`saborIsla` reparte el carácter de las islas vírgenes/salvajes). Z3 (`biomaReinado`): grieta de dragones (`grietaDragones`, hondonada con anillo de roca y simas), cañones (`canonRegion`, mesetas de paredes rectas; sustituyen a la sierra), bosque de pilares; ya no hay pradera/bosque/desierto del mundo viejo. Z4: icebergs en la banquisa y montaña de hielo (sin tundra ni taiga: pasan a estepa del mamut y bosque de escarcha). Z1: secuoyas gigantes lejos del inicio (sprite `deco.secuoya`; fundables como el bosque). 11 tipos nuevos (40-50) con sprites, rocas y decoraciones; heredan fauna/flora por `HERMANOS`. Siguen comunes (terreno primitivo): mar, costa, playa, río, lago, cascada, acantilado, cumbre, glaciar. Test `zonasExclusivas.test.ts`. FALTA (etapas 2 y 3): 20 aves exclusivas de los pilares y aves gigantes montables; dragones nuevos de la grieta; plataforma en la secuoya con construcciones; Z5 en `apuntes/Z5_CUEVAS.md` (solo idea).
  - **v0.99.297: 20 aves de los pilares y 16 dragones de la grieta (etapa 2 de 3).** Tabla en `src/juego/bestiasZona.ts` (`FICHAS_AVES`, `FICHAS_DRAGONES`): de ella salen `DEFE` (bestias.ts), `DEFU` (combate.ts), `FICHAS_BESTIAS` (render/criaturas.ts) y `ESCALA_BESTIA`. Aves: 8 pequeñas (no se montan: `noMontable`), 7 poderosas y 5 gigantes montables que vuelan (roc, águila gigante, cóndor titán; albatros colosal y ave del trueno legendarias). Solo anidan en `T.PILAR`; cada pilar alto tiene su nido arriba (`M.pilaresEn`, claves `p…` en `B.nidosEn`). Dragones nuevos de formas distintas (alados, con patas, sin alas, serpientes, bicéfalo…) del dragoncillo al Titán de la grieta; anidan en `T.GRIETA_DRAGONES` (algunos también en cañón, ceniza o chatarral). Tests en `bestias.test.ts`. FALTA: plataforma en la secuoya (etapa 3).
  - **v0.99.298: plataformas en secuoyas (etapa 3 de 3).** Edificio `plataforma_secuoya` (4×4, madera, necesita aserradero): solo en el bosque de secuoyas y con un árbol dentro (`PLT.motivoSitioPlataforma`). Terminada, encima caben casas, almacenes, torres y tabernas (`PLT.EN_PLATAFORMA`): tienen que caber enteros, se pintan elevados `PLT.ALTURA` casillas y no piden calle ni puerta libre. Se dibuja a mano (`dibujarPlataforma` en main.ts: cubierta, tronco, postes, escalera de cuerda) y tiene vista de menú en `render/fachadasArbol.ts` (4 vistas). No se mueve y no se derriba con cosas encima. Lógica en `src/juego/plataformas.ts` + test. IDEAS: bonos por vivir en las copas (a salvo de bestias del suelo), más edificios encima, pasarelas entre plataformas. Z5 (cuevas y galerías): solo diseño en `apuntes/Z5_CUEVAS.md`.
  - **v0.99.299:** animaciones de las 20 aves y 16 dragones nuevos revisadas fotograma a fotograma (alas, patas, golpe, herido, muerte); los 36 atacan con embestida (antes caian en el tajo); nueva seccion «Como animar».
  - **v0.99.300:** plataformas en secuoyas, comprobado en el navegador: guardar y recargar conserva plataforma y casa; tocar una casa elevada la selecciona (el clic busca primero en la casilla desplazada `PLT.ALTURA`, `clicEnMundo`) y su panel ofrece Girar y Mover. Gancho `era.seleccionActual()`.
  - **v0.99.301: ecología de la fauna y sonido del modo Rey.** `FA.intencion` (fauna.ts): los herbívoros huyen de la fiera a 6 casillas, las fieras acechan despacio a la presa a 9 y se lanzan de cerca (no la matan), y el susto de uno se contagia a su especie (`moverFauna`). `src/juego/sonidoRey.ts`: pisadas según el suelo (10 superficies, `A.pisada`, sintetizadas) y fondo según el bioma y la hora (pájaros, grillos, viento, olas, ranas, cuervos, brasas, cristal; `A.fondoAmbiente`, `sonarFondoRey`); al correr levanta polvo. Rendimiento medido: ~55 fps con ciudad llena, sin puntos calientes.
  - **v0.99.302: fieras que cazan, vecinos que temen, hogueras de campamento (pedido del usuario).** (1) La fiera que acecha muerde a la presa a 1,4 casillas (`FA.danoMordisco`, `mordisco` en main.ts); si la mata reaparece a los 10 min como cualquier cazado. (2) Los vecinos huyen a casa si ronda una fiera a menos de 8 casillas (`fierasCercaCiudad` entra en el aviso de enemigos de `HB.actualizar`) y los soldados del Rey espantan y abaten las que tengan a 3 casillas (`soldadosVsFieras`). (3) Modo Rey: `src/juego/hogueras.ts`: quieto 3 s a más de 25 casillas de la ciudad, herido o de noche y con 3 de madera, enciende sola una hoguera (2 min, cura 2,5 %/s de vida y recupera aguante en 4 casillas, luz, crepitar; máx. 3; encargo diario nuevo `acampar`). El clima con efecto ya existía (`CL.EFECTO`).
  - **v0.99.303: INDUSTRIA DE LA ERA INDUSTRIAL, estilo Industries de Cities: Skylines (pedido del usuario: «todo automatizable»).** `src/juego/industria.ts` (puro, con test): 3 CADENAS de 2 etapas que funcionan SOLAS (cada planta coge del almacén lo que necesita y deja lo hecho; nada se acarrea a mano): forestal (tablonera: madera -> tablones; ebanistería: tablones + hierro -> muebles), agrícola (molino de vapor: comida -> harina; conservera: harina + hierro -> conservas), metal (laminadora: hierro + carbón -> chapas; fábrica de maquinaria: chapas + latón -> maquinaria). Las MERCANCÍAS viven en `eco.merc` (tope `capMerc`: 120 + almacenes + terminales). La TERMINAL DE CARGA vende sola lo que sobra de la reserva (`RESERVA_MERC`) a `PRECIO_MERC`, 20/min y nivel. La ciudad las gasta sola: muebles -> ánimo (`animoMuebles`, hasta +8), conservas -> comida cuando escasea (`comerConservas`), maquinaria -> +10 % a los extractores (`multProd` en `tasas`). Todo rinde según `eficiencia(e)` (falta de obreros = menos). Enganches en economia.ts: `simular` (tras el bucle de recursos), `tasas`, `felicidad`; estado de cada planta en `Edificio.ind` (panel: `textoPlanta`/`textoTerminal`); mercancías en el Inventario de recursos. 7 edificios nuevos (era 4, menú Industria > Cadenas industriales), dibujos con 4 vistas en `render/fachadasCadenas.ts`. Probado en el navegador (cadena completa produce y vende). IDEAS SIGUIENTES: camiones/vagones animados entre fábricas y terminal, fábricas únicas (como los edificios únicos del DLC), textil (hilandería como etapa 1), especialización por distrito.

## Últimas versiones
(Solo las últimas; el historial completo está en `apuntes/FASES.md`.)
- v0.99.292: Edificios y tropas nuevas de la Era Industrial: Fuerte de ladrillo (entrena infantes de línea, tiradores de élite, ametralladores de vapor, coraceros de acero, pelotones de morteros y húsares de carabina), Hilandería (oro a cambio de carbón) y Galería comercial (+10 de ánimo).
- v0.99.293: Modos de juego: Un jugador (sin conexión, mapa del mundo o procedural), Multijugador privado (amigos y partidas privadas con anfitrión, mapa del mundo o procedural) y Mundial (un único mundo para todos).
- v0.99.294: Varias partidas guardadas en Un jugador y en Privado (cada una con su nombre y su mapa: el del mundo o procedural) y el VIRREY de las colonias: un hijo, una hija o un oficial veterano que pide solo colonos y soldados y da ventajas según quién sea.
- v0.99.295: Monstruos nocturnos según los habitantes del pueblo y 5 nuevos con mecánicas propias (ratas que comen la comida, espectro que prende fuego, madre que suelta crías, aullador que aturde, ánima que cura) + 2 pócimas.
- v0.99.296: Biomas exclusivos por zona: pilares, islas de acantilado y volcánicas, bosque hundido (Z2); grieta de dragones, cañones, bosque de pilares (Z3); icebergs y montañas de hielo (Z4); secuoyas (Z1)
- v0.99.297: 20 aves exclusivas de los pilares (con aves gigantes montables) y 16 dragones nuevos de la grieta de dragones
- v0.99.298: Plataformas en secuoyas: bosque de secuoyas gigantes y plataforma de tablones donde se construyen casas, almacenes, torres y tabernas; idea de la Z5 (cuevas y galerías) escrita
- v0.99.299: Animaciones de aves y dragones nuevos revisadas + notas de como animar
- v0.99.300: Tocar un edificio elevado en una plataforma de secuoya lo selecciona; guardado comprobado
- v0.99.301: Ecologia de la fauna (presas y fieras, manadas) y sonido del modo Rey (pisadas y fondo por bioma)
- v0.99.302: Fieras que cazan presas, vecinos y soldados reaccionan a fieras, hogueras de campamento del Rey
- v0.99.303: Industria de la Era Industrial: 3 cadenas de produccion automaticas, 7 edificios, mercancias y terminal de carga
