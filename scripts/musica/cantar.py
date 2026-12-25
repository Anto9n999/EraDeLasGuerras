"""Canciones del juego: letra -> melodia -> arreglo -> sonido.
  python3 cantar.py revisa [clave...]                         comprueba la partitura (sin sonido)
  python3 cantar.py letra clave                               ensena silabas y notas
  python3 cantar.py toca VSCO indice.json CARPETA clave...    escribe los WAV
  python3 cantar.py mp3 CARPETA_WAV CARPETA_MP3 clave...      los pasa a cancion-<clave>.mp3 y dice su FUERTE       Leer LEEME.md."""
import sys, os, wave, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import orquesta as O
from estudio import ficha
def lista(): return sorted(f[:-3] for f in os.listdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'canciones')) if f.endswith('.py') and f[0] != '_')
def nombre(m): return 'do do# re re# mi fa fa# sol sol# la la# si'.split()[m % 12]+str(m//12-1)
def prosodia(C, secs):
    """Tonicas que caen en tiempo fuerte, o son mas largas o mas altas que la silaba de antes y la de despues; atonas metidas en el primer tiempo."""
    ok = n = 0; mal = []; dobles = 0; at = 0
    for S in secs:
        for i, (z, t, d, m, k) in enumerate(S.sil):
            if z[0] == '*':
                n += 1; an = S.sil[i-1] if i else None; de = S.sil[i+1] if i+1 < len(S.sil) else None
                if t % C.U in C.fuertes or (not an or d > an[2]) and (not de or d >= de[2]) or (not an or m > an[3]) and (not de or m > de[3]): ok += 1
                else: mal.append((z, t))
            elif t % C.U == 0 and d >= 1.99 and len(z) > 1: at += 1
    return ok, n, mal, at
def revisa(clave):
    M = importlib.import_module('canciones.'+clave); C, secs = M.cancion(); av = []
    dur = C.seg(C.nc*C.U); ok, n, mal, at = prosodia(C, secs)
    mel = [q for q in C.N if q['papel'] == 'mel' and q['m']]
    # la melodia cantada: ambito, saltos, y notas largas o fuertes dentro del acorde
    amb = [(min(x[2] for x in S.n), max(x[2] for x in S.n)) for S in secs]; salt = []; fuera = tot = 0; feas = []
    for S in secs:
        for a, b in zip(S.n, S.n[1:]):
            if b[0]-(a[0]+a[1]) < 1 and (abs(a[2]-b[2]) > 9 or abs(a[2]-b[2]) in (6,)): salt.append((O.limpia(S.versos[0][0])[:12], nombre(a[2]), nombre(b[2]), a[0]))
        for t, d, m, *_ in S.n:
            if t >= 0 and (t % C.U in C.fuertes or d >= 2):
                tot += 1; ac = C.acorde_en(S.ac, t)
                if m % 12 not in O.acorde(ac)[1]: fuera += 1; feas.append((nombre(m), ac, t))
    # registro
    reg = []
    for q in C.N:
        if q['m']:
            lo, hi = ficha(q['ins'])[6:8]
            if not lo <= q['m'] <= hi: reg.append((q['ins'], nombre(q['m']), round(q['t']/C.U, 1)))
    # choques: medio tono (o septima mayor, novena menor) sonando juntos mas de .18 s
    A = sorted([q for q in C.N if q['m'] and q['ins'] != 'timbal'], key=lambda q: q['t']); ch = {}
    pul = lambda q: q['ins'].endswith(('_c', '_p')) or q['ins'] in ('marimba', 'xilofono', 'laud', 'tubo', 'yunquet', 'clave', 'baston', 'kalimba', 'mbira', 'balafon', 'fm', 'citara', 'arpa_f')
    fin = lambda q: min(C.seg(q['t']+q['d']), C.seg(q['t'])+(.3 if pul(q) else 9))
    for i, a in enumerate(A):
        for b in A[i+1:]:
            if b['t'] >= a['t']+a['d']: 
                if b['t'] > a['t']+3*C.U: break
                continue
            iv = abs(a['m']-b['m']); s = min(fin(a), fin(b))-C.seg(b['t'])
            if iv in (1, 11, 13) and s > .18: k = (int(b['t']//C.U)); ch.setdefault(k, []).append((a['ins'], nombre(a['m']), b['ins'], nombre(b['m']), round(s, 2)))
    # huecos: medio segundo sin ninguna nota
    ev = sorted((C.seg(q['t']), C.seg(q['t']+max(q['d'], 1))) for q in C.N); hueco = []; h = 0
    for a, b in ev:
        if a-h > 1.2: hueco.append((round(h, 1), round(a, 1)))
        h = max(h, b)
    print(f'== {clave}: {C.titulo} | {C.nc} compases, {dur:.0f} s, {len(C.N)} notas | tonicas bien puestas {ok}/{n} {mal[:5]} | ambito {[nombre(a)+"-"+nombre(b) for a, b in amb]}')
    print('   saltos raros', salt[:6], '| fuera del acorde', f'{fuera}/{tot}', feas[:12]); print('   fuera de registro', len(reg), reg[:6], '| huecos', hueco, '| choques', sum(map(len, ch.values())), 'en', len(ch), 'compases', {k: v[0] for k, v in list(ch.items())[:14]})
    return C, secs
def graba(x, p):
    w = wave.open(p, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(O.SR); w.writeframes((np.clip(x, -1, 1)*32767).astype('<i2').tobytes()); w.close()
def toca(clave, raiz, ind, car):
    C, _ = importlib.import_module('canciones.'+clave).cancion(); y, pistas, inf, rep = getattr(C, 'tocar', lambda *a: O.tocar(C, *a))(raiz, ind)
    k = np.sqrt(np.convolve((y**2).mean(1), np.ones(2205)/2205, 'same')); fin = min(len(y), int(np.nonzero(k > 10**(-58/20))[0][-1])+int(.15*O.SR)); y = y[:fin].copy(); n = int(.4*O.SR); y[-n:] *= np.linspace(1, 0, n)[:, None]
    graba(y*.89, f'{car}/{clave}.wav'); np.savez_compressed(f'{car}/{clave}-pistas.npz', **{p: O.pesoK(x[:fin].mean(1))[::8].astype(np.float16) for p, x in pistas.items()})
    print(clave, f'{fin/O.SR:.1f} s', 'ajuste de pistas', inf, {i: v[0] if isinstance(v, list) else round(v) for i, v in rep.items()}, flush=True)
def tramos(clave, M):
    if 'cambia' not in M: return ''
    C = importlib.import_module('canciones.'+clave).cancion()[0]; l = M['cambia'] if isinstance(M['cambia'][0], tuple) else (M['cambia'],)
    return f', TRAMOS {[[round(C.seg(c*C.U)+.25, 1), t] for c, t in l]}'
def mp3(clave, wav, dest):
    import subprocess, medir
    M = importlib.import_module('canciones.'+clave).DATOS; g = -16-medir.ebur(f'{wav}/{clave}.wav')[0]; p = f'{dest}/cancion-{clave}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{wav}/{clave}.wav', '-map_metadata', '-1', '-af', f'volume={g:.2f}dB,alimiter=limit=0.84:level=false', '-b:a', '128k', '-ar', '44100', '-metadata', f"title={M['titulo']}", '-metadata', 'artist=Era de las Guerras', p], check=True)
    I, R, P = medir.ebur(p); print(f"'cancion-{clave}.mp3': {I}, pico {P} dBTP, rango {R}, {os.path.getsize(p)/1e6:.1f} MB, TONO {M['tono']}"+tramos(clave, M))
if __name__ == '__main__':
    o = sys.argv[1] if len(sys.argv) > 1 else 'revisa'
    if o == 'revisa':
        for c in sys.argv[2:] or lista(): revisa(c)
    elif o == 'letra':
        C, secs = importlib.import_module('canciones.'+sys.argv[2]).cancion()
        for S in secs:
            print()
            for l, _ in S.versos: print('  '+O.limpia(l))
            print('  '+' '.join(f'{z}({nombre(m)})' for z, _, _, m, _ in S.sil))
    elif o == 'toca':
        for c in (lista() if sys.argv[5:] == ['todas'] else sys.argv[5:]): toca(c, *sys.argv[2:5])
    elif o == 'mp3':
        for c in sys.argv[4:]: mp3(c, *sys.argv[2:4])
