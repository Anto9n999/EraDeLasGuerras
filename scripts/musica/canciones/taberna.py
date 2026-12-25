"""FUNDE, FUNDE (Sirve, sirve) — la cantan los goliardos de la taberna, a golpe de jarra sobre la mesa.
Estrofas en verso goliardo (7+6 sílabas, trocaico, con rima); estribillo y puente en ritmo de tres.

STROPHA I                                          ESTROFA 1
In profundo dolio dormit nanus bellus,             En lo hondo del barril duerme un enano hermoso,
barba longa viridis, nasus est rubellus.           la barba larga y verde, la nariz coloradita.
Si pulsatur leniter, surgit et salutat;            Si le llaman flojito, se levanta y saluda;
si pulsatur fortiter, nos in reges mutat.          si le llaman bien fuerte, nos convierte en reyes.

REFRENUM                                           ESTRIBILLO
Funde, funde, dum plena sit cupa!                  Sirve, sirve, mientras haya cuba llena!
Gyra, gyra, dum dormit fortuna!                    Gira, gira, mientras duerme la fortuna!
Salta per mensam, sodalis,                         Baila por la mesa, compañero,
quia cras non redibit haec luna!                   que mañana no vuelve esta luna!

STROPHA II                                         ESTROFA 2
Nocte venit dominus, vinum poscens merum,          De noche vino el señor pidiendo vino puro,
calceos amiserat et sermonem verum.                había perdido los zapatos y el habla derecha.
Mane vidit proximum crocodilum mitem,              Por la mañana vio a su lado un cocodrilo manso
basiantem molliter et tenentem vitem.              que le daba besitos agarrado a una parra.

PONS (bajito, de madrugada)                        PUENTE
Et si sol nos invenit canentes,                    Y si el sol nos encuentra cantando,
renovemus amorem ridentes,                         renovemos riendo el cariño,
quia vita, ut suber in unda,                       que la vida, cual corcho en el agua,
saepe mersa, sed semper iucunda.                   mil veces se hunde y siempre está alegre.
"""
from orquesta import Cancion, Seccion
DATOS = dict(clave='taberna', titulo='Funde, funde', compas='6/8', modo='re mixolidio', tono=-5, forma='intro, estrofa, estribillo, estrofa, estribillo, giga, puente, golpes, estribillo doble, cierre', animo='baile de taberna', solistas='violín, acordeón, flautín, laúd')
def cancion():
    C = Cancion('taberna', DATOS['titulo'], 6, 330, (0, 3), sala=1.0, semilla=5, gracia=(0, .13, .05), balance={'seg': -7, 'arm': -9.5, 'bajo': -6, 'perc': -8.5}, eq=[(180, 1.5, 1), ('a', 5000, -3)]); C.escala = {2, 4, 6, 7, 9, 11, 0}
    aV = 'D | C | G | D | D | C | D:3 C:3 | D | D | C | G | Am | D | C | D:3 C:3 | D'
    mel = ['a4:2 a4 d5:2 d5 | e5:2 d5 c5:3 |', 'b4:2 c5 d5:2 b4 | a4:3 a4:2 r |', 'a4:2 a4 d5:2 d5 | e5:2 f#5 g5:3 |', 'f#5:2 d5 e5:2 c5 | d5:3 d5:2 r |', 'f#5:2 f#5 e5:2 d5 | e5:2 d5 c5:3 |', 'd5:2 c5 b4:2 g4 | a4:3 a4:2 r |', 'f#5:2 f#5 e5:2 d5 | e5:2 f#5 g5:3 |', 'a5:2 f#5 g5:2 e5 | d5:3 d5:2 r |']
    V1 = Seccion(C, list(zip(['in pro-*fun-do *do-li-o', '*dor-mit *na-nus *bel-lus', '*bar-ba *lon-ga *vi-ri-dis', '*na-sus est ru-*bel-lus', 'si pul-*sa-tur *le-ni-ter', '*sur-git et sa-*lu-tat', 'si pul-*sa-tur *for-ti-ter', 'nos in *re-ges *mu-tat'], mel)), aV)
    V2 = Seccion(C, list(zip(['*noc-te *ve-nit *do-mi-nus', '*vi-num *pos-cens *me-rum', '*cal-ce-os a-*mi-se-rat', 'et ser-*mo-nem *ve-rum', '*ma-ne *vi-dit *pro-xi-mum', 'cro-co-*di-lum *mi-tem', 'ba-si-*an-tem *mol-li-ter', 'et te-*nen-tem *vi-tem'], mel)), aV)
    aE = 'D | G | D | C | D:3 C:3 | D | D:3 C:3 | D'
    E = Seccion(C, [
        ('*fun-de *fun-de dum *ple-na sit *cu-pa', 'a5:2 f#5 a5 f#5 d5 | g5 f#5 e5 d5:2 b4 |'),
        ('*gy-ra *gy-ra dum *dor-mit for-*tu-na', 'a5:2 f#5 a5 f#5 d5 | g5 f#5 d5 e5:2 c5 |'),
        ('*sal-ta per *men-sam so-*da-lis', 'a5 g5 f#5 g5 f#5 e5 | f#5:2 d5 r'),
        ('qui-a *cras non re-*di-bit haec *lu-na', 'd5 e5 | f#5 g5 a5 g5 e5 c5 | d5:3 d5:2 r')], aE)
    aP = 'Bm | Bm | Am | Am | G | D | G:3 C:3 | A5'
    P = Seccion(C, [
        ('et si *sol nos in-*ve-nit ca-*nen-tes', 'f#4 g4 | b4 b4 a4 f#4 g4 a4 | b4:2 f#4 r'),
        ('re-no-*ve-mus a-*mo-rem ri-*den-tes', 'f#4 g4 | a4 a4 g4 e4 g4 b4 | a4:2 e4 r'),
        ('qui-a *vi-ta ut *su-ber in *un-da', 'e4 f#4 | g4 a4 b4 d5 c5 b4 | a4:2 f#4 r'),
        ('sae-pe *mer-sa sed *sem-per iu-*cun-da', 'a4 b4 | d5 c5 b4 c5 b4 g4 | a4:3 a4:2 r')], aP, 2)
    bod = 'X.ox.o|X.oxoo'
    # entrada: jarras en la mesa y el laud, solo
    c = 0; a = C.sitio(c, 'D | C | D | C', 'intro'); C.arpegio('laud', '0 2 1 3 2 1 | 0 2 3 2 1 2', a, c, v=.6, lo=50, hi=74, centro=61, papel='mel'); C.ritmo('bombo_seco', 'X..X..', c, 4, .6); C.ritmo('palmas', '......|...x..|......|...x.x', c, 4, .7)
    c = 4; a = C.sitio(c, V1.ac, 'estrofa 1'); C.canta(V1, c, 'violin', v=.78); C.rasgueo('laud', 'X..x.o', a, c, .5, n=3, lo=54, hi=72, desde=4); C.linea('d3+a3:12 | '*8, c, 'acordeon', .35, 'arm', oct=1); C.bajo('bajo_p', 'R:3 5:2 r:1', a, c, .7, desde=8); C.ritmo('gigante', 'X..o.o', c, 16, .5, crece=.3); C.ritmo('bombo_seco', 'X.....', c, 16, .4); C.ritmo('palmas', '......|...x..', c+8, 8, .6)   # bordon de gaita, como los juglares
    c = 20; a = C.sitio(c, E.ac, 'estribillo'); C.canta(E, c, 'violin', v=.88); C.canta(E, c, 'acordeon', -1, .6, papel='seg'); C.rasgueo('laud', 'X.ox.o', a, c, .55, lo=54, hi=74); C.bajo('fagot', 'R:2 r:1 5:2 r:1', a, c, .7, art='s'); C.bajo('bajo_p', 'R:3 5:3', a, c, .6)
    C.ritmo('gigante', bod, c, 8, .7); C.ritmo('pandereta', '...X..', c, 8, .7); C.ritmo('palmas', '...x..', c, 8, .7)
    c = 28; a = C.sitio(c, V2.ac, 'estrofa 2'); C.canta(V2, c, 'acordeon', v=.75); C.rasgueo('laud', 'X..x.o', a, c, .5, lo=54, hi=72); C.bajo('fagot', 'R:2 r:1 5:1 r:2', a, c, .7, art='s'); C.bajo('bajo_p', 'R:3 5:3', a, c, .6); C.ritmo('gigante', 'X.ox.o', c, 16, .6); C.ritmo('madera', '..x..x', c+8, 8, .45); C.canta(V2, c, 'fagot', -1, .55, papel='seg', art='s', desde=8)
    C.linea('r:6 | r:6 | r:6 | r:3 d5 e5 f#5 | r:6 | r:6 | r:6 | a5:2 f#5 d5:3 | a5:3 f#5:3 | g5:3 e5:3 | d5:3 b4:3 | c5 d5 e5 a5:3 | a5:3 f#5:3 | g5:3 c6:3 | a5:3 g5:3 | f#5:2 a5 d5:3', c, 'violin', .6)   # el violin contesta y luego hace la segunda voz
    c = 44; a = C.sitio(c, E.ac, 'estribillo'); C.canta(E, c, 'violin', v=.9); C.canta(E, c, 'flautin', 1, .6, papel='seg'); C.canta(E, c, 'clarinete', -1, .6, papel='seg'); C.rasgueo('laud', 'X.ox.o', a, c, .55, lo=54, hi=74); C.rasgueo('acordeon', '..x..x', a, c, .5, lo=55, hi=74, abre=0, largo=.7); C.bajo('fagot', 'R:2 r:1 5:2 r:1', a, c, .7, art='s'); C.bajo('bajo_p', 'R:3 5:3', a, c, .6)
    C.ritmo('gigante', bod, c, 8, .75); C.ritmo('pandereta', 'o.oX.o', c, 8, .7); C.ritmo('palmas', '...x..', c, 8, .75)
    # giga de los musicos: el flautin se luce y el violin le responde
    g1 = 'd5 f#5 a5 b5 a5 f#5 | g5 e5 c5 e5 g5 e5 | f#5 a5 f#5 d5 e5 f#5 | e5 c5 e5 a4 b4 c5 | d5 f#5 a5 b5 a5 f#5 | g5 b5 g5 d5 e5 f#5 | e5 g5 e5 c5 b4 c5 | d5:2 a4 d5:2 r |'
    g2 = 'a5:2 d5 a5 b5 a5 | g5:2 c5 g5 a5 g5 | f#5 g5 a5 b5 a5 f#5 | g5 e5 c5 e5:2 r | d5 e5 f#5 g5 f#5 e5 | d5 b4 g4 b4 d5 g5 | e5 d5 c5 e5 f#5 g5 | a5:2 f#5 d5:2 r |'
    aG = 'D | C | D | C:3 Am:3 | D | G | C | D'
    c = 52; a = C.sitio(c, aG, 'giga'); C.linea(g1, c, 'flautin', .8, 'mel', oct=1); C.rasgueo('laud', 'X.ox.o', a, c, .5, lo=54, hi=74); C.bajo('bajo_p', 'R:3 5:3', a, c, .65); C.ritmo('gigante', bod, c, 8, .65); C.ritmo('madera', 'x.xx.x', c, 8, .5)
    c = 60; a = C.sitio(c, aG, 'giga'); C.linea(g2, c, 'violin', .88, 'mel'); C.linea('a4+f#4:6 | g4+e4:6 | a4+f#4:6 | g4+e4:6 | a4+f#4:6 | b4+g4:6 | g4+e4:6 | f#4+a4:3 f#4+a4:2 r', c, 'acordeon', .5, 'arm'); C.rasgueo('laud', 'X.ox.o', a, c, .5, lo=54, hi=74); C.bajo('fagot', 'R:2 r:1 5:2 r:1', a, c, .7, art='s'); C.bajo('bajo_p', 'R:3 5:3', a, c, .6); C.ritmo('gigante', bod, c, 8, .75); C.ritmo('pandereta', 'o.oX.o', c, 8, .7)
    # puente: se apagan los golpes, clarinete y laud
    c = 68; a = C.sitio(c, P.ac, 'puente'); C.canta(P, c, 'clarinete', v=.75, art='l'); C.arpegio('laud', '0 1 2 3 2 1', a, c, v=.38, lo=50, hi=74, centro=60); C.colchon(['chelos', 'violas'], a, c, .4, n=2, lo=47, hi=64, centro=56); C.bajo('bajo', 'R:6', a, c, .5, papel='bajo'); C.linea('r:6 | r:6 | r:6 | r:3 c5:2 b4 | r:6 | r:3 d5:2 e5 | r:6 | r:6', c, 'violin', .45)
    C.tiempo(68, 75, .93); C.tiempo(75, 76, .9, .8)
    # vuelta a los golpes de jarra: cuatro compases que se van llenando
    c = 76; a = C.sitio(c, 'D | D | D | C', 'golpes'); C.ritmo('bombo_seco', 'X..X..', c, 4, .7); C.ritmo('palmas', '...x..|...x..|x.xx.x|xxxxxx', c, 4, .75); C.ritmo('gigante', '......|......|X.ox.o|XxxXxx', c, 4, .7); C.linea('d5:2 a4 d5:2 r | d5 e5 f#5 a5:2 r | r:3 d5 e5 f#5 | g5 e5 c5 e5 f#5 g5', c, 'violin', .7, 'mel'); C.bajo('bajo_p', 'R:3 r:3', a, c, .6)
    for k, c in enumerate((80, 88)):
        a = C.sitio(c, E.ac, 'estribillo final'); C.canta(E, c, 'violin', v=1); C.canta(E, c, 'acordeon', v=.75, papel='mel'); C.canta(E, c, 'flautin', 1, .6+.1*k, papel='seg'); C.canta(E, c, 'coro', -1, .6, papel='seg'); C.rasgueo('laud', 'XoxXox', a, c, .55, lo=54, hi=74); C.bajo('tuba' if k else 'fagot', 'R:2 r:1 5:2 r:1', a, c, .7, art='s'); C.bajo('bajo_p', 'R:3 5:3', a, c, .6)
        C.ritmo('gigante', 'XooXoo|XooXxx', c, 8, .8); C.ritmo('pandereta', 'ooxXox', c, 8, .7); C.ritmo('palmas', '...X..', c, 8, .8); C.ritmo('bombo_seco', 'X.....', c, 8, .6)
    c = 96; a = C.sitio(c, 'D:3 C:3 | D:3 C:3 | D | D', 'cierre'); C.linea('f#5 g5 a5 g5 e5 c5 | f#5 g5 a5 g5 e5 c5 | d5:2 f#5 a5:2 r | d5:2 r:4', c, 'violin', .95, 'mel'); C.linea('f#5 g5 a5 g5 e5 c5 | f#5 g5 a5 g5 e5 c5 | d5:2 f#5 a5:2 r | d5:2 r:4', c, 'flautin', .7, 'seg', oct=1)
    C.rasgueo('laud', 'XoxXox|XoxXox|X..X..|X.....', a, c, .65, lo=54, hi=74); C.bajo('bajo_p', 'R:3 R:3|R:3 R:3|R:3 5:3|R:6', a, c, .75); C.bajo('fagot', 'R:2 r:1 R:2 r:1|R:2 r:1 R:2 r:1|R:2 r:1 5:2 r:1|R:2 r:4', a, c, .7, art='s'); C.ritmo('gigante', 'XooXoo|XxxXxx|X..X..|X.....', c, 4, .85); C.ritmo('bombo_seco', 'X.....', c, 4, .8); C.ritmo('palmas', '...X..|...X..|...X..|X.....', c, 4, .85); C.tiempo(98, 100, .95, .8)
    return C, [V1, E, V2, P]
