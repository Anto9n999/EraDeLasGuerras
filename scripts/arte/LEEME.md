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
