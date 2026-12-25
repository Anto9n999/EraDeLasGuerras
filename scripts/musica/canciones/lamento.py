"""CINIS ET ROSA (Ceniza y rosa) — despedida junto a la hoguera funeraria. La letra baja hasta la ceniza y vuelve a subir: por eso empieza en menor y acaba en mayor.

ANTIPHONA                          ANTÍFONA
Lux, cur cadis?                    Luz, ¿por qué caes?

STROPHA                            ESTROFA
Hic iacet qui nos amabat,          Aquí yace quien nos amaba,
cinis est quod flamma fuit;        es ceniza lo que fue llama;
manus meae adhuc quaerunt          mis manos todavía buscan
manum quae non iam respondet.      la mano que ya no responde.

REFRENUM                           ESTRIBILLO
Dormi, dormi, cor meum;            Duerme, duerme, corazón mío;
nox te tegit alis suis.            la noche te cubre con sus alas.
Sub cinere rosa manet:             Bajo la ceniza queda una rosa:
lux redibit cum avibus.            la luz volverá con los pájaros.
"""
from estudio import Obra, Seccion
DATOS = dict(clave='lamento', titulo='Cinis et rosa', compas='3/2 lento', modo='do sostenido menor, acaba en mi mayor', tono=4, forma='antífona, estrofa de hombres, estribillo de voz alta con arpa, estrofa de violín sobre las voces, estribillo de todos, amanecer', animo='despedida', solistas='coro con letra, violín solo, arpa, campana')
def cancion():
    C = Obra('lamento', DATOS['titulo'], 6, 98, (0, 3), sala=3.4, semilla=82, deriva=.014, rubato=2.4, aparta=2, balance={'seg': -7, 'arm': -9, 'bajo': -9, 'perc': -15, 'fx': -18}, eq=[(300, -1.5, 1.2), ('a', 7000, 1)]); C.escala = {1, 3, 4, 6, 8, 9, 11}
    A = Seccion(C, [('*lux cur *ca-dis', 'r:1 g#3:2 a3 b3:2 | ~g#3 ~f#3 g#3:3 r |')], 'C#5 | C#5')
    V = Seccion(C, [('*hic *ia-cet qui nos a-*ma-bat', 'c#4 e4:2 d#4 c#4 b3 | c#4 g#3:4 g#3 |'), ('*ci-nis *est quod *flam-ma *fu-it', 'c#4:2 c#4 e4:2 c#4 | d#4:2 c#4 c4:2 g#3 |'), ('*ma-nus *me-ae ad-*huc *quae-runt', 'e4:2 f#4 g#4:2 f#4 | e4 f#4:2 a4:2 f#4 |'), ('*ma-num *quae non *iam re-*spon-det', 'g#4:2 f#4 d#4:2 c4 | e4 d#4 c#4:4 |'.replace('c#4:4', 'c#4:2.5 c#4:1.5'))], 'C#m | C#m/B | A | G#7 | C#m/E | F#m | G#7 | C#m')
    E = Seccion(C, [('*dor-mi *dor-mi *cor *me-um', 'b4:2 g#4 c#5:2 a4 | g#4:2 f#4:3 e4 |'), ('*nox te *te-git *a-lis *su-is', 'a4:2 g#4 a4:2 b4 | c#5:2 b4 g#4:3 |'.replace('g#4:3', 'g#4:1.5 g#4:1.5')), ('sub *ci-ne-re *ro-sa *ma-net', 'e4 a4:2 b4 c#5:2 | e5:2 d#5 c#5:2 b4 |'), ('*lux re-*di-bit cum *a-vi-bus', 'a4 g#4 f#4:2 g#4 a4 | b4:2 a4 g#4:3 |')], 'E:3 A:3 | E/G#:2 F#m:4 | F#m:3 B:3 | C#m:3 E/B:3 | A | E/G#:3 A:3 | F#m | B7:3 C#m:3')
    feliz = 'E:3 A:3 | E/G#:2 F#m:4 | F#m:3 B:3 | C#m:3 E/B:3 | A | E/G#:3 A:3 | F#m | B7:3 E:3'
    cuerda = ['chelos', 'violas', 'violas', 'violines']
    c = 0; a = C.sitio(c, 'C#5 | C#5 | C#5 | A:3 G#sus4:3', 'antífona', -7); C.linea('c#2+g#2:6 | c#2+g#2:6 | c#2+g#2:6 | a2:3 g#2:3', c, 'chelos', .5, 'bajo', oct=0); C.entona(A, c+1, 7, .97, 0, .7, d=.75); C.linea('c#6:6 | r:6 | r:6 | r:6', c, 'campana', .55, 'fx'); C.linea('r:3 g#5:1.5 a5:1.5 | r:6 | r:4 c#5 e5 | c#5:1.5 e5:1.5 d#5:3', c, 'violin', .5, 'mel', art='l'); C.ritmo('pandero_g', 'x.....', c, 4, .45); C.tiempo(c, c+3, .9)
    c = 4; a = C.sitio(c, V.ac, 'estrofa de hombres', -4); C.entona(V, c, 8, .97, 0, .75, d=.55); C.entona(V, c, 5, .93, -1, .5, 'seg', desde=4, d=.6); C.colchon(cuerda[:3], a, c, .35, lo=45, hi=66, centro=54, desde=2); C.bajo('bajo', 'R:6', a, c, .5, lo=33, desde=2); C.ritmo('pandero_g', 'x.....|......', c, 8, .5); C.arpegio('arpa', '. . 0 1 2 3', a, c, .4, n=4, lo=52, hi=76, centro=62, desde=4, largo=3); C.linea('r:6 | r:3 g#5:1 a5:1 g#5:1 | r:6 | r:4 d#5:1 f#5:1', c, 'dulce_t', .45, 'seg', art='l'); C.tiempo(c+7, c+8, 1, .88)
    c = 12; a = C.sitio(c, E.ac, 'estribillo de voz alta', -4); C.entona(E, c, 2, 1.18, 0, .7, d=.5, ancho=.3); C.canta(E, c, 'dulce_t', 0, .4, 'mel', art='l'); C.arpegio('arpa', '0 1 2 3 2 1', a, c, .5, n=4, lo=45, hi=74, centro=58, largo=3); C.bajo('chelos', 'R:6', a, c, .45, lo=40, desde=0); C.colchon(['violas', 'violines', 'violines'], a, c, .3, lo=55, hi=76, centro=64, desde=4); C.linea('g#5:6 | r:6 | b5:6 | r:6 | r:6 | r:6 | r:6 | c#6:6', c, 'chimes', .35, 'fx'); C.crece(c, c+6, .9, 1.12); C.tiempo(c+7, c+8, .95, .85)
    # el violin canta la estrofa con adornos; las voces solo respiran debajo
    c = 20; a = C.sitio(c, V.ac, 'estrofa del violín', -2); C.linea('g#5:1 c#6:2 d#6:0.5 c#6:0.5 b5 a5 | g#5:1 e5:3.5 r:0.5 e5 | a5:2 g#5:0.5 a5:0.5 c#6:2 a5 | g#5:1.5 f#5:0.5 e5 d#5:2 r | c#5 e5 g#5:1.5 f#5:0.5 g#5 b5 | c#6 a5:1 c#6:1 e6:2 d#6:0.5 c#6:0.5 | d#6:2 c#6:1 c6:1.5 d#6:0.5 f#5 | e5:1 f#5:0.5 d#5:0.5 c#5:4', c, 'violin', .85, 'mel', art='l', corto=1)
    C.entona(V, c, 8, .97, 0, .55, 'seg', d=.75, retraso=.02); C.colchon(cuerda, a, c, .4, n=4, lo=44, hi=70, centro=57); C.bajo('bajo', 'R:4 8:2|R:4 5:2|R:4 5:2|R:4 3:2|R:4 5:2|R:3 5:2 p|R:3 5:3|R:6', a, c, .55, lo=33); C.arpegio('arpa', '0 2 3 4 3 2', a, c, .45, n=4, lo=49, hi=74, centro=60, largo=3); C.ritmo('pandero_g', 'x....o|x.....', c, 8, .6); C.ritmo('plato_sube', '......|......|......|......|...x..|......|......|......', c, 8, .4, d=3); C.linea('c#6:6', c, 'campana', .5, 'fx'); C.linea('g#5:6', c+6, 'campana', .5, 'fx'); C.crece(c, c+6, .85, 1.12); C.tiempo(c+5, c+6, 1, .92); C.tiempo(c+7, c+8, .95, .8)
    c = 28; a = C.sitio(c, feliz, 'estribillo de todos', 0); C.entona(E, c, 8, 1.18, 0, .9, d=.55); C.entona(E, c, 8, 1, -1, .85, 'mel', d=.6); C.canta(E, c, 'violines', 0, .75, 'seg', art='l'); C.canta(E, c, 'trompa', -1, .5, 'seg', art='l', desde=4); C.colchon(cuerda, a, c, .5, n=4, lo=47, hi=74, centro=60); C.bajo('bajo', 'R:4 5:2|R:2 R:3 p|R:3 R:3|R:3 R:3|R:4 5:2|R:3 R:3|R:4 5:2|R:3 R:3', a, c, .65, lo=33); C.arpegio('arpa', '0 1 2 3 4 3|0 2 3 4 3 2', a, c, .55, n=4, lo=47, hi=74, centro=60, largo=3); C.ritmo('pandero_g', 'x..o..', c, 8, .7); C.ritmo('timbal', 'x.....', c+4, 1, .01, m=45); C.ritmo('plato_sube', '...X..|......|......|......', c+3, 2, .5, d=3); C.linea('r:5 b5 | b5:3 a5:3 | r:3 d#6:3 | e6:3 b5:3 | r:3 e6:3 | b5:3 e6:3 | r:3 c#6:3 | a5:3 b5:3', c, 'violin', .6, 'seg', art='l'); C.linea('b5:6 | r:6 | r:6 | e6:6 | r:6 | g#5:6 | r:6 | b5:6', c, 'campana', .45, 'fx'); C.crece(c, c+6, .92, 1.1); C.tiempo(c+5, c+6, 1, .9); C.tiempo(c+6, c+8, .95, .8)
    # amanece: vuelve la pregunta del principio, ya contestada
    c = 36; a = C.sitio(c, 'E:3 A:3 | E:3 A:3 | F#m:3 B7:3 | E | E', 'amanecer', -8); L = Seccion(C, [('*lux re-*di-bit', 'g#4:1 a4 b4:3 g#4 |')], 'E'); C.entona(L, c+1, 2, 1.18, 0, .6, d=.75, ancho=.3); C.linea('r:6 | r:6 | c#5:2 a4:1 f#4:2 a4:1 | g#4:6 | r:6', c, 'dulce_t', .55, 'mel', art='l'); C.arpegio('arpa', '0 1 2 3 4 5|0 1 2 3 4 5|0 1 2 3 2 1|0 1 2 3 4 5', a, c, .45, n=4, lo=52, hi=74, centro=60, largo=3, hasta=4); C.colchon(['violas', 'violines', 'violines'], a, c, .3, lo=52, hi=76, centro=64, hasta=4); C.bajo('chelos', 'R:6', a, c, .4, lo=40, hasta=4); C.linea('e6:3 c#6:3 | b5:3 c#6:3 | a5:3 b5:3 | e6:6 | r:6', c, 'chimes', .4, 'fx'); C.linea('e6+b5:6', c+3, 'campana', .5, 'fx'); C.tiempo(c, c+3, .95, .8); C.tiempo(c+3, c+5, .75)
    return C, [A, V, E]
