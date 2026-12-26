import json,os; import numpy as np; from PIL import Image
h=lambda s:tuple(int(s[k:k+2],16) for k in(1,3,5))
def filas(A,C,x0,y0,F):
    for j,f in enumerate(F.strip('\n').split('\n')):
        for i,c in enumerate(f):
            if c not in ' .': A[y0+j,x0+i]=C[c]
def hazlo(i,sem,fn):
    A=np.array(Image.open(f'hecho_voto/{i}.{sem}.png').convert('RGB')); B=A.copy(); fn(B)
    P=[]; 
    for y,x in zip(*np.where((A!=B).any(2))):
        c='#%02x%02x%02x'%tuple(B[y,x])
        if P and P[-1][1]==y and P[-1][0]+P[-1][2]==x and P[-1][4]==c: P[-1][2]+=1
        else: P.append([int(x),int(y),1,1,c])
    os.makedirs('mano',exist_ok=True); Image.fromarray(B).save(f'mano/{i}.png'); json.dump({'pinta':P},open(f'ojos_d/{i}.json','w')); print(i,len(P))
def gen(A):
    s=tuple(A[48,72]); C={'K':h('#140c14'),'s':s,'d':h('#36465e'),'m':h('#6482a0'),'l':h('#a8c8d8'),'P':h('#0c0a14'),'H':h('#ffffff'),'W':h('#f6f2ec'),'g':h('#b8b4c0'),'b':h('#8a4a3c'),'n':h('#a85a48'),'r':h('#6a2a2c'),'t':h('#ffdcb8'),'q':h('#e8826a')}
    filas(A,C,64,38,'''
...KKKKKKKKK
.KKKgddddddK
KKKgWWdHPmdWK
.KKWWWmPPldWb
..bWWWmllmdWs
...bbbKKKKbss
sssssssssssss''')
    filas(A,C,82,39,'''
KKKKKKK
KKddddK
KWmHPmK
KWmPPlK
KWmllmK
sbKKKb.
snqqqq.
snsqqq.
ssnqqq.
ssnsqq.''')
    A[46:48,66]=C['t']; A[46,67]=C['t']; A[58,74:84]=C['r']; A[58,84]=C['b']
def dom(A):
    s=tuple(A[60,75]); C={'K':h('#140810'),'s':s,'d':h('#1c5a2a'),'m':h('#3c9a34'),'l':h('#8ae04a'),'P':h('#0a1410'),'H':h('#ffffff'),'W':h('#f8f4f0'),'g':h('#b0a8b4'),'b':h('#6a2618'),'n':h('#a04a24'),'t':h('#f2a468')}
    filas(A,C,59,52,'''
KKKKKdddddKKKK
.KKgdmmHHdgKK
..gWdPPHmdWKs
..WWdPPmldWss
..sWdmlllWWss
..ssWdlmdWsss
..ssbKKKbssss''')
    filas(A,C,80,54,'''
.KKKKKKKK
KKdddddgK
KdmmHHdWg
KdmPHmdWs
sdmPPldWs
ndllmmWWs
sKdlmdWss
nsKKKKsss
snsssssss
ssnssssss''')
    A[67:77,65:81]=s
    filas(A,C,64,67,'''
..K...............
.KKbb.............
..KKbbbb..........
...KWWWWbbbb......
....KWWWWWWWbbbK..
....bKWWWWWWWWK...
......bKWWWWWK....
........bKKKb.....''')
    q=h('#e8a814')
    for y in range(58,80):
        for x in range(76,90):
            c=A[y,x].astype(int)
            if c[0]>190 and 120<c[1]<200 and c[2]<50: A[y,x]=C['t']
def inv(A):
    s=tuple(A[60,70]); C={'K':h('#140c10'),'s':s,'d':h('#0c4a94'),'m':h('#1c8ae0'),'l':h('#5cd4ff'),'P':h('#081020'),'H':h('#ffffff'),'W':h('#f8f8fa'),'g':h('#bcc0d0'),'b':h('#9a5844'),'n':h('#8a4434'),'q':h('#f0a07c')}
    filas(A,C,62,53,'''
.KKgggWdddddKs
KgWWWWdmmHHdKs
KWWWWWdmPHmdKs
KWWWWWdmPPldKs
.KWWWWdlllmdKs
ssKWWWWdmdWKss
sssbbKKKKKbsss''')
    filas(A,C,84,50,'''
qqq.......
qq........
qKKKKKKK..
KKddddddK.
KWdmmHHdWK
KWdmPHmdWK
KWdmPPldWK
.KdlllmdWK
.KWdmdWWK.
.sKKKKKKs.
.sssssssss
.snsssssss
.ssnssssss
.ssnssssss
.sssn.....''')
    A[77,76:84]=C['q']; A[78:80,77:84]=s; A[76,77:80]=C['q']
S='71'
if __name__=='__main__': hazlo('heroe_general',71,gen); hazlo('heroe_domadora',71,dom); hazlo('heroe_inventor',71,inv)
