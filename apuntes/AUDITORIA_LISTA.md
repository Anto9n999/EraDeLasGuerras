# Auditoría de la lista grande del usuario (21-12-2026)

El usuario pidió: «asegúrate de que tenga todo lo siguiente y, si no, añádelo».
- **SÍ**: ya está en el juego.
- **MEDIAS**: hay algo, pero se queda corto.
- **FALTA**: no existe todavía.

## Historia y rol
| Punto | Estado | Dónde |
|---|---|---|
| Historia que enganche, giros, misterios | SÍ | `historias.ts` (5 historias largas con capítulos y giros), `historiasRpg/Mixtas/Enemistad`, Mapa del Primer Rey (`lugares.ts`) |
| Personajes con personalidad y secretos | SÍ | consejeros (`consejeros.ts`, cada uno miente a su manera), protagonistas de las historias, nobles traidores (`traiciones.ts`) |
| Decisiones morales difíciles | SÍ | mano dura (`coaccion.ts`), juicios (`justicia.ts`), audiencias (`facciones.ts`), rumbo de cada era (`rumbos.ts`) |
| Historias secundarias y elegir cómo resolver misiones | SÍ | historias con decisiones, pueblos neutrales (ayudar, proteger o anexionar), encargos de comarca |
| Cambiar el rumbo y varios finales | SÍ | finales por historia (`escenasEpilogo.ts`: boda, legado, trágico), coronación y asedio final (`finale.ts`) |
| Que los NPC recuerden tus acciones | HECHO | fama por comarca (`renombre.ts`), lealtad de los nobles. **Falta** una memoria moral común que comenten todos · hecho en v0.99.364/369 |
| Jugar como bueno, malo o ambiguo | HECHO | miedo y amor (`justicia.ts`). **Falta** la CONCIENCIA DEL REY: un eje visible con título, reacciones y finales distintos · hecho en v0.99.364 |
| Subir de nivel, habilidades, equipo, builds | SÍ | nivel del Rey, Árbol del Saber, más de 2.000 piezas de equipo, fusiones |
| Especializarse en una clase / clases ocultas | HECHO | **CLASES DEL REY** con su edificio, 2 o 3 golpes especiales cada una y clases ocultas por condiciones · hecho en v0.99.365 |
| Mejoras con impacto real | SÍ | todo lo que se compra cambia números de verdad |

## Exploración
| Punto | Estado | Dónde |
|---|---|---|
| Lugares secretos, mazmorras ocultas, tesoros difíciles | SÍ | lugares en la niebla, atalayas, mazmorras selladas, errantes, botellas y cartógrafo |
| Eventos inesperados y bajo condiciones | SÍ | eventos del mapa, luna roja, rarezas de noche o tormenta, cometa y eclipse |
| Zonas con historia propia, premios por investigar | SÍ | 5 zonas, Libro y sellos, colecciones por zona |

## Combate
| Punto | Estado | Dónde |
|---|---|---|
| Enemigos variados, jefes memorables y opcionales | SÍ | más de 500 tipos de unidad, 27 jefes de bioma, jefes de mar, Primer Rey, guardianes |
| Armas legendarias | SÍ | míticas de los jefes |
| Habilidades espectaculares, estilos de combate | HECHO | ataques de jefe y golpes de arma. **Falta** que el Rey tenga habilidades activas propias de su clase · hecho en v0.99.365 |

## Compañeros
| Punto | Estado | Dónde |
|---|---|---|
| Compañeros que evolucionan | SÍ | crías de la Casa de fieras, protagonista acompañante, héroes |
| Reclutar personajes | SÍ | héroes, veteranos con nombre, virreyes |
| Rivalidades y amistades | HECHO | facciones rivales entre sí. **Falta** un REY RIVAL con nombre que crece contigo y te recuerda · hecho en v0.99.369 |
| Que reaccionen a tus decisiones | HECHO | ligado a la Conciencia del Rey · hecho en v0.99.364 |

## Ciudad (simulación)
| Punto | Estado | Dónde |
|---|---|---|
| Tráfico, habitantes, vida diaria | SÍ | `habitantes`, `recados`, `vida`, `lineas`, `caminos` |
| Modificar terreno con límites, carreteras, puentes, parques | SÍ | rampas, despejar, puentes habitados, calles, parques |
| Impuestos | SÍ | |
| Presupuestos por servicio | HECHO | **PRESUPUESTO**: cuánto se gasta en bomberos, guardia, salud, escuelas y obras, y su efecto real · hecho en v0.99.367 |
| Producción, cadenas, importar y exportar | SÍ | `industria.ts`, `mercantes.ts`, `comercio.ts` |
| Oferta y demanda | HECHO | precios del mercado según la hora. **Falta** que vender mucho de una cosa baje su precio · hecho en v0.99.367 |
| Gestión de empleados | SÍ | trabajadores por edificio, turnos, educación |
| Familias, desplazamientos, necesidades | SÍ | `familias`, `confort`, `recados` |
| Ricos, clase media y trabajadores | HECHO | categorías de casa y lujos de la nobleza. **Falta** ver las 3 clases con su ánimo propio · hecho en v0.99.368 |
| Delincuencia, paro, contaminación, reacciones al Rey | SÍ | `emergencias`, `pueblo`, `sociedad` |
| Crisis, incendios, inundaciones, epidemias, escasez, huelgas, descontento, cambios políticos | SÍ | `crisis`, `calamidades`, `emergencias`, `esperanza`, `facciones`, `traiciones` |
| Tipos de ciudad (industrial, turística, comercial, agrícola, tecnológica, universitaria, financiera, portuaria) | HECHO | **ESPECIALIZACIÓN DE CIUDAD** con su edificio: se gana según lo que hay construido y da su bono · hecho en v0.99.366 |

## Defensa
| Punto | Estado | Dónde |
|---|---|---|
| Murallas, puertas, torres, fosos, vigilancia, distritos, varias líneas | SÍ | `muros`, torres, fosos, trampas, cuerpo de guardia, distritos |
| Enemigos rápidos, resistentes, voladores, numerosos y especiales | SÍ | clanes de horda con habilidad, voladores, escaladores, infiltrados |
| Tormenta que daña, enfermedad, malas cosechas, comerciante especial, oleada difícil | SÍ | tiempo malo, crisis, ofertas, luna roja |

## Plan (por orden)
1. ✓ v0.99.364: Conciencia del Rey (bueno, malo o ambiguo): eje con título; los consejeros, los compañeros y el pueblo lo comentan; cambia finales y abre clases ocultas.
2. ✓ v0.99.365: Clases del Rey, en el edificio «Sala de armas»: 4 clases y 3 ocultas, con golpes especiales.
3. ✓ v0.99.366: Especialización de ciudad (8 tipos), en el edificio «Cámara de comercio y oficios».
4. ✓ v0.99.367: Presupuesto por servicio, más oferta y demanda en el mercado.
5. ✓ v0.99.368: Las 3 clases sociales con su ánimo.
6. ✓ v0.99.369: El Rey Rival: un señor de la guerra con nombre que te recuerda.
