# repaso de píxeles: quita sueltos y dientes; devuelve la imagen indexada limpia y la lista de dudosos (brillos aislados muy distintos)
import numpy as np; from PIL import Image; from pix import ok
def repasa(im,pasadas=3,brillos=True):
    l=np.array(im); P=np.array(im.getpalette()[:768]).reshape(-1,3).astype(float); K=ok(P); h,w=l.shape; q=0; dud=[]
    D=lambda a,b:np.sqrt((((K[a]-K[b])*[1,1.5,1.5])**2).sum())
    for n in range(pasadas):
        o=l.copy(); c=0
        for y in range(h):
            for x in range(w):
                a=o[y,x]; V=[o[y+j,x+i] for j in(-1,0,1) for i in(-1,0,1) if(i or j) and 0<=y+j<h and 0<=x+i<w]
                R=[o[y+j,x+i] for j,i in((-1,0),(1,0),(0,-1),(0,1)) if 0<=y+j<h and 0<=x+i<w]
                # parecidos cuentan como iguales: un degradado no es un error
                if any(v==a or D(v,a)<.035 for v in R): continue
                diag=sum(1 for v in V if v==a or D(v,a)<.035)
                if diag>=2: continue                                 # forma parte de una línea en diagonal
                t=max(set(R),key=lambda v:(R.count(v),-D(v,a))); d=D(t,a)
                if diag==1 and d<.12 or diag==0 and (d<.22 or R.count(t)<3): l[y,x]=t; c+=1
                elif diag==0:
                    if n==pasadas-1: dud.append((x,y,round(float(d),2)))
        q+=c
        if not c: break
    r=Image.fromarray(l,'P'); r.putpalette(im.getpalette()); return r,q,dud
