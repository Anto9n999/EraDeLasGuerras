"""Banco de sonidos para las canciones: mide las grabaciones de VSCO 2 CE (CC0) y escribe un indice (afinacion, arranque, fuerza).
Uso: python3 banco.py CARPETA_VSCO indice.json      Leer LEEME.md."""
import sys, os, re, glob, json, wave
import numpy as np
NN = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
# instrumento: (carpeta, patron, semitonos que hay que sumar al nombre del archivo, se deja sonar)
AFINADOS = {
 'violin': ('Strings/Solo Violin/Arco Vib', '_f$', 0, 0), 'violin_c': ('Strings/Solo Violin/spic', '', 12, 1), 'violin_p': ('Strings/Solo Violin/Pizz', '', 0, 1),
 'violines': ('Strings/Violin Section/susVib', '', 12, 0), 'violines_c': ('Strings/Violin Section/Spic', '', 12, 1), 'violines_p': ('Strings/Violin Section/Pizz', '', 12, 1),
 'violas': ('Strings/Viola Section/susvib', '', 12, 0), 'violas_c': ('Strings/Viola Section/spic', '', 12, 1), 'violas_p': ('Strings/Viola Section/pizz', '', 12, 1),
 'chelos': ('Strings/Cello Section/susvib', '', 12, 0), 'chelos_c': ('Strings/Cello Section/spic', '', 12, 1), 'chelos_p': ('Strings/Cello Section/pizzT', '', 12, 1),
 'bajo': ('Strings/Solo Contrabass/SusVib', '', 12, 0), 'bajo_c': ('Strings/Solo Contrabass/Spic', '', 12, 1), 'bajo_p': ('Strings/Solo Contrabass/Pizz', '', 12, 1),
 'arpa': ('Strings/Harp', '', 0, 1),
 'flauta': ('Woodwinds/Flute/susvib', '', 12, 0), 'flauta_c': ('Woodwinds/Flute/stac', '', 12, 1), 'flautin': ('Woodwinds/Piccolo/Sus', '', 12, 0), 'flautin_c': ('Woodwinds/Piccolo/Stac', '', 12, 1),
 'oboe': ('Woodwinds/Oboe/Vib', '', 12, 0), 'oboe_c': ('Woodwinds/Oboe/Stacc', '', 12, 1), 'clarinete': ('Woodwinds/Clarinet/susLong', '', 12, 0), 'clarinete_c': ('Woodwinds/Clarinet/stac', '', 12, 1),
 'fagot': ('Woodwinds/Bassoon/sus', '', 12, 0), 'fagot_c': ('Woodwinds/Bassoon/stac', '', 12, 1),
 'trompeta': ('Brass/Trumpet/sus', '', 12, 0), 'trompeta_c': ('Brass/Trumpet/stac', '', 12, 1), 'sordina': ('Brass/Trumpet/straightM-sus', '', 12, 0),
 'trompa': ('Brass/F Horn/sus', '', 12, 0), 'trompa_c': ('Brass/F Horn/stac', '', 12, 1), 'trombon': ('Brass/Tenor Trombone/sus', '', 12, 0), 'trombon_c': ('Brass/Tenor Trombone/stac', '', 12, 1),
 'tuba': ('Brass/Tuba/sus', '', 12, 0), 'tuba_c': ('Brass/Tuba/stac', '', 12, 1),
 'marimba': ('Percussion/Marimba', '', 12, 1), 'xilofono': ('Percussion/Xylo', '', 12, 1), 'glock': ('Percussion/Glock', '', 12, 1),
 'piano': ('Keys/Upright Piano', '', 0, 1), 'timbal': ('Percussion/Timpani', '', 0, 1),
}
V1 = 'VSCO 1 Percussion/'
GOLPES = {   # percusion sin nota
 'bombo': 'Percussion/BDrumNewhit_v[3-7]*', 'bombo_seco': V1+'drums/bass/bdrum_muted_[mf]*', 'caja': 'Percussion/Snare2-HitSN_v[3-9]*', 'caja_t': 'Percussion/Snare2-taps_v*',
 'redoble': 'Percussion/Snare2-rollSN_v[35]*', 'caja_m': V1+'drums/snare/drum3_marching/snare3_[mpf]*', 'aro': V1+'drums/snare/drum3_marching/snare3_rimshot*',
 'tenor': V1+'drums/tenor/tenor_lower/tenor_[mf]*', 'gigante': V1+'drums/other/ethnic/giant/hand/EthnicLargeHand_hit_[mf]*', 'gigante_m': V1+'drums/other/ethnic/giant/mallet/*', 'gigante_p': V1+'drums/other/ethnic/giant/sticks/*',
 'yunque': 'Percussion/Anvil_Hit1*', 'freno': 'Percussion/BrakeDrum1_Hammer*', 'claves': 'Percussion/Claves1_Hit_v[23]*', 'conga': 'Percussion/Conga-HitN_v[23]*', 'conga_t': 'Percussion/Conga-Tap1*',
 'quinto': 'Percussion/Quinto-HitN_v[23]*', 'quinto_t': 'Percussion/Quinto-Tap1*', 'tumba': 'Percussion/temp/Tumba-HitN_v[23]*', 'cencerro': 'Percussion/Cowbell1_Hit_v[234]*',
 'guiro_l': 'Percussion/Guiro-M*', 'guiro_c': 'Percussion/Guiro-Hit*', 'bongo_a': V1+'drums/other/Bongos/High*', 'bongo_g': V1+'drums/other/Bongos/Low*', 'maraca': V1+'varWood/maraca[1-5]*',
 'shaker': V1+"varWood/Camo's Shaker/*", 'tronco_a': 'Percussion/LogDrumHi*', 'tronco_g': 'Percussion/LogDrumLo*', 'trinquete': 'Percussion/Ratchet1-*', 'pandereta': V1+'varWood/tambourine_[Dd]own*', 'pandereta_a': V1+'varWood/tambourine_up*',
 'triangulo': 'Percussion/temp/Triangle3-Hit_*', 'triangulo_m': 'Percussion/temp/Triangle3-HitM_*', 'plato': V1+'varMetal/Cymbals/susp/susp_hit_softmall_[mf]*', 'plato_sube': V1+'varMetal/Cymbals/susp/susp_hit_softmall_roll2_cresc*', 'platos': V1+'varMetal/Cymbals/clash/crash_hit_ff*',
 'gong': 'Percussion/*ong*', 'cascabel': V1+'varMetal/various/sleighbell1_hit_[123]*', 'latigo': V1+'varWood/slapstick[123]*', 'cucharas': 'Miscellania Raw/Misc 2/spoons*', 'vibraslap': V1+'varWood/vibraslap[12]*',
 'agogo_a': V1+'varMetal/various/agogoBell3*', 'agogo_g': V1+'varMetal/various/agogoBell2*', 'campanillas': 'Percussion/BellTree*', 'cabasa': V1+'varMetal/various/cabasa_[1-6]*', 'viento_c': V1+'varMetal/various/windchimes_desc1*', 'madera': V1+'varWood/wood_click*',
}
# Segunda coleccion, VCSL (Versilian Community Sample Library, CC0, github.com/sgossner/VCSL): (carpeta, patron, se deja sonar). La octava se mide.
VC = {
 'dulce_t': ('Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib', '', 0), 'dulce_t_c': ('Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/Staccato', '', 1),
 'dulce': ('Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/SusVib', '', 0), 'dulce_c': ('Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/Staccato', '', 1),
 'dulce_s': ('Aerophones/Edge-blown Aerophones/Baroque Soprano Recorder/Sustain', '', 0), 'dulce_s_c': ('Aerophones/Edge-blown Aerophones/Baroque Soprano Recorder/Staccato', '', 1),
 'dulce_b': ('Aerophones/Edge-blown Aerophones/Baroque Bass Recorder/SusVib', '', 0), 'ocarina': ('Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/SusVib', '', 0),
 'realejo': ("Aerophones/Edge-blown Aerophones/Renaissance Organ/8'", '', 0), 'didge': ('Aerophones/Lip Aerophones/Didgeridoo', 'Sus', 0),
 'arpa_f': ('Chordophones/Composite Chordophones/Folk Harp', '', 1), 'baston': ('Chordophones/Composite Chordophones/Strumstick/Finger', '', 1),
 'citara': ('Chordophones/Zithers/Dan Tranh/Normal', '', 1), 'citara_v': ('Chordophones/Zithers/Dan Tranh/Vibrato', '', 1), 'clave': ('Chordophones/Zithers/Harpsichord, French/Sustains', '', 1),
 'salterio': ('Chordophones/Zithers/Psaltery, Bowed and Plucked/LongBow', '', 0), 'salterio_p': ('Chordophones/Zithers/Psaltery, Bowed and Plucked/Pluck', '', 1),
 'copas': ('Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow', '', 0), 'kalimba': ('Idiophones/Plucked Idiophones/Kalimba, Kenya', '', 1), 'mbira': ('Idiophones/Plucked Idiophones/Mbira dzaVadzimu Nyamaropa, Zimbabwe, Low B', '', 1),
 'balafon': ('Idiophones/Struck Idiophones/Balafon/Traditional Mallet', '', 1), 'chimes': ('Idiophones/Struck Idiophones/Hand Chimes', '', 1), 'campana': ('Idiophones/Struck Idiophones/Tubular Bells 1', '', 1),
 'vibra': ('Idiophones/Struck Idiophones/Vibraphone/Soft Mallets', '', 1), 'vibra_a': ('Idiophones/Struck Idiophones/Vibraphone/Bowed', '', 0), 'fm': ('Electrophones/TX81Z/FM Piano', '', 1),
}
ID, ME = 'Idiophones/Struck Idiophones/', 'Membranophones/Struck Membranophones/'
VG = {
 'cajon_g': ID+'Cajon/Cajon_hit1_*', 'cajon_a': ID+'Cajon/Cajon_hit2_*', 'cajon_s': ID+'Cajon/Cajon_hit3_*', 'dum': ME+'Darbuka/Darbuka_1_*', 'tek': ME+'Darbuka/Darbuka_3_*', 'ka': ME+'Darbuka/Darbuka_4_*', 'tek2': ME+'Darbuka/Darbuka_5_*', 'dum2': ME+'Darbuka/Darbuka_2_*',
 'pandero_g': ME+'Frame Drum/HDrumL_Hit_*', 'pandero_m': ME+'Frame Drum/HDrumL_HitMuted*', 'pandero_a': ME+'Frame Drum/HDrumS_Hit_*', 'pandero_s': ME+'Frame Drum/HDrumS_HitMuted*', 'tom_a': ME+'Tom 1/Mallet/TomH_HitM*', 'tom_g': ME+'Tom 2/Mallet/*HitM*',
 'caja_r': ME+'Snare Drum, Rope Tension/Low/RopeSnare_low_sn_*', 'caja_rs': ME+'Snare Drum, Rope Tension/Low/RopeSnare_low_ns_*', 'bombo2': ME+'Bass Drum 2/bassdrum_hit_*', 'charles': ID+'Hi-Hat Cymbal/HiHat_HitC*', 'charles_a': ID+'Hi-Hat Cymbal/HiHat_HitLoose*',
 'palma': ID+'Claps/Clap_*', 'palma1': ID+'Claps/SoloClap*', 'freno2': ID+'Brake Drum/BrakeDrum2_Hammer1*', 'freno3': ID+'Brake Drum/BrakeDrum2_Hammer3*', 'freno_s': ID+'Brake Drum/BrakeDrum1_YarnM*', 'freno_arco': ID+'Brake Drum/BrakeDrum1_Bowed*',
 'yunque2': ID+'Anvil/Anvil_Hit2*', 'yunque3': ID+'Anvil/Anvil_Hit3*', 'trinquete2': ID+'Ratchet/Ratchet2_Crank*', 'sacudidor': ID+'Shaker, Small/Mid_ShakerLowFaster_Down*', 'sacudidor_a': ID+'Shaker, Small/Mid_ShakerLowFaster_Up*', 'mar_t': 'Membranophones/Other Membranophones/Ocean Drum/*',
 'crotalo': ID+'Finger Cymbals/*', 'tibet': ID+'Hand Bells, Nepalese/HB_*', 'didge_g': 'Aerophones/Lip Aerophones/Didgeridoo/*Bark*', 'silbato_tren': 'Aerophones/Edge-blown Aerophones/Train Whistle, Toy/*Med*', 'citara_gs': 'Chordophones/Zithers/Dan Tranh/Gliss/Gliss_Up*', 'citara_gb': 'Chordophones/Zithers/Dan Tranh/Gliss/Gliss_Dwn*',
}
def lee(p):
    """WAV de 16, 24 o 32 bits (tambien los que declaran formato extendido) a coma flotante, dos canales."""
    d = open(p, 'rb').read(); i = 12; c = sr = b = 0; dat = b''; fmt = 1
    while i + 8 <= len(d):
        k, n = d[i:i+4], int.from_bytes(d[i+4:i+8], 'little')
        if k == b'fmt ':
            fmt = int.from_bytes(d[i+8:i+10], 'little'); c = int.from_bytes(d[i+10:i+12], 'little'); sr = int.from_bytes(d[i+12:i+16], 'little'); b = int.from_bytes(d[i+22:i+24], 'little')//8
            if fmt == 0xFFFE: fmt = int.from_bytes(d[i+32:i+34], 'little')
        elif k == b'data': dat = d[i+8:i+8+n]
        i += 8 + n + (n & 1)
    dat = dat[:len(dat)//(b*c)*(b*c)]
    if fmt == 3: x = np.frombuffer(dat, '<f4').astype(np.float32)
    elif b == 3: a = np.frombuffer(dat, np.uint8).reshape(-1, 3).astype(np.int32); x = ((a[:, 0] << 8) | (a[:, 1] << 16) | (a[:, 2] << 24)).astype(np.float32)/2**31
    else: x = np.frombuffer(dat, '<i2' if b == 2 else '<i4').astype(np.float32)/2.0**(8*b-1)
    x = x.reshape(-1, c); return (np.repeat(x, 2, 1) if c == 1 else x[:, :2]), sr
def arranque(m, sr):
    e = np.abs(m); k = max(1, sr//500); r = np.sqrt(np.convolve(m*m, np.ones(k)/k, 'same')); return int(np.argmax(r > r.max()*.06))
def fuerza_afin(m, sr, ini, nota):
    """Cuanto se parece el sonido a esa nota (suma de armonicos) y su desvio en semitonos."""
    a = ini + int(.09*sr); s = m[a:a+int(.75*sr)]
    if len(s) < 2000: s = m[ini:]
    N = 1 << 18; S = np.abs(np.fft.rfft(s*np.hanning(len(s)), N)); S /= S.max()+1e-12; f0 = 440*2**((nota-69)/12); mejor = (-1, 0)
    for dv in np.arange(-.6, .61, .02):
        sc = 0
        for h in range(1, 9):
            j = int(round(f0*2**(dv/12)*h*N/sr))
            if j < len(S)-2: sc += np.sqrt(S[j-1:j+2].max())/h**.5
        if sc > mejor[0]: mejor = (sc, float(dv))
    return mejor
def principal(raiz, sal):
    out = {}
    for ins, (car, pat, mas, pul) in AFINADOS.items():
        l = []
        for p in sorted(glob.glob(f'{raiz}/{car}/*.wav')):
            n = os.path.basename(p)[:-4]
            if pat and not re.search(pat, n): continue
            if ins == 'piano':
                g = re.search(r'dyn(\d)_rr(\d)_(\d+)', n)
                if not g or int(g[3]) > 44: continue
                nota, capa = min(108, 21+2*int(g[3])), int(g[1])
            elif ins == 'timbal':
                g = re.search(r'Timpani(\d)_Hit_v(\d)', n)
                if not g: continue
                nota, capa = None, int(g[2])
            else:
                g = re.search(r'_([A-G])(#?)(-?\d)(?:_|$)', n)
                if not g: print('sin nota', n); continue
                nota = NN[g[1]] + (1 if g[2] else 0) + 12*(int(g[3])+1) + mas; v = re.search(r'_v(\d)', n); capa = int(v[1]) if v else 1
            x, sr = lee(p); m = x.mean(1); ini = arranque(m, sr)
            if nota is None: nota = max(range(36, 60), key=lambda q: fuerza_afin(m, sr, ini, q)[0])
            sc, dv = fuerza_afin(m, sr, ini, nota)
            fin = int(np.argmax(np.abs(m[::-1]) > np.abs(m).max()*.02)); fin = len(m)-fin
            z = m[ini:ini+int((.35 if pul else 1.4)*sr)]
            l.append(dict(p=os.path.relpath(p, raiz), nota=nota, dv=round(dv, 3), capa=capa, sr=sr, ini=ini, dur=round((fin-ini)/sr, 2), rms=round(float(np.sqrt((z*z).mean())), 5), pico=round(float(np.abs(m).max()), 4)))
        out[ins] = l; print(ins, len(l), 'notas', sorted({q['nota'] for q in l}), 'desvio max', max([abs(q['dv']) for q in l] or [0]), 'dur', min([q['dur'] for q in l] or [0]), flush=True)
    for ins, pat in GOLPES.items():
        l = []
        for p in sorted(glob.glob(f'{glob.escape(raiz)}/{pat}')):
            if not p.endswith('.wav'): continue
            x, sr = lee(p); m = x.mean(1); ini = arranque(m, sr); z = m[ini:ini+int(.12*sr)]
            l.append(dict(p=os.path.relpath(p, raiz), sr=sr, ini=ini, dur=round((len(m)-ini)/sr, 2), rms=round(float(np.sqrt((z*z).mean())), 5), pico=round(float(np.abs(m).max()), 4)))
        l.sort(key=lambda q: q['rms']); out[ins] = l
        print(ins, len(l), 'dur', [q['dur'] for q in l][:4], flush=True)
    json.dump(out, open(sal, 'w'))
def octava(m, sr, ini, nota):
    """La octava de verdad: la mas grave de las posibles con energia clara en su fundamental."""
    s = m[ini+int(.05*sr):][:int(.8*sr)]; N = 1 << 18; S = np.abs(np.fft.rfft(s*np.hanning(len(s)), N))
    f = lambda q: 440*2**((q-69)/12)*N/sr; e = [S[int(f(nota+o)*.97):int(f(nota+o)*1.03)+2].max() if f(nota+o)*1.03 < len(S)-3 and f(nota+o)*sr/N > 38 else 0 for o in (-12, 0, 12, 24)]
    return next(o for o, v in zip((-12, 0, 12, 24), e) if v > .1*max(e))
def segunda(raiz, otra, sal):
    """Anade VCSL al indice."""
    out = json.load(open(sal)); from collections import Counter
    for ins, (car, pat, pul) in VC.items():
        l = []
        for p in sorted(glob.glob(f'{glob.escape(otra+"/"+car)}/*.wav')):
            n = os.path.basename(p)[:-4]
            if pat and pat not in n: continue
            x, sr = lee(p); m = x.mean(1); ini = arranque(m, sr)
            if ins == 'didge': S = np.abs(np.fft.rfft(m[ini:ini+2*sr]*np.hanning(len(m[ini:ini+2*sr])), 1 << 18)); f = np.arange(len(S))*sr/(1 << 18); k = (f > 45) & (f < 140); nota = int(round(69+12*np.log2(f[k][S[k].argmax()]/440)))
            else:
                g = re.search(r'(?:^|_)([A-Ga-g])(#?)(\d)(?=_|$)', n)
                if not g: print('sin nota', n); continue
                nota = NN[g[1].upper()]+(1 if g[2] else 0)+12*(int(g[3])+1)
            l.append([p, nota, n, m, sr, ini])
        oc = 0 if ins == 'didge' else Counter(octava(q[3], q[4], q[5], q[1]) for q in l).most_common(1)[0][0]; r = []
        for p, nota, n, m, sr, ini in l:
            nota += oc; _, dv = fuerza_afin(m, sr, ini, nota); v = re.search(r'_vl?(\d)', n); capa = int(v[1]) if v else {'pp': 1, 'p': 1, 'mf': 1, 'f': 2, 'ff': 3, 'fff': 3}.get((re.search(r'_(pp|p|mf|fff|ff|f)(_|$)', n) or [0, ''])[1], 1)
            fin = len(m)-int(np.argmax(np.abs(m[::-1]) > np.abs(m).max()*.02)); z = m[ini:ini+int((.35 if pul else 1.4)*sr)]
            r.append(dict(p=os.path.relpath(p, raiz), nota=nota, dv=round(dv, 3), capa=capa, sr=sr, ini=ini, dur=round((fin-ini)/sr, 2), rms=round(float(np.sqrt((z*z).mean())), 5), pico=round(float(np.abs(m).max()), 4), pul=pul))
        out[ins] = r; print(ins, len(r), 'octava', oc, 'notas', sorted({q['nota'] for q in r}), 'desvio', [q['dv'] for q in r if abs(q['dv']) > .25], 'dur', min([q['dur'] for q in r] or [0]), flush=True)
    for ins, pat in VG.items():
        l = []
        for p in sorted(glob.glob(f'{glob.escape(otra)}/{pat}')):
            if p.endswith('.wav'): x, sr = lee(p); m = x.mean(1); ini = arranque(m, sr); z = m[ini:ini+int(.12*sr)]; l.append(dict(p=os.path.relpath(p, raiz), sr=sr, ini=ini, dur=round((len(m)-ini)/sr, 2), rms=round(float(np.sqrt((z*z).mean())), 5), pico=round(float(np.abs(m).max()), 4)))
        l.sort(key=lambda q: q['rms']); out[ins] = l; print(ins, len(l), [q['dur'] for q in l][:4])
    json.dump(out, open(sal, 'w'))
if __name__ == '__main__':   # python3 banco.py VSCO indice.json [VCSL]
    if len(sys.argv) < 4: principal(sys.argv[1], sys.argv[2])
    else: segunda(sys.argv[1], sys.argv[3], sys.argv[2])
