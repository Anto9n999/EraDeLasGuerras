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
if __name__ == '__main__': principal(sys.argv[1], sys.argv[2])
