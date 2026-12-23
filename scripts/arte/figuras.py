"""Figuras de cuerpo entero (crudo/fig_*.png) -> public/arte/figuras.webp.
El generador recibe el retrato colocado arriba de un lienzo blanco (lienzo.py) y completa el cuerpo. Aquí se pasa a la MISMA rejilla que el retrato
(2,5 px de crudo por píxel), se igualan los colores a los del retrato y la cabeza se sustituye por los píxeles del retrato ya aprobado, con sus ojos a mano."""
import os,json; import numpy as np; from PIL import Image; from scipy.ndimage import label,binary_erosion,binary_dilation; from voto import voto; from limpio import limpia
FW,FH=256,480; ESC=2.5; X0,Y0=64,10   # dónde está el retrato (128x128) dentro del lienzo, en píxeles del dibujo
def clave(i): b,_,q=i.partition('_'); return {'dama':'dama:','norte':'norte:','corte':'corte:','hijo':'hijo:'}[b]+q if q else i
def quita_fondo(A):
    fondo=np.median(np.concatenate([A[-6:].reshape(-1,3),A[:,:6].reshape(-1,3),A[:,-6:].reshape(-1,3)]),0); D=np.abs(A-fondo).max(2)
    C=A-A.mean(2,keepdims=True); cf=fondo-fondo.mean(); tono=np.abs(C-cf).max(2); color=fondo.min()<235
    L,n=label((D<45)&(tono<20) if color else D<26); b=set(np.unique(np.concatenate([L[0],L[:,0],L[:,-1],L[-1]])))-{0}; fuera=np.isin(L,list(b))
    if color:   # fondo de color: lo que quede de ese color por dentro (entre brazo y cuerpo) es hueco seguro; con un margen para el borde mezclado
        K,m=label((D<45)&(tono<20)); t=np.bincount(K.ravel()); fuera|=np.isin(K,[j for j in range(1,m+1) if t[j]>25])
        b=np.where((~fuera).any(1))[0].max(); s=(tono<24)&(A.max(2)>60); s[:int(b*.93)]=False   # sombra en el suelo: el mismo tono, más oscuro
        J,_=label(s|fuera); u=np.unique(J[fuera&(np.arange(len(A))[:,None]>b*.93)]); fuera|=s&np.isin(J,u[u>0])
    G,m=label(~fuera); g=np.bincount(G.ravel()); g[0]=0; return G==g.argmax(),fondo
def retrato(i):
    from cadena import lista,dibujo; q=next(x for x in lista() if x['id']=='fig_'+i); r=q.get('retrato'); return np.array(dibujo(r,False).convert('RGB')) if r else None
def figura(i,crudo='crudo',ret=True,info=None):
    from ojos import retocar,extra
    im=Image.open(f'{crudo}/fig_{i}.png').convert('RGB'); W,H=im.size; A=np.array(im).astype(int); M,fondo=quita_fondo(A); e=ESC
    if i=='hijo_bebe': v=np.where(M.any(1))[0]; e=(v.max()-v.min())/156   # la cuna no se completa: solo se ajusta de tamaño
    w,h=round(W/e),round(H/e)
    R=retrato(i) if ret is True else ret; X=extra('fig_'+i)
    p=np.array(voto(im,w,h,56,False,1.0)[0].convert('RGB')); a=np.array(Image.fromarray((M*255).astype('uint8')).resize((w,h),Image.BOX))>127
    for _ in range(2): borde=a&~binary_erosion(a,np.ones((3,3))); a&=~(borde&(np.abs(p.astype(int)-fondo).max(2)<40))
    if X.get('tapa'):   # huecos que no lo son (piel o tela del color del fondo): se rellenan
        G,m=label(~a); f=set(np.unique(np.concatenate([G[0],G[:,0],G[:,-1],G[-1]])))
        yb0=np.where(a.any(1))[0].max()+1
        for hx,hy in X['tapa']:
            j=G[hy-(FH-1-yb0),hx-(FW-w)//2]
            if j and j not in f: a|=G==j
    G,m=label(a,np.ones((3,3))); g=np.bincount(G.ravel()); g[0]=0; a=G==g.argmax()
    if R is not None:
        # encajar el retrato (puede moverse un poco) y llevar los colores del cuerpo a los del retrato
        P=p.astype(float); mejor=None; Rf=R.astype(float); ca=a[Y0:Y0+110,X0:X0+128]; din=binary_erosion(ca,np.ones((3,3)),2)
        for dy in range(-5,6):
            for dx in range(-5,6):
                y,x=Y0+dy,X0+dx
                if y<0: continue
                T=P[y:y+110,x:x+128]; m=binary_erosion(a[y:y+110,x:x+128],np.ones((3,3)),2); m[70:]=False
                if m.sum()<500: continue
                e=np.median(np.abs(T-Rf[:110])[m].sum(1))+np.abs(T-Rf[:110])[m].sum(1).mean()*.3
                if mejor is None or e<mejor[0]: mejor=(e,dx,dy)
        e,dx,dy=mejor; y,x=Y0+dy,X0+dx; m=binary_erosion(a[y:y+112,x:x+128],np.ones((3,3)),2); T=P[y:y+112,x:x+128][m]; V=Rf[:112][m]; bien=np.abs(T-V).sum(1)<np.percentile(np.abs(T-V).sum(1),75); T,V=T[bien],V[bien]
        cur=lambda Q:np.concatenate([Q,(Q/255)**2*255,np.full((len(Q),1),255.)],1); B=cur(T); I0=np.zeros((7,3)); I0[:3]=np.eye(3); lam=len(T)*180.
        C=I0+np.linalg.solve(B.T@B+lam*np.eye(7),B.T@(V-T)); Pn=np.clip(cur(P.reshape(-1,3))@C,0,255).reshape(P.shape); d=np.clip(Pn-P,-60,60); p=np.clip(P+d,0,255).round().astype('uint8')
        if info is not None: info.update(e=round(float(e),1),dx=dx,dy=dy)
    if fondo.min()<235:   # hilo del color del fondo mezclado con el contorno: pasa a contorno
        cf=(fondo-fondo.mean())/np.linalg.norm(fondo-fondo.mean()); o=p.astype(float); o-=o.mean(2,keepdims=True); no=np.linalg.norm(o,axis=2)
        p[a&~binary_erosion(a,np.ones((3,3)))&(no>9)&((o@cf)>.9*no)]=(22,14,24)
    if w>FW: c0=max(0,min(w-FW,int(np.where(a.any(0))[0][[0,-1]].mean())-FW//2)); a,p,w=a[:,c0:c0+FW],p[:,c0:c0+FW],FW
    q=np.zeros((FH,FW,3),'uint8'); al=np.zeros((FH,FW),bool); yb=np.where(a.any(1))[0].max()+1; k=FH-1-yb; ox=(FW-w)//2
    sy=max(0,-k); al[k+sy:k+yb,ox:ox+w]=a[sy:yb]; q[k+sy:k+yb,ox:ox+w]=p[sy:yb]
    top=np.where(al.any(1))[0].min()
    if R is not None:
        # la cabeza: píxeles del retrato por dentro de la silueta. El corte sigue la barbilla y el pelo: donde los dos dibujos coinciden no se nota
        cor=X.get('corte',84); yy,xx=k+y,ox+x; q=limpia(q,al,4,.04,yy+cor) ; dentro=binary_erosion(al,np.ones((3,3)),1)
        Z0=np.zeros_like(al); Z0[max(0,yy):yy+cor,xx:xx+128]=True; Z0&=dentro
        RR=np.zeros_like(q); RR[max(0,yy):yy+128,xx:xx+128]=R[max(0,-yy):128]; dif=np.abs(RR.astype(int)-q.astype(int)).sum(2)
        ring=al&~binary_erosion(al,np.ones((3,3)),4); Z0&=~(ring&(dif>110))   # cerca del borde, si no coincide es fondo del retrato: se queda el dibujo
        Z0=binary_erosion(binary_dilation(Z0),border_value=1)&dentro
        for bx0,by0,bx1,by1 in X.get('no',[]): Z0[by0:by1,bx0:bx1]=False   # aquí se ve el fondo del retrato: se queda el dibujo
        q[Z0]=RR[Z0]
    else: q=limpia(q,al,4,.04,0)
    Z=np.zeros((FH,FW,4),'uint8'); Z[...,:3]=q; ext=binary_dilation(al)&~al; Z[...,3]=(al|ext)*255; Z[ext,:3]=(22,14,24)
    if X: Z[...,:3]=np.array(retocar('fig_'+i,Image.fromarray(Z[...,:3])).convert('RGB'))
    Z[~(al|ext)]=0
    from cadena import lista; r=next((x.get('retrato') for x in lista() if x['id']=='fig_'+i),None)
    if r: from piel import aclara; Z[...,:3]=aclara(r,Z[...,:3],al); Z[~(al|ext)]=0   # norma de piel por rango
    for hx,hy in X.get('hueco',[]):
        t=Z[...,:3].astype(int); G,_=label((np.abs(t-t[hy,hx]).max(2)<30)&(Z[...,3]>0))
        if G[hy,hx]: Z[G==G[hy,hx]]=0
    ca=al[top:top+50]; cx=int(np.median(np.where(ca)[1])); return Image.fromarray(Z),[clave(i),cx-FW//2,int(top)]
def todas(R):
    from cadena import est; ids=sorted(f[4:-4] for f in os.listdir('crudo') if f.startswith('fig_') and '.tmp' not in f and (os.environ.get('PRUEBA') or est(f[:-4])['paso']=='aprobado')); C=8; L=[]
    if not ids: return [],C
    H=Image.new('RGBA',(C*FW,(len(ids)+C-1)//C*FH))
    from multiprocessing import Pool   # son lentas: repartidas entre los núcleos
    with Pool(3) as Z: T=Z.map(figura,ids,chunksize=2)
    for n,(f,e) in enumerate(T): H.paste(f,(n%C*FW,n//C*FH)); L.append(e)
    H.save(R+'public/arte/figuras.webp',lossless=True,quality=100,method=6); return L,C
