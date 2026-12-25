"""SALTAT REX (El rey baila) — el rey dragón tiene que estar serio en el trono, pero el pie se le mueve solo. El reloj de la torre marca el paso.
Chacona: un bajo de cuatro compases que da vueltas mientras todo lo de encima cambia. Tres por cuatro que juega a seis por ocho.

STROPHA I                          ESTROFA 1
Draco sedet in corona,             El dragón está sentado con su corona,
turba silet ante eum;              la gente calla delante de él;
pes sub toga iam laborat,          el pie, bajo el manto, ya trabaja:
nemo videt pedem meum.             «nadie me ve el pie».

REFRENUM                           ESTRIBILLO
Saltat rex, saltat rex,            Baila el rey, baila el rey,
tota saltat aula!                  ¡baila la corte entera!
Cadit gravis corona,               Se cae la pesada corona,
surgit levis anima.                se levanta ligera el alma.

STROPHA II (el reloj)              ESTROFA 2
Horologium in turri                El reloj de la torre
numerabat horas tristes;           contaba horas tristes;
nunc in rotis suis ridet           ahora se ríe con sus ruedas
et saltare nos iam docet.          y ya nos enseña a bailar.
"""
from estudio import Obra, Seccion
DATOS = dict(clave='corte', titulo='Saltat rex', compas='3/4 (con hemiolas)', modo='fa mayor, sube a sol', tono=5, cambia=(62, 7), forma='chacona: tictac, estrofa, estrofa con diferencias, estribillo, solo de clave, el reloj en re menor, estribillo, reverencia, estribillo doble un tono más arriba, cierre', animo='corte barroca con chispa', solistas='flautas de pico, clave, salterio, bastón de cuerdas, tictac de engranajes')
def cancion():
    C = Obra('corte', DATOS['titulo'], 6, 282, (0, 2), sala=1.5, semilla=71, balance={'seg': -7, 'arm': -8, 'bajo': -7, 'perc': -11, 'fx': -16}, eq=[(260, -1.5, 1), ('a', 6500, 1)], micro={'baston': .004, 'tek': .003, 'dum': -.002, 'cajon_g': -.002}); C.escala = {5, 7, 9, 10, 0, 2, 4}
    G = 'F | C7/E | Dm | Bb:2 C:4'
    V1 = Seccion(C, [('*dra-co *se-det in co-*ro-na', 'a4:3 bb4 c5 a4 | g4 a4 bb4:3 g4 |'), ('*tur-ba *si-let *an-te *e-um', 'f4:3 g4 a4 f4 | d5 bb4 c5:2 g4:2 |'), ('pes sub *to-ga iam la-*bo-rat', 'c5 c5 f5:3 e5 | d5 c5 bb4:3 g4 |'), ('*ne-mo *vi-det *pe-dem *me-um', 'a4:2 d5 f5:2 d5 | d5 d5 e5:2 f5:2 |')], G+' | F | C7/E | Dm | Bb:2 C:2 F:2')
    E = Seccion(C, [('*sal-tat *rex *sal-tat *rex', 'f5:3 g5 a5:2 | g5:3 a5 bb5:2 |'), ('*to-ta *sal-tat *au-la', 'c6:3 d6 bb5:3 g5 a5:2 f5:2 |'), ('*ca-dit *gra-vis co-*ro-na', 'd6:2 c6 bb5:2 a5 | g5:2 a5:2 d5:2 |'), ('*sur-git *le-vis *a-ni-ma', 'c5:2 f5 a5:2 c6 | d6:3 e6 f6:2 |')], 'F | C7/E | F/A:4 C7:2 | C7:2 F:4 | Bb | Gm:2 Dm:4 | F/A | Bb:2 C7:2 F:2')
    V2 = Seccion(C, [('ho-ro-*lo-gi-um in *tur-ri', 'd5 d5 f5:2 e5 d5 | c5 g5:3 e5:2 |'), ('nu-me-*ra-bat *ho-ras *tris-tes', 'd5 d5 f5:2 d5:2 | e5:2 d5 c#5:2 a4 |'), ('nunc in *ro-tis *su-is *ri-det', 'a4 d5 f5:2 a5:2 | g5:2 f5 e5:2 c5 |'), ('et sal-*ta-re *nos iam *do-cet', 'd5 e5 f5:2 g5:2 | e5:2 g5 bb5:2 g5 |')], 'Dm | C | Bb | A7 | Dm | C | Bb:4 C:2 | C7')
    def tictac(c, n, f=.6): C.ritmo('engrane_a', 'x.....', c, n, f); C.ritmo('engrane_b', '..o.o.', c, n, f)
    def baile(c, n, f, lleno=1):   # bombo al uno, castanuela que empuja hacia el dos, remate cada ocho compases
        C.ritmo('dum', 'X..o..|X..o..|X...o.|X..g.o', c, n, f); C.ritmo('tek', '..xo..|..x.go|..xo..|..x.xo', c, n, f*.9)
        if lleno: C.ritmo('pandereta', 'g.o.o.|x.g.o.', c, n, f*.55); C.ritmo('cajon_a', '....g.|..o..g', c, n, f*.8)
        C.ritmo('tek2', 'x.x.xxxoxxXx', c+n-1, 1, f*.8)
    def rasga(a, c, f, m=0): C.rasgueo('baston', 'x.Xo.x|x.X.xo|x.Xo.x|X.x.X.', a, c, f, n=4, lo=54+m, hi=77+m, centro=66, abre=.009)
    def suelo(a, c, f, ins='chelos_p', al='R:3 5 8:2|R:3 5 3:2|R:2 5:2 8:2|R:2 R:2 5 p'): C.bajo(ins, al, a, c, f, lo=36)
    # el reloj, y el clave que ensena el bajo
    c = 0; a = C.sitio(c, G, 'reloj', -7); tictac(c, 4, .8); C.linea('f3:3 g3 a3:2 | e3:3 g3 bb3:2 | d3:3 e3 f3:2 | bb2:2 c3:3 e3', c, 'clave', .75, 'mel'); C.ritmo('gota', '......|......|......|x.....', c, 4, .4, 'fx')
    c = 4; a = C.sitio(c, G, 'entra el baile', -4); tictac(c, 4, .7); rasga(a, c, .65); C.linea('f3:3 g3 a3:2 | e3:3 g3 bb3:2 | d3:3 e3 f3:2 | bb2:2 c3:3 e3', c, 'clave', .7, 'seg'); suelo(a, c, .6); C.ritmo('dum', 'X..o..', c+2, 2, .6); C.linea('c6:3 bb5 a5 g5 | bb5:2 r a5 g5:2 | a5:3 g5 f5 e5 | d5 f5 e5 g5 bb5 g5', c, 'salterio_p', .6, 'mel')
    c = 8; a = C.sitio(c, V1.ac, 'estrofa 1', -3); C.canta(V1, c, 'dulce_t', 0, .82, adorno=1); suelo(a, c, .65); rasga(a, c, .55); tictac(c, 8, .5); baile(c, 8, .55, 0)
    c = 16; a = C.sitio(c, V1.ac, 'estrofa con diferencias', -2); C.canta(V1, c, 'dulce_t', 0, .8, adorno=2); suelo(a, c, .7); rasga(a, c, .6); baile(c, 8, .65)
    C.linea('r a5 c6 a5 f5 a5 | c5 e5 g5 e5 bb4 c5 | d5 f5 a5 f5 d5 a4 | bb4 d5 g5 e5 c5 e5 | r c6 a5 f5 c5 f5 | e5 g5 bb5 g5 e5 c5 | f5 a5 d6 a5 f5 d5 | bb5 a5 g5 e5 f5:2', c, 'clave', .6, 'seg')
    c = 24; a = C.sitio(c, E.ac, 'estribillo', -1); C.canta(E, c, 'dulce', 0, .9); C.canta(E, c, 'oboe', -1, .7, 'seg'); C.canta(E, c, 'violines', 0, .5, 'seg'); suelo(a, c, .75, al='R:3 5 8:2|R:3 5 3:2|R:4 R:2|r:2 R:2 5:2|R:3 5 8:2|R:2 5:2 8:2|R:2 3 5:2 8|R:2 R:2 R:2'); rasga(a, c, .65); C.colchon(['violas', 'violas', 'violas'], a, c, .35, lo=53, hi=72, centro=62); baile(c, 8, .75)
    # diferencias del clave, solo con su sombra
    c = 32; a = C.sitio(c, G+' | '+G, 'solo de clave', -3); suelo(a, c, .6); C.ritmo('dum', 'X..o..|X...o.', c, 7, .5); C.ritmo('tek', '..o...|..o.g.', c, 7, .5); tictac(c, 8, .6); C.ritmo('tek2', 'x.x.xxxoxxXx', c+7, 1, .6)
    C.linea('f5:2 a5 c6:2 a5 | bb5 a5 g5 e5 c5:2 | r d5 f5 a5 d6 c6 | bb5 a5 g5 bb5 e5 g5 | a5 f5 c5 f5 a5 c6 | r c6 bb5 g5 e5 g5 | f5:2 d5 a5:2 f5 | d6 bb5 c6 g5 e5 c5', c, 'clave', .85, 'mel'); C.rasgueo('clave', 'x..o..', a, c, .4, lo=50, hi=69, centro=58, abre=.018); C.linea('r:6 | r:6 | r:6 | r:6 | c5:6 | e5:6 | d5:6 | bb4:2 c5:4', c, 'violines', .4, 'seg')
    # el reloj de la torre: re menor, solo ruedas y pellizcos
    c = 40; a = C.sitio(c, V2.ac, 'el reloj, en re menor', -3, perc=2); C.canta(V2, c, 'clarinete', 0, .8, art='s'); C.canta(V2, c, 'salterio_p', 1, .5, 'seg', hasta=4); C.entona(V2, c, 4, 1.2, 0, .55, 'seg', desde=4, corto=.8); C.arpegio('violines_p', '0 . 1 . 2 .|0 . 2 . 1 .', a, c, .55, n=3, lo=57, hi=76, centro=66); C.bajo('chelos_p', 'R:4 5:2|R:4 p:2', a, c, .65, lo=36); C.ritmo('engrane_a', 'x.x.x.', c, 8, .7); C.ritmo('engrane_b', '.o.o.o', c+2, 6, .6); C.ritmo('trinquete2', '......|......|......|X.....', c, 8, .5); C.ritmo('dum', 'x.....', c+4, 4, .6, crece=.4); C.ritmo('caja_r', 'oooxxX', c+7, 1, .5); C.ritmo('tibet', 'x.....|......|......|......', c, 8, .5)
    c = 48; a = C.sitio(c, E.ac, 'estribillo', -1); C.canta(E, c, 'dulce', 0, .9, adorno=1); C.entona(E, c, 8, 1.05, -1, .8, 'mel'); C.canta(E, c, 'trompeta', -1, .5, 'seg', art='s'); suelo(a, c, .75, al='R:3 5 8:2|R:3 5 3:2|R:4 R:2|r:2 R:2 5:2|R:3 5 8:2|R:2 5:2 8:2|R:2 3 5:2 8|R:2 R:2 R:2'); rasga(a, c, .7); C.colchon(['violas', 'violas', 'violines'], a, c, .4, lo=53, hi=72, centro=62); baile(c, 8, .8)
    # la reverencia: todo se para, el rey duda... y la corte sube un tono
    c = 56; a = C.sitio(c, 'Dm | Bb | Gm | A7sus4 | D7 | D7'.replace('A7sus4', 'Asus4'), 'reverencia', -5); C.linea('a5:4 f5:2 | d5:6 | bb5:4 g5:2 | e5:4 d5:2 | f#5:6 | r:6', c, 'dulce_t', .7, 'mel', art='l'); C.arpegio('clave', '0 1 2 3 2 1', a, c, .55, n=4, lo=50, hi=74, centro=62, hasta=4); C.colchon(['violas', 'violas', 'violines'], a, c, .4, lo=50, hi=71, centro=60); C.bajo('chelos', 'R:6', a, c, .5, lo=36, hasta=5); C.ritmo('engrane_a', 'x...o.', c, 6, .7); C.linea('d5 f#5 a5 c6 d6 f#6', c+5, 'clave', .8, 'mel'); C.ritmo('caja_r', 'gooxxX', c+5, 1, .6); C.tiempo(c, c+3, .92, .86); C.tiempo(c+3, c+5, .8, .62); C.tiempo(c+5, c+6, .85, 1)
    C.escala = {7, 9, 11, 0, 2, 4, 6}; ac = C.sube(E.ac, 2)
    for k, c in enumerate((62, 70)):
        a = C.sitio(c, ac, 'estribillo en sol', 0); C.canta(E, c, 'dulce', 0, .95, mueve=2, adorno=k); C.canta(E, c, 'violines', 0, .7, 'seg', mueve=2); C.entona(E, c, 8, 1.05, -1, .85, 'mel', mueve=2); C.canta(E, c, 'trompeta', -1, .65, 'seg', mueve=2, art='s'); suelo(a, c, .8, al='R:3 5 8:2|R:3 5 3:2|R:4 R:2|r:2 R:2 5:2|R:3 5 8:2|R:2 5:2 8:2|R:2 3 5:2 8|R:2 R:2 R:2'); C.bajo('fagot', 'R:2 8:2 5:2|R:2 5:2 3:2|R:4 R:2|r:2 R:2 5:2|R:2 8:2 5:2|R:2 5:2 8:2|R:2 5:2 8:2|R:2 R:2 R:2', a, c, .5, lo=36, art='s'); rasga(a, c, .75); C.colchon(['violas', 'violas', 'violines'], a, c, .45, lo=53, hi=74, centro=64); baile(c, 8, .85); tictac(c, 8, .5)
        if k: C.linea('d6 b5 g5 b5 d6 g6 | f#6 d6 a5 c6 f#5 a5 | b5 d6 g6 b5 a5 c6 | f#6 a5 g5 b5 d6 g6 | e6 c6 g5 c6 e6 g6 | d6 bb5 a5 c#6 e6 c#6 | d6 b5 g5 b5 d6 g6 | e6 c6 d6 f#6 g6:2'.replace('bb5', 'c6').replace('c#6', 'c6'), c, 'clave', .6, 'seg', oct=-1)
    c = 78; a = C.sitio(c, 'G | D7/F# | C:4 D7:2 | D7:2 G:4 | G', 'cierre', -1); C.linea('b5:3 a5 g5 b5 | d6:3 c6 b5 a5 | c6:4 a5:4 g5:4 | g5:4 r:2', c, 'dulce', .9, 'mel'); C.linea('g5:3 f#5 g5 d5 | a5:3 a5 g5 f#5 | e5:4 f#5:4 d5:4 | b4:4 r:2', c, 'oboe', .65, 'seg'); C.linea('g3:3 a3 b3:2 | f#3:3 a3 c4:2 | c3:4 d3:4 g3:4 | g2+d3+g3+b3:4 r:2', c, 'clave', .8, 'arm'); C.bajo('chelos_p', 'R:3 5 8:2|R:3 5 3:2|R:4 R:2|r:2 R:4|R:4 r:2', a, c, .75, lo=36); rasga(a, c, .7) ; C.ritmo('dum', 'X..o..|X..o..|X...X.|..X...|X.....', c, 5, .8); C.ritmo('tek', '..xo..|..x.xo|x...x.|..x...|x.....', c, 5, .7); C.ritmo('tibet', 'X.....', c+4, 1, .7); tictac(c, 5, .7); C.tiempo(c+2, c+4, 1, .78); C.tiempo(c+4, c+5, .7)
    return C, [V1, E, V2]
