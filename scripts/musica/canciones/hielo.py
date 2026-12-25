"""NIX CADIT (Cae la nieve) — los niños del norte cantan una ronda: cada voz entra dos compases después con la misma melodía, como copos que caen uno tras otro. Debajo, una caja de música y un corazón que sigue caliente.

ROTA (canon a tres voces)          RONDA
Nix cadit, nix tacet,              Cae la nieve, calla la nieve,
alba sub luna iacet;               blanca bajo la luna descansa;
flumen vitrum fit,                 el río se vuelve vidrio,
ventus dormit.                     el viento duerme.

REFRENUM                           ESTRIBILLO
Sed sub glacie cor calet,          Pero bajo el hielo el corazón está caliente,
sed sub nive semen vivit:          bajo la nieve la semilla vive:
ver veniet, ver veniet             vendrá la primavera, vendrá la primavera
et canemus iterum.                 y cantaremos otra vez.
"""
from estudio import Obra, Seccion
DATOS = dict(clave='hielo', titulo='Nix cadit', compas='6/8 lento', modo='fa sostenido menor, sube a sol sostenido menor y acaba en mayor', tono=-3, cambia=(48, -1), forma='caja de música, niña sola, ronda a tres voces, estribillo, salterio, ronda de instrumentos, estribillo doble un tono más arriba, ronda que se apaga', animo='nevada tranquila', solistas='coro de niños en canon, campanillas de mano, salterio de arco, arpa, caja de música')
def cancion():
    C = Obra('hielo', DATOS['titulo'], 6, 180, (0, 3), sala=2.8, semilla=137, deriva=.009, rubato=1.6, balance={'seg': -6, 'arm': -8, 'bajo': -9, 'perc': -13, 'fx': -14}, eq=[(120, 2, .8), (350, -1, 1)], peso={'engrane_a': .5, 'engrane_b': .5, 'cascabel': .3}, eco={'glock': (3, .3, 2)}, lejos={'glock': .5}); C.escala = {6, 8, 9, 11, 1, 2, 4}
    P2 = 'F#m:3 D:3 | A:3 E:3'; aR = ' | '.join([P2]*4)
    R = Seccion(C, [('*nix *ca-dit *nix *ta-cet', 'c#5:3 a4:2 f#4 | c#5:3 b4:2 g#4 |'), ('*al-ba sub *lu-na *ia-cet', 'f#5 e5 f#5 a5:2 f#5 | e5:3 g#5:3 |'), ('*flu-men *vi-trum *fit', 'f#4:2 g#4 a4:2 b4 | a4:3 ~g#4:3 |'), ('*ven-tus *dor-mit', 'a4:3 f#4:3 | e4:3 e4:3 |')], aR)
    E = Seccion(C, [('sed sub *gla-ci-e *cor *ca-let', 'b4 c#5 f#5:2 e5 d5 | c#5:2 f#5:3 c#5 |'), ('sed sub *ni-ve *se-men *vi-vit', 'd5 e5 a5:2 f#5:2 | e5:2 c#5 e5:2 a4 |'), ('*ver *ve-ni-et *ver *ve-ni-et', 'f#5:3 d5 e5 f#5 | a5:3 f#5 g#5 a5 |'), ('et ca-*ne-mus *i-te-rum', 'e5 g#5 b5:3 g#5 | a5:2 g#5 f#5:3 |')], 'Bm | F#m | D | A | Bm | D | E | F#m')
    caja = 'f#5 c#6 a5 f#5 d6 a5 | e5 c#6 a5 e5 b5 g#5 | f#5 a5 c#6 d6 a5 f#5 | c#6 a5 e5 g#5 b5 e6'   # la caja de musica
    def musica(c, n, f, papel='seg', m=0): C.linea(caja, c, 'glock', f, papel, oct=1, rep=n//4, mueve=m); C.ritmo('engrane_a', 'x.....|x..o..', c, n, .4); C.ritmo('engrane_b', '..o..o', c, n, .35)
    def nieve(a, c, f, dib='0 1 2 3 2 1|0 2 3 4 3 2'): C.arpegio('arpa_f', dib, a, c, f, n=4, lo=47, hi=78, centro=62, largo=3)
    c = 0; a = C.sitio(c, P2+' | '+P2, 'caja de música', -7); musica(c, 4, .7, 'mel'); C.linea('f#5:6 | c#6:6 | a5:6 | r:6', c, 'copas', .4, 'seg', oct=0); C.ritmo('trinquete2', 'x.....', c, 1, .5, 'fx'); C.linea('f#3:6 | r:6 | f#3:6 | e3:6', c, 'arpa_f', .5, 'bajo')
    c = 4; a = C.sitio(c, aR, 'una niña sola', -4, arm=4, seg=3); C.entona(R, c, 2, 1.24, 0, .75, d=.45, temblor=.6, ancho=.15); C.canta(R, c, 'dulce_t', 0, .4, 'mel', art='l'); nieve(a, c, .5); musica(c, 8, .35); C.colchon(['vibra_a']*2, a, c, .3, n=2, lo=66, hi=81, centro=73, desde=4)
    # la ronda: cada voz entra dos compases despues
    c = 12; a = C.sitio(c, ' | '.join([P2]*6), 'ronda a tres voces', -3); nieve(a, c, .5)
    for k, (v, ta, lado) in enumerate(((5, 1.24, -.35), (5, 1.26, .35), (5, 1.2, 0))):
        for ini in (0, 8):
            h = min(8, 12-2*k-ini)
            if h > 0: C.entona(R, c+2*k+ini, v, ta, 0, .8-.04*k, 'mel', hasta=h, d=.5+.07*k, temblor=.6, lado=lado, ancho=.5)
    C.canta(R, c+4, 'chimes', 0, .4, 'seg'); C.bajo('chelos', 'R:6', a, c, .4, lo=40, desde=4); C.ritmo('cascabel', 'x..o..', c+4, 8, .5); C.ritmo('pandero_g', 'x.....', c+6, 6, .6); C.colchon(['violas', 'violines'], a, c, .3, n=2, lo=57, hi=73, centro=65, desde=6); musica(c, 12, .3)
    def corazon(c, f, dB, m=0, lleno=0):
        a = C.sitio(c, C.sube(E.ac, m), 'estribillo', dB); C.entona(E, c, 8, 1.22, 0, .9, d=.5, temblor=.8, mueve=m); C.entona(E, c, 6, 1, -1, .6, 'seg', d=.6, mueve=m); C.canta(E, c, 'dulce_s', 0, .45, 'seg', mueve=m); nieve(a, c, .6); C.colchon(['violas', 'violas', 'violines'], a, c, .5, lo=53, hi=76, centro=64); C.bajo('bajo', 'R:3 5:3|R:3 5:2 p', a, c, .6, lo=33); C.bajo('bajo_p', 'R:2 R:1 5:2 8:1', a, c, .55, lo=33)
        C.ritmo('piston', 'x.x...|x....x', c, 8, f); C.ritmo('pandero_a', '...x..|...x.g', c, 8, f*.8); C.ritmo('cascabel', 'x.ox.o', c, 8, .55); C.ritmo('sacudidor', 'xgoxgo', c, 8, .5); C.ritmo('platos', 'x.....', c, 1, .35); C.ritmo('pandero_a', '..xxxX', c+7, 1, f*.8)
        if lleno: C.canta(E, c, 'violines', 0, .65, 'seg', mueve=m); C.entona(E, c, 6, 1.22, 0, .6, 'seg', d=.7, tercera=lambda q: {71: 66, 73: 69, 78: 74, 76: 73, 74: 71, 81: 78, 80: 76, 83: 80, 69: 64}.get(q, q-4), mueve=m); C.linea('r:6 | r:3 c#6 a5 f#5 | r:6 | r:3 c#6 e6 c#6 | r:6 | r:3 d6 f#6 d6 | r:6 | r:3 f#6 c#6 a5', c, 'glock', .5, 'seg', oct=1, mueve=m)
        return a
    corazon(24, .65, -1)
    aS = 'Bm | A | G | D | Bm | A | G | C#m:3 F#m:3'
    c = 32; a = C.sitio(c, aS, 'salterio', -3); C.linea('b4:3 d5:2 f#5 | e5:4 c#5 a4 | b4:3 d5:2 g5 | f#5:5 r | f#5:3 b5:2 a5 | e5:3 c#5 e5 a5 | g5:2 a5 b5:2 d6 | c#6:3 a5:3', c, 'salterio', .85, 'mel', art='l'); nieve(a, c, .6); C.bajo('chelos', 'R:6', a, c, .5, lo=38); C.colchon(['violas', 'violas', 'violines'], a, c, .35, lo=53, hi=74, centro=63); C.linea('r:3 f#4 a4 b4 | r:6 | r:3 g4 b4 d5 | a4:6 | r:3 d5 f#5 b5 | r:6 | r:3 b4 d5 g5 | e5:3 c#5:3', c, 'dulce_t', .55, 'seg', art='l'); C.ritmo('pandero_g', 'x.....', c, 8, .5); C.ritmo('cascabel', 'x..o..', c, 8, .5)
    c = 40; a = C.sitio(c, aR, 'ronda de instrumentos', -4); C.canta(R, c, 'chimes', 0, .8, 'mel'); C.canta(R, c+2, 'violin_p', 0, .7, 'mel', hasta=6); C.canta(R, c+4, 'clarinete', 0, .6, 'mel', hasta=4); C.canta(R, c+6, 'dulce_s', 1, .5, 'mel', hasta=2); C.bajo('bajo_p', 'R:3 R:3', a, c, .5, lo=33); C.ritmo('cascabel', 'x.ox.o', c, 8, .5); C.ritmo('piston', 'x.....', c+4, 4, .4, crece=.4); nieve(a, c, .45); musica(c, 8, .4); C.ritmo('pandero_a', '......|......|......|......|......|......|......|x.xxxX', c, 8, .5); C.ritmo('plato_sube', 'x.....', c+6, 1, .4, d=11)
    ac = C.escala; C.escala = {(q+2) % 12 for q in ac}
    corazon(48, .72, -.5, 2, 1); corazon(56, .78, 0, 2, 1)
    c = 64; ap = C.sube(P2, 2); a = C.sitio(c, ap+ap+C.acordes('Ab | Ab'), 'la ronda se apaga', -8); C.entona(R, c, 2, 1.24, 0, .65, ancho=.15, d=.55, temblor=.6, mueve=2, hasta=4); C.linea(caja, c, 'glock', .5, 'seg', oct=1, mueve=2); C.linea('ab6:3 eb6:3 | ab6:6', c+4, 'glock', .5, 'mel'); C.linea('ab5+c6:6 | r:6', c+4, 'chimes', .6, 'mel'); nieve(a, c, .4); C.linea('r:6 | r:6 | r:6 | r:6 | ab3+eb4+ab4+c5:6 | r:6', c, 'arpa_f', .5, 'arm'); C.bajo('chelos', 'R:6', a, c, .35, lo=38, hasta=5); C.ritmo('engrane_a', 'x..o..|x.....', c, 5, .4); C.ritmo('trinquete2', '...x..', c+4, 1, .4, 'fx'); C.tiempo(c, c+4, .97, .72); C.tiempo(c+4, c+6, .7)
    return C, [R, E]
