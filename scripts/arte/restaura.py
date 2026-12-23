"""En una máquina nueva, desde la carpeta de trabajo: deja en crudo/ los dibujos guardados en el repositorio (crudo_guardado/) y crea las carpetas."""
import glob,json,os
from PIL import Image
D='/home/user/EraDeLasGuerras/scripts/arte/'
for d in('crudo','emb','hecho_voto','hecho_esc','viejo'): os.makedirs(d,exist_ok=True)
for f in glob.glob(D+'crudo_guardado/*.webp'): Image.open(f).save('crudo/'+os.path.basename(f)[:-5]+'.png')
for a,b in json.load(open(D+'elegidos.json')).items():   # el id original tiene que existir aunque se use el rehecho
    if not os.path.exists(f'crudo/{a}.png'): Image.open(f'crudo/{b}.png').save(f'crudo/{a}.png')
print(len(os.listdir('crudo')),'dibujos en crudo/')
