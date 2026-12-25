"""QUANTI CONSTAT? (¿Cuánto cuesta?) — regateo en el mercado: el vendedor (trompeta) y la clienta (clarinete) discuten y el precio va bajando por la escala, número a número.
Compás de nueve corto-corto-corto-largo: «quan-ti con-stat» tiene justo ese paso.

STROPHA I                          ESTROFA 1
Hic est piper, hic est cornu,      Aquí hay pimienta, aquí hay un cuerno,
draconina squama rara;             rara escama de dragón;
hic est ovum — ne frangatur! —     aquí hay un huevo, ¡que no se rompa!,
quod iam movet et me spectat.      que ya se mueve y me mira.

REFRENUM                           ESTRIBILLO
— Quanti constat? — Decem nummis!  — ¿Cuánto cuesta? — ¡Diez monedas!
— Nimis carum! Vale, vale!         — ¡Carísimo! ¡Adiós, adiós!
— Novem! Octo! Septem! Sex!        — ¡Nueve! ¡Ocho! ¡Siete! ¡Seis!
— Quinque tantum! — Mane, mane!    — ¡Solo cinco! — ¡Quédate, quédate!
— Affer nummos!                    — ¡Trae las monedas!

STROPHA II                         ESTROFA 2
Haec est rota quae non currit,     Esta es una rueda que no corre,
haec caldaria quae plorat;         esta, una caldera que llora;
omnia sunt quasi nova,             todo está casi nuevo,
nemo umquam reportavit.            nadie lo ha devuelto nunca.
"""
from estudio import Obra, Seccion
DATOS = dict(clave='mercado', titulo='Quanti constat?', compas='9/8 (2+2+2+3)', modo='la frigio mayor (oriental); estribillo en fa, luego en sol', tono=5, cambia=(48, 7), forma='pregón, estrofa, regateo, estrofa, regateo, solo libre de cítara, el mercado se llena, regateo doble un tono más arriba, trato hecho', animo='mercado, regateo', solistas='oboe, trompeta contra clarinete, cítara, darbuka, monedas')
def cancion():
    C = Obra('mercado', DATOS['titulo'], 9, 286, (0, 2, 4, 6), sala=1.0, semilla=93, balance={'seg': -7, 'arm': -9, 'bajo': -6.5, 'perc': -8, 'fx': -15}, eq=[(300, -1, 1)], micro={'tek': .003, 'baston': .005, 'palma': .006}, peso={'crotalo': .9, 'escape': .7, 'muelle': 1, 'engrane_a': .45, 'engrane_b': .45}); C.escala = {9, 10, 1, 2, 4, 5, 7}
    mel = ['a4 bb4 c#5:2 ~d5:2 c#5:3 | bb4 c5 d5:2 ~e5:2 d5:3 |', 'd5 e5 f5:2 ~e5:2 d5:3 | e5:2 d5:2 c#5:2 ~bb4 a4:2 |', 'a4 bb4 c#5:2 ~d5:2 c#5:3 | e5 f5 g5:2 ~f5:2 e5:3 |', 'f5 e5 d5:2 ~c#5:2 d5:3 | c#5:2 bb4:2 c#5:2 a4:3 |']; acV = 'A | Gm | Dm | A | A | C | Dm | Gm:4 A:5'
    V1 = Seccion(C, list(zip(['hic est *pi-per hic est *cor-nu', 'dra-co-*ni-na *squa-ma *ra-ra', 'hic est *o-vum ne fran-*ga-tur', 'quod iam *mo-vet et me *spec-tat'], mel)), acV)
    V2 = Seccion(C, [('haec est *ro-ta quae non *cur-rit', mel[0]), ('haec cal-*da-ri-a quae *plo-rat', 'd5 e5 f5:2 e5:2 d5:3 | e5:2 c#5:4 a4:3 |'), ('*om-ni-a sunt *qua-si *no-va', 'c#5:2 a4:2 c#5:2 d5:3 | g5:2 f5:2 g5:2 e5:3 |'), ('*ne-mo *um-quam re-por-*ta-vit', 'f5:2 e5:2 f5:2 d5:3 | bb4:2 bb4:2 c#5:2 a4:3 |')], acV)
    E = Seccion(C, [('*quan-ti *con-stat', 'a4:2 c5:2 f5:2 a5:3 |'), ('*de-cem *num-mis', 'bb5:2 a5:2 g5:2 f5:3 |'), ('*ni-mis *ca-rum', 'c5:2 e5:2 g5:2 bb5:3 |'), ('*va-le *va-le', 'a5:2 g5:2 e5:2 f5:3 |'), ('*no-vem *oc-to *sep-tem *sex', 'a5 a5 g5 g5 f5 f5 e5:3 |'), ('*quin-que *tan-tum', 'e5:2 d5:2 c#5:2 d5:3 |'), ('*ma-ne *ma-ne', 'f5:2 g5:2 a5:2 bb5:3 |'), ('*af-fer *num-mos', 'a5:2 f5:2 e5:2 a4:3 |')], 'F | Bb:4 C7:2 F:3 | C7 | F:2 C7:4 F:3 | Dm:6 A7:3 | A7:6 Dm:3 | Bb | Dm:4 A:5')
    CI, TR = [(0, 1), (2, 4), (5, 6)], [(1, 2), (4, 5), (6, 8)]   # clienta y vendedor, compas a compas
    def ritmo(c, n, f, lleno=0):
        C.ritmo('dum', 'X...x....|X...x..o.', c, n, f); C.ritmo('tek', '..x...xgo|..x.g.x.x', c, n, f*.9); C.ritmo('ka', '.g.o.g...', c, n, f*.7)
        if lleno: C.ritmo('palma', '..x...X..', c, n, f*.7); C.ritmo('pandereta', 'g.x.g.x.o', c, n, f*.6); C.ritmo('engrane_a', 'x.x.x.x..', c, n, f*.5); C.ritmo('engrane_b', '.o.o.o.oo', c, n, f*.5); C.ritmo('escape', '...o.....|........o', c, n, f*.7)
        C.ritmo('tek2', 'x.xxx.xxx.xxxxxXXX' if lleno else '..x...xxo', c+n-1, 1, f*.7)
    def base(a, c, f, m=0): C.bajo('bajo_p', 'R:2 8:2 5:2 R:2 5|R:2 5:2 8:2 5 3 p', a, c, f, lo=33+m//2); C.rasgueo('baston', '.x.x.x.xo|.x.x.xx.o', a, c, f*.8, n=3, lo=57, hi=78, centro=67, abre=.006); C.rasgueo('laud', 'o...o.x..', a, c, f*.6, n=3, lo=52, hi=72, centro=61)
    def regateo(c, a, m=0, f=.9, todos=0):
        for d, h in CI: C.canta(E, c, 'clarinete', 0, f, desde=d, hasta=h, mueve=m, adorno=2 if todos else 0)
        for d, h in TR: C.canta(E, c, 'trompeta', 0, f*.95, desde=d, hasta=h, mueve=m, art='s')
        C.entona(E, c, 7, .98, -1, .8, 'mel' if todos else 'seg', mueve=m, corto=.85)
        if todos: C.entona(E, c, 6, 1.17, 0, .6, 'seg', mueve=m, corto=.85, desde=4)
        C.ritmo('muelle', '......x..', c+2, 1, .6); C.ritmo('crotalo', 'x.x.x.x..', c+4, 1, .6); C.ritmo('crotalo', '......X..', c+7, 1, .7); C.ritmo('trinquete2', '......X..', c+7, 1, .6)
    # pregon
    c = 0; a = C.sitio(c, 'A | A | A | Gm:4 A:5', 'pregón', -5); C.linea('a4:2 c#5:2 e5:2 a5:3 | r:9 | a4:2 c#5:2 e5:2 bb5:3 | a5 g5 f5 e5 d5 c#5 a4:3', c, 'trompeta', .8, 'mel', art='s'); C.linea('r:9 | bb5 a5 g5 f5 e5 d5 c#5:3 | r:9 | r:9', c, 'clarinete', .7, 'mel'); C.ritmo('dum', 'X...x....', c+1, 3, .6); C.ritmo('tek', '......xgo', c, 4, .6); C.ritmo('engrane_a', 'x.x.x.x..', c, 4, .6); C.bajo('bajo_p', 'R:4 5:2 R:3', a, c, .6, lo=33, desde=2); C.ritmo('tek2', 'x.xxx.xxx', c+3, 1, .6); C.ritmo('crotalo', 'X........', c, 1, .6)
    c = 4; a = C.sitio(c, V1.ac, 'estrofa 1', -3); C.canta(V1, c, 'oboe', 0, .85, adorno=1); C.linea('r:4 a5 g5 e5 c#5 a4 | r:4 d5 bb4 g4 bb4 d5 | r:9 | r:6 a5 bb5 c#6 | r:4 a5 g5 e5 c#5 a4 | r:9 | r:4 f5 d5 a4 d5 f5 | r:9', c, 'citara', .6, 'seg'); base(a, c, .65); ritmo(c, 8, .6)
    c = 12; a = C.sitio(c, E.ac, 'regateo', -1); regateo(c, a); base(a, c, .75); ritmo(c, 8, .75, 1); C.colchon(['acordeon']*3, a, c, .4, lo=57, hi=76, centro=66)
    c = 20; a = C.sitio(c, V2.ac, 'estrofa 2', -2); C.canta(V2, c, 'citara', 0, .85); C.canta(V2, c, 'fagot', -1, .6, 'mel', art='s', adorno=1); C.linea('r:4 e5:2 a5:3 | r:9 | r:4 a5 f5 d5 f5 a5 | r:9 | r:4 e5:2 a5:3 | r:9 | r:4 a5 f5 d5 f5 a5 | r:9', c, 'flauta_c', .6, 'seg'); base(a, c, .7); ritmo(c, 8, .65); C.ritmo('muelle', '...x.....', c+3, 1, .7); C.ritmo('muelle', '......x..', c+1, 1, .5)
    c = 28; a = C.sitio(c, E.ac, 'regateo', -1); regateo(c, a, todos=1); base(a, c, .8); ritmo(c, 8, .8, 1); C.colchon(['acordeon']*3, a, c, .45, lo=57, hi=76, centro=66); C.linea('r:9 | r:6 f5 a5 c6 | r:9 | r:6 c6 a5 f5 | r:9 | r:6 d5 f5 a5 | r:9 | r:9', c, 'violin', .6, 'seg')
    # solo libre: la clienta se lo piensa
    c = 36; a = C.sitio(c, 'A5 | A5 | A5 | Gm:4 A:5 | A5 | A5', 'solo de cítara', -6); C.linea('a4:3 r:0.5 bb4:0.5 c#5:2 bb4:0.5 c#5:0.5 d5:2 | c#5 bb4:0.5 c#5:0.5 a4:4 r:3 | e5:3 f5:0.5 e5:0.5 d5 e5:0.5 f5:0.5 g5:3 | f5 e5:0.5 d5:0.5 c#5 bb4 a4:5 | a5:3 g5:0.5 f5:0.5 e5:0.5 f5:0.5 e5:0.5 d5:0.5 c#5:3 | bb4:0.5 c#5:0.5 d5:0.5 e5:0.5 f5:0.5 g5:0.5 a5:0.5 bb5:0.5 c#6:0.5 bb5:0.5 a5:4', c, 'citara_v', .85, 'mel'); C.linea('a3+e4:9 | a3+e4:9 | a3+e4:9 | g3+d4:4 a3+e4:5 | a3+e4:9 | a3+e4:9', c, 'violas', .4, 'arm'); C.linea('a2:9 | a2:9 | a2:9 | g2:4 a2:5 | a2:9 | a2:9', c, 'chelos', .4, 'bajo'); C.ritmo('engrane_a', '....o....', c, 6, .4); C.ritmo('dum', 'x........', c+3, 3, .5); C.tiempo(c, c+6, .8)
    c = 42; a = C.sitio(c, 'A | A | Gm | A7 | D7 | D7', 'se llena el mercado', -3); C.linea('a4 a4 a4 bb4 bb4 bb4 c#5 d5 c#5 | e5 e5 e5 f5 f5 f5 g5 a5 g5 | bb5 a5 g5 a5 g5 f5 g5 f5 d5 | e5 g5 bb5 a5 g5 e5 c#5 e5 g5 | f#5:2 a5:2 c6:2 a5 f#5 d5 | f#5 a5 c6 d6 c6 a5 f#6:3', c, 'violin', .85, 'mel'); C.linea('r:9 | r:9 | bb4 a4 g4 a4 g4 f4 g4 f4 d4 | e4 g4 bb4 a4 g4 e4 c#4 e4 g4 | f#4:2 a4:2 c5:2 a4 f#4 d4 | f#4 a4 c5 d5 c5 a4 f#5:3', c, 'clarinete', .7, 'mel'); base(a, c, .7); C.ritmo('dum', 'X...x....|X.x.x.x..', c, 6, .7, crece=.3); C.ritmo('tek', '..x...xgo|xoxoxoxxx', c, 6, .6, crece=.4); C.ritmo('palma', '..x...X..', c+1, 5, .6, crece=.4); C.ritmo('engrane_a', 'x.x.x.x..', c, 6, .5); C.ritmo('caja_r', '.........|.........|.........|.........|o.o.x.xxx|xxxxxxXXX', c, 6, .6); C.tiempo(c, c+6, .8, 1.03)
    C.escala = {7, 9, 11, 0, 2, 4, 6}; ac = C.sube(E.ac, 2)
    for k, c in enumerate((48, 56)):
        a = C.sitio(c, ac, 'regateo final', 0); regateo(c, a, 2, .95, 1); C.canta(E, c, 'violines', 0, .6, 'seg', mueve=2, art='s'); base(a, c, .85); ritmo(c, 8, .9, 1); C.colchon(['acordeon']*3, a, c, .45, lo=57, hi=78, centro=67); C.tiempo(c, c+8, 1.03+.03*k); C.bajo('tuba', 'R:4 5:2 R:3', a, c, .5, lo=31, art='s')
        if k: C.linea('g5 b5 d6 b5 g5 b5 d6 b5 g5 | c6 g5 e5 g5 c6 e6 d6 b5 g5 | a5 f#5 d5 f#5 a5 c6 f#6 d6 a5 | g5 b5 d6 a5 f#5 d5 g5 b5 d6 | e6 b5 g5 e5 g5 b5 d#6 b5 f#5 | b5 f#5 d#5 f#5 b5 a5 g5 b5 e6 | c6 e6 g6 e6 c6 g5 e5 g5 c6 | e6 b5 g5 e5 d#5 f#5 b5 d#6 f#6'.replace('g6', 'g6'), c, 'flautin', .5, 'seg')
    c = 64; a = C.sitio(c, 'C:4 D7:5 | C:4 D7:5 | G | G', 'trato hecho', 0); C.linea('e5:2 f#5:2 g5:2 a5:3 | c6 b5 a5 g5 f#5:2 d5 f#5 a5 | g5:2 b5:2 g5:2 d5:3 | b4:2 r:7', c, 'trompeta', .9, 'mel', art='s'); C.linea('g5:2 a5:2 b5:2 c6:3 | e6 d6 c6 b5 a5:2 f#5 a5 c6 | b5:2 d6:2 b5:2 g5:3 | g5:2 r:7', c, 'clarinete', .85, 'mel'); base(a, c, .85); ritmo(c, 2, .9, 1); C.ritmo('dum', 'X.x.X.X..|X........', c+2, 2, .9); C.ritmo('tek', '..x.x.X..|X........', c+2, 2, .9); C.ritmo('palma', 'x.x.x.X..', c+2, 1, .9); C.ritmo('crotalo', '....x.x.X', c+3, 1, .8); C.ritmo('muelle', '...x.....', c+3, 1, .8); C.tiempo(c+2, c+3, 1, .85); C.tiempo(c+3, c+4, .8)
    return C, [V1, E, V2]
