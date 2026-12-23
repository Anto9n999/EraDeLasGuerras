# pixela de verdad: rejilla fija, paleta corta (k-medias en Oklab), sin tramado, sin píxeles sueltos
import numpy as np; from PIL import Image; from scipy.cluster.vq import kmeans2; from scipy.ndimage import median_filter
def ok(a):
    a=a/255.; a=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4); l=np.cbrt(a@np.array([[.4122214708,.2119034982,.0883024619],[.5363325363,.6806995451,.2817188376],[.0514459929,.1073969566,.6299787005]]))
    return l@np.array([[.2104542553,1.9779984951,.0259040371],[.7936177850,-2.4285922050,.7827717662],[-.0040720468,.4505937099,-.8086757660]])
def pixela(im,w,h,n=32):
    im=im.convert('RGB'); a=np.asarray(im,float); H,W=a.shape[:2]; o=np.zeros((h,w,3))
    ys=np.linspace(0,H,h+1).round().astype(int); xs=np.linspace(0,W,w+1).round().astype(int)
    for j in range(h):
        for i in range(w):
            b=a[ys[j]:ys[j+1],xs[i]:xs[i+1]].reshape(-1,3); m=np.median(b,0); L=b.mean(1); q=b[L<=np.percentile(L,30)].mean(0)
            o[j,i]=q if (L.mean()-q.mean())>38 else m # conserva las líneas oscuras finas
    k=ok(o).reshape(-1,3)*[1,1.6,1.6]; np.random.seed(1); c,l=kmeans2(k,n,minit='++',iter=40,seed=1); l=l.reshape(h,w)
    # quita píxeles huérfanos: sin ningún vecino igual y rodeados de un mismo color
    for j in range(1,h-1):
        for i in range(1,w-1):
            v=[l[j-1,i],l[j+1,i],l[j,i-1],l[j,i+1]]
            if l[j,i] not in v and max(v.count(x) for x in v)>=3: l[j,i]=max(set(v),key=v.count)
    p=np.array([o.reshape(-1,3)[l.reshape(-1)==t].mean(0) if (l==t).any() else [0,0,0] for t in range(n)]); r=Image.fromarray(l.astype('uint8'),'P'); r.putpalette(p.round().clip(0,255).astype('uint8').tobytes()); return r
if __name__=='__main__':
    import sys; T=[]
    for f in sys.argv[2:]:
        im=Image.open(f'crudo/{f}.png'); T+= [im.resize((480,480)),pixela(im,96,96,28).convert('RGB').resize((480,480),0),pixela(im,128,128,32).convert('RGB').resize((512,512),0)]
    o=Image.new('RGB',(1480,512*(len(T)//3)))
    for i,t in enumerate(T): o.paste(t,((i%3)*484,i//3*512))
    o.save(sys.argv[1]+'.png')
