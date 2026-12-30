# Arte de retratos y escenas
1. `python -m venv v && pip install torch diffusers transformers` y bajar `black-forest-labs/FLUX.2-klein-4B` (Apache 2.0) a `klein/`.
2. `python gen.py lista.json`: dibuja en `crudo/` (unos 25 s por imagen en un procesador de 4 núcleos, sin tarjeta gráfica).
3. `python empaqueta.py`: pasa a pixel art (retratos 128×128, escenas anchas) y deja `public/arte/` y `src/render/arteIndice.json`.
Para repetir una imagen fea: otra entrada con otro id y apuntarla en `elegidos.json` (id original -> id nuevo).
Los textos de cada imagen están en `damas.py`, `resto.py`, `mas.py` y `lista.json`. Formato elegido por el usuario: 128×128, busto entero y fondo.

### Ojos (el usuario pidió «especial atención a los ojos», 23-12-2026)
- El conversor los deja sin pupila ni brillo: SIEMPRE se retocan a mano en `ojos.py` (`OJ`: color y caja del iris de cada ojo; `LIMPIA`: manchas).
- Iris de tres tonos (oscuro bajo el párpado, medio, claro abajo), pupila, brillo blanco arriba a la izquierda y blanco del ojo limpio; los dos ojos iguales.
- `rejilla.py` saca cada ojo ampliado con sus coordenadas. Ningún retrato con cara humana se publica sin este repaso.
- `voto.py` = conversor a píxeles por votación; `motas.cjs` = busca píxeles flotando en los dibujos hechos por código (debe dar solo `confeti`).

### La cadena (pedida por el usuario, 23-12-2026): crear -> revisar y arreglar -> juzgar -> publicar o volver a empezar
- `gen.py pendiente.json` dibuja sin parar; `cadena.py` lleva el estado de cada dibujo (`python cadena.py` enseña las órdenes). Un agente REVISOR retoca ojos y manchas (`ojos`, `limpia`, `pinta`), un JUEZ aprueba, devuelve o manda rehacer, y `empaqueta.py` solo publica lo aprobado.
- Textos cambiados en `cambios/<id>.json` y retoques en `ojos_d/<id>.json`: un archivo por dibujo, para que varios agentes no se pisen.
- `rey.py`: el retrato del Rey por capas con colores clave (pelo, ropa, piel, iris, metal) que el juego tiñe.
- El tamaño de las figuras se eligió mirando la cara: a 142 de alto los ojos no caben; a 200 sí.

### Relevo: seguir en una máquina nueva (23-12-2026)
1. Carpeta de trabajo fuera del repositorio (p. ej. `$SCRATCH/ia`): copiar ahí `scripts/arte/*.py *.sh *.json`, crear el entorno `v/` con torch, diffusers, transformers, scipy y pillow, y bajar el modelo a `klein/`
   con `snapshot_download('black-forest-labs/FLUX.2-klein-4B', local_dir='klein', ignore_patterns=['flux-2-klein-4b.safetensors','*.md','*.png','*.jpg'])`.
2. `python restaura.py`: repone en `crudo/` lo guardado en `crudo_guardado/` (princesas, que son la referencia de sus figuras, consortes, salas).
3. `python gen.py pendiente.json` en segundo plano (unos 40 s por imagen; 16 s los retratos; con pruebas a la vez, el triple). Relee la lista en cada vuelta: se puede reordenar. NO usar `familia.py`/`todo2.json` tal cual: volvería a dibujar las escenas ya publicadas.
4. Repasar: escenas con `uno.py salida.png id id…`, retratos con `hojas.py` (ampliados), ojos con `rejilla.py` + `ojos.py`. Lo malo se mueve a `viejo/`, se cambia su texto en `CAMBIA` (`familia.py`) y en la lista, y se repite.
5. `SIN=corte_,hijo_,fig_,sala_ python empaqueta.py` deja fuera lo que aún no esté repasado; sin `SIN`, todo. Las ya publicadas se conservan solas.
- Fallos típicos del dibujante: ropa y objetos modernos (decir «medieval», nombrar la ropa), gafas que se contagian de un personaje a otro, márgenes negros (los quita `recorte.py`), dos Reyes en vez de Rey y Reina, topos sin rasgos (son topo + reptil + hormiga: antenas y escamas).
- `pruebas/`: guiones del navegador (`ini.cjs` arranca el juego; `por.cjs` portada; `esc.cjs id…` escenas; `menus.cjs dlg-…` menús; `luz2.cjs` mundo; `pixs.cjs` píxeles sueltos), `conv.sh` (Vite mientras dura la prueba), `full.sh` (todas las pruebas en 3 partes) y
  `pub.sh versión "texto" "texto mapa"`. Llevan dentro la ruta de la carpeta temporal del chat viejo: cambiarla por la nueva.

## Héroes y bodas (0.99.516)
- `mano.py` (héroes) y `bodas.py` (escenas de boda): ojos, narices y bocas pintados con plantillas de letras, una letra por píxel; guardan el resultado como retoques en `ojos_d/`. Sirven de ejemplo: ampliar, comparar con el dibujo grande y escribir la plantilla.
- Los dibujos grandes están en `crudo_guardado/` (`heroe_*`, `esc_boda*`) y sus textos en `cambios/`. Si se redibuja una boda hay que volver a medir las cajas del pelo (`PELO_EN` en `src/render/arteEscenas.ts`).
- Lo que suele salir mal en las bodas: invitados con ropa moderna (pedir «long medieval robes», tocados y túnicas) y coronas de más (pedir mitra para el obispo y «only the king wears a crown»).
