# Plan: complejos militares, talleres de vehículos y «cada mecánica pide su edificio» (pedido del usuario, 17-12-2026)

## Regla fija del usuario
Cuando el jugador desbloquea una mecánica nueva, además de investigarla (puntos de investigación) tiene que CONSTRUIR un
edificio (o un módulo de un edificio) donde comprar esa mejora. Revisar siempre, también hacia atrás.

## 1. Talleres de vehículos: uno por familia, con mejoras cuando ofrecen un vehículo nuevo
Hoy (v0.99.163) los vehículos están mezclados:
- cuartel: ariete (e2), triceratops_carga (bestia), asaltador, rompedor, cuerpo_asedio (e3), automata (e3), tanque (e4),
  zapador/saboteador (gente con explosivos: se quedan en el cuartel).
- taller (Taller mecánico, e3): catapulta, globo_bombas, artilleria, mecha, obus, lanzallamas_vapor, zepelin_cazador, zepelin_bombardero.
- garaje (e5): coche_blindado, tanque_ligero, tanque_pesado + los de nieve de la Z4.
- hangar (e5): ornitoptero, fortaleza, dirigible, dragon, acorazado_celeste, rompevientos, ciudadela_boreal.
- aeropuerto (polar): cruceros boreales. Astillero: barcos. Estación: locomotoras. Cochera: carros de transporte.
Objetivo:
- **Taller de asedio** (el «taller» actual): ariete, catapulta, artillería, obús, cuerpo de asedio, asaltador, rompedor.
- **Fábrica de autómatas** (nuevo, e3): autómata, mecha, lanzallamas de vapor.
- **Fábrica de tanques** (el garaje, que pasa a la era 4): tanque de vapor (sale del cuartel), coche blindado, tanques ligero y pesado, nieve Z4.
- **Astillero de zepelines** (nuevo, e3, torre de amarre + nave alargada): globo de bombas, zepelín cazador y bombardero.
- **Hangar de dirigibles** (e5), **Aeropuerto boreal** (polar), **Astillero** (barcos), **Estación** (locomotoras), **Cochera** (carros
  de caballos/bestias → carros de vapor → camiones): ya existen.
- Cada taller tiene MÓDULOS (mejoras compradas en su panel) que abren cada vehículo nuevo: p. ej. el Taller de asedio empieza con
  el ariete y hay que comprarle «Brazo de catapulta», «Fundición de cañones» (artillería, obús)…

## 2. Cuartel modular
El cuartel solo entrena la tropa base (lanceros, rodeleros, exploradores). Cada clase nueva pide un MÓDULO pegado al cuartel
que hace crecer el complejo (se dibuja como un ala más): Galería de arqueros (honderos, arqueros, ballesteros, guardabosques),
Sala de armas (espadachín, alabardero, duelista, guardia real), Cuadras de guerra (jinetes y monturas), Polvorín de
mosqueteros (arcabucero, mosquetero, granadero, fusilero), Escuela de ingenieros (ingeniero, zapador, saboteador),
Foso de bestias (triceratops, anquilosaurio, alosaurio, lomo de pólvora), Nido de jinetes del cielo (wyvern, orden del cielo, búho).
Partidas viejas: se regalan los módulos de las tropas que el jugador ya tenga (para no quitarle nada).
Lógica pura en `src/juego/modulos.ts` con test que recorre TODAS las tropas entrenables (cada una con su edificio y módulo).

## 3. Revisión hacia atrás (mecánica → edificio donde se compra)
✔ tecnologías → Biblioteca · ✔ bestias → Criadero/Establo/Corral/Nido · ✔ panteón y rituales → Templo · ✔ Forja del Ascenso
✔ tren → Estación · ✔ tren polar → estación en la colonia · ✔ barcos → Astillero · ✔ vuelo polar (cruceros) → Aeropuerto
✔ armaduras → Arsenal · ✔ anexos/patios → su edificio · ✔ espías → sala del consejo del castillo
✔ clases de tropa del cuartel → módulos (v0.99.164) · ✔ vehículos → talleres por familia con módulos (v0.99.165)
? recetario del reino, estabilizadores polares (hoy en la Forja: vale), expediciones (cuartel: vale) — revisar al tocar.

## 4. ✓ Interior del castillo decorable (HECHO en v0.99.180: src/juego/decoracion.ts)
Escena del interior de TU castillo (motor de escenas, como la sala del consejo) que el jugador decora a su gusto: muebles y
adornos que se ganan con logros (macetas con las plantas rarísimas encontradas, trofeos de bestias y villanos, armaduras,
cuadros de las reinas…), y un sitio físico para el harén. NO debe chocar con el modo historia: las audiencias y la sala
del consejo siguen siendo sus propias escenas; la decoración se ve de fondo pero los puntos de las historias tienen
prioridad y las casillas que usan no se pueden ocupar con muebles.

## Orden
v0.99.163 reubicar edificios (hecho) · v0.99.164 módulos del cuartel (hecho) · v0.99.165 talleres de vehículos y sus módulos (hecho)
· luego panteones y princesas del norte · el interior del castillo cuando acabe la Z4.
