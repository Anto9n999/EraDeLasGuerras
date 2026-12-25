"""TERRA PULSAT (La tierra late) — de noche, alrededor del fuego: uno llama y todos contestan. Los abuelos duermen, pero no callan.
Doce por ocho con la clave de campana africana; balafón y mbira se reparten el mismo dibujo, uno en los huecos del otro.

VOX ET CHORUS                      VOZ Y CORO
Terra pulsat! — Audi cor!          ¡La tierra late! — ¡Oye el corazón!
Ignis saltat! — Canta, nox!        ¡El fuego salta! — ¡Canta, noche!
Avi dormiunt, — non tacent;        Los abuelos duermen, — no callan;
ossa canunt: — nos sumus.          los huesos cantan: — somos nosotros.

REFRENUM                           ESTRIBILLO
Oe, oe, mater terra,               Oé, oé, madre tierra,
da nobis imbrem, da flammam!       ¡danos lluvia, danos llama!
Oe, oe, mater terra,               Oé, oé, madre tierra,
nos tibi damus choream.            nosotros te damos el baile.
"""
from estudio import Obra, Seccion
DATOS = dict(clave='tribal', titulo='Terra pulsat', compas='12/8', modo='si menor pentatónico', tono=2, forma='latido, mbira, llamada y respuesta dos veces, estribillo, solo de ocarina, llamada, estribillo, tambores y palmas a solas, estribillo doble, latido', animo='fuego de campamento', solistas='voz que llama y coro, ocarina, balafón, mbira, didyeridú')
def cancion():
    C = Obra('tribal', DATOS['titulo'], 12, 318, (0, 3, 6, 9), sala=1.4, semilla=104, deriva=.008, balance={'seg': -6, 'arm': -8, 'bajo': -9, 'perc': -8, 'fx': -14}, eq=[(280, -1.5, 1), ('a', 4000, 1.5)], micro={'agogo_a': -.003, 'agogo_g': -.003, 'palma': .008, 'sacudidor': .004, 'tom_g': .002}, peso={'agogo_a': .3, 'agogo_g': .3}); C.escala = {11, 1, 2, 4, 6, 7, 9}
    aD = 'Bm | Bm:6 Em:6 | G:6 A:6 | Bm'
    D = Seccion(C, [('*ter-ra *pul-sat', 'f#5:2 e5 f#5:2 d5 r:6 |'), ('*ig-nis *sal-tat', 'a5:2 f#5 e5:2 f#5 r:6 |'), ('*a-vi *dor-mi-unt', 'b5:2 a5 f#5:1 e5 d5 r:6 |'), ('*os-sa *ca-nunt', 'f#5:2 e5 d5:2 e5 r:6 |')], aD)
    O_ = Seccion(C, [('*au-di *cor', 'r:6 b4:2 d5 b4:3 |'), ('*can-ta *nox', 'r:6 e5:2 d5 b4:3 |'), ('*non *ta-cent', 'r:6 e5 f#5:2 e5:3 |'), ('*nos *su-mus', 'r:6 d5 b4:2 b4:3 |')], aD)
    E = Seccion(C, [('*o-*e *o-*e', 'f#5:2 b5:3 r a5:2 f#5:4 |'), ('*ma-ter *ter-ra', 'e5:2 f#5 a5:5 f#5:4 |'), ('da *no-bis *im-brem da *flam-mam', 'f#5 b5:2 a5 f#5:2 e5 d5:2 e5:3 | f#5:5 r:7 |'), ('*o-*e *o-*e', 'f#5:2 b5:3 r a5:2 f#5:4 |'), ('*ma-ter *ter-ra', 'e5:2 f#5 a5:5 f#5:4 |'), ('nos *ti-bi *da-mus cho-*re-am', 'f#5 b5:2 a5 f#5:2 e5 d5:2 e5:3 | b4:5 r:7 |')], 'Bm | D | Bm:6 Em:6 | F#m | Bm | G | Bm:6 A:6 | Bm')
    def tejido(a, c, f, bal=1, mb=1, papel='arm'):   # el mismo dibujo repartido entre dos
        if mb: C.arpegio('mbira', '0 . 2 . 1 . 3 . 2 . 1 .|0 . 2 . 3 . 1 . 2 . 0 .', a, c, f, n=4, lo=54, hi=76, centro=64, largo=2, papel=papel)
        if bal: C.arpegio('balafon', '. 2 . 1 . 3 . 2 . 3 . 1|. 3 . 1 . 2 . 3 . 1 . 2', a, c, f*.95, n=4, lo=61, hi=81, centro=70, largo=1.5, papel=papel)
    def tambores(c, n, f, lleno=0):
        C.ritmo('agogo_a', 'x.o.oo.x.o.o', c, n, f*.7); C.ritmo('tom_g', 'X.....x..x..|X.....x.x...', c, n, f); C.ritmo('tom_a', '...x.gg..xgx|..gx.gg..x.x', c, n, f*.8); C.ritmo('sacudidor', 'x.go.gx.go.g', c, n, f*.7); C.ritmo('sacudidor_a', '.g..g..g..g.', c, n, f*.7)
        if lleno: C.ritmo('palma', '...X.....X..|...X.....X.x', c, n, f*.8); C.ritmo('pandero_g', 'X.....o.....', c, n, f*.9); C.ritmo('tronco_a', 'x.xx.x.xx.x.', c, n, f*.5); C.ritmo('pandero_s', 'g.gog.g.gog.', c, n, f*.7)
        C.ritmo('tom_a', 'x.xx.xxxxXXX' if lleno else '......x.xxxx', c+n-1, 1, f*.8); C.ritmo('tom_g', '......X..X.X', c+n-1, 1, f*.8)
    def suelo(c, n, f):
        for i in range(0, n, 2): C.pon('didge', 35, (c+i)*12, 21, f, 'bajo')
        C.ritmo('didge_g', '............|.........x..', c, n, f*.5, 'fx')
    def bajo(a, c, f): C.bajo('bajo_p', 'R:3 r 5:2 R:3 r 5 8|R:3 r 5:2 R:2 5 8:2 p', a, c, f, lo=33)
    c = 0; a = C.sitio(c, 'B5 | B5 | B5 | B5', 'latido', -8); suelo(c, 4, .7); C.ritmo('pandero_g', 'X..o........', c, 4, .7); C.ritmo('sacudidor', 'x.....o.....', c+1, 3, .6); C.linea('r:12 | r:9 f#5:1 a5 b5 | b5:9 a5:3 | f#5:5 r:4 e5 f#5:2', c, 'ocarina', .6, 'mel', art='l'); C.ritmo('tronco_g', '......x..x..', c+2, 2, .5)
    c = 4; a = C.sitio(c, aD, 'mbira', -5); suelo(c, 4, .7); tejido(a, c, .6, 0, 1, 'mel'); C.ritmo('pandero_g', 'X..o..x.....', c, 4, .7); C.ritmo('agogo_a', 'x.o.oo.x.o.o', c+1, 3, .5); C.ritmo('sacudidor', 'x.go.gx.go.g', c+1, 3, .6); C.arpegio('balafon', '. 2 . 1 . 3 . 2 . 3 . 1', a, c, .5, n=4, lo=61, hi=81, centro=70, desde=2, papel='seg'); C.ritmo('tom_a', '......x.xxxx', c+3, 1, .6)
    for k, c in enumerate((8, 12)):
        a = C.sitio(c, aD, 'llamada y respuesta', -3); C.entona(D, c, 1, 1.02, -1, .85, 'mel', d=.35, temblor=.7); C.entona(O_, c, 9, 1, -1, .85, 'mel', d=.5, temblor=.6); tejido(a, c, .5); tambores(c, 4, .55+.1*k, k); suelo(c, 4, .6)
        if k: C.entona(O_, c, 5, 1.18, 0, .7, 'mel', d=.5, temblor=.6, lado=.3); C.canta(D, c, 'ocarina', 0, .55, 'seg'); bajo(a, c, .6)
        C.ritmo('palma', '........x..x|...........x', c, 4, .5)
    def estribillo(c, f, extra=0, dB=-1):
        a = C.sitio(c, E.ac, 'estribillo', dB); C.entona(E, c, 9, 1, -1, .9, 'mel', d=.45, temblor=.6); C.entona(E, c, 7, 1.18, 0, .8, 'mel', d=.45, temblor=.6); C.canta(E, c, 'balafon', 0, .6, 'seg'); tejido(a, c, .5, 0); tambores(c, 8, f, 1); suelo(c, 8, .6); bajo(a, c, .7)
        C.linea('r:12 | r:12 | r:12 | r:6 b4 d5 e5 f#5 a5 b5 | r:12 | r:12 | r:12 | r:6 b5 a5 f#5 e5 d5 b4', c, 'balafon', .75, 'seg')
        if extra: C.entona(E, c, 5, 1.18, 0, .55, 'seg', d=.5, temblor=.6, tercera=lambda m: {78: 74, 83: 78, 81: 78, 76: 73, 74: 71, 71: 66}.get(m, m-3), lado=.35); C.linea('r:12 | r:6 a5:2 b5 d6:3 | r:12 | f#6:5 r:7 | r:12 | r:6 a5:2 b5 d6:3 | r:12 | b5:5 r:7', c, 'flauta', .6, 'seg'); C.ritmo('bombo2', 'X.....x.....', c, 8, .6)
        return a
    estribillo(16, .75)
    aS = 'G | G | A | A | Em | Em | F#m | F#m'
    c = 24; a = C.sitio(c, aS, 'solo de ocarina', -3); C.linea('b4:2 d5 f#5:5 e5:1 d5:3 | r:3 d5:1 e5 f#5 a5:2 f#5 e5:3 | c#5:2 e5 a5:6 f#5 a5 b5 | b5:1 a5 f#5 e5:5 r:4 | e5:2 g5 b5:4 a5:2 g5:1 f#5 e5 | f#5:3 e5:2 d5 b4:5 r | f#5 a5 b5 c#6:3 b5 a5 f#5 a5:3 | c#6:2 b5 a5:2 f#5 e5:2 c#5 f#4:3', c, 'ocarina', .85, 'mel'); tejido(a, c, .6); tambores(c, 8, .55); suelo(c, 2, .5); bajo(a, c, .6); C.linea('b3+d4:12 | b3+d4:9 r:3 | c#4+e4:12 | c#4+e4:9 r:3 | b3+e4:12 | b3+e4:9 r:3 | a3+c#4:12 | a3+c#4:9 r:3', c, 'coro', .5, 'arm')
    c = 32; a = C.sitio(c, aD, 'llamada y respuesta', -3); C.entona(D, c, 1, 1.25, 0, .8, 'mel', d=.35, temblor=.6); C.entona(O_, c, 9, 1, -1, .85, 'mel', d=.5, temblor=.6); C.entona(O_, c, 6, 1.18, 0, .75, 'mel', d=.5, temblor=.6, lado=.3); C.canta(D, c, 'balafon', 0, .6, 'seg'); tejido(a, c, .55); tambores(c, 4, .65, 1); suelo(c, 4, .6); bajo(a, c, .65)
    estribillo(36, .8, 1)
    # tambores a solas: preguntan los graves y contestan las palmas
    c = 44; a = C.sitio(c, 'B5 | B5 | B5 | B5', 'tambores', -3); G = Seccion(C, [('*o-*e', 'r:9 b4 d5:2 |'), ('*o-*e', 'r:9 e5 f#5:2 |'), ('*o-*e *o-*e', 'r:3 b4 d5:2 r:3 e5 f#5:2 |'), ('*o-*e *o-*e *o-*e *o-*e', 'b4 d5:2 d5 e5:2 e5 f#5:2 f#5:1 a5:2 |')], 'B5 | B5 | B5 | B5'); C.entona(G, c, 10, 1, -1, .95, 'mel', d=.4, temblor=.3); C.entona(G, c, 7, 1.18, 0, .85, 'mel', d=.4, temblor=.3)
    C.ritmo('tom_g', 'X..X.xX.x...|X..X.xX.x...|X.x...X.x...|X..X..X..X..', c, 4, .95); C.ritmo('pandero_g', 'X.....X.....', c, 4, .8); C.ritmo('tom_a', '.xx.xx.xxo..|.xx.xx.xxo..|...oxx...oxx|xxxxxxxxxXXX', c, 4, .8); C.ritmo('palma', '.........xX.|.........xX.|....X.....X.|X..X..X..X..', c, 4, .9); C.ritmo('agogo_a', 'x.o.oo.x.o.o', c, 4, .6); C.ritmo('tronco_g', 'x..x..x..x..', c, 4, .6); suelo(c, 4, .7); C.ritmo('sacudidor', 'x.go.gx.go.g', c, 4, .7); C.crece(c, c+4, .85, 1.1)
    estribillo(48, .85, 1, 0); estribillo(56, .9, 1, 0); C.linea('r:12 | b5 a5 f#5 a5 f#5 e5 d5:3 r:3 | r:12 | r:3 f#5 a5 b5 d6 b5 a5 f#5:3 | r:12 | b5 a5 f#5 a5 f#5 e5 d5:3 r:3 | r:12 | r:12', 56, 'ocarina', .6, 'seg')
    c = 64; a = C.sitio(c, 'Bm | Bm | B5 | B5', 'latido', -6); suelo(c, 4, .7); tejido(a, c, .5, 0); C.ritmo('pandero_g', 'X..o........', c, 3, .8); C.ritmo('pandero_g', 'X...........', c+3, 1, .7); C.ritmo('sacudidor', 'x.....o.....', c, 3, .6); L = Seccion(C, [('*ter-ra *pul-sat', 'f#5:2 e5 f#5:2 d5 r:6 |'), ('*au-di *cor', 'b4:2 d5 b4:6 r:3 |')], 'Bm | Bm'); C.entona(L, c, 1, 1.02, -1, .7, 'mel', d=.5, hasta=1); C.entona(L, c, 9, 1, -1, .6, 'mel', d=.6, desde=1); C.linea('r:12 | r:12 | r:3 f#5 a5 b5 b5:6 | b4:9 r:3', c, 'ocarina', .55, 'mel', art='l'); C.tiempo(c+1, c+4, 1, .8)
    return C, [D, O_, E]
