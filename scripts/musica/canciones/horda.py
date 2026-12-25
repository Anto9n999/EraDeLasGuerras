"""VENIUNT (Ya vienen) — la susurra la centinela y la grita la muralla. En versos adonios: LAR-ga-bre LAR-ga.

STROPHA I (en voz baja)            ESTROFA 1
Cerne favillas                     Mira las chispas
monte lucentes:                    que lucen en el monte:
una lucerna,                       una es linterna,
mille sunt dentes.                 mil son colmillos.

STROPHA II                         ESTROFA 2
Panem odorant,                     Huelen el pan,
portam exspectant;                 aguardan la puerta;
nemo respiret,                     que nadie respire,
nemo se flectat.                   que nadie se doble.

REFRENUM                           ESTRIBILLO
Veniunt! Claudite portas!          ¡Ya vienen! ¡Cerrad las puertas!
Veniunt! Ite, cohortes!            ¡Ya vienen! ¡Id, cohortes!
Terra tremiscit                    La tierra tiembla
sub pede muto;                     bajo el pie mudo;
unus et unus                       uno con uno,
state sub scuto!                   ¡firmes bajo el escudo!

PONS (nana a la luna)              PUENTE
Luna, taceto,                      Luna, calla,
natas ne prodas:                   no delates a las hijas:
matres secreto                     a las madres, en secreto,
claudimus omnes.                   las escondemos a todas.
"""
from orquesta import Cancion, Seccion
DATOS = dict(clave='horda', titulo='Veniunt', compas='5/4', modo='re frigio', tono=-2, forma='latido, dos estrofas, estribillo, estrofas en canon, estribillo, puente, redoble, estribillo doble, golpe final', animo='tensión, la horda a las puertas', solistas='trombones, chelos en golpe corto, tambores grandes, violín')
def cancion():
    C = Cancion('horda', DATOS['titulo'], 10, 300, (0, 6), sala=2.4, semilla=21, balance={'seg': -7, 'arm': -9.5, 'bajo': -8, 'perc': -7, 'fx': -14}, eq=[(90, 1.5, 1), ('a', 4800, -3.5)]); C.escala = {2, 3, 5, 7, 9, 10, 0}
    V1 = Seccion(C, [('*cer-ne fa-*vil-las', 'd4:2 d4:2 eb4:2 f4:2 d4:2 |'), ('*mon-te lu-*cen-tes', 'g4:2 f4:2 eb4:2 d4:2 a3:2 |'), ('*u-na lu-*cer-na', 'bb3:2 d4:2 eb4:2 f4:2 d4:2 |'), ('*mil-le sunt *den-tes', 'a3:2 bb3:2 c4:2 d4:2 d4:2 |')], 'Dm | Gm:6 Dm:4 | Bb | Dm')
    V2 = Seccion(C, [('*pa-nem o-*do-rant', 'bb4:2 bb4:2 a4:2 g4:2 eb4:2 |'), ('*por-tam ex-*spec-tant', 'a4:2 a4:2 g4:2 f4:2 d4:2 |'), ('*ne-mo re-*spi-ret', 'g4:2 g4:2 f4:2 eb4:2 c4:2 |'), ('*ne-mo se *flec-tat', 'e4:2 e4:2 c#4:2 d4:2 d4:2 |')], 'Eb | Dm | Cm | A:6 Dm:4')
    aE = 'Dm:6 Gm:4 | Dm:6 Eb:4 | Dm:6 Eb:4 | Bb:6 A5:4 | F | Eb | Gm:6 A7:4 | Eb:6 D5:4'
    E = Seccion(C, [('*ve-ni-unt', 'a4:4 f4:2 bb4:4 |'), ('*clau-di-te *por-tas', 'a4:2 g4 f4 r:2 bb4:2 g4:2 |'), ('*ve-ni-unt', 'd5:4 a4:2 eb5:4 |'), ('*i-te co-*hor-tes', 'd5:2 d5:2 bb4:2 a4:2 a4:2 |'),
        ('*ter-ra tre-*mis-cit', 'f5:2 eb5:2 d5:2 c5:2 a4:2 |'), ('*sub pe-de *mu-to', 'bb4:2 a4:2 g4:2 bb4:2 g4:2 |'), ('*u-nus et *u-nus', 'g4:2 a4:2 bb4:2 c#5:2 e5:2 |'), ('*sta-te sub *scu-to', 'g5:2 f5:2 eb5:2 d5:2 d5:2 |')], aE)
    aP = 'Dm | Eb:6 Bb:4 | Eb | Dm | Cm | Cm | A | A'
    P = Seccion(C, [('*lu-na ta-*ce-to', 'a5:6 f5:4 | g5:2 eb5:4 d5:4 |'), ('*na-tas ne *pro-das', 'bb5:6 g5:4 | g5:2 f5:4 d5:4 |'), ('*ma-tres se-*cre-to', 'g5:6 eb5:4 | d5:2 eb5:4 c5:4 |'), ('*clau-di-mus *om-nes', 'c#5:4 d5:2 e5:4 | g5:4 e5:6 |')], aP)
    def ostinato(ins, c, n, v, oct=0, ac=None):
        """La rueda de cuerdas cortas: siempre la misma figura, mudada a cada acorde."""
        for k in range(n):
            for i, (g, x) in enumerate(((0, 0), (12, 0), (0, 0), (12, 1), (12, 0), (0, 0), (7, 0), (12, 0), (0, 0), (12, 1))):
                nom = C.acorde_en(ac, k*10+i) if ac else 'Dm'; raiz = {'Dm': 38, 'Gm': 43, 'Eb': 39, 'Bb': 46, 'A5': 45, 'A7': 45, 'A': 45, 'F': 41, 'Cm': 36, 'D5': 38}[nom]
                m = raiz + g; m += (1 if nom in ('Dm', 'D5', 'A', 'A5', 'A7') else 0) if x else 0; C.pon(ins, m+12*oct, (c+k)*10+i, .9, v*(1.2 if i in (0, 6) else 1 if i == 3 else .8), 'arm', art='s')
    def tambores(c, n, f, lleno=0):
        C.ritmo('gigante_m', 'X.....X...|X.....X.x.', c, n, f); C.ritmo('tenor', '...x....xx|...x..x.xx', c, n, f*.75)
        if lleno: C.ritmo('bombo', 'X.....X...', c, n, f); C.ritmo('gigante_p', '..xo.x.oxo|..xo.xxoxx', c, n, f*.7); C.ritmo('freno', '......X...', c, n, f*.5); C.ritmo('caja', '......x...|......x..o', c, n, f*.7)
    # latido en la oscuridad
    c = 0; a = C.sitio(c, 'Dm | Dm | Dm | Dm | Dm | Dm', 'latido'); C.ritmo('gong', 'o.........', c, 1, .6, 'fx'); C.ritmo('bombo', 'x.o.......', c, 6, .6); ostinato('chelos_c', c+2, 4, .55); C.linea('d2:10 | d2:10 | d2:10 | d2:10 | d2:10 | d2:10', c, 'bajo', .4, 'bajo'); C.linea('r:10 | r:10 | r:6 a3:4 | bb3:6 a3:4 | r:6 a3:4 | eb4:6 d4:4', c, 'trompa', .62, 'mel')
    c = 6; a = C.sitio(c, V1.ac, 'estrofa 1'); C.canta(V1, c, 'fagot', v=.6, art='l'); C.canta(V1, c, 'chelos', v=.5, papel='mel'); ostinato('chelos_c', c, 4, .5, 0, a); C.ritmo('bombo', 'x.o.......', c, 4, .6); C.bajo('bajo', 'R:10', a, c, .4, lo=31)
    c = 10; a = C.sitio(c, V2.ac, 'estrofa 2'); C.canta(V2, c, 'fagot', v=.68, art='l'); C.canta(V2, c, 'violas', v=.6, papel='mel'); ostinato('chelos_c', c, 4, .58, 0, a); ostinato('violas_c', c, 4, .4, 1, a); C.ritmo('bombo', 'x.o...x...', c, 4, .65); C.ritmo('tenor', '...x....xx', c+2, 2, .5); C.bajo('bajo', 'R:10', a, c, .45, lo=31); C.ritmo('plato_sube', 'x.........', c+3, 1, .5, 'fx', d=9)
    c = 14; a = C.sitio(c, E.ac, 'estribillo'); C.canta(E, c, 'trombon', -1, .88); C.canta(E, c, 'trompa', 0, .75, papel='mel'); C.canta(E, c, 'coro', -1, .75, papel='seg'); ostinato('chelos_c', c, 8, .65, 0, a); ostinato('violas_c', c, 8, .5, 1, a); C.bajo('tuba', 'R:6 R:4', a, c, .7, lo=28); C.bajo('bajo', 'R:6 R:4', a, c, .6, lo=28); tambores(c, 8, .8, 1); C.ritmo('platos', 'X.........|..........|..........|..........', c, 8, .5, 'fx')
    # vuelve el miedo: las dos estrofas, y la segunda voz entra un compas tarde, como un eco
    c = 22; a = C.sitio(c, V1.ac, 'estrofa 1 en eco'); C.canta(V1, c, 'trombon', 0, .68, art='l'); C.canta(V1, c, 'fagot', 0, .5, papel='mel', art='l'); ostinato('chelos_c', c, 4, .55, 0, a); ostinato('violines_c', c, 4, .35, 2, a); C.ritmo('gigante', 'X..o..X.o.', c, 4, .6); C.bajo('bajo', 'R:10', a, c, .45, lo=31); C.linea('r:6 a5:2 f5:2 | bb5:6 a5:4 | r:6 bb5:2 f5:2 | a5:6 d5:4', c, 'sordina', .5)
    c = 26; a = C.sitio(c, V2.ac, 'estrofa 2'); C.canta(V2, c, 'trombon', 0, .65, art='l'); C.canta(V2, c, 'oboe', 1, .55, papel='seg'); ostinato('chelos_c', c, 4, .62, 0, a); ostinato('violines_c', c, 4, .45, 2, a); C.ritmo('gigante', 'X..o..X.oo', c, 4, .7); C.ritmo('tenor', '...x....xx', c, 4, .6); C.bajo('bajo', 'R:10', a, c, .5, lo=31); C.ritmo('plato_sube', 'x.........', c+3, 1, .6, 'fx', d=9)
    c = 30; a = C.sitio(c, E.ac, 'estribillo'); C.canta(E, c, 'trompeta', 0, .82); C.canta(E, c, 'trombon', -1, .85); C.canta(E, c, 'coro', -1, .8, papel='seg'); C.canta(E, c, 'trompa', 0, .7, papel='seg'); ostinato('chelos_c', c, 8, .68, 0, a); ostinato('violas_c', c, 8, .55, 1, a); C.bajo('tuba', 'R:6 R:4', a, c, .75, lo=28); C.bajo('bajo', 'R:6 R:4', a, c, .6, lo=28); tambores(c, 8, .85, 1); C.ritmo('platos', 'X.........|..........|..........|..........', c, 8, .6, 'fx')
    c = 38; a = C.sitio(c, aP, 'puente'); C.canta(P, c, 'violin', 0, .55, art='l'); C.arpegio('arpa', '0 . 1 . 2 . 3 . 2 .', a, c, .45, lo=50, hi=77, centro=64, largo=4); C.colchon(['violas', 'violas', 'violines'], a, c, .35, lo=53, hi=74, centro=62); C.linea('d3:10 | eb3:6 d3:4 | eb3:10 | d3:10 | c3:10 | c3:10 | a2:10 | a2:10', c, 'chelos', .4, 'bajo'); C.ritmo('bombo', 'x.o.......', c, 8, .5); C.ritmo('triangulo', '......o...|..........', c, 8, .5); C.tiempo(38, 45, .9); C.tiempo(45, 46, .9, .8)
    c = 46; a = C.sitio(c, 'Dm | Dm | Eb | A', 'redoble'); ostinato('chelos_c', c, 4, .6, 0, a); ostinato('violas_c', c+1, 3, .5, 1, C.acordes('Dm | Eb | A')); C.linea('d4:6 f4:4 | d4:6 a4:4 | eb4:6 bb4:4 | e4:4 a4:2 c#5:4', c, 'trompa', .7, 'mel'); C.linea('d3:10 | d3:10 | eb3:10 | a2:10', c, 'trombon', .6, 'bajo'); C.ritmo('gigante_m', 'X.....X...|X.....X...|X..X..X.X.|XxXxXxXXXX', c, 4, .75); C.ritmo('tenor', '..........|...x....xx|.xxx.xx.xx|xxxxxxxxxx', c, 4, .7, crece=.3); C.ritmo('plato_sube', 'x.........', c+2, 1, .7, 'fx', d=19); C.crece(c, c+4, .65, 1)
    for k, c in enumerate((50, 58)):
        a = C.sitio(c, E.ac, 'estribillo final'); C.canta(E, c, 'trompeta', 0, .92); C.canta(E, c, 'trombon', -1, .92); C.canta(E, c, 'trompa', 0, .8, papel='mel'); C.canta(E, c, 'coro', -1, .85, papel='seg'); ostinato('chelos_c', c, 8, .7, 0, a); ostinato('violines_c', c, 8, .55, 2, a); C.bajo('tuba', 'R:3 R:3 R:2 R:2' if k else 'R:6 R:4', a, c, .8, lo=28); C.bajo('bajo', 'R:6 R:4', a, c, .65, lo=28); tambores(c, 8, .9, 1); C.ritmo('platos', 'X.........|..........', c, 8, .65, 'fx')
        if k: C.linea('d6:6 bb5:4 | a5:6 bb5:4 | f5:6 g5:4 | d6:6 e6:4 | a5:6 c6:4 | bb5:6 g5:4 | d6:6 c#6:4 | bb5:6 a5:4', c, 'violines', .7)
    c = 66; a = C.sitio(c, 'Dm:6 Eb:4 | Dm:6 Eb:4 | D5 | D5', 'golpe final'); C.linea('d5:4 a4:2 eb5:4 | d5:4 a4:2 eb5:4 | d5 d5 r d5 r d5 r:4 | d5:2 r:8', c, 'trompeta', .95, 'mel'); C.linea('d4:4 a3:2 eb4:4 | d4:4 a3:2 eb4:4 | d4 d4 r d4 r d4 r:4 | d4:2 r:8', c, 'trombon', .95, 'mel'); ostinato('chelos_c', c, 2, .75, 0, a); C.linea('d3 d3 r d3 r d3 r:4 | d3:2 r:8', c+2, 'chelos_c', .9, 'arm'); C.linea('d2:4 d2:2 eb2:4 | d2:4 d2:2 eb2:4 | d2 d2 r d2 r d2 r:4 | d2:2 r:8', c, 'tuba', .9, 'bajo'); tambores(c, 2, .95, 1); C.ritmo('gigante_m', 'XX.X.X....|X.........', c+2, 2, 1); C.ritmo('bombo', 'XX.X.X....|X.........', c+2, 2, 1); C.ritmo('gong', 'X.........', c+3, 1, .8, 'fx')
    return C, [V1, V2, E, P]
