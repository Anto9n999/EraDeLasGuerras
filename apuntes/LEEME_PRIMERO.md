# Era de las Guerras — apuntes (léelos enteros: son cortos a propósito)

City builder 2D online con ejército: fantasía (lagartos, dinosaurios, dragones) + steampunk. Vite + TypeScript + canvas.
Web: https://anto9n999.github.io/EraDeLasGuerras/ · Repo `anto9n999/EraDeLasGuerras` (rama `main` → Actions → `gh-pages`).
Historial: `FASES.md` (una línea por versión) y `DETALLE_VERSIONES.md` (detalle técnico desde v0.99.281): solo con grep.
Otros apuntes vigentes: `PREGUNTAS.md` (dudas para el usuario), `HISTORIAS.md` (diseño de los modos historia),
`PANTEON.md` (dioses), `Z5_CUEVAS.md` (diseño Z5), `PROPUESTA_EXPLORAR.md` (rol y exploración), `MAPA_MENTAL.html` (ideas; sin ✓ = pendiente).

## DIRECTRIZ DE ARTE (fijada por el usuario, 23-12-2026)
- **Ojos (pedido del usuario):** se retocan siempre a mano con `scripts/arte/ojos.py`: iris de tres tonos, pupila, brillo y blanco limpio, los dos iguales. Sin ese repaso no se publica un retrato con cara.
- **Modelo a seguir:** el retrato «de la derecha» de la prueba de la princesa de Escarcha: 128×128, busto entero y fondo de su tierra.
  Se probó 64×64 y no convenció; el dibujo liso sin rejilla tiene «demasiada resolución».
- **Rasgos:** píxel cuadrado de una sola rejilla, contorno oscuro, unos 40 colores por imagen, sombras frías y luces cálidas,
  luz desde arriba a la izquierda, ojos con su color bien visible, cara de tres cuartos. Personajes adultos y ropa discreta.
- **Escenas:** ilustración ancha (cartas, sagas, eras, bodas, cabeceras de menú) con la misma técnica y un movimiento pequeño encima
  (nieve, brasas, motas…) a saltos de 8 por segundo: `src/render/arteEscenas.ts`.
- **Tamaño en pantalla:** múltiplo exacto (128 o 256). Más pequeño, encoger suave (sin `image-rendering: pixelated`), o se comen filas.
- **Repaso obligatorio:** cada imagen se limpia (píxeles sueltos, dientes en el contorno) y se mira ampliada: ojos, boca, manos, adornos,
  letras falsas en el fondo, orejas de más. La que tenga fallos se repite (`elegidos.json`).
- **Cómo se hace:** `scripts/arte/LEEME.md`. Modelo libre y gratuito (Apache 2.0), apuntado en `public/CREDITOS.txt`.
- Los menús siguen en blanco y crema, nunca marrón oscuro. Lo del mundo 3D no cambia.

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
- (27-12-2026, .525) **Ciudades unidas** (usuario): una vez has estado en la ciudad de un aliado (o de un amigo sin guerra, o de las Tierras Reinadas) se puede «Viajar con guía» hasta ella. **Camino real** (`caminoReal.ts`, alias `CRE`): desde la 2.ª era, entre tu ciudad y la de un aliado o tu colonia; se paga según se hace y las caravanas van por él y tardan menos. Con amigos viaja por P2P (acción `camino`); en el Mundial, `supabase/caminos_v099525.sql` (aplicado).
- (27-12-2026, .525) **Puerto tierra adentro:** nadie se queda sin puerto. De 135 sitios al azar, el 16 % tiene agua al fundar, el 26 % la alcanza al crecer el castillo, y los demás la tienen a menos de 900 casillas: colonia en la orilla y puerto en su círculo. La Casa de Ultramar lo explica y enseña la orilla.
- (27-12-2026, .525) **Plaza de armas** (usuario): desde la Tribal, con el cuartel. La tropa que defiende forma allí y no tapa las calles; desde su panel se mandan rondas, guardia en las puertas y desfiles (`plazaArmas.ts`, `rondasCalle.ts`). Con enemigos cerca todos vuelven a defender.
- (27-12-2026, .525) **Más gente al principio** (usuario: «el inicio se siente lento»): unos 28 vecinos en media hora en vez de 24, e iguales desde los 100. La primera media hora puede traer hasta 17 novedades (antes 14).
- (27-12-2026, .525) **Comprar la ofrenda del castillo, solo algunos** (usuario): lo que no tiene ninguna veta a 240 casillas, y como mucho la mitad de los que pide (`OFR.vendibles`).
- (27-12-2026, .525) **Bestias agotadas:** cada golpe del Rey les baja la barra (tres la rematan) y, si el Rey está a más de 12 casillas, las remata la tropa en vez de recuperarse.
- (27-12-2026) **Toda partida nueva empieza en primavera, en los tres modos** (usuario): con amigos y en el Mundial el día y la noche son comunes, pero las estaciones son de cada reino (`CL.ponerDesfaseEstacion`, se guarda como `desfaseEst`). Usar `CL.estacionDe`/`quedaEstacion`, nunca `t % ESTACION_MS`.
- (27-12-2026) **Elegir sitio del castillo** (usuario): solo sale en rojo donde de verdad no se puede (`ZC.ablandar`; si se toca un risco, se pone al lado), se valora el sitio (piedra, árboles, llano; sin piedra nunca es bueno) y «buscar» enseña cada vez uno distinto.
- (27-12-2026) **Atascos solo con gente de verdad y sin molestar pronto** (usuario): el tráfico son los trabajadores reales (`asig`) de su casa al trabajo, más 1/3 llevando géneros al castillo; casas, puestos vacíos y colonias no suman. Ciudades pequeñas, calles holgadas (`K.holgura`, hasta 120 trabajando). Aviso: desde 100 vecinos, si dura 90 s, y «Ahora no» lo calla 30 min. Lejos del castillo no es atasco. La capacidad se lee de `analisisVial.capacidad` (`capCalle()`).
- (27-12-2026) **Nombres sin filtro en Un jugador y con amigos** (usuario; un amigo se llama Folla de verdad): el filtro de `red/moderacion.ts` solo actúa en el Mundial (`nombreVetado`, lo enciende `usarMundoCompartido`). La cuenta admite cualquier nombre; en el Mundial se enseña «Rey» + número (`nombreVisible`). Lo nuevo que filtre nombres: usar `nombreVetado`, no `nombreOfensivo`.
- **E054 (decidido por el usuario, v0.99.495):** la Máscara de éter es OBLIGATORIA para capturar la Llama de llamas (`GA.motivoNoCaptura`). En la guía es un paso antes de la Llama, sin «Dejarlo». Quien ya tiene la Llama o pasó de era no la necesita. Con ella el miasma del Claro no hace daño.
- (26-12-2026) **Los ataques y oleadas empiezan aunque el Rey no esté** (usuario), «a no ser que estés haciendo modo historia: entonces, mientras dure, que se paren las oleadas siempre que estés lejos de la ciudad», sin que se pueda abusar: `src/juego/tregua.ts` (congela, no reinicia; 40 min por capítulo nuevo, lo que tarda el viaje más largo en barco; ni quieto ni con la horda ya anunciada).
- (25-12-2026) **En el primer rato, un poco más de población** (pedido del usuario): `primerRato` en `economia.ts`, un 25-40 % más de vecinos del minuto 5 al 30; desde los 60 vecinos, igual que antes. Los hitos de hasta 51 vecinos subieron unos pocos para seguir abriéndose a su minuto.
- (25-12-2026) **Las tropas caídas se pierden:** nada de heridos que vuelven. Gestionar la población es parte de la gracia; perder tropas por negligencia debe costar poder.
- (25-12-2026) **Las 7 canciones en latín (0.99.471) se quedan** en el juego definitivo; las siguientes, subiendo el nivel.
- (25-12-2026) **Morir sin esposa NI hijos = fin de la partida, definitivo** (también al recargar), sin plazo de gracia. Por eso el principio es fácil, pero siempre debe sentirse que hay que sobrevivir: `src/juego/supervivencia.ts`
  (mitad de daño sin familia hasta 25 vecinos y entero a los 55, último aliento cada 10 min, boda desde 25 vecinos, y en el luto de la única esposa el nuevo Rey vuelve a no tener respaldo). Solo no se pierde en el tutorial y en Tranquilo.
- (25-12-2026) **Música:** las `era-*` se quedan; las nuevas, cuantas más propias mejor, con más carácter y distintas entre sí: primero se escribe una canción con letra y luego se traduce a música (`scripts/musica/canciones/`). Letras en latín (el idioma) cuando quede bien, varios estilos que encajen con el juego y algunas con vapor, metal y engranajes (pedidos del 25-12).
- (24-12-2026) **«Mejorar el juego» o «arreglarlo» = arreglar lo apuntado en `apuntes/fallos/`** (primero 00_USUARIO.md; al hacer uno, marcarlo HECHO con su versión). Respuestas del usuario: ampliar también el terreno construible del castillo; vecinos más lentos; con Puerto se zarpa también desde los ríos; piedras que el Rey pueda picar; todo árbol que se vea se debe poder talar.
- (23-12-2026) Los SOLDADOS NO CUENTAN para desbloquear (respuesta del usuario): los hitos miran solo a los vecinos (`eco.poblacion`). Entrenar resta vecinos y puede retrasar el siguiente hito, pero nunca cierra uno ya alcanzado. No cambiarlo.
- (21-12) Relleno de zonas: árboles y plantas POR ZONA (50+50 y 30+30) · 300 minerales = 100 compartidos + 100 exclusivos
  (Z1 15, Z2 25, Z3 30, Z4 30) + 100 de las cuevas Z5 · asaltadores Z1 cada 5-9 min y Z3 cada 3-6 min (el usuario equilibra en su PC).
- (20-12) Z5: en las cuevas se fundan colonias; arriba y abajo se unen con pozos y trenes de mina. Biomas compartidos a propósito:
  mar, costa, playa, río, lago, cascada, acantilado, cumbre y glaciar.
- (19-12) 3 MODOS DE JUEGO (`juego/modos.ts`): Un jugador, Multijugador privado (salas con código, P2P) y Mundial (por defecto). En los dos primeros, mapa actual o procedural. Mundo compartido: `N.usarMundoCompartido` (nube.ts).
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
- **MÓVIL Y PC A LA VEZ (usuario, 23-12-2026):** el juego se trabaja desde el móvil (sesiones en la nube, GitHub `main`) y desde este PC. Al empezar, SIEMPRE: `git fetch`, `git status`, guardar en una rama lo que haya sin guardar, traer `origin/main` y DESPUÉS leer estos apuntes. Antes de publicar, otro `git fetch`. Al acabar, subir código y apuntes: lo que solo se apunta en un sitio, en el otro no se ve.
- **Varios agentes (usuario, 23-12-2026):** en paralelo, cada uno en su copia (`git worktree`); si el PC se satura, no abrir más y dejar el resto en cola.
- `npm ci` (una vez) · `npx tsc --noEmit` (rápido) · `npm run build`. Tests con salida recortada:
  `timeout 298 npm test >/tmp/test.out 2>&1; grep -aE "Tests |FAIL" /tmp/test.out` (~1340 tests, ~4 min; algunos tardan >5 s:
  si se pasa un archivo suelto, `npx vitest run archivo --testTimeout=60000`). `console.log` dentro de un test no se ve:
  para depurar, escribir a un archivo del scratchpad con `fs.writeFileSync` y borrar el test luego.
- **Cerrar una versión** (un solo comando): `python3 scripts/version.py 0.99.NNN "texto FASES/LEEME" "texto mapa mental"`
  (sube package.json, añade la línea en FASES, en «Últimas versiones» de aquí (deja 12) y el ✓ en MAPA_MENTAL).
  Si es una versión grande, un párrafo técnico al final de `DETALLE_VERSIONES.md`.
- **Publicar**: `git add -A && git commit -m "vX: ..." && git fetch -q origin main && git merge -q --no-edit origin/main &&
  git push -q origin HEAD:main` (y la rama de la sesión si la hay). Ver CI una vez al rato (no bucles largos):
  `gh api "repos/anto9n999/EraDeLasGuerras/actions/runs?per_page=3" --jq '.workflow_runs[] | "\(.head_sha[0:7]) \(.status) \(.conclusion)"'`.
- **Probar en el navegador (nube)**: `npx vite --port 5199 --strictPort` en segundo plano (muere a las 2 h: relanzar) y
  `node scripts/humo-nube.cjs "<js opcional>" captura.png`: carga, funda ciudad, ejecuta el js, hace captura y lista errores.
  Desde ese js se pueden importar módulos vivos (`await import('/src/juego/combate.ts')`). Ganchos de `window.era`: estado,
  cam, ver(x,y,zoom,'aerea'), ponerSitio, fundar, construir(tipo,x,y), sel(id), simular(s), truco, avanzarEra, horda, mil.
  `localStorage era.clima='no'` apaga el tiempo visual. Los `scripts/*.mjs` usan Edge de Windows: solo en el PC.
- Base de datos Supabase (`lnhuvgfnlydddorzuvzm`): cambios en `supabase/*.sql`, aplicar con `node scripts/sql.mjs archivo.sql`
  (necesita `SUPABASE_TOKEN`). El proyecto gratis se pausa tras ~7 días sin uso (lo reactiva el usuario).

### Repaso con ojos de jugador (lo pidió el usuario el 25-12-2026: estos fallos los tiene que buscar Claude, no él)
En cada prueba, además de que no haya errores, mirar jugando de verdad:
1. **Todo lo que se coloca** (edificios, puertas, torreones, muebles, castillo, parcelas): ¿se puede girar antes y después?, ¿se puede mover y quitar?, ¿se ve bien por los cuatro lados?
2. **Recintos y formas**: vallas y murallas cerradas, sin huecos raros, nada flotando ni metido dentro de otra cosa.
3. **Números sin contexto**: si hay un tope, se enseña (23/50) y con barra; si algo no se puede, dice por qué y qué hacer.
4. **Controles**: cada tecla y botón dice qué hace; lo que llevas en la mano se ve; nada se solapa (PC de 1366 y 1920, y móvil).
5. **Sitio y toques**: tocar un poco al lado no puede dejar al jugador bloqueado; lo que está en verde tiene que valer.
6. **Tutorial como un novato**: ¿se sabe qué tocar?, ¿un menú abierto tapa el paso siguiente?
7. **Comportamiento de los demás** (soldados, vecinos, animales): ¿tiene sentido lo que hacen?, ¿nadie se suicida ni copia a otro?
8. **Dibujo**: bolitas, manchas, recortes, cosas que se tapan entre sí.
Si sale un fallo de un tipo, buscar el mismo fallo en todas las cosas parecidas, no arreglar solo esa.

**Ya repasado (25-12-2026, hasta la .493):** las 15 mazmorras enteras (llave, puerta, jefe, cofres y salida), con soldados (siguen, pelean y salen); cuevas; lugares del mapa y guaridas; campamentos; barco, piratas y puerto libre; los 6 tipos de isla; poblado, capital y ciudad de reino (llegar y pelear). Falta: asaltar una ciudad de reino entera, las historias jugadas capítulo a capítulo, el subsuelo y la zona polar, y el combate con jefes sin trucos.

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

## Contenido que se integra solo (no hace falta tocar más sitios)
- Fauna nueva en `FAUNA` (fauna.ts) → armería de trofeos, fusiones y escalas la recogen (tests: cada animal una vez).
  Dibujo: entrada `{arq, color}` en `render/vidaZ5.ts` (`FICHAS_Z5`); arquetipos en `dibZ5`.
- Planta nueva en `PLANTAS` (flora.ts) → recetario automático. Árbol nuevo en `ESPECIES` (mundo/arboles.ts) + `FRAC_ARBOL` del bioma.
- Pieza del Rey en `PIEZAS_REY` (arsenalRey.ts) → forja, EQUIPO y Árbol del Saber. Coste en minerales: campo `mins`.
- Enemigo nuevo con dibujo automático: ficha con `pal` + `arma` como `hordaNueva.ts` / `asaltadores.ts` (saurio armado).
- Minerales: compartidos y exclusivos por zona en `minerales.ts` (`zonaMin`, `exclusivosDe`); los de la Z5, en `z5.ts`.
- Sonidos de menús: automáticos para todo botón, pestaña y ventana (`src/sonidosUI.ts`); no hace falta `A.sonar('clic')` a mano.
- Zonas: Z1 0≤x<32768 · Z2 x<0 · Z3 x≥32768 · Z4 y<0 · Z5 y≥32768 (cuevas: y≥`Y_SUP`). `reino.zonaMax` llega a 4.
- **Dibujos con más píxeles (v0.99.386):** animales, gólems y monstruos se modelan con volumen en `src/render/cuerpos.ts` (`dibujarHD`, 2 píxeles por casilla, a partir de la ficha de `criaturas.ts`); Rey (3) y vecinos (2) en `src/render/personas.ts` (`persona`).
  El tamaño en el juego no cambia: pide SIEMPRE ancho y alto con `an`/`al` de `src/render/hd.ts`, nunca `spr.width`; si haces un lienzo a partir de otro, `hereda`. Se dibujan la primera vez que se ven (`perezosa`).
  Siguen con el estilo antiguo: soldados a pie, anquilosaurio, oso de guerra, grifo con jinete, peces, serpientes e insectos.

## Trampas conocidas
- Sombreadores en Windows (Direct3D): cada función se copia en cada llamada, y muchas ramas con `return` multiplican el tiempo de compilar (llegó a 46 s,
  dos veces). Ruidos de cuatro en cuatro (`ru4`), una sola salida por función, una sola salida de color por programa (con dos se recompila al pintar) y
  todo por `tres/programas.ts`, que no bloquea. En la nube no se nota: medir con Edge y `--use-angle=d3d11`.
- Tests que vigilan reglas: todo ingrediente de `FL.ITEMS` debe estar en alguna receta; los valores de `mejorasEra` no bajan;
  `POSICIONES` de imperios válidas para el mapa actual.
- `eco.porteo = true` solo en directo: la producción espera en `b.stock` a los transportistas. En la simulación de «mientras
  estabas fuera» `porteo=false` y entra directa (y no hay desgaste ni barcos).
- Sin `e.obreros` (tests antiguos, ritmo.ts) las obras avanzan solas; con obreros, `ritmoObra` = 0 si faltan materiales.
- Los edificios se dibujan en 2×2 casillas; `b.x+1, b.y+1.5` es su centro/puerta para combate y caminos.
- Claves de casilla guardadas = `y*32768+x` (`caminos.ANCHO_MUNDO`).
- Carga por trozos (v0.99.371): el terreno (trozos de 32×32, `mundo.trozo`) SOLO depende de la semilla y de
  `protegerTerreno`; lo del jugador (rampas, talas, despejes, edificios) va aparte y se pone encima. Si algo nuevo cambia
  el cálculo de un trozo, debe subir `versionTerreno` y pasarse a los hilos (`render/mundoWorker.ts`). Hasta `MAX_TROZOS`
  en memoria; se olvidan los menos usados salvo las zonas fijas (ciudad y colonias, `fijarZonas`). Los hilos adelantan
  trozos (`render/cargaTrozos.ts`). Una búsqueda nueva por celdas del mapa: usar `centroCelda` + `registrar` y
  `quedaTiempo()` (`juego/presupuestoCelda.ts`), y envolver su llamada de dibujo en `celdasConTiempo` (main.ts).
- Detalle según lo lejos (v0.99.372): `nivelPara` usa `UMBRALES.normal` o `.fiel` (Ajustes, «Alta fidelidad al alejar»,
  `era.fidelidad`). Para decidir desde qué zoom se dibuja un detalle pequeño usar `zDet()` (main.ts), no `cam.s`: con alta
  fidelidad vale el doble. Las capas sin usar 20 s se sueltan de memoria (`soltarCapas`).


## PENDIENTE (lo único que queda anotado)
- **EXPRESIONES, decisión del usuario (24-12-2026): NO se dibujan caras con emociones.** El ánimo de quien habla se enseña con un globito al lado del retrato (`src/render/globoAnimo.ts`: corazón, lágrima, enfado, exclamación). Las que ya estaban dibujadas no se empaquetan.
- **ARTE, pedido del usuario (23-12-2026), en este orden:** 1) escenas (`lam_*`, `esc_*`) con MÁS resolución que 384×152, que «le falta»; 2) en el harén, una escena de la sala
  con las esposas y consortes que tengas representadas dentro (Reina con corona; la de luto, apagada); 3) en la sala de la familia (Comedor), los hijos representados igual (bebé, niño o mayor, con el pelo de su madre).
  **ESTADO (23-12-2026, tarde). Todo está en `scripts/arte/`; leer su `LEEME.md`: «La cadena» y «Relevo».**
  - PUBLICADO en 0.99.435: 17 consortes y 8 hijos a 128 con ojos a mano, y las ESCENAS A PANTALLA COMPLETA con el recuadro de texto debajo, como pidió el usuario (clase `.cine` en `estilo.css`, `htmlCine`/`encajarCine` en `arteEscenas.ts`; probar con `era.verEscena('carta'|'historia'|'saga'|'fin', id, paso)`).
  - HECHO (v0.99.444): 48 figuras de cuerpo entero sin fondo (`fig_*`, 256×480) para el harén y la familia, con sus 3 salas (`sala_trono`, `sala_noche`, `sala_familia`, 1152×600). El Rey sale al lado de la Reina con su pelo y su ropa (`fig_rey`).
    Si hay más de 7 personas salen por grupos (`grupo` en `salasFamilia.ts`). El pelo de los hijos se tiñe solo por encima de la fila 270 (`CINTURA`): más abajo lo azul es pantalón. Los 30 bustos de los padres, hechos (v0.99.446). El retrato del Rey por capas, hecho (v0.99.447; se monta con `scripts/arte/rey_hoja.py --juego`). AHORA: 20 escenas y luego sagas, villanos, dioses y emociones.
    **Norma de piel de las princesas (usuario, 23-12):** cuanto mejor es la princesa, más clara la piel: zona 1 < zona 3 < norte. Draconis (la demonio) verde pero clara; la última (Aelira) se queda azul. Está en `scripts/arte/piel.py`, que se aplica solo y se comprueba con `piel.py`.
    **Última princesa (Aelira):** su celda solo se abre con la Ciudadela tomada, 1 princesa polar y 4 de las 5 de la zona 3 (Legión, Corona, Latón, Brea, Éter): `abrirCelda` en `princesaArcana.ts`. En partidas donde ya estaba libre, sigue libre.
    **Limpias ante todo** (lo repitió el 23-12): colores lisos, pocos pliegues y ribetes sin dibujitos; se pide así en el texto y `limpio.py` funde las motas de la ropa.
    **Criterio del usuario para las figuras:** como los retratos (misma cara, peinado, joyas y ropa), sin fondo, con el resto del cuerpo que les falta, proporcionadas, sin errores y en pixel art con el píxel visible. Medida final: 256×480 (460 de alto) en salas de 1152×600, con la rejilla del retrato a 128. **La cara no se genera:** `lienzo.py` pone el retrato arriba de un lienzo de color liso, el generador completa el cuerpo y `figuras.py` iguala colores y coloca encima la cabeza del retrato aprobado, píxel a píxel (el usuario rechazó las caras redibujadas en pequeño).
  - DESPUÉS, en la cola: retrato del Rey a 128 por capas (`rey.py` -> `public/arte/rey.webp`; el juego ya sabe teñirlo, `retratoRey.ts`), 16 escenas que el auditor mandó rehacer (cosas modernas, anatomía), los 30 bustos de los padres (van los primeros, justo tras las figuras: lo recordó el usuario el 23-12), personajes de historias, villanos, dioses y emociones.
  - Luego: sombras de figuras bajo las nubes, viento.
  - Hay OTRA sesión en el PC publicando en `main`: antes de numerar, `git fetch` y fusionar. La del PC, que no toque `public/arte/` ni `arteIndice.json`.
- **PEDIDO GRANDE 3 (23-12-2026, tras jugar; EN MARCHA; las preguntas, al final).** Marcar HECHO al acabar cada punto:
  1. HECHO (0.99.414). Pantallas de carga con símbolo girando; ningún menú visible si aún no se puede tocar (p. ej. empezar partida).
  2. HECHO (0.99.414). Menús SIN marrón oscuro: la paleta clara (blanco/crema). El menú nuevo gusta: solo cambiar la paleta. (REGLA FIJA)
  3. HECHO (0.99.414). Choque del Rey con los edificios según el DIBUJO, no la casilla (para construir sigue siendo la casilla).
  4. HECHO (0.99.414). Personalizar al Rey: que cambie solo el personaje, sin recargar el menú entero.
  5. HECHO (0.99.414). En modo construcción no se ven estructuras sin descubrir.
  6. HECHO (0.99.414). Al poner el castillo por primera vez: quitar las estructuras del juego en el área edificable y un poco más (menos ciudades y cosas de otros jugadores), y que no impidan fundar.
  7. HECHO (0.99.415). Z1 y Z3 con continentes marcados, no un megacontinente (sin romper los reinos de la Z3).
  8. HECHO (0.99.415). No dibujar ni mover animales/enemigos que el jugador no ve o no debería ver; menos entidades al alejar la cámara.
  9. HECHO (0.99.415). Dobles rampas que dejan un agujero al vacío.
  10. HECHO (0.99.414). Las vistas previas de las construcciones no se ven.
  11. HECHO (0.99.414). El cambio de altura de la cámara va mal.
  12. HECHO (0.99.414). Un jugador: pausa, play y velocidad del tiempo a su gusto.
  13. HECHO (0.99.414). Animales, gente y Rey van demasiado rápido.
  14. HECHO (0.99.414). Relámpagos demasiado seguidos.
  15. HECHO (0.99.414). El ritmo solo empieza al golpear a un enemigo y se quita a los 10 s sin golpes.
  16. HECHO (0.99.414). Alcance de los ataques del Rey demasiado grande; cambiar la V de puntería por algo que se entienda.
  17. HECHO (0.99.415). El material solo cuenta cuando alguien lo lleva a un almacén/castillo. Límite de almacenaje por almacén y castillo.
  18. HECHO (0.99.415). Menos habitantes al inicio y crecimiento más tranquilo.
  19. HECHO (0.99.415). E junto al castillo: el Rey entra y se queda dentro (refugio); interior según era y tamaño.
  20. HECHO (0.99.414). Girar la cámara yendo con el Rey.
  21. HECHO (0.99.414). Muralla solo dentro de los límites del reino (revisar otros; caminos y vías sí pueden salir). Torreones como edificios, no pintando.
  22. HECHO (0.99.415). Vecinos y mochila divididos en apartados con iconos.
  23. HECHO (0.99.415). Más edificios de comida de mar (mejillones, etc.) para desbloquear.
  24. HECHO (0.99.415). Árbol genealógico: solo la familia del Rey y solo los que ha tenido el jugador (reyes, esposas, descendencia).
  25. HECHO (0.99.415). Mapas de información como Cities: Skylines, con números en el suelo. Quitar «rendimiento» de Vecinos (a ajustes).
  26. HECHO (0.99.414). Barra de materiales: poder desplazarla a los lados cuando hay muchos.
  27. HECHO (0.99.415). Ante un ataque, los vecinos se meten en casa y desaparecen; si rompen su casa o los pillan por el camino, mueren.
  28. HECHO (0.99.415). La mascota del Rey no se entiende: desbloquear más tarde y pulirla.
  29. (0.99.416: capa del suelo solo cuando cambia; mono de pruebas y partidas largas sin errores; saqueo sin muertos en casa) Optimizar más. Al acabar todo: buscar errores, comparar con juegos parecidos y mejorar.
- **PRUEBAS RÁPIDAS (0.99.416):** `scripts/pruebas/` (con Vite en el puerto 5199): `mono.cjs ERA SEMILLA rey|aerea` pulsa botones al azar y apunta errores; `larga.cjs ERA MIN` corre la partida sin dibujar (`era.correr(seg)`); `picos.cjs`, tiempo por paso con 190 edificios y 75 enemigos (unos 4 ms); `asalto.cjs`, ataque con el Rey dentro del castillo. No editar `src/` mientras corren (Vite recarga la página).
- **INTERIOR DEL CASTILLO (0.99.415):** `src/juego/interiorCastillo.ts` (salón y salas por era y tamaño) montado en el hueco de las mazmorras (`entrarMiCastillo` en main.ts); muebles nuevos en `mazmorraModelos.ts`.
- **REGLA DE ORO DEL USUARIO (22-12-2026): hasta que salga la v1 NO importa lo que les pase a las partidas actuales.** Se puede cambiar mapa, guardado y balance sin migrar nada.
- **VERSIÓN DE PC (0.99.411):** carpeta `escritorio/` (leer su `LEEME.md`). Electron porque deja forzar la gráfica potente y trae su propio motor (Tauri usa el Edge de Windows). Se actualiza solo desde la web; el `.exe` está en la release `pc` de GitHub.
- **PEDIDO (22-12-2026):** (a) versión de escritorio (.exe) que aproveche mejor el PC que el navegador; (b) en el mapa, separación mínima clara entre cada zona; (c) mejorar el generador de mundo (ahora sí se puede cambiar el relieve ya existente).
- **PEDIDO GRANDE DEL USUARIO TRAS JUGAR (22-12-2026; en marcha).** Lista 1: menús muy liosos (rehacer a lo Cities Skylines / Kingdoms and Castles / Civ VI), rampas = camino, botones colocar/eliminar camino, ir y venir de lejos sin tirones, más zoom e inclinación, todo más lento, combate del Rey, ver la ciudad entera con modelos buenos, oleadas más tarde y espaciadas, música calmada en la ciudad, granja con campos de uno en uno, empezar con 5 vecinos, solo 3D, luces, Z1 más grande.
  Lista 2: mazmorras/criptas horribles (y sin Rey), paredes de acantilado con cuerpo, animales con fallos, árbol de habilidades claro para el novato, bloquear cosas hasta su momento, voladores ignoran el terreno, disparar de arriba abajo, más rampas, fluidez.
  HECHO en 0.99.406: 3D único modo (`?2d` solo para pruebas o si no hay WebGL2), fluidez, cámara, ritmo (`VEL_REY`, `C.RITMO`, `PRIMERA_HORDA`/`ENTRE_HORDAS`, `E.ritmoLlegada`), rampas=camino, colocar/eliminar (`trazoQuita`), campos (`parcelas.ts` + `elegirCampos`), paredes con cuerpo (`chocaRoca`), voladores (`v.aire`).
  HECHO en 0.99.407-408: lucha del Rey, música (calma en la ciudad, la de antes para viajar) y menús.
- **ÁRBOL DEL SABER CON GUÍA (0.99.413).** Se abre en la guía (`.ts-guia` en `tableroSaber.ts`): 3 consejos según el reino (`src/juego/consejoSaber.ts`, `situacionSaber` en main), los 9 sectores y su lista; el árbol entero, en un botón y sin lo que aún no toca. Las ramas (`grupo`) ya no cuestan y los sectores se abren con un edificio (`LLAVE_SECTOR`): `SAB.sabido` los calcula, no están en `ap`. `ritmo.ts`: también esperan su momento ferias, rarezas, bandidos, augurios, forasteros y el Rey Rival.
- **ANIMALES (0.99.413).** `src/juego/andarAnimal.ts` (`andar` con inercia y rodeo, `nervios` con margen, `mirar` sin parpadeo). `faunaPorClave` recuerda 90 s a los que salen de la vista. No pisan troncos (`troncoEn`) ni cultivos (`camposFauna`).
- **MUNDO NUEVO (0.99.412).** `src/mundo/mundo.ts`: `MARGEN_ZONA`/`SEPARACION_ZONAS` (nunca hay tierra a menos de 1.200 casillas de una frontera de zona: mínimo 2.400 de mar entre zonas; con test), `conBorde` + `orla` (costas con bahías), un solo ecuador (`temperatura`), `sierra` (picos y valles, sin mesetas planas), lagos redondeados (`buscaLago`, `orillaLago`), calzadas que buscan el paso más estrecho (`yCalzadas`), rampas casi al doble (`PERIODO_ESC`, `ANCHO_RAMPA`). El Rey se tira por los acantilados empujando contra el borde o esquivando (`src/juego/salto.ts`); la escolta salta detrás.
- **MAZMORRAS Y CUEVAS DE VERDAD (0.99.410).** Ya no son una pantalla aparte: al entrar se monta el sitio en un hueco del subsuelo (`src/mundo/hueco.ts`, a la derecha de las cuevas de la Z5; `M.enMaz(x, y)`) y el Rey y sus tropas (a menos de 8 casillas) van allí. Plano: `src/juego/mazmorra3d.ts` (`deMazmorra`, `deCueva`, `deDefensa`: salas de formas distintas, muebles por tema, puertas, pinchos, fuente que cura; con test de que todo se alcanza). Lo que pasa dentro: `src/mazmorraViva.ts` (niebla, despertar por salas, llave, puerta, cofres, vetas, minimapa, acciones E). Muebles `q_*` en `src/tres/mazmorraModelos.ts` (hornear). Suelos 21 losas, 24 tablones, 25 chapas en `sombreado.ts`. Criaturas = unidades `mz_<id>` del combate normal (`fichas()`), `zona: 'maz:dentro'`. Entrada y premios: `entrarLugar` en main.ts. Morir dentro no mata al Rey (sale con 30 % de vida y la mitad del botín). Al guardar dentro, se guarda en la puerta. Lo que solo vale para la Z5 se mira con `M.enSubt(x, y)`, no con `y >= M.Y_SUP`. Pruebas: `era.mazmorra('cripta', 3)`, `era.cueva(2)`.
- **Z1 AMPLIADA (0.99.409):** `tierraNueva` de `src/mundo/mundo.ts` convierte en tierra el mar que rodeaba al continente (la tierra vieja no cambia: 95 % de casillas idénticas; el resto, playas que ya no dan al mar y cursos de río). `GOLFO` es una línea de agua que se conserva cerca del inicio, con salida al Mar del Poniente. Si se toca el relieve hay que subir `HID_V` (mundo.ts) y `VISTA_V` (render/mapa.ts).
- **INTERFAZ NUEVA (0.99.408):** `src/interfaz.ts` + `src/interfaz.css` (carga después de `estilo.css`). Arriba, una línea (`#ci-top`); abajo, una barra (`#ci-barra`) con las categorías de construir (`data-ci-ap`), los grupos Vecinos/Tropas/Palacio/Mundo (`GRUPOS_CI`) y el Rey; la tira de edificios es `#tira-ed` (`pintarMenu`, `tocarApartado`). Los botones viejos (`b-*`) siguen escondidos y la barra los pulsa: un botón nuevo se hace igual que antes y se apunta en `GRUPOS_CI`. `pintarInterfaz()` lee lo que ya pintan `pintarRecursos`, `pintarHorda`…  Panel del edificio: cabecera, cuerpo y pie con Mejorar/Girar/Mover/Derribar (se sacan solos del html). Fotos de edificios de los menús: `src/tres/foto.ts` pinta el modelo 3D en pequeño (`fotoEd`).
- **CÓMO VA LA VISTA 3D POR DENTRO (0.99.406).** Zoom continuo y común a las dos vistas en `src/tres/escala.ts`. Cerca se ve hasta ~100 casillas de radio (la ciudad entera): cada trozo guarda sus piezas de grande a pequeña y de lejos deja de pintar las menudas (`seNotan`). El suelo es un mapa circular de 256×256 que se rellena por teselas de 16 (`asegura` en `vista.ts`). Las luces de noche van en un mapa de luz (todas, sin límite). La sombra solo se rehace si cambia el sol, llega un trozo o la cámara sale de su zona. Personajes a resolución de pantalla. De cerca a lejos hay fundido entre lienzos (`cambiarLienzo`), y los trozos de cerca se preparan antes de llegar (`preparar3D`).
- **PASO A 3D (decidido por el usuario el 22-12-2026).** El juego publicado NO se toca hasta que le guste. Decisiones: edificios y mundo en 3D
  con aspecto de pixel art y cámara libre; PERSONAJES EN 2D con los dibujos y las 4 vistas de ahora (lámina que mira a la cámara, sombra propia); se RECORTA
  contenido y se vuelve a meter en tandas pequeñas, de lo más esencial a lo menos, dando SIEMPRE una estimación antes de cada tanda; se empieza por la
  Era Tribal y poco después la medieval; lo importante es el PC (el móvil es solo para ir probando). Lo recortado se guarda, no se borra.
  Tandas: 1 campamento tribal (HECHA: `src/render/iso/tribal.ts` + `tribu.ts`, visor en `muestras/pueblo-3d/`, se hornea con `generar.sh tribal`);
  2 VISTA 3D DENTRO DEL JUEGO (HECHA, v0.99.387); 3 TODA LA ERA TRIBAL (HECHA, v0.99.388: sus 24 edificios y la empalizada); 4 la medieval (Era del Hierro).
  **Orden (usuario): era por era y zona por zona, y antes de hacer edificios se le dice cuáles son.**
  **Era Tribal = 24 edificios (lista aprobada):** casa, granja, aserradero, cantera, pesquería, ganadería, despensa, almacén; cuartel, torre, trampa, foso, puesto, campo de tiro;
  establo, corral, criadero, domador; plaza, farola, mercado, herbolario, oratorio, cementerio. Los otros 40 (+ 9 que cuelgan de ellos) pasan a la Era del Hierro: `DE_LA_MEDIEVAL` en `economia.ts`.
  El hierro es de la Era del Hierro: en la Tribal nada lo pide (tropas con piedra). De la Tribal se sale desde la PLAZA (después, desde la Biblioteca). Las casas tribales no piden agua ni escuela, la fe vale
  con el oratorio, y los incendios, la delincuencia, las calamidades y los espías esperan a la Era del Hierro (`era` en `ritmo.ts`). Un test vigila que la Tribal no pida nada de después.
  Los bocetos 3D de muchos edificios medievales ya están en `src/tres/aldea.ts` (no se hornean hasta añadirlos en `TRIBALES` de `modelos.ts` y en `MODELOS`); los de aspecto tribal habrá que vestirlos de medieval.
  **Regla (usuario, 22-12): se REUTILIZAN los menús, reglas, partidas y contenido; solo cambia cómo se ven el terreno y los edificios.** Nada de juego aparte.
  Es el único modo del juego desde 0.99.406 (pedido del usuario); `?2d` solo para pruebas.
  Cómo va: `src/tres/modelos.ts` (modelos, solo se usa al hornear) → `scripts/hornear3d.mjs` → `public/mundo3d.bin` (lo hacen solos `dev` y `build`; no se sube) →
  `src/tres/motor.ts` + `sombreado.ts` (WebGL2) ← `src/tres/vista.ts` (mundo del juego → trozos de 16 casillas). En main.ts, buscar «VISTA 3D» y `dibujar3D`:
  capa del suelo (calles, parcelas) en un lienzo, y cada personaje o edificio SIN modelo se pinta con su función de siempre en una celda y se planta de pie en el mundo.
  Para dar modelo a un edificio: función en `modelos.ts` + entrada en `MODELOS` (o `CASTILLO`) de `vista.ts`; el test avisa si falta. 1 casilla = 48 unidades, puerta hacia +y.
  Con modelo: los 24 edificios tribales, castillo 1-3, muros (empalizada en la Tribal, piedra después), patios, árboles, pinos, secuoyas, matas, rocas, acantilados, cascadas y rampas.
  **ZONA 1 EN 3D (pedida el 22-12-2026, antes de la medieval; el usuario quiere sobre todo un terreno más interesante, todas las especies de árbol y modelos muy simples para que vaya fluido).** Tandas: A terreno y naturaleza (HECHA, v0.99.389); B sitios para explorar (HECHA, v0.99.390); C ciudades de otros reinos, maravillas y puertos. Seguir sin parar.
  Terreno: `src/tres/relieve.ts` (lomas por bioma `ONDA`, orillas hundidas, bordes corridos; liso donde se construye; `altura()` de vista.ts lo tiene en cuenta), dibujo del suelo por bioma en `detalle` de sombreado.ts (`SUELO` de vista.ts), formaciones raras en `RAROS`.
  Plantas y rocas: `src/tres/campo.ts` (un modelo por forma con colores comodín `TINTES`; `motor.tinte(copa, tronco, fruto)` pone los de cada especie). Qué sale en cada casilla y con qué colores, según la estación: `decoEn` de mapa.ts y `especie3D` de render/arboles.ts.
  Sitios del mapa y plantas que se recogen: modelos `s_*` en `src/tres/sitios.ts`; cuál sale, sus colores y su letrero, en `buscarSitios3D` de main.ts (lo que sale ahí no se pinta en 2D: `if (!v3)` en `listaObjetos`).
  Tanda C (HECHA, v0.99.391): ciudades de otros reinos, castillos de otros jugadores, maravillas, puertos libres y pasos: modelos `r_*` en `src/tres/reinos.ts` (cuerpo + tejado del estilo del reino); los coloca `ciudad3D` en main.ts a partir de `ciudadesNpc.ts`, y en 3D las funciones 2D de siempre solo ponen el letrero.
  Ojo: `sitios3D` se rehace dos veces por segundo; las piezas de ciudad se guardan en `ciudades3` hasta que cambian (saqueo, asalto, fiesta, alerta).
  En 2D todavía: los edificios de las demás eras y tu castillo de nivel 4 o más. SIGUIENTE: la Era Medieval en dos tandas (el usuario tiene que dar el visto bueno a la lista). De lejos y bajo tierra sale el mapa de siempre.
  **DECIDIDO (usuario, 22-12): todo queda en 3D; el 2D de terreno y edificios se ELIMINARÁ en un futuro (personajes y animales siguen en 2D). No gastar trabajo en dibujos 2D nuevos de edificios.** Falta fijar cuándo pasa el 3D a ser lo normal y se borra el 2D.
  **ERA DEL HIERRO EN 3D, tanda 1 (v0.99.393):** `src/tres/medieval.ts` (modelos `h_*`: los 24 tribales con aspecto medieval y 20 nuevos; `casona`, `torreon`, `iglesia`, `porche` sirven para los siguientes), conectados en `vista.ts` (`DEL_HIERRO`). Tanda 2 (v0.99.394): `src/tres/medieval2.ts`, los 61 restantes; un test exige modelo para TODO edificio de era 1-2 (menos los cuatro polares). Lo construido sobre una plataforma de secuoya se sube solo (`SOBRE_PLATAFORMA`). Las carretas a colonias son objetos del mundo (`cargas3`). Barcos, carretas y máquinas siguen en 2D, como los personajes. 

**ERA DEL VAPOR (3) EN 3D (v0.99.395, lista aprobada por el usuario):** `src/tres/vapor.ts`. Los 28 nuevos son `VAPOR`; todos los anteriores se
montan con los mismos planos y `EPOCA.n = 3` (`src/render/iso/casas.ts`: chapa, ladrillo, hierro, latón) más `EXTRA`; se llaman `v_<tipo>`, el castillo
`v_k_*` y los muros `mura3*`. Central de bomberos, jefatura y hospital general pasan a la Era 3 (lo pidió el usuario). El atlas va en capas de
4096x2048, así que caben más eras. En las eras 4 y 5 los edificios siguen saliendo con su dibujo 2D (castillo y muros, con el de vapor).
**ERA INDUSTRIAL (4) EN 3D (v0.99.396, lista aprobada):** `src/tres/industrial.ts` (29 nuevos, `INDUSTRIAL`; piezas: `boveda` = nave de medio cañón,
`bloque` = fábrica de azotea plana, `rotuloLuz`, `puenteGrua`, `tanque`, `locomotora`…). Los anteriores se montan con `enEpoca(4, …)` (`vapor.ts`): hormigón,
chapa ondulada con claraboyas, asfalto y farolas eléctricas; los colores cambian con `INDUSTRIA` (`casas.ts`). Nombres: `h_` era 2, `v_` era 3, `i_` era 4
(tabla `PRE` en `vista.ts`); murallas `mura4*`. Monasterio, leprosería y orfanato pasan a la medieval (`ADELANTADOS` en `fe50.ts`).
**Cruz de sanidad:** siempre BLANCA sobre fondo ROJO (pedido del usuario: la roja sobre blanco está protegida por ley). También en el 2D.
**ERA DEL ÉTER (5) EN 3D (v0.99.397, lista aprobada):** `src/tres/etereo.ts` (13 nuevos, `ETEREO`; piezas: `cupulon`, `aro`, `isla`, `dragon`). Los anteriores,
con `enEpoca(5, …)`: mármol, tejados de cristal en rombos, cristales (`gema`) en vez de chimeneas y farolas; colores con `ETER` (`casas.ts`), prefijo `e_`,
murallas `mura5*`. Abadía, campanario y relicario pasan a la medieval y el templo de engranajes a la del Vapor (`ADELANTADOS` en `fe50.ts`).
**TERRENO 3D (rehecho en v0.99.399):** listón = la primera prueba del pueblo en 3D (lo pidió el usuario). `src/tres/relieve.ts` suaviza los bordes de nivel; el suelo lo pinta `suelo()` de `src/tres/sombreado.ts` leyendo el
mapa de 128x128 (r = fila de paleta, g = nivel | 128 agua, b = clase, a = fila de nieve). Clases especiales de b: 4, 10 y 11 = nieve, 12 = ladera de rampa natural, 32 + bits = calle (1 N, 2 E, 4 S, 8 O, 16 calzada; función `calle()`, un firme por era).
En 3D las calles NO se dibujan en 2D: `v.calles()` desde main.ts. **Regla del usuario: rampa natural = ladera de tierra; escalera de piedra SOLO si la construye alguien** (`deObra` en `vista.ts`: `M.rampaHecha` o calle encima).
En invierno nieva sobre árboles, rocas y tejados (menos en la Era Polar). Al cambiar de estación, `motor.vaciarFilas()`. Si va lento en el PC: bajar primero los arbolitos de compañía (`ESPESOS`).

- **OLEAJE Y BIOMAS EN 3D (0.99.405).** Mar: `src/tres/oleaje.ts` (cinco trenes de olas; las mismas cuentas en la tarjeta y en JS, así los barcos suben y se inclinan), pintado en `mar()` de `sombreado.ts` y mallado con `llenarMar` de `vista.ts`. La fuerza va por tipo de agua (`furia`) y distancia a tierra; con tormenta, más. Junto a los muelles está quieto. Biomas: clase de suelo en `SUELO` (números en `detalle()` y `suelo()`; 13 en adelante: brea, pozas termales, hielo azul, ceniza, chatarra, vetas de éter, charcos helados, nieve labrada, hierba con viento), formaciones en `RAROS` (modelo, probabilidad y colores) y sus modelos en `src/tres/paisajes.ts`. Colores de suelo solo para 3D en `TIERRA` (`relieve.ts`). Al añadir un modelo: `node scripts/hornear3d.mjs`.
- **VISTA DE LEJOS = MAQUETA (v0.99.404):** es OTRO modelo, más simple a propósito (regla del usuario: muy optimizado, bonito, sin detalles que ensucien). `src/tres/lejos.ts`: terreno en un rectángulo (escalones lisos cerca, caras planas grandes al alejarse), sombras aplastadas con plantilla y mallas de triángulos lisos. `src/tres/maqueta.ts`: 8 formas de árbol, `simplifica()` (del modelo de cerca, solo las caras grandes, un color cada una), `FICHAS` (campamento, nido, mineral, cueva, mazmorra, torre…: figuras de tablero que se agrandan al alejarse; `fichaDe` dice cuál toca) y `escalon`/`arbolDe` (al alejarse, 1 de cada 4 árboles crece y los otros 3 encogen: sin saltos). Reglas: nada menor que 2 píxeles, sin grano ni vetas, colores en manchas grandes, sin partículas ni animales de adorno por debajo de zoom 9.
- **CUEVAS DE LA Z5 EN 3D (v0.99.403):** la dirección de arte está en `src/tres/cuevas.ts` (`ARTE`: por bioma, colores de suelo/manto/roca/filo, luz ambiente, color de lo que brilla, clase de suelo, pared y qué crece en corros, al pie de las paredes, en claros, colgando y en el agua). Modelos `z_*` en `src/tres/cuevasModelos.ts` (tres colores comodín; `luz()` brilla solo). `src/tres/terreno.ts` es el mundo «tal como se ve»: la roca sube en terrazas alrededor de las salas (solo dibujo; ninguna regla lo mira); los archivos de `src/tres` importan `M` de ahí. Luz: `motor.ponerCueva`, canal `a` del mapa = resplandor por casilla (4 bits cálidos + 4 del bioma). De lejos: `lejos.bajoTierra` y la memoria explorada como niebla. Regla: roca de color distinto a lo que brilla (si no, el bioma sale de un solo tono).
**ESTÉTICA 3D (v0.99.401, pedida por el usuario: «al nivel de la primera demo»):** reglas que hay que mantener en todo lo nuevo: sol siempre bajo (`ponerSol`, máx. 33°) con sombras largas; paletas con sombras azuladas y luces cálidas (`fila` en motor.ts); la vegetación va en ARBOLEDAS con claros limpios entre medias (`arboleda` en relieve.ts, la misma mancha cerca y lejos) y flores en rodales de un solo color, nunca confeti; coníferas con faldas dentadas (`conifera` en campo.ts); los huecos entre edificios llevan patio (seto, leña, huerto, farol… `alrededores.ts`); el castillo grande es recinto + torres + patio + torre del homenaje (`nucleo` en alcazar.ts).
**VISTA 3D DE LEJOS (v0.99.400):** `src/tres/lejos.ts`, en su propio lienzo (`#juegolejos`), para `cam.s < 20` (`lejos3` en main.ts; un fotograma = `dibujarLejos3D`). Sin mallas: el sombreado busca por píxel dónde choca la mirada con el relieve,
en cuadrículas de 1, 2, 4… 128 casillas por celda (`pasoPara`) que se leen poco a poco (`llenar`); mientras llega lo fino se ve lo del doble o el mundo entero. Ciudades = miniaturas hechas con los MISMOS modelos vistos desde arriba (`motor.cuerpo`, `v3d.piezas`, `ponerMini`):
un edificio nuevo sale solo. Lo pintado en el suelo (calles, territorios, planos) va en una lámina (`ponerVia`); iconos y letreros, en 2D encima con `MP.ponerProyeccion(cam, v.aPantalla)`. Escala: `pixeles(s)`.
Falta en 3D: el subsuelo de la Z5 y los campamentos, nidos y cuevas vistos de lejos (salen con su icono 2D). El 2D NO se quita hasta que el usuario lo pruebe en el PC.

**ERA POLAR (6) EN 3D (v0.99.398, aspecto aprobado):** `src/tres/boreal.ts` (los 7, `BOREAL`; como los abre un hallazgo, salen siempre polares sea la era que sea). Los demás,
con `enEpoca(6, …)`: piedra azul con runas, lajas de pizarra, plata y fuego azul (`azul`), SIN nieve; colores con `POLAR`, prefijo `n_`, murallas `mura6*`.
`eco.era` nunca pasa de 5: la ciudad se VE polar con `eraVista()` (main.ts) = Éter + `polarAbierta()`. El atlas ocupa ya casi 4 capas (64 MB en la tarjeta) y el archivo 10 MB:
si hiciera falta aligerar, separar los modelos por era y cargar solo la que se usa.
Con esto TODOS los edificios tienen modelo. Siguiente: la vista lejana en 3D. Para quitar el 2D del todo falta además que la vista lejana (zoom < 20, `en3D`) sea también 3D.
  **CASTILLO MODULAR (usuario, 22-12, a lo Kingdoms and Castles; v0.99.392):** reglas en `src/juego/alcazar.ts` (`eco.alcazar`: casilla + cadena de plantas; 10 estancias con su ventaja en `ESTANCIAS`), modelos `k_*` en `src/tres/alcazar.ts`, qué trozo va en cada casilla en `src/tres/alcazarPiezas.ts`; en main.ts buscar «CASTILLO MODULAR». Desde la Era del Hierro y nivel 3. El núcleo deja de ensanchar en el nivel 4 (`tamTras`): gana altura (`nucleo`), y lo demás lo amplía el jugador. Con las eras 3-5 en 3D habrá que darle su aspecto de cada era.
- Pulir el juego y el contenido (pedido 19-12-2026): errores, cosas feas, equilibrio, textos. Sin inventar sistemas nuevos.
- Sagas (v0.99.376, hechas): Z2 «La Gaviota Negra» (interrogando), Z4 «El reino que no estaba», Z5 «La armadura vacía». Textos en
  `src/juego/sagasDatos.ts`, motor `sagas.ts`, sitios `sagasSitios.ts`, sigilo `sigilo.ts`, caras `render/retratosSaga.ts`, dibujos grandes animados y piezas únicas puestas `render/laminasSaga.ts` (v0.99.377); REGLA: los del Imperio Topo son SIEMPRE mezcla de topo, reptil y hormiga (hocico y pelo, escamas y cola, antenas, mandíbulas y quitina), también obreras y reinas; nunca topos ni hormigas sueltos (especie 'topo' en `retratos.ts`); en main.ts, buscar «SAGAS».
- En el PC (no en la nube): probar los modos historia a mano de principio a fin.
- Hecho el 21-12 (v0.99.379-385), por si se toca: vecinos en 12 clases (`CLASE_HAB` de `render/sprites.ts`, quién lleva cuál en `claseVecino` de `juego/vecindario.ts`); senderos y adornos de casas en `render/alrededores.ts`; árboles de letras al doble de detalle con `arteArbol`; suelo con manchas en `grano` de `render/mapa.ts`; el menú de construir solo enseña lo que está al alcance (`alAlcance` en main).
- Repositorio: se queda PÚBLICO por ahora (usuario, 23-12-2026). No volver a preguntar.
- Desbloqueo gradual (pedido por el usuario el 21-12, v0.99.380): edificios en 72 hitos de 1-4 (`LISTA_HITOS` de `juego/arbolSaber.ts`; un edificio nuevo se apunta ahí), botones de menús de uno en uno (`juego/desbloqueos.ts`), tarjeta de hito y «Próximo» en el panel izquierdo. Lo NUEVO que dé dificultad se cuelga de `juego/ritmo.ts`
  (`RTM.activa(eco, id)` en main); los edificios llegan con los hitos de población del Árbol del Saber (`juego/arbolSaber.ts`).
  Todo edificio, pieza, tropa o tecnología nueva entra sola en el árbol (un test lo comprueba).
- **Forma de triángulo suave (pedido del usuario, 23-12):** primero pocas cosas nuevas y cada rato alguna más, sin que se abra mucho. Se mide con `forma()` de `juego/lineaTiempo.ts` (edificios, tropas, menús
  y sucesos por rato) y lo vigila `lineaTiempo.test.ts`: si falla al añadir contenido, se mueve de hito en `LISTA_HITOS` (se puede apuntar en una era posterior a la suya) o de minuto en `RITMO` (`antes` = edificios que lo previenen).
  **Principio alargado (decisión del usuario, 23-12):** también se mira por reloj con `mediasHoras()`: la primera media hora trae 14 cosas y después sube suave hasta 17-18. De la Tribal se sale hacia el minuto 75 (62 vecinos), con 17 edificios; los otros 8 de la era 1 llegan en la del Hierro. Los atrasados llegan de uno en uno (`ESPERA_HITO_S`). Al cambiar la lista de hitos se sube `VERSION_HITOS`; al cambiar minutos o vecinos de `RITMO`, `VERSION_RITMO`: así las partidas guardadas conservan lo que tenían.
- **Guía del Jugador** (Ayuda, H): `interfaz/guiaJugador.ts`; una sección nueva = un archivo con un `SeccionGuia` (piezas en `guiaPiezas.ts`) apuntado en `SECCIONES`. Hay tres: línea del tiempo, ejército (`juego/guiaMilitar.ts`) y transporte (`juego/guiaTransporte.ts`); `guiaJugador.test.ts` falla si una tropa, edificio militar o transporte no sale. Página suelta `apuntes/GUIA_JUGADOR.html`: `node scripts/guia-jugador.mjs` (tarda 2 min)
  (solo PC, con Edge); no se edita a mano: volver a pasarlo cuando cambie lo que se desbloquea.

## Últimas versiones
(Solo las últimas; el historial completo está en `apuntes/FASES.md`.)
- v0.99.512: Sanidad militar y funeraria. Puesto de socorro y hospital militar: curan a los soldados de cerca, los heridos van solos en calma y el hospital recoge a los que caen y los devuelve a media vida. Los fallecidos esperan en su casa a un carro fúnebre; los cementerios se llenan y se vacían en el nuevo crematorio; si nadie los recoge baja el ánimo y sube la enfermedad.
- v0.99.513: El castillo se decora entero: los muebles de todas las salas (menos el salón del trono) se mueven, se giran y se recogen, los adornos van en cualquier sala y hay un botón para decorar siempre a mano. Para pasar de era hace falta un mínimo de edificios (12, 28, 45 y 65). Alrededor del castillo se reservan casillas para ampliarlo y el territorio crece 3 casillas. Las murallas se pueden levantar al borde de los acantilados.
- v0.99.514: Para pasar de era ya no cuenta cuántos edificios tienes, sino que la ciudad tenga sus servicios: en la Tribal, almacén, cuartel, mercado, torre y despensa; en la del Hierro, bomberos, comisaría, hospital, escuela y cementerio; en la del Vapor, central de bomberos, jefatura, hospital general, universidad y ayuntamiento; en la Industrial, estación de tren, banco, hospital militar y vertedero. El panel marca los que tienes y dice cómo abrir los que faltan.
- v0.99.515: Las armaduras de los animales (cuero, malla, placas, vapor y éter) son nuevas: piezas con volumen que siguen el lomo, el cuello, la cabeza y las patas de cada una de las 58 especies, y se ven en el mapa, en la montura del Rey y en el criadero, donde se eligen con dibujo. Siempre que algo pide habitantes, vecinos o trabajadores, el juego dice cuántos faltan.
- v0.99.516: Las bodas del Rey tienen cinco escenas nuevas (en la capilla del castillo, en la plaza del pueblo, en la cubierta de un barco, ante el palacio de hielo y en el jardín de cristal de Aelira) según con quién se casa, con las caras y los ojos repasados a mano y la novia con el pelo de su retrato. Los tres héroes (Varga, Ixa y Maese Tornillo) estrenan retrato grande en su ficha.
- v0.99.517: El ánimo de los vecinos enseña todas sus causas y suman justo el total; el botón de mejorar dice qué se gana antes de pagar; las audiencias enseñan qué favor ganas o pierdes con cada respuesta. Huir de un jefe o de los bandidos de una caravana ya no da el premio. Derribar pregunta, avisa de lo que se pierde y devuelve también la mitad de las mejoras. Un cementerio sin crematorio vuelve a abrir solo, y no se pueden poner muros donde el castillo está creciendo.
- v0.99.518: La comida aprieta: cada vecino come 1 por minuto, un soldado 0,75 (0,45 en guerra) y una granja de nivel 1 da para unos 20 vecinos. Ya no se produce comida todo el año: cada alimento tiene su temporada, las granjas no dan nada en invierno y en otoño se avisa de lo que falta para pasarlo; las estaciones duran 30 minutos. Los campos piden el doble de sitio. Una esfera arriba a la izquierda se llena según lo que falta para el siguiente nivel del castillo o la siguiente era.
- v0.99.519: sin filtro de nombres en Un jugador ni en las salas con amigos (rey, dinastía, ciudad, mensajes); la cuenta admite cualquier nombre y en el Mundial se ve «Rey» + número.
- v0.99.520: los atascos cuentan solo a la gente que hay de verdad (de casa al trabajo), no los puestos vacíos; las ciudades pequeñas no se atascan, el aviso sale más tarde y se puede callar, y estar lejos ya no se llama atasco.
- v0.99.521: toda partida nueva empieza en primavera también con amigos y en el Mundial (estaciones de cada reino), y elegir dónde va el castillo: mapa limpio, rojo solo donde no se puede, nota del sitio y buscador que enseña sitios distintos.
- v0.99.522: Hordas de verdad y Rey con progresión: las hordas ya no roban, vienen a destruir los edificios y el castillo, y si cae el castillo se pierde la partida (no en el tutorial ni en Tranquilo). Los soldados que están en la ciudad la defienden solos y pelean mejor en casa. El Rey pega menos y ya no puede solo con una horda. Las bestias salvajes son mucho más fuertes (un estegosaurio mata a un Rey nuevo en tres golpes, y se avisa encima) y para domarlas hace falta nivel del Rey y su edificio: raptor común a nivel 2, estegosaurio a nivel 8 con Corral de dinosaurios.
- v0.99.523: A otro rey y a su ciudad solo se los ve con alianza, con una tropa tuya allí o si vas tú; de los demás solo se sabe por dónde caen. Los campamentos del mapa aguantan y pegan más cuanto mayores son: el grande pide un ejército.
- v0.99.525: Viajar a la ciudad de un aliado ya visitada, camino real entre ciudades y colonias, plaza de armas con rondas, guardias y desfiles, niños jugando por las calles, más vecinos al principio, la ofrenda del castillo solo se compra en parte, puerto tierra adentro explicado y bestias agotadas que ya pierden vida
