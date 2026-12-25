"""EQUUS FERREUS (El caballo de hierro) — la canta el maquinista, asomado a la ventanilla; el silbato de vapor hace los coros.
Trocaicos de ocho sílabas: cada verso son dos vueltas de rueda.

STROPHA I                          ESTROFA 1
Equus ferreus in via               Caballo de hierro en el camino,
fumum spirat, aquam potat;         respira humo y bebe agua;
non avenam, sed carbones           no avena, sino carbones
mandit, currit et me portat.       masca, corre y me lleva.

REFRENUM                           ESTRIBILLO
Ite, rotae! Ite, rotae!            ¡Rodad, ruedas! ¡Rodad, ruedas!
Nos vocamus, vox respondet.        Llamamos, y la voz responde.
Ite, rotae! Ite, rotae!            ¡Rodad, ruedas! ¡Rodad, ruedas!
Omnis mundus nobis patet.          El mundo entero se nos abre.

STROPHA II                         ESTROFA 2
Agri volant, volant pontes,        Vuelan campos, vuelan puentes,
vaccae stant et admirantur;        las vacas se paran y se asombran;
turres cedunt, cedunt montes,      pasan torres, pasan montes,
horae rotis numerantur.            las horas se cuentan en ruedas.

PONS (de noche, por el túnel)      PUENTE
Dormit ignis sub camino,           Duerme el fuego en su hogar,
luna trahit umbram longam;         la luna arrastra una sombra larga;
domum tandem veniemus              a casa llegaremos al fin
et quiescet equus mecum.           y el caballo descansará conmigo.
"""
from orquesta import Cancion, Seccion
DATOS = dict(clave='tren', titulo='Equus ferreus', compas='2/4', modo='si bemol lidio', tono=5, forma='sale de la estación acelerando, estrofa dos veces, estribillo, engranajes, estrofa, estribillo, túnel lento, recupera marcha, estribillo doble, frena y suelta vapor', animo='tren de vapor', solistas='calíope de vapor, clarinete, tubos de cobre, pistones')
def cancion():
    C = Cancion('tren', DATOS['titulo'], 4, 272, (0, 2), sala=1.3, semilla=31, balance={'seg': -9, 'arm': -11, 'bajo': -8, 'perc': -9.5, 'fx': -15}, eq=[(120, 1.5, 1), ('a', 4800, -4.5)]); C.escala = {10, 0, 2, 4, 5, 7, 9}
    aV = 'Bb | Gm | C | F | Bb | F | Gm | F:2 Bb:2'
    mel = ['f4 f4 bb4 a4 | g4 a4 bb4 f4 |', 'g4 g4 c5 bb4 | a4 bb4 c5 g4 |', 'd5 d5 bb4 bb4 | c5 bb4 a4 g4 |', 'bb4 a4 g4 e4 | f4 a4 bb4 bb4 |']
    V1 = Seccion(C, list(zip(['*e-quus *fer-re-us in *vi-a', '*fu-mum *spi-rat *a-quam *po-tat', 'non a-*ve-nam sed car-*bo-nes', '*man-dit *cur-rit et me *por-tat'], mel)), aV)
    V2 = Seccion(C, list(zip(['*a-gri *vo-lant *vo-lant *pon-tes', '*vac-cae *stant et ad-mi-*ran-tur', '*tur-res *ce-dunt *ce-dunt *mon-tes', '*ho-rae *ro-tis nu-me-*ran-tur'], mel)), aV)
    aE = 'Bb | Bb | C | C | Gm | F | F | F | Bb | Bb | C | C | Gm | F:2 Bb:2 | Bb | Bb'
    E = Seccion(C, [('*i-te *ro-tae *i-te *ro-tae', 'd5:2 f5:2 | bb5:3 f5 | e5:2 g5:2 | c6:3 g5 |'), ('nos vo-*ca-mus vox res-*pon-det', 'd6 c6 bb5 g5 | a5 bb5 c6 a5 | r:4 | r:4 |'), ('*i-te *ro-tae *i-te *ro-tae', 'd5:2 f5:2 | bb5:3 f5 | e5:2 g5:2 | c6:3 g5 |'), ('*om-nis *mun-dus *no-bis *pa-tet', 'd6 c6 bb5 g5 | a5 c6 bb5 bb5 | r:4 | r:4 |')], aE)
    ECO = 'r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | f5+a5:2 f5+a5 r | c6+a5:3 r | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | d5+f5:2 d5+f5 r | bb5+f5:3 r'   # el silbato contesta
    aP = 'Gm | Gm | F | F | Gm | Gm | C | C | Bb | Bb | Gm | Gm | C | C | F | F'
    P = Seccion(C, [('*dor-mit *ig-nis sub ca-*mi-no', 'd5:2 c5:2 | bb4:2 g4:2 | a4:2 bb4:2 | c5:3 a4 |'), ('*lu-na *tra-hit *um-bram *lon-gam', 'bb4:2 c5:2 | d5:2 g4:2 | e5:2 d5:2 | c5:3 g4 |'), ('*do-mum *tan-dem ve-ni-*e-mus', 'd5:2 f5:2 | bb5:2 a5:2 | g5:2 f5:2 | d5:3 bb4 |'), ('et qui-*es-cet *e-quus *me-cum', 'c5:2 e5:2 | g5:2 e5:2 | f5:2 c5:2 | a4:3 f4 |')], aP)
    def marcha(c, n, f, lleno=0):
        C.ritmo('piston', 'X...x...', c, n, f); C.ritmo('escape', 'x.ooxoo.|xoo.x.oo', c, n, f*.8); C.ritmo('escape_l', '..x...X.', c, n, f*.8)   # chu-cu-chu-cu
        if lleno: C.ritmo('engrane_a', 'x.o.x.o.', c, n, f*.8); C.ritmo('engrane_b', '.o.x.o.x', c, n, f*.8); C.ritmo('caja_t', 'o.oxo.ox', c, n, f*.5); C.ritmo('yunque', '......x.', c, n, f*.6)
    # estacion: la maquina coge presion
    c = 0; a = C.sitio(c, 'Bb | Bb | C | C | Bb | Bb | C | C | Bb | Bb | C | C | Bb | C | F | F', 'sale de la estación'); C.ritmo('vapor', 'X...', c, 1, .8, 'fx', d=4); C.ritmo('piston', 'X...x...', c, 16, .7, crece=.3); C.ritmo('escape_l', '..X...X.', c+1, 15, .7); C.ritmo('escape', 'x...x...', c+4, 4, .6); C.ritmo('escape', 'x.ooxoo.', c+8, 8, .7); C.ritmo('engrane_a', 'x.o.x.o.', c+6, 10, .5, crece=.5); C.ritmo('engrane_b', '.o.x.o.x', c+10, 6, .6)
    C.linea('r:4 | bb4+f5:2 r:2 | r:4 | c5+g5:2 r:2', c, 'caliope', .6, 'mel'); C.linea('bb2:2 f3:2 | bb2:2 f3:2 | c3:2 g3:2 | c3:2 g3:2', c+4, 'fagot', .7, 'mel', art='s'); C.linea('bb2 bb3 f3 bb3 | bb2 bb3 a3 g3 | c3 c4 g3 c4 | c3 c4 bb3 g3 | bb2 bb3 f3 bb3 | c3 c4 g3 c4 | f3 f4 c4 a3 | f3 g3 a3 e3', c+8, 'fagot', .8, 'mel', art='s'); C.arpegio('tubo', '0 . 1 .|2 . 1 .', a, c, .6, n=3, lo=62, hi=82, centro=70, desde=8); C.bajo('bajo_p', 'R:2 5:2', a, c, .6, lo=29, desde=8); C.tiempo(0, 14, .4, .98); C.tiempo(14, 16, .98, 1)
    c = 16; a = C.sitio(c, V1.ac, 'estrofa 1'); C.canta(V1, c, 'clarinete', v=.85); C.bajo('fagot', 'R 8 5 8', a, c, .65, lo=34, art='s'); C.bajo('bajo_p', 'R:2 5:2', a, c, .6, lo=29); C.rasgueo('violas_p', '.x.x', a, c, .5, lo=57, hi=74, centro=65, abre=0); marcha(c, 8, .6)
    c = 24; a = C.sitio(c, V1.ac, 'estrofa 1, otra vez'); C.canta(V1, c, 'trompeta', v=.8, art='s'); C.canta(V1, c, 'clarinete', v=.6); C.canta(V1, c, 'tubo', 1, .5, papel='seg'); C.bajo('fagot', 'R 8 5 8', a, c, .65, lo=34, art='s'); C.bajo('bajo_p', 'R:2 5:2', a, c, .6, lo=29); C.rasgueo('laud', '.x.X', a, c, .5, lo=54, hi=74); marcha(c, 8, .7, 1)
    c = 32; a = C.sitio(c, E.ac, 'estribillo'); C.canta(E, c, 'caliope', 0, .95); C.canta(E, c, 'trompeta', -1, .6, papel='seg'); C.linea(ECO, c, 'caliope', .6, 'seg'); C.bajo('tuba', 'R:2 5:2', a, c, .7, lo=29, art='s'); C.bajo('fagot', 'R 8 5 8', a, c, .5, lo=34, art='s'); C.rasgueo('laud', '.x.X', a, c, .5, lo=54, hi=74); C.colchon(['violas', 'violas', 'violines'], a, c, .4, lo=53, hi=74, centro=63); marcha(c, 16, .75, 1); C.ritmo('vapor', '....|....|....|....|....|....|X...|....', c, 16, .6, 'fx', d=3)
    aG = 'Gm | F | C | Bb | Gm | F | C | F'
    c = 48; a = C.sitio(c, aG, 'engranajes'); C.arpegio('tubo', '0 1 2 1 3 2 1 2|2 1 0 1 2 3 2 1', a, c, .7, lo=65, hi=86, centro=75, papel='mel', largo=1); C.arpegio('yunquet', '. . 2 . . . 3 .', a, c, .5, lo=77, hi=94, centro=86, papel='seg', largo=1); C.bajo('bajo_p', 'R:3 5', a, c, .65, lo=29); C.bajo('tuba', 'R r 5 r', a, c, .5, lo=29, art='s'); marcha(c, 8, .6); C.ritmo('engrane_a', 'x.o.x.o.', c, 8, .7); C.ritmo('engrane_b', '.x.x.x.x', c, 8, .7); C.ritmo('muelle', '....|....|....|..x.', c, 8, .7)
    c = 56; a = C.sitio(c, V2.ac, 'estrofa 2'); C.canta(V2, c, 'fagot', 0, .85, art='s'); C.canta(V2, c, 'clarinete', 0, .55, papel='mel'); C.bajo('tuba', 'R:2 5:2', a, c, .6, lo=29, art='s'); C.rasgueo('violines_p', '.x.x', a, c, .5, lo=64, hi=82, centro=72, abre=0); C.rasgueo('laud', '.x.X', a, c, .45, lo=54, hi=74); marcha(c, 8, .65); C.linea('r:4 | r d5 f5 d5 | r:4 | r c5 f5 c5 | r:4 | r a5 f5 c5 | r:4 | r c5 d5 f5', c, 'flauta_c', .55, oct=1)   # las vacas miran
    c = 64; a = C.sitio(c, E.ac, 'estribillo'); C.canta(E, c, 'caliope', 0, 1); C.canta(E, c, 'violin', 0, .6, papel='mel'); C.canta(E, c, 'trompeta', -1, .7, papel='seg'); C.canta(E, c, 'coro', -2, .6, papel='seg'); C.linea(ECO, c, 'caliope', .6, 'seg'); C.bajo('tuba', 'R:2 5:2', a, c, .7, lo=29, art='s'); C.bajo('fagot', 'R 8 5 8', a, c, .5, lo=34, art='s'); C.rasgueo('laud', 'oxoX', a, c, .5, lo=54, hi=74); C.colchon(['violas', 'violas', 'violines'], a, c, .4, lo=53, hi=74, centro=63); marcha(c, 16, .78, 1); C.ritmo('vapor', '....|....|....|....|....|....|X...|....', c, 16, .6, 'fx', d=3)
    # tunel: se apagan los pistones, queda el latido de los tubos
    c = 80; a = C.sitio(c, P.ac, 'túnel'); C.canta(P, c, 'trompa', -1, .7, art='l'); C.arpegio('tubo', '0 . 2 . 1 . 3 .', a, c, .4, lo=62, hi=81, centro=71, largo=2); C.colchon(['chelos', 'violas', 'violas'], a, c, .45, lo=48, hi=69, centro=58); C.bajo('bajo', 'R:4', a, c, .5, lo=29); C.ritmo('piston', 'o...', c, 16, .5); C.ritmo('escape', '....o...|......o.', c, 16, .5); C.linea('r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4 | f5:4 | d5:4 | bb4:4 | d5:4 | e5:4 | g5:4 | c5:4 | f5:4', c, 'clarinete', .4); C.tiempo(80, 94, .76); C.tiempo(94, 96, .76, .62)
    c = 96; a = C.sitio(c, 'Bb | Bb | C | C | Gm | Gm | F | F', 'recupera marcha'); C.ritmo('piston', 'X...x...', c, 8, .7); C.ritmo('escape_l', '..X...X.', c, 8, .7); C.ritmo('escape', 'x.ooxoo.', c+2, 6, .7); C.ritmo('engrane_a', 'x.o.x.o.', c+3, 5, .7, crece=.3); C.ritmo('engrane_b', '.o.x.o.x', c+4, 4, .7); C.linea('bb2 bb3 f3 bb3 | bb2 bb3 a3 g3 | c3 c4 g3 c4 | c3 c4 bb3 g3 | g3 g4 d4 g4 | g3 a3 bb3 d4 | f3 f4 c4 a3 | c4 d4 e4 g4', c, 'fagot', .85, 'mel', art='s'); C.linea('bb4 c5 d5 f5 | g5 a5 bb5 d5 | c5 e5 f5 g5 | a5 bb5 c6:2', c+4, 'violin', .75, 'mel'); C.bajo('bajo_p', 'R:2 5:2', a, c, .65, lo=29); C.tiempo(96, 104, .55, 1.03)
    for k, c in enumerate((104, 120)):
        a = C.sitio(c, E.ac, 'estribillo final'); C.canta(E, c, 'caliope', 0, 1); C.canta(E, c, 'trompeta', -1, .8, papel='seg'); C.canta(E, c, 'violin', 0, .7, papel='mel'); C.canta(E, c, 'coro', -2, .7, papel='seg'); C.canta(E, c, 'tubo', 0, .55, papel='seg'); C.linea(ECO, c, 'caliope', .6, 'seg'); C.bajo('tuba', 'R 8 5 8' if k else 'R:2 5:2', a, c, .72, lo=29, art='s'); C.bajo('bajo_p', 'R:2 5:2', a, c, .6, lo=29); C.rasgueo('laud', 'oxoX', a, c, .55, lo=54, hi=74); C.colchon(['violas', 'violas', 'violines'], a, c, .45, lo=53, hi=74, centro=63); marcha(c, 16, .85, 1); C.ritmo('vapor', '....|....|....|....|....|....|X...|....', c, 16, .6, 'fx', d=3); C.tiempo(c, c+16, 1.03+.03*k)
    # frena: cada vuelta de rueda pesa mas
    c = 136; a = C.sitio(c, 'Bb | C | Bb | C | Bb | C | F | Bb | Bb', 'frenada'); C.linea('d5:2 f5:2 | e5:2 g5:2 | d5:2 f5:2 | e5:2 g5:2 | d5 f5 bb5 f5 | e5 g5 c6 g5 | a5:2 c6:2 | bb5:4 | r:4', c, 'caliope', .85, 'mel'); C.linea('bb3+f4:4 | c4+g4:4 | bb3+f4:4 | c4+g4:4 | bb3+f4:4 | c4+g4:4 | c4+f4:4 | bb3+f4:4 | r:4', c, 'trompa', .6, 'arm'); C.bajo('tuba', 'R:2 5:2', a, c, .7, lo=29, art='s', hasta=7); C.linea('bb1:4 | bb1:2 r:2', c+7, 'tuba', .8, 'bajo'); C.ritmo('piston', 'X...x...', c, 7, .8); C.ritmo('piston', 'X...', c+7, 2, .8); C.ritmo('escape_l', '..X...X.', c, 7, .8); C.ritmo('engrane_a', 'x.o.x.o.', c, 6, .7); C.ritmo('vapor', 'X...', c+7, 1, .9, 'fx', d=7); C.tiempo(136, 143, 1.0, .42); C.tiempo(143, 145, .5)
    return C, [V1, E, V2, P]
