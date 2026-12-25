"""VENI, LUMEN (Ven, luz) — la nave de éter lleva tanto tiempo entre las estrellas que nadie recuerda el puerto; el motor susurra y una voz llama.
El estribillo repite el mismo gesto sobre acordes que no son vecinos (mi bemol, si, sol): la misma frase parece mirar cada vez a otro cielo.

STROPHA                            ESTROFA
Inter stellas navigamus,           Navegamos entre estrellas,
machinarum cor susurrat;           el corazón de las máquinas susurra;
nemo portum iam memorat            nadie recuerda ya el puerto,
sed vox aliqua nos vocat.          pero alguna voz nos llama.

REFRENUM                           ESTRIBILLO
Veni, lumen! Veni, lumen!          ¡Ven, luz! ¡Ven, luz!
Aether sumus, aether canit.        Somos éter, el éter canta.
"""
from estudio import Obra, Seccion
DATOS = dict(clave='eter', titulo='Veni, lumen', compas='4/4 con semicorcheas columpiadas', modo='mi bemol lidio, estribillo por terceras (mi bemol, si, sol)', tono=-2, forma='niebla, estrofa a solas, estribillo con todo, vibráfono, estrofa con contracanto, estribillo, a oscuras, estribillo doble, niebla', animo='viaje por el éter', solistas='voz de mujer con letra, piano eléctrico con eco, vibráfono con arco, bajo de tubo, pistón y escapes de vapor')
def cancion():
    C = Obra('eter', DATOS['titulo'], 16, 368, (0, 4, 6, 8, 12), sala=2.6, semilla=115, deriva=.005, rubato=1.6, aparta=3, bombeo=4.5, gracia=[0, .16]*8, balance={'seg': -7, 'arm': -8, 'bajo': -9, 'perc': -9, 'fx': -14}, eq=[(52, -3, .8), (320, -2, 1), ('a', 3200, 3)], eco={'fm': (3, .42, 3), 'vibra': (6, .35, 2), 'tubo': (3, .4, 3), 'chimes': (6, .4, 2)}, micro={'escape_l': .008, 'caja_rs': .009, 'charles': .002}, lejos={'violines': .7, 'violas': .7}, peso={'escape_l': .75, 'escape': .4, 'engrane_a': .4, 'engrane_b': .4}); C.escala = {3, 5, 7, 9, 10, 0, 2}
    V = Seccion(C, [('in-ter *stel-las na-vi-*ga-mus', 'r:2 g4:2 a4:2 bb4:4 g4:6 | r:2 a4:2 bb4:2 c5:4 a4:6 |'), ('ma-chi-*na-rum *cor su-*sur-rat', 'r:2 g4:2 a4:2 bb4:4 g4:6 | f4:4 g4:2 a4:6 f4:4 |'), ('*ne-mo *por-tum iam *me-mo-rat', 'r:2 d5:4 bb4:2 c5:4 a4:4 | r:2 bb4:2 c5:4 bb4:2 a4:6 |'), ('sed *vox *a-li-qua nos *vo-cat', 'r:2 g4:2 eb5:6 d5:2 c5:2 bb4:2 | c5:2 d5:8 bb4:6 |')], 'Ebmaj7 | F/Eb | Cm7 | Dm7 | Ebmaj7 | F/Eb | Cm7 | Bb/D')
    gE = 'bb4:3 eb5:3 g5:6 eb5:4 | b4:3 d#5:3 f#5:6 d#5:4 | d5:3 g5:3 b5:6 a5:4 | bb5:3 g5:3 f5:6 '.split('|')
    E = Seccion(C, [(l, gE[i % 4]+(['d5:4', 'eb5:4'][i//4] if i % 4 == 3 else '')+' |') for i, l in enumerate(['*ve-ni *lu-men', '*ve-ni *lu-men', '*ae-ther *su-mus', '*ae-ther *ca-nit']*2)], 'Eb | B | G | Eb/Bb:6 Bb:10 | Eb | B | G | Eb/Bb:6 Bb:6 Eb:4')
    def pulso(c, n, f, lleno=1):
        C.ritmo('piston', 'X.....x...x.....|X.....x..x....o.', c, n, f); C.ritmo('escape_l', '....X.......X...', c, n, f*.95); C.ritmo('charles', 'x.ogx.o.x.ogx.og', c, n, f*.6)
        if lleno: C.ritmo('caja_rs', '....x..g.g..x...|....x..g.g..x.gg', c, n, f*.6); C.ritmo('engrane_a', 'x..x..x..x..x..x|..x..x..x..x..x.|.x..x..x..x..x..', c, n, f*.55); C.ritmo('engrane_b', '..o...o...o...o.', c, n, f*.5)
        C.ritmo('escape', '........g.x.xoxx', c+n-1, 1, f*.8); C.ritmo('caja_rs', '........g.xoxgxX', c+n-1, 1, f*.6)
    def hondo(a, c, f, viva=1): C.bajo('seno', 'R:5 r R:3 8 R:2 5:4|R:5 r R:3 r 8:2 5:2 p:2' if viva else 'R:10 5:6', a, c, f, lo=31)
    def teclas(a, c, f, v=0, papel='arm'): C.arpegio('fm', ['0 . . 2 . . 1 . . 3 . . 2 . 1 .', '0 . 2 . 3 . 1 2 . 3 . 1 2 . 3 .'][v], a, c, f, n=4, lo=55, hi=79, centro=67, largo=2, papel=papel)
    def niebla(a, c, f, n=8): C.colchon(['violas', 'violas', 'violines', 'violines'], a, c, f, n=4, lo=50, hi=74, centro=62, hasta=n); C.colchon(['vibra_a']*2, a, c, f*.8, n=2, lo=67, hi=84, centro=76, hasta=n)
    c = 0; a = C.sitio(c, 'Ebmaj7 | F/Eb | Ebmaj7 | F/Eb', 'niebla', -8); niebla(a, c, .5, 4); teclas(a, c, .6, 0, 'mel'); C.linea('r:16 | r:8 a5:8 | r:16 | r:4 g5:4 a5:8', c, 'copas', .5, 'seg', oct=1); C.linea('eb2:32 | eb2:32', c, 'seno', .4, 'bajo', oct=0); C.ritmo('piston', 'x...............', c+2, 2, .5); C.ritmo('engrane_a', 'x..x..x..x..x..x|..x..x..x..x..x.', c+2, 2, .4); C.ritmo('vapor', '................|........x.......', c+2, 2, .5, 'fx', d=8)
    c = 4; a = C.sitio(c, V.ac, 'estrofa a solas', -5); C.entona(V, c, 2, 1.15, 0, .75, d=.35, temblor=.9, ancho=.15); C.canta(V, c, 'vibra_a', 0, .35, 'mel'); C.entona(V, c, 2, 1.17, 0, .3, 'seg', d=.8, ancho=1, retraso=.03); teclas(a, c, .5); niebla(a, c, .4); hondo(a, c, .55, 0); C.ritmo('piston', 'x.........o.....', c, 8, .55); C.ritmo('escape', '....x.......x...', c, 8, .5); C.ritmo('charles', '..o...o...o...og', c+4, 4, .45); C.ritmo('vapor', '........X.......', c+7, 1, .6, 'fx', d=8); C.ritmo('caja_rs', '........g.oogoxX', c+7, 1, .5)
    def estribillo(c, f, dB, extra=0):
        a = C.sitio(c, E.ac, 'estribillo', dB); C.entona(E, c, 7, 1.18, 0, .9, d=.5); C.entona(E, c, 5, 1, -1, .6, 'mel', d=.6); C.entona(E, c, 5, 1.18, 0, .5, 'seg', d=.7, tercera=lambda m: {70: 67, 75: 70, 79: 75, 77: 74, 71: 66, 78: 75, 74: 71, 83: 79, 81: 78, 82: 79}.get(m, m-4)); pulso(c, 8, f); hondo(a, c, .8); teclas(a, c, .55, 1); niebla(a, c, .5); C.canta(E, c, 'vibra', 0, .5, 'seg')
        if extra: C.linea('r:8 bb5:2 g5:2 eb6:4 | r:8 b5:2 f#5:2 d#6:4 | r:8 d6:2 b5:2 g6:4 | r:6 f6:4 d6:2 bb5:4 | r:8 bb5:2 g5:2 eb6:4 | r:8 b5:2 f#5:2 d#6:4 | r:8 d6:2 b5:2 g6:4 | r:6 f6:4 d6:2 eb6:4', c, 'violines', .65, 'seg'); C.canta(E, c, 'trompa', -1, .55, 'seg', art='l')
        C.ritmo('platos', 'x...............', c, 1, .5); C.linea('g5+bb5:16 | r:16 | r:16 | r:16 | g5+bb5:16 | r:16 | r:16 | r:16', c, 'chimes', .5, 'fx'); return a
    estribillo(12, .8, -1)
    c = 20; a = C.sitio(c, 'Ebmaj7 | F/Eb | Cm7 | Dm7', 'vibráfono', -4); C.linea('r:2 d5:2 g5:3 a5:3 bb5:6 | r:2 a5:2 c6:3 a5:3 g5:2 f5:4 | r:2 g5:2 bb5:3 d6:3 c6:2 bb5:4 | a5:3 f5:3 c5:2 d5:2 e5:2 f5:4', c, 'vibra', .85, 'mel'); teclas(a, c, .5, 1); hondo(a, c, .7); pulso(c, 4, .65, 0); C.ritmo('engrane_a', 'x..x..x..x..x..x|..x..x..x..x..x.', c, 4, .5); niebla(a, c, .35, 4)
    c = 24; a = C.sitio(c, V.ac, 'estrofa con contracanto', -3); C.entona(V, c, 3, 1.15, 0, .8, d=.35, temblor=.9, ancho=.25); C.entona(V, c, 4, 1, -1, .5, 'seg', d=.6); teclas(a, c, .5, 0); hondo(a, c, .7); pulso(c, 8, .65, 0); niebla(a, c, .4); C.linea('r:12 d6:2 bb5:2 | c6:6 r:10 | r:12 eb6:2 d6:2 | a5:6 r:10 | r:12 g5:2 a5:2 | c6:6 r:10 | r:16 | r:4 f5:2 bb5:2 d6:8', c, 'vibra_a', .7, 'seg'); C.ritmo('trinquete2', '..............x.', c+3, 1, .5); C.ritmo('trinquete2', '..............x.', c+7, 1, .5)
    estribillo(32, .82, -1, 1)
    # a oscuras: se para el motor; las voces preguntan de una en una
    aP = 'Cm7 | G | B | Ebmaj7 | Cm7 | G | B | Bbsus4'
    P = Seccion(C, [('*ve-ni *lu-men', 'eb5:6 d5:2 c5:4 g4:4 |'), ('*ve-ni *lu-men', 'd5:6 c5:2 b4:4 g4:4 |'), ('*vox *vo-cat', 'd#5:8 f#5:4 b4:4 |'), ('*nos *su-mus', 'g5:8 f5:4 d5:4 |'), ('*ve-ni *lu-men', 'eb5:6 g5:2 c6:4 g5:4 |'), ('*ve-ni *lu-men', 'b5:6 a5:2 g5:4 d5:4 |'), ('*vox *vo-cat', 'f#5:8 d#5:4 f#5:4 |'), ('*ve-ni', 'f5:8 bb5:8 |')], aP)
    c = 40; a = C.sitio(c, aP, 'a oscuras', -7, perc=-4); C.entona(P, c, 1, 1.17, 0, .7, d=.6); C.entona(P, c, 7, 1.18, 0, .55, 'mel', desde=4, d=.8); C.entona(P, c, 6, .96, -1, .5, 'seg', desde=2, d=.8); niebla(a, c, .5); hondo(a, c, .4, 0); C.arpegio('tubo', '0 . . . . . 2 . . . 1 . . . . .', a, c, .5, n=3, lo=62, hi=81, centro=71, largo=3); C.ritmo('piston', 'x.......', c+4, 4, .5, crece=.5); C.ritmo('charles', 'g.g.o.g.o.x.x.X.', c+7, 1, .6); C.ritmo('caja_rs', 'g...o...o.o.xoxX', c+7, 1, .6); C.ritmo('plato_sube', 'x...............', c+7, 1, .5, d=15); C.crece(c+4, c+8, .85, 1.15); C.tiempo(c, c+7, .94)
    estribillo(48, .9, 0, 1); estribillo(56, .95, 0, 1); C.linea('r:16 | r:2 f#5:2 b5:2 d#6:2 f#6:8 | r:16 | r:2 f5:2 bb5:2 d6:2 f6:8 | r:16 | r:2 f#5:2 b5:2 d#6:2 f#6:8 | r:16 | r:16', 56, 'fm', .7, 'seg')
    c = 64; a = C.sitio(c, 'Ebmaj7 | F/Eb | Ebmaj7 | Ebmaj7', 'niebla', -7, perc=-3); L = Seccion(C, [('*ve-ni *lu-men', 'bb4:4 a4:4 g4:4 f4:4 |')], 'Ebmaj7'); C.entona(L, c, 1, 1.15, 0, .6, d=.6); C.entona(L, c+2, 6, 1.17, 0, .4, d=.85); teclas(a, c, .5, 0, 'seg'); niebla(a, c, .45, 4); hondo(a, c, .4, 0); C.ritmo('piston', 'x...............', c, 3, .5); C.ritmo('engrane_a', 'x..x..x..x..x..x|..x..x..x..x..x.', c, 2, .4); C.linea('r:16 | r:4 c6:4 a5:8 | r:16 | g5:16', c, 'vibra_a', .6, 'mel'); C.ritmo('vapor', '........x.......', c+3, 1, .5, 'fx', d=8); C.tiempo(c, c+4, .95, .85)
    return C, [V, E, P]
