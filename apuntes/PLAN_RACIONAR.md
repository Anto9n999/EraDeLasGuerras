# Plan: racionar el contenido (19-12-2026, propuesta para el usuario)

## Problemas del Árbol del Saber actual (v0.99.283)
1. **Está inflado de piezas del Rey:** 1.981 de los 2.607 puntos son armas y armaduras sueltas del Rey (una por material y nivel).
   Casi todos son «lo mismo un poco mejor», tapan lo importante (edificios, tropas, tecnologías: unos 600) y desequilibran el dibujo.
2. **No hay ritmo:** si juntas fama, puedes comprar media rama de golpe. Nada frena por tiempo, y nada dice qué toca ahora.
3. **No dice qué hacer después:** con miles de puntos, el jugador no sabe cuál le conviene.
4. **Las mecánicas no van al ritmo:** noches con monstruos, incendios, policía, espías, plagas, hordas... se activan por su cuenta,
   no por lo avanzado que vas (ya estaba anotado en el «PLAN DE RETOQUES FINALES» del LEEME).

## Sistema propuesto: dos capas
### Capa 1. El ritmo del reino (lo que el mundo te va trayendo)
- Una **tabla única de hitos** (`src/juego/ritmo.ts`, con test). Cada hito pide un **tiempo activo de juego** (no el reloj real),
  más un nivel de ciudad o era mínimos.
- Cada hito hace dos cosas:
  - **abre un anillo del árbol**: los puntos de fuera se ven, pero pone «se abre a las 3 h de juego» o «en la Era 2»;
  - **activa una mecánica**: monstruos nocturnos, incendios, policía, espías, plagas, hordas más grandes...
- **Aviso antes de cada novedad** («dentro de 10 minutos llegarán las primeras noches de monstruos»), para que dé tiempo a prepararse.
- **Curva de novedades:**

  | Momento de la partida | Una novedad cada… |
  |---|---|
  | Primera hora | 6–8 minutos |
  | De 1 h a 5 h | 15–20 minutos |
  | Después | 45–60 minutos |

  Total: unas 100 horas de juego.
- Las hordas crecen con el tiempo activo, como ya estaba pedido.

### Capa 2. El saber (lo que tú eliges)
- **Puntos con sentido:** las piezas del Rey se agrupan **por tipo de arma y material** (p. ej. «Espadas de acero»):
  un punto da todos los niveles de ese material.
  - Unos 1.300 puntos en total (siguen siendo más de mil), cada uno con algo que se nota.
- **Estudiar lleva tiempo:**
  - aprender cuesta fama y además **un rato de estudio** (de 1 minuto al principio a 30–60 minutos al final), de uno en uno;
  - la Biblioteca y otros edificios de sabios dan una segunda y una tercera cola de estudio.
  Así no se puede comprar todo de golpe, y siempre hay algo en marcha.
- **Siguiente paso:** el árbol marca 3 puntos recomendados (lo más barato y útil de lo que tienes cerca), y el botón «Saber»
  avisa cuando un estudio termina.
- **La fama sigue como ahora** (Albion: haces cosas de una rama y ganas fama de esa rama).

## Orden para hacerlo
1. Agrupar las piezas del Rey en el árbol (con migración de partidas: si tenías una pieza, sabes su grupo).
2. Cola de estudio con tiempo.
3. Tabla de hitos con los anillos del árbol cerrados por tiempo activo.
4. Mecánicas colgadas de la tabla de hitos, con aviso previo.
5. Recomendados y avisos.

## Lo que eligió el usuario (19-12-2026) y se hizo en v0.99.284
Organización como estaba, anillos por era, edificios por hitos de población y puntos al subir de nivel (como Cities: Skylines), sin tiempo de estudio. La tabla de mecánicas por tiempo activo sigue pendiente para los retoques finales.
