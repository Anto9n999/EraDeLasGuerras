"""NORMA DEL USUARIO (23-12-2026): entre las princesas, cuanto mejor es, más clara la piel. Excepción: la última (arcana), que se queda con su piel azul.
Se aclara solo el tono de piel (por color, en Oklab), sin tocar pelo, ropa ni líneas. TONO: claridad mínima (0-1) de la piel iluminada según el rango.
uso: piel.py  -> comprueba la norma en todos los retratos de princesas"""
import numpy as np; from pix import ok
RANGO={'z1':['marfil','escudo','jade','sal','vapor','ambar','ceniza','tormenta','draconis'],'z3':['laton','brea','eter','legion','corona'],'norte':['escarcha','mamut','aurora','colmillo']}
LIM={'z1':(.915,.945),'z3':(.95,.972),'norte':(.972,1)}   # claridad (Oklab) de la piel iluminada
META={'z1':(255,226,203),'z3':(255,235,219),'norte':(255,246,237)}
VERDE={'draconis':(212,244,200)}   # piel de escama: más clara, pero verde
from functools import lru_cache
def rango(i):
    b=i.split('_',1); 
    if b[0] not in('dama','norte') or len(b)<2: return None,None
    n=b[1].rstrip('0123456789'); return next(((r,n) for r,L in RANGO.items() if n in L),(None,None))
def base(p):   # color de piel más repetido en la cara
    P=p[46:74,48:80].reshape(-1,3); K=ok(P.astype(float)); P=P[K[:,0]>.68]; u,c=np.unique(P,axis=0,return_counts=True); return u[c.argmax()]
@lru_cache(None)
def cambio(i):
    r,n=rango(i)
    if not r: return None
    from cadena import dibujo; de=base(np.array(dibujo(i,False).convert('RGB'))); L=ok(de[None].astype(float))[0,0]; lo,hi=LIM[r]
    if n in VERDE: return tuple(de),VERDE[n]
    return None if lo<=L<=hi else (tuple(de),META[r])
M1=np.array([[.4122214708,.2119034982,.0883024619],[.5363325363,.6806995451,.2817188376],[.0514459929,.1073969566,.6299787005]]); M2=np.array([[.2104542553,1.9779984951,.0259040371],[.7936177850,-2.4285922050,.7827717662],[-.0040720468,.4505937099,-.8086757660]])
def rgb(K):
    l=(K@np.linalg.inv(M2))**3; a=l@np.linalg.inv(M1); a=np.clip(a,0,1); return np.clip(np.where(a<=.0031308,a*12.92,1.055*a**(1/2.4)-.055)*255,0,255)
def aclara(i,p,al=None):
    """p: RGB; i: retrato base. Lleva la rampa de piel (luz, media, sombra) al tono de su rango conservando el modelado."""
    c=cambio(i)
    if c is None: return p
    from scipy.ndimage import label
    q=p.reshape(-1,3).astype(float); K=ok(q); D,N=ok(np.array(c,float)); hp=np.arctan2(D[2],D[1]); h=np.arctan2(K[:,2],K[:,1]); ch=np.hypot(K[:,1],K[:,2]); cd=np.hypot(D[1],D[2]); dh=np.abs((h-hp+np.pi)%(2*np.pi)-np.pi); s=D[0]-K[:,0]
    m=(dh<.55)&(ch>cd*.5)&(ch<cd*1.4+np.clip(s,0,.3)*.32)&(K[:,0]>D[0]*.55)&(s>-.05)
    # solo manchas con piel de verdad: así no se cuela un brillo del pelo
    cerca=(np.sqrt(((K-D)**2).sum(1))<.03).reshape(p.shape[:2]); M=m.reshape(p.shape[:2]); 
    if al is not None: M&=al
    G,n=label(M); t=np.bincount(G.ravel()); v=np.bincount(G.ravel(),weights=cerca.ravel()); si=(v>=6)&(v>t*.25); si[0]=False; m=si[G].ravel()
    k=np.clip(s/.3,0,1)[:,None]; K2=K.copy(); K2[:,0]=N[0]-s*.85; K2[:,1:]=(K[:,1:]-D[1:])*.8+N[1:]*(1-k*.35)+D[1:]*.35*k
    o=q.copy(); o[m]=rgb(K2[m]); return o.reshape(p.shape).round().astype('uint8')
if __name__=='__main__':
    from cadena import dibujo,lista; mal=0
    R=sorted({q['retrato'] for q in lista() if q.get('retrato') and rango(q['retrato'])[0]}); 
    for i in R:
        r,n=rango(i); L=ok(base(np.array(dibujo(i).convert('RGB')))[None].astype(float))[0,0]; ok_=n in VERDE or LIM[r][0]-.006<=L<=LIM[r][1]+.006; mal+=not ok_; print(r,i,round(float(L),3),'cambiada' if cambio(i) else '','' if ok_ else 'NO CUMPLE')
    print('norma cumplida' if not mal else f'{mal} no cumplen')
