# hoja de repaso: figura a 1x, parte de arriba a x2,5 y retrato. uso: mira.py sal.png id... (sin id: las aprobadas que no he mirado)
import cadena as c,glob,os,sys
from PIL import Image
D={q['id']:q for q in c.lista()}; V=c.lee('vistas.json',{})
I=sys.argv[2:] or [i for i in (os.path.basename(f)[:-4] for f in sorted(glob.glob('crudo/fig_*.png'),key=os.path.getmtime) if '.tmp' not in f) if c.est(i)['paso']=='aprobado' and V.get(i)!=os.path.getmtime(f'crudo/{i}.png')][:12]
o=Image.new('RGB',(4*430,max(1,(len(I)+3)//4)*490),'#c8b890')
for k,i in enumerate(I):
    x,y=k%4*430,k//4*490; f=c.dibujo(i); f=f.crop(f.getbbox()); o.paste(f,(x+2,y+486-f.height),f); m=f.width//2
    t=f.crop((m-55,0,m+55,95)).resize((220,190),0); o.paste(t,(x+206,y+4),t); r=D[i].get('retrato')
    if r: o.paste(c.dibujo(r).convert('RGB').resize((96,96),0),(x+330,y+200))
    h=f.crop((max(0,m-80),int(f.height*.34),m+80,int(f.height*.62))); h=h.resize((int(h.width*1.4),int(h.height*1.4)),0); o.paste(h,(x+204,y+486-h.height),h)   # manos
    V[i]=os.path.getmtime(f'crudo/{i}.png')
c.pon('vistas.json',V); o.save(sys.argv[1]); print(I)
