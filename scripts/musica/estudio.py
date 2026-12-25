"""Segunda version de la orquesta (la usan las canciones con Obra en vez de Cancion): lo que separa una partitura correcta de una interpretacion.
 - Frase: cada verso crece hasta su cima y se recoge; respira de verdad al final; las notas ligadas se deslizan; las suaves son mas oscuras.
 - Tiempo: la banda entera se mece junta (deriva comun), cada percusion tiene su sitio (micro) y el solista se adelanta hacia la cima y se demora al cerrar.
 - Mezcla: cada instrumento a su distancia, graves en el centro, el acompanamiento se aparta cuando canta la melodia, eco a compas, y cada seccion con su nivel."""
import math, random
import numpy as np
import orquesta as O, cantor
from orquesta import Cancion, Seccion, Banda, SR, pesoK, nivel, respuesta, fconv
#  fuerza, lado, ataque, caida, adelanto, distancia (0 cerca - 1 lejos), extremos comodos
O.INS.update({
 'dulce_t': (1, .12, .02, .1, .02, .3, 60, 84), 'dulce': (1, .15, .02, .1, .02, .3, 65, 89), 'dulce_s': (.8, .2, .02, .1, .02, .4, 72, 97), 'dulce_b': (1, -.2, .03, .12, .03, .35, 52, 77), 'ocarina': (1, .1, .02, .1, .02, .35, 66, 86), 'realejo': (.9, .2, .02, .12, .02, .5, 36, 89), 'didge': (1, 0, .06, .3, .03, .3, 32, 44),
 'arpa_f': (1, -.35, .002, .9, 0, .35, 36, 93), 'baston': (1, -.4, .001, .25, 0, .2, 48, 83), 'citara': (1, .35, .001, .7, 0, .3, 47, 85), 'citara_v': (1, .35, .001, .9, 0, .3, 47, 85), 'clave': (.9, -.18, .001, .12, 0, .25, 28, 86), 'salterio': (.8, .3, .04, .3, .04, .5, 69, 91), 'salterio_p': (.8, .3, .001, .8, 0, .4, 69, 91),
 'copas': (.7, .4, .2, .8, .1, .7, 70, 90), 'kalimba': (1, .2, .001, .5, 0, .25, 56, 86), 'mbira': (1, -.25, .001, .5, 0, .25, 46, 87), 'balafon': (1, .2, .001, .3, 0, .2, 58, 90), 'chimes': (.8, -.2, .001, 1.4, 0, .5, 60, 98), 'campana': (.8, .2, .001, 3, 0, .7, 60, 89), 'vibra': (.9, .25, .001, .8, 0, .35, 53, 90), 'vibra_a': (.7, -.4, .15, .8, .1, .6, 55, 90), 'fm': (.9, -.1, .001, .3, 0, .25, 28, 98),
 'seno': (1, 0, .012, .09, 0, 0, 24, 55), 'schola': (1, 0, .05, .2, 0, .6, 38, 88)})
O.LADO.update({'dum': -.05, 'dum2': .1, 'tek': .25, 'tek2': -.2, 'ka': .3, 'cajon_g': 0, 'cajon_a': .1, 'cajon_s': .15, 'pandero_g': -.2, 'pandero_m': -.25, 'pandero_a': .3, 'pandero_s': .35, 'tom_a': .3, 'tom_g': -.3, 'caja_r': .1, 'charles': .3, 'charles_a': .3, 'palma': .2, 'palma1': -.35, 'freno2': -.4, 'freno3': .4, 'freno_s': -.3, 'yunque2': .3, 'yunque3': -.35, 'trinquete2': .5, 'sacudidor': .5, 'sacudidor_a': .5, 'crotalo': .45, 'tibet': -.4, 'gota': .5, 'cadena': -.5})
O.PESO.update({'tek': .6, 'tek2': .5, 'ka': .5, 'cajon_a': .7, 'cajon_s': .6, 'charles': .3, 'charles_a': .35, 'palma': .7, 'palma1': .5, 'sacudidor': .3, 'sacudidor_a': .22, 'crotalo': .3, 'freno2': .5, 'freno3': .45, 'yunque2': .45, 'yunque3': .45, 'trinquete2': .4, 'tibet': .45, 'pandero_s': .7, 'gota': .5, 'citara_gs': .5, 'citara_gb': .5, 'mar_t': .4, 'freno_arco': .4, 'silbato_tren': .4, 'pandero_g': 1.2, 'tom_g': 1.1, 'dum': 1.2})
LEJOS = {'pandero_g': .35, 'tom_g': .35, 'tom_a': .35, 'bombo': .45, 'bombo2': .5, 'gong': .8, 'yunque2': .5, 'yunque3': .5, 'yunque': .5, 'tibet': .7, 'gota': .85, 'freno_arco': .9, 'mar_t': .8, 'palma': .35, 'plato_sube': .6, 'platos': .5, 'silbato_tren': .9, 'crotalo': .6}
LARGOS = {'gong', 'platos', 'plato', 'triangulo', 'campanillas', 'plato_sube', 'viento_c', 'tibet', 'freno_arco', 'mar_t', 'citara_gs', 'citara_gb', 'crotalo', 'bombo2', 'silbato_tren'}
CORTA = {'dulce_t': 'dulce_t_c', 'dulce': 'dulce_c', 'dulce_s': 'dulce_s_c'}; PULSA = {'arpa', 'marimba', 'xilofono', 'glock', 'piano', 'timbal', 'laud', 'tubo', 'yunquet'}
def ficha(ins): return O.INS.get(ins) or O.INS[ins.split('_')[0]]
def corta(ins, J): return CORTA.get(ins) or (ins+'_c' if ins+'_c' in J else None)

class Obra(Cancion):
    """Como Cancion, con secciones que llevan su intencion de volumen, voces con letra y las perillas de interpretacion."""
    def __init__(s, *a, micro=None, deriva=.006, rubato=1., eco=None, aparta=2.5, bombeo=0, lejos=None, lados=None, peso=None, **k):
        super().__init__(*a, **k); s.F = []; s.niv = []; s.micro = micro or {}; s.deriva, s.rubato, s.eco, s.aparta, s.bombeo, s.lejos, s.lados, s.peso = deriva, rubato, eco or {}, aparta, bombeo, lejos or {}, lados or {}, {**O.PESO, 'engrane_a': .65, 'engrane_b': .65, **(peso or {})}
    def tocar(s, raiz, indice): return tocar(s, raiz, indice)
    def sitio(s, c0, ac, nombre='', dB=0, **bal):
        """dB: cuanto suena esta seccion frente a la mas fuerte; bal: retoque de papeles solo aqui (arm=-2...)."""
        s.niv.append((c0, dB, bal))
        return super().sitio(c0, ac, nombre)
    def _frases(s, sec, desde, hasta):
        """Parte la seccion por los versos y los silencios."""
        L = []; ini = {S[4] for S in sec.sil}; prim = set(); k = 0
        for letra, notas in sec.versos: prim.add(k); k += sum(1 for t in notas.split() if t != '|' and t[0] != 'r')
        for i, n in enumerate(sec.n):
            if not desde*s.U-2.01 <= n[0] < hasta*s.U-(0 if hasta == sec.nc else 2.01) and not (desde == 0 and n[0] < 0): continue
            if not L or i in prim or n[0]-(L[-1][-1][1][0]+L[-1][-1][1][1]) > .26: L.append([])
            L[-1].append((i, n))
        return L
    def canta(s, sec, c0, ins, oct=0, v=.8, papel='mel', art='', corto=.95, desde=0, hasta=None, adorno=0, mueve=0, retraso=0):
        ton = {i for z, _, _, _, i in sec.sil if z[0] == '*'}; hasta = sec.nc if hasta is None else hasta; fr = s._frases(sec, desde, hasta)
        for w, F in enumerate(fr):
            tc = max(F, key=lambda q: (q[1][2]+.7*min(4, q[1][1]), q[1][0]))[1][0]; a, b = F[0][1][0], F[-1][1][0]+F[-1][1][1]
            for j, (i, (t, d, m, gr, liga)) in enumerate(F):
                x = (t-a)/max(1e-6, tc-a) if t < tc else 1-(t-tc)/max(1e-6, b-tc); f = v*(.80+.22*x)*(1.06 if i in ton else .93)*(1.03 if (t % s.U) in s.fuertes else 1)*(1 if w % 2 else .96)
                ult = j == len(F)-1; pega = not ult and abs(F[j+1][1][0]-(t+d)) < 1e-6; prev = F[j-1][1] if j else None; une = prev is not None and abs(prev[0]+prev[1]-t) < 1e-6 and art != 's'
                sg = F[j+1][1][2] if not ult else None; dt = s.rubato*(-.007*math.sin(math.pi*min(1, (t-a)/max(1e-6, tc-a))) if t < tc else .014*((t-tc)/max(1e-6, b-tc))**2)
                D = d*(corto if pega else (.78 if d < 3 else .88) if ult else .9)
                k = dict(art=art, liga=liga or une, gr=None if gr is None else gr+12*oct+mueve, seg=dt+retraso, viene=prev[2]+12*oct+mueve if une else None)
                if adorno and d >= 2 and sg is not None and abs(sg-m) in (3, 4) and pega:   # nota de paso hacia la siguiente
                    p = min(range(min(m, sg)+1, max(m, sg)), key=lambda q: ((q+mueve) % 12 not in s.escala, abs(q-(m+sg)/2))); e = d/4 if d > 2 else d/2; s.pon(ins, m+12*oct+mueve, c0*s.U+t, (d-e)*.97, min(1, f), papel, **k); s.pon(ins, p+12*oct+mueve, c0*s.U+t+d-e, e*.95, min(1, f*.85), papel, **{**k, 'gr': None, 'liga': True, 'viene': m+12*oct+mueve}); continue
                if adorno > 1 and d >= 1 and i in ton and gr is None and w % 2: k['gr'] = next((q for q in (m+2, m+1) if (q+mueve) % 12 in s.escala), m+2)+12*oct+mueve
                s.pon(ins, m+12*oct+mueve, c0*s.U+t, D, min(1, f), papel, **k)
    def entona(s, sec, c0, voces=6, talla=1., oct=0, v=.75, papel='mel', desde=0, hasta=None, susurro=0, temblor=1, ancho=1., mueve=0, tercera=None, retraso=0, lado=0, d=.6, corto=.94):
        """Un grupo canta la letra. talla: 0.95 bajos, 1 tenores, 1.17 mujeres, 1.28 ninos. tercera: [semitonos segun la nota] para otra voz (funcion midi -> midi)."""
        hasta = sec.nc if hasta is None else hasta; ton = {i for z, _, _, _, i in sec.sil if z[0] == '*'}; sil = {i: z for z, _, _, _, i in sec.sil}
        for F in s._frases(sec, desde, hasta):
            tc = max(F, key=lambda q: (q[1][2]+.7*min(4, q[1][1]), q[1][0]))[1][0]; a, b = F[0][1][0], F[-1][1][0]+F[-1][1][1]; L = []
            for j, (i, (t, d_, m, gr, liga)) in enumerate(F):
                m = (tercera(m) if tercera else m)+12*oct+mueve; x = (t-a)/max(1e-6, tc-a) if t < tc else 1-(t-tc)/max(1e-6, b-tc); f = (.76+.26*x)*(1.05 if i in ton else .93); ult = j == len(F)-1; D = d_*((.85 if d_ < 3 else .92) if ult else 1 if F[j+1][1][0]-(t+d_) < 1e-6 and corto > .9 else corto)
                L.append((c0*s.U+t, D, m, None if liga else sil.get(i, 'a'), f)); s.pon('schola', m, c0*s.U+t, D, v, papel, mudo=True)
            s.F.append(dict(L=L, voces=voces, talla=talla, v=v, papel=papel, susurro=susurro, temblor=temblor, ancho=ancho, retraso=retraso, lado=lado, d=d))
    def pon(s, ins, m, *a, **k): super().pon(ins, int(round(m)), *a, **k)
    def linea(s, notas, c0, ins, v=.6, papel='seg', art='', corto=.95, oct=0, rep=1, mueve=0): super().linea(notas, c0, ins, v, papel, art, corto, oct+mueve/12, rep)
    def sube(s, ac, n):
        """Los mismos acordes, n semitonos mas arriba."""
        if not isinstance(ac, list): ac = s.acordes(ac)
        N = 'C Db D Eb E F F# G Ab A Bb B'.split(); g = lambda x: N[(O.clase(x)+n) % 12]
        def una(a):
            import re; q = re.match(r'([A-G][#b]?)([^/]*)(?:/(.+))?$', a); return g(q[1])+q[2]+('/'+g(q[3]) if q[3] else '')
        return [[(p, d, una(a)) for p, d, a in c] for c in ac]
    def ritmo(s, ins, patron, c0, n, v=.7, papel='perc', d=1, crece=0, m=0, humano=.07):
        """X fuerte, x normal, o flojo, g fantasma, . nada."""
        pp = [p.replace(' ', '') for p in patron.split('|') if p.strip()]
        for c in range(n):
            p = pp[c % len(pp)]; paso = s.U/len(p)
            for i, ch in enumerate(p):
                f = {'X': 1, 'x': .74, 'o': .48, 'g': .27}.get(ch)
                if f: s.pon(ins, m, (c0+c)*s.U+i*paso, d, min(1, v*f*(1+crece*c/max(1, n-1))*(1+s.rng.gauss(0, humano))), papel)

def _largo(n):
    """Tamano comodo para la transformada: 2^a, 3*2^a o 5*2^a."""
    return min(k << max(0, math.ceil(math.log2(n/k))) for k in (1, 3, 5, 9, 15))
def _curva(f, c, alto, orden): r = (f/c)**(2*orden); return np.sqrt(r/(1+r) if alto else 1/(1+r))
def filtra(x, H):
    """H: funcion frecuencia -> ganancia."""
    n = _largo(len(x)+2000); f = np.fft.rfftfreq(n, 1/SR); h = H(f).astype(np.float32); return np.stack([np.fft.irfft(np.fft.rfft(x[:, c].astype(np.float32), n)*h, n)[:len(x)] for c in (0, 1)], 1).astype(np.float32)
def pasa(x, c, alto=True, orden=2): return filtra(x, lambda f: _curva(f, c, alto, orden))
class Banda2(Banda):
    def __init__(s, *a):
        super().__init__(*a)
        for i in ('copas', 'kalimba', 'mbira', 'citara', 'citara_v', 'campana', 'didge', 'arpa_f'): s.J[i] = json_de(s, i)
        s.pul = {i for i, l in s.J.items() if l and l[0].get('pul') == 1} | PULSA | {i for i in s.J if i.endswith('_c') or i.endswith('_p')}
    def nota2(s, ins, m, dur, v, salta=0., viene=None):
        l = s.J[ins]; pul = ins in s.pul; cmax = max(q['capa'] for q in l); obj = 1+(cmax-1)*min(1, max(0, (v-.25)/.65)); mal = lambda q: abs(q['nota']+q['dv']-m)+.8*abs(q['capa']-obj)+(0 if pul or q['dur'] > dur+.2 else 2.5)
        b = min(mal(q) for q in l); op = [q for q in l if mal(q) < b+.25]
        if len(op) > 1: op = [q for q in op if q['p'] != s.ult.get(ins)]
        q = s.r.choice(op); s.ult[ins] = q['p']; x = s.crudo(q, pul)[int(salta*q['sr']):]; k = 2**((m-q['nota']-q['dv'])/12)*q['sr']/SR; n = int(dur*SR)
        if not pul and q['dur']-salta < dur-.05:   # muestra corta: se alarga dando vueltas a su parte estable, con fundido
            sr = q['sr']; a, b = int(.45*q['dur']*sr), int(min(len(x)-400, .85*q['dur']*sr)); z = int(.12*sr)
            if b-a > 3*z:
                y = x[:b].copy(); w = np.linspace(0, 1, z)[:, None]
                while len(y)/sr < dur*max(1, k)+.3: y[-z:] = y[-z:]*np.sqrt(1-w)+x[a-z:a]*np.sqrt(w); y = np.concatenate([y, x[a:b]])
                x = y
        if viene is None or pul or abs(viene-m) > 7: return s.remuestrea(x, k, n)
        t = np.arange(n)/SR; p = np.cumsum(k*2**((viene-m)*.75*np.exp(-(t/.03)**1.5)/12)); p = p[p < len(x)-4]; i = p.astype(np.int64); f = (p-i).astype(np.float32)[:, None]; return x[i]*(1-f)+x[i+1]*f
    def seno(s, m, dur, v):
        """Bajo redondo de tubo: fundamental, algo de octava y el soplo del golpe."""
        n = int((dur+.1)*SR); t = np.arange(n)/SR; f = 440*2**((m-69)/12); ph = 2*np.pi*np.cumsum(f*(1+.6*np.exp(-t/.008)))/SR; y = np.sin(ph)+(.35+.3*v)*np.sin(2*ph)*np.exp(-t/.5)+.16*v*np.sin(3*ph)*np.exp(-t/.2); y = np.tanh(1.5*y)*(.75+.25*np.exp(-t/.25)); k = pesoK(y[:int(.3*SR)]); y = y/np.sqrt((k*k).mean())*.1; return np.stack([y, y], 1)
    def gota(s, v):
        """Gota que cae en un charco: silbido corto que sube."""
        n = int(.35*SR); t = np.arange(n)/SR; f = s.r.uniform(700, 1500); y = np.sin(2*np.pi*np.cumsum(f*(1+.9*np.minimum(1, t/.05)**2))/SR)*np.exp(-t/.03)*np.minimum(1, t/.002)+.3*np.sin(2*np.pi*f*.5*t)*np.exp(-t/.012); y = y/np.sqrt((y[:2000]**2).mean())*.1; return np.stack([y, y], 1)
def json_de(B, i):
    import json
    if not hasattr(B, '_jj'): B._jj = json.load(open(B.ind))
    return [{**q, 'dv': 0} if i == 'campana' else q for q in B._jj[i] if abs(q['dv']) < .7]   # la campana tubular no tiene el parcial de su nota: se fia del rotulo
def deriva(tot, g, s):
    n = int(tot/.5)+4; x = np.convolve(g.normal(0, 1, n+8), np.hanning(9), 'valid')[:n]; return np.arange(n)*.5, x/(x.std()+1e-9)*s
def tocar(C, raiz, indice):
    Banda2.ind = indice; B = Banda2(raiz, indice, C.semilla); g = np.random.default_rng(C.semilla); T = C.seg(C.nc*C.U)+6; tot = int(T*SR); P0 = .25; dx, dy = deriva(T, g, C.deriva); td = lambda t: float(np.interp(t, dx, dy))
    vol = lambda c: next((a+(b-a)*(c-c0)/(c1-c0) for c0, c1, a, b in C.volumen if c0 <= c < c1), 1); gru = {}; rep = {}
    for q in C.N:
        if not q.get('mudo'): gru.setdefault((q['papel'], q['ins']), []).append(q)
    seca, hum = {}, {}
    def suma(pa, ins, x, lado, D, corte):
        x = filtra(x, lambda f: _curva(f, corte, True, 2)*(1-.45*D+.45*D*_curva(f, 4200, False, 1)))
        M = x.mean(1, keepdims=True); S = x-M; an = {'bajo': .3, 'arm': 1.35, 'fx': 1.3}.get(pa, 1); x = (M*np.array([[math.cos((lado+1)*math.pi/4), math.sin((lado+1)*math.pi/4)]])*1.41+S*an).astype(np.float32); e = C.eco.get(ins)
        if e:   # eco a compas, cada vuelta al otro lado y mas oscura
            u, ga, vu = e; y = x
            for k in range(1, vu+1): r = int((C.seg(C.U+u*k)-C.seg(C.U))*SR); y = pasa(y[:, ::-1], 3200, False, 1); x = x.copy(); x[r:] += y[:-r]*ga**k
        rep[ins+'/'+pa] = float(10*np.log10((x**2).sum()/SR+1e-9)); s_ = seca.setdefault(pa, np.zeros((tot, 2), np.float32)); s_ += x*(1-.35*D); h = hum.setdefault(pa, np.zeros((tot, 2), np.float32)); r = int((.004+.026*(1-D))*SR); h[r:] += x[:-r]*(.1+.62*D)
    for (pa, ins), l in sorted(gru.items()):
        Z = np.zeros((tot, 2), np.float32); suelto = pa in ('perc', 'fx') and not l[0]['m']; mic = C.micro.get(ins, 0)
        for q in sorted(l, key=lambda q: q['t']):
            m, v = q['m'], q['v']*vol(q['t']/C.U); t = q['t']
            if C.gracia and abs(t-round(t)) < 1e-6: t += C.gracia[int(round(t)) % len(C.gracia)]
            tt0 = C.seg(t); t0 = P0+tt0+td(tt0)+mic+q.get('seg', 0)+float(np.clip(g.normal(0, .0028 if suelto else .005), -.012, .012)); dur = max(.05, C.seg(q['t']+q['d'])-C.seg(q['t']))
            if suelto:
                if ins == 'gota': x = B.gota(v)
                else: x = B.golpe(ins, v, min(9, dur if ins in ('vapor', 'mar_t', 'silbato_tren', 'citara_gs', 'citara_gb', 'trinquete') else 9 if ins in LARGOS else 1.7))
                x = x*(C.peso.get(ins, 1)*(.1+.9*v**1.5)); k = min(len(x), int(.4*SR) if ins in ('mar_t', 'citara_gs', 'citara_gb') else 600); x = x.copy(); x[-k:] *= np.linspace(1, 0, k)[:, None]; x[:44] *= np.linspace(0, 1, 44)[:, None]; ade = 0   # entrada de 1 ms: sin ella, chasquido digital
            else:
                fz, _, at, cai, ade, *_ = ficha(ins); pul = ins in B.pul
                if q.get('gr') is not None:
                    co = corta(ins, B.J); y = B.nota2(co or ins, q['gr'], .075, v) if (co or ins) in B.J else getattr(B, ins)(q['gr'], .05, v)[:int(.075*SR)]; k = len(y); y = y*np.minimum(1, np.minimum(np.arange(k), np.arange(k)[::-1])/250)[:, None]*fz*v*.65; a = max(0, int((t0-.06)*SR)); Z[a:a+k] += y[:max(0, tot-a)]
                if ins in O.SINT or ins == 'seno': x = getattr(B, ins)(m, dur+cai, v)
                elif ins == 'coro': x = B.coro(m, dur+cai, v, 'a')
                elif pul: x = B.nota2(ins, m, max(dur+cai, .4), v)
                else:
                    x = B.nota2(ins, m, dur+cai, v, .05 if q.get('liga') else 0, q.get('viene')); co = corta(ins, B.J)
                    if co and (dur < .36 and not q.get('liga') or q.get('art') == 's') and q.get('art') != 'l':
                        y = B.nota2(co, m, max(.12, dur+.05), v).copy(); w = min(len(y), 660); y[-w:] *= np.linspace(1, 0, w)[:, None]; mz = 1 if dur < .13 or q.get('art') == 's' else .6; k = min(len(x), len(y)); x = x*(1-mz*.75); x = x.copy(); x[:k] += y[:k]*mz; ade *= .4
                n = len(x); tt = np.arange(n)/SR; e = np.ones(n) if pul else np.minimum(1, tt/(at*(1.4 if q.get('liga') else 1))); e = np.where(tt < dur, e, e*np.exp(-4.6*(tt-dur)/cai)); k = min(n, 500); e[-k:] *= np.linspace(1, 0, k); e[:44] = e[:44]*np.linspace(0, 1, min(44, n))
                if not pul and dur > .6: e *= .82+.24*np.sin(np.pi*np.clip(tt/dur, 0, 1)**.75)
                if v < .8 and pa == 'mel' and n > 2000: x = x*(1-.5*(.8-v))+pasa(x, 2000, False, 1)*.5*(.8-v)
                x = x*e[:, None]*fz*(.1+.9*v**1.35)*(1+g.normal(0, .03))
            a = max(0, int((t0-ade)*SR)); z = min(tot, a+len(x))
            if z > a: Z[a:z] += x[:z-a]
        f = (0, O.LADO.get(ins, 0), 0, 0, 0, LEJOS.get(ins, .2)) if suelto else ficha(ins); baja = min((q['m'] for q in l), default=0); cor = 32 if pa == 'bajo' or suelto else max(45, 440*2**((baja-69)/12)*.62)
        suma(pa, ins, Z, C.lados.get(ins, f[1]), C.lejos.get(ins, f[5]), cor)
    for q in C.F:
        L = [(C.seg(t)+td(C.seg(t)), C.seg(t+d)-C.seg(t), m, z, f*vol(t/C.U)) for t, d, m, z, f in q['L']]; x, pre = cantor.canta(L, g, q['voces'], q['talla'], q['v'], q['susurro'], q['temblor'], q['ancho']); a = int((P0+L[0][0]-pre+q['retraso'])*SR); c = max(0, -a); a += c; Z = q.setdefault('Z', None)
        k = (q['papel'], q['lado'], q['d']); gru2 = C.__dict__.setdefault('_v', {}); Z = gru2.setdefault(k, np.zeros((tot, 2), np.float32)); x = x[c:][:max(0, tot-a)]; Z[a:a+len(x)] += x*q['v']*1.6
    for (pa, lado, D), Z in C.__dict__.pop('_v', {}).items(): suma(pa, f'schola{lado:+}{D}', Z, lado, D, 90)
    ir = respuesta(C.sala, g); P = {}
    for pa in seca: P[pa] = seca[pa]+fconv(hum[pa], ir).astype(np.float32)*.9
    # nivel: general por papel y, dentro de cada seccion, un empujon hacia lo que pide
    ref = nivel(P['mel']); inf = {}; bor = sorted(C.niv, key=lambda q: q[0]); ini = [int((P0+C.seg(c*C.U))*SR) for c, *_ in bor]+[tot]
    for pa, x in P.items():
        d = ref+C.bal[pa]-nivel(x); inf[pa] = round(d, 1); x *= 10**(d/20); L = ref+C.bal[pa]; ga = np.zeros(len(bor))
        for i, (c, dB, bal) in enumerate(bor):
            z = x[ini[i]:ini[i+1]]; n = nivel(z) if len(z) > SR//2 and np.abs(z).max() > 1e-5 else None; ga[i] = 0 if n is None or n < L-40 else float(np.clip(.7*(L+dB+bal.get(pa, 0)-n), -9, 6))
        e = np.repeat(ga, np.diff(np.r_[0, ini[1:]])); k = int(.09*SR); cs = np.cumsum(np.r_[np.full(k, e[0]), e, np.full(k, e[-1])]); e = (cs[2*k:]-cs[:-2*k])/(2*k); x *= (10**(e[:tot]/20))[:, None].astype(np.float32)
    def envol(x, q=441, w=12): e = np.sqrt((pesoK(x).reshape(-1, q, 2)**2).mean((1, 2)) if len(x) % q == 0 else (pesoK(x[:len(x)//q*q]).reshape(-1, q, 2)**2).mean((1, 2))); return np.convolve(e, np.ones(w)/w, 'same')
    em = envol(P['mel']); em = np.clip(em/(np.percentile(em[em > em.max()*.03], 60)+1e-9), 0, 1); q = np.arange(len(em))*441+220
    for pa in ('arm', 'seg', 'fx'):
        if pa in P: P[pa] *= (10**(-C.aparta*np.interp(np.arange(tot), q, em)/20))[:, None].astype(np.float32)
    if C.bombeo:   # el acompanamiento se hunde con cada piston
        b = np.zeros(tot)
        for n in C.N:
            if n['ins'] in ('piston', 'bombo2') and n['v'] > .4: a = int((P0+C.seg(n['t']))*SR); k = int(.32*SR); w = np.exp(-np.arange(k)/(.1*SR))*np.minimum(1, np.arange(k)/300); b[a:a+k] = np.maximum(b[a:a+k], w[:max(0, tot-a)])
        for pa in ('arm', 'bajo'):
            if pa in P: P[pa] *= (10**(-C.bombeo*(1 if pa == 'arm' else .5)*b/20))[:, None].astype(np.float32)
    y = sum(P.values()).astype(np.float64); lo = pasa(y, 130, False, 2); hi = y-lo; M = hi.mean(1, keepdims=True); y = M+(hi-M)*.74+lo.mean(1, keepdims=True)
    if C.eq:
        F = np.fft.rfft(y, axis=0); f = np.maximum(1, np.fft.rfftfreq(len(y), 1/SR)); H = np.zeros(len(f))
        for q in C.eq: H += q[2]/(1+(f/q[1])**(2 if q[0] == 'g' else -2)) if isinstance(q[0], str) else q[1]*np.exp(-(np.log2(f/q[0])/q[2])**2)
        y = np.fft.irfft(F*10**(H/20)[:, None], len(y), axis=0)
    # pegamento suave del conjunto y tope de picos con anticipacion
    q = 441; n = len(y)//q*q; e = np.sqrt((pesoK(y)[:n].reshape(-1, q, 2)**2).mean((1, 2))); e = np.convolve(e, np.hanning(25)/np.hanning(25).sum(), 'same'); u = np.percentile(e, 85)*.8; ga = np.where(e > u, (np.maximum(e, 1e-9)/u)**-.3, 1); y *= np.interp(np.arange(len(y)), np.arange(len(ga))*q, ga)[:, None]
    y /= np.percentile(np.abs(y[:n]).max(1).reshape(-1, q).max(1), 98)/.8; pk = np.abs(y[:n]).max(1).reshape(-1, q).max(1); ga = np.minimum(1, .9/np.maximum(pk, 1e-9)); ga = np.min(np.stack([np.roll(ga, k) for k in range(-2, 4)]), 0); ga = np.convolve(np.pad(ga, 1, 'edge'), [.25, .5, .25], 'valid'); y *= np.interp(np.arange(len(y)), np.arange(len(ga))*q+q/2, ga)[:, None]
    return y, P, inf, rep
