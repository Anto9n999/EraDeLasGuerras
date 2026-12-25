"""Medidas de las piezas, porque quien compone no puede oirlas.
  python3 medir.py sonido archivo.wav|mp3 ...            sonoridad, pico, silencios, reparto de graves y agudos, crecimiento, final
  python3 medir.py equilibrio CARPETA_WAV clave ...      melodia frente a acompanamiento, seccion a seccion (usa clave-pistas.npz)
  python3 medir.py parecido CARPETA_MP3                  cuanto se parecen entre si las canciones y las era-* (partitura y sonido)
  python3 medir.py chasquidos archivo.wav ...            saltos bruscos de una muestra a otra (golpes digitales)
  python3 medir.py dibujo archivo salida.png             espectrograma (necesita Pillow)"""
import sys, os, re, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
SR = 22050
def abre(p, sr=SR, ch=1): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', str(ch), '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
def ebur(p):
    t = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; t = t[t.rindex('Summary'):]
    return [float(re.search(k+r':\s+(-?[\d.]+)', t)[1]) for k in ('I', 'LRA', 'Peak')]
def espectro(x, n=2048, h=1024): w = np.hanning(n); return np.abs(np.fft.rfft(np.stack([x[i:i+n]*w for i in range(0, len(x)-n, h)]), axis=1))
def bandas(x):
    S = (espectro(x)**2).mean(0); f = np.fft.rfftfreq(2048, 1/SR); L = [30, 120, 300, 700, 1500, 3000, 6000, 11000]; e = np.array([S[(f >= a) & (f < b)].sum() for a, b in zip(L, L[1:])]); return 10*np.log10(e/e.sum())
def centro(x): S = espectro(x).mean(0); f = np.fft.rfftfreq(2048, 1/SR); return float((S*f).sum()/S.sum())
def sonido(ps):
    for p in ps:
        x = abre(p); I, R, P = ebur(p); q = SR//10; e = 20*np.log10(np.sqrt((x[:len(x)//q*q].reshape(-1, q)**2).mean(1))+1e-9); bajo = e < -48; r = mx = 0
        for b in bajo[3:-25]: r = r+1 if b else 0; mx = max(mx, r)
        k = SR*10; tr = [round(float(10*np.log10((x[i:i+k]**2).mean()+1e-9)), 0) for i in range(0, len(x)-k//2, k)]
        print(os.path.basename(p), f'{len(x)/SR:.0f} s | {I} LUFS, rango {R}, pico {P} dBTP | silencio mas largo {mx/10} s | centro {centro(x):.0f} Hz | bandas 30-120-300-700-1500-3000-6000-11000:', np.round(bandas(x)).astype(int).tolist(), '| cada 10 s', [int(t) for t in tr], '| saturadas', int((np.abs(abre(p, 44100, 2)) > .999).sum()), f'| primeros/ultimos 50 ms {20*np.log10(np.abs(x[:1100]).max()+1e-9):.0f}/{20*np.log10(np.abs(x[-1100:]).max()+1e-9):.0f} dB')
def equilibrio(car, claves):
    import importlib
    for c in claves:
        C, _ = importlib.import_module('canciones.'+c).cancion(); Z = np.load(f'{car}/{c}-pistas.npz'); sr = 44100/8; out = []
        for c0, n, nom in C.secs:
            a, b = int((C.seg(c0*C.U)+.25)*sr), int((C.seg((c0+n)*C.U)+.25)*sr); P = {k: float((Z[k][a:b].astype(np.float32)**2).mean()) for k in Z.files}; m = P.pop('mel'); s = sum(P.values()); out.append(f'{nom} {10*np.log10((m+1e-12)/(s+1e-12)):+.1f}')
        print(c, 'melodia sobre todo lo demas (dB):', ' | '.join(out))
def pulsos(x):
    S = np.log1p(200*espectro(x, 1024, 256)); d = np.maximum(0, np.diff(S, axis=0)).sum(1); d = d-np.convolve(d, np.ones(43)/43, 'same'); a = np.correlate(d, d, 'full')[len(d)-1:]; a = a/a[0]; return a[int(.12*SR/256):int(2.5*SR/256)]
def rasgos(x):
    S = espectro(x, 8192, 4096); f = np.fft.rfftfreq(8192, 1/SR); k = (f > 60) & (f < 4000); cl = np.round(12*np.log2(f[k]/440)).astype(int) % 12; H = np.stack([S[:, k][:, cl == i].sum(1) for i in range(12)], 1); H /= H.sum(1, keepdims=True)+1e-9
    T = H[:-6:3].T@H[6::3]; T = T/T.sum(); return dict(espectro=bandas(x), pulso=pulsos(x), armonia=T)
def cosc(a, b): a, b = a.ravel()-a.mean(), b.ravel()-b.mean(); return float((a@b)/np.sqrt((a@a)*(b@b)+1e-12))
def partituras():
    import importlib, cantar, componer; out = {}
    for c in cantar.lista():
        C, secs = importlib.import_module('canciones.'+c).cancion(); u = 60/C.upm; ac = []
        for S in secs: ac += [(__import__('orquesta').clase(n.split('/')[0][:2] if n[1:2] in '#b' and n[1:2] else n[0])) for l in S.ac for _, _, n in l]
        out['cancion-'+c] = ([[(d*u, m) for _, d, m, *_ in S.n] for S in secs], ac)
    for c in componer.P:
        d, T, N, nb, L = componer.componer(c); u = 60/d['v']/(3 if d['c'] == '6/8' else 2); ms = sorted([n for n in N if n[5] == 'mel'], key=lambda n: n[2]); bj = sorted([n for n in N if n[5] == 'bajo'], key=lambda n: n[2]); out['era-'+c] = ([[(n[3]*u, n[1]) for n in ms[:len(ms)//2]]], [n[1] % 12 for n in bj])
    return out
def trozos(o):
    fr, ac = o; I, R = set(), set()
    for F in fr:
        s = [b[1]-a[1] for a, b in zip(F, F[1:])]; r = [round(np.log2(b[0]/a[0])*2) for a, b in zip(F, F[1:])]; I |= {tuple(s[i:i+4]) for i in range(len(s)-3)}; R |= {tuple(r[i:i+5]) for i in range(len(r)-4)}
    p = [(b-a) % 12 for a, b in zip(ac, ac[1:]) if a != b]; return I, R, {tuple(p[i:i+3]) for i in range(len(p)-2)}
def parecido(car):
    P = {k: trozos(v) for k, v in partituras().items()}; A = {k: rasgos(abre(f'{car}/{k}.mp3')) for k in P if os.path.exists(f'{car}/{k}.mp3')}; can = [k for k in A if k.startswith('cancion')]; era = [k for k in A if k.startswith('era')]
    jac = lambda a, b: len(a & b)/max(1, min(len(a), len(b)))
    def par(a, b): return [jac(P[a][i], P[b][i]) for i in range(3)]+[cosc(A[a]['pulso'], A[b]['pulso']), cosc(A[a]['armonia'], A[b]['armonia']), float(np.sqrt(((A[a]['espectro']-A[b]['espectro'])**2).mean()))]
    print('columnas: dibujo de la melodia, ritmo, progresion (parte compartida, 0-1) | pulso, armonia (correlacion) | timbre (distancia en dB, mas = mas distinto)')
    for nom, g in (('canciones entre si', [(a, b) for i, a in enumerate(can) for b in can[i+1:]]), ('canciones con era-*', [(a, b) for a in can for b in era]), ('era-* entre si (referencia)', [(a, b) for i, a in enumerate(era) for b in era[i+1:]])):
        M = np.array([par(a, b) for a, b in g]); print(f'{nom}: media', np.round(M.mean(0), 2).tolist(), 'maximo', np.round(M.max(0), 2).tolist(), 'timbre minimo', round(float(M[:, 5].min()), 1)); j = int(np.argmax(M[:, :5].sum(1))); print('   la pareja mas parecida:', g[j], np.round(M[j], 2).tolist())
def dibujo(p, sal):
    from PIL import Image
    x = abre(p); S = 20*np.log10(espectro(x, 2048, max(512, len(x)//1600))+1e-6); f = np.fft.rfftfreq(2048, 1/SR); y = np.geomspace(45, 10500, 420); G = np.stack([S[:, min(len(f)-1, int(round(v*2048/SR)))] for v in y[::-1]]); m = G.max(); G = np.clip((G-m+72)/72, 0, 1)
    Image.fromarray((np.stack([np.clip(G*2.2-.4, 0, 1), np.clip(G*1.6-.7, 0, 1)*.9+G*.15, np.clip(.25+G*.5-G**3*.7, 0, 1)*(G > .02)], 2)*255).astype(np.uint8)).save(sal)
def chasquidos(ps):
    for p in ps:
        x = abre(p, 44100); d = np.abs(np.diff(x, 3)); n = len(d)//64; m = d[:n*64].reshape(n, 64); r = m.max(1)/(np.convolve(m.mean(1), np.ones(21)/21, 'same')+1e-5); k = np.nonzero((r > 40) & (m.max(1) > .03))[0]; print(os.path.basename(p), 'sospechas', len(k), [round(float(i*64/44100), 2) for i in k[:12]])
if __name__ == '__main__': o = sys.argv[1]; {'chasquidos': lambda: chasquidos(sys.argv[2:]), 'sonido': lambda: sonido(sys.argv[2:]), 'equilibrio': lambda: equilibrio(sys.argv[2], sys.argv[3:]), 'parecido': lambda: parecido(sys.argv[2]), 'dibujo': lambda: dibujo(*sys.argv[2:4])}[o]()
