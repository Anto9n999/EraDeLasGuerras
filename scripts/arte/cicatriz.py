"""cicatriz.py id x0,y0,x1,y1 : pasa a tono de piel lo rojo vivo de una cicatriz (que no parezca sangre)."""
import sys,cadena as c,numpy as np
def rec(i,caja,k=.72,naranja=False):
    A=np.array(c.dibujo(i).convert('RGB')).astype(int); e=c.lee(f'ojos_d/{i}.json',{}); x0,y0,x1,y1=caja; P=[]
    f=lambda p:p[0]>75 and p[1]<75 and p[2]<85 and p[0]>p[1]*2.2 and p[2]>p[1]*.8
    if naranja: f=lambda p:p[0]>120 and p[2]<50 and p[0]>p[1]*1.9
    for y in range(y0,y1):
        for x in range(x0,x1):
            if f(A[y,x]):
                v=[A[y,x-d] for d in range(1,8) if not f(A[y,x-d]) and A[y,x-d].sum()>260]
                if v: P.append([x,y,1,1,'#%02x%02x%02x'%tuple(int(q) for q in v[0]*[k,k*.9,k*.9])])
    e['pinta']=e.get('pinta',[])+P; c.pon(f'ojos_d/{i}.json',e); print(i,len(P))
if __name__=='__main__': rec(sys.argv[1],list(map(int,sys.argv[2].split(','))),naranja=len(sys.argv)>3)
