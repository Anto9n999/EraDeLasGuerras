"""FALX ET SPICA (La hoz y la espiga) — cuadrilla de siega al salir el sol. La hoz marca el paso (tres, tres y dos) y en cada estrofa se suma más gente:
uno empieza, luego su familia, al final el pueblo entero.

STROPHA I                          ESTROFA 1
Sol ascendit super agros,          El sol sube sobre los campos,
falx in manu cantat;               la hoz canta en la mano;
spica cadit, grana manent,         cae la espiga, quedan los granos,
panem terra praestat.              la tierra nos da el pan.

REFRENUM                           ESTRIBILLO
Seca, liga, porta domum!           ¡Siega, ata, lleva a casa!
Una manus, multae manus:           Una mano, muchas manos:
messis nostra, panis noster,       nuestra cosecha, nuestro pan,
hodie cantamus!                    ¡hoy cantamos!

STROPHA II                         ESTROFA 2
Avus sevit, pater rigat,           El abuelo sembró, el padre riega,
filius iam metit;                  el hijo ya siega;
quod in terra dormiebat            lo que dormía en la tierra
in mensa nunc ridet.               ahora ríe en la mesa.
"""
from estudio import Obra, Seccion
DATOS = dict(clave='cosecha', titulo='Falx et spica', compas='4/4 (3+3+2)', modo='la mayor', tono=-3, forma='hoces, estrofa, estribillo, respuesta, estrofa con más gente, estribillo, siesta en fa sostenido menor, estribillo doble con contracanto, hoces', animo='siega al sol', solistas='clarinete y fagot con el coro, bastón de cuerdas, violín, siseo de hoces')
def cancion():
    C = Obra('cosecha', DATOS['titulo'], 8, 212, (0, 3, 4, 6), sala=1.2, semilla=201, balance={'seg': -7, 'arm': -8, 'bajo': -7.5, 'perc': -13, 'fx': -16}, eq=[(300, -1, 1)], micro={'escape_l': -.01, 'baston': .004, 'sacudidor': .004}, peso={'escape_l': .35}); C.escala = {9, 11, 1, 2, 4, 6, 8}
    aV = 'A | D | F#m | E | A | D | Bm:4 E:4 | A'
    V1 = Seccion(C, [('*sol as-*cen-dit *su-per *a-gros', 'a4:2 b4 c#5:3 a4:2 | f#4:2 a4 b4:3 a4:2 |'), ('*falx in *ma-nu *can-tat', 'c#5:3 b4 a4:2 f#4:2 | g#4:4 e4:4 |'), ('*spi-ca *ca-dit *gra-na *ma-nent', 'a4:2 b4 c#5:3 e5:2 | f#5:2 e5 d5:3 a4:2 |'), ('*pa-nem *ter-ra *praes-tat', 'b4:3 d5 c#5:2 b4:2 | a4:4 a4:4 |')], aV)
    V2 = Seccion(C, [('*a-vus *se-vit *pa-ter *ri-gat', 'a4:2 b4 c#5:3 a4:2 | f#4:2 a4 b4:3 a4:2 |'), ('*fi-li-us iam *me-tit', 'c#5:3 b4 a4:2 f#4:2 | g#4:4 e4:4 |'), ('*quod in *ter-ra dor-mi-*e-bat', 'a4:2 b4 c#5:3 e5:2 | f#5:1 e5:2 d5:3 a4:2 |'), ('in *men-sa nunc *ri-det', 'b4 d5:3 c#5:2 b4:2 | a4:4 a4:4 |')], aV)
    E = Seccion(C, [('*se-ca *li-ga', 'a4:2 c#5 e5:2 c#5 r:2 |'), ('*por-ta *do-mum', 'f#5:2 e5 c#5:2 b4:3 |'), ('*u-na *ma-nus', 'b4:2 d5 f#5:2 d5 r:2 |'), ('*mul-tae *ma-nus', 'g#5:2 f#5 e5:2 b4:3 |'), ('*mes-sis *nos-tra', 'a5:2 g#5 f#5:2 e5 r:2 |'), ('*pa-nis *nos-ter', 'f#5:2 e5 c#5:2 a4:3 |'), ('*ho-di-e can-*ta-mus', 'b4 c#5 d5 e5 f#5:4 | a5:4 r:4 |')], 'A | D:3 E:5 | Bm | E | F#m | D:3 A:5 | Bm:4 D:4 | A')
    eco = 'r:6 e5 c#5 | r:8 | r:6 f#5 d5 | r:8 | r:6 c#5 e5 | r:8 | r:8 | r:4 e5 c#5 b4 a4'
    def hoz(c, n, f, lleno=0):   # la hoz corta en el uno y vuelve en el cuatro
        C.ritmo('escape_l', 'X.....o.|X..o....', c, n, f); C.ritmo('pandero_g', 'x..o..x.', c, n, f); C.ritmo('sacudidor', 'xgoxgoxg', c, n, f*.7)
        if lleno: C.ritmo('palma', '......x.|......xg', c, n, f*.7); C.ritmo('pandero_s', '..g.o.g.|..g.o.go', c, n, f*.8); C.ritmo('tronco_g', 'x..x..x.', c, n, f*.5)
        C.ritmo('pandero_a', '....x.xx', c+n-1, 1, f*.7)
    def base(a, c, f): C.rasgueo('baston', 'x.ox.oxo|x.ox.xo.', a, c, f, n=4, lo=52, hi=76, centro=64, abre=.012); C.bajo('bajo_p', 'R:3 5:3 8:2|R:3 5:3 p:2', a, c, f, lo=33)
    c = 0; a = C.sitio(c, 'A | D | A | E', 'hoces', -7); hoz(c, 4, .55); C.linea('a3:2 b3 c#4:2 e4 r:2 | f#4:2 e4 c#4:2 a3:3 | a3:2 b3 c#4:2 e4 r:2 | b3:3 c#4 b3:4', c, 'fagot', .7, 'mel'); C.rasgueo('baston', 'x..x..x.', a, c, .5, n=3, lo=52, hi=74, centro=62, desde=2)
    c = 4; a = C.sitio(c, V1.ac, 'estrofa 1', -4); C.canta(V1, c, 'clarinete', 0, .8); C.entona(V1, c, 5, 1, -1, .6, 'mel', d=.55, temblor=.6); base(a, c, .6); hoz(c, 8, .5); C.linea('r:8 | r:8 | r:8 | r:4 g#4 b4 e5:2 | r:8 | r:8 | r:8 | r:4 c#5 b4 a4:2', c, 'dulce_t', .5, 'seg')
    c = 12; a = C.sitio(c, E.ac, 'estribillo', -2); C.entona(E, c, 8, 1, -1, .75, 'mel', d=.5, temblor=.6); C.canta(E, c, 'clarinete', 0, .8); C.canta(E, c, 'fagot', -1, .55, 'seg', art='s'); C.linea(eco, c, 'oboe', .6, 'seg'); base(a, c, .65); hoz(c, 8, .6, 1)
    c = 20; a = C.sitio(c, 'A | D | F#m | E', 'respuesta', -4); C.linea('e5:2 c#5 a4:2 b4 c#5 e5 | f#5:3 e5 d5 c#5 b4 a4 | c#5:2 a4 f#4:2 g#4 a4 c#5 | b4:3 e5 d5 c#5 b4 g#4', c, 'violin', .8, 'mel'); base(a, c, .6); hoz(c, 4, .55)
    c = 24; a = C.sitio(c, V2.ac, 'estrofa con más gente', -3); C.canta(V2, c, 'clarinete', 0, .75, adorno=1); C.entona(V2, c, 6, 1, -1, .6, 'mel', d=.55, temblor=.6); C.entona(V2, c, 5, 1.18, 0, .5, 'seg', d=.65, temblor=.6, desde=4, tercera=lambda m: {69: 64, 71: 68, 73: 69, 76: 73, 78: 74, 74: 71}.get(m, m-4)); base(a, c, .6); hoz(c, 8, .55); C.linea('r:6 e5 c#5 | r:6 d5 f#5 | r:6 c#5 a4 | r:4 b4 g#4 e4:2 | r:8 | r:8 | r:8 | r:4 e5 c#5 a4:2', c, 'violin_p', .55, 'seg'); C.colchon(['violas']*3, a, c, .35, lo=52, hi=70, centro=61, desde=4)
    c = 32; a = C.sitio(c, E.ac, 'estribillo', -1); C.entona(E, c, 8, 1, -1, .8, 'mel', d=.5, temblor=.6); C.entona(E, c, 6, 1.18, 0, .65, 'mel', d=.55, temblor=.6); C.canta(E, c, 'oboe', 0, .7); C.linea(eco, c, 'violin', .65, 'seg'); base(a, c, .7); hoz(c, 8, .62, 1); C.colchon(['violas']*3, a, c, .4, lo=52, hi=70, centro=61)
    # la siesta: el sol aprieta, solo el violin y las cigarras
    c = 40; a = C.sitio(c, 'F#m | C#m | D | A | F#m | C#m | D | E', 'siesta', -6); C.linea('c#5:5 b4 a4:2 | g#4:6 e4 g#4 | a4:3 f#4 a4:2 d5:2 | c#5:6 r:2 | f#5:5 e5 c#5:2 | e5:4 d#5 e5 g#4:2 | f#4:2 a4 d5:3 f#5:2 | e5:3 d5 b4:4', c, 'violin', .75, 'mel', art='l'); C.arpegio('arpa_f', '0 . 1 2 . 1 3 .|0 . 2 1 . 2 3 .', a, c, .55, n=4, lo=45, hi=74, centro=60, largo=3); C.bajo('bajo', 'R:8', a, c, .4, lo=33); C.colchon(['violas']*2, a, c, .3, n=2, lo=54, hi=70, centro=62, desde=4); C.ritmo('sacudidor', 'g.gog.go', c, 8, .4); C.linea('r:8 | r:4 c#5 b4 g#4:2 | r:8 | r:4 e5 c#5 a4:2 | r:8 | r:8 | r:8 | r:4 g#4 b4 e5:2', c, 'dulce_t', .5, 'seg', art='l'); C.ritmo('escape_l', '........|........|........|......x.', c, 8, .4); C.tiempo(c, c+8, .95)
    for k, c in enumerate((48, 56)):
        a = C.sitio(c, E.ac, 'estribillo de todos', -.5+.5*k); C.entona(E, c, 9, 1, -1, .85, 'mel', d=.5, temblor=.6); C.entona(E, c, 7, 1.18, 0, .7, 'mel', d=.55, temblor=.6); C.canta(E, c, 'oboe', 0, .7); C.canta(E, c, 'clarinete', 0, .65); base(a, c, .75); hoz(c, 8, .66, 1); C.colchon(['violas', 'violas', 'violines'], a, c, .4, lo=52, hi=74, centro=62)
        C.linea(eco if not k else 'e5:3 c#5 e5:4 | a5:3 g#5 f#5 e5 d5 c#5 | d5:3 f#5 b5:4 | b5:3 a5 g#5 f#5 e5 d5 | c#5:3 f#5 a5:4 | a5:3 f#5 e5 c#5 d5 e5 | f#5:3 b5 a5 f#5 d5 f#5 | e5:4 c#5:4', c, 'violin', .7, 'seg')
    c = 64; a = C.sitio(c, 'A | D:4 E:4 | A | A', 'hoces', -7); C.linea('a3:2 b3 c#4:2 e4 r:2 | f#4:2 e4 d4 c#4 b3:3 | a3:5 r:3 | r:8', c, 'fagot', .7, 'mel'); C.linea('r:8 | r:8 | r:3 e5 c#5 b4 a4:2 | r:8', c, 'clarinete', .6, 'mel'); hoz(c, 2, .5); C.ritmo('escape_l', 'X.......', c+2, 2, .5); C.rasgueo('baston', 'x..x..x.', a, c, .5, n=3, lo=52, hi=74, centro=62, hasta=2); C.linea('a2:3 e3:3 a3+c#4+e4:2 | r:8', c+2, 'arpa_f', .5, 'arm'); C.tiempo(c+1, c+4, 1, .75)
    return C, [V1, E, V2]
