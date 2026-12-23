"""Figuras de cuerpo entero (crudo/fig_*.png, fondo blanco liso) -> public/arte/figuras.webp. Quita el fondo, iguala alturas y convierte a píxeles."""
import os,json; import numpy as np; from PIL import Image; from scipy.ndimage import label,binary_erosion; from voto import voto; from limpio import limpia
FW,FH=184,290
ALT={'hijo_bebe':112,'hijo_nino1':192,'hijo_nino2':192,'hijo_nina1':187,'hijo_nina2':187,'hijo_joven1':274,'hijo_joven2':276,'hijo_joven3':274,'rey':278}
def clave(i): b,_,q=i.partition('_'); return {'dama':'dama:','norte':'norte:','corte':'corte:','hijo':'hijo:'}[b]+q if q else i
def figura(i,crudo='crudo'):
    im=Image.open(f'{crudo}/fig_{i}.png').convert('RGB'); A=np.array(im).astype(int); fondo=np.median(np.concatenate([A[:6].reshape(-1,3),A[:,:6].reshape(-1,3),A[:,-6:].reshape(-1,3)]),0)
    cerca=np.abs(A-fondo).max(2)<26; L,n=label(cerca); b=set(np.unique(np.concatenate([L[0],L[:,0],L[:,-1],L[-1]])))-{0}; fuera=np.isin(L,list(b))
    # huecos cerrados grandes del mismo color (entre brazo y cuerpo)
    D=np.abs(A-fondo).max(2); K,m=label(D<14); t=np.bincount(K.ravel()); md=np.bincount(K.ravel(),weights=D.ravel())/np.maximum(t,1)   # el fondo es liso; un vestido blanco siempre tiene algo de sombra
    fuera|=np.isin(K,[j for j in range(1,m+1) if t[j]>120 and md[j]<1.5])
    # sombra en el suelo: gris claro sin contorno que toca el fondo, solo abajo del todo
    b=np.where((~fuera).any(1))[0].max(); s=(A.min(2)>110)&(A.max(2)-A.min(2)<48); s[:int(b*.9)]=False; J,_=label(s|fuera); u=np.unique(J[fuera&(np.arange(len(A))[:,None]>b*.9)]); fuera|=s&np.isin(J,u[u>0])
    M=~fuera; G,m=label(M); g=np.bincount(G.ravel()); g[0]=0; M=G==g.argmax()
    ys,xs=np.where(M); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; h=ALT.get(i,264); w=round((x1-x0)*h/(y1-y0))
    if w>FW-2: h=round(h*(FW-2)/w); w=FW-2
    P=voto(im.crop((x0,y0,x1,y1)),w,h,40)[0].convert('RGB'); a=np.array(Image.fromarray((M[y0:y1,x0:x1]*255).astype('uint8')).resize((w,h),Image.BOX))>127
    p=np.array(P)
    # contorno: lo claro que quede pegado al borde (halo del fondo) se quita
    for _ in range(2):
        borde=a&~binary_erosion(a,np.ones((3,3))); halo=borde&(np.abs(p.astype(int)-fondo).max(2)<40); a&=~halo
    G,m=label(a,np.ones((3,3))); g=np.bincount(G.ravel()); g[0]=0; a=G==g.argmax()
    # motas: puntos negros sueltos dentro del dibujo (líneas finas a medio pasar) se igualan con lo de alrededor
    ne=a&(p.max(2)<60); Q,m=label(ne,np.ones((3,3))); g=np.bincount(Q.ravel()); q0=p.copy()
    for y,x in zip(*np.where(ne&(g[Q]<=2)&binary_erosion(a,np.ones((3,3))))):
        v=[tuple(q0[y+j,x+k]) for j in(-1,0,1) for k in(-1,0,1) if (j or k) and not ne[y+j,x+k]]; p[y,x]=max(set(v),key=v.count) if v else p[y,x]
    # contorno oscuro seguido por fuera
    from scipy.ndimage import binary_dilation; Z=np.zeros((FH,FW,4),'uint8'); X=(FW-w)//2; Y=FH-1-h; al=np.zeros((FH,FW),bool); al[Y:Y+h,X:X+w]=a; Z[Y:Y+h,X:X+w,:3]=p
    ext=binary_dilation(al)&~al; Z[...,3]=(al|ext)*255; Z[ext,:3]=(22,14,24)
    if i!='hijo_bebe': t0=np.where(al.any(1))[0].min(); Z[...,:3]=limpia(Z[...,:3],al,4,.045,t0+h//6)   # ropa a colores lisos; la cabeza no se toca
    from ojos import retocar,OJ,extra
    if extra('fig_'+i): Z[...,:3]=np.array(retocar('fig_'+i,Image.fromarray(Z[...,:3])).convert('RGB')); Z[~(al|ext)]=0
    for x,y in extra('fig_'+i).get('hueco',[]):   # fondo blanco encerrado: se vacía la mancha clara que toca ese punto
        q=Z[...,:3].astype(int); G,_=label((np.abs(q-q[y,x]).max(2)<30)&(Z[...,3]>0))
        if G[y,x]: Z[G==G[y,x]]=0; al&=Z[...,3]>0
    top=np.where(al.any(1))[0].min(); fila=np.where(al[top+3])[0]; ca=al[top:top+max(8,h//9)]; cx=int(np.median(np.where(ca)[1]))
    return Image.fromarray(Z),[clave(i),cx-FW//2,int(top)]
def todas(R):
    from cadena import est; ids=sorted(f[4:-4] for f in os.listdir('crudo') if f.startswith('fig_') and '.tmp' not in f and (os.environ.get('PRUEBA') or est(f[:-4])['paso']=='aprobado')); C=8; L=[]
    if not ids: return [],C
    H=Image.new('RGBA',(C*FW,(len(ids)+C-1)//C*FH))
    for n,i in enumerate(ids): f,e=figura(i); H.paste(f,(n%C*FW,n//C*FH)); L.append(e)
    H.save(R+'public/arte/figuras.webp',lossless=True,quality=100,method=6); return L,C
