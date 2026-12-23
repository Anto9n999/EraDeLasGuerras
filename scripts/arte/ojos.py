"""Retoque a mano de los ojos (y de alguna mancha) sobre el retrato ya convertido a 128: iris de tres tonos con pupila y brillo, blanco limpio.
OJ: id -> (color, [x, y, ancho, alto, blanco a la izquierda] por ojo). LIMPIA: id -> [(x0, y0, x1, y1, claridad, color o None = tono de piel)]"""
import numpy as np
from PIL import Image
T={'violeta':('#3a1470','#8a3ae0','#d08aff'),'magenta':('#5a1090','#c02ae0','#ff8aff'),'ambar':('#5a2c0c','#b06a1a','#f2b840'),'brasa':('#6a1c08','#e05212','#ffb040'),
'azul':('#14286a','#2f66c8','#7ac4ff'),'celeste':('#16407a','#2e8ad8','#7aecff'),'hielo':('#24489a','#5a94e0','#bfe8ff'),'verde':('#0c4a2a','#1e9a4a','#6af08a'),
'jade':('#0e4038','#1f8a5a','#62dc8a'),'turquesa':('#0c3a52','#1a92a4','#5af0e0'),'oro':('#6a4408','#d09a1a','#ffe85a'),'castano':('#3a1810','#7a3c20','#c8804a'),'pizarra':('#22345e','#4a72a8','#a8d4f4'),'gris':('#2c323c','#667080','#b4c0cc')}
OJ={'arcana':('magenta',[48,48,6,5,2],[69,46,6,5,2]),'dama_ambar':('ambar',[50,47,5,4,3],[70,44,5,5,3]),'dama_brea':('brasa',[51,54,5,4,3],[70,53,5,4,3]),
'dama_ceniza':('brasa',[47,45,5,4,2],[68,43,5,4,2]),'dama_corona2':('violeta',[46,59,7,6,3],[71,57,6,6,3]),'dama_draconis2':('oro',[46,49,5,4,2],[68,47,5,5,3]),
'dama_escudo3':('azul',[47,51,5,4,2],[66,48,6,5,3]),'dama_eter':('violeta',[48,48,6,5,2],[70,46,6,5,3]),'dama_jade':('jade',[47,48,5,4,2],[68,45,5,4,3]),
'dama_laton':('pizarra',[48,47,6,5,3],[70,44,6,4,3]),'dama_legion2':('castano',[43,45,5,4,2],[62,44,6,4,2]),'dama_marfil2':('azul',[48,48,5,5,2],[67,45,6,5,3]),
'dama_sal':('turquesa',[49,47,5,4,3],[69,44,5,5,3]),'dama_tormenta':('celeste',[48,49,5,4,2],[68,47,5,4,3]),'dama_vapor':('verde',[42,51,5,4,2],[65,48,6,5,3]),
'norte_aurora2':('violeta',[48,51,5,5,3],[70,48,6,5,3]),'norte_colmillo2':('celeste',[48,48,5,5,3],[68,47,6,5,3]),'norte_escarcha':('hielo',[50,52,5,4,2],[69,50,5,4,2]),
'norte_mamut2':('verde',[46,47,5,5,3],[67,45,6,5,3])}
LIMPIA={'dama_legion2':[(66,40,71,45,'rojo','#0a0408')],'dama_draconis2':[(51,48,55,62,.35,None)],'dama_tormenta':[(54,50,56,56,.45,None)]}
h=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)])
def retocar(i,im):
    A=np.array(im.convert('RGB')).astype(int); L=lambda p:(p@[.3,.59,.11])/255
    for x0,y0,x1,y1,u,c in LIMPIA.get(i,[]):
        R=A[y0:y1,x0:x1]; m=(R[...,0]>170)&(R[...,1]<90) if u=='rojo' else L(R)<u
        if c is None: q,n=np.unique(R[~m],axis=0,return_counts=True); t=q[n.argsort()[-1]]; c2=(t*[.9,.8,.78]).astype(int)
        else: c2=h(c)
        R[m]=c2
    if i in OJ:
        col,*ojos=OJ[i]; o,m,l=map(h,T[col])
        for x,y,w,H,s in ojos:
            for a in range(1,s+1):                                                # blanco del ojo, con la sombra del párpado arriba
                for b in range(1,H):
                    if a==s and (b==1 or L(A[y+b,x-a])<.15): continue
                    A[y+b,x-a]=(150,164,196) if b==1 else (250,250,252)
            for b in range(H):
                for a in range(w):
                    if b==H-1 and w>5 and a in(0,w-1): continue
                    A[y+b,x+a]=o if b==0 or w>5 and a in(0,w-1) and b<H-1 else (o+2*m)//3 if a in(0,w-1) and b<H-1 else l if b>=H-2 and 0<a<w-1 or b==H-1 else m
            pw=2 if w>5 else 1; px=x+(w-pw)//2
            A[y+1:y+H-1,px:px+pw]=(12,8,20)
            A[y+1,x+1]=(255,255,255)
            if H>5: A[y+2,x+1]=(255,255,255)
            if H>4: A[y+H-2,x+w-2]=(l+255)//2
    return Image.fromarray(A.astype('uint8'))
