"""boca.py id x0,y0,x1,y1 ... : los puntos casi negros de la comisura pasan a un tono de piel oscuro."""
import sys,cadena as c,numpy as np
i=sys.argv[1]; A=np.array(c.dibujo(i).convert('RGB')).astype(int); e=c.lee(f'ojos_d/{i}.json',{}); P=[]
for s in sys.argv[2:]:
    x0,y0,x1,y1=map(int,s.split(','))
    for y in range(y0,y1):
        for x in range(x0,x1):
            if A[y,x]@[.3,.59,.11]<118: P.append([x,y,1,1,'#b0604e' if A[y,x].sum()<150 else '#d08a74'])
e['pinta']=e.get('pinta',[])+P; c.pon(f'ojos_d/{i}.json',e); print(i,len(P))
