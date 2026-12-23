"""Junta las capas del Rey: python rey_hoja.py  -> rey_hoja.npz (capas) y h.png (pruebas teñidas). Con --juego escribe public/arte/rey.webp y arteIndice.json."""
import os,sys,json,hashlib
from rey import *
import rey
from scipy.ndimage import median_filter
_z=rey.zonas
def zonas(A):
    """zonas() afinado: calva entera, cuello siempre piel y motas sueltas dentro del pelo pasadas a pelo."""
    pelo,ropa,piel=_z(A); r,g,b=A[...,0],A[...,1],A[...,2]; l=lum(A); yy,xx=np.mgrid[:128,:128]
    pelo=pelo&((yy<66)|(r<b*.35))
    if pelo[:34].sum()<60:   # calvo: la cabeza es lo que queda entre los dos bordes oscuros de cada fila
        osc=l<80; L=np.full(128,np.nan); Q=L.copy(); y0=min(np.where(osc[:20,56:74].any(1))[0])
        for y in range(y0,46):
            q=np.where(osc[y,36:98])[0]+36
            if len(q) and q[0]<62: L[y]=q[0]
            if len(q) and q[-1]>68: Q[y]=q[-1]
        k=np.arange(128)
        for V in(L,Q): m=~np.isnan(V); V[:]=np.interp(k,k[m],V[m])
        L=np.minimum.accumulate(median_filter(L,5)); Q=np.maximum.accumulate(median_filter(Q,5))
        den=(yy>y0)&(yy<46)&(xx>L[:,None])&(xx<Q[:,None]); piel[:46]=False; piel|=den&(l>60)&~pelo
    if CUELLO is not None: piel|=CUELLO&(r>g+8)&(r-b>20)&(r>60)&~pelo&~ropa
    roja=(r>g*1.6)&(r>b*1.25)&(r>70)&~pelo&~ropa&(yy>26)&(yy<72)&(xx>38)&(xx<96)
    if CUELLO is not None and not CORONA: piel|=roja
    hue=binary_fill_holes(pelo)&~pelo; H,n=label(hue); t=np.bincount(H.ravel())
    for k in range(1,n+1):
        if t[k]<14: pelo=pelo|((H==k)&(l>60))
    return pelo,ropa&~pelo,piel&~pelo
CUELLO=None; CORONA=False; rey.zonas=zonas
def motas(O,A):
    p,q,z=zonas(A); s=~p&~q&~z&(lum(A)>70); H,n=label(s); t=np.bincount(H.ravel())
    for k in range(1,n+1):
        if t[k]<=2:
            for y,x in zip(*np.where(H==k)):
                if 28<y<72 and 40<x<92: O[y,x]=O[y+1,x]
    return O
def borde(O,A):
    """Contorno oscuro sin huecos alrededor del pelo (y de la calva)."""
    pelo,_,piel=zonas(A); l=lum(A); H,n=label(pelo,np.ones((3,3))); t=np.bincount(H.ravel()); t[0]=0; fig=(t[H]>60)|(piel&(np.arange(128)[:,None]<46)); luz=(l>75)&~pelo&~piel; v=np.zeros_like(luz); v[1:]|=luz[:-1]; v[:-1]|=luz[1:]; v[:,1:]|=luz[:,:-1]; v[:,:-1]|=luz[:,1:]
    O[fig&v]=(14,8,12); return O
A=abre(BASE); pe,ro,pi=zonas(A); CUELLO=pi.copy(); CUELLO[:70]=False; CUELLO=binary_dilation(CUELLO,iterations=2); l=lum(A); ref={'pelo':np.median(l[pe]),'ropa':np.median(l[ro]),'piel':np.percentile(l[pi],60)}
hay=lambda i:os.path.exists(f'crudo/{i}.png')
def refpelo(B):
    p=zonas(B)[0]; return {**ref,'pelo':float(np.median(lum(B)[p]))} if p.sum()>400 else ref
C={}
for n,i in PEI.items():
    if hay(i): B=abre(i); O=ojos(motas(borde(codifica(B,refpelo(B)),B),B)); C['pelo:'+n]=np.dstack([O,np.full((128,128),255)])
def sobre(i,caja,metal=False,**k):
    global CORONA; CORONA=metal; B=abre(i); m=capa(A,B,caja,**k); met=None; pelo,_,_=zonas(B)
    if metal:
        r,g,b=B[...,0],B[...,1],B[...,2]; fondo=(b>=85)&(r>150)&(g<238); m&=~pelo&~fondo; L,n=label(m); t=np.bincount(L.ravel()); t[0]=0; m=L==t.argmax()
        gema=(g<r*.3)&(r>90); met=m&~gema&(lum(B)>34); ref['metal']=np.percentile(lum(B)[met],55); O=B.copy(); O[met]=0
        v=np.clip(np.round(128*lum(B)[met]/ref['metal']),1,255).astype(int); O[...,1][met]=v; O[...,2][met]=v; Z=vacia(); Z[m]=np.dstack([O,np.full((128,128),255)])[m]; CORONA=False; return Z
    p=zonas(B)[0]&m; O=codifica(B,{**ref,'pelo':float(np.median(lum(B)[p]))*1.04} if p.sum()>60 else ref,met); CORONA=False; Z=vacia(); Z[m]=np.dstack([O,np.full((128,128),255)])[m]; return Z
for n in('barba','bigote','perilla','larga'):
    if hay('rey_'+n): C['barba:'+n]=sobre('rey_'+n,(36,59 if n=='larga' else 50,88 if n=='larga' else 96,128 if n=='larga' else 98))
if hay('rey_corona'): C['corona']=sobre('rey_corona',(26,0,102,44),True)
def pieza(i,cajas,vale,cierra=1):
    """Complemento con sus colores tal cual (no se tiñe): solo lo que cambia, dentro de sus cajas y con sus colores."""
    B=abre(i); r,g,b=B[...,0],B[...,1],B[...,2]; Z=vacia()
    for cj in cajas:
        x0,y0,x1,y1=cj; D=np.abs(B-A).max(2)>30; q=np.zeros_like(D); q[y0:y1,x0:x1]=True; m=D&q&vale(r,g,b)
        m=binary_fill_holes(binary_closing(np.pad(m,3,mode='edge'),iterations=cierra)[3:-3,3:-3])&q&(vale(r,g,b)|(lum(B)<40)); 
        if 'parche' not in i: m&=binary_dilation(m&(lum(B)>60),np.ones((3,3)))
        L,n=label(m,np.ones((3,3))); t=np.bincount(L.ravel()); t[0]=0; m=L==t.argmax(); Z[m]=np.dstack([B,np.full((128,128),255)])[m]
    return Z
nopelo=lambda r,g,b:~((b>r*1.35)&(b>40))
C['comp:diadema']=pieza('rey_diadema',[(34,26,96,45)],lambda r,g,b:((abs(r-b)<75)&(abs(r-g)<40)&(r>90)&(b>=r-22))|((g>150)&(b>170)&(r<g-40)&(g>b*.86)))
C['comp:cuernos']=pieza('rey_cuernos',[(24,0,48,36),(72,0,106,36)],lambda r,g,b:nopelo(r,g,b)&~((r>g*1.75)&(r>150)))
C['comp:parche']=pieza('rey_parche',[(58,36,86,57)],lambda r,g,b:(r<62)&(g<62)&(b<62))
C['comp:gafas']=pieza('rey_gafas',[(38,35,61,60),(61,35,86,60)],lambda r,g,b:nopelo(r,g,b)&~((r>200)&(b>60)&(b<g)&(g<r*.93))&~((r>g*1.9)&(r>85)))
C['comp:cuernos'][29:37,28:41]=0; C['comp:cuernos'][33:,72:]=0
for x in range(56,66):
    for y,q in((44,(96,58,14)),(45,(214,150,40)),(46,(96,58,14))):
        if C['comp:gafas'][y,x,3]==0: C['comp:gafas'][y,x]=(*q,255)
C['comp:pendiente']=pendiente()
r=C['pelo:calvo'] if 'pelo:calvo' in C else C['pelo:corto']; cara=(r[...,1]<=1)&(r[...,0]==r[...,2])&(r[...,0]>0)
for n,Z in marcas(cara).items(): C['marca:'+n]=Z
np.savez('rey_hoja.npz',**C); print({k:int((v[...,3]>0).sum()) for k,v in C.items()})
def junta(*c):
    D=C[c[0]][...,:3].copy()
    for n in c[1:]:
        if n in C: D=pon(D,C[n])
    return D
if __name__=='__main__':
    P=[(('pelo:corto','corona'),{}),(('pelo:largo','barba:barba','corona'),dict(pelo='#d8b060',ropa='#2a4a8a')),(('pelo:rizado','marca:pecas','corona'),dict(pelo='#c8502a',ropa='#2a7a4a')),(('pelo:coleta','barba:bigote','marca:cicatriz','corona'),dict(pelo='#1e1a22',ropa='#5a2a7a')),(('pelo:calvo','barba:perilla','comp:pendiente'),dict(piel='#8a5a3a',ropa='#3a3a44')),(('pelo:corto','barba:larga','comp:parche'),dict(pelo='#d8d8de')),(('pelo:largo','comp:diadema','marca:escamas'),dict(pelo='#e8e8f0',piel='#e8b890')),(('pelo:rizado','comp:gafas','marca:pintura'),dict(pelo='#3a2416',piel='#6a4028')),(('pelo:calvo','comp:cuernos','barba:barba'),dict(pelo='#6a2a1a'))]
    o=Image.new('RGB',(5*388,2*388))
    for k,(c,t) in enumerate(P): o.paste(prueba(junta(*c),**t).resize((384,384),0),(k%5*388,k//5*388))
    o.save('h.png')
    if '--juego' in sys.argv:
        N=list(C); H=np.zeros((-(-len(N)//8)*128,1024,4),'uint8')
        for k,n in enumerate(N): H[k//8*128:k//8*128+128,k%8*128:k%8*128+128]=C[n].clip(0,255)
        f=R+'public/arte/rey.webp'; Image.fromarray(H,'RGBA').save(f,lossless=True,exact=True,method=6); j=R+'src/render/arteIndice.json'; d=json.load(open(j)); d['rey']=N; d['vr']=hashlib.md5(open(f,'rb').read()).hexdigest()[:8]; json.dump(d,open(j,'w'),ensure_ascii=False,separators=(',',':')); print(os.path.getsize(f)//1024,'KB')
