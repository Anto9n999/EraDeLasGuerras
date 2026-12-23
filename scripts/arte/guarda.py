"""Guarda en el repositorio (crudo_guardado/) los dibujos aprobados o en uso, para poder seguir en otra máquina. Se lanza desde la carpeta de trabajo, antes de cada publicación."""
import glob,os
from PIL import Image
import cadena as c
D='/home/user/EraDeLasGuerras/scripts/arte/crudo_guardado/'; n=0
for f in glob.glob('crudo/*.png'):
    i=os.path.basename(f)[:-4]
    if '.tmp' in i or i.startswith(('t_','esc_','lam_')) or not (i.startswith('rey_') or c.est(i)['paso']=='aprobado' or not os.path.exists(f'estado/{i}.json')): continue
    s=D+i+'.webp'
    if os.path.exists(s) and os.path.getmtime(s)>=os.path.getmtime(f): continue
    Image.open(f).convert('RGB').save(s,quality=92,method=6); n+=1
print(n,'guardados')
