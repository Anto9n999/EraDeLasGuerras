"""Rejilla ampliada de los ojos con coordenadas: python rejilla.py salida.png id:x,y:x,y ... (centro aproximado de cada ojo)"""
import sys,os
from PIL import Image,ImageDraw
def rej(sal,L,car='hecho_voto',Z=16,W=20,H=13):
    o=Image.new('RGB',(6*(W*Z+18),((2*len(L)+5)//6)*(H*Z+18)),'#222'); d=ImageDraw.Draw(o); k=0
    for i,*pts in L:
        im=Image.open(f'{car}/{i}.png').convert('RGB')
        for x,y in pts:
            x0,y0=x-W//2,y-H//2; X,Y=k%6*(W*Z+18)+16,k//6*(H*Z+18)+14
            o.paste(im.crop((x0,y0,x0+W,y0+H)).resize((W*Z,H*Z),0),(X,Y))
            for a in range(0,W,2): d.text((X+a*Z+2,Y-12),str(x0+a),fill='white')
            for b in range(0,H,2): d.text((X-15,Y+b*Z+2),str(y0+b),fill='white')
            d.text((X+4,Y+H*Z-12),i,fill='white',stroke_width=2,stroke_fill='black'); k+=1
    o.save(sal)
