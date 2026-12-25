"""TUNDE, TUNDE, VAPOR (Golpea, golpea, vapor) — la canta la herrera de las máquinas mientras da al martillo (siete golpes por vuelta: 2+2+3).

STROPHA I                          ESTROFA 1
Ferrum tunde, cum iam cantat,      Golpea el hierro cuando ya canta,
nam quod tacet, non curvatur;      que el que calla no se dobla;
si scintilla sursum saltat,        si la chispa salta arriba,
tuum nomen nuntiatur.              es que está diciendo tu nombre.

REFRENUM                           ESTRIBILLO
Tunde, tunde, vapor!               ¡Golpea, golpea, vapor!
Canta, canta, motor!               ¡Canta, canta, motor!
Malleus est cor meum.              El martillo es mi corazón.
Tunde, tunde, vapor!               ¡Golpea, golpea, vapor!
Curre, curre, calor!               ¡Corre, corre, calor!
Scintilla solem sapit.             La chispa me sabe a sol.

STROPHA II                         ESTROFA 2
Habeo de rotis canem,              Tengo un perro hecho de ruedas
qui me latrat, si quid moror;      que me ladra si me entretengo;
horas comedit et panem,            come horas y come pan,
et tic tac est eius sonor.         y tic tac es su ladrido.

PONS                               PUENTE (la fragua se enfría)
Quando frigidus ignis              Cuando el fuego esté frío
et quiescunt metalla,              y descansen los metales,
ex his manibus surget              de estas manos se alzará
draco lucida squama.               un dragón de escama brillante.
"""
from orquesta import Cancion, Seccion
DATOS = dict(clave='forja', titulo='Tunde, tunde, vapor', compas='7/8', modo='mi dórico', tono=2, forma='arranque de la máquina, estrofa, estribillo, engranajes, estrofa, estribillo, puente, avería, estribillo doble, frenazo', animo='taller de vapor', solistas='marimba, xilófono, fagot, yunques y pistones')
def cancion():
    C = Cancion('forja', DATOS['titulo'], 7, 262, (0, 2, 4), sala=1.1, semilla=3, balance={'seg': -8, 'arm': -10, 'bajo': -7, 'perc': -8.5, 'fx': -15}, eq=[(150, 1.5, 1), ('a', 5200, -4)]); C.escala = {4, 6, 7, 9, 11, 1, 2}
    aV = 'Em | Em | A | D | Em | A | G:4 Bm:3 | Em'
    mel = ['e4 e4 g4 e4 b4:2 a4 | b4:4 g4:2 r |', 'a4 a4 c#5 a4 e5:2 c#5 | d5:4 a4:2 r |', 'e5 d5 b4 d5 b4:2 g4 | a4:4 e4:2 r |', 'g4 a4 b4 g4 f#4:2 d4 | e4:4 e4:2 r |']
    V1 = Seccion(C, list(zip(['*fer-rum *tun-de cum iam *can-tat', 'nam quod *ta-cet non cur-*va-tur', 'si scin-*til-la *sur-sum *sal-tat', '*tu-um *no-men nun-ti-*a-tur'], mel)), aV)
    V2 = Seccion(C, list(zip(['*ha-be-o de *ro-tis *ca-nem', 'qui me *la-trat si quid *mo-ror', '*ho-ras *co-me-dit et *pa-nem', 'et tic *tac est *e-ius *so-nor'], mel)), aV)
    aE = 'Em | D | G | A | Em | G | A | Bm:4 Em:3'
    E = Seccion(C, [('*tun-de *tun-de *va-por', 'e5 b4 e5 b4 e5:2 d5 |'), ('*can-ta *can-ta *mo-tor', 'd5 a4 d5 a4 f#5:2 d5 |'), ('*mal-le-us est', 'g5:2 d5 b4 d5:3 |'), ('cor *me-um', 'c#5:2 e5:2 c#5:2 r |'),
        ('*tun-de *tun-de *va-por', 'e5 b4 e5 b4 e5:2 d5 |'), ('*cur-re *cur-re *ca-lor', 'g5 d5 g5 d5 b5:2 g5 |'), ('scin-*til-la', 'e5:2 a5:2 c#5:2 r |'), ('*so-lem *sa-pit', 'd5 b4 f#5:2 e5:3 |')], aE)
    aP = 'C | Em | Am | B7 | Em | G | Am | B5'
    P = Seccion(C, [('quan-do *fri-gi-dus *ig-nis', 'g4 g4 e5:2 d5:2 c5 | b4:4 g4:2 r |'), ('et qui-*es-cunt me-*tal-la', 'a4 b4 c5:2 b4:2 a4 | f#4:4 f#4:2 r |'), ('ex his *ma-ni-bus *sur-get', 'b4 b4 g5:2 f#5:2 e5 | d5:4 b4:2 r |'), ('dra-co *lu-ci-da *squa-ma', 'c5 c5 e5:2 d5:2 c5 | b4:4 b4:2 r |')], aP)
    MART = 'X.x.X..'
    def taller(c, n, f, lleno=0):
        C.ritmo('engrane_a', 'x.o.x.o.x.o.o.', c, n, f*.8); C.ritmo('engrane_b', '.o.o.o.o.o.o.o', c, n, f*.8); C.ritmo('piston', 'X...x..|X...x.x', c, n, f); C.ritmo('escape', '.x.x..x', c, n, f*.8)
        C.ritmo('yunque', MART if lleno else '....X..', c, n, f); C.ritmo('tronco_g', 'x..x...|x..x..x', c, n, f*.8); C.ritmo('tronco_a', '..x..xo|..x..x.', c, n, f*.8)
        if lleno: C.ritmo('escape_l', '..X...x|..X....', c, n, f*.8); C.ritmo('caja_t', 'o.o.xoo', c, n, f*.6); C.ritmo('bombo', 'X......', c, n, f*.9)
    # la maquina arranca: una rueda, luego otra, luego el fuelle
    c = 0; a = C.sitio(c, 'E5 | E5 | E5 | E5 | Em | Em | A | Bm', 'arranque'); C.ritmo('trinquete', 'x......', c, 3, .5, 'fx', d=3); C.ritmo('tronco_g', 'x......|x..x...|x..x...', c, 3, .6); C.ritmo('tronco_g', 'x..x...|x..x..x', 3, 5, .6); C.ritmo('tronco_a', '..x..xo', c+2, 6, .55); C.ritmo('yunque', '....X..', c+4, 4, .5); C.ritmo('piston', 'X......|X...x..', c+1, 7, .6); C.ritmo('engrane_a', 'x.o.x.o.x.o.o.', c+3, 5, .5, crece=.4); C.ritmo('muelle', '.....x.', c+3, 1, .7); C.ritmo('vapor', '....X..|.......', c+1, 7, .6, 'fx', d=4)
    C.linea('e3 r e3 r e3 r r | e3 r e3 r e3 g3 r', c+2, 'fagot', .65, 'mel', art='s'); C.linea('e3 r e3 r b3 a3 g3 | e3 r e3 r g3 f#3 r | a3 r a3 r e4 d4 c#4 | b3 r b3 r d4 c#4 b3', c+4, 'fagot', .75, 'mel', art='s'); C.bajo('tuba', 'R:2 r:2 5:1 r:2', a[4:], c+4, .6, lo=31, art='s')
    c = 8; a = C.sitio(c, V1.ac, 'estrofa 1'); C.canta(V1, c, 'marimba', v=.8); C.arpegio('yunquet', '. . . . 2 . .|. . . . 1 . 0', a, c, .55, n=3, lo=71, hi=88, centro=79); C.canta(V1, c, 'clarinete', v=.5, papel='mel', art='s'); C.bajo('fagot', 'R r 5 r R:1 r 5', a, c, .7, art='s', lo=38); C.bajo('bajo_p', 'R:4 5:3', a, c, .6, lo=31); C.rasgueo('violas_p', '..x..x.', a, c, .5, lo=55, hi=74, centro=64, abre=0); taller(c, 8, .55)
    c = 16; a = C.sitio(c, E.ac, 'estribillo'); C.canta(E, c, 'xilofono', 1, .75, papel='seg'); C.canta(E, c, 'trompeta', v=.75, art='s'); C.canta(E, c, 'marimba', v=.7, papel='mel'); C.bajo('tuba', 'R:2 R:2 5:1 R:2', a, c, .7, lo=31, art='s'); C.bajo('fagot', 'R r 8 r 5 R r', a, c, .6, art='s', lo=38); C.rasgueo('laud', 'X.x.X.x', a, c, .55, lo=54, hi=74); taller(c, 8, .7, 1); C.ritmo('vapor', '....X..|.......', c, 8, .7, 'fx', d=3)
    # engranajes: xilofono y marimba se reparten las notas, como dientes
    aG = 'Em | D | A | Em | Em | D | A | B5'
    c = 24; a = C.sitio(c, aG, 'engranajes'); C.arpegio('xilofono', '0 . 2 . 1 . 3|. 1 . 3 . 2 .', a, c, .6, lo=76, hi=95, centro=84, papel='mel'); C.arpegio('marimba', '. 1 . 3 . 2 .|0 . 2 . 1 . 3', a, c, .7, lo=62, hi=83, centro=72, papel='mel'); C.bajo('fagot', 'R r R r 5 7 5', a, c, .7, art='s', lo=38); C.bajo('bajo_p', 'R:4 R:3', a, c, .6, lo=31); taller(c, 8, .6); C.ritmo('trinquete', '.......|....x..', c, 8, .5, 'fx', d=2)
    c = 32; a = C.sitio(c, V2.ac, 'estrofa 2'); C.canta(V2, c, 'fagot', -1, .85, art='s'); C.canta(V2, c, 'marimba', 0, .45, papel='mel'); C.bajo('tuba', 'R r:3 5 r:2', a, c, .6, lo=31, art='s'); C.bajo('bajo_p', 'R:4 5:3', a, c, .6, lo=31); C.rasgueo('violines_p', '..x..x.', a, c, .5, lo=64, hi=83, centro=72, abre=0); taller(c, 8, .6)
    C.linea('r:7 | r:4 g5 f#5 e5 | r:7 | r:4 f#5 e5 d5 | r:7 | r:4 a5 g5 e5 | r:7 | r:2 b4 d5 e5 f#5 g5', c, 'flautin_c', .55, oct=1)   # el perro de engranajes ladra
    c = 40; a = C.sitio(c, E.ac, 'estribillo'); C.canta(E, c, 'trompeta', v=.82, art='s'); C.canta(E, c, 'marimba', v=.7); C.canta(E, c, 'xilofono', 1, .7, papel='seg'); C.canta(E, c, 'trombon', -1, .6, papel='seg', art='s'); C.canta(E, c, 'coro', -1, .6, papel='seg'); C.bajo('tuba', 'R:2 R:2 5:1 R:2', a, c, .72, lo=31, art='s'); C.rasgueo('laud', 'X.x.X.x', a, c, .55, lo=54, hi=74); C.rasgueo('violas_c', '.x.x.xx', a, c, .5, lo=55, hi=74, abre=0); taller(c, 8, .75, 1); C.ritmo('vapor', '....X..|.......', c, 8, .7, 'fx', d=3)
    c = 48; a = C.sitio(c, P.ac, 'puente'); C.canta(P, c, 'clarinete', v=.75, art='l'); C.arpegio('marimba', '0 1 2 3 2 1 2', a, c, .45, lo=52, hi=74, centro=62); C.colchon(['chelos', 'violas', 'violas'], a, c, .4, lo=47, hi=69, centro=58); C.bajo('bajo', 'R:7', a, c, .5, lo=31); C.ritmo('tronco_g', 'o......', c, 8, .5); C.ritmo('triangulo_m', '....x..', c, 8, .5); C.linea('r:7 | r:4 b5:3 | r:7 | r:4 b5:3 | r:7 | r:4 g5:3 | r:7 | r:7', c, 'flauta', .4); C.tiempo(48, 55, .94); C.tiempo(55, 56, .92, .75)
    # averia: la maquina tose, se para y vuelve a coger ritmo
    c = 56; a = C.sitio(c, 'E5 | E5 | E5 | E5 | Em | Em | A | B5', 'avería'); C.ritmo('trinquete', 'x......', c, 1, .7, 'fx', d=7); C.ritmo('yunque', '..X....|X......|....X..|X.x.X..', c, 4, .7); C.ritmo('freno', '....x..|....x..|x......|..x...x', c, 4, .6); C.ritmo('muelle', '.......|....X..|......x|.......', c, 4, .9); C.ritmo('tronco_g', '.......|x......|x..x...|x..x..x', c, 4, .7); C.ritmo('vapor', '.......|..X....|.......|....X..', c, 4, .8, 'fx', d=5)
    C.linea('e2 r:6 | e2 r e2 r:4 | e2 r e2 r e2 g2 r | e2 r e2 r g2 f#2 r', c, 'fagot', .8, 'mel', art='s', oct=1); C.linea('e3 e3 r e3 b3 a3 g3 | e3 e3 r e3 g3 a3 b3 | a3 a3 r a3 e4 d4 c#4 | b3 b3 r b3 d4 e4 f#4', c+4, 'fagot', .85, 'mel', art='s'); C.linea('e4 e4 r e4 b4 a4 g4 | e4 e4 r e4 g4 a4 b4 | a4 a4 r a4 e5 d5 c#5 | b4 b4 r b4 d5 e5 f#5', c+4, 'marimba', .8, 'mel'); C.bajo('tuba', 'R r R r 5 R r', a[4:], c+4, .7, lo=31, art='s'); taller(c+4, 4, .65, 1); C.crece(c+4, c+8, .7, 1); C.tiempo(56, 60, .75, 1)
    for k, c in enumerate((64, 72)):
        a = C.sitio(c, E.ac, 'estribillo final'); C.canta(E, c, 'trompeta', v=1, art='s'); C.canta(E, c, 'clarinete', v=.6, papel='mel', art='s'); C.canta(E, c, 'marimba', v=.75); C.canta(E, c, 'xilofono', 1, .75, papel='seg'); C.canta(E, c, 'trombon', -1, .75, papel='seg', art='s'); C.canta(E, c, 'coro', -1, .7, papel='seg'); C.bajo('tuba', 'R:2 R:2 5:1 R:2', a, c, .75, lo=31, art='s'); C.bajo('bajo_c', 'R R 8 R 5 R R', a, c, .6, lo=31); C.rasgueo('laud', 'XoxoXxo', a, c, .55, lo=54, hi=74); taller(c, 8, .8+.08*k, 1); C.ritmo('vapor', '....X..|.......', c, 8, .7, 'fx', d=3)
        C.canta(E, c, 'caliope', 0, .7, papel='mel')
        if k: C.linea('b5:4 g5:3 | a5:4 f#5:3 | g5:4 b5:3 | a5:4 e5:3 | g5:4 b5:3 | b5:4 d6:3 | c#6:4 a5:3 | b5:4 g5:3', c, 'violines', .7)
    c = 80; a = C.sitio(c, 'Em | Em | A:4 Bm:3 | E5', 'frenazo'); C.linea('e5 b4 e5 b4 e5:2 d5 | e5 b4 e5 b4 e5:2 d5 | a4 b4 c#5 e5 d5 e5 f#5 | e5:2 r:5', c, 'trompeta', .9, 'mel', art='s'); C.linea('e5 b4 e5 b4 e5:2 d5 | e5 b4 e5 b4 e5:2 d5 | a4 b4 c#5 e5 d5 e5 f#5 | e5:2 r:5', c, 'marimba', .85, 'mel'); C.linea('e3 r e3 r d3 e3 r | e3 r e3 r d3 e3 r | a3 r a3 r b3 b3 b3 | e3:2 r:5', c, 'trombon', .8, 'arm', art='s'); C.bajo('tuba', 'R R r R 5 R r', a[:3], c, .8, lo=31, art='s'); C.linea('e2:2 r:5', c+3, 'tuba', .9, 'bajo'); taller(c, 3, .85, 1); C.ritmo('yunque', 'X......', c+3, 1, 1); C.ritmo('bombo', 'X......', c+3, 1, 1); C.ritmo('vapor', '..X....', c+3, 1, .9, 'fx', d=11)
    return C, [V1, E, V2, P]
