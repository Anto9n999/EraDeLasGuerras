"""PORTA STABIT (La puerta aguantará) — la cantan los soldados de la muralla camino de su puesto.
Estrofas en trocaicos de ocho sílabas; el estribillo, en dímetro yámbico, como los himnos antiguos.

STROPHA I                          ESTROFA 1
Linque falcem, linque furnum,      Deja la hoz, deja el horno,
sume galeam fraternam;             ponte el casco de tu hermano;
si nox atra nos invadit,           si la noche negra nos asalta,
manu geris tu lucernam.            tú llevas en la mano la linterna.

REFRENUM                           ESTRIBILLO
Vexilla tollant milites,           Alcen los soldados las banderas,
et porta stabit fortiter;          y la puerta aguantará firme;
post murum dormit populus,         tras el muro duerme el pueblo
qui nos expectat iugiter.          que nos espera siempre.

STROPHA II                         ESTROFA 2
Scuta numera, amicos,              Cuenta los escudos, los amigos,
nebula nam dentes celat;           que la niebla esconde dientes;
si quis cadit, hunc levamus,       si uno cae, lo levantamos,
scutum unum omnes velat.           un solo escudo nos cubre a todos.

PONS                               PUENTE (carta a casa)
Mater, serva meam vestem,          Madre, guarda mi ropa,
noli, quaeso, hanc lavare:         no la laves, te lo ruego:
panem olet et culinam,             huele a pan y a la cocina
ubi volo habitare.                 donde yo quiero vivir.
"""
from orquesta import Cancion, Seccion
DATOS = dict(clave='marcha', titulo='Porta stabit', compas='4/4', modo='do menor, estribillo en mi bemol mayor', tono=3, forma='tambores, estrofa, estribillo, estrofa, estribillo, puente, redoble, estribillo, cierre', animo='marcha de guerra', solistas='trompeta, trombón, trompa, caja')
def cancion():
    C = Cancion('marcha', DATOS['titulo'], 8, 244, (0, 4), sala=1.9, semilla=8, balance={'seg': -7, 'arm': -10, 'bajo': -8, 'perc': -8}, eq=[(120, 1.5, 1), ('a', 5000, -3.5)]); C.escala = {0, 2, 3, 5, 7, 8, 10}
    aV = 'Cm | Cm | Ab | Eb | Fm | Fm | Cm | G:6 Bb7:2'
    mel = ['g4:3 g4:1 c5:2 g4:2 | eb5:3 d5:1 c5:3 g4:1 |', 'ab4:3 ab4:1 c5:2 ab4:2 | g4:2 bb4:2 g4:3 eb4:1 |', 'f4:3 g4:1 ab4:2 f4:2 | c5:3 ab4:1 f5:3 c5:1 |', 'eb5:3 d5:1 c5:2 eb5:2 | d5:3 b4:1 g4:3 g4:1 |']
    V1 = Seccion(C, list(zip(['*lin-que *fal-cem *lin-que *fur-num', '*su-me *ga-le-am fra-*ter-nam', 'si nox *a-tra nos in-*va-dit', '*ma-nu *ge-ris tu lu-*cer-nam'], mel)), aV)
    V2 = Seccion(C, list(zip(['*scu-ta *nu-me-ra a-*mi-cos', '*ne-bu-la nam *den-tes *ce-lat', 'si quis *ca-dit hunc le-*va-mus', '*scu-tum *u-num *om-nes *ve-lat'], mel)), aV)
    aE = 'Eb | Cm | Bb | Bb | Cm | Ab | Eb:4 Bb:4 | Eb'
    E = Seccion(C, [('vex-*il-la *tol-lant *mi-li-tes', 'bb4:2 | eb5:3 eb5:1 f5:2 eb5:2 | g5:3 f5:1 eb5:2'), ('et *por-ta *sta-bit *for-ti-ter', 'c5:2 | f5:3 g5:1 f5:2 c5:2 | d5:3 c5:1 bb4:2'),
        ('post *mu-rum *dor-mit *po-pu-lus', 'bb4:2 | g5:3 f5:1 eb5:2 c5:2 | ab5:3 g5:1 eb5:2'), ('qui nos ex-*pec-tat *iu-gi-ter', 'c5:2 | g5:3 bb5:1 f5:2 d5:2 | eb5:3 f5:1 eb5:2 r:2')], aE, 2)
    aP = 'Ab | Ab | Bbm | Bbm | Ab | Eb | Fm | Cm:4 G:4'
    P = Seccion(C, [('*ma-ter *ser-va *me-am *ves-tem', 'c5:3 bb4:1 ab4:2 bb4:2 | c5:2 ab4:2 eb5:3 c5:1 |'), ('*no-li *quae-so hanc la-*va-re', 'db5:3 c5:1 bb4:2 c5:2 | db5:2 bb4:2 f5:3 db5:1 |'),
        ('*pa-nem *o-let et cu-*li-nam', 'eb5:3 db5:1 c5:2 bb4:2 | ab4:2 g4:2 bb4:3 g4:1 |'), ('*u-bi *vo-lo ha-bi-*ta-re', 'ab4:3 bb4:1 c5:2 ab4:2 | eb5:2 c5:2 d5:3 b4:1 |')], aP)
    caja1 = 'x.oox.oox.oox.xx|x.oox.oox.xxXoxo'; caja2 = 'X.ooX.ooX.ooXoxx|X.ooX.ooXoxxXxxx'
    def tropa(c, n, f, mas=0):
        C.ritmo('caja_m', caja2 if mas else caja1, c, n, f); C.ritmo('bombo', 'X...x...' if not mas else 'X...X.x.', c, n, f); C.ritmo('tenor', '....o.xo|..o.x.xx', c, n, f*.8)
    c = 0; a = C.sitio(c, 'C5 | C5 | Cm | Cm | Ab | Bb | G5 | G5', 'tambores'); C.ritmo('bombo', 'X.......|X.......|X...x...|X...x...', c, 8, .7); C.ritmo('caja_m', '................|........x.ooxoxo', c, 2, .6); C.ritmo('caja_m', caja1, c+2, 6, .55, crece=.3)
    C.linea('r:8 | r:8 | c4:3 g4:1 c5:4 | r:4 g4 c5 d5:2 | eb5:3 c5:1 ab4:4 | d5:3 bb4:1 f4:4 | g4:8 | r:4 g4 g4 g4 g4', c, 'trompeta', .75, 'mel'); C.linea('r:8 | r:8 | c3+g3:8 | c3+g3:8 | ab3+eb4:8 | bb3+f4:8 | g3+d4:8 | r:8', c, 'trompa', .55, 'arm')
    c = 8; a = C.sitio(c, V1.ac, 'estrofa 1'); C.canta(V1, c, 'trompeta', v=.68); tropa(c, 8, .55); C.bajo('tuba', 'R:3 r:1 5:3 r:1', a, c, .65, lo=31, art='s'); C.rasgueo('chelos_c', '..x...x.', a, c, .55, lo=48, hi=67, centro=58, abre=0)
    c = 16; a = C.sitio(c, E.ac, 'estribillo'); C.canta(E, c, 'trompeta', v=.95); C.canta(E, c, 'trompa', -1, .7, papel='seg'); C.colchon(['chelos', 'violas', 'violas'], a, c, .55, lo=48, hi=70); C.bajo('tuba', 'R:4 5:2 R:2', a, c, .7, lo=31); C.bajo('bajo', 'R:8', a, c, .6, lo=31); tropa(c, 8, .7, 1); C.ritmo('platos', 'X.......|........|........|........', c, 8, .5)
    c = 24; a = C.sitio(c, V2.ac, 'estrofa 2'); C.canta(V2, c, 'trombon', -1, .7); C.canta(V2, c, 'fagot', -1, .5, papel='mel'); tropa(c, 8, .6); C.bajo('tuba', 'R:3 r:1 5:3 r:1', a, c, .65, lo=31, art='s'); C.rasgueo('violas_c', '..x...xx', a, c, .55, lo=55, hi=74, centro=64, abre=0)
    C.linea('r:8 | r:4 g5 g5 g5:2 | r:8 | r:4 eb5 f5 g5:2 | r:8 | r:4 c5 d5 f5:2 | r:8 | r:4 d5 d5 b4 d5', c, 'sordina', .55)   # trompeta lejana que contesta
    c = 32; a = C.sitio(c, E.ac, 'estribillo'); C.canta(E, c, 'trompeta', v=1); C.canta(E, c, 'trombon', -1, .6, papel='mel'); C.canta(E, c, 'trompa', -1, .75, papel='seg'); C.canta(E, c, 'coro', -1, .6, papel='seg'); C.colchon(['chelos', 'violas', 'violines'], a, c, .6, lo=48, hi=74); C.bajo('tuba', 'R:3 R:1 5:2 R:2', a, c, .72, lo=31); C.bajo('bajo', 'R:8', a, c, .6, lo=31); tropa(c, 8, .75, 1); C.ritmo('platos', 'X.......|........|........|........', c, 8, .6)
    c = 40; a = C.sitio(c, P.ac, 'puente'); C.canta(P, c, 'trompa', v=.6, oct=0, art='l'); C.colchon(['chelos', 'violas', 'violines'], a, c, .5, lo=48, hi=72); C.arpegio('arpa', '0 1 2 3 2 1 2 1', a, c, .45, lo=48, hi=72, centro=60, largo=2); C.bajo('bajo', 'R:8', a, c, .5, lo=31); C.linea('r:8 | r:8 | r:8 | r:8 | r:8 | eb5:4 g5:4 | f5:4 ab5:4 | g5:4 d5:4', c, 'oboe', .5); C.tiempo(40, 47, .92); C.tiempo(47, 48, .92, .8)
    c = 48; a = C.sitio(c, 'G5 | G5 | Ab | Bb', 'redoble'); C.ritmo('caja_m', 'o.o.o.oooooooooo', c, 4, .6, crece=.8); C.ritmo('bombo', 'x...x...|x...x...|x.x.x.x.|xxxxXXXX', c, 4, .7, crece=.3); C.linea('g4:2 g4 g4 g4:4 | d5:2 d5 d5 d5:4 | c5:2 c5 c5 eb5:4 | d5 d5 d5:2 f5 f5', c, 'trompeta', .7, 'mel'); C.linea('g3+d4:8 | g3+d4:8 | ab3+eb4:8 | bb3+f4:8', c, 'trombon', .6, 'arm'); C.ritmo('plato_sube', '........|........|x.......|........', c, 4, .6, d=14); C.crece(48, 52, .6, 1)
    for k, c in enumerate((52, 60)):
        a = C.sitio(c, E.ac, 'estribillo final'); C.canta(E, c, 'trompeta', v=.95); C.canta(E, c, 'trompa', -1, .85, papel='mel'); C.canta(E, c, 'coro', -1, .7, papel='seg'); C.colchon(['chelos', 'violas', 'violines'], a, c, .65, lo=48, hi=74); C.bajo('tuba', 'R:3 R:1 5:2 R:2', a, c, .78, lo=31); C.bajo('trombon', 'R:4 5:4', a, c, .6, lo=43); tropa(c, 8, .85, 1); C.ritmo('platos', 'X.......|........', c, 8, .65)
        if k: C.linea('bb5:4 g5:4 | g5:2 eb5:2 c5:4 | d5:2 f5:2 bb5:4 | f5:2 d5:2 bb4:4 | c6:4 g5:4 | c6:2 ab5:2 eb5:4 | bb5:4 bb5:4 | g5:8', c, 'violines', .75)
    c = 68; a = C.sitio(c, 'Cm | Ab | Bb | Eb', 'cierre'); C.linea('g5:3 f5:1 eb5:2 d5:2 | ab5:3 g5:1 f5:2 eb5:2 | f5:2 f5 f5 f5:2 bb5:2 | eb5 eb5 eb5:2 eb5:4', c, 'trompeta', .95, 'mel'); C.linea('c4+eb4:8 | c4+eb4:8 | d4+f4:8 | eb4 eb4 eb4:2 eb4:4', c, 'trompa', .75, 'arm'); C.linea('c3+g3:8 | ab3+eb3:8 | bb3+f3:8 | eb3 eb3 eb3:2 eb3:4', c, 'trombon', .75, 'arm'); C.bajo('tuba', 'R:8|R:8|R:4 R:4|R:2 R:2 R:4', a, c, .8, lo=31); C.ritmo('caja_m', 'X.ooX.ooX.ooXoxx|X.ooX.ooX.ooXoxx|XxxxXxxxXxxxXxxx|XxX.X...........', c, 4, .9); C.ritmo('bombo', 'X...X...|X...X...|X.X.X.X.|Xx.X....', c, 4, .9); C.ritmo('platos', '........|........|........|...X....', c, 4, .7); C.tiempo(70, 72, 1, .82)
    return C, [V1, E, V2, P]
