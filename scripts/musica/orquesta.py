"""Orquesta de las canciones: lee la letra y la partitura, coloca los instrumentos y los toca.
Las grabaciones son de VSCO 2 CE (CC0); el laud, el acordeon, el coro, el vapor y las palmas son sintesis propia. Leer LEEME.md."""
import re, json, math, random
import numpy as np
from banco import lee
SR = 44100
CL = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}
TIPOS = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'maj7': (0, 4, 7, 11), '5': (0, 7), 'sus4': (0, 5, 7), '7b9': (0, 4, 7, 10, 13), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9), 'dim': (0, 3, 6)}
def clase(s): return (CL[s[0].lower()] + s[1:].count('#') - s[1:].count('b')) % 12
def midi(s): g = re.match(r'([a-g])([#b]?)(-?\d)$', s); return CL[g[1]] + {'#': 1, 'b': -1, '': 0}[g[2]] + 12*(int(g[3])+1)
def acorde(s):
    g = re.match(r'([A-G][#b]?)(maj7|m7|m6|m|7b9|7|5|sus4|6|dim)?(?:/([A-G][#b]?))?$', s); r = clase(g[1]); return r, tuple((r+i) % 12 for i in TIPOS[g[2] or '']), clase(g[3]) if g[3] else r
def silabas(t): return [s for s in re.split(r'[\s\-]+', t.strip()) if s]
def vocal(z):
    z = z.strip('*').lower().replace('qu', 'q').replace('ae', 'e').replace('oe', 'e').replace('au', 'a').replace('y', 'i'); v = [c for c in z if c in 'aeiouáéíóú']; return 'aeiou'['aeiouáéíóú'.index(v[-1]) % 5] if v else 'a'
def limpia(t): return re.sub(r'\s+', ' ', t.replace('*', '').replace('-', '').replace('_', ' ')).strip()

class Seccion:
    """Un trozo cantado: versos [(letra con silabas, notas)], acordes por compas. La silaba tonica lleva * delante; '_' es sinalefa.
    Nota: 'e5:2' (altura:duracion), 'r:1' silencio, '~e5' sigue la silaba anterior, 'd5>e5:2' con apoyatura. '|' = barra (se comprueba)."""
    def __init__(s, C, versos, acordes, anacrusa=0):
        s.C, s.versos, s.n = C, versos, []; s.ac = C.acordes(acordes); s.nc = len(s.ac); t = -anacrusa; s.sil = []
        for letra, notas in versos:
            sl = silabas(letra); k = 0
            for tok in notas.split():
                if tok == '|':
                    if abs(t/C.U - round(t/C.U)) > 1e-6: raise ValueError(f'{C.clave}: barra mal puesta en «{limpia(letra)}» ({t % C.U} de {C.U})')
                    continue
                a, _, d = tok.partition(':'); d = float(d) if d else 1.0
                if a != 'r':
                    liga = a[0] == '~'; a = a.lstrip('~'); gr = None
                    if '>' in a: gr, a = a.split('>')
                    if not liga and sl:
                        if k >= len(sl): raise ValueError(f'{C.clave}: sobran notas en «{limpia(letra)}»')
                        s.sil.append((sl[k], t, d, midi(a), len(s.n))); k += 1
                    s.n.append((t, d, midi(a), midi(gr) if gr else None, liga))
                t += d
            if sl and k != len(sl): raise ValueError(f'{C.clave}: faltan notas en «{limpia(letra)}»: {k} de {len(sl)}')
        s.fin = t
        if t > s.nc*C.U + 1e-6: raise ValueError(f'{C.clave}: la melodia dura {t/C.U} compases y hay {s.nc} de acordes')

class Cancion:
    def __init__(s, clave, titulo, unidades, upm, fuertes, grupos=None, sala=1.7, semilla=1, balance=None, eq=None, gracia=None):
        s.clave, s.titulo, s.U, s.upm, s.fuertes = clave, titulo, unidades, upm, fuertes; s.grupos = grupos or fuertes
        s.N = []; s.rng = random.Random(semilla); s.semilla = semilla; s.sala = sala; s.tempo = []; s.mapa = {}; s.nc = 0; s.secs = []
        s.bal = {'mel': 0, 'seg': -6, 'arm': -10, 'bajo': -7, 'perc': -8, 'fx': -14}; s.bal.update(balance or {}); s.eq = eq; s.volumen = []; s.gracia = gracia   # cuanto se atrasa o adelanta cada casilla del compas (en casillas): el balanceo del baile
    def acordes(s, t):
        out = []
        for c in [q for q in t.split('|') if q.strip()]:
            l = []; p = 0; tk = c.split()
            for a in tk: n, _, d = a.partition(':'); d = float(d) if d else s.U/len(tk); l.append((p, d, n)); p += d
            if abs(p-s.U) > 1e-6: raise ValueError(f'{s.clave}: acordes «{c}» suman {p}, no {s.U}')
            out.append(l)
        return out
    # ---- escribir ----
    def pon(s, ins, m, t, d, v, papel, **k): s.N.append(dict(ins=ins, m=m, t=t, d=d, v=v, papel=papel, **k))
    def sitio(s, c0, ac, nombre=''):
        """Apunta la armonia de ese tramo (para las comprobaciones) y el final."""
        if not isinstance(ac, list): ac = s.acordes(ac)
        for i, a in enumerate(ac): s.mapa[c0+i] = a
        s.nc = max(s.nc, c0+len(ac)); s.secs.append((c0, len(ac), nombre)); return ac
    def canta(s, sec, c0, ins, oct=0, v=.8, papel='mel', art='', corto=.94, desde=0, hasta=None):
        """Un instrumento canta la seccion. Acentua las tonicas y los tiempos fuertes y respira al acabar el verso."""
        ton = {i for z, _, _, _, i in sec.sil if z[0] == '*'}; voc = {i: vocal(z) for z, _, _, _, i in sec.sil}; vo = 'a'; hasta = sec.nc if hasta is None else hasta
        for i, (t, d, m, gr, liga) in enumerate(sec.n):
            if not desde*s.U - 2.01 <= t < hasta*s.U - (0 if hasta == sec.nc else 2.01) and not (desde == 0 and t < 0): continue
            vo = voc.get(i, vo); x = t/(sec.nc*s.U); f = v*(.88 + .12*math.sin(math.pi*((x*2) % 1))) * (1.08 if i in ton else .93) * (1.04 if (t % s.U) in s.fuertes else 1)
            sig = sec.n[i+1][0] if i+1 < len(sec.n) else 1e9; pega = abs(sig-(t+d)) < 1e-6
            s.pon(ins, m+12*oct, c0*s.U+t, d*(corto if pega else .9), min(1, f), papel, art=art, vo=vo, liga=liga or (pega and art != 's'), gr=None if gr is None else gr+12*oct)
    def linea(s, notas, c0, ins, v=.6, papel='seg', art='', corto=.95, oct=0, rep=1):
        t = c0*s.U
        for _ in range(rep):
            for tok in notas.split():
                if tok == '|':
                    if abs(t/s.U-round(t/s.U)) > 1e-6: raise ValueError(f'{s.clave}: barra mal puesta en linea de {ins}, compas {t/s.U}')
                    continue
                a, _, d = tok.partition(':'); ac = a.endswith('!'); a = a.rstrip('!'); d = float(d) if d else 1.0
                if a != 'r':
                    gr = None
                    if '>' in a: gr, a = a.split('>'); gr = midi(gr)+12*oct
                    for q in a.split('+'): s.pon(ins, midi(q)+12*oct, t, d*corto, min(1, v*(1.25 if ac else 1)*(1.05 if (t % s.U) in s.fuertes else .97)), papel, art=art, liga=False, gr=gr)
                t += d
    def ritmo(s, ins, patron, c0, n, v=.7, papel='perc', d=1, crece=0, m=0):
        """Rejilla: X fuerte, x normal, o flojo, . nada. Cada compas se parte en tantas casillas como simbolos tenga entre barras."""
        pp = [p.replace(' ', '') for p in patron.split('|') if p.strip()]
        for c in range(n):
            p = pp[c % len(pp)]; paso = s.U/len(p)
            for i, ch in enumerate(p):
                f = {'X': 1, 'x': .7, 'o': .42}.get(ch)
                if f: s.pon(ins, m, (c0+c)*s.U+i*paso, d, min(1, v*f*(1+crece*c/max(1, n-1))), papel)
    def acorde_en(s, ac, t):
        c = min(len(ac)-1, max(0, int(t//s.U))); p = t - c*s.U
        for a, d, n in ac[c]:
            if a <= p+1e-6 < a+d: return n
        return ac[c][-1][2]
    def bajo(s, ins, patron, ac, c0, v=.75, lo=34, art='', papel='bajo', desde=0, hasta=None):
        """Dibujo del bajo, por compas: R fundamental, 3, 5, 7, 8 octava, p = nota de paso a la fundamental siguiente. 'R:3 5:3 r:2'."""
        pp = [p.split() for p in patron.split('|') if p.strip()]
        for c in range(desde, len(ac) if hasta is None else hasta):
            t = 0
            for tok in pp[c % len(pp)]:
                a, _, d = tok.partition(':'); d = float(d) if d else 1.0
                if a != 'r':
                    r, tri, b = acorde(s.acorde_en(ac, c*s.U+t))
                    if a == 'p': nx = acorde(s.acorde_en(ac, min(len(ac)*s.U-1, c*s.U+t+d)))[2]; k = (nx-2 if (nx-2) % 12 in s.escala else nx-1) % 12
                    else: k = {'R': b, '8': b, '3': tri[1] if len(tri) > 2 else tri[-1], '5': tri[2] if len(tri) > 2 else tri[-1], '7': tri[3] if len(tri) > 3 else r}[a]
                    m = lo + (k-lo) % 12 + (12 if a == '8' else 0); s.pon(ins, m, (c0+c)*s.U+t, d*.92, v*(1.08 if t == 0 else .92), papel, art=art)
                t += d
    def voces(s, ac, n, lo, hi, centro):
        """Posiciones de los acordes con el minimo movimiento entre uno y otro."""
        prev = None; out = {}
        for c, l in enumerate(ac):
            for p, d, nom in l:
                r, tri, b = acorde(nom); cl = set(tri)
                if len(tri) > n: cl -= {(r+7) % 12}
                disp = [m for m in range(lo, hi+1) if m % 12 in cl]; mejor = None
                for a in range(len(disp)-n+1):
                    v = disp[a:a+n]; co = (sum(abs(x-y) for x, y in zip(v, prev)) if prev else 0) + .35*abs(sum(v)/n-centro) + 3*len(cl-{x % 12 for x in v})
                    if any(y-x == 1 for x, y in zip(v, v[1:])): co += 8
                    if mejor is None or co < mejor[0]: mejor = (co, v)
                prev = mejor[1]; out[(c, p)] = prev
        return out
    def _voz_en(s, ac, V, t):
        c = min(len(ac)-1, int(t//s.U)); p = t-c*s.U; r = None
        for a, d, _ in ac[c]:
            if a <= p+1e-6: r = V[(c, a)]
        return r
    def rasgueo(s, ins, patron, ac, c0, v=.5, n=3, lo=52, hi=74, centro=62, largo=1, abre=.010, art='', papel='arm', desde=0, hasta=None):
        """Acordes a golpe de rejilla (X x o .); 'abre' separa las cuerdas, como un rasgueo."""
        V = s.voces(ac, n, lo, hi, centro); pp = [p.replace(' ', '') for p in patron.split('|') if p.strip()]
        for c in range(desde, len(ac) if hasta is None else hasta):
            p = pp[c % len(pp)]; paso = s.U/len(p)
            for i, ch in enumerate(p):
                f = {'X': 1, 'x': .72, 'o': .45}.get(ch)
                if f:
                    vz = s._voz_en(ac, V, c*s.U+i*paso)
                    for k, m in enumerate(vz if i % 2 == 0 else vz[::-1]): s.pon(ins, m, (c0+c)*s.U+i*paso, largo*paso, v*f, papel, art=art, seg=k*abre)
    def arpegio(s, ins, patron, ac, c0, v=.45, n=4, lo=50, hi=79, centro=64, largo=1.5, papel='arm', art='', desde=0, hasta=None):
        """Dibujo del arpegio con numeros (0 = nota mas grave); '.' calla, '0+2' dos a la vez."""
        V = s.voces(ac, n, lo, hi, centro); pp = [p.split() for p in patron.split('|') if p.strip()]
        for c in range(desde, len(ac) if hasta is None else hasta):
            p = pp[c % len(pp)]; paso = s.U/len(p)
            for i, ch in enumerate(p):
                if ch == '.': continue
                vz = s._voz_en(ac, V, c*s.U+i*paso)
                for q in ch.split('+'): s.pon(ins, vz[int(q) % n]+12*(int(q)//n), (c0+c)*s.U+i*paso, largo*paso, v*(1.12 if i == 0 else .92), papel, art=art)
    def colchon(s, ins, ac, c0, v=.4, n=3, lo=50, hi=70, centro=60, papel='arm', desde=0, hasta=None):
        """Notas largas; las que se repiten en el acorde siguiente no se vuelven a atacar."""
        ins = ins if isinstance(ins, (list, tuple)) else [ins]*n; V = s.voces(ac, n, lo, hi, centro); h = len(ac) if hasta is None else hasta
        ev = [(c*s.U+p, d, V[(c, p)]) for c in range(desde, h) for p, d, _ in ac[c]]
        for z in range(n):
            i = 0
            while i < len(ev):
                t, d, vz = ev[i]; j = i+1
                while j < len(ev) and ev[j][2][z] == vz[z] and d < 1.6*s.U: d += ev[j][1]; j += 1
                s.pon(ins[z], vz[z], c0*s.U+t, d*.98, v, papel, liga=True); i = j
    def tiempo(s, c0, c1, a, b=None): s.tempo.append((c0, c1, a, a if b is None else b))
    def crece(s, c0, c1, a, b): s.volumen.append((c0, c1, a, b))
    # ---- comprobar ----
    def seg(s, t):
        if not hasattr(s, '_g'):
            n = int((s.nc+2)*s.U*4)+1; g = np.zeros(n+1)
            for i in range(n):
                b = i/4/s.U; f = 1
                for c0, c1, a, z in s.tempo:
                    if c0 <= b < c1: f = a+(z-a)*(b-c0)/(c1-c0)
                g[i+1] = g[i]+60/s.upm/4/f
            s._g = g
        x = max(0, t*4); i = min(int(x), len(s._g)-2); return float(s._g[i]+(x-i)*(s._g[i+1]-s._g[i])) + (60/s.upm*t if t < 0 else 0)

# ---------------- instrumentos ----------------
#          fuerza, lado, ataque, caida, adelanto, sala, extremos comodos
INS = {
 'violin': (1, -.12, .018, .13, .03, .34, 55, 93), 'violines': (1, -.45, .05, .25, .06, .42, 55, 91), 'violas': (.9, .28, .07, .3, .07, .42, 48, 79), 'chelos': (1, .4, .05, .3, .05, .4, 36, 74), 'bajo': (1, .2, .03, .25, .05, .3, 28, 55),
 'arpa': (1, -.35, .002, .6, 0, .34, 28, 100), 'flauta': (1, .15, .025, .13, .03, .4, 60, 93), 'flautin': (.8, .25, .02, .12, .03, .4, 74, 103), 'oboe': (.9, .22, .02, .13, .03, .36, 58, 86), 'clarinete': (1, -.2, .025, .14, .03, .36, 50, 86), 'fagot': (1, .3, .02, .13, .03, .34, 34, 72),
 'trompeta': (1, .3, .015, .13, .02, .42, 53, 83), 'sordina': (.9, .35, .012, .12, .02, .4, 57, 84), 'trompa': (1, -.35, .03, .2, .05, .5, 41, 77), 'trombon': (1, .38, .02, .15, .03, .42, 34, 70), 'tuba': (1, .1, .02, .15, .03, .34, 28, 58),
 'marimba': (1, -.25, .001, .3, 0, .26, 41, 96), 'xilofono': (.8, .3, .001, .2, 0, .3, 65, 108), 'glock': (.6, .45, .001, 1.2, 0, .5, 74, 108), 'piano': (1, -.15, .001, .16, 0, .24, 24, 104), 'timbal': (1, 0, .001, .8, 0, .45, 36, 60),
 'laud': (1, -.3, .001, .2, 0, .28, 40, 84), 'acordeon': (1, .25, .02, .09, .01, .3, 45, 88), 'tubo': (.9, .3, .001, .5, 0, .4, 48, 96), 'yunquet': (.8, -.3, .001, .3, 0, .34, 55, 96), 'caliope': (1, .05, .018, .07, .01, .42, 60, 91),
 'coro': (1, 0, .09, .25, .06, .55, 40, 72),
}
SINT = ('laud', 'acordeon', 'tubo', 'yunquet', 'caliope'); MAQ = ('piston', 'escape', 'escape_l', 'engrane_a', 'engrane_b', 'muelle')
LADO = {'escape': .35, 'escape_l': -.15, 'engrane_a': -.5, 'engrane_b': .5, 'muelle': .3, 'conga': -.3, 'tumba': -.4, 'conga_t': -.3, 'quinto': -.2, 'quinto_t': -.2, 'bongo_a': .35, 'bongo_g': .45, 'claves': .3, 'guiro_l': .5, 'guiro_c': .5, 'maraca': -.55, 'shaker': -.5, 'cencerro': .2, 'yunque': .25, 'freno': -.35, 'trinquete': -.45, 'pandereta': .4, 'pandereta_a': .4, 'triangulo': .5, 'triangulo_m': .5, 'caja': -.1, 'caja_m': -.15, 'tronco_a': .35, 'tronco_g': -.3, 'madera': .4, 'cascabel': -.4, 'agogo_a': .4, 'agogo_g': .3, 'vapor': .15, 'cabasa': -.5, 'tenor': .2, 'gigante': -.1, 'palmas': .1}
SALA_G = {'bombo': .25, 'gong': .5, 'platos': .4, 'plato_sube': .4, 'yunque': .4, 'gigante': .4, 'gigante_m': .4}
PESO = {'piston': 1.3, 'escape': .3, 'escape_l': .5, 'engrane_a': .3, 'engrane_b': .3, 'muelle': .4, 'triangulo': .35, 'triangulo_m': .3, 'maraca': .4, 'shaker': .4, 'guiro_l': .45, 'guiro_c': .4, 'claves': .5, 'cascabel': .4, 'plato_sube': .5, 'platos': .7, 'cabasa': .4, 'yunque': .55, 'freno': .55, 'trinquete': .45, 'pandereta': .5, 'pandereta_a': .4, 'cencerro': .5, 'gong': .8, 'campanillas': .4, 'viento_c': .4, 'vibraslap': .5, 'agogo_a': .45, 'agogo_g': .45, 'vapor': .5, 'aro': .7, 'latigo': .7, 'bombo': 1.3, 'gigante_m': 1.2}
def pesoK(x, sr=SR):
    """Ponderacion parecida a la de sonoridad (LUFS): quita graves muy hondos y sube algo los agudos."""
    n = 1 << int(np.ceil(np.log2(len(x)+1))); F = np.fft.rfft(x, n, axis=0); f = np.fft.rfftfreq(n, 1/sr); H = (f*f/(f*f+60**2))*(1+.58*f*f/(f*f+1600**2))
    return np.fft.irfft(F*(H if x.ndim == 1 else H[:, None]), n, axis=0)[:len(x)]
class Banda:
    def __init__(s, raiz, indice, semilla=1):
        s.raiz = raiz; s.J = json.load(open(indice)); s.c = {}; s.ult = {}; s.r = random.Random(semilla); s.g = np.random.default_rng(semilla); s.cn = {}
        for i, l in s.J.items():
            if l and 'nota' in l[0]:
                for q in l:
                    if abs(q['dv']) > (.62 if i in ('piano', 'timbal') else .33): q['mal'] = 1
                s.J[i] = [q for q in l if not q.get('mal')]
                if i == 'piano':
                    for q in s.J[i]: q['dv'] = 0 if q['nota'] > 84 or abs(q['dv']) > .3 else q['dv']
    def crudo(s, q, pul):
        p = q['p']
        if p not in s.c:
            x, sr = lee(s.raiz+'/'+p); x = x[max(0, q['ini']-int(.004*sr)):q['ini']+int(sr*10)]; k = pesoK(x[:int(1.6*sr)].mean(1), sr)
            a, b = (0, .3) if pul else (.15, 1.4); z = k[int(a*sr):int(b*sr)]; s.c[p] = x/max(1e-6, float(np.sqrt((z*z).mean())))*.1
        return s.c[p]
    def remuestrea(s, x, paso, n):
        n = min(n, int((len(x)-4)/paso)); q = np.arange(n)*paso; i = q.astype(np.int64); f = (q-i).astype(np.float32)[:, None]
        a, b, c, d = x[np.maximum(i-1, 0)], x[i], x[i+1], x[i+2]; return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
    def nota(s, ins, m, dur, v, salta=0.):
        l = s.J[ins]; pul = ins.endswith(('_c', '_p')) or ins in ('arpa', 'marimba', 'xilofono', 'glock', 'piano', 'timbal')
        cmax = max(q['capa'] for q in l); obj = 1+(cmax-1)*min(1, max(0, (v-.25)/.65)); mal = lambda q: abs(q['nota']+q['dv']-m)+.8*abs(q['capa']-obj)+(0 if pul or q['dur'] > dur+.2 else 2.5)
        b = min(mal(q) for q in l); op = [q for q in l if mal(q) < b+.25]
        if len(op) > 1: op = [q for q in op if q['p'] != s.ult.get(ins)]
        q = s.r.choice(op); s.ult[ins] = q['p']; x = s.crudo(q, pul)[int(salta*q['sr']):]
        return s.remuestrea(x, 2**((m-q['nota']-q['dv'])/12)*q['sr']/SR, int(dur*SR))
    def golpe(s, ins, v, dur):
        if ins == 'vapor': return s.vapor(dur)
        if ins == 'palmas': return s.palmas()
        if ins in MAQ: return s.maquina(ins, v)
        l = s.J[ins]; z = min(len(l)-1, max(0, v))*0 + v*(len(l)-1); op = sorted(l, key=lambda q: abs(l.index(q)-z))[:3]
        op = [q for q in op if q['p'] != s.ult.get(ins)] or op; q = s.r.choice(op[:2]); s.ult[ins] = q['p']; p = q['p']
        if p not in s.c:
            x, sr = lee(s.raiz+'/'+p); x = x[max(0, q['ini']-int(.002*sr)):q['ini']+int(9*sr)]; k = pesoK(x[:int(.25*sr)].mean(1), sr); s.c[p] = x/max(1e-6, float(np.sqrt((k*k).mean())))*.1
        return s.remuestrea(s.c[p], q['sr']/SR*2**(s.r.uniform(-.12, .12)/12), int(dur*SR))
    # sintesis propia
    def laud(s, m, dur, v):
        """Cuerda pulsada (Karplus-Strong) por parejas, con el golpe de la pua y la caja del instrumento."""
        f = 440*2**((m-69)/12); n = int(min(dur+.6, 3.2)*SR); y = np.zeros(n)
        for desv, g in ((-.0011, .6), (.0013, .5)):
            P = SR/(f*(1+desv)); N = int(P-.5); fr = P-.5-N; b = s.g.uniform(-1, 1, N); k = 3 if v < .5 else 2; b = np.convolve(np.r_[b, b], np.ones(k)/k, 'same')[:N]
            pt = max(1, int(N*.18)); b = b-np.roll(b, pt); b -= b.mean(); z = np.zeros(n+N+2); z[:N] = b; caida = .5*.9965**(220/f) if f > 220 else .4985
            i = N
            L1 = b.copy(); ant = 0.
            while i < n:   # periodo a periodo: media de dos muestras vecinas con retardo fraccionario
                e = min(N, n-i); a0 = z[i-N:i-N+e]; a1 = np.r_[z[i-N-1] if i-N-1 >= 0 else 0, z[i-N:i-N+e-1]]; a2 = np.r_[z[i-N-2:i-N] if i-N-2 >= 0 else np.zeros(2), z[i-N:i-N+e-2]][:e]
                z[i:i+e] = caida*((1-fr)*(a0+a1)+fr*(a1+a2)); i += e
            y += g*z[:n]
        F = np.fft.rfft(y); w = np.fft.rfftfreq(n, 1/SR); H = 1+1.3*np.exp(-((w-210)/70)**2)+.8*np.exp(-((w-480)/140)**2); y = np.fft.irfft(F*H*(w > 60)/(1+(w/5200)**2), n)
        k = pesoK(y[:int(.3*SR)]); y = y/max(1e-6, np.sqrt((k*k).mean()))*.1; return np.stack([y, np.roll(y, 9)], 1)
    def acordeon(s, m, dur, v):
        """Lengueta doble algo desafinada entre si, con fuelle."""
        n = int((dur+.2)*SR); t = np.arange(n)/SR; f = 440*2**((m-69)/12); L = np.zeros((n, 2))
        for desv, pan in ((-3.5, .35), (0, .5), (4.5, .65)):
            y = np.zeros(n); ph = 2*np.pi*f*2**(desv/1200)*t+s.r.random()*6
            for h in range(1, int(min(22, 9000/f))+1):
                a = h**-.75*(1.25 if h % 2 else .8)/(1+(h*f/2600)**2)**.8; y += a*np.sin(h*ph+h*h*.3)
            L += y[:, None]*np.array([1-pan, pan])
        L *= (1+.05*np.sin(2*np.pi*5.2*t+s.r.random()*6))[:, None]; k = pesoK(L.mean(1)[int(.03*SR):]); return L/max(1e-6, np.sqrt((k*k).mean()))*.1
    def coro(s, m, dur, v, vo='a'):
        """Voces de hombre: ocho gargantas, cada una con su afinacion, su temblor y su boca; las vocales salen de la silaba cantada."""
        F = {'a': ((690, 90, 1), (1150, 100, .6), (2500, 160, .2), (3050, 200, .14)), 'e': ((470, 70, 1), (1720, 110, .4), (2450, 150, .25), (3100, 200, .14)), 'i': ((310, 60, 1), (2080, 120, .28), (2700, 160, .2), (3250, 220, .12)), 'o': ((480, 80, 1), (850, 90, .6), (2450, 160, .13), (3000, 200, .1)), 'u': ((340, 65, 1), (700, 90, .4), (2350, 160, .07), (2950, 200, .06))}[vo]
        n = int((dur+.35)*SR); t = np.arange(n)/SR; f0 = 440*2**((m-69)/12); L = np.zeros((n, 2)); fr = np.fft.rfftfreq(n, 1/SR)
        for q in range(8):
            r = s.g.normal(0, 1, 5); lento = np.interp(t, np.arange(0, t[-1]+.4, .12), s.g.normal(0, .035, len(np.arange(0, t[-1]+.4, .12)))); vib = .17*np.sin(2*np.pi*(5+.4*r[1])*t+q)*np.minimum(1, t/.6)
            ph = 2*np.pi*np.cumsum(f0*2**((r[0]*.05+vib+lento-(.5+.2*r[4])*np.exp(-t/.05))/12))/SR; y = np.zeros(n)
            for h in range(1, int(5000/f0)+1):
                w = h*f0; a = sum(g/(1+((w-c*(1+.035*r[2]))/b)**2) for c, b, g in F)+.01; y += a/h**.4*np.sin(h*ph)
            aire = np.fft.irfft(np.fft.rfft(s.g.standard_normal(n))*sum(g/(1+((fr-c)/(b*2))**2) for c, b, g in F), n); y = y/np.sqrt((y*y).mean())+.12*aire/np.sqrt((aire*aire).mean()); p = q/7; L += np.roll(y, int(abs(r[3])*.014*SR))[:, None]*np.array([1-p, p])
        k = pesoK(L.mean(1)[int(.05*SR):]); return L/max(1e-6, np.sqrt((k*k).mean()))*.1
    def vapor(s, dur):
        n = int(max(.2, dur)*SR); t = np.arange(n)/n; r = s.g.standard_normal((n, 2)); F = np.fft.rfft(r, axis=0); f = np.fft.rfftfreq(n, 1/SR); H = np.exp(-(np.log(np.maximum(f, 1)/3400)/.55)**2)
        y = np.fft.irfft(F*H[:, None], n, axis=0); y *= (np.minimum(1, t/.04)*(1-t)**1.6)[:, None]; return y/np.sqrt((y**2).mean())*.07
    # maquinas afinadas: resonadores de metal, tubos con vapor y golpes de valvula
    def _modos(s, n, l):
        t = np.arange(n)/SR; y = np.zeros(n)
        for f, a, rt in l:
            if f < 9000: y += a*np.sin(2*np.pi*f*t+s.r.random()*6)*np.exp(-6.9*t/rt)
        return y
    def tubo(s, m, dur, v):
        """Tubo de cobre golpeado: tres modos, con el segundo afinado a la docena para que no desentone."""
        f = 440*2**((m-69)/12); n = int(min(2.4, max(.6, dur+.9))*SR); rt = 2.3*(262/f)**.35; y = s._modos(n, ((f, 1, rt), (f*1.0015, .5, rt*1.1), (f*3, .28*v, rt*.45), (f*5.4, .12*v, rt*.16), (f*8.9, .05*v, .05)))
        y[:60] *= np.linspace(0, 1, 60); k = pesoK(y[:int(.3*SR)]); y = y/max(1e-6, np.sqrt((k*k).mean()))*.1; return np.stack([y, np.roll(y, 13)], 1)
    def yunquet(s, m, dur, v):
        """Martillo sobre hierro afinado: seco y corto."""
        f = 440*2**((m-69)/12); n = int(.7*SR); y = s._modos(n, ((f, 1, .5), (f*2.005, .5, .3), (f*2.99, .4*v, .22), (f*4.2, .25*v, .09), (f*6.7, .15*v, .04))); y[:30] *= np.linspace(0, 1, 30)
        k = pesoK(y[:int(.3*SR)]); y = y/max(1e-6, np.sqrt((k*k).mean()))*.1; return np.stack([np.roll(y, 9), y], 1)
    def caliope(s, m, dur, v):
        """Organo de silbatos de vapor: tubo casi puro, soplido alrededor de la nota y la presion que sube al abrir la valvula."""
        n = int((dur+.12)*SR); t = np.arange(n)/SR; f = 440*2**((m-69)/12); fl = np.interp(t, np.arange(0, t[-1]+.2, .07), s.g.normal(0, .03, len(np.arange(0, t[-1]+.2, .07)))); L = np.zeros((n, 2)); fr = np.fft.rfftfreq(n, 1/SR)
        for k, (oc, g, pan) in enumerate(((1, 1, .4), (2, .3, .65))):
            ph = 2*np.pi*np.cumsum(f*oc*2**((fl-.45*np.exp(-t/.035)+.1*np.sin(2*np.pi*5.6*t+k)*np.minimum(1, t/.4))/12))/SR; y = np.sin(ph)+.32*np.sin(2*ph+.4)+.17*np.sin(3*ph)+.06*np.sin(4*ph)
            z = np.fft.irfft(np.fft.rfft(s.g.standard_normal(n))*(np.exp(-(np.log(np.maximum(fr, 1)/(f*oc))/.12)**2)+.35*np.exp(-(np.log(np.maximum(fr, 1)/2600)/.5)**2)), n); z /= np.sqrt((z*z).mean())+1e-9
            L += (g*(y+z*(.1+.5*np.exp(-t/.03))))[:, None]*np.array([1-pan, pan])
        k = pesoK(L.mean(1)[int(.03*SR):]); return L/max(1e-6, np.sqrt((k*k).mean()))*.1
    def maquina(s, ins, v):
        """Golpes de maquina: piston (bombo), escape corto y largo (platos y caja), engranajes (semicorcheas) y muelle."""
        def ruido(n, c, an, caida, at=.001): t = np.arange(n)/SR; f = np.fft.rfftfreq(n, 1/SR); z = np.fft.irfft(np.fft.rfft(s.g.standard_normal(n))*np.exp(-(np.log(np.maximum(f, 1)/c)/an)**2), n); return z/np.sqrt((z*z).mean())*np.minimum(1, t/at)*np.exp(-t/caida)
        if ins == 'piston': n = int(.45*SR); t = np.arange(n)/SR; y = np.sin(2*np.pi*np.cumsum(47+75*np.exp(-t/.022))/SR)*np.exp(-t/.11)+.1*s._modos(n, ((310, 1, .12), (523, .6, .08), (871, .4, .05)))+.05*np.roll(ruido(n, 2600, .5, .05), int(.02*SR))
        elif ins == 'escape': y = ruido(int(.12*SR), s.r.uniform(3700, 4300), .42, .022, .002)
        elif ins == 'escape_l': y = ruido(int(.5*SR), 2700, .55, .085, .004)
        elif ins in ('engrane_a', 'engrane_b'): f = {'engrane_a': 1480, 'engrane_b': 1110}[ins]*2**(s.r.uniform(-.15, .15)/12); y = s._modos(int(.1*SR), ((f, 1, .045), (f*1.83, .5, .03), (f*2.9, .25, .015)))
        else: n = int(.7*SR); t = np.arange(n)/SR; f = 180+260*np.exp(-t/.16); y = np.sin(2*np.pi*np.cumsum(f*(1+.10*np.sin(2*np.pi*(19-9*t)*t)))/SR+1.6*np.sin(2*np.pi*np.cumsum(f*2.01)/SR)*np.exp(-t/.12))*np.exp(-t/.17)
        k = pesoK(y[:int(.25*SR)]); y = y/np.sqrt((k*k).mean())*.1; return np.stack([y, y], 1)
    def palmas(s):
        n = int(.22*SR); t = np.arange(n)/SR; y = np.zeros((n, 2))
        for q in range(7):
            d = int(s.r.uniform(0, .018)*SR); f = np.fft.rfftfreq(n, 1/SR); z = np.fft.irfft(np.fft.rfft(s.g.standard_normal(n)*np.exp(-t/.011))*np.exp(-(np.log(np.maximum(f, 1)/s.r.uniform(1100, 1900))/.5)**2), n); p = q/6; y += np.roll(z, d)[:, None]*np.array([1-p, p])
        k = y.mean(1); return y/np.sqrt((k*k)[:int(.12*SR)].mean())*.1

def respuesta(seg, g):
    """Sala: primeras reflexiones y cola que se apaga antes en los agudos."""
    n = int((seg+.4)*SR); t = np.arange(n)/SR; ir = np.zeros((n, 2))
    for c in (0, 1):
        F = np.fft.rfft(g.standard_normal(n)); f = np.fft.rfftfreq(n, 1/SR)
        for lo, hi, rt, a in ((140, 900, seg, 1), (900, 3200, seg*.8, .9), (3200, 8500, seg*.45, .5)): ir[:, c] += np.fft.irfft(F*((f >= lo) & (f < hi)), n)*np.exp(-6.9*t/rt)*a
        ir[:int(.02*SR), c] = 0
    ir /= np.sqrt((ir**2).sum(0))
    for k in range(7): ir[int((.009+.0065*k+g.random()*.004)*SR), k % 2] += .22*(-1)**k*.86**k
    return ir
def fconv(x, h):
    n = 1 << int(np.ceil(np.log2(len(x)+len(h)))); return np.stack([np.fft.irfft(np.fft.rfft(x[:, c], n)*np.fft.rfft(h[:, c], n), n)[:len(x)] for c in (0, 1)], 1)
def nivel(x):
    """Sonoridad de los ratos en que suena (dB)."""
    k = pesoK(x); q = int(.4*SR); n = len(k)//q; e = (k[:n*q]**2).sum(1).reshape(n, q).mean(1); e = e[e > e.max()*1e-3] if e.max() > 0 else np.array([1e-12]); return 10*np.log10(e.mean()+1e-12)
def tocar(C, raiz, indice):
    B = Banda(raiz, indice, C.semilla); g = np.random.default_rng(C.semilla); r = random.Random(C.semilla); tot = int((C.seg(C.nc*C.U)+5)*SR); P0 = .25
    seca, hum = {}, {}
    vol = lambda c: next((a+(b-a)*(c-c0)/(c1-c0) for c0, c1, a, b in C.volumen if c0 <= c < c1), 1)
    rep = {}
    for q in sorted(C.N, key=lambda q: q['t']):
        ins, m, v, pa = q['ins'], q['m'], q['v']*vol(q['t']/C.U), q['papel']; t = q['t']
        if C.gracia and abs(t-round(t)) < 1e-6: t += C.gracia[int(round(t)) % len(C.gracia)]
        suelto = pa in ('perc', 'fx') and m == 0
        t0 = P0+C.seg(t)+q.get('seg', 0)+float(np.clip(g.normal(.004 if pa == 'mel' else 0, .0045 if suelto else .008), -.02, .02)); dur = max(.05, C.seg(q['t']+q['d'])-C.seg(q['t']))
        if suelto:
            x = B.golpe(ins, v, min(9, max(dur if ins in ('vapor', 'trinquete', 'guiro_l', 'redoble', 'cucharas', 'plato_sube') else 0, 9 if ins in ('gong', 'platos', 'plato', 'triangulo', 'campanillas', 'plato_sube', 'viento_c') else 1.6))); x = x*(PESO.get(ins, 1)*(.12+.88*v**1.4))
            if ins in ('trinquete', 'guiro_l', 'redoble', 'cucharas', 'plato_sube') and len(x) > int((dur+.1)*SR): x = x[:int((dur+.1)*SR)].copy(); k = int(.1*SR); x[-k:] *= np.linspace(1, 0, k)[:, None]
            k = min(len(x), 600); x = x.copy(); x[-k:] *= np.linspace(1, 0, k)[:, None]; lado, sal = LADO.get(ins, 0), SALA_G.get(ins, .22); ade = 0
        else:
            fz, lado, at, cai, ade, sal, lo, hi = INS[ins.split('_')[0]]; pul = ins.endswith(('_c', '_p')) or ins in ('arpa', 'marimba', 'xilofono', 'glock', 'piano', 'timbal', 'laud', 'tubo', 'yunquet')
            if q.get('gr') is not None:
                y = B.nota(ins+'_c' if ins+'_c' in B.J else ins, q['gr'], .07, v) if ins in B.J else getattr(B, ins)(q['gr'], .05, v)[:int(.07*SR)]; k = len(y); y = y*np.minimum(1, np.minimum(np.arange(k), np.arange(k)[::-1])/250)[:, None]*fz*v*.7; a = max(0, int((t0-.055)*SR)); seca.setdefault(pa, np.zeros((tot, 2)))[a:a+k] += y[:max(0, tot-a)]
            if ins == 'coro': x = B.coro(m, dur+cai, v, q.get('vo', 'a'))
            elif ins in SINT: x = getattr(B, ins)(m, dur+cai, v)
            elif pul: x = B.nota(ins, m, (dur+cai) if ins in ('piano', 'arpa', 'timbal', 'glock') else max(dur+cai, .5), v)
            else:
                x = B.nota(ins, m, dur+cai, v, .04 if q.get('liga') else 0)
                if ins+'_c' in B.J and (dur < .42 or q.get('art') == 's') and q.get('art') != 'l':   # nota corta: el golpe del ataque corto y el cuerpo del sonido largo
                    y = B.nota(ins+'_c', m, max(.12, dur+.05), v); mz = 1 if dur < .13 or q.get('art') == 's' else .62; k = min(len(x), len(y)); x = x*(1-mz*.75); x = x.copy(); x[:k] += y[:k]*mz; ade *= .4
            n = len(x); tt = np.arange(n)/SR; e = np.minimum(1, tt/at) if not pul else np.ones(n); e = e*np.where(tt < dur, 1, np.exp(-4.6*(tt-dur)/cai)) if not (pul and ins.endswith(('_c', '_p'))) else e
            k = min(n, 500); e[-k:] *= np.linspace(1, 0, k)
            if not pul and dur > .7: e *= .84+.2*np.sin(np.pi*np.clip(tt/dur, 0, 1)**.8)
            x = x*e[:, None]*fz*(.1+.9*v**1.25)*(1+g.normal(0, .035))
        x = x*np.array([math.cos((lado+1)*math.pi/4), math.sin((lado+1)*math.pi/4)])*1.41; a = max(0, int((t0-ade)*SR)); z = min(tot, a+len(x))
        for d, k in ((seca, 1), (hum, sal)): d.setdefault(pa, np.zeros((tot, 2)))[a:z] += x[:z-a]*k
        w = rep.setdefault(ins, [0, 0.]); w[0] += 1; w[1] += float((x*x).sum())
    ir = respuesta(C.sala, g); pistas = {}; ref = None
    for pa in seca: pistas[pa] = seca[pa]+fconv(hum[pa], ir)*.85
    ref = nivel(pistas['mel']); inf = {}
    for pa, x in pistas.items(): d = ref+C.bal[pa]-nivel(x); x *= 10**(d/20); inf[pa] = round(d, 1)
    y = sum(pistas.values())
    if C.eq:   # [(frecuencia, dB, ancho en octavas)] y mesetas ('g'/'a', frecuencia, dB)
        F = np.fft.rfft(y, axis=0); f = np.maximum(1, np.fft.rfftfreq(len(y), 1/SR)); H = np.zeros(len(f))
        for q in C.eq: H += q[2]/(1+(f/q[1])**(2 if q[0] == 'g' else -2)) if isinstance(q[0], str) else q[1]*np.exp(-(np.log2(f/q[0])/q[2])**2)
        y = np.fft.irfft(F*10**(H/20)[:, None], len(y), axis=0)
    y /= np.abs(y).max(); q = 441; e = np.sqrt(np.convolve((y**2).mean(1), np.ones(4410)/4410, 'same'))[::q]; u = np.percentile(e, 90)*.8; ga = np.where(e > u, (e/u)**-.35, 1); ga = np.convolve(np.pad(ga, 10, 'edge'), np.ones(21)/21, 'valid')
    y *= np.interp(np.arange(len(y)), np.arange(len(ga))*q, ga)[:, None]; return y, pistas, inf, rep
