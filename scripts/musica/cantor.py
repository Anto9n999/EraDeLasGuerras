"""Voces que cantan la letra: frase entera de una vez, con vocales, consonantes, deslizamientos entre notas y temblor que entra tarde.
Sintesis propia (suma de armonicos con las resonancias de la boca). Latin eclesiastico: c y g suaves ante e, i; qu = cu; gn = ñ; ae y oe = e; h muda."""
import re
import numpy as np
SR, S2 = 44100, 22050
#       tres resonancias y brillo: (frecuencia, ancho, fuerza)
BOCA = {'a': ((700, 90, 1), (1180, 100, .62), (2550, 150, .24), (3050, 200, .2)), 'e': ((460, 70, 1), (1800, 110, .42), (2550, 150, .26), (3150, 200, .17)), 'i': ((300, 60, 1), (2150, 120, .3), (2800, 160, .22), (3350, 220, .14)),
        'o': ((470, 75, 1), (830, 90, .62), (2500, 160, .15), (3000, 200, .13)), 'u': ((330, 60, 1), (690, 90, .42), (2400, 160, .08), (2950, 200, .08)),
        'm': ((250, 60, .8), (1000, 200, .1), (2200, 250, .05), (3000, 300, .03)), 'n': ((270, 60, .8), (1450, 200, .13), (2400, 250, .07), (3000, 300, .04)), 'l': ((340, 70, .8), (1250, 150, .3), (2700, 200, .12), (3200, 250, .07)), 'r': ((420, 80, .8), (1350, 150, .35), (1900, 200, .2), (3000, 250, .08))}
#        segundos, voz que queda, boca, ruido (centro, anchura en octavas, fuerza, solo un golpe)
CONS = {'p': (.06, .0, 'u', (700, .8, .35, 1)), 'b': (.05, .15, 'u', (500, .8, .12, 1)), 't': (.06, 0, 'n', (3800, .5, .4, 1)), 'd': (.05, .15, 'n', (3000, .6, .14, 1)), 'k': (.065, 0, 'o', (1700, .5, .4, 1)), 'g': (.05, .15, 'o', (1500, .5, .15, 1)),
        's': (.1, 0, 'i', (6200, .35, .34, 0)), 'f': (.08, 0, 'u', (4500, 1, .16, 0)), 'v': (.06, .4, 'u', (3500, 1, .07, 0)), 'z': (.07, .3, 'i', (5200, .4, .2, 0)), 'C': (.095, 0, 'i', (3300, .4, .38, 0)), 'J': (.075, .2, 'i', (3000, .45, .18, 0)),
        'm': (.075, .5, 'm', None), 'n': (.065, .5, 'n', None), 'l': (.06, .6, 'l', None), 'r': (.045, .4, 'r', None), 'w': (.05, .7, 'u', None), 'y': (.05, .7, 'i', None)}
def fonemas(z):
    """'*car-' -> (['k'], ['a'], ['r'])"""
    z = z.strip('*-').lower().replace('_', '').replace('ae', 'e').replace('oe', 'e').replace('ph', 'f').replace('th', 't').replace('ch', 'k').replace('h', '').replace('qu', 'kw').replace('gn', 'ny').replace('x', 'ks').replace('sc', 'sc').replace('y', 'i' if 'y' in z and not re.search('[aeiou]', z) else 'y')
    z = re.sub('sc(?=[ei])', 'C', z); z = re.sub('cc(?=[ei])', 'C', z); z = re.sub('c(?=[ei])', 'C', z).replace('c', 'k'); z = re.sub('g(?=[ei])', 'J', z).replace('j', 'y'); z = re.sub(r'(.)\1', r'\1', z)
    g = re.match('([^aeiou]*)([aeiou]*)([^aeiou]*)', z); a, v, b = g.groups()
    if len(v) > 1 and v not in ('au', 'eu'): a, v = a+{'i': 'y', 'u': 'w'}.get(v[0], ''), v[1:]
    return [c for c in a if c in CONS], list(v or 'a'), [c for c in b if c in CONS]
def suave(x, n): k = np.hanning(n+2)[1:-1]; return np.convolve(np.pad(x, (n//2, n-1-n//2), 'edge'), k/k.sum(), 'valid')
def canta(notas, g, voces=6, talla=1.0, fuerza=.7, susurro=0., temblor=1., ancho=1.):
    """notas = [(segundo, duracion, midi, silaba o None si sigue la anterior, fuerza)]. Devuelve estereo a 44100 y cuanto empieza antes de la primera nota."""
    PRE = .3; t0 = notas[0][0]-PRE; fin = notas[-1][0]+notas[-1][1]-t0+.45; H = 110; nf = int(fin*S2/H)+2; tf = np.arange(nf)*H/S2
    f, amp, voz = np.zeros(nf), np.zeros(nf), np.ones(nf); F = np.zeros((4, 3, nf)); ruidos = []
    pt = lambda t: min(nf-1, max(0, int((t-t0)*S2/H)))
    par = [fonemas(q[3]) if q[3] else None for q in notas]; act = None; vib = np.zeros(nf)
    boca = lambda c: np.array(BOCA[c]).astype(float)
    for i, (t, d, m, sil, v) in enumerate(notas):
        ant = notas[i-1] if i else None; pega = ant is not None and t-(ant[0]+ant[1]) < .12; a, b = pt(t), pt(t+d)
        if par[i]: act = par[i]
        f[(0 if i == 0 else pt((t+ant[0]+ant[1])/2-.02 if not pega else t-.035)):] = m; hasta = pt(notas[i+1][0]) if i+1 < len(notas) and notas[i+1][0]-(t+d) < .12 else b
        x = np.linspace(0, 1, max(1, hasta-a)); amp[a:hasta] = v*(1-.16*np.exp(-x*d/.05))*(.9+.16*np.sin(np.pi*x**.7) if d > .6 else 1)
        w = np.clip((np.arange(hasta-a)*H/S2-.28)/.45, 0, 1) if d > .5 else np.zeros(hasta-a); vib[a:hasta] = w[:max(0, hasta-a)]
        vs = act[1]; F[:, :, (0 if i == 0 else a):] = boca(vs[0])[:, :, None]
        if len(vs) > 1: k = pt(t+d*.6); F[:, :, k:] = boca(vs[1])[:, :, None]
        def cons(l, t1, t2):   # reparte las consonantes en ese hueco
            tot = sum(CONS[c][0] for c in l); k = min(1, (t2-t1)/tot) if tot else 1; p = t2-tot*k
            for c in l:
                du, qv, bo, ru = CONS[c]; du *= k; u, w = pt(p), max(pt(p)+1, pt(p+du)); voz[u:w] = qv; F[:, :, u:w] = boca(bo)[:, :, None]
                if amp[u:w].max() < .05 and qv: amp[u:w] = v*.8
                if ru: ruidos.append((p+(du*.62 if ru[3] else 0)-t0, du*.38+.012 if ru[3] else du, ru, v))
                p += du
        if par[i] and par[i][0]: cons(par[i][0], t-min(.2, ant[1]*.42 if pega else .2), t)
        ult = i+1 == len(notas) or par[i+1] is not None   # la ultima nota de la silaba lleva la consonante final
        if ult and act[2]:
            sig = sum(CONS[c][0] for c in par[i+1][0]) if i+1 < len(notas) and par[i+1] and notas[i+1][0]-(t+d) < .12 else 0; e = (notas[i+1][0] if sig else t+d)-min(sig, d*.4); cons(act[2], e-min(.14, d*.35), e)
        if hasta == b: amp[b:pt(t+d+.02)] = v
    amp = suave(amp, 13)*suave(voz, 7); F = np.stack([[suave(F[a, b], 15) for b in range(3)] for a in range(4)]); f = suave(f, 15); f -= .55*np.exp(-np.maximum(0, tf-PRE)/.07)*(tf >= PRE-.05)
    n = nf*H; ts = np.arange(n)/S2; L = np.zeros((n, 2)); R = np.zeros((int(fin*SR)+SR//4, 2)); nn = np.arange(0, fin+.4, .13); fr = np.fft.rfftfreq(1024, 1/S2)
    for q in range(voces):
        z = g.normal(0, 1, 6); tl = talla*(1+.03*z[0]); des = z[1]*.045 if voces > 1 else 0; ret = abs(z[2])*.012 if voces > 1 else 0
        st = f+des+np.interp(tf, nn, g.normal(0, .04, len(nn)))+vib*.2*temblor*(1+.25*z[3])*np.sin(2*np.pi*(5.3+.3*z[4])*tf+q*2.4+.3*np.interp(tf, nn, g.normal(0, 1, len(nn)))); hz = 440*2**((st-69)/12)
        ff = F[:, 0]*tl; ff[0] = np.maximum(ff[0], hz*1.02); bw = F[:, 1]; ga = F[:, 2].copy(); p = .5+ancho*(q/(voces-1)-.5) if voces > 1 else .5; pan = np.array([np.cos(p*np.pi/2), np.sin(p*np.pi/2)])*1.41
        ent = lambda x: sum(ga[k]/(1+((x-ff[k])/(bw[k]*(1+.25*talla)))**2)**.8 for k in range(4))+.006
        y = np.zeros(n)
        if susurro < 1:
            ph = 2*np.pi*np.cumsum(np.interp(ts, tf, hz))/S2; ca = 1.12-.5*fuerza
            for h in range(1, int(6200/hz.min())+1):
                e = ent(h*hz)*(h*hz < 9500)*amp*(.35+.65*amp**(.012*h)); y += np.interp(ts, tf, e)/h**ca*np.sin(h*ph)
            y /= np.sqrt((y*y).sum()/max(1, (np.interp(ts, tf, amp) > .1).sum()))+1e-9
        aire = np.zeros(n+1024); ru = g.standard_normal(n+1024); w = np.hanning(1024)
        for k in range(0, n-1024, 256): j = min(nf-1, (k+512)//H); aire[k:k+1024] += np.fft.irfft(np.fft.rfft(ru[k:k+1024]*w)*sum(ga[c][j]/(1+((fr-ff[c][j])/(bw[c][j]*2.2))**2) for c in range(4))*(.3+fr/2600), 1024)*w*amp[j]
        aire = aire[:n]; aire /= np.sqrt((aire*aire).sum()/max(1, (np.interp(ts, tf, amp) > .1).sum()))+1e-9; y = y*(1-susurro)+aire*(susurro*.9+.035)
        L += np.interp(ts, ts+ret, y)[:, None]*pan
        if q < 5:
            for p0, du, (c, an, gg, _), v in ruidos:
                a = int((p0+ret*1.6)*SR); k = int(du*SR*1.35)+40; e = g.standard_normal(k); fq = np.fft.rfftfreq(k, 1/SR); e = np.fft.irfft(np.fft.rfft(e)*np.exp(-(np.log2(np.maximum(fq, 1)/(c*(1+.05*z[5])))/an)**2), k); e *= np.sin(np.pi*np.linspace(0, 1, k)**(.35 if du < .05 else .7))/np.sqrt((e*e).mean()+1e-12)
                a = max(0, a); R[a:a+k] += (e*gg*v*.8*(1.5 if susurro else 1))[:max(0, len(R)-a), None]*pan*(voces/min(5, voces))
    x = np.arange(len(R))/SR; Y = np.stack([np.interp(x, ts, L[:, c], right=0) for c in (0, 1)], 1); return (Y+R)/voces**.6*.1, PRE
