"""LUCERNA PARVA (La lamparita) — el bardo cuenta junto al fuego. El laúd cuenta y el oboe hace de voz: la letra está escrita, pero casi toda se dice sin cantarla;
el coro solo entra para la última parte del cuento, doblado por las violas.

STROPHA I                          ESTROFA 1
Olim draco sine flamma             Hubo una vez un dragón sin llama
solus errabat per nives;           que vagaba solo por la nieve;
puella lucernam dedit:             una niña le dio una lámpara:
sic narrabat avus meus.            así lo contaba mi abuelo.

STROPHA II                         ESTROFA 2
Nunc per noctem duo volant         Ahora vuelan los dos en la noche
inter nubes et carinas;            entre las nubes y los barcos;
si stellam cadentem vides,         si ves caer una estrella,
illa parva est lucerna.            es aquella lamparita.
"""
from estudio import Obra, Seccion
DATOS = dict(clave='bardo', titulo='Lucerna parva', compas='6/4', modo='sol dórico, vuelo en si bemol mayor', tono=-2, forma='laúd, el cuento, el cuento con chelos, el vuelo, la tormenta, el final del cuento con coro, el vuelo entero, laúd', animo='balada junto al fuego', solistas='laúd, oboe, chelos, violines, coro bajo al final')
def cancion():
    C = Obra('bardo', DATOS['titulo'], 12, 200, (0, 2, 3, 6, 8, 9), sala=1.9, semilla=212, deriva=.012, rubato=2, balance={'seg': -7, 'arm': -8, 'bajo': -9, 'perc': -14, 'fx': -15}, eq=[(300, -1.5, 1), ('a', 6500, 1)], lados={'laud': -.15}); C.escala = {7, 9, 10, 0, 2, 4, 5}
    aV = 'Gm:6 Eb:6 | F:4 Bb:4 Am:4 | Gm:6 F:6 | Eb:3 C:3 Dm:3 Gm:3'
    mel = ['g4 a4 bb4:3 c5 d5 c5 bb4:3 g4 |', 'a4:2 bb4 c5 d5:3 f5 e5 d5:2 a4 |', 'bb4 d5:3 c5 bb4 c5:2 a4 g4:2 f4 |', 'g4:2 a4 bb4:2 a4 g4:2 f4 g4:2 g4 |']
    V1 = Seccion(C, list(zip(['*o-lim *dra-co *si-ne *flam-ma', '*so-lus er-*ra-bat per *ni-ves', 'pu-*el-la lu-*cer-nam *de-dit', '*sic nar-*ra-bat *a-vus *me-us'], mel)), aV)
    V2 = Seccion(C, list(zip(['*nunc per *noc-tem *du-o *vo-lant', '*in-ter *nu-bes *et ca-*ri-nas', 'si *stel-lam ca-*den-tem *vi-des', '*il-la *par-va *est lu-*cer-na'], [mel[0], mel[1], mel[2], 'g4:2 a4 bb4:2 a4 g4 f4 g4:3 g4 |'])), aV)
    aF = 'Bb | Eb:6 Bb:6 | Cm | Dsus4:6 D7:6 | Gm:6 F:6 | Eb:6 Bb:6 | Cm:6 D7:6 | Gm'
    F = Seccion(C, [('', 'd5:4 f5:2 bb5:4 a5:2 | g5:3 f5 eb5:2 d5:6 |'), ('', 'eb5:4 g5:2 c6:4 bb5:2 | a5:3 g5 a5:2 f#5:4 r:2 |'), ('', 'bb5:4 d6:2 c6:3 a5 f5:2 | g5:4 eb5:2 d5:6 |'), ('', 'eb5:2 g5:2 c6:2 bb5:2 a5:2 f#5:2 | g5:9 r:3 |')], aF)   # el vuelo: el mismo salto del cuento, con las alas abiertas
    def laud(a, c, f, hasta=None): C.arpegio('laud', '0 2 3 4 3 2 1 2 3 4 3 2|0 2 3 2 4 2 1 2 3 2 4 3', a, c, f, n=4, lo=43, hi=72, centro=57, largo=3, hasta=hasta)
    def grave(a, c, f): C.bajo('bajo', 'R:6 R:6|R:4 5:2 R:6', a, c, f, lo=31)
    c = 0; a = C.sitio(c, 'Gm | Gm:6 F:6', 'laúd', -6); C.linea('g3 d4 g4 a4 bb4:2 g3 d4 g4 c5 bb4:2 | g3 d4 g4 a4 bb4 a4 f3 c4 f4 a4 g4 f4', c, 'laud', .75, 'mel'); C.linea('g2:12 | g2:6 f2:6', c, 'bajo', .35, 'bajo'); C.tiempo(c, c+1, .85, 1)
    c = 2; a = C.sitio(c, aV+' | Gm:6 F:6 | Eb:6 Dm:6', 'el cuento', -4, arm=6); C.canta(V1, c, 'oboe', 0, .75, art='l'); laud(a, c, .6); C.linea('r:12 | r:12 | r:12 | r:12 | r:3 d5 c5 bb4 c5:3 a4:3 | bb4:3 g4:3 a4:6', c, 'laud', .75, 'mel'); C.colchon(['violas', 'violas'], a, c, .3, n=2, lo=53, hi=68, centro=60, desde=2)
    c = 8; a = C.sitio(c, aV+' | Gm:6 F:6 | Ebmaj7:6 F:6', 'el cuento, con chelos', -3, arm=4, perc=3); C.canta(V1, c, 'chelos', -1, .75, art='l', adorno=1); laud(a, c, .6); C.linea('r:3 d5:6 c5:3 | r:6 f5:3 e5:3 | r:3 bb4:3 r:3 a4:3 | r:12 | bb4:3 d5 c5 bb4 c5:3 d5 c5 a4 | g4 bb4 d5 g5:3 a5:6', c, 'dulce_t', .55, 'seg', art='l'); C.linea('r:12 | r:12 | r:12 | r:12 | d4:6 c4:6 | bb3 d4 g4 bb4:3 c5:6', c, 'violines', .5, 'mel', art='l'); grave(a, c, .45); C.ritmo('pandero_g', 'x.....x.....', c+2, 4, .4)
    def vuelo(c, dB, f, todo=0):
        a = C.sitio(c, F.ac, 'el vuelo', dB); C.canta(F, c, 'violines', 0, f, art='l'); C.canta(F, c, 'oboe' if not todo else 'flauta', 0, .5, 'mel', art='l'); C.canta(F, c, 'chelos', -1, .6, 'seg', art='l'); C.arpegio('arpa_f', '0 1 2 3 4 5 6 5 4 3 2 1', a, c, .55, n=4, lo=43, hi=70, centro=56, largo=3); C.colchon(['violas', 'violas', 'violas'], a, c, .45, lo=50, hi=70, centro=60); grave(a, c, .6); C.ritmo('pandero_g', 'X..o..x..o..', c, 8, .5); C.ritmo('sacudidor', 'x.go.gx.go.g', c, 8, .4)
        C.linea('r:6 d4:2 f4:2 bb4:2 | r:12 | r:6 g4:2 c5:2 eb5:2 | r:6 d4:2 f#4:2 a4:2 | r:12 | r:6 bb3:2 d4:2 f4:2 | r:12 | r:3 g4 a4 bb4 d5:6', c, 'trompa' if todo else 'laud', .6, 'seg', oct=0)
        if todo: C.entona(F, c, 8, 1, -1, .5, 'seg', d=.75); C.ritmo('plato_sube', '......x.....', c+3, 1, .4, d=6); C.ritmo('timbal', 'x...........', c+4, 1, .4, m=43)
        return a
    c = 14; vuelo(c, -2, .8)
    # la tormenta: el motivo del cuento, partido y en menor, cada vez mas agudo
    c = 22; a = C.sitio(c, 'Gm | Cm/Eb | A7:6 Bb:6 | D7', 'la tormenta', -2); C.linea('g4 a4 bb4:3 r g4 a4 bb4:3 r | g4 c5 eb5:3 r g4 c5 eb5:3 r | a4 c#5 e5:3 r bb4 d5 f5:3 r | f#5 g5 a5:4 c6:3 bb5 a5 f#5', c, 'violines', .8, 'mel'); C.linea('g2 a2 bb2 a2 g2 a2 g2 a2 bb2 a2 g2 f2 | eb2 f2 g2 f2 eb2 f2 eb2 g2 c3 g2 eb2 c2 | a2 c#3 e3 c#3 a2 c#3 bb2 d3 f3 d3 bb2 f2 | d3 c3 a2 f#2 d2 f#2 a2 c3 d3 c3 a2 f#2', c, 'chelos', .75, 'seg', art='s'); C.colchon(['violas', 'violas', 'violas'], a, c, .5, lo=50, hi=70, centro=60); C.linea('g2:12 | eb2:12 | a2:6 bb2:6 | d2:12', c, 'bajo', .6, 'bajo'); C.ritmo('pandero_g', 'X..X..X..x.x|X..X..X.xx.x', c, 4, .8, crece=.2); C.ritmo('mar_t', 'x...........', c, 2, .6, 'fx', d=22); C.ritmo('plato_sube', 'x...........', c+3, 1, .5, d=10); C.crece(c, c+4, .8, 1.15); C.tiempo(c, c+3, 1.05, 1.12); C.tiempo(c+3, c+4, 1, .75)
    c = 26; a = C.sitio(c, aV+' | Gm:6 F:6 | Eb:6 F:6', 'el final del cuento', -5, arm=6); C.entona(V2, c, 8, .97, -1, .6, 'mel', d=.6, temblor=.7); C.canta(V2, c, 'chelos', -1, .5, 'mel', art='l'); C.canta(V2, c, 'laud', 0, .55, 'mel'); laud(a, c, .5); C.linea('d6:12 | r:12 | g5:12 | r:12 | bb5:6 a5:6 | g5:6 a5:6', c, 'chimes', .4, 'fx'); C.linea('r:12 | r:12 | r:12 | r:12 | d5:3 c5 bb4 g4 c5:3 a4:3 | bb4 d5 g5 bb5:3 c6:6', c, 'oboe', .65, 'mel', art='l')
    c = 32; vuelo(c, 0, .9, 1)
    c = 40; a = C.sitio(c, 'Gm:6 Eb:6 | Eb:3 C:3 Dm:3 Gm:3 | G5', 'laúd', -7); C.linea('g4 a4 bb4:3 c5 d5 c5 bb4:3 g4 | g4:2 a4 bb4:2 a4 g4:2 f4 g4:3 | r:12', c, 'oboe', .6, 'mel', art='l'); laud(a, c, .5, 2); C.linea('g3 d4 g4 a4 bb4:2 g4:6', c+2, 'laud', .65, 'mel'); C.bajo('bajo', 'R:12', a, c, .3, lo=31, desde=2); C.tiempo(c, c+3, 1, .7)
    return C, [V1, V2, F]
