# pixela por VOTACIÓN: paleta sobre la imagen grande y cada celda toma el color dominante (nada de medias: sin píxeles mezclados en los bordes)
import numpy as np; from scipy.ndimage import label; from PIL import Image, ImageEnhance; from scipy.cluster.vq import kmeans2, vq; from pix import ok
def voto(im,w,h,n=40,cara=True,sat=1.18,limpia=True,osc=.36,det=.30):
    im=ImageEnhance.Contrast(ImageEnhance.Color(im.convert('RGB')).enhance(sat)).enhance(1.05); a=np.asarray(im,float); H,W=a.shape[:2]; K=ok(a.reshape(-1,3)); e=np.array([1,1.9,1.9]); Q=(K*e).reshape(H,W,3)
    # paleta: solo con píxeles de zonas lisas (los de los bordes están mezclados)
    g=np.zeros((H,W)); g[1:-1,1:-1]=np.abs(Q[2:,1:-1]-Q[:-2,1:-1]).sum(2)+np.abs(Q[1:-1,2:]-Q[1:-1,:-2]).sum(2)
    liso=Q[g<.10]; r=np.random.default_rng(3); s=liso[r.choice(len(liso),min(16000,len(liso)),False)]
    if cara:
        c=Q[int(H*.18):int(H*.5),int(W*.28):int(W*.68)].reshape(-1,3); s=np.concatenate([s,c[r.choice(len(c),9000)]])
    C,_=kmeans2(s,n,minit='++',iter=40,seed=2); L=vq(Q.reshape(-1,3),C)[0].reshape(H,W)
    ys=np.linspace(0,H,h+1).round().astype(int); xs=np.linspace(0,W,w+1).round().astype(int); o=np.zeros((h,w),int); lum=C[:,0]; cr=np.hypot(C[:,1],C[:,2])
    V=np.zeros((h,w,n))
    for j in range(h):
        for i in range(w): V[j,i]=np.bincount(L[ys[j]:ys[j+1],xs[i]:xs[i+1]].ravel(),minlength=n)/((ys[j+1]-ys[j])*(xs[i+1]-xs[i]))
    dom=V.argmax(2); dk=V*(lum[None,None]<lum[dom][...,None]-.20); fr=dk.sum(2); cu=dk.argmax(2)          # parte oscura de cada celda y su tono
    osc0=lum[dom]<.34; lin=(fr>=osc)&~osc0
    # líneas seguidas: un hueco entre dos trozos de línea se rellena si en su celda hay algo de línea
    N8=[(-1,-1),(-1,0),(-1,1),(0,1),(1,1),(1,0),(1,-1),(0,-1)]
    for _ in range(4):
        m=np.pad(lin|osc0,1); v=[m[1+y:1+y+h,1+x:1+x+w] for y,x in N8]
        op=np.zeros((h,w),bool)
        for k in range(8):
            for q in (4,): op|=v[k]&v[(k+q)%8]
        nv=op&(fr>=.15)&~lin&~osc0
        if not nv.any(): break
        lin|=nv
    # línea «pixel perfect»: en un codo de tres, el de la esquina sobra
    for y in range(1,h-1):
        for x in range(1,w-1):
            if lin[y,x] and fr[y,x]<.6:
                for j,i in((-1,-1),(-1,1),(1,-1),(1,1)):
                    if (lin[y+j,x]|osc0[y+j,x]) and (lin[y,x+i]|osc0[y,x+i]) and not (lin|osc0)[y-j,x-1:x+2].any() and not (lin|osc0)[y-1:y+2,x-i].any(): lin[y,x]=False; break
    # trozos de línea de uno o dos píxeles sin nada al lado: no son línea, son motas
    et,nn=label(lin|osc0,np.ones((3,3))); tam=np.bincount(et.ravel()); lin&=~((tam[et]<=2)&(fr<.62))
    kk=V*(cr[None,None]>cr[dom][...,None]+.09); col=(kk.sum(2)>=det)&~lin
    o=np.where(lin,cu,np.where(col,kk.argmax(2),dom))
    D=np.sqrt(((C[:,None]-C[None])**2).sum(2)); camb=0
    if limpia:
        for _ in range(3):
            p=o.copy(); c=0
            for y in range(1,h-1):
                for x in range(1,w-1):
                    t=p[y,x]; R=[p[y-1,x],p[y+1,x],p[y,x-1],p[y,x+1]]; G=[p[y-1,x-1],p[y-1,x+1],p[y+1,x-1],p[y+1,x+1]]
                    if any(D[t,v]<.05 for v in R) or any(D[t,v]<.05 for v in G): continue      # tiene compañía: es dibujo
                    b=min(R,key=lambda v:D[t,v]); m=max(set(R),key=R.count)
                    if D[t,b]<.30: o[y,x]=b; c+=1                                               # suelto y parecido: fuera
                    elif R.count(m)>=3 and lum[t]<lum[m]+.25: o[y,x]=m; c+=1                    # mota suelta (los brillos claros se quedan)
            camb+=c
            if not c: break
    # color final de cada tono: la media de los píxeles LISOS que le tocan
    A=a.reshape(-1,3); l=L.ravel(); q=(g<.10).ravel(); P=[]
    for t in range(n):
        z=(l==t)&q; z=z if z.sum()>20 else l==t; P.append(A[z].mean(0) if z.any() else [0,0,0])
    r=Image.fromarray(o.astype('uint8'),'P'); r.putpalette(np.array(P).round().clip(0,255).astype('uint8').tobytes()); return r,camb
if __name__=='__main__':
    import sys,time; I=sys.argv[2:]; o=Image.new('RGB',(1024,512*len(I)))
    for k,i in enumerate(I):
        t=time.time(); b,c=voto(Image.open(f'crudo/{i}.png'),128,128); print(i,'limpiados',c,round(time.time()-t,1),'s')
        for x,z in enumerate((Image.open(f'hecho128/{i}.png'),b)): o.paste(z.convert('RGB').resize((512,512),0),(x*512,k*512))
    o.save(sys.argv[1])
