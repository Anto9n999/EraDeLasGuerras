"""Iconos ico_*: crudo 256×256 con fondo blanco -> 32×32 sin fondo y con contorno. python iconos_hoja.py [--juego]"""
import sys,glob,os,json,hashlib; import numpy as np; from PIL import Image,ImageDraw; from scipy.ndimage import label,binary_dilation,binary_erosion,binary_fill_holes
from voto import voto
N=32
def icono(i,N=N):
    im=Image.open(f'crudo/{i}.png').convert('RGB'); A=np.asarray(im).astype(int); claro=(A.min(2)>226)&(A.max(2)-A.min(2)<18)
    L,_=label(claro); b=set(np.concatenate([L[0],L[-1],L[:,0],L[:,-1]]))-{0}; fondo=np.isin(L,list(b)); M=~fondo
    L,n=label(M,np.ones((3,3))); t=np.bincount(L.ravel()); t[0]=0; M=np.isin(L,np.where(t>t.max()*.01)[0])
    ys,xs=np.where(M); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; s=max(x1-x0,y1-y0); W=N-2
    P=np.full((s,s,3),255,'uint8'); Q=np.zeros((s,s),bool); ox,oy=(s-(x1-x0))//2,(s-(y1-y0))//2; P[oy:oy+y1-y0,ox:ox+x1-x0]=np.asarray(im)[y0:y1,x0:x1]; Q[oy:oy+y1-y0,ox:ox+x1-x0]=M[y0:y1,x0:x1]
    # el fondo se rellena con el color del borde del dibujo, para que no aclare las orillas
    from scipy.ndimage import distance_transform_edt; ix=distance_transform_edt(~binary_erosion(Q,iterations=2),return_distances=False,return_indices=True); P=np.where(Q[...,None],P,P[ix[0],ix[1]])
    K=8*W; D=np.array(voto(Image.fromarray(P.astype('uint8')).resize((K,K),Image.LANCZOS),W,W,20,False,1.1)[0].convert('RGB')); m=np.asarray(Image.fromarray((Q*255).astype('uint8')).resize((K,K))).reshape(W,8,W,8).mean((1,3))>120
    L,n=label(m,np.ones((3,3))); t=np.bincount(L.ravel()); t[0]=0; m=np.isin(L,np.where(t>=4)[0])
    O=np.zeros((N,N,4),'uint8'); O[1:-1,1:-1][m]=np.dstack([D,np.full((W,W),255)])[m]; a=O[...,3]>0; b=binary_dilation(a)&~a
    # contorno: solo donde el propio dibujo no lo trae ya oscuro
    lum=O[...,:3]@np.array([.3,.59,.11]); osc=a&(lum<70); falta=b&~binary_dilation(osc); O[falta]=(34,22,14,255); return Image.fromarray(O,'RGBA')
if __name__=='__main__':
    I=[q['id'] for q in json.load(open('pendiente.json')) if q['id'].startswith('ico_') and os.path.exists(f"crudo/{q['id']}.png")]; print(len(I),I)
    if I:
        o=Image.new('RGB',(7*200,-(-len(I)//7)*215),'#f5efe2'); g=ImageDraw.Draw(o)
        for k,i in enumerate(I): d=icono(i).resize((192,192),0); o.paste(d,(k%7*200+4,k//7*215+2),d); g.text((k%7*200+6,k//7*215+198),i[4:],fill='black')
        o.save('i.png')
