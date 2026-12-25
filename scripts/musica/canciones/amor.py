"""HORTUS NOSTER (Nuestro jardín) — dos que se encuentran al anochecer en el jardín de palacio y no se atreven a decirlo. El violín es ella y el clarinete es él:
primero hablan por turnos, luego a la vez. Paso de habanera, que avanza y se frena.

STROPHA                            ESTROFA
Vesper venit, flos se pandit;      Llega la tarde, se abre la flor;
tace, tace: audi fontem.           calla, calla: oye la fuente.
Tua manus meam quaerit:            Tu mano busca la mía:
nihil dico, totum scio.            no digo nada, lo sé todo.

REFRENUM                           ESTRIBILLO
Mane mecum, mane mecum             Quédate conmigo, quédate conmigo
donec stellae dormiant;            hasta que se duerman las estrellas;
hortus noster parvus est,          nuestro jardín es pequeño,
nox in eo magna est.               la noche en él es grande.
"""
from estudio import Obra, Seccion
DATOS = dict(clave='amor', titulo='Hortus noster', compas='2/4 de habanera', modo='do menor, estribillo en do mayor', tono=3, cambia=((12, 0), (20, 3), (36, 0)), forma='la fuente, habla ella, estribillo a dos, habla él, sueño en la bemol, estribillo a dos con coro, estribillo alto, la fuente', animo='cortejo en el jardín', solistas='violín y clarinete a dúo, salterio, chelos pellizcados, castañeteo de darbuka')
def cancion():
    C = Obra('amor', DATOS['titulo'], 8, 236, (0, 3, 4, 6), sala=1.5, semilla=278, deriva=.009, rubato=2, balance={'seg': -5.5, 'arm': -9, 'bajo': -7, 'perc': -14, 'fx': -15}, eq=[(300, -1, 1)], micro={'tek': .004, 'baston': .006}, eco={'salterio_p': (4, .25, 2)}, lados={'violin': -.3, 'clarinete': .3}); ME = {0, 2, 3, 5, 7, 8, 10, 11}; MA = {0, 2, 4, 5, 7, 9, 11}; C.escala = ME
    V = Seccion(C, [('*ves-per *ve-nit', 'c5:2 eb5:2 g5:3 f5 |'), ('*flos se *pan-dit', 'eb5:3 d5 eb5:2 c5:2 |'), ('*ta-ce *ta-ce', 'c5:2 f5:2 ab5:3 g5 |'), ('*au-di *fon-tem', 'f5:3 eb5 f5:2 d5:2 |'), ('*tu-a *ma-nus', 'eb5:2 ab5:2 c6:3 bb5 |'), ('*me-am *quae-rit', 'ab5:3 g5 ab5:2 f5:2 |'), ('*ni-hil *di-co', 'g5:3 f5 eb5:2 d5:2 |'), ('*to-tum *sci-o', 'b4 d5 c5:3 c5:3 |')], 'Cm | Cm | Fm | G7 | Ab | Fm | Cm:4 G7:4 | G7:2 Cm:6')
    E = Seccion(C, [('*ma-ne *me-cum', 'g5:3 e5 a5:2 g5:2 |'), ('*ma-ne *me-cum', 'g5:3 e5 c6:2 b5:2 |'), ('*do-nec *stel-lae', 'a5:3 g5 f5:2 e5:2 |'), ('*dor-mi-ant', 'f5:2 e5 d5:5 |'), ('*hor-tus *nos-ter', 'd5:3 e5 f5:2 d5:2 |'), ('*par-vus *est', 'g5:3 f5 e5:4 |'), ('*nox in *e-o', 'a5:3 b5 c6:2 a5:2 |'), ('*mag-na *est', 'g5:3 b5 c6:4 |')], 'C | C:4 Em:4 | F | G7 | Dm | C/E | F | G7:4 C:4')
    ter = lambda m: {79: 76, 76: 72, 81: 77, 84: 79, 83: 79, 77: 74, 74: 71, 72: 67}.get(m, m-3)
    def paso(a, c, f, n=None, tek=1):
        n = n or len(a); C.bajo('chelos_p', 'R:3 5 8:2 5:2', a, c, f, lo=36, hasta=n); C.rasgueo('baston', '..x.x.x.|..xox.x.', a, c, f*.8, n=3, lo=55, hi=76, centro=65, abre=.014, hasta=n)
        if tek: C.ritmo('tek', 'x..xx.x.|x..xx.xo', c, n, f*.7); C.ritmo('dum', 'x.....o.', c, n, f*.7); C.ritmo('pandereta', '....g.g.', c, n, f*.5)
    c = 0; a = C.sitio(c, 'Cm | Cm | Fm:4 G7:4 | Cm', 'la fuente', -6); C.linea('c6 g5 eb6 g5 d6 g5 c6 g5 | eb6 c6 g5 c6 eb6 c6 d6 b5 | c6 ab5 f6 ab5 f6 d6 b5 g5 | c6:4 r:4', c, 'salterio_p', .6, 'mel'); paso(a, c, .5, None, 0); C.ritmo('tek', 'x..xx.x.', c+2, 2, .45); C.tiempo(c, c+2, .88, 1)
    c = 4; a = C.sitio(c, V.ac, 'habla ella', -4); C.canta(V, c, 'violin', 0, .8, art='l'); paso(a, c, .6); C.linea('r:8 | r:4 g4 c5 eb5:2 | r:8 | r:4 g4 b4 d5:2 | r:8 | r:4 c5 f5 ab5:2 | r:8 | r:8', c, 'clarinete', .55, 'seg', art='l')
    C.escala = MA
    def duo(c, dB, f, alto=0):
        a = C.sitio(c, E.ac, 'estribillo a dos', dB); C.canta(E, c, 'violin', 0, .85, art='l', adorno=alto); C.canta(E, c, 'clarinete', 0, .7, 'mel', art='l', hasta=2); C.linea('r:8 | r:8 | c5:3 b4 a4:2 g4:2 | a4:2 g4 b4:5 | a4:3 g4 a4:2 b4:2 | c5:3 d5 c5:4 | c5:3 d5 e5:2 c5:2 | b4:3 d5 e5:4', c, 'clarinete', .75, 'seg', art='l'); paso(a, c, f); C.arpegio('arpa_f', '0 1 2 3 2 3 2 1', a, c, f*.8, n=4, lo=48, hi=76, centro=62, largo=3); C.colchon(['violas']*3, a, c, .35, lo=52, hi=70, centro=61); return a
    duo(12, -2.5, .65)
    C.escala = ME; c = 20; a = C.sitio(c, V.ac, 'habla él', -3); C.canta(V, c, 'clarinete', -1, .8, art='l'); C.canta(V, c, 'chelos', -1, .4, 'mel', art='l'); paso(a, c, .6); C.linea('r:4 c6:2 bb5:2 | g5:8 | r:4 ab5:2 c6:2 | b5:6 r:2 | r:4 eb6:2 c6:2 | c6:6 r:2 | r:4 g5:2 b5:2 | c6:6 r:2', c, 'violin', .6, 'seg', art='l'); C.linea('r:8 | r:4 eb6 c6 g5:2 | r:8 | r:4 d6 b5 g5:2 | r:8 | r:4 f6 c6 ab5:2 | r:8 | r:8', c, 'salterio_p', .5, 'seg')
    # el sueno: se para el baile, solo la fuente
    c = 28; a = C.sitio(c, 'Ab | Eb/G | Fm | Cm | Ab | Eb/G | Fm | G7', 'sueño', -6); C.linea('eb5:4 c5:2 ab4:2 | bb4:6 eb5:2 | c5:3 f5 ab5:4 | g5:6 r:2 | c6:4 ab5:2 eb5:2 | g5:6 bb5:2 | ab5:3 g5 f5:2 c5:2 | d5:6 r:2', c, 'violin', .75, 'mel', art='l'); C.linea('r:8 | r:2 g4:2 bb4:4 | r:8 | r:2 eb5:2 c5:4 | ab4:4 c5:4 | eb5:8 | c5:4 ab4:4 | b4:6 r:2', c, 'clarinete', .6, 'seg', art='l'); C.arpegio('arpa_f', '0 1 2 3 4 3 2 1', a, c, .6, n=4, lo=46, hi=74, centro=58, largo=3); C.bajo('chelos', 'R:8', a, c, .4, lo=36); C.colchon(['violas']*2, a, c, .3, n=2, lo=56, hi=70, centro=62); C.linea('r:8 | r:8 | r:8 | r:4 g6 eb6 c6:2 | r:8 | r:8 | r:8 | r:4 d6 f6 b5:2', c, 'chimes', .4, 'fx'); C.tiempo(c, c+7, .9); C.tiempo(c+7, c+8, .85, .75)
    C.escala = MA
    a = duo(36, -1, .7); C.entona(E, 36, 7, 1, -1, .5, 'seg', d=.7, temblor=.7); C.entona(E, 36, 6, 1.18, 0, .45, 'seg', d=.7, temblor=.7, tercera=ter)
    a = duo(44, 0, .75, 1); C.canta(E, 44, 'violines', 0, .6, 'mel', art='l'); C.entona(E, 44, 8, 1, -1, .55, 'seg', d=.7, temblor=.7); C.linea('c6 g5 e6 g5 f6 a5 e6 g5 | c6 g5 e6 g5 g6 e6 b5 g5 | c6 a5 f6 a5 c6 a5 f5 a5 | b5 g5 d6 g5 f6 d6 b5 g5 | d6 a5 f6 a5 d6 a5 f5 a5 | e6 c6 g5 c6 e6 c6 g5 c6 | f6 c6 a5 c6 f6 c6 a5 c6 | d6 b5 g5 b5 e6 c6 g5 e5', 44, 'salterio_p', .45, 'seg')
    c = 52; a = C.sitio(c, 'F | Fm | C | C', 'la fuente', -7); C.linea('a5:3 g5 a5:4 | ab5:3 g5 f5:4 | g5:3 e5 c5:4 | r:8', c, 'violin', .7, 'mel', art='l'); C.linea('c5:3 b4 c5:4 | c5:3 b4 ab4:4 | e5:3 c5 g4:4 | r:8', c, 'clarinete', .65, 'seg', art='l'); C.linea('r:8 | r:8 | c6 g5 e6 g5 c6:4 | r:8', c, 'salterio_p', .55, 'seg'); paso(a, c, .5, 2, 0); C.linea('c3 g3 c4 e4 g4:4 | r:8', c+2, 'arpa_f', .5, 'arm'); C.linea('c3:8 | r:8', c+2, 'chelos', .4, 'bajo'); C.tiempo(c, c+4, .92, .68)
    return C, [V, E]
