# Era de las Guerras — apuntes (léelos enteros: son cortos a propósito)

City builder 2D online con ejército: fantasía (lagartos, dinosaurios, dragones) + steampunk. Vite + TypeScript + canvas.
Web: https://anto9n999.github.io/EraDeLasGuerras/ · Repo `anto9n999/EraDeLasGuerras` (rama `main` → Actions → `gh-pages`).
Historial de versiones: `apuntes/FASES.md` (una línea por versión) y `git log`. Aquí solo lo que hace falta para trabajar.
Otros apuntes vigentes: `PREGUNTAS.md` (dudas para el usuario), `HISTORIAS.md` (diseño de los modos historia),
`PANTEON.md` (diseño de los dioses), `MAPA_MENTAL.html` (ideas; lo que no tiene ✓ está pendiente).

## Reglas del usuario (no romperlas)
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
- `npm ci` (una vez) · `npx tsc --noEmit` (rápido) · `npm test` (~1055 tests, varios minutos) · `npm run build`.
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
- Ahorrar tokens: `main.ts` tiene ~13.500 líneas → grep y leer trozos; para lo hecho antes, `git log --oneline`.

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
- ~~**IA DE ENEMIGOS Y EJÉRCITO**~~ HECHO en v0.99.246 (juego/ia.ts). Historia: Preguntó por una red neuronal; se le
  recomendó NO usar una de verdad (hay que entrenarla, es imprevisible, pesa con cientos de unidades) y en su lugar:
  (1) IA por puntuación (utility AI): cada unidad valora atacar/huir/flanquear/curarse/proteger y elige; arqueros atrás,
  heridos se retiran, rápidos rodean. (2) Enemigos que APRENDEN de ti (pesos adaptativos sin entrenar): si usas muchos
  arqueros traen escudos, si defiendes siempre un lado atacan por otro, si el Rey va delante van a por él.
  (3) Tu ejército con más cabeza: protegen al Rey, forman por clase, retiran heridos, persiguen solo si es seguro.
  DECIDIDO (18-12-2026): se hará la propuesta (2)+(3), NO red neuronal. Pero AÚN NO: esperar a que el usuario diga cuándo.
- ~~Mejorar los menús~~ HECHO (18-12-2026, según el usuario: HUD Diablo, placa del Rey, árbol, creador…).
- **Para cuando el usuario esté en el PC** (no hacerlo en la nube): lo de abajo (servidor, probar historias, repo privado).
- ~~Ciudad vertical en acantilados~~ DESCARTADO por el usuario (18-12-2026).
- Necesitan servidor/otros jugadores: rutas comerciales entre jugadores (asaltar/escoltar caravanas) · eventos de servidor
  (invasión gigante cooperativa).
- Modos historia: probarlos a mano de principio a fin (en el PC). Historias de la Z4 (opcional).
- Preguntar al usuario (desde el 20-12, en el PC): ¿repositorio privado?
- Al final del todo, NO antes:
- **PLAN DE RETOQUES FINALES — DESBLOQUEO LENTO (pedido del usuario, 16-12-2026).** Cuando todo el contenido esté hecho y pasemos a los retoques finales, hay que hacer que edificios Y mecánicas se desbloqueen despacio, para que el jugador tenga tiempo de adaptarse. No solo edificios: también mecánicas (monstruos nocturnos, incendios y policía, calamidades, espías, rumores, facciones, plagas, etc.). Ejemplos: los monstruos nocturnos empiezan a aparecer al buen rato de empezar la partida; los incendios, la delincuencia y la policía no se activan ni se necesitan hasta que el jugador haya avanzado; así con todo. Las hordas deben ir a la par del TIEMPO ACTIVO que el jugador lleva jugando (no del reloj real). Método: una tabla única de «tiempo activo / nivel de ciudad / era mínima» por mecánica y edificio, y que cada mecánica la consulte antes de activarse. NO hacerlo todavía: primero terminar el contenido.

## Últimas versiones
- v0.99.190: vida del norte: biomas polares (mundo.BIOMAS_POLARES), fauna y flora en juego/vidaPolar.ts (soloNorte), enemigos en juego/bestiarioPolar.ts
- v0.99.191: cordilleras (bioma de montaña, T.ALTA_MONTANA): mundo.fuerzaCordillera (fuera del cuadrante original y de las capitales NPC), alzaCordillera solo en alturaNiveles (no toca la hidrografía), rampas ×4 más raras, ibones (ibonEn), glaciares en las del norte; paredes ROCA_SIERRA; decos canchal y pinoTorcido
- v0.99.192: cordilleras casi siempre de escalones apretados (cresta /85) y a ratos terrazas anchas (/150), mezcladas por ruido /700 en alzaCordillera
- v0.99.193: cordilleras también en el mundo original (menos 2500-3500 casillas alrededor del inicio y las capitales NPC). Terreno protegido: al cargar una partida vieja, M.protegerTerreno(ciudad + edificios) deja el suelo como estaba a 60-160 casillas; se guarda una vez en la partida (terrenoViejo). Ojo: estructuras de OTROS jugadores online no se protegen (solo la zona del inicio)
- v0.99.194: ciudades del hielo al DOBLE (RH.RADIO_HIELO, CN.ciudad(..., radio) con más torres/torreones/tabernas; guarnición doble). ASALTO a ciudades enemigas (juego/asaltoCiudad.ts + Entorno.estructuras en combate.ts): murallas/puertas/torres cierran el paso a tus tropas y al Rey, todo se derriba (tropas ociosas atacan la pieza más cercana; asedio² de daño; el Rey a espadazos), torres/torreones/castillo disparan, derribar castillo/torreón/emblema hunde la guarnición; se reconstruye a los 90 s sin nadie tuyo cerca. Botín de ciudad solo UNA vez (estado.botinDado). Depurar: era.asaltos()
- v0.99.195: MENÚ DE CONSTRUIR nuevo (data-v=3 en main.ts pintarMenu; estilos al final de estilo.css): pestañas de apartados siempre visibles con contador, píldoras de subapartados (+«Todo» agrupado), pestaña «Recientes» (localStorage era.recientes), filtro «solo lo que puedo pagar», tarjetas con foto de la era actual; FICHA flotante (#mc-ficha, juego/fichaEdificio.ts) al pasar el ratón o mantener pulsado en móvil: 4 vistas, coste tienes/falta, tamaño, producción, vivienda, obra, requisitos, mejora de era actual y siguiente, botón Construir en móvil
- v0.99.196: COLORES DEL MENÚ de construir por variables CSS (--m-*) en #menu-construir y #mc-ficha; temas en body[data-tema-menu]: pizarra (por defecto, azul pizarra), noche, bosque, pergamino, laton (el viejo). Botón 🎨 (#mc-tema) los rota y guarda en localStorage era.temaMenu.
- v0.99.197: tema «Papel» (por defecto) del menú de construir: hoja rayada de cuaderno con hojas debajo, tarjetas como fichas con celo, ficha con clip; pestañas = índices de carpeta de colores (todas las paletas). PLEGADO (botón ▾ [data-plegar] o pulsar la pestaña abierta; localStorage era.menuPlegado, clase .plegado): solo asoman los índices abajo; pulsar uno lo despliega.
- v0.99.198: el menú de construir tiene UN solo tema, papel viejo (amarillento, manchas, bordes tostados): sin rayas, clips ni celo; quitados el botón 🎨 y los temas pizarra/noche/bosque/pergamino/latón. Índices de carpeta en tintas apagadas.
- v0.99.199: PAPEL VIEJO EN TODA LA INTERFAZ: bloque al final de estilo.css redefine variables de :root (--panel, --tinta, --latón…; nuevas --papel y --tostado) y tapa paneles, botones, kbd, toasts; colores fijos de madera y de letra clara del CSS anterior pasados a papel/tinta con un script (solo antes del bloque v0.99.195); en main.ts los style= inline con colores claros pasan a var(--mal)/var(--bien)/var(--agua). Subapartados del menú de construir DESPLEGABLES (h4[data-grupo], clase .cerrado, localStorage era.gruposPlegados).
- v0.99.200: BARRA DE MANDO abajo (#dock, main.ts montarDock/abrirDock/actualizarDock, GRUPOS_DOCK): Construir directo + pestañas Ciudad (mi ciudad, ciudadanos, caminos, capas, encargos + lista de COLONIAS que lleva la cámara y abre su panel), Ejército (órdenes, táctico, mando, ir al Rey, Mi Rey, mochila, árboles), Mundo (imperios, reinos, libro, panteón, harén) y Más (cámara, pantalla, ayuda, opciones). Se MUEVEN los botones de siempre (mismos ids, atajos y lógica de hidden/nuevo). #acciones oculto; arriba a la derecha solo queda el indicador de red. Menú de construir apoyado encima (bottom 62px).
- v0.99.201: pestaña 👑 PALACIO en la barra de mando: Mi Rey, Salón del trono (#b-salon: entra si el Rey está junto al castillo), harén, panteón y Árbol genealógico (#b-genealogia → abrirGenealogia, hoja #dlg-genealogia con panelFamilias desplegado). Mundo queda con imperios, reinos y libro.
- v0.99.202: SIN EMOTICONOS en barra de mando y menú de construir: iconos pixel art propios en src/render/iconosUI.ts (mapas 12×12 + test; iconoUI(nombre) → dataURL). Apartados del menú con la foto de su primer edificio (icoApartado), candado pixel en tarjetas, ficha sin iconos. MODO REY (#b-vista, tecla V) es pestaña fija de la barra junto a Construir («Modo Rey» / «Vista aérea»). Pestañas con icono grande, nombre y línea de qué hay dentro (que en GRUPOS_DOCK); «Más» pasa a «Opciones».
- v0.99.203: AVISOS de arriba (avisar en main.ts): duran 2,5–6 s y se van; con el cursor encima de cualquiera se paran todos (avisosParados; caben hasta 6) y al quitarlo vuelven a contar desde cero. #aviso .toast con pointer-events.
- v0.99.204: PANEL DE RECURSOS: a la vista comida, madera, piedra, oro, habitantes y casas; el resto en «Más» (#rec-mas/#rec-extra, localStorage era.recMas). Iconos de recursos redibujados a 16×16 (ICONOS en render/edificios.ts) + iconoPanel (gente, casa, paciencia); se ven a 32 px. CARTEL DE AYUDA propio (#tip) para todo lo que tenga title (sale al momento, en papel). Sin emoticonos en el panel (ánimo en palabras). AJUSTES arriba a la derecha (botón grande «engranajes» 16×16, con ayuda y pantalla completa al lado); quitada la pestaña Opciones de la barra. MODO REY el último de la barra.
- v0.99.205: «Más» del panel de recursos pasa a INVENTARIO DE RECURSOS (#rec-mas → abrirInventarioRec, hoja #dlg-inv-rec): todos los materiales con icono, cantidad/capacidad, ritmo y para qué sirven; casilla «A la vista» elige cuáles salen a la izquierda (recVisibles, localStorage era.recVisibles; por defecto comida, madera, piedra y oro). Los que aún no conoces salen apagados.
- v0.99.206: INVENTARIO completo con pestañas: Materiales (10), Minerales (100, por niveles; sin descubrir salen con «?»; uso: qué da al picarlo, qué pico lo pide, ofrendas), Ingredientes y Preparados (mochila); «A la vista» vale para todo (claves m:id / i:id → #rec-fijados en el panel). Iconos pixel hoja/frasco/plato/pergamino. Arriba a la derecha solo Ayuda y Ajustes, medallones hechos con geometría (iconoAyuda/iconoEngranajes en iconosUI.ts); Pantalla completa va dentro de Ajustes (antes «Opciones»); sin emoticonos en Ajustes.
- v0.99.207: LETRERO DE MADERA del reino (#hud-sup: vetas, clavos de latón, escudo dorado; nombre y datos ya no se cortan, saltan de línea). HORDA arriba a la derecha encima de Ayuda/Ajustes (solo escritorio: se mueve a #lado-der). MINIMAPA DEL REY (dibujarMinimapaRey en main.ts): solo en modo Rey; 360 casillas alrededor del Rey, biomas con colores de atlas (COLOR_TIPO mezclado con papel), líneas de nivel (nivelEn), niebla de papel, chinchetas con nombre (tu ciudad, colonias, otros reyes, ciudades enemigas, capitales, mazmorras, objetivo) y flecha en el borde hacia tu ciudad si queda fuera.
- v0.99.208: RECUADRO DE LA HORDA rehecho (pintarHorda): retrato pixel del saurio con los colores del clan (iconoClan en iconosUI.ts), «Próxima horda» con cuenta atrás grande, barra que se llena hasta el ataque (hordaIni), etiqueta de defensa por colores (d0–d3), clan y su habilidad; al pulsarlo se despliega (hordaAbierta): contra qué son débiles, estado de tu muralla, bestiario y botón «Preparar defensas» (abre Construir en Defensa). Sin emoticonos. Columna derecha a 272 px en escritorio.
- v0.99.209: horda compacta (una fila: clan, tiempo, defensa, flecha + barra fina; detalles en el desplegable). Conexión = botón-símbolo (globo + punto de estado) junto a Ajustes.
- v0.99.210: Inventario de recursos: ingredientes con el sprite que ya existe de su planta o animal (flores, setas, bayas, oveja→lana…); si no hay, icono del tipo.
- v0.99.211: VISTA RPG: sin menús de construcción ni panel izquierdo; HUD del Rey pixel art (retrato, vida con eco del daño, xp, cinturón 1-9); resistencia en anillo junto al Rey; esquiva (toque de Mayús, invulnerable), bloqueo (mantener Q; guardia rota sin resistencia); biomas a velocidad parecida salvo agua/ciénaga/brea; 4 fotogramas al correr con rebote; nado; cámara cercana.
- v0.99.212: EQUIPO DEL REY estilo souls (Tab o clic en el retrato): huecos arma larga, arma corta (+50 % ataque, golpes 10 % más rápidos), cuchillo (+34 % ataque, más botín al cazar), escudo, armadura y amuleto. 30 ESCUDOS (6 formas × 5 materiales, pixel art con tu color) que se forjan en la Herrería; mejoran la guardia (Q) y dan vida; se ven en el brazo/espalda del Rey.
- v0.99.213: RUEDA DE ÓRDENES (mantener T, como en ARK): Seguidme, A la carga, Id allí, Mantened la posición, A mí, Defended la ciudad, Grito de guerra y Formaciones. HUD del Rey abajo a la izquierda con barra de acciones (icono pixel art + tecla: Espacio atacar, Mayús esquiva, Q guardia, T órdenes, Tab equipo) que muestra recarga, guardia puesta/rota y falta de resistencia.
- v0.99.214: DESTACAMENTOS con OFICIALES: solo las compañías (con oficial) se separan del ejército; las tropas sin oficial solo siguen al Rey o defienden el castillo (también en el modo táctico). Rueda T con selector de compañía (1-9 o rueda del ratón): Proteged esto (enclave), Punto de control (barrera + estandarte), Enviar víveres (convoy con comida que tarda en llegar), Id allí, A la carga, A mí. Lejos de la ciudad o de un puesto avanzado gastan víveres (4 min); sin ellos muere un soldado cada 15 s. Víveres en el mapa y en Mando. La resistencia del Rey ahora es un RAYO que se vacía y se llena.
- v0.99.215: pulido RPG: sin botones +/− en la vista RPG; los botones de abajo (Ejército, Palacio, Mundo, Vista aérea) pasan a la derecha encima del minimapa; HUD de vida y acciones al doble de tamaño; cámara por defecto muy cerca del Rey (zoom 80) y no se puede alejar de 40.
- v0.99.216: víveres por tiempo (1 h sin nada, máx. 6 h) y BAGAJES (juego/bagajes.ts + render/bagajes.ts): porteador y acémila (era 1), carro de bueyes (2), carreta de vapor (3), camión (4), barcaza de éter (5), trineo de perros y oruga polar (época polar); los viejos siempre se pueden fabricar; cada uno en su edificio; en la nieve solo los polares/éter cargan entero. HUD a ×1,5 y botones de la derecha como lomos de libros.
- v0.99.217: bagajes redibujados a 44×28 con contorno automático, luces, sombras, ruedas de radios que giran y bestias con patas animadas. La ERA POLAR cuenta como ERA 6 (bagajes.ERA_POLAR, «Era Polar»); se alcanza con los hallazgos de la Z4. Pregunta abierta en PREGUNTAS: hacerla era 6 completa en la Biblioteca.
- v0.99.218: la barcaza de éter pasa a ser el ZEPELÍN REPOSTADOR (taller de zepelines; baja víveres con manguera y cesta, como un avión cisterna). VÍVERES EN EL MAR (juego/viveresMar.ts): los barcos grandes llevan los víveres en la bodega y aguantan 24 h (sin barco grande, 6 h); se llena al zarpar pagando comida y gratis en puertos avanzados; sin víveres, 1 h y luego mueren; al desembarcar las compañías cargan de la bodega. Textos: «Era Polar» (era 6) = todo lo de la Z4.
- v0.99.219: lomos de libro del modo rey en pixel art (esquinas escalonadas, franjas a saltos, bandas doradas pixeladas, letra Pixelify) con colores pastel por grupo.
- v0.99.220: FRASCOS DEL REY (juego/frascos.ts, estilo souls): R = cantimplora de curación (40 % poco a poco, vas más lento mientras bebes; vacía → mejor poción de la mochila), F = tónico de vigor (resistencia llena y regenera ×1,8 15 s). Cargas según la era (Era Polar = 6 la que más); se rellenan solas en la ciudad o un puesto. Botones con icono pixel, tecla y cargas. En modo rey R ya no abre Reinos (está en el libro Mundo).
- v0.99.221: fuera los frascos: R (Curarse) y F (Aguante) usan lo MEJOR de la mochila (FL.mejorPara/cuantosPara; USO.vigor y efecto 'aliento'). Recetas con lugar: 'campo' = remedios flojos desde la mochila (venda, infusión, tortilla, brocheta); cocina → Taberna, alquimia → Laboratorio alquímico (FL.ED_LUGAR, motivoLugar). Nuevos: venda, infusión, tónico de vigor, cecina. Sprites pixel de pociones y platos (itemsPixel.consumible). Escudo SOLO con arma corta o cuchillo (EQ.motivoNoEscudoArma, escudoUsable). Jugo: polvo al esquivar, chispas y parón al parar, guardia rota fuerte, borde rojo al recibir daño y latido con poca vida (#rpg-dano). Nombres bajo cada acción y nuevo icono de esquivar.
- v0.99.222: CONTROLES del modo rey: clic izq. atacar, clic dcho. (o Q) bloquear (sobre un árbol, hacha; X también), Espacio esquivar, Mayús correr, R curarse, F aguante. Reinos ya no tiene tecla R (en ningún modo: libro Mundo / botón). ESTADOS ALTERADOS en el Rey (juego/estadosAlterados.ts: quemadura, veneno, sangrado con 3 cargas → desgarro, congelación, aturdimiento con inmunidad, descarga): los aplican los enemigos (por su naturaleza o fijo por tipo) con más probabilidad y fuerza según la zona (EA.zonaEn, PROB_ZONA, FUERZA_ZONA); hook Entorno.golpeAlRey en combate.ts; iconos e_* en iconosUI; chips en el HUD; esquivar apaga el fuego; venda corta sangrado; ANTÍDOTO nuevo (Laboratorio) quita veneno. 18 ARMAS DE EFECTO (arsenalRey.PIEZAS_EFECTO, 6 efectos × Z2/Z3/Z4, campo zona; reino.zonaMax). Barra de acciones integrada en la placa del Rey (madera y latón, redomas redondas para curarse/aguante).
- v0.99.223: HUD del modo rey INTEGRADO estilo Diablo (#hud-rpg.dia): una pieza abajo en el centro con la esfera de VIDA (izq.), el RAYO del aguante que se llena (der., var --f en .hr-ag) y en medio rótulo + estados + redomas R/F + cinturón 1-3 + habilidades + barra de experiencia. El aviso (E) sube por encima.
- v0.99.224: casillas del HUD del Rey a lo grande: iconos de habilidad 24×24 con contorno y luces (render/iconosHab.ts: atacar, esquiva, guardia, ordenes, equipo, cura, vigor + iconoRaton izq/der para los clics); Atacar enseña el arma equipada (iconoPieza) y Bloquear el escudo (spriteEscudo); recarga en círculo (--cd conic); marcos de latón biselados, brillo al pasar y al usar; panel central con remaches, vetas y gema roja del reino; garras de latón que unen las esferas.
- v0.99.225: estados visibles en enemigos y bestias (icono + partículas de quemadura/veneno/sangrado/frío/aturdido, ardeTipo), icono pequeño del efecto que puede hacerte cada enemigo, maná para las varas de éter (RPG.MANA, barra en el HUD) y elixir de éter (alquimia).
- v0.99.226: aguante a la mitad + SEGUNDA ESFERA al lado (src/juego/ritmoArma.ts): maná con vara, balas/flechas con arma de disparo (cargador que se recarga solo), vida del escudo (se rompe 6 s), o RUEDA DE RITMO cuerpo a cuerpo sin escudo (arma larga = 2 trozos): golpear en la marca = crítico, si no golpe pesado; 20 patrones con su dibujo en el centro, cambian tras cada golpe.
- v0.99.227: HUD RPG: esfera de aguante arriba y la segunda (magia/balas/escudo/ritmo) en diagonal, abajo a la derecha.
- v0.99.228: HUD RPG: aguante y segunda esfera integrados en un solo engaste de latón (espejo de la esfera de vida), en diagonal con gema central.
- v0.99.229: dibujos de pociones, comidas y remedios a 32×32 con contorno (venda con cruz, cecina atada, taza humeante, cuenco con cuchara, frascos redondos/altos con burbujas); cinturón a 32 px.
- v0.99.230: HUD RPG variante C (elegida): el aguante es una media luna dorada que abraza la esfera de vida (parpadea si no llega para esquivar); a la derecha, la segunda esfera grande (magia/balas/escudo/rueda de ritmo, lienzo 128 px).
- v0.99.231: HUD RPG: fuera el rombo rojo; en su sitio, placa del Rey sobre el borde de la barra (medallón grande con retrato, cartela con nombre y nivel, remache).
- v0.99.232: placa del Rey: corona sobre el medallón, insignia azul de nivel, cinta roja con cola de golondrina, título y barra de experiencia en la cartela.
- v0.99.233: árbol genealógico gráfico (FAM.arbolesPorFamilia): familias en pestañas (Casa Real primero), árbol entero de padres a nietos con líneas, parejas unidas por anillo, retrato pixel de cada uno (pelo/piel/ropa por familia, corona, canas, gris si murió), famosos con estrella, leyenda, cabecera de la dinastía y crónica.
- v0.99.234: al empezar partida nueva, «Funda tu imperio»: nombre del imperio, capital (rellena la fundación), primer rey/reina y dinastía, con sugerencias al azar (Linaje.imperio/capital/bautizado; ?sinbautizo lo salta). Árbol genealógico como pergamino: medallones con marco por sexo/realeza/luto, coronas, cintas con nombre, números de generación, árbol dibujado de fondo.
- v0.99.235: creador de personaje tras «Funda tu imperio»: piel, ojos (6), marca en la cara (cicatriz, pintura, pecas, escamas), color de pelo, peinado (5), barba (5), ropa y ALTURA (RPG.ALTURAS, 5 niveles equilibrados: alto = +vida +fuerza −velocidad −esquiva; bajo al revés; test √(vida·fuerza)·vel≈1). Rasgos en el sprite del Rey (rasgosFilas en sprites.ts, 3 vistas) y el retrato del HUD; la altura cambia el tamaño dibujado.
- v0.99.236: creador de personaje: retrato grande 40×40 (src/render/retratoRey.ts) que enseña cada cambio, cualquier color con selector libre («Otro…»), complementos (parche, gafas de latón, pendiente, cuernos, diadema de éter), ficha del imperio, sin recortes.
- v0.99.237: el Rey con el doble de píxeles (32×32, src/render/reyHD.ts): 4 direcciones × 4 fotogramas, tocado por rango (gorro, yelmo, boina, coronas…), capa, cinturón con hebilla, brazos y piernas animados, y todos los rasgos del creador (peinado, barba, ojos, marcas, complementos). Se dibuja en el mismo hueco (también en el castillo interior).
- v0.99.238: si el Rey muere SIN ESPOSA, fin de la partida («Fin de la dinastía», gameOver tipo 'dinastia'; no en el tutorial). Con esposa, renaces como su hijo (siguiente generación, 80 % de experiencia, aviso con la madre). Aviso a los 25 s de jugar si no está casado y «sin heredero» parpadeando en la placa del HUD.
- v0.99.239: el Rey del jugador en el árbol genealógico (FAM.sincronizarRey/reyMuere, Persona.esRey/fueRey): sale con su Reina en la familia de su dinastía; al morir queda como «REINÓ» y su hijo con la Reina aparece como nuevo «REY». El Rey no muere de viejo ni se casa solo.
- v0.99.240: bonos de altura suaves (máx. ±4 % vida/fuerza/velocidad/esquiva), siguen equilibrados.
- v0.99.241: «Funda tu imperio»: campos de nombre como placas de pergamino con marco de latón, letra con serifa grande en tinta oscura, etiquetas con línea y botón de azar dorado (antes crema + blanco).
- v0.99.242: «Funda tu imperio» más mimado: título en cinta roja, icono pixel en cada campo (bandera, aldea, trono, linaje), marco de latón y proclama de los heraldos que se escribe en vivo con los nombres.
- v0.99.243: «Tus padres» entre «Funda tu imperio» y el creador de personaje (juego/padres.ts + test): 15 padres y 15 madres con retrato grande del generador de las princesas (render/retratos.ts; sin sprite en el mapa), al menos uno noble, bonos que suman en habilidades.ts (ataque, vida, velocidad, impuestos, obras, felicidad, venta, investigación, capturas, recursos, bestias, tropas) y contexto narrativo al azar según la pareja (reino.padres). Partidas de antes: se eligen una vez al entrar. Estilo pergamino y latón del bautizo.
- v0.99.244: padres equilibrados (pedido del usuario): todos valen 2 «dosis» iguales (padres.DOSIS; especialista = doble de lo suyo), nobles o no, con test; aspecto propio y no de princesa: caras con rasgos fijos por padre, gente madura (arrugas), sin vestidos de gala, en cuadros al óleo con marco ovalado dorado y tono sepia.
- v0.99.245: padres VIEJOS (canas mezcladas con gris/blanco, arrugas, ojeras; retratos.ts Ficha.viejo: frente surcada, patas de gallo, bolsas, surcos y mejillas hundidas) y bonos como PEQUEÑA AYUDA (usuario): dosis bajas (2 ataque, 20 vida, 2-3 %, 1 felicidad; máx. 6 % por padre) y los porcentajes suman sobre la base en habilidades.ts, no multiplican (test).
- v0.99.246: IA CON CABEZA (juego/ia.ts + test; en vez de red neuronal). Decisiones por puntuación: cada unidad puntúa objetivos (tu ejército protege al Rey, remata heridos, va a por chamanes; rastreadores/jinetes enemigos rodean y caen sobre tus tiradores, berserkers a por máquinas, tiradores a por jinetes); formación por clase (cuerpo a cuerpo delante hacia el peligro, tiradores detrás); heridos ≤25 % se retiran tras el Rey y se curan; tiradores se apartan del cuerpo a cuerpo; no persiguen si el objetivo se mete entre muchos. ENEMIGOS QUE APRENDEN (Combate.ia, memoria que se olvida): tiradores→escuderos y rastreadores, jinetes→tiradores, máquinas→berserkers (planHorda con pesos), Rey en primera fila→van a por él, atacan por el lado con menos torres y recuerdan dónde perdieron; los espías lo cuentan al llegar la horda.
- v0.99.247: IA, segunda capa (ia.ts + test): fuego concentrado (los tiradores de ambos bandos prefieren al que ya atacan otros, Unidad.apunta); la horda marcha en bloque (el que se adelanta espera) y rastreadores/jinetes flanquean por un lado (puntoFlanco); tiradores enemigos se apartan del cuerpo a cuerpo y el chamán se queda detrás; desbandada sin caudillo con menos del 40 % (los heridos huyen, aviso); bestias malheridas huyen 6 s (no las legendarias ni jefes) y la manada atacada ve más lejos para defender a los suyos.
- v0.99.248: IA, tercera capa: los vecinos dejan lo que hacen y corren a esconderse en casa si hay enemigos cerca (habitantes.actualizar con peligro); las hordas aprenden que confías en las torres y traen escuderos y colosos (Memoria.torres, observarTorres, aviso de espías).
  (grupos vía faunaPolar.ts), dibujos en render/vidaPolar.ts, render/bestiarioPolar.ts y render/humanoidesPolar.ts (pincel de humanoides).
- v0.99.180-189: salón del trono decorable · bosques que rebrotan o se pierden · escenas en el móvil · clima por bioma ·
  volcanes · migraciones · trabajo infantil · bandas y mafias · plaza mayor que crece · puentes habitados.
- (18-12) El artifact del mapa mental (slug a1cadff5-…) ya NO existe en esta cuenta: la copia buena es `apuntes/MAPA_MENTAL.html`.
