"""tinte.py id gris|marron oscuro,medio,claro x0,y0,x1,y1 ... : cambia el tono de un mechón (gris o castaño) por una rampa de tres colores."""
import sys,cadena as c,numpy as np
i,que,ramp=sys.argv[1:4]; h=lambda s:np.array([int(s[k:k+2],16) for k in(1,3,5)],float); D,M,L=map(h,ramp.split(','))
A=np.array(c.dibujo(i).convert('RGB')).astype(int); e=c.lee(f'ojos_d/{i}.json',{}); P=[]
f=(lambda r,g,b:abs(r-g)<34 and b>=r-4 and b-r<62 and 45<g<225) if que=='gris' else (lambda r,g,b:r>40 and r>b*1.25 and g<r*.82 and r<185 and b<110)
for s in sys.argv[4:]:
    x0,y0,x1,y1=map(int,s.split(','))
    for y in range(y0,y1):
        for x in range(x0,x1):
            p=A[y,x]
            if f(*p):
                l=(p@[.3,.59,.11])/(200 if que=='gris' else 120); l=min(1,l); v=D+(M-D)*l*2 if l<.5 else M+(L-M)*(l-.5)*2; P.append([x,y,1,1,'#%02x%02x%02x'%tuple(int(q) for q in v)])
e['pinta']=e.get('pinta',[])+P; c.pon(f'ojos_d/{i}.json',e); print(i,len(P))
