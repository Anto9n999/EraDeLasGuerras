# rev.py salida ids... : hoja ampliada x5 ANTES / DESPUÉS con los píxeles cambiados marcados en la del medio
import sys; from repasa import *; from PIL import Image
I=sys.argv[2:]; Z=int(__import__('os').environ.get('Z','4')); o=None
for n,i in enumerate(I):
    a=Image.open(f'hecho128/{i}.png'); b,q,d=repasa(a); print(i,'cambiados',q,'dudosos',len(d),d[:12])
    A,B=[np.array(t.convert('RGB')) for t in(a,b)]; m=A//3; m[(A!=B).any(2)]=[255,0,255]
    for x,y,_ in d: m[y,x]=[0,255,0]
    w=a.width*Z; o=o or Image.new('RGB',(w*3,a.height*Z*len(I)))
    for k,t in enumerate((A,m,B)): o.paste(Image.fromarray(t.astype('uint8')).resize((w,a.height*Z),0),(k*w,n*a.height*Z))
o.save(sys.argv[1])
