"""Compositor de Era de las Guerras. Escribe piezas tranquilas con reglas de armonia y las toca con grabaciones reales de orquesta
(VSCO 2 Community Edition, CC0). Uso: python componer.py CARPETA_BASE SALIDA clave [clave...]   ('todas' = todas)
CARPETA_BASE tiene muestras/<instrumento>/*.wav y afinacion.json (lo crea afina.py). Leer LEEME.md."""
import sys, json, wave, math, random
import numpy as np
SR = 44100
MODOS = {'mayor': [0,2,4,5,7,9,11], 'mixolidio': [0,2,4,5,7,9,10], 'dorico': [0,2,3,5,7,9,10], 'eolio': [0,2,3,5,7,8,10]}
# Acordes por grado (0 = tonica), uno por compas. A = pregunta + respuesta; B = contraste.
PROG = {
 'mayor': {'A': [[0,5,3,4,0,5,1,0],[0,3,0,4,5,3,4,0],[0,4,5,3,0,3,4,0],[0,2,3,4,5,3,4,0]], 'B': [[5,2,3,0,5,3,1,4],[3,4,5,5,3,4,0,4],[3,0,3,0,1,5,3,4]]},
 'mixolidio': {'A': [[0,6,3,0,0,3,6,0],[0,4,3,0,5,3,6,0],[0,3,0,6,0,3,6,0]], 'B': [[3,0,3,6,5,3,0,6],[5,3,0,6,5,3,1,6]]},
 'dorico': {'A': [[0,3,0,6,0,3,6,0],[0,2,3,0,0,6,3,0],[0,6,3,0,2,3,6,0]], 'B': [[2,6,0,3,2,6,3,6],[2,3,0,0,2,3,6,6]]},
 'eolio': {'A': [[0,5,2,6,0,3,6,0],[0,3,0,6,5,3,6,0],[0,5,3,6,5,6,0,0]], 'B': [[5,2,3,0,5,2,6,6],[2,6,3,0,5,3,6,6],[5,6,2,2,3,0,6,6]]},
}
# Ritmos de compas en corcheas
RIT = {'4/4': [[2,2,4],[3,1,4],[4,2,2],[2,1,1,4],[6,2],[4,4],[3,1,2,2]], '3/4': [[4,2],[2,2,2],[3,1,2],[2,4]], '6/8': [[3,3],[2,1,3],[3,2,1],[2,1,2,1]]}
LARGO = {'4/4': 8, '3/4': 6, '6/8': 6}; FUERTES = {'4/4': (0,4), '3/4': (0,), '6/8': (0,3)}
# clave: tono (midi), modo, compas, negras por minuto (negra con puntillo en 6/8), semilla, instrumentos de cada vuelta, acompanamiento
P = {
 'alba':     dict(t=62, m='mayor',     c='3/4', v=84, s=11, sol=['flauta','oboe','violines','flauta'],     base='arpa'),
 'huerto':   dict(t=67, m='mayor',     c='4/4', v=76, s=23, sol=['clarinete','flauta','oboe','flauta'],    base='arpa'),
 'vega':     dict(t=65, m='mixolidio', c='6/8', v=56, s=209, sol=['oboe','flauta','clarinete','flauta'],    base='arpa'),
 'molino':   dict(t=60, m='mayor',     c='6/8', v=60, s=47, sol=['flauta','clarinete','violines','flauta'],base='pizz'),
 'camino':   dict(t=62, m='dorico',    c='4/4', v=80, s=207, sol=['flauta','oboe','violines','oboe'],       base='arpa'),
 'puente':   dict(t=67, m='mixolidio', c='4/4', v=72, s=61, sol=['oboe','clarinete','violines','flauta'],  base='arpa'),
 'fragua':   dict(t=64, m='dorico',    c='3/4', v=88, s=71, sol=['clarinete','oboe','violines','trompa'],  base='pizz'),
 'corte':    dict(t=65, m='mayor',     c='3/4', v=78, s=83, sol=['violines','oboe','trompa','violines'],   base='arpa'),
 'torre':    dict(t=60, m='mayor',     c='4/4', v=68, s=97, sol=['trompa','violines','oboe','violines'],   base='arpa'),
 'faroles':  dict(t=69, m='eolio',     c='3/4', v=74, s=101,sol=['clarinete','flauta','violines','clarinete'], base='arpa'),
 'nana':     dict(t=65, m='mayor',     c='6/8', v=46, s=113,sol=['arpa','clarinete','flauta','arpa'],      base='arpa', noche=1),
 'estrellas':dict(t=62, m='mayor',     c='4/4', v=60, s=127,sol=['arpa','flauta','clarinete','arpa'],      base='arpa', noche=1),
}
RANGO = {'flauta': (69,88), 'oboe': (64,81), 'clarinete': (62,81), 'violines': (64,84), 'trompa': (53,70), 'arpa': (67,86)}

class Tono:
    def __init__(s, t, m): s.t = t; s.e = MODOS[m]
    def midi(s, i): return s.t + 12*(i//7) + s.e[i%7]
    def triada(s, g): return {g%7, (g+2)%7, (g+4)%7}

def ritmo_seccion(rng, c, B=False):
    """8 compases: motivo de 2, su eco con nota larga, el motivo otra vez y cadencia."""
    L = LARGO[c]; op = [r for r in RIT[c] if len(r) > 1]
    a = rng.choice([r for r in op if len(r) >= (2 if B else 3)] or op); b = rng.choice([r for r in op if r != a and len(r) <= 3] or op)
    fin = [L*3//4, L - L*3//4] if c == '4/4' else [L]
    return [a, b, a, fin, a, b, rng.choice([a, b]), [L]]

def melodia(rng, tono, acordes, ritmos, c, rango, fin, previa=None, altura=0.5):
    """Busqueda por haz: notas largas o en tiempo fuerte = del acorde; las de paso, solo entre grados vecinos."""
    ev = []; L = LARGO[c]; T_midi = tono.midi
    for k, r in enumerate(ritmos):
        p = 0
        for d in r: ev.append((k, p, d)); p += d
    lo, hi = rango; idx = [i for i in range(-14, 22) if lo <= tono.midi(i) <= hi]
    centro = idx[int(len(idx)*altura)]
    haz = [(0.0, [])]
    nb = [sum(1 for e in ev if e[0] == k) for k in range(8)]; ini = [sum(nb[:k]) for k in range(8)]
    for n, (k, p, d) in enumerate(ev):
        tri = tono.triada(acordes[k]); fuerte = p in FUERTES[c] or d >= 3; ult = n == len(ev)-1
        x = (k + p/L)/8; arco = centro + 3.9*math.sin(math.pi*min(1, x*1.25)**1.3) - (1.5 if k >= 6 else 0)
        nuevo = []
        for cost, l in haz:
            for i in idx:
                es = i % 7 in tri
                if fuerte and not es: continue
                if ult and i % 7 != fin: continue
                roce = not es and any((T_midi(i)-T_midi(j)) % 12 in (1, 11) for j in tri)   # a medio tono de una nota del acorde
                if roce and d > 1: continue
                if k == 3 and p == 0 and i % 7 == 0 and acordes[3] != 0: continue
                co = abs(i - arco)*0.28 + rng.random()*0.5 + (1.6 if roce else 0)
                if l:
                    s = i - l[-1]; a = abs(s); st = abs(tono.midi(i) - tono.midi(l[-1]))
                    if a > 5 or st == 6: continue
                    co += (0.9, 0, 0.2, 0.9, 1.4, 2.6)[a]
                    if not es and a != 1: continue                       # la nota de paso entra por grado
                    if l[-1] % 7 not in tono.triada(acordes[ev[n-1][0]]) and a != 1: continue   # y sale por grado
                    if len(l) > 1:
                        s0 = l[-1] - l[-2]
                        if abs(s0) >= 3 and (s*s0 > 0 or a > 2): co += 2.2   # tras un salto, se vuelve
                        if s == 0 and s0 == 0: continue
                        if len(l) > 2 and i == l[-2] and l[-1] == l[-3]: co += 2.5   # no quedarse dando vueltas
                if k in (4, 5) and nb[k] == nb[k-4] and l:                # el motivo vuelve con el mismo dibujo
                    j = ini[k-4] + n - ini[k]
                    if j > 0: co += 1.3*abs((i - l[-1]) - (l[j] - l[j-1]))
                if previa and len(previa) == len(ev): co += 0.9*abs(i - previa[n]) if k < 6 else 0
                nuevo.append((cost + co, l + [i]))
        nuevo.sort(key=lambda z: z[0]); haz = nuevo[:260]
        if not haz: return None
    cost, l = haz[0]
    return cost/len(ev), l, ev

def voces(tono, acordes, centro, n, lo, hi):
    """Acordes que se mueven lo minimo de uno a otro."""
    out = []; prev = None
    for g in acordes:
        tri = tono.triada(g); disp = [i for i in range(-21, 21) if i % 7 in tri and lo <= tono.midi(i) <= hi]
        mejor = None
        for a in range(len(disp)-n+1):
            v = disp[a:a+n]
            co = sum(abs(tono.midi(x)-tono.midi(y)) for x, y in zip(v, prev)) if prev else abs(tono.midi(v[n//2]) - centro)
            co += 0.12*abs(tono.midi(v[n//2]) - centro)
            if mejor is None or co < mejor[0]: mejor = (co, v)
        prev = mejor[1]; out.append(prev)
    return out

def componer(clave):
    d = P[clave]; rng = random.Random(d['s']); T = Tono(d['t'], d['m']); c = d['c']; L = LARGO[c]
    pA = rng.choice(PROG[d['m']]['A']); pB = rng.choice(PROG[d['m']]['B']); fB = 4 if d['m'] == 'mayor' else 6
    def mejor(ac, rt, inst, fin, previa=None, alt=0.45):
        r = [melodia(rng, T, ac, rt, c, RANGO[inst], f, previa, alt) for f in fin for _ in range(5)]
        return min((z for z in r if z), key=lambda z: z[0])
    N = []   # (instrumento, midi, inicio en corcheas, duracion, fuerza, papel)
    rA = ritmo_seccion(rng, c); rB = ritmo_seccion(rng, c, True)
    sec = []; k0 = 0
    orden = [('I',4,None),('A',8,0),('A',8,1),('B',8,2),('A',8,3),('C',4,None)]
    if c != '4/4': orden[4:4] = [('A',8,1),('B',8,2)]   # las de compas corto dan otra vuelta
    for tipo, nb, q in orden:
        if tipo == 'I': ac = [0, pA[1], pA[2] if pA[2] != pA[1] else 3, 0][:4]
        elif tipo == 'C': ac = [3, 0, (4 if d['m'] == 'mayor' else 6), 0]
        else: ac = pA if tipo == 'A' else pB
        sec.append((tipo, q, k0, ac)); k0 += nb
    mel = {}
    tocan = []
    for tipo, q, k, ac in sec:
        if q is None: continue
        inst = d['sol'][q]; reg = 'A' if tipo == 'A' else 'B'
        prev = None
        if reg in mel:                         # misma melodia, llevada a la octava comoda del instrumento
            l, ev = mel[reg]; lo, hi = RANGO[inst]
            ops = [o for o in (-14,-7,0,7,14) if all(lo-2 <= T.midi(i+o) <= hi+2 for i in l)]
            if ops: o = min(ops, key=lambda o: abs(sum(T.midi(i+o) for i in l)/len(l) - (lo+hi)/2)); l = [i+o for i in l]
            else: _, l, ev = mejor(ac, rA if reg == 'A' else rB, inst, [0])
        else:
            fin = [0] if reg == 'A' else [fB%7, (fB+2)%7]
            _, l, ev = mejor(ac, rA if reg == 'A' else rB, inst, fin, None, 0.4 if reg == 'A' else 0.55); mel[reg] = (l, ev)
        for i, (kk, p, du) in zip(l, ev):
            x = (kk*L+p)/(8*L); f = 0.72 + 0.2*math.sin(math.pi*((x*2) % 1)) + (0.06 if p == 0 else 0)
            N.append((inst, T.midi(i), (k+kk)*L+p, du, f*(0.9 if q == 0 else 1), 'mel'))
        tocan.append((q, k, ac, l, ev, inst))
    todo = [g for _, _, _, ac in sec for g in ac]; nb = len(todo)
    arp = voces(T, todo, 62, 4, 52, 74); pad = voces(T, todo, 58, 3, 50, 67)
    def seccion(b): return next(s for s in reversed(sec) if s[2] <= b)
    # arpa (o cuerda pellizcada): arpegio
    dib = {'4/4': [0,1,2,3,2,1,2,1], '3/4': [0,1,2,3,2,1], '6/8': [0,1,2,3,2,1]}[c]
    for b in range(nb):
        tipo, q, k, ac = seccion(b); ins = 'chelopizz' if d['base'] == 'pizz' and tipo != 'I' and q != 3 else 'arpa'
        ult = b == nb-1; v = arp[b]
        if ult:
            for z, i in enumerate(v): N.append(('arpa', T.midi(i), b*L+z*0.35, L, 0.6, 'arp'))
            N.append(('arpa', T.midi(v[0]) if T.midi(v[0]) % 12 == T.t % 12 else 36 + (T.t % 12), b*L, L, 0.6, 'arp')); continue
        paso = 2 if ins == 'chelopizz' else 1
        for z in range(0, L, paso):
            i = v[dib[z]]; N.append((ins, T.midi(i), b*L+z, (L-z) if ins == 'arpa' else 1.5, (0.5 if z == 0 else 0.36) + 0.05*math.sin(b), 'arp'))
    # bajo: la fundamental, y la quinta a mitad de compas cuando hay mas orquesta
    for b in range(nb):
        tipo, q, k, ac = seccion(b); g = todo[b]; m = T.midi(g)
        while m > 50: m -= 12
        while m < 36: m += 12
        if tipo == 'I' or q == 0 or d.get('noche'): N.append(('arpa', m, b*L, L, 0.5, 'bajo'))
        else:
            N.append(('bajo' if q in (2,3) else 'bajopizz', m, b*L, L if q in (2,3) else 2, 0.62, 'bajo'))
    # cuerda tenida: entra en la segunda vuelta; las notas comunes no se vuelven a atacar
    for z, ins in enumerate(['chelos', 'violas', 'violas']):
        b = 0
        while b < nb:
            tipo, q, k, ac = seccion(b)
            if tipo == 'I' or q == 0: b += 1; continue
            m = T.midi(pad[b][z]); e = b+1
            while e < nb and e-b < 2 and T.midi(pad[e][z]) == m: e += 1
            N.append((ins, m, b*L, (e-b)*L, (0.34 if d.get('noche') else 0.46) + (0.08 if q == 3 else 0), 'pad')); b = e
    # ultima vuelta: segunda voz a tercera o sexta por debajo, siempre dentro del acorde en las notas fuertes
    for q, k, ac, l, ev, inst in tocan:
        if q not in (1, 3): continue
        seg = {'flauta':'clarinete','oboe':'clarinete','violines':'oboe','clarinete':'flauta','trompa':'clarinete','arpa':'clarinete'}[inst]
        if q == 1:                              # eco: notas largas que contestan cuando la melodia descansa
            for kk in (3, 7):
                tri = T.triada(ac[kk]); arr = [i for i in range(-14,21) if i % 7 in tri and 58 <= T.midi(i) <= 76]
                a = min(arr, key=lambda i: abs(T.midi(i)-67)); z = arr[min(len(arr)-1, arr.index(a)+1)]
                h = L//2; N.append((seg, T.midi(a), (k+kk)*L+h, h/2, 0.5, 'eco')); N.append((seg, T.midi(z), (k+kk)*L+h+h/2, h/2, 0.5, 'eco'))
            continue
        for i, (kk, p, du) in zip(l, ev):
            tri = T.triada(ac[kk]); lo, hi = RANGO[seg]
            op = [i-2, i-5] if (i-2) % 7 in tri else [i-5, i-2, i-3] if (i-5) % 7 in tri else [i-3] if (i-3) % 7 in tri else [i-2]
            if (p in FUERTES[c] or du >= 2) and op[0] % 7 not in tri: continue
            m = T.midi(op[0])
            if op[0] % 7 not in tri and any((m-T.midi(j)) % 12 in (1, 11) for j in tri): continue
            if m < lo-4: continue
            N.append((seg, m, (k+kk)*L+p, du, 0.5, 'seg'))
    if d.get('noche') or clave in ('faroles', 'alba'):    # campanitas muy suaves en los finales de frase
        for b in range(3, nb, 4): N.append(('glock', T.midi(pad[b][2])+24, b*L+L//2, L//2, 0.16, 'glock'))
    return d, T, N, nb, L

def choques(N):
    """Semitonos (o septima mayor / novena menor) que suenan a la vez mas de un cuarto de negra en notas que importan."""
    M = sorted([n for n in N if n[5] != 'glock'], key=lambda n: n[2]); mal = []
    for a in range(len(M)):
        for b in range(a+1, len(M)):
            if M[b][2] >= M[a][2]+M[a][3]: continue
            if M[b][2] > M[a][2]+24: break
            s = min(M[a][2]+M[a][3], M[b][2]+M[b][3]) - M[b][2]; i = abs(M[a][1]-M[b][1])
            if i in (1, 11, 13) and s >= 1: mal.append((s, M[a], M[b]))
    return mal

# ---------------- tocar ----------------
def lee(p):
    w = wave.open(p); c = w.getnchannels(); b = w.getsampwidth(); d = w.readframes(w.getnframes())
    if b == 3: a = np.frombuffer(d, np.uint8).reshape(-1,3).astype(np.int32); x = ((a[:,0]<<8)|(a[:,1]<<16)|(a[:,2]<<24)).astype(np.float32)/2**31
    else: x = np.frombuffer(d, np.int16 if b == 2 else np.int32).astype(np.float32)/2.0**(8*b-1)
    x = x.reshape(-1, c); return np.repeat(x, 2, 1) if c == 1 else x[:, :2]
class Banco:
    def __init__(s, base):
        s.t = json.load(open(base+'/afinacion.json')); s.c = {}
        for ins, l in s.t.items():
            for m in l:
                dv = m['real']-m['nom']; fr = dv - 12*round(dv/12); m['mal'] = abs(fr) > 0.33
                m['alt'] = m['nom'] + (0 if ins == 'arpa' else 12) + (0 if m['mal'] else fr)
            s.t[ins] = [m for m in l if not m['mal']]
    def nota(s, ins, midi, seg, pulsada):
        l = s.t[ins]; m = min(l, key=lambda m: abs(m['alt']-midi) + (0 if m['dur'] > seg+0.3 or pulsada else 3)); p = m['p']
        if p not in s.c:
            if len(s.c) > 40: s.c.pop(next(iter(s.c)))
            x = lee(p)[max(0, m['ini']-200):m['ini']+int(m['sr']*9)]
            mo = x.mean(1); niv = np.abs(mo[:int(.6*m['sr'])]).max()*0.32 if pulsada else math.sqrt(float((mo[int(.25*m['sr']):int(1.6*m['sr'])]**2).mean()))
            s.c[p] = x/max(niv, 1e-5)
        x = s.c[p]; paso = 2**((midi-m['alt'])/12)*m['sr']/SR; n = min(int(seg*SR), int((len(x)-3)/paso))
        q = np.arange(n)*paso; i = q.astype(np.int64); f = (q-i).astype(np.float32)[:, None]
        i0 = np.maximum(i-1, 0); a, b, c, d = x[i0], x[i], x[i+1], x[i+2]
        return b + 0.5*f*(c-a + f*(2*a-5*b+4*c-d + f*(3*(b-c)+d-a)))
#          ganancia, lado (-1 izq, 1 der), ataque, caida, adelanto, pulsada, sala
INS = {'arpa': (.085,-.35,.002,.55,0,1,.30), 'flauta': (.095,.12,.03,.16,.035,0,.36), 'oboe': (.066,.22,.03,.15,.03,0,.34), 'clarinete': (.082,-.15,.03,.16,.03,0,.34),
 'trompa': (.075,-.3,.04,.22,.05,0,.45), 'violines': (.075,-.4,.06,.28,.06,0,.40), 'violas': (.050,.3,.12,.45,.08,0,.42), 'chelos': (.055,.42,.12,.45,.08,0,.40),
 'chelopizz': (.075,.35,.002,.3,0,1,.28), 'bajo': (.070,.2,.06,.35,.05,0,.25), 'bajopizz': (.095,.15,.002,.3,0,1,.22), 'glock': (.05,.45,.002,1.2,0,1,.5)}
def sala(rng):
    n = int(2.1*SR); t = np.arange(n)/SR; ir = np.zeros((n, 2), np.float32)
    for c in (0, 1):
        r = rng.standard_normal(n).astype(np.float32); F = np.fft.rfft(r); f = np.fft.rfftfreq(n, 1/SR)
        for lo, hi, rt in ((120,900,1.9),(900,3000,1.5),(3000,7500,.85)):
            G = F*((f >= lo) & (f < hi)); ir[:, c] += np.fft.irfft(G, n)*np.exp(-6.9*t/rt)*(0.55 if lo == 3000 else 1)
        ir[:int(.018*SR), c] = 0
    return ir/np.sqrt((ir**2).sum(0))
def tocar(clave, base):
    d, T, N, nb, L = componer(clave); rng = np.random.default_rng(d['s']); B = Banco(base)
    corchea = 60/d['v']/(3 if d['c'] == '6/8' else 2)
    # tiempo con respiracion: cede un poco al acabar cada frase y mas al final
    G = np.zeros(nb*L+1)
    for i in range(nb*L):
        b = i/L; r = 1 + (0.05*max(0, (b % 4)-3)) + (0.35*max(0, (b-(nb-2))/2) if b > nb-2 else 0); G[i+1] = G[i]+corchea*r
    def seg(p): i = min(int(p), nb*L-1); return G[i] + (p-i)*(G[i+1]-G[i])
    tot = int((G[-1]+4.5)*SR); seca = np.zeros((tot, 2), np.float32); hum = np.zeros((tot, 2), np.float32)
    for ins, m, p, du, fz, papel in sorted(N, key=lambda n: n[2]):
        g, lado, at, cai, ade, pul, sal = INS[ins]
        t0 = 0.12 + seg(p) - ade + float(np.clip(rng.normal(0, .007), -.015, .015)); fin = 0.12 + seg(min(p+du, nb*L)); dur = max(.12, fin - t0)
        if papel == 'mel' and ins == 'arpa': dur += 1.0; g *= 1.45
        x = B.nota(ins, m, dur+cai, pul); n = len(x); t = np.arange(n)/SR
        e = np.minimum(1, t/at)*np.where(t < dur, 1, np.exp(-4.6*(t-dur)/cai)); k = min(n, 600); e[-k:] *= np.linspace(1, 0, k)
        if papel == 'mel' and not pul and dur > .8: e *= 0.88 + 0.16*np.sin(np.pi*np.clip(t/dur, 0, 1))
        if papel == 'pad' : e *= 0.85 + 0.2*np.sin(np.pi*np.clip(t/dur, 0, 1))
        am = g*fz*float(1+rng.normal(0, .035)); y = x*e[:, None].astype(np.float32)*am
        y = y*np.array([math.cos((lado+1)*math.pi/4), math.sin((lado+1)*math.pi/4)], np.float32)*1.3
        a = int(t0*SR); z = min(tot, a+n); seca[a:z] += y[:z-a]; hum[a:z] += y[:z-a]*sal
    ir = sala(rng); nf = 1 << 17; paso = nf - len(ir); H = np.fft.rfft(ir, nf, axis=0)
    for a in range(0, tot, paso):
        y = np.fft.irfft(np.fft.rfft(hum[a:a+paso], nf, axis=0)*H, nf, axis=0); z = min(tot, a+nf); seca[a:z] += y[:z-a].astype(np.float32)
    k = int(3*SR); seca[-k:] *= np.linspace(1, 0, k)[:, None]**1.5
    return d, N, seca*(0.8/np.abs(seca).max())
if __name__ == '__main__':
    base, sal, cl = sys.argv[1], sys.argv[2], sys.argv[3:]
    for c in (P if cl == ['todas'] else cl):
        if sal == '-':
            d, T, N, nb, L = componer(c); m = choques(N); me = [n for n in N if n[5] == 'mel']
            print(c, d['m'], 'notas', len(N), 'choques', len(m), [(s, a[0], a[1], b[0], b[1], b[2]) for s, a, b in m[:4]], 'melodia', [n[1] for n in me][:24]); continue
        d, N, x = tocar(c, base); w = wave.open(f'{sal}/{c}.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x*32767).astype('<i2').tobytes()); w.close(); print(c, f'{len(x)/SR:.0f}s', 'choques', len(choques(N)), flush=True)
