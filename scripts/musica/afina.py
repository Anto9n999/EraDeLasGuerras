import wave,glob,os,re,json,numpy as np
B='D:/Creativicioneta/Musica_Era/muestras/';NN={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11};out={}
def lee(p):
    w=wave.open(p);n=w.getnframes();c=w.getnchannels();b=w.getsampwidth();d=w.readframes(n)
    if b==3:
        a=np.frombuffer(d,np.uint8).reshape(-1,3).astype(np.int32);x=((a[:,0]<<8)|(a[:,1]<<16)|(a[:,2]<<24)).astype(np.float32)/2**31
    elif b==2:x=np.frombuffer(d,np.int16)/32768.
    else: x=np.frombuffer(d,np.int32)/2.**31
    return x.reshape(-1,c),w.getframerate()
for ins in sorted(os.listdir(B)):
    L=[]
    for p in sorted(glob.glob(B+ins+'/*.wav')):
        x,sr=lee(p);m=x.mean(1);g=re.findall(r'_([A-G])(#?)(-?\d)',os.path.basename(p))
        if not g: print('sin nota',p);continue
        nom=NN[g[0][0]]+(1 if g[0][1] else 0)+12*(int(g[0][2])+1)
        e=np.abs(m);pk=e.max();ini=int(np.argmax(e>pk*.03));s=m[ini+int(.12*sr):ini+int(.12*sr)+32768]
        S=np.abs(np.fft.rfft(s*np.hanning(len(s)),262144));fr=np.arange(len(S))*sr/262144
        best=(-1,0)
        for mm in range(nom-26,nom+27,1):
            if mm<22 or mm>112: continue
            f0=440*2**((mm-69)/12);sc=0
            for h in range(1,7):
                lo,hi=np.searchsorted(fr,[f0*h*.972,f0*h*1.028])
                if hi>=len(S): break
                sc+=np.log(1e-6+S[lo:hi].max()/S.max())*(1/h)
            sc/=sum(1/h for h in range(1,7))
            if sc>best[0] or best[0]==-1: best=(sc,mm) if best[0]!=-1 or True else best
        # refina a la nota nominal respetando su clase
        cand=[nom-24,nom-12,nom,nom+12,nom+24];
        f0=440*2**((nom-69)/12);r=[]
        for o in cand:
            f=440*2**((o-69)/12);lo,hi=np.searchsorted(fr,[f*.97,f*1.03]);r.append(S[lo:hi].max()/S.max() if hi<len(S) and lo>3 else 0)
        # primera octava con energia clara = fundamental
        o=next(i for i,v in enumerate(r) if v>.12) if max(r)>.12 else 2
        f=440*2**((cand[o]-69)/12);lo,hi=np.searchsorted(fr,[f*.97,f*1.03]);pkf=fr[lo+np.argmax(S[lo:hi])]
        real=69+12*np.log2(pkf/440)
        L.append(dict(p=p,nom=nom,real=round(float(real),3),dur=round((len(m)-ini)/sr,2),ini=ini,pk=round(float(pk),3),sr=sr))
    out[ins]=L;print(ins,len(L),'desvio',[f"{l['nom']}:{l['real']-l['nom']:+.2f}/{l['dur']:.1f}s" for l in L])
json.dump(out,open(B+'../afinacion.json','w'))
