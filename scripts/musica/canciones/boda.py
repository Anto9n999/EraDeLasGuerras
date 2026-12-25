"""SIC, VOLO (Sí, quiero) — la cantan los invitados bajo la lluvia, y en el puente la abuela sola.

STROPHA I                                  ESTROFA 1
Sponsa per pluviam venit ridendo,          La novia viene riendo entre la lluvia,
alam dat draco pro tecto sub nimbo;        el dragón presta el ala de techo en la tormenta;
ranae choreas iam ducunt canendo,          las ranas ya guían el corro cantando,
avia saltat levato iam limbo.              la abuela baila, remangada la falda.

REFRENUM                                   ESTRIBILLO
Sic, volo! Sic, volo!                      ¡Sí, quiero! ¡Sí, quiero!
Tintinant calices, donec est lux;          Tintinean las copas mientras haya luz;
sic, volo! Sic, volo!                      ¡sí, quiero! ¡Sí, quiero!
saltat in campo iam civis et dux.          bailan en el campo el vecino y el duque.

STROPHA II                                 ESTROFA 2
Faber cum decem puellis saltavit,          El herrero ha bailado con diez muchachas,
pedem superbi ministri calcavit;           le ha pisado el pie al ministro orgulloso;
draco placentam portavit in cauda:         el dragón trajo la tarta en la cola:
omnes mirantur: stat salva, stat lauta!    todos se asombran: ¡entera y espléndida!

PONS (la abuela)                           PUENTE
Quando fit parvus hic anulus vobis,        Cuando se os quede pequeño este anillo,
quando fit domus iam magna nec plena,      cuando la casa sea grande y no llena,
sella vicino sit semper parata,            haya una silla lista para el vecino,
luceat nocte lucerna serena.               luzca de noche serena la lámpara.
"""
from orquesta import Cancion, Seccion
DATOS = dict(clave='boda', titulo='Sic, volo', compas='3/4', modo='sol mayor, puente en mi menor', tono=-5, forma='campanas, estrofa, estribillo, estrofa, estribillo, puente lento, carrera, estribillo doble, cierre', animo='vals de boda, risa y lluvia', solistas='violines, oboe, clarinete, arpa y campanillas')
def cancion():
    C = Cancion('boda', DATOS['titulo'], 6, 344, (0,), sala=1.5, semilla=17, gracia=(0, 0, -.16, 0, .04, 0), balance={'seg': -5.5, 'arm': -9, 'bajo': -7, 'perc': -12}, eq=[(140, 1.5, 1), ('a', 5000, -3)]); C.escala = {7, 9, 11, 0, 2, 4, 6}
    def d(l): return ' '.join(x if x == '|' else (x if ':' in x else x+':2') for x in l.split())
    mel = [d('d5 b4 g4 | b4 c5 d5 | e5 d5 c5 | b4:4 g4:2 |'), d('a4 b4 c5 | e5 d5 c5 | b4 c5 b4 | a4:4 d4:2 |'), d('d5 b4 g4 | b4 c5 d5 | g5 f#5 e5 | d5:4 b4:2 |'), d('c5 e5 d5 | c5 b4 a4 | d5 c5 a4 | g4:4 g4:2 |')]
    aV = 'G | G | C | G | Am | Am | G | D | G | G | C | G | C | Am | D7 | G'
    V1 = Seccion(C, list(zip(['*spon-sa per *plu-vi-am *ve-nit ri-*den-do', '*a-lam dat *dra-co pro *tec-to sub *nim-bo', '*ra-nae cho-*re-as iam *du-cunt ca-*nen-do', '*a-vi-a *sal-tat le-*va-to iam *lim-bo'], mel)), aV)
    V2 = Seccion(C, list(zip(['*fa-ber cum *de-cem pu-*el-lis sal-*ta-vit', '*pe-dem su-*per-bi mi-*nis-tri cal-*ca-vit', '*dra-co pla-*cen-tam por-*ta-vit in *cau-da', '*om-nes mi-*ran-tur stat *sal-va stat *lau-ta'], mel)), aV)
    aE = 'G | Bm | Am | C | C | G | Am | D | G | D | Em | C | G | Bm | D7 | G'
    E = Seccion(C, [('*sic *vo-lo', 'g5:6 | f#5:4 d5:2 |'), ('*sic *vo-lo', 'a5:6 | g5:4 e5:2 |'), ('*tin-ti-nant *ca-li-ces *do-nec est *lux', d('e5 g5 e5 | d5 g5 d5 | c5 e5 c5 | a4:4 r:2 |')),
        ('*sic *vo-lo', 'b5:6 | a5:4 f#5:2 |'), ('*sic *vo-lo', 'g5:6 | e5:4 c5:2 |'), ('*sal-tat in *cam-po iam *ci-vis et *dux', d('b4 d5 g5 | f#5 e5 d5 | c5 e5 f#5 | g5:4 r:2 |'))], aE)
    aP = 'Em | Em | Am | B7 | Em | Em | C | B | G | C | Am | Em | C | Em | D7 | D'
    P = Seccion(C, [('*quan-do fit *par-vus hic *a-nu-lus *vo-bis', d('b4 b4 c5 | b4 g4 e4 | a4 b4 c5 | b4:4 f#4:2 |')), ('*quan-do fit *do-mus iam *mag-na nec *ple-na', d('e5 d#5 e5 | g5 f#5 e5 | e5 d5 c5 | b4:4 b4:2 |')), ('*sel-la vi-*ci-no sit *sem-per pa-*ra-ta', d('b4 c5 d5 | e5 d5 c5 | e5 c5 a4 | b4:4 g4:2 |')), ('*lu-ce-at *noc-te lu-*cer-na se-*re-na', d('c5 d5 e5 | g5 f#5 e5 | d5 c5 a4 | d5:4 d5:2 |'))], aP)
    def pumpa(a, c, f=.5, ins='violas_p', **k): C.rasgueo(ins, '..x.x.', a, c, f, lo=55, hi=74, centro=64, abre=0, **k)
    # campanas de la ermita y las primeras gotas
    c = 0; a = C.sitio(c, 'G | D | Em | C | G | D | C | D', 'campanas'); C.linea('d6:4 b5:2 | a5:4 f#5:2 | g5:4 e5:2 | c6:4 g5:2 | d6:4 b5:2 | a5:4 f#5:2 | e5:2 g5:2 c6:2 | d6:6', c, 'glock', .6, 'mel'); C.arpegio('arpa', '0 1 2 3 4 5', a, c, .5, n=3, lo=43, hi=64, centro=55, largo=2.5, papel='mel'); C.ritmo('triangulo', '......|..o...|......|....o.', c, 8, .5); C.bajo('bajo_p', 'R:6', a, c, .5, lo=31, desde=4); pumpa(a, c, .4, desde=4)
    c = 8; a = C.sitio(c, V1.ac, 'estrofa 1'); C.canta(V1, c, 'clarinete', v=.72); C.bajo('bajo_p', 'R:6|5:6', a, c, .65, lo=31); pumpa(a, c); C.ritmo('cascabel', '..o.o.', c+8, 8, .4)
    C.linea('r:6 | r:6 | r:6 | r:2 d5 e5 g5 b5 | r:6 | r:6 | r:6 | r:2 f#5 e5 d5 a5 | r:6 | r:6 | r:6 | r:2 g5 b5 d6:2 | r:6 | r:6 | r:6 | r:2 b5 g5 d5:2', c, 'flauta', .5)   # gotas de lluvia
    c = 24; a = C.sitio(c, E.ac, 'estribillo'); C.canta(E, c, 'violines', v=.9); C.canta(E, c, 'oboe', v=.55, papel='mel'); C.canta(E, c, 'trompa', -1, .5, papel='seg'); C.canta(E, c, 'glock', 1, .4, papel='seg'); C.rasgueo('arpa', 'x.x.x.', a, c, .45, n=4, lo=52, hi=79, centro=66, abre=.018, largo=1.5); C.bajo('bajo_p', 'R:6|5:6', a, c, .7, lo=31); C.bajo('fagot', 'R:2 r:4', a, c, .6, lo=38, art='s'); pumpa(a, c); C.ritmo('triangulo_m', '..x.x.', c, 16, .5); C.ritmo('bombo', 'x.....', c, 16, .35)
    c = 40; a = C.sitio(c, V2.ac, 'estrofa 2'); C.canta(V2, c, 'oboe', v=1); C.canta(V2, c, 'clarinete', v=.5, papel='mel'); C.canta(V2, c, 'fagot', -1, .5, papel='seg'); C.bajo('fagot', 'R:2 r:4|5:2 r:4', a, c, .75, lo=38, art='s'); C.bajo('bajo_p', 'R:6|5:6', a, c, .6, lo=31); pumpa(a, c); C.rasgueo('clarinete_c', '..x.x.', a, c, .4, lo=55, hi=74, abre=0); C.ritmo('triangulo_m', '..o.o.', c, 16, .5)
    C.linea('g5:6 | d5:4 b4:2 | c5 e5 g5 e5 c5 e5 | d5:4 r:2 | a5:6 | e5:4 c5:2 | d5 g5 b5 g5 d5 g5 | f#5:4 r:2 | b5:6 | g5:4 d5:2 | e5 g5 c6 g5 e5 g5 | b5:4 g5:2 | e5 g5 c6:4 | a5:4 e5:2 | f#5 a5 c6 a5 f#5 d5 | b5:4 r:2', c, 'violin', .4)   # el violin se rie del ministro
    c = 56; a = C.sitio(c, E.ac, 'estribillo'); C.canta(E, c, 'violines', v=.92); C.canta(E, c, 'flauta', 0, .65, papel='mel'); C.canta(E, c, 'clarinete', -1, .55, papel='seg'); C.canta(E, c, 'coro', -1, .55, papel='seg'); C.colchon(['chelos', 'violas', 'violines'], a, c, .4, lo=48, hi=72, centro=60); C.bajo('bajo_p', 'R:6|5:6', a, c, .7, lo=31); C.bajo('fagot', 'R:2 r:4', a, c, .6, lo=38, art='s'); pumpa(a, c); C.rasgueo('trompa_c', '..x.x.', a, c, .4, lo=52, hi=69, centro=60, abre=0); C.ritmo('cascabel', '..x.x.', c, 16, .5); C.ritmo('bombo', 'x.....', c, 16, .4)
    c = 72; a = C.sitio(c, P.ac, 'puente'); C.canta(P, c, 'chelos', -1, .65, art='l'); C.arpegio('arpa', '0 1 2 3 2 1', a, c, .45, lo=52, hi=76, centro=64, largo=2.5); C.colchon(['violas', 'violines'], a, c, .35, n=2, lo=57, hi=74, centro=66); C.bajo('bajo', 'R:6', a, c, .45, lo=31); C.linea('r:6 | r:6 | r:6 | r:6 | r:6 | r:6 | r:6 | r:6 | g5:6 | g5:6 | a5:4 e5:2 | g5:4 e5:2 | e5:6 | g5:4 b5:2 | a5:4 f#5:2 | f#5:4 a5:2', c, 'oboe', .45); C.tiempo(72, 86, .74); C.tiempo(86, 88, .74, .55)
    # carrera: el violin arranca despacio y tira de todos
    c = 88; a = C.sitio(c, 'G | G | C | G | Am | G | C | D', 'carrera'); C.linea('d5 e5 d5 b4 g4 b4 | d5 e5 d5 b4 g4 b4 | c5 e5 g5 e5 c5 e5 | d5 g5 b5 g5 d5 b4 | c5 e5 a5 e5 c5 a4 | b4 d5 g5 b5 g5 d5 | e5 g5 c6 g5 e5 c5 | d5 e5 f#5 g5 a5 f#5', c, 'violin', .85, 'mel'); C.bajo('bajo_p', 'R:6|5:6', a, c, .7, lo=31); pumpa(a, c); C.ritmo('palmas', '..x.x.', c, 8, .6); C.ritmo('bombo_seco', 'X.....', c, 8, .6); C.ritmo('caja_t', '..x.x.|oooooo', c+4, 4, .6, crece=.4); C.tiempo(88, 96, .7, 1.04)
    for k, c in enumerate((96, 112)):
        a = C.sitio(c, E.ac, 'estribillo final'); C.canta(E, c, 'violines', v=.98); C.canta(E, c, 'oboe', v=.65, papel='mel'); C.canta(E, c, 'trompeta', 0, .6, papel='mel'); C.canta(E, c, 'chelos', -1, .6, papel='seg'); C.canta(E, c, 'coro', -1, .65, papel='seg'); C.canta(E, c, 'trompa', -1, .6, papel='seg'); C.rasgueo('arpa', 'x.x.x.', a, c, .45, n=4, lo=52, hi=79, centro=66, abre=.018, largo=1.5); C.bajo('tuba' if k else 'fagot', 'R:2 r:4|5:2 r:4', a, c, .7, lo=38 if not k else 31, art='s'); C.bajo('bajo_p', 'R:6|5:6', a, c, .7, lo=31); pumpa(a, c); C.rasgueo('trompa_c', '..x.x.', a, c, .45, lo=52, hi=69, centro=60, abre=0); C.ritmo('cascabel', '..x.x.', c, 16, .6); C.ritmo('caja_t', '..x.xo', c, 16, .5); C.ritmo('bombo', 'x.....', c, 16, .5); C.ritmo('platos', 'x.....|'+'......|'*7, c, 16, .4); C.tiempo(c, c+16, 1.04+.04*k)
        if k: C.arpegio('flautin', '0 1 2 3 2 1', a, c, .5, lo=79, hi=98, centro=87, papel='seg', largo=1); C.arpegio('glock', '. . 2 . 1 .', a, c, .5, lo=79, hi=98, centro=88)
    c = 128; a = C.sitio(c, 'G | D | G | D | G | G', 'cierre'); C.linea('g5 b5 d6 b5 g5 b5 | a5 d6 a5 f#5 d5 f#5 | g5 b5 d6 b5 g5 b5 | a5 d6 a5 f#5 d5 f#5 | g5:2 r:2 d5:2 | g5:2 r:4', c, 'violin', .95, 'mel'); C.linea('g4+b4:4 r:2 | f#4+a4:4 r:2 | g4+b4:4 r:2 | f#4+a4:4 r:2 | g4+b4:2 r:2 f#4+a4:2 | g4+b4+d5:2 r:4', c, 'trompa', .6, 'arm'); C.bajo('bajo_p', 'R:6|R:6|R:6|R:6|R:4 5:2|R:6', a, c, .8, lo=31); C.bajo('fagot', 'R:2 r:4|R:2 r:4|R:2 r:4|R:2 r:4|R:2 r:2 5:2|R:2 r:4', a, c, .7, lo=38, art='s'); C.ritmo('caja_t', 'o.x.xo|o.x.xo|o.x.xo|XxxXxx|X...x.|X.....', c, 6, .7); C.ritmo('cascabel', '..x.x.|..x.x.|..x.x.|..x.x.|X...X.|X.....', c, 6, .7); C.ritmo('platos', '......|......|......|......|......|X.....', c, 6, .6); C.linea('g5:2 r:4 | r:6 | g5:2 r:4 | r:6 | b5:2 r:2 a5:2 | g5+d6:6', c, 'glock', .6, 'seg'); C.tiempo(132, 134, .95, .8)
    return C, [V1, E, V2, P]
