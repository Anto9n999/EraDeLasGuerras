import sys,json,os; import numpy as np; from PIL import Image; from mano import h,filas
def hazlo(i,src,fn):
    A=np.array(Image.open(f'hecho_esc/{src}.png').convert('RGB')); B=A.copy(); fn(B); P=[]
    for y,x in zip(*np.where((A!=B).any(2))):
        c='#%02x%02x%02x'%tuple(B[y,x])
        if P and P[-1][1]==y and P[-1][0]+P[-1][2]==x and P[-1][4]==c: P[-1][2]+=1
        else: P.append([int(x),int(y),1,1,c])
    os.makedirs('mano',exist_ok=True); Image.fromarray(B).save(f'mano/{i}.png'); json.dump({'pinta':P},open(f'ojos_d/{i}.json','w')); print(i,len(P))
BASE={'K':h('#120a10'),'W':h('#ffffff'),'H':h('#ffffff'),'P':h('#0a0810'),'k':h('#3a2018')}
def pal(A,x,y,iris,som,**k): return {**BASE,'s':tuple(int(v) for v in A[y,x]),'d':h(iris),'b':h(som),**{a:h(b) for a,b in k.items()}}
def mar(A):
    C=pal(A,318,58,'#3a7a6a','#e09870',s='#fcc090',r='#8a3430',l='#e07060')
    filas(A,C,316,55,'''
sssssssss
sKKKsssss
s.KKKKKss
ssKdHWKKs
sssdPWbss
sssdPbsss
sssssssss''')
    A[70,315:320]=C['r']; A[69,320]=C['r']; A[71,315:318]=C['l']; A[72,316:318]=C['l']
    C=pal(A,252,45,'#5a3a24','#d07850')
    filas(A,C,256,45,'''
sKKKKs
KKWWdK
sbWdPb
ssbbss''')
    # cuello cerrado
    B=h('#ffffff'); G=h('#dcd4dc'); Z=A[82:110,300:340].astype(int); m=(Z[...,0]>195)&(Z[...,0]>Z[...,2]+35)&(Z[...,1]>120); yy,xx=np.mgrid[82:110,300:340]; m&=(xx+yy>413); Z[m]=B; A[82:110,300:340]=Z
def pueblo(A):
    C=pal(A,312,67,'#5a3a24','#d89a78',r='#8a3430',l='#d86a5a')
    filas(A,C,307,61,'''
ssssssss
sKKKssss
ssdKKKKs
ssdPHWKs
sssdPbss
ssssssss''')
    A[73,305:312]=C['r']; A[72,312]=C['r']; A[74,305:310]=C['W']; A[74,310]=C['r']; A[75,306:310]=C['l']
    C=pal(A,263,50,'#5a3a24','#c87850')
    filas(A,C,266,48,'''
bKKKKK
ssWWdK
ssbdPs
sssbbs''')
def norte(A):
    C=pal(A,322,68,'#3a78c8','#e0a088',r='#8a3430',l='#d86a5a')
    filas(A,C,313,56,'''
sKKKKKss
sssssKKs
sKKKssss
ssKKKKKs
sssdHWKK
sssdPWbs
sssdPWss
ssssbbss''')
    A[71,311:318]=C['r']; A[70,318]=C['r']; A[72,312:316]=C['W']; A[72,316]=C['r']; A[73,312:315]=C['l']; A[74,312]=C['s']
    C=pal(A,254,50,'#5a3a24','#c87850',t='#fca888')
    filas(A,C,257,46,'''
sKKKKKKt
ssKWWdKt
sssWWdPt
ssssbbtt''')
    R=[h(c) for c in('#4a2410','#8a5418','#c88a24','#f2bc3a','#ffe07a','#fff4c0')]
    for y in range(12,36):
        for x in range(224,270):
            if y>35-(x-236)*.26: continue
            r,g,b=(int(v) for v in A[y,x]); L=.3*r+.59*g+.11*b
            if r>b+18 and L>45: A[y,x]=R[min(5,int((L-45)/33))]
def arcana(A):
    # piel y pelo de Aelira como en su retrato
    piel=[('#ffe0c0','#d4dcfa'),('#ffa888','#a8b0ea')]
    pel=[h(c) for c in('#231a4a','#4a3c86','#7468b4','#9c90d2','#c0b6ea','#e0daf8')]
    for y in range(40,172):
        for x in range(319,404):
            r,g,b=(int(v) for v in A[y,x]); L=.3*r+.59*g+.11*b; mx=max(r,g,b)
            if y<125 and r>195 and g>150 and b<215 and r>b+25: A[y,x]=h('#d4dcfa') if L>200 else h('#b0b8ee')
            elif y<125 and r>190 and 80<g<190 and b<150: A[y,x]=h('#a4a4e2') if L>150 else h('#8a84cc')
            elif y>=43 and b>r and r>g+18 and L<175 and (x>333+max(0,(y-92))*.95 or y<92) and not(y<67 and r>240): 
                A[y,x]=pel[min(5,int(L/26))]
            elif L<150 and abs(r-g)<45 and r>b+20 and y<110: A[y,x]=h('#8a84cc')
    for y in range(112,172):
        for x in range(int(343+(y-118)*.8),404):
            r,g,b=(int(v) for v in A[y,x]); L=.3*r+.59*g+.11*b
            if b>r and r>g+18 and L<70: A[y,x]=pel[1] if L<30 else pel[2]
    for y in range(114,140):
        for x in range(300,312):
            r,g,b=(int(v) for v in A[y,x])
            if r>190 and r>b+40: A[y,x]=h('#d4dcfa') if g>190 else h('#a4a4e2')
    C=pal(A,330,75,'#8a4aff','#a4a4e2',s='#d4dcfa',r='#7a3a7a',l='#c07ac0',m='#5a2ac0')
    filas(A,C,325,60,'''
sKKsss
sKKKKss
ssKKKKKs
sss..KKKs
ssmdKKKKs
ssmdHWWKs
ssmPPWWKs
sssmPWbss
sssssbsss''')
    A[74,323:327]=C['r']; A[73,327]=C['r']; A[75,323:325]=C['l']
    # escote cerrado: tela blanca
    for y in range(92,122):
        for x in range(306,345):
            r,g,b=(int(v) for v in A[y,x])
            if (r,g,b)==h('#d4dcfa') or (r,g,b)==h('#b0b8ee') or (r,g,b)==h('#a4a4e2'): A[y,x]=h('#f4eeff') if (r,g,b)==h('#d4dcfa') else h('#d0c4ee')
    # Rey
    C=pal(A,272,55,'#5a3a24','#d07850')
    filas(A,C,277,49,'''
sssKKKs
ssKKKKKs
ssWWWdKs
sssWWdPs
ssssbbss''')
    A[47:49,278]=C['k']
    # cuerno del unicornio: de la frente hacia arriba, en espiral, con contorno
    L=h('#fff2c0'); M=h('#f2c860'); O=h('#8a5a3a')
    for t in np.linspace(0,1,140):
        cx=217+t*12; cy=52-t*31; w=2.9*(1-t)+.25
        for dx in np.arange(-w-1.2,w+1.3,.4):
            X=int(round(cx+dx*.93)); Y=int(round(cy+dx*.36))
            if abs(dx)>w: 
                if tuple(A[Y,X]) not in(L,M): A[Y,X]=O
            else: A[Y,X]=M if (int((52-Y)+ (X-217)*.9)//3)%2 else L
def capilla(A):
    C=pal(A,330,80,'#5a3420','#e09880',s='#ffc8a8',r='#8a3430',l='#e07868',n='#4a201c')
    filas(A,C,324,66,'''
sssssss
sKKKKss
ssKKKKKK
ssdHWWKKK
ssdPWWbs
ssdPbbs''')
    A[81,325:329]=C['r']; A[80,329]=C['r']; A[82,326:329]=C['l']; A[82,325]=C['n']; A[79:81,325]=C['n']; A[83:86,326]=C['n']; A[83:86,325]=A[84,323]
    C=pal(A,232,60,'#5a3420','#d07850')
    filas(A,C,237,59,'''
sssKKK
sKKKKK
ssWWdK
ssWdP
ssbbs''')
    k=h('#2a1414'); t=h('#ffdcb8')   # perfil del Rey: el contorno de la nariz se perdía sobre la vidriera
    for y,a,b in((62,242,243),(63,242,244),(64,242,244),(65,243,245),(66,243,245),(67,243,246),(68,243,246),(69,243,246)): A[y,a:b]=t
    for x,y in((243,50),(243,51),(243,52),(243,53),(243,54),(243,55),(243,60),(243,61),(243,62),(244,63),(244,64),(245,65),(245,66),(246,67),(246,68),(246,69)): A[y,x]=k
    for y in range(75,88):
        for x in range(233,245):
            r,g,b=(int(v) for v in A[y,x])
            if r>170 and 90<g<170 and b<50: A[y,x]=h('#8a5030')
F={'esc_boda':('esc_boda.71c',capilla),'esc_boda_mar':('esc_boda_mar.71b',mar),'esc_boda_pueblo':('esc_boda_pueblo.71b',pueblo),'esc_boda_norte':('esc_boda_norte.71b',norte),'esc_boda_arcana':('esc_boda_arcana.71',arcana)}
if __name__=='__main__':
    for k in sys.argv[1:] or F: hazlo(k,*F[k])
    r=Image.new('RGB',(1152,928))
    for n,(k,b) in enumerate([('esc_boda_mar',(216,10,360,126)),('esc_boda_pueblo',(216,10,360,126)),('esc_boda_norte',(216,10,360,126)),('esc_boda_arcana',(196,14,340+40,130))]):
        c=Image.open(f'mano/{k}.png').crop(b); c=c.resize((c.width*(4 if n<3 else 3),c.height*(4 if n<3 else 3)),0); r.paste(c,(n%2*580,n//2*464))
    r.save('../bm.png')
