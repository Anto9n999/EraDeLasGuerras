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
- **PLAN DE RETOQUES FINALES — DESBLOQUEO LENTO (pedido del usuario, 16-12-2026).** Cuando todo el contenido esté hecho y pasemos a los retoques finales, hay que hacer que edificios Y mecánicas se desbloqueen despacio, para que el jugador tenga tiempo de adaptarse. No solo edificios: también mecánicas (monstruos nocturnos, incendios y policía, calamidades, espías, rumores, facciones, plagas, etc.). Ejemplos: los monstruos nocturnos empiezan a aparecer al buen rato de empezar la partida; los incendios, la delincuencia y la policía no se activan ni se necesitan hasta que el jugador haya avanzado; así con todo. Las hordas deben ir a la par del TIEMPO ACTIVO que el jugador lleva jugando (no del reloj real). Método: una tabla única de «tiempo activo / nivel de ciudad / era mínima» por mecánica y edificio, y que cada mecánica la consulte antes de activarse. NO hacerlo todavía: primero terminar el contenido.

## Últimas versiones
(Solo las últimas; el historial completo está en `apuntes/FASES.md`.)
- v0.99.257: HARÉN CON 3 SALAS (Sala del trono, Dormitorio, Comedor). Dormitorio: «Pasar la noche» con una esposa = embarazo de 5 min (hijos.ts EMBARAZO); ya no nacen solos. Bebé 1 h de juego (BEBE_S, no se puede usar, retrato de bebé en su trapo, retratos.ts retratoBebe), luego 18 años. Comedor: todos los hijos con su retrato (fichaHijo: sale de la ficha de la madre, hijo e hija, más jóvenes: cara pequeña, ojos con brillo, boca pequeña; chicos con pelo corto y ropa de príncipe). Fondos nuevos en render/harem.ts. REGLA DEL USUARIO: PROHIBIDO usar emoticonos (ni en el juego ni en el chat); quitados de harén, hijos, calabozo (gestos = palabras), víveres, molino, estrecho, islas y jefes. PENDIENTE: quitar los emoticonos que quedan en el resto del juego (~870 líneas en main.ts; render/iconos.ts ya cambia parte por iconos pixel art).
- v0.99.258: retratos de los hijos (regla del usuario): hijos SIEMPRE pelo corto, hijas SIEMPRE pelo largo (largo, trenza, melena, ondas o rizos).
- v0.99.259: MAREAS, TORMENTAS Y CORRIENTES (marea.ts). Marea cada 8 min: con bajamar el barco encalla en aguas someras del Poniente (x0.35) pero se recoge marisco (+4 oro cada 6 s). 4 tormentas cruzan el Poniente de este a oeste: frenan, arrastran y hieren al Rey (nunca lo matan) salvo casco reforzado (casco de vapor o Escuela de Capitanes era 3+). Corrientes en todo el mar del Poniente: a favor x1.3, en contra x0.75 y arrastran aunque no te muevas; flechas en el agua, nubarrones y lluvia, letrero de la marea arriba.
- v0.99.260: PUERTOS LIBRES Y PIRATAS CON REPUTACIÓN (puertosLibres.ts). 3 puertos libres en islas vírgenes sin pueblo del Poniente (no colonizables), con dibujo propio (muelles, almacenes, torre del mercado). Con el barco cerca, E: comprar coral, capitán mercenario (1 fragmento de la Carta de Mareas por puerto), médico de a bordo, tributo a la Hermandad, patente de corso. Reputación: TEMOR (hundir, tomar guaridas, secuestrar; se olvida) y RESPETO (comerciar, tributo, liberar suben; interrogar y secuestrar bajan). Temido: corsarios la mitad de veces. Odiado: más ataques, +30 % precios, a -70 te cierran el puerto. Respetado: -20 %. Patente (respeto 50 + temor 30, 600 oro, 30 min): no te atacan y +25 % botín de islas. Fama visible en el panel del Calabozo y en el puerto.
- v0.99.261: MAPAS DE NAUFRAGIO (naufragios.ts). Mapas (máx. 5) a pecios en aguas profundas del Poniente: se compran en los puertos libres (250 oro) o los confiesa un preso (35 %). Con el barco encima, E: bajan los buzos de la Escuela de Capitanes (inmersión 8-23 s según su era); si te alejas o entra una tormenta, suben sin nada. Botín según lo al oeste que esté: oro, coral, pasta de coral, saber del mar y a veces un cofre de joyas. Pecios marcados con una X roja y burbujas; lista con rumbo en el panel de la Escuela.
- v0.99.262: FAUNA Y BESTIAS MARINAS (faunaMarina.ts). Por todos los mares nadan bancos de peces, delfines que saltan, tortugas, focas (en la costa), ballenas con su chorro y tiburones; en el Poniente además serpientes marinas y krakens jóvenes. Con el barco cerca, E: cazar (comida y oro; reaparecen a los 10 min) o DOMAR bestias (45 %, si hay sitio en el Criadero): cada una tira del barco +10 % de velocidad (hasta 3). Tiburones y bestias salvajes muerden al Rey si pasa muy cerca (nunca lo matan).
- v0.99.263: FARO DE SEÑALES (edificio nuevo faro_costa, en la costa, máx. 4, requiere puerto; 5 eras: hoguera, piedra, lámpara de aceite, vapor con lente, éter; torre alta a rayas sobre rocas). Uso propio, no «iluminar rutas»: atrae BARCOS MERCANTES (+15 oro por faro cada minuto, x valor de era) y el farero AVISA por señales de las tormentas cercanas cuando navegas por el Poniente (alcance 150-360 casillas según la era).
- v0.99.264: SIN EMOTICONOS EN TODO EL JUEGO (regla del usuario). render/iconos.ts: los emojis que tienen icono pixel art propio se siguen cambiando por él; los que no, se BORRAN (ventanas, avisos, textos flotantes, desplegables); todo texto escrito en el lienzo del mapa (fillText/strokeText) pasa sin emojis; pintarEmoji ya no escribe emojis sin icono. Test en iconos.test.ts.
- v0.99.265: VIENTO EN TODO EL MUNDO (marea.ts viento/vientoFavor/textoViento). Cambia de dirección poco a poco (una vuelta cada ~40 min) y de fuerza. Afecta a los barcos en TODOS los mares y a las monturas voladoras: a favor hasta +25 %, en contra hasta -20 %. Rosa del viento en pantalla al navegar o volar.
- v0.99.266: ISLAS DE MAREA Y RÍOS + HARÉN MÁS BONITO. Islas de marea (marea.ts esIslaDeMarea, 30 % de vírgenes, salvajes, santuarios y criptas del Poniente): arrecifes con espuma alrededor; solo se desembarca con BAJAMAR; a pie en ellas, con bajamar, tesoro de bajamar una vez por cada bajamar (80-320 oro + coral). Ríos: el agua baja hacia el terreno más bajo (bajadaRio con alturaNiveles): arrastra el barco río abajo y va más rápido a favor, más lento a contracorriente. Harén: Dormitorio y Comedor redibujados con detalle (damasco, ventanal con cortinas y luna, cama con dosel y escudo, cuadros, alfombra persa, cuna; comedor con piedra y roble, vidrieras, estandartes con corona, chimenea con arco y fuego, aparadores, arañas de velas, mesa con mantel); tarjetas más ligeras y destinos de los hijos en botones pequeños en dos columnas.
- v0.99.267: Corrientes de éter: 14 ríos de luz en el cielo; volando, a favor +60 % y en contra -30 %; se ven al volar o en la Era 5
- v0.99.268: PULIDO 1: el evento Gran invasión ya no adelanta la PRIMERA horda (antes llegaba al minuto y acababa la partida); la primera hora de reinado, morir soltero no acaba la dinastía (el Rey vuelve al castillo con aviso de cuánto queda); el cartel de acción (E) ya no queda tapado por la placa del Rey.
