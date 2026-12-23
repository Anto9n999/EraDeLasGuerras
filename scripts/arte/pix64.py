# pixela a 64: igual rejilla que los retratos del juego; paleta con peso extra en la cara, colores más vivos, líneas limpias
from pix import ok; import numpy as np; from PIL import Image, ImageEnhance; from scipy.cluster.vq import kmeans2
def p64(im,w=64,h=64,n=24,cara=True,sat=1.18,osc=34):
    im=ImageEnhance.Contrast(ImageEnhance.Color(im.convert('RGB')).enhance(sat)).enhance(1.05); a=np.asarray(im,float); H,W=a.shape[:2]; o=np.zeros((h,w,3))
    ys=np.linspace(0,H,h+1).round().astype(int); xs=np.linspace(0,W,w+1).round().astype(int); K=ok(a.reshape(-1,3)).reshape(H,W,3)
    for j in range(h):
        for i in range(w):
            b=a[ys[j]:ys[j+1],xs[i]:xs[i+1]].reshape(-1,3); k=K[ys[j]:ys[j+1],xs[i]:xs[i+1]].reshape(-1,3); L=k[:,0]; C=np.hypot(k[:,1],k[:,2])
            m=np.median(b,0); q=L<=np.percentile(L,35); v=C>=np.percentile(C,70)
            if L.mean()-L[q].mean()>osc/255.: m=b[q].mean(0)                       # línea oscura fina
            elif C[v].mean()-C.mean()>.045: m=b[v].mean(0)                           # detalle de color (iris, joyas)
            o[j,i]=m
    e=[1,1.9,1.9]; k=ok(o.reshape(-1,3))*e; s=k
    if cara:
        g=k.reshape(h,w,3)[int(h*.28):int(h*.72),int(w*.22):int(w*.7)].reshape(-1,3); s=np.concatenate([k,g,g])
    c,_=kmeans2(s,n,minit='++',iter=60,seed=2); l=((k[:,None]-c[None])**2).sum(2).argmin(1).reshape(h,w)
    for _ in range(2):
        for j in range(1,h-1):
            for i in range(1,w-1):
                v=[l[j-1,i],l[j+1,i],l[j,i-1],l[j,i+1]]; d=[l[j-1,i-1],l[j+1,i+1],l[j-1,i+1],l[j+1,i-1]]
                if l[j,i] not in v+d:
                    t=max(set(v),key=v.count)
                    if v.count(t)>=3 and ((c[t]-c[l[j,i]])**2).sum()<.03: l[j,i]=t       # huérfano parecido: fuera; los brillos se quedan
    p=np.array([o.reshape(-1,3)[l.reshape(-1)==t].mean(0) if (l==t).any() else [0,0,0] for t in range(n)]); r=Image.fromarray(l.astype('uint8'),'P'); r.putpalette(p.round().clip(0,255).astype('uint8').tobytes()); return r
REC=(56,10,456,410)
def hoja(ids,sal,rec=REC,z=4,cols=6,dim=(64,64),n=24,cara=True):
    f=(len(ids)+cols-1)//cols; o=Image.new('RGB',(cols*(dim[0]*z+4),f*(dim[1]*z+4)),'white')
    for i,q in enumerate(ids):
        im=Image.open(f'crudo/{q}.png'); im=im.crop(rec) if rec else im
        o.paste(p64(im,*dim,n,cara).convert('RGB').resize((dim[0]*z,dim[1]*z),0),((i%cols)*(dim[0]*z+4),i//cols*(dim[1]*z+4)))
    o.save(sal)
