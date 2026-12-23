"""Limpieza de una figura ya en píxeles, sin inventar colores: junta tonos casi iguales y funde las motas (grupos de menos de `mota` píxeles) con el vecino más parecido."""
import numpy as np; from scipy.ndimage import label
from pix import ok
def limpia(p,a,mota=6,junta=.035,cara=0):
    """p: RGB (h,w,3); a: silueta; por encima de la fila `cara` no se toca nada (ojos y boca van a mano)"""
    H,W=a.shape; pal,inv=np.unique(p[a].reshape(-1,3),axis=0,return_inverse=True); inv=inv.ravel(); n=len(pal); c=np.bincount(inv,minlength=n)
    K=ok(pal.astype(float))*np.array([1,1.9,1.9]); D=np.sqrt(((K[:,None]-K[None])**2).sum(2)); m=np.arange(n)
    for i in np.argsort(c):   # del menos usado al más usado
        j=[j for j in range(n) if m[j]==j and j!=i and D[i,j]<junta and c[j]>=c[i]]
        if j: b=min(j,key=lambda q:D[i,q]); m[m==i]=b; c[b]+=c[i]
    I=np.full((H,W),-1); I[a]=m[inv]; I0=np.full((H,W),-1); I0[a]=inv
    for t in range(2,mota+1):   # primero las más pequeñas
        for _ in range(2):
            cambia=0
            for col in np.unique(I[a]):
                L,k=label(I==col); z=np.bincount(L.ravel()); z[0]=0
                for g in np.where((z>0)&(z<t))[0]:
                    ys,xs=np.where(L==g)
                    if ys.min()<cara: continue
                    v=[I[y+j,x+i] for y,x in zip(ys,xs) for j,i in((0,1),(0,-1),(1,0),(-1,0)) if 0<=y+j<H and 0<=x+i<W and I[y+j,x+i]>=0 and I[y+j,x+i]!=col]
                    if not v: continue
                    u,cu=np.unique(v,return_counts=True); I[ys,xs]=u[np.argmax(cu/len(v)-D[u,col]*1.2)]; cambia+=1
            if not cambia: break
    I[:cara]=I0[:cara]; o=p.copy(); o[a]=pal[I[a]]; return o
