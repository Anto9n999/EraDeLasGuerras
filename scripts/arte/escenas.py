"""Hoja e.png con las escenas dibujadas y no aprobadas (2 por fila, x2)."""
from PIL import Image; import cadena as c, os
I=[x['id'] for x in c.lista() if x['id'].startswith(('esc_','lam_')) and os.path.exists(f"crudo/{x['id']}.png") and c.est(x['id'])['paso']!='aprobado']; print(I)
if I:
    o=Image.new('RGB',(2*1156,(len(I)+1)//2*460))
    for k,i in enumerate(I): o.paste(c.dibujo(i).convert('RGB').resize((1152,456),0),(k%2*1156,k//2*460))
    o.save('e.png')
