"""Retrato del Rey por capas, personalizable: crudo/rey_*.png -> public/arte/rey.webp (hoja de 128×128 con transparencia) + src/render/reyIndice.json.
Los materiales que el jugador cambia van en colores clave que el juego traduce (retratoRey.ts): pelo (0,0,L) · ropa (0,L,0) · piel (L,0,L) · iris (L,L,0) · metal de la corona (0,L,L); L=128 es el color elegido, menos es sombra y más es luz."""
import json,sys; import numpy as np; from PIL import Image; from scipy.ndimage import label,binary_dilation,binary_closing,binary_fill_holes
from voto import voto
R='/home/user/EraDeLasGuerras/'
BASE='rey_baseB'; PEI={'corto':BASE,'largo':'rey_largo','calvo':'rey_calvo','rizado':'rey_rizado','coleta':'rey_coleta'}
lum=lambda A:A@np.array([.3,.59,.11])
def abre(i): return np.array(voto(Image.open(f'crudo/{i}.png'),128,128)[0].convert('RGB')).astype(int)
def zonas(A):
    r,g,b=A[...,0],A[...,1],A[...,2]; pelo=(b>=40)&(b>r*1.45)&(b-r>34)&(g<=b*1.08)&~((g>b*.89)&(b-r<90)); ropa=(g>50)&(g>r*1.5)&(g>b*1.5)
    calida=(r>g+8)&(g>=b-6)&(r-b>28)&(r>95)
    P=np.zeros((128,128),bool); P[20:104,34:94]=True; L,n=label(calida&P); s=set(L[36:70,48:78][calida[36:70,48:78]])-{0}; t=np.bincount(L.ravel()); piel=np.isin(L,[k for k in s if t[k]>6])
    # orejas, cuello: zonas pegadas a la cara a través del contorno, dentro del busto
    for k in range(1,n+1):
        ys,xs=np.where(L==k)
        if len(ys)<4 or k in s: continue
        if (ys.min()>=44 and ys.max()<=62 and xs.min()>=80 and xs.max()<=94) or (ys.min()>=44 and xs.min()>=36 and xs.max()<=47 and ys.max()<=62) or (ys.min()>=74 and ys.max()<=101 and xs.min()>=46 and xs.max()<=88 and lum(A)[L==k].mean()<205): piel|=L==k
    return pelo,ropa,piel
def codifica(A,ref,metal=None):
    pelo,ropa,piel=zonas(A); l=lum(A); O=A.copy(); par=(O==0).sum(2)>=2; O[par&(O.max(2)>0)]=np.maximum(O[par&(O.max(2)>0)],1)
    v=lambda m,q:np.clip(np.round(128*l[m]/ref[q]),1,255).astype(int)
    for m,q,ch in((pelo,'pelo',(2,)),(ropa,'ropa',(1,)),(piel,'piel',(0,2)),*(((metal,'metal',(1,2)),) if metal is not None else ())):
        O[m]=0
        for c in ch: O[...,c][m]=v(m,q)
    return O
def capa(A,B,caja,umbral=46,cierra=2,minimo=14):
    """Lo que cambia de B respecto a A dentro de la caja: máscara limpia."""
    x0,y0,x1,y1=caja; D=np.abs(A-B).max(2)>umbral; M=np.zeros_like(D); M[y0:y1,x0:x1]=D[y0:y1,x0:x1]; M=binary_fill_holes(binary_closing(np.pad(M,4,mode='edge'),iterations=cierra)[4:-4,4:-4]); L,n=label(M,np.ones((3,3))); t=np.bincount(L.ravel()); t[0]=0
    return np.isin(L,np.where(t>=max(minimo,t.max()*.08))[0])
# --- lo que se dibuja a mano, en píxeles de 128, sobre la cara de la base (ojos en x 46-57 y 66-79, y 44-48; nariz x 57-62; boca y 67-71) ---
def ojos(O):
    """Ojos nuevos sobre la base: párpado oscuro, blanco, iris en color clave (L,L,0), pupila y brillo."""
    N=(26,14,20); W=(246,246,250); S=(176,184,206)
    def P(x,y,c): O[y,x]=c
    for x0,x1,ix in((46,56,51),(67,78,71)):
        for x in range(x0,x1+1): P(x,45,N)
        for x in range(x0+1,x1): P(x,46,S); P(x,47,W); P(x,48,W)
        P(x0,46,N); P(x1,46,N); P(x1,47,(120,60,50)); P(x0,47,(200,130,110))
        for x in range(ix,ix+4):
            for y,l in((46,60),(47,120),(48,170)): P(x,y,(l,l,0))
        for y in(46,47): P(ix+1,y,N); P(ix+2,y,N)
        P(ix+2,46,(255,255,255))
        for x in range(x0+2,x1-1): P(x,49,(150,0,150)) if False else P(x,49,(84,1,84)) if x in(ix,ix+1,ix+2,ix+3) else P(x,49,(100,1,100))
    return O
def vacia(): return np.zeros((128,128,4),int)
def linea(Z,pts,c):
    from PIL import ImageDraw; m=Image.new('L',(128,128)); ImageDraw.Draw(m).line(pts,fill=255); Z[np.array(m)>0]=(*c,255)
def marcas(cara):
    M={}
    Z=vacia(); linea(Z,[(71,34),(73,40)],(196,64,60)); linea(Z,[(75,51),(78,60)],(196,64,60)); linea(Z,[(72,34),(74,40)],(255,196,176)); linea(Z,[(76,51),(79,60)],(255,196,176)); M['cicatriz']=Z
    Z=vacia()
    for x,y in((49,54),(52,56),(55,53),(66,54),(69,56),(72,54),(75,57),(57,57),(63,57),(47,57),(71,59),(51,59)): Z[y,x]=(70,1,70,255) if False else (88,1,88,255)
    M['pecas']=Z
    Z=vacia()
    for y,l in((52,(214,44,40)),(53,(214,44,40)),(54,(150,24,30)),(57,(214,44,40)),(58,(214,44,40)),(59,(150,24,30))):
        for x in(*range(46,56),*range(66,82)): Z[y,x]=(*l,255)
    M['pintura']=Z
    Z=vacia(); c0,c1,c2=(40,150,96),(96,214,130),(18,84,62)
    for y in range(50,72,3):
        for x in range(44+((y//3)%2)*2,88,4):
            if not(x<50+max(0,(60-y)//4) or x>76-(y-50)//5): continue
            for dx,dy,c in((0,0,c1),(1,0,c0),(2,0,c0),(0,1,c0),(1,1,c0),(2,1,c2),(1,2,c2)): Z[y+dy,x+dx]=(*c,255)
    M['escamas']=Z
    for Z in M.values(): Z[~cara]=0
    return M
def pendiente(x=86,y=60):
    Z=vacia(); 
    for j,f in enumerate(('.ooo.','oYyyo','oyggo','ogggo','.ooo.')):
        for i,q in enumerate(f):
            if q!='.': Z[y+j,x-2+i]=(*{'o':(60,30,8),'Y':(255,244,170),'y':(248,200,60),'g':(206,140,30)}[q],255)
    return Z
def prueba(O,pelo='#5a3a22',ropa='#b8322e',piel='#f0c8a0',oj='#3a78c8',metal='#e8b020'):
    """Lo mismo que hace colorearRey en el juego, para mirar aquí."""
    h=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],float); D=O[...,:3].astype(int); R=D.astype(float).copy(); r,g,b=D[...,0],D[...,1],D[...,2]
    for m,c,l,p in(((r==0)&(g==0)&(b>0),pelo,b,0),((r==0)&(b==0)&(g>0),ropa,g,0),((g==0)&(r==b)&(r>0),piel,r,1),((g==1)&(r==b)&(r>1),piel,r,1),((b==0)&(r==g)&(r>0),oj,r,0),((r==0)&(g==b)&(g>0),metal,g,0)):
        k=(l/128.)[...,None]; q=h(c); e=np.array([.72,1.05,1.15] if p else [1.06,1,.9]); v=np.where(k<=1,q*np.power(np.maximum(k,1e-6),e),q+(255-q)*np.minimum(.85,(k-1)*.62)); R[m]=v[m]
    return Image.fromarray(R.clip(0,255).astype('uint8'))
def pon(D,Z): D=D.copy(); m=Z[...,3]>0; D[m]=Z[m][:,:3]; return D
