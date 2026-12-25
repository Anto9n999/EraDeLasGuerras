"""SAL, SAL, AD MARE (Sal, sal, a la mar) — la cantan en el muelle la aduanera, los cargadores y un loro, y el público contesta.

STROPHA I                          ESTROFA 1
Navis sine signo venit,            Vino un barco sin bandera,
mentha plena, mire fraglans;       lleno de menta, qué bien huele;
eius dux iguana fuit:              su capitán era una iguana:
omnem censum solvit saltans.       pagó todo el impuesto bailando.

STROPHA II                         ESTROFA 2
Custos portus, dura vultu,         La guardiana, muy seria,
chartas petit et sigillum;         pide papeles y sello;
at iguana patienter                y la iguana, con paciencia,
florem ponit in capillum.          le pone una flor en el pelo.

REFRENUM (uno canta, todos contestan)
Eia, nam sal me vocat in chorum!   ¡Ea, que la sal me saca a bailar!
    Sal, sal, ad mare!                 ¡Sal, sal, a la mar!
Eia, nam unda me trahit ad portum! ¡Ea, que la ola me arrastra al puerto!
    Sal, sal, ad mare!                 ¡Sal, sal, a la mar!

PONS                               PUENTE (se va la luz del muelle)
Si te procella tam longe ducit,    Si la tormenta te lleva lejos,
linque choreas in harena,          deja los bailes en la arena,
nam portus omnis condit lucernam,  que todo puerto guarda un farol
quae redeunti iam lucet plena.     que al que vuelve le alumbra entero.
"""
from orquesta import Cancion, Seccion
DATOS = dict(clave='puerto', titulo='Sal, sal, ad mare', compas='4/4 con clave 2-3', modo='la menor, estribillo en do mayor', tono=0, forma='piano y tumbao, estrofa, llamada y respuesta, metales, estrofa, llamada y respuesta, puente, tambores, estribillo doble, cierre', animo='baile de puerto, sabor caribeño', solistas='flauta, trompeta, piano, congas')
CLAVE = '..x.x...|x..x..x.'
def cancion():
    C = Cancion('puerto', DATOS['titulo'], 8, 356, (0, 3, 4, 6), sala=1.0, semilla=12, gracia=(0, .07, 0, .07), balance={'seg': -6.5, 'arm': -10, 'bajo': -7, 'perc': -8.5}, eq=[(110, 2, 1), ('a', 5500, -3.5)]); C.escala = {0, 2, 4, 5, 7, 9, 11}
    aV = 'Am | Dm | E7 | Am | Am | Dm | E7 | E7 | Dm | G7 | C | F | Dm | E7:3 Am:5 | Am | E7'
    s = 'r:8 | r:8 |'
    mel = ['e5:2 e5 a5:2 e5 c5:2 | d5 f5:3 d5:3 r | '+s, 'e5 d5 e5:2 c5 d5:2 e5 | f5:3 d5:3 r:2 | '+s, 'a4 d5 f5 d5 a5:3 f5 | g5:3 d5:3 r:2 | '+s, 'f5 d5 a5:2 f5 d5:2 c5 | b4:3 a4:4 r | '+s]
    V1 = Seccion(C, list(zip(['*na-vis si-ne *sig-no *ve-nit', '*men-tha *ple-na *mi-re *fra-glans', '*e-ius dux i-*gua-na *fu-it', '*om-nem *cen-sum *sol-vit *sal-tans'], mel)), aV)
    V2 = Seccion(C, list(zip(['*cus-tos *por-tus *du-ra *vul-tu', '*char-tas *pe-tit et si-*gil-lum', 'at i-*gua-na pa-ti-*en-ter', '*flo-rem *po-nit in ca-*pil-lum'], mel)), aV)
    aE = 'C | F | G7 | C | Am | Dm | G7 | C'
    E = Seccion(C, [('*e-ia nam *sal me *vo-cat in *cho-rum', 'g5:3 e5 f5 g5:3 | a5 a5:2 g5 f5 a5:2 f5 | '+s), ('*e-ia nam *un-da me *tra-hit ad *por-tum', 'a5:3 g5 e5 a5:2 g5 | f5 a5:2 f5 e5 d5:2 d5 | '+s)], aE)
    K = Seccion(C, [('*sal *sal ad *ma-re', s+' d5:3 d5:3 f5:2 | e5:4 c5:2 r:2 |'), ('*sal *sal ad *ma-re', s+' f5:3 f5:3 d5:2 | e5:4 c5:2 r:2 |')], aE)
    aP = 'Am | C | F | G | E7 | Am | Dm | E7'
    P = Seccion(C, [('si te pro-*cel-la tam *lon-ge *du-cit', 'r a4 c5 d5 e5:3 c5 | e5 g5:2 e5 c5:3 g4 |'), ('*lin-que cho-*re-as in ha-*re-na', 'a5:3 g5 f5 a5:2 f5 | e5 f5 g5:3 g5:2 r |'), ('nam *por-tus *om-nis *con-dit lu-*cer-nam', 'e5 g#5:2 e5 b5:3 g#5 | a5:2 e5 d5 c5:3 a4 |'), ('quae re-de-*un-ti iam *lu-cet *ple-na', 'f5:3 e5 d5 f5:2 d5 | e5 g#5:2 e5 b5:3 g#5 |')], aP)
    MONT = '0 . 1+2 . 0 . 1+2 0|. 1+2 . 0 1+2 . 0 .'
    def tambores(c, n, f, lleno=1):
        C.ritmo('claves', CLAVE, c, n, f*.9); C.ritmo('conga', '......xx', c, n, f); C.ritmo('conga_t', 'o.o.o...|o.oxo...', c, n, f*.8); C.ritmo('tumba', '........|...x....', c, n, f); C.ritmo('maraca', 'xoxoxoxo', c, n, f*.6); C.ritmo('bongo_a', 'x.oox.o.', c, n, f*.6); C.ritmo('bongo_g', '......x.', c, n, f*.6)
        if lleno: C.ritmo('cencerro', 'X.x.X.x.', c, n, f*.65); C.ritmo('guiro_c', '..o...o.', c, n, f*.7); C.ritmo('guiro_l', 'x.......', c, n, f*.5, d=2); C.ritmo('bombo_seco', '...x....', c, n, f*.6)
    def tumbao(a, c, v=.75, **k): C.bajo('bajo_p', 'R:3 5:3 8:2|r:3 5:3 R:2', a, c, v, lo=33, **k)
    c = 0; a = C.sitio(c, 'Am | Dm | E7 | Dm | Am | Dm | E7 | E7', 'entrada'); C.arpegio('piano', MONT, a, c, .7, n=3, lo=57, hi=76, centro=66, papel='mel', largo=1); C.arpegio('piano', MONT, a, c, .5, n=3, lo=69, hi=88, centro=78, papel='mel', largo=1, desde=4); C.ritmo('claves', CLAVE, c, 8, .6); C.ritmo('maraca', 'xoxoxoxo', c+2, 6, .5); tumbao(a, c, desde=4); C.ritmo('conga', '......xx', c+4, 4, .7); C.ritmo('conga_t', 'o.o.o...', c+4, 4, .6); C.ritmo('bongo_a', '........|........|........|x.xxx.xx', c+4, 4, .8)
    c = 8; a = C.sitio(c, V1.ac, 'estrofa 1'); C.canta(V1, c, 'flauta', v=.88); C.canta(V1, c, 'clarinete', v=.55, papel='mel'); C.arpegio('piano', MONT, a, c, .55, n=3, lo=57, hi=76, centro=66, largo=1); tumbao(a, c); tambores(c, 16, .6, 0)
    C.linea('r:8 | r:8 | r:2 e5 g#5:2 b5:2 g#5 | a5:3 e5:3 r:2 | r:8 | r:8 | r:2 b4 e5:2 g#5:2 b5 | r b5 g#5 e5:3 r:2 | r:8 | r:8 | r:2 g5 e5:2 c5:2 e5 | f5:3 a5:3 r:2 | r:8 | r:8 | r e5 a5 c6:2 a5 e5:2 | r g#5 b5 g#5:2 b5 g#5:2', c, 'sordina', .6)   # la trompeta con sordina contesta a cada verso
    c = 24; a = C.sitio(c, E.ac, 'llamada y respuesta'); C.canta(E, c, 'trompeta', v=.72); C.canta(K, c, 'trombon', -1, .8, papel='mel'); C.canta(K, c, 'coro', -1, .6, papel='seg'); C.arpegio('piano', MONT, a, c, .6, n=3, lo=60, hi=79, centro=69, largo=1); tumbao(a, c); tambores(c, 8, .7)
    mam = 'r e5 g5 r g5:2 e5 g5 | r f5 a5 r a5:2 c6:2 | b5:3 g5:3 f5 d5 | e5:3 c5:3 r:2 | r e5 a5 r a5:2 e5 a5 | r d5 f5 r a5:2 f5:2 | g5 g5 r g5 b5:2 g5:2 | c6:3 g5:3 r:2 |'
    bajo_m = 'r c4 e4 r e4:2 c4 e4 | r c4 f4 r f4:2 a4:2 | g4:3 d4:3 b3 b3 | c4:3 g3:3 r:2 | r c4 e4 r e4:2 c4 e4 | r a3 d4 r f4:2 d4:2 | b3 b3 r d4 f4:2 d4:2 | e4:3 e4:3 r:2 |'
    c = 32; a = C.sitio(c, aE, 'metales'); C.linea(mam, c, 'trompeta', .82, 'mel'); C.linea(bajo_m, c, 'trombon', .75, 'seg'); C.arpegio('piano', MONT, a, c, .6, n=3, lo=60, hi=79, centro=69, largo=1); tumbao(a, c); tambores(c, 8, .78)
    c = 40; a = C.sitio(c, V2.ac, 'estrofa 2'); C.canta(V2, c, 'trompeta', v=.85); C.canta(V2, c, 'trompa', -1, .5, papel='mel'); C.arpegio('piano', MONT, a, c, .55, n=3, lo=57, hi=76, centro=66, largo=1); tumbao(a, c); tambores(c, 16, .65, 0)
    C.linea('r:8 | r:8 | b5 g#5 e5 g#5 b5:2 d6 b5 | c6:2 a5 e5:3 r:2 | r:8 | r:8 | r g#5 b5 d6 e6:2 d6 b5 | g#5 b5 g#5 e5:3 r:2 | r:8 | r:8 | g5 c6 e6:2 d6 c6 g5:2 | a5 c6 f6:2 e6 c6 a5:2 | r:8 | r:8 | e6:2 c6 a5 c6 a5 e5:2 | g#5 b5 d6 b5 e6:3 r', c, 'flauta', .55)   # la flauta revolotea entre versos
    c = 56; a = C.sitio(c, E.ac, 'llamada y respuesta'); C.canta(E, c, 'trompeta', v=.8); C.canta(K, c, 'trombon', -1, .85, papel='mel'); C.canta(K, c, 'coro', -1, .75, papel='seg'); C.arpegio('piano', MONT, a, c, .6, n=3, lo=60, hi=79, centro=69, largo=1); C.colchon(['violas', 'violines', 'violines'], a, c, .4, lo=57, hi=77, centro=67); tumbao(a, c); tambores(c, 8, .75)
    c = 64; a = C.sitio(c, aP, 'puente'); C.canta(P, c, 'clarinete', v=.65, art='l'); C.arpegio('piano', '0 . 1 . 2 . 1 .', a, c, .45, n=3, lo=55, hi=74, centro=64, largo=2); C.colchon(['chelos', 'violas', 'violines'], a, c, .4, lo=50, hi=74, centro=62); C.bajo('bajo_p', 'R:5 5:3', a, c, .6, lo=33); C.ritmo('maraca', 'x.o.x.o.', c, 8, .45); C.ritmo('bongo_a', 'x..o..o.', c, 8, .45); C.ritmo('triangulo_m', '....x...', c, 8, .4); C.tiempo(64, 71, .9); C.tiempo(71, 72, .9, .85)
    # tambores solos, con palmas; el bajo se queda bailando
    c = 72; a = C.sitio(c, 'Am | Am | Am | Am | Dm | Dm | E7 | E7', 'tambores'); tambores(c, 8, .75, 0); C.ritmo('quinto', 'x..x..x.|..x.xx.x|x.xx.xx.|xxx.x.x.', c, 8, .75); C.ritmo('cencerro', '........|........|........|x.x.xxxx', c, 8, .7); C.ritmo('palmas', CLAVE, c+2, 6, .7); C.ritmo('vibraslap', 'x.......|........|........|........', c, 5, .6, 'fx', d=8); tumbao(a, c); C.arpegio('piano', MONT, a, c, .7, n=3, lo=69, hi=88, centro=76, papel='mel', largo=1, desde=4)
    for k, c in enumerate((80, 88)):
        a = C.sitio(c, E.ac, 'estribillo final'); C.canta(E, c, 'trompeta', v=.95); C.canta(E, c, 'flauta', 0, .5, papel='seg'); C.canta(K, c, 'trombon', -1, .9, papel='mel'); C.canta(K, c, 'coro', -1, .8, papel='seg'); C.canta(K, c, 'trompeta', 0, .6, papel='seg'); C.arpegio('piano', MONT, a, c, .65, n=3, lo=60, hi=79, centro=69, largo=1); C.colchon(['violas', 'violines', 'violines'], a, c, .4, lo=57, hi=77, centro=67); tumbao(a, c); tambores(c, 8, .8)
        if k: C.linea('r:8 | r:8 | g5 b5 d6 b5 f6:2 d6 b5 | g5 c6 e6 g6:3 r:2 | r:8 | r:8 | b5 d6 f6 d6 g6:2 f6 d6 | e6:3 c6:3 r:2', c, 'flautin', .6)
    c = 96; a = C.sitio(c, 'C | F | G7 | G7:4 C:4', 'cierre'); C.linea('g5:3 e5 f5 g5:3 | a5 a5:2 g5 f5 a5:3 | b5:3 b5:3 a5 b5 | r g5 r b5 c6:3 r', c, 'trompeta', .92, 'mel'); C.linea('e4:3 c4 d4 e4:3 | f4 f4:2 e4 c4 f4:3 | f4:3 f4:3 f4 f4 | r f4 r f4 e4:3 r', c, 'trombon', .82, 'seg'); C.arpegio('piano', MONT, a, c, .65, n=3, lo=60, hi=79, centro=69, largo=1, hasta=3); C.linea('r:4 c4+e4+g4+c5:3 r', c+3, 'piano', .85, 'arm'); tumbao(a, c, hasta=3); C.linea('r g2 r b2 c3:3 r', c+3, 'bajo_p', .85, 'bajo'); tambores(c, 3, .8); C.ritmo('bongo_a', 'xxxxX...', c+3, 1, .9); C.ritmo('conga', '.X.XX...', c+3, 1, .9); C.ritmo('cencerro', '....X...', c+3, 1, .8)
    return C, [V1, E, K, V2, P]
