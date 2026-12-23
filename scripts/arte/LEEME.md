# Arte de retratos y escenas
1. `python -m venv v && pip install torch diffusers transformers` y bajar `black-forest-labs/FLUX.2-klein-4B` (Apache 2.0) a `klein/`.
2. `python gen.py lista.json`: dibuja en `crudo/` (unos 25 s por imagen en un procesador de 4 núcleos, sin tarjeta gráfica).
3. `python empaqueta.py`: pasa a pixel art (retratos 128×128, escenas anchas) y deja `public/arte/` y `src/render/arteIndice.json`.
Para repetir una imagen fea: otra entrada con otro id y apuntarla en `elegidos.json` (id original -> id nuevo).
Los textos de cada imagen están en `damas.py`, `resto.py`, `mas.py` y `lista.json`. Formato elegido por el usuario: 128×128, busto entero y fondo.
