# Era de las Guerras — instrucciones para Claude (PC o nube/móvil)

Juego de navegador 2D (Vite + TypeScript + canvas, sin React): city builder online con ejército,
fantasía (reptiles/dragones) + steampunk. Publicado en https://anto9n999.github.io/EraDeLasGuerras/

## Al empezar
1. Lee `apuntes/LEEME_PRIMERO.md` (reglas, decisiones, cómo probar, «PENDIENTE»).
2. Lee `apuntes/PREGUNTAS.md`: si hay preguntas para el usuario y ya toca hacerlas, házselas al principio de la respuesta,
   pero no te pares: sigue con la opción más razonable y anótalo.
3. `apuntes/FASES.md`, `apuntes/DETALLE_VERSIONES.md` (historial) y `apuntes/MAPA_MENTAL.html` (ideas; sin ✓ = pendiente):
   NUNCA enteros, solo grep. En la nube no existen los archivos del escritorio del PC: las copias buenas son las de `apuntes/`.

## Cómo hablar con el usuario
- Español, palabras sencillas (no programa). Sin emoticonos, ni en el chat ni en el juego.
- En el chat, megarresumen: qué se ha hecho y qué falta, sin la explicación entera.
- Modo autónomo: sigue con lo anotado que no necesite al usuario; no inventes trabajo. Las dudas, en `PREGUNTAS.md`.

## Gastar pocos tokens
- `src/main.ts` es enorme (~17.000 líneas): grep y leer solo el trozo necesario.
- Salidas recortadas (comandos exactos en «Cómo trabajar» del LEEME), sin releer archivos ni repetir comprobaciones; capturas solo si hacen falta.

## Comprobar y publicar
- `npm ci` (una vez), `npx tsc --noEmit` (rápido), `npm test`, `npm run build`.
- Probar en el navegador (también en la nube): ver «Cómo trabajar» en el LEEME (Vite + Playwright con Chromium).
- **Publicar = commit + push a `main`** (GitHub Actions pasa tests, compila y sube a `gh-pages`). Si estás en otra rama, fusiona a `main`.
- Al acabar cada versión: `python3 scripts/version.py 0.99.NNN "texto" "texto mapa"` (package.json, FASES, LEEME, mapa mental)
  y commit + push a `main`.
- Base de datos (Supabase `lnhuvgfnlydddorzuvzm`): cambios en `supabase/*.sql`, se aplican con `node scripts/sql.mjs archivo.sql`
  (necesita `SUPABASE_TOKEN`; si no está, deja el .sql escrito y anótalo en «PENDIENTE»).
- No pongas nunca secretos en el repositorio (el código de administrador NO está aquí a propósito).

## Reglas del usuario para el contenido
- Mapa procedural (semilla en `src/mundo/mundo.ts`): se puede mejorar el generador. Hasta la v1 no importa lo que les pase a las partidas actuales (regla de oro del usuario, 22-12-2026). Siempre una separación mínima de mar entre zonas. Sin monetización. Pixel art. Audio CC0.
- **Directriz de arte (retratos y escenas), fijada por el usuario el 23-12-2026:** retratos de 128×128, busto entero, tres cuartos, con fondo de su
  reino, contorno oscuro, unos 40 colores y luz desde arriba a la izquierda (ni 64×64, que se queda corto, ni el dibujo liso sin rejilla).
  Se hacen con `scripts/arte/` (leer su `LEEME.md`) y cada imagen se repasa ampliada antes de publicarla: sin píxeles sueltos ni manchas raras, y con los ojos retocados a mano (`ojos.py`: iris de tres tonos, pupila, brillo, blanco limpio).
  Se enseñan a 128 o 256 exactos. Ropa siempre discreta. Detalle en el LEEME, «DIRECTRIZ DE ARTE».
- **Edificios y eras:** un edificio que sigue siendo útil al cambiar de era se ve distinto en cada era Y mejora de verdad:
  `src/juego/mejorasEra.ts` (5 nombres + 5 valores + texto, con test) + dibujo en `ERA_DIB` de `src/render/edificios.ts`
  (`tsc` falla si falta) + efecto aplicado donde toque. Los de una sola era no lo necesitan. Casas: `CASAS_ERA` (solo aspecto).
- **Rotación:** todo edificio nuevo tiene sus 4 vistas y se puede rotar al construir y después.
- **Cruz de sanidad:** nunca cruz roja sobre blanco (emblema protegido por ley); siempre cruz BLANCA sobre fondo ROJO.
- **Formas variadas:** distintos tamaños y formas (bóvedas, torres, cúpulas, naves largas, pistas…), no todo casitas a dos aguas.
- **Cada mecánica, su edificio:** lo que se desbloquea se compra en un edificio o módulo propio (vehículos en su taller por
  familia, cuartel con módulos por clase de tropa).
- **Desbloqueo lento al final:** cuando el contenido esté hecho, edificios y mecánicas se desbloquean despacio según el tiempo
  activo de juego (detalle en el LEEME, «PLAN DE RETOQUES FINALES»). No adelantarlo.
