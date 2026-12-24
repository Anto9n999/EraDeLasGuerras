"""Marcos y placas del HUD en pixel art (se estiran por trozos con border-image). python scripts/arte/hud.py -> src/hud/*.png
Cada píxel del dibujo se ve a 2×2 en pantalla. Luz desde arriba a la izquierda, como los retratos."""
import os,random; from PIL import Image
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/hud'); H=lambda c:tuple(int(c[i:i+2],16) for i in(1,3,5))+(255,)
N,W0,W1,W2,W3=map(H,('#1c110b','#3a2416','#54351f','#6f4829','#8c6038'))   # contorno y madera
B0,B1,B2,B3,B4=map(H,('#5a3512','#9a6420','#d09a38','#f0cc68','#fff2b8'))  # latón
P0,P1,P2,P3=map(H,('#b99c6c','#d9c295','#ecdcb6','#f5e9cb'))              # pergamino
R0,R1,R2,R3=map(H,('#4a130c','#7c2416','#a83a20','#d0603a'))              # rojo
V=(0,0,0,0)
def lienzo(n,m=None,c=V): return Image.new('RGBA',(n,m or n),c)
def rect(i,x0,y0,x1,y1,c): i.paste(c,(x0,y0,x1+1,y1+1))
def caja(i,x0,y0,x1,y1,c): rect(i,x0,y0,x1,y0,c);rect(i,x0,y1,x1,y1,c);rect(i,x0,y0,x0,y1,c);rect(i,x1,y0,x1,y1,c)
def bisel(i,x0,y0,x1,y1,l,s): caja(i,x0,y0,x1,y1,s); rect(i,x0,y0,x1-1,y0,l); rect(i,x0,y0,x0,y1-1,l)
def quita(i,L):
    n,m=i.size
    for x,y in L:
        for a,b in((x,y),(n-1-x,y),(x,m-1-y),(n-1-x,m-1-y)): i.putpixel((a,b),V)
def espejo(i,f,k):  # f(poner) dibuja la esquina de arriba a la izquierda y se copia a las otras (los brillos no se giran)
    n,m=i.size
    for (x,y),c in f.items():
        for a,b in((x,y),(n-1-x,y),(x,m-1-y),(n-1-x,m-1-y)): i.putpixel((a,b),c)
def cantonera(t):   # chapa de latón con remache, t píxeles de lado
    E={}
    for y in range(t):
        for x in range(t):
            if x+y>t+1: continue
            c=B2
            if x==0 or y==0: c=N
            elif x+y>=t: c=N if x+y>t else B0
            elif x==1 or y==1: c=B3
            E[(x,y)]=c
    for x,y,c in((3,3,B4),(4,3,B1),(3,4,B1),(4,4,B0)): E[(x,y)]=c
    return E
def marco(nom,dentro,sombra,grande=True):
    n=28; i=lienzo(n,c=dentro); caja(i,0,0,n-1,n-1,N); bisel(i,1,1,n-2,n-2,W3,W1); caja(i,2,2,n-3,n-3,W2); bisel(i,3,3,n-4,n-4,W1,W2); caja(i,4,4,n-5,n-5,N); bisel(i,5,5,n-6,n-6,sombra,dentro)
    espejo(i,cantonera(9 if grande else 7),0); quita(i,[(0,0),(1,0),(0,1)]); espejo(i,{(1,1):N},0); i.save(f'{S}/{nom}.png')
def placa(nom,fondo,luz,som,borde):   # hundida: casillas de recursos
    n=12; i=lienzo(n,c=fondo); caja(i,0,0,n-1,n-1,N); bisel(i,1,1,n-2,n-2,borde[0],borde[1]); bisel(i,2,2,n-3,n-3,som,luz); quita(i,[(0,0)]); i.save(f'{S}/{nom}.png')
def boton(nom,c0,c1,c2,c3,hund=False):  # en relieve, con canto abajo
    n=16; i=lienzo(n,c=c1); caja(i,0,0,n-1,n-1,N)
    if hund: rect(i,1,1,n-2,2,c0); rect(i,1,1,1,n-2,c0)
    else: rect(i,1,1,n-2,1,c3); rect(i,1,2,1,n-4,c2); rect(i,1,n-3,n-2,n-2,c0); rect(i,n-2,2,n-2,n-4,c0)
    quita(i,[(0,0)]); espejo(i,{(1,1):N if hund else c2},0); i.save(f'{S}/{nom}.png')
def madera(nom,w,h,tablas,azar):  # tabla corrida que se repite a lo ancho
    r=random.Random(azar); i=lienzo(w,h,W1); a=h//tablas
    for t in range(tablas):
        y=t*a; rect(i,0,y,w-1,y,W2); rect(i,0,y+a-1,w-1,y+a-1,N if t<tablas-1 else W0)
        for _ in range(w//9):
            x,yy,l=r.randrange(w),y+r.randrange(2,a-1),r.randrange(4,16); c=r.choice((W0,W0,W2))
            for k in range(l): i.putpixel(((x+k)%w,yy),c)
        x=r.randrange(w-3); rect(i,x,y,x,y+a-1,N); rect(i,x+1,y+1,x+1,y+a-2,W2)
        for q in(-3,4): i.putpixel(((x+q)%w,y+a//2),B1)
    i.save(f'{S}/{nom}.png')
def filete():  # remate de latón bajo la barra de arriba
    i=lienzo(24,4,B2); rect(i,0,0,23,0,B3); rect(i,0,2,23,2,B1); rect(i,0,3,23,3,N); rect(i,11,0,12,1,B4); rect(i,10,1,10,2,B0); rect(i,13,1,13,2,B0); i.save(f'{S}/filete.png')
def pergamino():
    r=random.Random(3); i=lienzo(64,64,P3)
    for _ in range(70):
        x,y,l=r.randrange(64),r.randrange(64),r.randrange(1,5)
        for k in range(l): i.putpixel(((x+k)%64,y),r.choice((P2,P2,H('#faf1d8'))))
    i.save(f'{S}/pergamino.png')
def cinta():   # cinta roja de los títulos
    n=24; i=lienzo(n,14,R2); rect(i,0,0,n-1,0,N); rect(i,0,13,n-1,13,N); rect(i,0,1,n-1,1,R3); rect(i,0,2,n-1,2,B2); rect(i,0,11,n-1,11,B1); rect(i,0,12,n-1,12,R1)
    for y in range(14):
        k=min(y,13-y)//2
        for x in range(k): i.putpixel((x,y),V); i.putpixel((n-1-x,y),V)
        i.putpixel((k,y),N); i.putpixel((n-1-k,y),N)
    i.save(f'{S}/cinta.png')
def casilla(nom,fondo,som,luz,borde,remate=None):   # hueco de la mochila: borde de madera, fondo hundido; `remate`: esquinas de latón (la elegida)
    n=20; i=lienzo(n,c=fondo); caja(i,0,0,n-1,n-1,N); bisel(i,1,1,n-2,n-2,borde[0],borde[1]); caja(i,2,2,n-3,n-3,N); bisel(i,3,3,n-4,n-4,som,luz)
    quita(i,[(0,0)])
    if remate: espejo(i,{(1,1):remate[1],(2,1):remate[1],(1,2):remate[1],(2,2):remate[0],(3,2):remate[0],(2,3):remate[0],(3,3):N},0)
    i.save(f'{S}/{nom}.png')
def barra():   # canal de las barras de progreso (el relleno lo pone el CSS por dentro)
    n=10; i=lienzo(n,c=H('#2a1a11')); caja(i,0,0,n-1,n-1,N); bisel(i,1,1,n-2,n-2,W1,W3); caja(i,2,2,n-3,n-3,N); quita(i,[(0,0)]); i.save(f'{S}/barra.png')
def rombo():   # remate de los títulos de apartado
    i=lienzo(9,9)
    for y in range(9):
        k=4-abs(y-4)
        for x in range(4-k,5+k): i.putpixel((x,y),N if x in(4-k,4+k) else B3 if x+y<8 else B1)
    i.putpixel((4,4),B4); i.save(f'{S}/rombo.png')
if __name__=='__main__':
    os.makedirs(S,exist_ok=True); marco('marco',P3,P1); marco('marco_osc',W0,N); marco('marco_chico',P3,P1,False)
    placa('placa',H('#2a1a11'),W1,N,(W3,W0)); placa('placa_clara',P2,H('#fdf6e0'),P0,(P0,P0))
    boton('boton',P0,P2,H('#fdf6e0'),H('#fffdf2')); boton('boton_mad',W0,W2,W3,H('#b07c48')); boton('boton_rojo',R0,R2,R3,H('#f08a5a')); boton('boton_rojo_h',R0,R1,R1,R1,True); boton('boton_lat',B0,B2,B3,B4)
    madera('madera',96,24,2,7); filete(); pergamino(); cinta()
    casilla('casilla',H('#dcc798'),P0,P2,(W3,W1)); casilla('casilla_sel',H('#f7ecc8'),B2,H('#fffdf2'),(B3,B1),(B2,B4)); casilla('casilla_no',H('#cdb98e'),H('#bda678'),H('#d6c49c'),(W2,W1)); barra(); rombo()
