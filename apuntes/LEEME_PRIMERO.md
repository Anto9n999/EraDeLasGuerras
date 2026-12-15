# Era de las Guerras — apuntes (léelos enteros: son cortos a propósito)

City builder 2D online con ejército: fantasía (lagartos, dinosaurios, dragones) + steampunk. Vite + TypeScript + canvas.
Web: https://anto9n999.github.io/EraDeLasGuerras/ · Repo `anto9n999/EraDeLasGuerras` (rama `main` → Actions → `gh-pages`).
El historial completo de versiones está en `git log` y en `apuntes/FASES.md`: aquí solo lo que hace falta para trabajar.

## Reglas del usuario (no romperlas)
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
- `npm ci` (una vez) · `npm test` (~470 tests) · `npm run build` (incluye tsc) · `npx tsc --noEmit` (rápido).
- **Publicar = commit + push a `main`** (Actions pasa tests, compila y sube). NO encadenar `git commit` tras `npm test` sin
  mirar el resultado: los tests deben pasar antes. Comprobar después con `gh api repos/anto9n999/EraDeLasGuerras/actions/runs`.
- Al acabar cada versión: subir `version` en package.json (+ `npm install --package-lock-only`), añadir 1 línea en
  «Estado» de aquí, una entrada en FASES.md y ✓ + línea de hoja de ruta en MAPA_MENTAL.html.
- **Probar en el navegador (nube)**: `npx vite --port 5200 --strictPort` en segundo plano + Playwright (Chromium ya
  instalado) contra `http://localhost:5200/?sinred`. Esperar `window.era.listo()`, `era.jugar()`, buscar sitio con
  `era.buscarSitio()` (pone `{tx,ty}`) y `await era.fundar('Prueba')`; saltar el tutorial pulsando «Saltar tutorial».
  Ganchos útiles de `window.era`: estado, construir(tipo,x,y), seleccionar(id), simular(s), comerciar, colocar, ver,
  truco, avanzarEra, horda, mil, establo. Los `scripts/*.mjs` usan Edge de Windows: solo en el PC.
- Base de datos Supabase (`lnhuvgfnlydddorzuvzm`): cambios en `supabase/*.sql`, aplicar con `node scripts/sql.mjs archivo.sql`
  (necesita `SUPABASE_TOKEN`). El proyecto gratis se pausa tras ~7 días sin uso (lo reactiva el usuario).
- Ahorrar tokens: `main.ts` tiene ~5900 líneas → buscar con grep y leer trozos; no leer MAPA_MENTAL entero (grep de líneas
  sin ✓); para lo hecho antes, `git log --oneline` o `git show <commit> --stat`.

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

## Estado (última versión arriba)
- v0.99.17 v0.99.17: Contenido de las islas del Poniente (src/juego/islas.ts). Bastiones: torres y ciudadela con infantería de marina, cañones y almirante. Criptas (mazmorras): 4 salas seguidas hasta el Guardián de la cripta (ahogados, espectros de éter, gólems de coral). Guaridas piratas: corsarios y capitán. Islas salvajes: cangrejos titánicos. Santuarios: espectros junto al altar. 11 tropas nuevas con sprites. Más difícil cuanto más al oeste (1-4). Al limpiar TODOS los grupos de una isla se gana su SABER (táctico, arcano, del mar, antiguo, de bestias; triple la primera vez). En el mar bravo salen flotas corsarias cada 30 s con fragatas; hundirlas da oro y a veces saber del mar. Aviso al pisar cada isla; resumen en el Bestiario (⇧Y). SIGUIENTE: v0.99.18 árboles enormes: ramas del Poniente pagadas con saberes, necesarias para superar las Tierras Reinadas. ·
- v0.99.16 v0.99.16: Mar del Poniente — el mundo crece también al OESTE (x de -16384 a 0; el mundo de antes no cambia y las partidas se migran solas: claves de casilla compatibles, niebla con desplazamiento, mapaV 3). ~147 islas (mundo.ts: islas(), islaCerca()) muy separadas: bastiones (fortaleza), criptas (mazmorra), guaridas piratas, santuarios arcanos, islas salvajes e islas vírgenes. Entre ellas, MAR BRAVO (casilla nueva 32): solo lo cruzan los barcos con la técnica «Casco de vapor» (era 3, +40 % velocidad); «Hélice de engranajes» (era 4) +35 % más. No se funda la ciudad allí; las colonias solo en islas vírgenes (sin límite de distancia). SIGUIENTE: v0.99.17 contenido de las islas (guarniciones, mazmorras, piratas que atacan, saberes) y v0.99.18 árboles enormes con nodos del Poniente necesarios para las Tierras Reinadas. ·
- v0.99.15 v0.99.15: Materiales del Confín (src/juego/confin.ts): latón templado, esencia de éter, brea destilada, cristal arcano, ascua eterna y sello de la Corona. Solo salen en las Tierras Reinadas (saqueo de ciudades según el reino; las capitales dan el sello) y de su fauna (una criatura por bioma). Los niveles 13, 14 y 15 del castillo los piden (el 15, un sello). Nueva pestaña ⚙ Ingenios del Confín en los Árboles (⇧Y): 15 mejoras permanentes en 5 ramas (Latón, Éter, Brea, Ceniza, Corona) que dan obras, investigación, recursos, ataque, impuestos, felicidad, velocidad y vida/ataque del Rey; la Corona del Confín es la cima. SIGUIENTE: v0.99.16+ árboles enormes (más ramas y nodos en tecnologías, habilidades del Rey, ejército, bestias y arcano). ·
- v0.99.14 v0.99.14: Reinos del Confín en las Tierras Reinadas — 5 reinos (Hegemonía de Latón, Cónclave del Éter Velado, Señorío de la Brea, Legión de Ceniza, Corona del Confín) con 224 ciudades deterministas (src/juego/reinos.ts): puestos, ciudades y una capital por reino; dureza 1-4 hacia el este; guarniciones con 9 tropas nuevas de vapor/éter (fusilero de vapor, gólem de latón, caballero de vapor, arcanista, gólem de cristal, bombardero de brea, legionario de ceniza, dirigible de guerra, archimago) y fauna por bioma (salamandra de ceniza, polilla arcana, cangrejo de cristal, cieno de brea, rata de chatarra). Saquear da botín y la ciudad se rearma (20/40/120 min). Aviso al entrar en cada reino; bestiario (⇧Y) con los reinos. Sin saurios en las Reinadas. SIGUIENTE: v0.99.15 materiales de las Reinadas (éter, latón, brea, cristal) necesarios para nuevos tiers; v0.99.16+ árboles enormes. ·
- v0.99.13 Tierras Reinadas: el mundo pasa a 65536×32768 (el doble), la mitad nueva al este del Estrecho del Confín. El mapa viejo no cambia (ríos y lagos de cada región por separado; solo 5 calzadas de latón sobre el mar del borde). 5 biomas nuevos: Yermo de ceniza, Bosque arcano, Campos de cristal, Ciénaga de brea, Chatarral. No se puede fundar allí. Partidas viejas: se migran claves de casilla, niebla y tocones ·
- v0.99.12 Noches con monstruos propios (Lamesombras que huyen de la luz, Trepatejados que suben murallas, Cambiapieles escondidos entre los colonos, Acechador del pantano): cada noche vienen más según los días desde la fundación; al amanecer se esconden. Cuerpo de guardia (por era) con guardias que vigilan y Elixir de la verdad para desenmascarar impostores. Bestiario nocturno en ⇧Y. Plan de 100 horas en el mapa mental ·
- v0.99.11 Luces de la ciudad: Farola (antorcha → farol de aceite → gas → arco de carbón → éter, alumbra 4-8 casillas) y Estatua del Rey (+4 a +9 de ánimo por era). Casas iluminadas: menos delincuencia y más ánimo; a oscuras −4. De noche las torres pegan −30 % a enemigos fuera de la luz. Nuevo subapartado Ciudad › Luces y adornos; círculo de luz al colocar ·
- v0.99.10 Árboles del reino: ventana 🌳 (Mayús+Y) con árbol de tecnologías por ramas (dibujado con líneas) y árbol de habilidades del Rey (3 ramas × 5, 1 punto por nivel). 11 avances nuevos que desbloquean edificios y tropas (torsión, pólvora, fusiles, electricidad, mecánica, banca, dramaturgia, leyes, medicina) y 2 de defensa (antiaérea, fosos hondos). Rama nueva Sociedad. Partidas viejas: se regalan los avances de lo que ya tenían ·
- v0.99.9 Menú de construir por apartados (src/juego/menuConstruir.ts): 10 apartados (Ciudad, Recursos, Industria, Comercio y transporte, Servicios, Ciencia, Ejército, Defensa, Bestias, Maravillas) → subapartados → edificios, con migas de pan, Esc sube un nivel, buscador sin tildes y contadores (disponibles / por desbloquear). Defensa › Murallas y Comercio › Calles abren directamente la herramienta de trazar. El tutorial señala el apartado y el subapartado hasta llegar al edificio ·
- v0.99.8 Asedio (src/juego/asedio.ts): las hordas traen escaladores (trepan acantilados despacio y saltan murallas en ~4 s; ×2,5 con un foso cerca), globos saurios / aeronaves (era 3+) que cruzan todo por el aire y SUELTAN 3-6 enemigos dentro de la ciudad si no se derriban antes, y voladores de verdad (pterodáctilos; wyverns era 4+), que ahora sí pasan por encima de los muros. Cada saqueador que llega al castillo se lleva un vecino. Indicador de defensa en el marcador de la horda (muralla cerrada, fosos, torres). Trazado: arrastrar desde el final de una muralla la alarga (solo quita si TODA la línea ya existía) ·
- v0.99.7 Calles obligatorias y colisiones: todo edificio de la ciudad tiene que tocar (por un lado) una calle unida al castillo por calles o puentes (src/juego/calles.ts; colonias, puestos, trampas y fosos no); los ya construidos sin calle rinden la mitad y muestran un cartel. Los edificios son sólidos (rey, vecinos, tropas y animales chocan; plazas y parques se pisan; el castillo deja libre su fila de abajo); no se puede tapar una puerta ni la del castillo. Caminos, calzadas, muros, puertas, torreones y distritos se trazan en línea (distritos en rectángulo), se ven en verde/rojo con su coste y se confirman con ✔ o Enter (Esc borra). La herramienta Caminos se desbloquea al fundar y el tutorial tiene un paso nuevo «Haz una calle» ·
- v0.99.6 Iconos propios pixel art: 75 iconos de 12×12 dibujados a mano (src/render/iconos.ts) sustituyen ~140 emojis en toda la interfaz (observador del DOM) y en el mapa (bocadillos, protestas, frío, textos flotantes). Quedan como emoji los que no tienen icono (raros) y los de los tooltips del navegador (title) ·
- v0.99.5 Cadena de mando: botón «Mando» con ventana propia; 8 oficiales (sargento, teniente, capitán, comandante, coronel, general, mariscal, almirante) con insignias pixel art dibujadas a mano, mando máximo, bono de ataque/defensa y requisitos (castillo, academia, puerto); compañías con nombre y oficial; 12 formaciones (línea, columna, doble línea, cuña, V, punta de flecha, media luna, escalonada, cuadro, círculo, tortuga, dispersa) con diagrama y efecto real; «Mover a…» con formación fantasma bajo el ratón, escoltar al Rey, reclutar, ascender, romper filas, disolver; banderín de compañía sobre el oficial. mando.ts + render/insignias.ts (+tests) ·
- v0.99.4 El pueblo y las hordas: sin techo con manta a la puerta del castillo y manifestación a los 2 días; paciencia del pueblo (despoblación, descontento, manifestación, Rey muerto muchas veces) y FIN DE LA PARTIDA; contador de habitantes y casas/sin casa en la barra; sin incendios hasta poder construir bomberos; al fundar solo se ve el bioma; la gente prefiere los caminos (A* con coste); mapa sin parpadeos (trozos que se rehacen sin borrar, vecinos incluidos, sin tirar los visibles); 100 enemigos de horda (10 clanes × 10 papeles) con habilidades, caudillo con cofre, clan anunciado de antemano, premio y racha de defensas perfectas, bestiario de hordas. Módulos pueblo.ts, hordas.ts (+tests). Mapa mental: rama «Partida de 5 horas» ·
- v0.99.3 Peticiones del pueblo: cada pocos minutos un vecino con nombre pide algo concreto que la ciudad necesita (sale del diagnóstico «Tu ciudad pide»: granja si hay hambre, casas, fuente…), con plazo de 10 min y premio (oro, experiencia y +10 de ánimo 8 min); si no se cumple, −5 de ánimo 5 min. Tarjeta en el panel con cuenta atrás y botón para construir. src/juego/peticiones.ts (+test). No salen durante el tutorial ·
- v0.99.2 Vecinos con nombre y pensamientos: cada persona tiene nombre fijo con apodo («Bermudo el Tuerto», «Urraca la Lista»), edad y lo que hace; de vez en cuando sale un bocadillo sobre alguien con lo que piensa DE VERDAD (💧 sin fuente cerca, 🍞 hambre, 🥶 sin leña, 😷 humo, 😱 horda, 🔨 busca trabajo, 😊 contento con su casa…); al pasar el ratón sale su ficha: nombre, trabajo, casa (y qué le falta) y su pensamiento. src/juego/vecindario.ts (+3 tests) ·
- v0.99.1 Obras que se levantan: el edificio sube desde el suelo por tramos según el progreso, con el andamio delante (se desvanece al final); mientras trabajan los obreros salen polvo/astillas (hojas al despejar) y se oyen martillazos si la obra está a la vista. ·
- v0.99 Ciudad viva: los vecinos parados buscan trabajo solos (uno cada poco, primero donde más falta: comida si escasea; lo puesto a mano con +/− es el tope); las familias salen a hacer RECADOS con motivo (a por agua a la fuente y vuelven con el cubo, a comprar al mercado con la cesta, a rezar al templo, a la taberna/plaza con su jarra) — así se ve qué servicios tiene cada casa; de noche se encienden ventanas (cada casa se acuesta a una hora), tabernas, forjas y castillo, y los serenos hacen la ronda con farol; los edificios sueltan «+1 🌾/🪵/🪨» al producir. src/juego/recados.ts (+4 tests) ·
- v0.98 «Tu ciudad pide»: panel de equilibrio a la izquierda (comida con minutos hasta que se acabe, vivienda, trabajadores que faltan o sobran, felicidad y su causa, leña en invierno, almacén lleno, casas sin servicios), ordenado por urgencia, con consejo y botón que abre el edificio que lo arregla; cuando un problema se arregla se celebra. Al colocar un edificio se ve qué cambia: producción por minuto, trabajadores que necesita frente a los libres, humo, felicidad; los servicios dibujan su alcance y marcan con ⬆ las casas que subirían de categoría; las casas muestran qué servicios tendrían ahí. src/juego/balance.ts (+4 tests) ·
- v0.97 Caza de verdad: los animales tienen movimiento propio y suave (antes su posición se calculaba con la del Rey y «saltaban» hasta 5 casillas); se apartan sin prisa al acercarte, huyen a la carrera si les hieres (siempre algo más lentos que el Rey a pie) y no se alejan más de 16 casillas de su casa. Se cazan a ESPADAZOS: tienen vida (rana 1 golpe, elefante ~7), barra de vida, destello y sangre; las fieras (leones, osos, tigres…) se revuelven y cargan contra el Rey. E/botón con una presa cerca = espadazo hacia ella (+4 tests) ·
- v0.96 Ajustes de efectos visuales en Opciones (✨ Efectos visuales): temblor, parón de impacto, partículas, textos flotantes, destellos y animaciones de la interfaz se quitan uno a uno (o «Quitar todo»); se guardan en el navegador y, si el sistema pide «reducir movimiento», empiezan quitados temblor/parón/destellos/interfaz (+1 test) ·
- v0.95 «Enganche»: cofre diario con racha de días (ciclo de 7, el 7.º legendario; si fallas un día vuelve a empezar; mejora con el castillo y cada semana seguida), 3 encargos del día (cazar, recoger, picar, talar, terminar obras, vencer enemigos, arrasar campamento) con +oro/XP cada uno y cofre épico si haces los 3; campamentos, jefes y ruinas sueltan cofres de botín (común/raro/épico/legendario) que brillan en el mapa y se abren con animación. Botón 🎁 arriba (tiembla si hay cofre). src/juego/diario.ts (+5 tests) ·
- v0.94 «Jugo»: sacudida de cámara, parón de impacto en los espadazos, números de daño, destello y aplastamiento al recibir golpes, bordes rojos cuando hieren al Rey, estallidos al morir, racha de bajas (XP ×1,25/×1,5/×2/×3) con contador, partículas al talar/picar/cazar/recoger, edificios que botan al colocarse y fiesta de confeti al terminar obras, subir de nivel, ampliar castillo y repeler hordas; recursos que laten con «+N»; avisos que rebotan; tintineos sintetizados. Módulo src/render/jugo.ts (+3 tests) ·
- v0.93 recetario del reino (`recetario.ts`: 30 recetas que piden todas las plantas (muestras del registro, se gastan) + un ingrediente de animal + oro; se preparan una vez y dan mejora permanente: vida/ataque del Rey (reyExtra en main), comida/madera/piedra (`bonoRecurso`) y obras (`ritmoObras`); hechas en `Economia.recetario`; panel en la mochila `recetarioHtml` (hechas + 4 siguientes), acción `data-rr`; atajo de pruebas `era.recetario()`) ·
- v0.92 ofrendas de minerales y armería de trofeos (`ofrendas.ts`: los 100 minerales repartidos por dureza entre los niveles 2-15 del castillo, se gastan en `mejorar-castillo`; `registro.ts`: piezas por especie que suman `cazar` y `recogerPlanta` (estado.registro, se guarda); `armeria.ts`: 36 piezas (12 armas, 12 armaduras, 12 amuletos) que piden todos los animales: cazables = trofeos que se gastan, no cazables = avistados, granja = en tus granjas, + 2 minerales; se fusionan en `H.EQUIPO` (IdEquipo = string) y `DatosRey.forjadas` deja ponerse gratis lo ya forjado; paso nuevo del tutorial «ofrenda») ·
- v0.91 pruebas en navegador de lo pendiente: transportistas (viaje completo cantera → almacén terminado o castillo, OK), horas de trabajo/ocio/sueño (OK; con el horario cambiado en plena fiesta no da oro: aceptable), vecinos rodeando un acantilado real (OK, rodeo por la rampa). Mejora: `HB.repartir` recibe `nivel` (M.nivelEn) y prefiere casa en el mismo nivel del terreno que el puesto; atajo de pruebas `era.vecinos(det)` ·
- v0.90 colonias hermanas (`CO.hermanaDe`: la colonia más cercana a menos de 120 casillas; `CO.prestamo` pasa comida y madera por encima de la reserva a la que le falta; en `simularColonias` el carro lo lleva la de id menor con `col.ruta`/`ultRuta`; main: línea 🤝 en `panelColonia` y `dibujarCarrosHermanas`) ·
- v0.89 bandidos contra la colonia (`CO.bandidos` en colonias.ts: reloj `col.bandidos` ~7 min, aviso 45 s antes, fuerza 2 + almacén/150 contra soldados + 3 por torre/ballesta de la colonia; si pierde le roban el 40 %; llamado desde `simularColonias`; main: línea en `panelColonia` y `dibujarBandidosColonias` con la banda acercándose) ·
- v0.88 maravillas del mundo (`supabase/maravillas_v088.sql` APLICADO: tabla `era_maravillas` y RPC `era_maravilla_aportar` con meta 400 en el servidor y 5 s entre aportes; `src/juego/maravillas.ts`: un solar por región de 2880 casillas, 5 tipos con bono vía `Economia.maravillas`; main: `estadoMaravilla`, `aportarMaravilla` con E, `dibujarMaravilla` con andamio según progreso, punto en el minimapa; sin cuenta el progreso va en `estado.dip.maravillas`. Probado sin red; con cuenta SIN PROBAR) ·
- v0.87 zonas en disputa (`src/juego/zonas.ts`: comarcas de 4×4 celdas de paso, `control()` por bando = alianza; renta ×1.5 vía `multRenta` en `actualizarPasos`; `recalcZonas` cada 2 s con avisos de ganar/perder; tinte en el minimapa y rótulo bajo la fortaleza; todo en el cliente, sin SQL) ·
- v0.86 gremios y capital de alianza (`supabase/gremios_v086.sql` APLICADO: columnas `era_alianzas.gremio/capital`, RPC `era_gremio_alianza`, `era_capital_alianza` solo líder; `src/juego/gremios.ts` bonos vía `Economia.gremio` en tecnologia.ts; main: `capitalDe`, `defensaCapitalMia` en `miDefensa`, rótulo en `territorioAjeno`; SIN PROBAR en navegador: hace falta cuenta) ·
- v0.85 incursión PvP (`supabase/incursion_v085.sql` APLICADO: tabla `era_incursiones` y RPC `era_incursion` con la mitad de defensa, botín 4-8 %, sin tregua, espera 3 min; `N.asaltar(uid, fuerza, incursion)`; `D.ESPERA_INCURSION`, `FUERZA_INCURSION`; botón 🏹 en la pestaña Mundo; `estado.dip.incursiones`) ·
- v0.84 interés por zona y escalado de la red (`src/red/p2p.ts`: `interes(lista, para, tick)` cercanos ≤ `RADIO_INTERES` 250 siempre, lejanos cada `CADA_LEJOS` envíos, `ids` completos para no borrar; cliente completa `ultimaLista`; salas de desbordamiento `idSala(base, n)` hasta `MAX_SALAS` 8 al recibir 'lleno') ·
- v0.83 diplomacia en persona (`IM.DIST_PERSONA` 12, `REBAJA_PERSONA` 0,6; `costeAccion/motivoNo/hacer` con `persona`; `IM.visita` cada 30 min en `r.ult.visita`; main: `enPersona(d)`, `visitasDiplomaticas` en el bucle, nota en cada tarjeta de Imperios) ·
- v0.82 Rey en tercera persona (`src/juego/perspectiva.ts`: `crear` filas/escala del suelo inclinado, `aPlano` para el ratón; main: `tercera` en localStorage `era.tercera`, `proyectarTercera` tras `dibujar()` copia el lienzo y lo pinta por franjas con cielo y bruma, `aMundo` pasa por `PV.aPlano`, `desfaseTercera` adelanta la cámara; Mayús+V y casilla en Opciones) ·
- v0.81 ramas Arcano y Aviación del árbol tecnológico (`TC.RAMAS` 8 ramas; Arcano: `runas` → `MU.reparar` vía `TC.reparaRunas`, `alquimia` → `bonoRecurso`, `eter_arcano` → `TC.ritmoInvestigacion` en simular; Aviación: `TC.aire(e)` → `env.aire` en combate: ataque, armadura y entreno de unidades que vuelan) ·
- v0.80 expediciones mineras (`src/juego/expediciones.ts`: `Economia.expediciones`; fases ida/mina/vuelta, emboscadas según `peligro(tier, dist)` contra la fuerza de la escolta; main: `panelExpediciones` en el cuartel, `lanzarExpedicion`, `actualizarExpediciones`, `dibujarExpediciones`) ·
- v0.79 dirigibles de carga (tecnología `dirigibles`, rama navegación, era 4, pide brújula): `E.convoyAereo` (tec + carbón),
  `COL.DIRIGIBLE` (×1,5 carga, ×2 vel, 2 carbón/viaje, sin bandidos), `E.multCaravanaAerea` en `velCaravanas`;
  main `dibujarDirigible` (convoyes en `dibujarConvoyes(true)` tras los objetos; caravanas sin `medio`) ·
- v0.78 colonias = miniciudades (`src/juego/colonias.ts`: `Economia.colonias[idNúcleo]` {colonos, tropas, tipos, alm, viaje, ult};
  `E.marcarColonias` pone `b.colonia` (fuera del radio del castillo); efEd/prodBruta/tasas/vivienda/repartir separan la colonia;
  `E.simularColonias` (producción al almacén propio, consumo, hambre, convoy `CO.paso` con reserva justa e intercambio por valor;
  bandidos si guarnición < 3). main: `panelColonia`, `moverTropas` (saca/devuelve unidades), `dibujarConvoyes` por camino si hay) ·
- v0.77 distritos (`src/juego/distritos.ts`: `Economia.distritos` {nombre, normas, casillas}; `b.normaProd` lo pone `E.simular`;
  ganchos en mantenimiento (desgaste), confort (objetivo e impuestos), sociedad (ánimo) y main `sinCocheTotal` (peatonal); trazo 'distrito') ·
- v0.76 varias líneas (`Economia.lineas: number[][]`, `LN.lineasDe` migra `paradas`; `servicio().lineas[i]` {activa, motivo, ruta};
  transbordo = paradas a ≤1 casilla; main: `lineaSel`, botones `data-linea`, `dibujarLinea` por línea con `COLORES_LINEA`) ·
- v0.75 transportes a escala (`ESCALA_VEHICULO = 1.75` en main; regla: todo vehículo nuevo a escala de personas, animales y casas) ·
- v0.74 transporte público (`src/juego/lineas.ts`: `Economia.paradas` en orden, VEHICULOS por era, `servicio` → `sinCoche` de
  `K.analizar` y `vialConLinea`; main: trazo 'parada', `servicioLinea/recorridoLinea` en `actualizarVial`, `dibujarLinea/dibujarVehiculo`) ·
- v0.73 carreteras (`K.analizar(..., calzadas, sinCoche)`: capacidad por casilla `capDe`, PASO_CALZADA en Dijkstra, `factorDistancia`;
  `K.resumen`; `Economia.calzadas`; trazo 'calzada' con `ponerCalzada/quitarCalzada`; vista de tráfico en `dibujarCaminos`) · v0.72 zonas DESHECHA ·
- v0.71 casas que mejoran solas (`src/juego/confort.ts`: `Edificio.confort` 0-4 con decimales, `CF.actualizar` al principio de
  `E.simular` (avisos), `viviendaExtra` en `E.vivienda`, `impuestosExtra` en la línea del oro; main: `dibujarConfort` + panel de la casa) ·
- v0.70 prioridad de obras (`Edificio.prioridad` / `Ciudad.mejora.prioridad`, sin definir = 2 normal, 0 = pausa; `OB.sitios` filtra
  las pausadas y ordena por prioridad y distancia; panel: `botonesPrioridad`, acción 'prio') ·
- v0.69 torreones (`MU.Clase` = muro | puerta | torreon, `claseDe`, `torreones(e)` → `env.torres` con `alto: true`) ·
- v0.68 muros a tramos (`src/juego/muros.ts`: `Economia.muros` {k, vida, puerta, era}; VIDA_MURO/COSTE_MURO/NOMBRE_MURO por era;
  `bloquea(e,x,y,enemigo)` entra en `transitable` de main (puertas abiertas a los tuyos); combate: `env.cerrado/golpearMuro/muroCerca`,
  `Unidad.atasco` = s sin acercarse → golpea el muro; `MU.reparar` en el bucle). Barra `#barra-trazo` en la herramienta de caminos (K).
  Dibujo `dibujarMuros` (PAL_MURO por era) ·
- v0.67 horario por horas (`VD.horasDe/pintarHora/bloques/PLANTILLAS`, `Horario.horas` opcional: sin él se calcula de sueno/ocio;
  fase nueva 'comida' = en casa; ánimo: sin comida −6, dormir a trozos −5 por trozo; el oro de fiesta se reparte entre ratos de ocio).
  Diálogo Ciudadanos: rejilla 12×2 con pincel arrastrable · v0.66 abismos (`T.ABISMO` = 25, `enAbismo` en `clasificar`, solo en VOLCAN,
  VELOCIDAD 0) ·
- v0.65 cañones (`M.esCanon`: suelo árido con paredes ≥+2 niveles o acantilado a ambos lados): minas/canteras ×1,25,
  rocas en el fondo, «· cañón» · v0.64 mesetas (`M.esMeseta`: nivel ≥2 llano r≤5, cacheado): torres +3 alcance (`torres[].alto`), Rey ve ×1,5, «· meseta»
  en la barra de lugar · v0.63 deltas (`M.esDelta`: tierra a ≤7 de una boca de río al mar; granjas ×1,3 en `factorTerreno`; juncos y charcas) ·
  v0.62 islas fortaleza (`P.esIslaFortaleza`, clave `paso:i,j,isla`, guarnición fila 8 de GUARDIAS —5-7 son jefes—,
  renta doble `P.rentaDe`) · v0.61 istmos: fortalezas de paso en franjas de tierra entre mar/lago (`P.esIstmo`, clave `paso:i,j,istmo`, misma
  conquista/peaje/renta que los desfiladeros) · v0.60 vados (`M.esVado/velEn`, celda 28, tramo 6×6 en ríos estrechos): Rey a 0,85 (río 0,35), tropas ×0,4 en río salvo
  vado/puente (`Entorno.puente`), caminos sin puente por el vado · v0.59 acero (recurso nuevo, `RECURSOS_INDUSTRIA`, se ve desde era 4): Acería (era 4, hierro+carbón→acero); lo piden tanque,
  blindado, dirigible, fortaleza, dragón, garaje, hangar, la Era del Éter y los castillos de era 5 · v0.58 Era del Éter steampunk: paleta latón/cobre, tubería+engranaje+manómetro, vapor animado (`BOCA_VAPOR`), casa y
  cochera nuevas; obra terminada de golpe limpia el solar · v0.57 suministros (`suministros.ts`, `mil.suministro`): fuera del territorio/puestos se gastan en 5 min, sin ellos −40 % daño;
  en casa (u orden «defender») se reponen pagando 2 comida/soldado · v0.56 entrenamiento de bestias: adultas en el criadero + Casa del domador suben de rango (0-3, +10 % c/u; `Bestia.entreno`,
  `B.multBestia` en alistar, panel y montura) · v0.55 móvil: al elegir edificio se esconde el menú y sale la barra ✖/☰/✔ (`#colocar-ed`, `fijoEd`, `barraEd`); los obreros
  despejan la vegetación del solar antes de la obra (`Edificio.despejar`, `M.malezaDe/despejar`, no rebrota; al cargar se limpian
  los solares de los edificios ya hechos) · v0.54 clases de ciudadanos: ingenieros (−desgaste), domadores (+crías), nobles (+impuestos), `E.efectosClases`, se ven con
  gafas/sombrero/corona; texto en el título de la población · v0.53 mantenimiento (desgaste + reparaciones con obreros) · v0.52 trofeos de bestias + equipo del Rey (+ recetas ámbar/fósil) ·
  v0.51 barcos/trenes mercantes; niebla oculta vecinos/imperios · v0.50 puestos avanzados · v0.49 eventos globales ·
  v0.48 domador, establo, corral, nido de dragones, salón del trono · v0.47 vecinos con oficio, transportistas, A* para NPC,
  menús enteros en móvil · v0.46 foso, gremio, gabinete, laboratorio · v0.45 nada sale de la nada · v0.43 niebla de guerra.

## SIGUIENTE (mapa mental sin ✓)
Minas: hecho en v0.78 (colonias hermanas v0.90, bandidos contra la colonia v0.89) · PvP: hecho en v0.88 ·
Técnico: hecho en v0.84 · (Anti-trampas y lanzamiento v1.0: solo cuando lo diga el usuario.)
Caza, balance y ciudad viva (v0.97–v0.99.1): fauna con estado propio en main (faunaPorClave, moverFauna, espadazoFauna; helpers en fauna.ts), diagnóstico en src/juego/balance.ts (panel #balance y vista previa al colocar), recados y serenos en src/juego/recados.ts, trabajo automático E.buscarTrabajo (tope = ajuste manual). Ojo: la versión 1.0 es el lanzamiento, solo cuando lo diga el usuario: seguir con 0.99.x.
Jugo y enganche (v0.94–v0.95): efectos en src/render/jugo.ts (JG.sacudir/estallido/flotar/confeti), cofres y encargos en src/juego/diario.ts. Ideas siguientes si el usuario pide más: logros con medallas visibles, ruleta/eventos de fin de semana, sonido distinto por material al picar, tabla semanal de rachas. Partidas antiguas: el cofre diario empieza en el día 1.
Probado en navegador (v0.91): transportistas al almacén, vecinos rodeando un acantilado, horas de sueño/fiesta. Servidor probado con transacciones que se deshacen (v0.91): maravillas (aporte, espera de 5 s, meta 400, terminada, tope 50) y gremio/capital de alianza. Sin probar: incursión entre dos jugadores (solo hay 1 ciudad en la nube) y todo ello desde la web con cuenta.
