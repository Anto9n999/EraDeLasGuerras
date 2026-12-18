# Era de las Guerras — instrucciones para Claude (PC o nube/móvil)

Juego de navegador 2D (Vite + TypeScript + canvas, sin React): city builder online con ejército,
fantasía (reptiles/dragones) + steampunk. Publicado en https://anto9n999.github.io/EraDeLasGuerras/

## Antes de nada
1. Lee `apuntes/LEEME_PRIMERO.md` entero, sobre todo la sección **«PENDIENTE»**.
2. Lee `apuntes/PREGUNTAS.md`: preguntas pendientes para el usuario. Házselas al principio de tu respuesta
   si las hay, pero NO te pares: sigue trabajando con la opción más razonable y anótalo.
3. Plan de fases: `apuntes/FASES.md` (copia del «bloc de notas» del escritorio del PC).
4. Mapa mental de ideas: `apuntes/MAPA_MENTAL.html` (copia del escritorio del PC). Lo que tiene ✓ ya está hecho;
   lo que no, son ideas pendientes. Al terminar algo, márcalo con ✓ ahí mismo y en la hoja de ruta del final.
5. En la nube NO existen los archivos del escritorio del PC: actualiza siempre las copias de `apuntes/`
   (FASES.md y MAPA_MENTAL.html). Al volver al PC se copiarán al escritorio.
6. El mapa mental también está en la nube como página de Claude (artifact, slug `a1cadff5-7225-4576-aa83-bdf5b32b32f4`,
   https://claude.ai/artifact/LymmY7LqmwvwpPkkBzu56K). **Regla del usuario (15-12-2026):** la copia
   `apuntes/MAPA_MENTAL.html` sí se actualiza en cada versión, pero el artifact se vuelve a publicar (publish_files con ese slug
   y la versión actual) SOLO cuando estés a punto de quedarte sin tokens/contexto, no en cada versión.

## Ahorrar tokens
- **Norma del usuario (18-12-2026): PROHIBIDO usar emoticonos** (juego y chat).
- **Norma del usuario (18-12-2026):** en el chat, MEGARRESUMEN (no la explicación entera). No inventar trabajo: seguir con lo anotado que no necesite al usuario, con calidad pero optimizado.
- **Norma del usuario (18-12-2026): hay pocos tokens, aprovecharlos al máximo.** Respuestas cortas, sin releer archivos ni repetir
  comprobaciones, capturas solo si hacen falta, salidas de comandos recortadas (grep/tail/head), y trabajo útil en cada paso.
- LEEME_PRIMERO.md es corto y basta para empezar; no leas FASES.md ni MAPA_MENTAL.html enteros
  (en el mapa mental busca con grep las líneas sin ✓; para marcar, edita la línea exacta).
- `src/main.ts` es enorme (~13.500 líneas): busca con grep y lee solo el trozo que necesites.
- Tests y build: mira solo el resumen final (`npm test 2>&1 | tail -5`).

## Cómo trabajar
- Idioma: español, siempre. El usuario no programa: explica en palabras sencillas.
- Modo autónomo: haz las fases en orden sin pedir permiso; deja las dudas en `apuntes/PREGUNTAS.md`.
- Comprobar: `npm ci` (una vez), `npm test`, `npm run build` (incluye `tsc`). Los scripts `scripts/*.mjs`
  de pruebas visuales usan Microsoft Edge de Windows: en la nube no funcionan, sáltalos.
- **Publicar = hacer commit y push a la rama `main`.** GitHub Actions (`.github/workflows/publicar.yml`)
  pasa los tests, compila y sube `dist/` a la rama `gh-pages` (la web). Si estás en otra rama, fusiona a `main`.
  En el PC también vale `npm run publicar` (sube dist directamente).
  Si `.github/workflows/publicar.yml` NO existe todavía, la web no se actualiza sola: díselo al usuario (lo crea desde
  github.com pegando `apuntes/publicar.yml.txt`). Mientras tanto, prueba a publicar con `npm run publicar` y si no te deja, avisa.
- Base de datos (Supabase, proyecto `lnhuvgfnlydddorzuvzm`): los cambios de esquema van en `supabase/*.sql` y se
  aplican con `node scripts/sql.mjs supabase/archivo.sql`. Necesita la variable de entorno `SUPABASE_TOKEN`
  (token `sbp_...`). Si no está, deja el .sql escrito, anótalo en «PENDIENTE» y sigue con lo que no dependa de él.
- No pongas nunca secretos en el repositorio (el código de administrador NO está aquí a propósito).
- Al acabar cada versión: sube `version` en package.json, añade una línea en «Últimas versiones» de
  `apuntes/LEEME_PRIMERO.md` y marca la fase en `apuntes/FASES.md` y en `apuntes/MAPA_MENTAL.html`, commit + push a `main`.
- **Edificios y eras (regla del usuario):** todo edificio que siga siendo útil al cambiar de era debe verse distinto en
  cada era Y mejorar de verdad: el cambio de dibujo tiene que corresponder a un cambio jugable. Se apunta en
  `src/juego/mejorasEra.ts` (5 nombres + 5 valores + texto del panel, con test) y se dibuja en `src/render/edificios.ts`
  (`ERA_DIB`, tipado con ese registro: si falta un dibujo, `tsc` falla). Aplicar el efecto donde toque (economia.ts,
  combate.ts, bestias.ts…). Los edificios que solo existen en una era no lo necesitan. Casas: `CASAS_ERA` (solo aspecto).
- **Edificios y rotación (regla del usuario, 16-12-2026):** todo edificio nuevo se dibuja por TODOS sus lados (4 orientaciones: frente, derecha, trasera e izquierda) y se puede rotar en el modo construir y después de construido, como en los city builders. No se da por terminado un edificio sin sus 4 vistas.
- **Formas variadas (regla del usuario, 17-12-2026):** haz edificios de distintos tamaños y formas (bóvedas, torres, cúpulas, naves largas, pistas…) para que destaquen; que no sea todo casitas con tejado a dos aguas.
- **Cada mecánica, su edificio (regla del usuario, 17-12-2026):** cuando se desbloquea una mecánica nueva, además de investigarla hay que CONSTRUIR un edificio (o un módulo) donde comprar esa mejora. Los vehículos van en su propio taller por familia, el cuartel crece con módulos por clase de tropa. Revisa también hacia atrás.
- **Retoques finales (regla del usuario, 16-12-2026):** al final, cuando el contenido esté hecho, edificios y mecánicas se desbloquean despacio según el tiempo activo de juego (monstruos nocturnos, incendios, policía, hordas… tardan en aparecer). Detalle en `apuntes/LEEME_PRIMERO.md` («PLAN DE RETOQUES FINALES»). No adelantarlo antes de acabar el contenido.
- Reglas fijas del usuario: el mapa es procedural (semilla en `src/mundo/mundo.ts`) y está aprobado: ampliarlo,
  nunca rehacerlo. Sin monetización. Pixel art. Audio CC0.
