/** v0.99.376: textos y capítulos de las tres SAGAS (motor en sagas.ts). Quién habla: claves de ACTORES_SAGA (render/retratosSaga.ts),
 *  'rey' (tú) o 'nar' (narrador). La `escena` de cada paso se ve al cumplirlo. */
import type { IdSaga, Saga } from './sagas';

export const NOMBRE_ACTOR: Record<string, string> = {
  rey: 'Tú', nar: '', preso: 'El preso', tadeo: 'Tadeo Cuatrodedos', isaura: 'Isaura Malamar', lastre: 'Amaro Lastre', viuda: 'La capitana del Epitafio',
  ilse: 'Ilse Varga, cartógrafa', secretario: 'Un secretario del Trono', chaman: 'Vieja Colmillar', vidente: 'Hermano Cenit', cinco: 'La presa número cinco', borrador: 'El Quinto Sello',
  rezongo: 'Rezongo, contrabandista', madre: 'Madre Cuatromil', obrero: 'Un excavador cansado', voz: 'La Voz del Emperador',
};

const MAR: Saga = {
  id: 'mar', zona: 'Mar del Poniente', titulo: 'La Gaviota Negra', lema: 'Todos los piratas dicen que ese barco es suyo. Uno miente menos que los demás.',
  comoEmpieza: 'Haz confesar a un capitán pirata en tu Calabozo.',
  recompensa: 'La Gaviota Negra: el barco más rápido de todos los mares (sólo transporte: 4 tropas, pocos víveres, cañones de saludo, sin escolta y sin romper hielo). Y el Sable de la Sin Puerto, pieza única.',
  pasos: [
    { titulo: 'La broma de siempre', diario: 'Los piratas presos repiten el mismo nombre: la Gaviota Negra. Que lo diga uno es fanfarronería. Que lo digan todos es una pista.',
      obj: { t: 'confesiones', n: 2, rumores: [
        '«¿Mi barco? La Gaviota Negra, claro.» Se ríe. «Lo decimos todos. Es la broma de los condenados: la de verdad se perdió hace treinta años, con Isaura Malamar al timón. Nadie la alcanzó nunca. Ni la muerte, dicen.»',
        '«Si preguntas por la Malamar, hazlo bajito. Su viejo contramaestre aún bebe en un puerto libre. Le faltan dedos y le sobran secretos. Se llama Tadeo.»'] },
      escena: { lineas: [
        { q: 'preso', t: 'Te lo cuento porque ya me da igual. La Gaviota Negra no era un barco grande. Era un barco rápido. Tan rápido que llegaba antes que su propia fama.' },
        { q: 'rey', t: '¿Y qué fue de ella?' },
        { q: 'preso', t: 'Una noche entró en la niebla con las bodegas llenas y no salió. Quien sabe la verdad se llama Tadeo Cuatrodedos. Antes tenía diez, como todo el mundo. Pregúntale cómo perdió los otros seis.' }] } },
    { titulo: 'Diez menos seis', diario: 'Tadeo Cuatrodedos fue contramaestre de Isaura Malamar. Dicen que bebe en un puerto libre del Poniente. Hay que ir en barco.',
      obj: { t: 'charla', sitio: 'puerto' },
      escena: { lineas: [
        { q: 'nar', t: 'En la última mesa, un viejo juega solo a los dados. Los sujeta con cuatro dedos, dos en cada mano.' },
        { q: 'tadeo', t: 'Un rey en mi taberna. O vienes a colgarme o vienes a preguntar por ella. Lo primero sería más amable.' },
        { q: 'rey', t: 'Busco la Gaviota Negra.' },
        { q: 'tadeo', t: 'La buscan muchos. Los que se acercan reciben una visita: un barco negro con lápidas pintadas en las velas. Los Enterradores. Cobran por que nadie encuentre nada. ¿Aún quieres hablar?' }],
        opciones: [
          { texto: 'Invitarle a beber hasta el amanecer', marca: 'tadeo_amigo', coste: { oro: 200 }, respuesta: [
            { q: 'tadeo', t: 'Hace años que nadie paga mi ronda. Escucha: seis dedos me cortó Amaro Lastre, el primer oficial, uno por cada vez que me preguntó dónde estaba Isaura. A la séptima se quedó sin sitio donde cortar cómodo.' },
            { q: 'tadeo', t: 'No le dije nada. Porque no lo sabía. Eso fue lo que más le dolió.' }] },
          { texto: 'Recordarle que tienes un calabozo', marca: 'tadeo_miedo', premio: { oro: 150 }, respuesta: [
            { q: 'tadeo', t: 'Me han amenazado mejores, muchacho. Seis dedos me cortó Amaro Lastre, el primer oficial de Isaura. Tu calabozo me parecería una posada.' },
            { q: 'tadeo', t: 'Pero te lo digo gratis, y con la bolsa que llevaba para mi entierro: Lastre paga a los Enterradores. Y ahora ya saben que has venido.' }] }] } },
    { titulo: 'Velas con lápidas', diario: 'Los Enterradores persiguen a todo el que pregunta por Isaura. Su capitana manda el Epitafio. Mejor encontrarlos antes de que me encuentren.',
      obj: { t: 'naval', sitio: 'mar', nombre: 'el Epitafio y sus Sepultureros', flota: ['saga_epitafio', 'saga_sepulturero', 'saga_sepulturero'], mult: 1 },
      escena: { lineas: [
        { q: 'nar', t: 'El Epitafio se parte en dos. Entre los restos flota una mujer agarrada a su propio mascarón: un ángel de piedra que, contra todo pronóstico, es de corcho.' },
        { q: 'viuda', t: 'Treinta años enterrando curiosos y me hunde un rey. Bien. Las lápidas de mis velas llevan nombres de verdad, ¿sabes? Los apunté todos. Alguien tenía que hacerlo.' },
        { q: 'rey', t: '¿Está el de Isaura Malamar?' },
        { q: 'viuda', t: 'No. Y ése es el que Lastre quiere ver escrito. Me pagaba por buscarla, no por esconderla. Isaura no está muerta, y él lo sabe.' }] }, premio: { oro: 1500, hierro: 200 } },
    { titulo: 'Lo que callan los capitanes', diario: 'Si Isaura vive, alguien le lleva comida, velas o noticias. Otro capitán preso puede saber quién.',
      obj: { t: 'confesiones', n: 1, rumores: ['«Hay una isla donde nadie roba nada. Ni nosotros. Dejamos allí un saco de harina cada otoño, y al volver hay redes remendadas en la playa. Nadie dice por qué. Se hace y ya.»'] },
      escena: { lineas: [
        { q: 'preso', t: 'No me preguntes por qué lo hacemos. Mi capitán lo hacía, y el suyo también. Un saco de harina por quien una vez nos dejó escapar a todos.' },
        { q: 'rey', t: '¿Escapar de qué?' },
        { q: 'preso', t: 'De Lastre. Hay un cuaderno, el de bitácora de la Gaviota. Lo guardan sus hombres en un islote. Si sabes leer entre líneas, ahí está todo.' }] } },
    { titulo: 'El cuaderno de bitácora', diario: 'Los hombres de Lastre guardan el cuaderno de la Gaviota Negra en una isla. Hay que desembarcar y quitárselo.',
      obj: { t: 'caza', sitio: 'isla', nombre: 'los guardianes del cuaderno', guardia: ['pirata_tierra', 'pirata_tierra', 'pirata_tierra', 'canonero_bastion', 'pirata_tierra'], mult: 1.3, jefe: { tipo: 'capitan_pirata', nombre: 'Bruno Nudo, el que no sabe leer', mult: 1.6 } },
      escena: { lineas: [
        { q: 'nar', t: 'El cuaderno estaba en un cofre sin cerradura. Bruno Nudo lo guardó veinte años y nunca supo qué ponía. La última página está escrita con prisa.' },
        { q: 'isaura', t: '«Día 212. Amaro me ha dicho por fin qué llevamos en la bodega. No es seda. Respiran. Trescientos, encadenados, para las minas de latón.»' },
        { q: 'isaura', t: '«Día 213. He abierto la bodega. Les he dado los botes, la comida y el rumbo. A Amaro le he dado un golpe con el catalejo. Mañana seré la mujer más buscada del mar. Hoy he dormido bien.»' },
        { q: 'nar', t: 'Debajo hay un dibujo torpe: una isla con una torre y, encima, una gaviota.' }] }, premio: { oro: 800 } },
    { titulo: 'La mujer de las redes', diario: 'La isla del dibujo existe. Nadie roba allí. Voy a ir sin levantar la voz.',
      obj: { t: 'charla', sitio: 'refugio' },
      escena: { lineas: [
        { q: 'nar', t: 'Una anciana remienda redes delante de una casa muy pequeña. No levanta la vista.' },
        { q: 'isaura', t: 'Si vienes a robar, coge lo que quieras, pero las redes no, que aún no están. Si vienes de parte de Amaro, dile que sigo durmiendo bien.' },
        { q: 'rey', t: 'He leído tu cuaderno.' },
        { q: 'isaura', t: 'Entonces ya sabes que la leyenda es mentira. No hubo tesoro. Hubo trescientas personas y yo tardé doscientos doce días en preguntar qué llevaba. Esa cuenta no la pone nadie en las canciones.' },
        { q: 'isaura', t: 'Los hijos de aquella gente son ahora media flota pirata. Por eso me dejan harina. Y por eso Amaro no ha podido encontrarme: no hay un marinero que se lo diga.' }],
        opciones: [
          { texto: '«Entonces ya has pagado.»', marca: 'isaura_perdon', respuesta: [
            { q: 'isaura', t: 'No se paga. Se lleva. Pero gracias: pesa un poco menos cuando otro lo coge por el asa.' },
            { q: 'isaura', t: 'Amaro sabrá que has venido. Antes que él mandará a sus perros. Cuando los oigas ladrar, no huyas: son peores por la espalda.' }] },
          { texto: '«Doscientos doce días son muchos.»', marca: 'isaura_verdad', respuesta: [
            { q: 'isaura', t: 'Doscientos doce. Eres el primero que lo dice en voz alta. Los demás se quedan con el final, que es más bonito.' },
            { q: 'isaura', t: 'Me gusta la gente que sabe contar. Prepárate: Amaro mandará a sus perros. Cuando los oigas ladrar, no huyas: son peores por la espalda.' }] }] } },
    { titulo: 'Los perros de Lastre', diario: 'Lastre ha soltado al Perro y a la Cadena, sus dos barcos de presa. Si llegan a la isla de Isaura, se acabó.',
      obj: { t: 'naval', sitio: 'mar', nombre: 'el Perro y la Cadena', flota: ['saga_perro', 'saga_cadena', 'saga_sepulturero'], mult: 1.1 },
      escena: { lineas: [
        { q: 'nar', t: 'La Cadena se hunde arrastrada por su propia ancla. Del Perro queda la cabeza de bronce, que sigue ladrando un rato: era un silbato de vapor.' },
        { q: 'nar', t: 'Entre los papeles del capitán hay una carta. La letra es fina y cansada.' },
        { q: 'lastre', t: '«Rey: llevo treinta años diciendo que la busco para matarla. Ya no estoy seguro. Pero todo el mundo espera que lo haga, y uno acaba siendo lo que esperan. Ven tú. Terminemos.»' }] }, premio: { oro: 2500, hierro: 400 } },
    { titulo: 'El Juramento', diario: 'Amaro Lastre, almirante sin bandera, me espera con el Juramento, el barco que hizo construir para alcanzar a la Gaviota. Nunca la alcanzó.',
      obj: { t: 'naval', sitio: 'mar', nombre: 'el Juramento, de Amaro Lastre', flota: ['saga_juramento', 'saga_cadena', 'saga_sepulturero', 'saga_sepulturero'], mult: 1.15 },
      escena: { lineas: [
        { q: 'nar', t: 'El Juramento arde despacio. Amaro Lastre está sentado en cubierta, con el uniforme abrochado hasta arriba.' },
        { q: 'lastre', t: 'Mira la proa. La hice más afilada que la suya. Y las calderas, dobles. ¿Sabes qué le faltaba? Alguien a quien quisieran dejar pasar.' },
        { q: 'lastre', t: '¿Me vas a decir dónde está?' }],
        opciones: [
          { texto: 'Decirle la verdad: vive, y duerme bien', marca: 'lastre_verdad', respuesta: [
            { q: 'lastre', t: 'Duerme bien. Claro. Siempre pudo.' }, { q: 'lastre', t: 'Llévate mis cartas de navegación. Y dile que los dedos de Tadeo los siento yo cada mañana. No hace falta que conteste.' }] },
          { texto: 'Decirle que murió en paz hace años', marca: 'lastre_mentira', premio: { oro: 1500 }, respuesta: [
            { q: 'lastre', t: 'Mientes muy mal, rey. Pero es una mentira amable y me la quedo.' }, { q: 'lastre', t: 'Coge la caja fuerte. Donde voy no aceptan oro. Dicen.' }] }] }, premio: { oro: 6000, hierro: 1000 } },
    { titulo: 'La Gaviota Negra', diario: 'Isaura ha mandado recado con un pescador: «Trae pintura negra». Hay que volver a su isla.',
      obj: { t: 'charla', sitio: 'refugio' },
      escena: { lineas: [
        { q: 'nar', t: 'Detrás de la casa hay una cueva que sólo se ve con la marea en contra. Dentro, sobre maderos secos, duerme un barco negro y estrecho como un cuchillo.' },
        { q: 'isaura', t: 'Treinta años quitándole la sal. Pregúntame por qué, si no pensaba volver. No sé contestarte.' },
        { q: 'rey', t: 'Es más pequeña de lo que dicen.' },
        { q: 'isaura', t: 'Todas las leyendas lo son. No te lleva un ejército: cuatro amigos y poca comida. No la metas en el hielo, que la abre como una nuez. Y si te disparan, no contestes. Vete. Es lo único que sabe hacer, y lo hace mejor que nadie.' },
        { q: 'isaura', t: 'Falta decidir quién la lleva.', }],
        opciones: [
          { texto: '«Ven conmigo. Una vez más.»', marca: 'isaura_vuelve', respuesta: [
            { q: 'isaura', t: 'Mis rodillas dicen que no. Tráeme el catalejo, ése de la abolladura.' }, { q: 'nar', t: 'Aquella tarde, en todos los puertos libres, los viejos salen al muelle sin saber por qué. Una vela negra cruza el horizonte antes de que nadie pueda señalarla.' }] },
          { texto: '«Descansa. Yo la cuidaré.»', marca: 'isaura_descansa', premio: { oro: 5000 }, respuesta: [
            { q: 'isaura', t: 'Bien. Entonces llévate también esto: lo que me han ido dejando con la harina y nunca gasté. Cómprate un paraguas, que en cubierta chorrea.' }, { q: 'nar', t: 'Se queda en la playa hasta que la vela negra desaparece. Tarda muy poco.' }] }] }, premio: { oro: 2000 } },
  ],
  epilogos: [
    { si: 'isaura_vuelve', texto: 'Isaura Malamar lleva otra vez el timón. Los corsarios que la ven de lejos bajan la bandera un momento y miran a otro lado: tardan el doble en atacarte.' },
    { si: 'isaura_descansa', texto: 'Isaura sigue remendando redes. Cada otoño alguien deja en su playa un saco de harina y, ahora, también noticias tuyas.' },
  ],
};

const HIELO: Saga = {
  id: 'hielo', zona: 'Continente helado', titulo: 'El reino que no estaba', lema: 'Cuatro reinos se odian por algo que ninguno recuerda bien.',
  comoEmpieza: 'Pisa tierra en el continente helado del norte.',
  recompensa: 'La Capa de Nadie, armadura única que se ve puesta. Además, los guardias tardan más en reconocerte en cualquier infiltración y la nieve te frena menos.',
  pasos: [
    { titulo: 'Un hueco en el mapa', diario: 'Una mujer me ha hecho señales con un espejo desde la nieve. Lleva mapas a la espalda. Muchos.',
      obj: { t: 'charla', sitio: 'cerca' },
      escena: { lineas: [
        { q: 'ilse', t: 'No grites, no saques nada con filo y mira esto. Es un mapa del Trono de Escarcha. Éste es de los Clanes del Mamut. Éste, de la Aurora. Éste, del Colmillo. Ponlos juntos.' },
        { q: 'rey', t: 'No encajan. Falta un trozo en medio.' },
        { q: 'ilse', t: 'Falta un reino. Lo enseñé en la academia y a la semana mi casa ya no salía en el plano de la ciudad. Al mes no salía mi nombre en el registro. Me llamo Ilse Varga y, según el Trono, no he nacido.' },
        { q: 'ilse', t: 'Los cuatro dicen que los otros tres empezaron la guerra. Quiero saber qué hubo ahí. Pero yo no puedo entrar en ninguna ciudad, y un ejército sólo encontraría cenizas. Un hombre solo, con ropa de copista, quizá.' }] }, premio: { oro: 500 } },
    { titulo: 'El archivo de Escarcha', diario: 'Primero, el Trono de Escarcha: allí lo apuntan todo, hasta lo que quieren olvidar. Tengo que entrar sin soldados y a pie.',
      obj: { t: 'infiltra', sitio: 'ciudad:escarcha', disfraz: 'copista del Trono', guardias: 5, marcas: [
        { nombre: 'el archivo', texto: 'Mil estantes de decretos. En uno falta un tomo, y el polvo del hueco es mucho más fino que el de los lados: alguien lo quita y lo pone cada año.' },
        { nombre: 'la mesa del secretario', texto: 'Una carta a medio escribir: «Como cada invierno, el Trono paga a los Borradores su parte del pacto de los Cuatro. Rogamos discreción, también en la contabilidad».' },
        { nombre: 'la sala de mapas', texto: 'Un mapa viejo, raspado con cuchilla. A contraluz se lee un nombre: BRASAQUIETA.' }] },
      escena: { lineas: [
        { q: 'ilse', t: 'Brasaquieta. ¿Tú sabes lo que es encontrar una palabra que llevas once años buscando? Suena a chimenea encendida.' },
        { q: 'ilse', t: 'Y el pacto de los Cuatro. Se odian en público y pagan juntos en privado. Los Borradores son los que raspan los nombres. También raspan a la gente.' }] }, premio: { oro: 1500 } },
    { titulo: 'El colmillo de los juramentos', diario: 'Los Clanes del Mamut no escriben: tallan. Lo que juraron estará en hueso.',
      obj: { t: 'infiltra', sitio: 'ciudad:mamut', disfraz: 'tratante de pieles', guardias: 6, marcas: [
        { nombre: 'el colmillo tallado', texto: 'Un colmillo enorme cuenta la historia del clan. Hacia el final hay una banda lijada. Con los dedos aún se nota: cinco figuras alrededor de un fuego. Hoy sólo cuentan cuatro.' },
        { nombre: 'la tienda de la anciana', texto: 'Una anciana ciega te coge la mano. «No eres tratante: hueles a ciudad. Mi madre me cantaba una nana de Brasaquieta. Prohibieron la letra. La música no supieron cómo.»' }] },
      escena: { lineas: [
        { q: 'chaman', t: 'Te he seguido hasta la nieve, no te asustes. Con noventa años ya no me vigila nadie. Eran un reino pequeño, sobre unas aguas calientes. No tenían ejército. En invierno abrían las puertas a los cuatro.' },
        { q: 'chaman', t: 'Un año el frío fue tan malo que los cuatro quisieron el fuego para ellos solos. Ninguno quiso ser el primero. Así que fueron juntos.' }],
        opciones: [
          { texto: 'Pedirle que cante la nana', marca: 'nana', respuesta: [{ q: 'chaman', t: 'Hace setenta años que nadie me lo pide.' }, { q: 'nar', t: 'Canta bajito, sin letra. No se te olvidará. Quizá sirva para que alguien te crea.' }] },
          { texto: 'Pedirle nombres', marca: 'nombres', premio: { oro: 600 }, respuesta: [{ q: 'chaman', t: 'Los nombres los raspan primero. Toma esto: una moneda suya. Vale más de lo que pesa, y pesa bastante.' }] }] } },
    { titulo: 'Los que borran', diario: 'Los Borradores saben que pregunto. Han acampado en mi camino, y no llevan insignia de ningún reino. O llevan las cuatro.',
      obj: { t: 'caza', sitio: 'fuera:mamut', nombre: 'los Borradores', guardia: ['lancero_escarcha', 'hachero_mamut', 'guardian_aurora', 'ballestero_colmillo', 'mago_escarcha', 'jabalinero_mamut'], mult: 1.1 },
      escena: { lineas: [
        { q: 'nar', t: 'Soldados de los cuatro reinos en la misma tienda, comiendo del mismo plato. En sus bolsas, cuchillas de raspar, un frasco de tinta y una lista. El último nombre es el tuyo, aún sin tachar.' },
        { q: 'ilse', t: 'Mira la fecha del siguiente encargo: «Presa número cinco. Custodia de la Horda del Colmillo». No es un número de celda. Es una persona. Es la quinta parte del pacto.' }] }, premio: { oro: 2000, hierro: 300 } },
    { titulo: 'Lo que leyó la Aurora', diario: 'La Teocracia de la Aurora lo vio todo en el cielo, o eso dice. Su observatorio guarda lo que leyeron aquella noche.',
      obj: { t: 'infiltra', sitio: 'ciudad:aurora', disfraz: 'novicio de la Aurora', guardias: 7, marcas: [
        { nombre: 'el observatorio', texto: 'El cuaderno de aquella noche: «El cielo no dijo nada. El Consejo nos pidió que dijera algo. Lo escribimos nosotros».' },
        { nombre: 'el confesionario', texto: 'Alguien ha rascado en la madera, desde el lado del que escucha: «Yo di la señal. Cenit».' },
        { nombre: 'la vitrina de reliquias', texto: 'Una reliquia sin cartel: la llave de unas puertas grandes. Está gastada por el uso, no por los años. Se abrían a menudo.' }] },
      escena: { lineas: [
        { q: 'vidente', t: 'Sabía que vendría alguien. No por la aurora: porque llevo cincuenta años esperando que venga. Yo era un niño y tenía buena voz. Me pusieron en la torre y me dijeron: cuando veas humo, canta. Cantar era la señal.' },
        { q: 'vidente', t: 'Dime una cosa, y luego llama a los guardias o no. ¿Queda alguien?' }],
        opciones: [
          { texto: '«Una. Y voy a buscarla.»', marca: 'cenit_verdad', respuesta: [{ q: 'vidente', t: 'Entonces toma mi túnica de vigía: en el Colmillo nadie para a un vigía de la Aurora. Dile que… no. No le digas nada. Que salga, y ya está.' }] },
          { texto: '«Eras un niño.»', marca: 'cenit_consuelo', respuesta: [{ q: 'vidente', t: 'Lo fui un día más. Al siguiente ya no.' }, { q: 'vidente', t: 'Toma mi túnica de vigía. En el Colmillo nadie para a un vigía de la Aurora.' }] }] }, premio: { oro: 2000 } },
    { titulo: 'La presa número cinco', diario: 'La Horda del Colmillo Blanco guarda a la última de Brasaquieta. Entrar es la mitad del trabajo. Hay que salir.',
      obj: { t: 'infiltra', sitio: 'ciudad:colmillo', disfraz: 'vigía de la Aurora', guardias: 8, marcas: [
        { nombre: 'las perreras', texto: 'Los lobos gigantes te huelen, y no ladran. Uno mueve el rabo. Alguien les ha enseñado a querer a los desconocidos.' },
        { nombre: 'el puesto del carcelero', texto: 'El registro de la celda: «Años cumplidos aquí: cincuenta. Delito: ninguno. Motivo de custodia: recuerda».' },
        { nombre: 'la celda del fondo', texto: '«Llegas tarde», dice una voz. «Pero no mucho. Coge a los cachorros, que vienen con nosotros.»' }] },
      escena: { lineas: [
        { q: 'cinco', t: 'Me llamo Brasa. Es un nombre muy corriente en mi pueblo. Aquí decían «Cinco». Los cuatro acordaron no matar a la última: si uno rompía el pacto, los otros la enseñarían. Llevo cincuenta años siendo una amenaza educada.' },
        { q: 'cinco', t: '¿Sabes qué es lo peor? Que los guardias eran amables. La gente amable hace cosas horribles si se las reparten bien.' },
        { q: 'cinco', t: 'Esa música que silbas… ¿Quién te la ha enseñado? No, no me lo digas. Sigue.', si: 'nana' }] }, premio: { oro: 3000 } },
    { titulo: 'El Quinto Sello', diario: 'El jefe de los Borradores viene en persona. Lleva el quinto sello del pacto, el que los otros cuatro dicen que no existe.',
      obj: { t: 'caza', sitio: 'fuera:colmillo', nombre: 'el Quinto Sello', guardia: ['jinete_lobo', 'jinete_oso', 'golem_hielo', 'mago_escarcha', 'ballestero_colmillo', 'vidente_aurora', 'saqueador_colmillo'], mult: 1.1, jefe: { tipo: 'golem_hielo', nombre: 'El Quinto Sello', mult: 1.7, aguante: 1.4 } },
      escena: { lineas: [
        { q: 'borrador', t: '¿Crees que protegemos a los reyes? Los reyes no se acuerdan. Protegemos el odio. Cuatro reinos que se odian por una mentira siguen siendo cuatro reinos. Si saben lo que hicieron juntos, no serán ninguno.' },
        { q: 'nar', t: 'Se quita la máscara antes de caer. Debajo no hay rostro que reconocer: se borró a sí mismo de todos los retratos hace tiempo.' }] }, premio: { oro: 4000, hierro: 800 } },
    { titulo: 'Escribirlo o no', diario: 'Ilse y Brasa me esperan con un mapa nuevo sobre la mesa. Falta poner un nombre. O dejar el hueco.',
      obj: { t: 'charla', sitio: 'cerca' },
      escena: { lineas: [
        { q: 'ilse', t: 'Tengo la pluma mojada. Si lo escribo, mañana lo sabrán los cuatro. Puede que dejen de pelear entre ellos. Puede que empiecen de verdad.' },
        { q: 'cinco', t: 'Yo ya he recordado por todos bastante tiempo. Decide tú. Pero decide sabiendo que las aguas siguen calientes. Fui a verlas.' }],
        opciones: [
          { texto: 'Escribir Brasaquieta en el mapa', marca: 'hielo_verdad', respuesta: [
            { q: 'nar', t: 'La copia corre de mano en mano. En Escarcha dimite un secretario. En los Clanes, una anciana canta con letra. No llega la paz, pero por primera vez alguien pide perdón y no sabe a quién.' }, { q: 'cinco', t: 'A mí. Que me lo pidan a mí. Tengo tiempo.' }] },
          { texto: 'Guardar el secreto y que lo sepan los cuatro reyes', marca: 'hielo_secreto', premio: { oro: 9000 }, respuesta: [
            { q: 'nar', t: 'Cuatro cartas iguales, cuatro sobres sin remite. A la semana llegan cuatro cofres de oro, también sin remite.' }, { q: 'ilse', t: 'Es mucho dinero. No me mires así: yo también lo he contado. Dejaré el hueco. Pero lo dejaré del tamaño exacto.' }] }] }, premio: { oro: 3000 } },
  ],
  epilogos: [
    { si: 'hielo_verdad', texto: 'Brasaquieta vuelve a salir en los mapas. Brasa ha abierto las puertas de las aguas calientes. Dice que en invierno las dejará sin echar la llave.' },
    { si: 'hielo_secreto', texto: 'El hueco sigue en los mapas, del tamaño exacto. Cuatro reyes duermen mal y tú guardas la razón en un cajón.' },
  ],
};

const TOPO: Saga = {
  id: 'topo', zona: 'Cuevas del sur', titulo: 'La armadura vacía', lema: 'Nadie ha visto parpadear al Emperador.',
  comoEmpieza: 'Baja a las cuevas del sur.',
  recompensa: 'La Armadura Vacía, armadura única con ratón incluido. Y la gratitud (o el miedo) de los de abajo: el tributo por la tregua del Imperio Topo te sale mucho más barato para siempre.',
  pasos: [
    { titulo: 'Un comerciante de luz', diario: 'Alguien ha dejado una fila de velas en un túnel, cada una con su precio. La última dice: «Pregunte al fondo».',
      obj: { t: 'charla', sitio: 'fuera:3' },
      escena: { lineas: [
        { q: 'rezongo', t: 'Quieto, quieto, que pisas mercancía. ¿Qué miras? Hocico de topo, escamas de lagarto y antenas de hormiga. Aquí abajo somos todos así, y a ti te falta casi todo. Rezongo, para servirte y cobrarte. Vendo velas. Aquí abajo la luz es contrabando desde hace nueve años.' },
        { q: 'rey', t: '¿Los topos necesitáis luz?' },
        { q: 'rezongo', t: 'Para excavar, no. Para mirar, sí. Desde que el Emperador prohibió las lámparas en la Ciudadela, nadie le ha visto la cara. Da órdenes por boca de la Voz. Mi primo le limpiaba la corona. Dijo que una noche se la puso y no pesaba lo que tenía que pesar. No hay más primo.' },
        { q: 'rezongo', t: 'Tú eres alto, feo y de arriba. Con barro, una capucha y dos alambres por antenas pasas por excavador de los que han picado demasiado. ¿Te interesa saber algo que vale un imperio? Yo pongo las velas.' }] }, premio: { oro: 500 } },
    { titulo: 'Turno de noche', diario: 'En los fortines de fuera trabajan excavadores que han visto pasar cosas hacia la capital. Entraré solo, cubierto de barro, con el turno de noche.',
      obj: { t: 'infiltra', sitio: 'pueblo:3', disfraz: 'excavador', guardias: 5, marcas: [
        { nombre: 'el tablón de turnos', texto: 'Los turnos se han doblado tres veces en nueve años. Todas las órdenes llevan el sello del Emperador. En todas, el sello está torcido igual, como si lo pusiera siempre la misma mano, con prisa.' },
        { nombre: 'el comedor', texto: 'Un excavador se duerme sobre la sopa. «Mi abuelo conoció al Emperador», murmura. «Decía chistes malos. ¿Tú te acuerdas de cuando mandaba alguien que decía chistes?»' }] },
      escena: { lineas: [
        { q: 'obrero', t: 'Oye, el nuevo. No sabes picar. Coges el pico como quien coge una espada. No voy a decir nada, porque hace nueve años que no decimos nada y se nos da muy bien.' },
        { q: 'obrero', t: 'Pero si buscas la verdad, no la busques entre los capitanes. Pregunta a las obreras. Ellas cargan con todo. También cargaron con aquella caja, tan larga, la noche que apagaron las lámparas.' }] }, premio: { oro: 1500 } },
    { titulo: 'Los Cobradores de Luz', diario: 'La Voz ha mandado a los Cobradores de Luz a por Rezongo y sus velas. Si lo cogen, me quedo a oscuras en todos los sentidos.',
      obj: { t: 'caza', sitio: 'fuera:2', nombre: 'los Cobradores de Luz', guardia: ['lancero_topo', 'lancero_topo', 'escupidor_topo', 'excavador_topo', 'escupidor_topo', 'guardia_topo'], mult: 1.1 },
      escena: { lineas: [
        { q: 'rezongo', t: 'Tres velas rotas, dos dobladas y un susto. Te lo descuento de la amistad.' },
        { q: 'rezongo', t: 'Mira qué llevaban: un permiso para «trasladar a la Madre Cuatromil al silencio». Es la reina de obreras más vieja del Imperio. Ha dado a luz a cuatro mil obreras y se acuerda del nombre de todas. Si la callan a ella, se calla el Imperio.' }] }, premio: { oro: 2000, hierro: 300 } },
    { titulo: 'Cuatro mil nombres', diario: 'Madre Cuatromil está escondida cerca de uno de los fortines del segundo anillo. Rezongo ha marcado el túnel con cera.',
      obj: { t: 'charla', sitio: 'fuera:2' },
      escena: { lineas: [
        { q: 'madre', t: 'Pasa, hijo. No te conozco, luego no eres mío, luego puedo hablar contigo sin ponerte en peligro. Siéntate en la número doce, que no le importa.' },
        { q: 'madre', t: 'El Emperador murió hace nueve años. De viejo, durmiendo, después de contar un chiste malísimo. Mis hijas llevaron la caja. La Voz les pidió un día de silencio, para el luto. Luego otro. Ya van nueve años de luto.' },
        { q: 'rey', t: '¿Y quién se sienta en el trono?' },
        { q: 'madre', t: 'Una armadura. A veces se mete alguien dentro cuando hay que pelear. Si le das miedo a la gente suficiente rato, no miran por la rendija.' }],
        opciones: [
          { texto: 'Prometerle que se sabrá', marca: 'madre_promesa', respuesta: [{ q: 'madre', t: 'No prometas tan deprisa. Prométeme sólo que mirarás por la rendija. Lo demás viene detrás.' }] },
          { texto: 'Preguntar por el chiste', marca: 'chiste', respuesta: [{ q: 'madre', t: '«¿Qué le dice un túnel a otro? Nada, porque no se han visto.»' }, { q: 'nar', t: 'Es realmente malo. Las cuatro mil obreras del túnel se ríen a la vez, muy bajito.' }] }] } },
    { titulo: 'La costurera de quitina', diario: 'En el primer anillo le hacen las reparaciones a la armadura del Emperador. Quien la remienda sabe lo que hay dentro.',
      obj: { t: 'infiltra', sitio: 'pueblo:1', disfraz: 'mozo de los talleres', guardias: 7, marcas: [
        { nombre: 'el taller de quitina', texto: 'Las medidas del Emperador, de los últimos nueve años. Cambian en cada batalla: ancho, estrecho, bajo, altísimo. Junto a una pone: «Este mes, relleno de paja».' },
        { nombre: 'el almacén de lámparas', texto: 'Miles de lámparas confiscadas, limpias y con aceite. Alguien las cuida. Alguien espera poder devolverlas.' },
        { nombre: 'la caja larga', texto: 'Está aquí, detrás de unos rollos de tela, con flores de hongo frescas. En la tapa han grabado con mucho cuidado: «No se han visto».' }] },
      escena: { lineas: [
        { q: 'nar', t: 'Al salir, una mano pequeña te mete algo en el bolsillo: una mecha larguísima y una nota. «Las lámparas del salón del trono siguen puestas. Sólo están apagadas. — La costurera».' },
        { q: 'rezongo', t: 'Una mecha, mis velas y la Ciudadela a oscuras. ¿Sabes qué va a pasar si se encienden todas a la vez? Yo tampoco. Por eso me tiemblan las patas.' }] }, premio: { oro: 3000 } },
    { titulo: 'La Ciudadela a oscuras', diario: 'Hay que entrar en la Ciudadela de Hondura, poner la mecha en tres sitios y salir. Sin soldados. Sin ruido. Sin tropezar.',
      obj: { t: 'infiltra', sitio: 'capital', disfraz: 'encendedor de lámparas jubilado', guardias: 9, marcas: [
        { nombre: 'la lámpara de la puerta', texto: 'Pones la mecha. Un guardia pasa a dos pasos, se detiene y dice al aire: «Yo no he visto nada. Ojalá lo vea pronto». Y sigue.' },
        { nombre: 'la lámpara de los pasillos', texto: 'Detrás de una puerta, la Voz ensaya: la grave para condenar, la suave para perdonar. Perdona peor.' },
        { nombre: 'el salón del trono', texto: 'El Emperador está sentado. Te acercas. Miras por la rendija del yelmo. Dentro hay paja, una escoba y un nido de ratones muy cómodo.' }] },
      escena: { lineas: [
        { q: 'nar', t: 'La mecha corre. Por primera vez en nueve años, la Ciudadela se enciende entera. Miles de ojos parpadean, y todos miran al trono al mismo tiempo. Un ratón sale por el cuello de la armadura.' },
        { q: 'voz', t: '¡APAGAD ESO! ¡El Emperador ordena…! ¡El Emperador…!' }, { q: 'nar', t: 'Nadie se mueve. La Voz escapa por un túnel lateral, con los últimos que aún cobran por creerle.' }] }, premio: { oro: 5000 } },
    { titulo: 'La Voz sin nadie', diario: 'La Voz ha huido hacia los fortines de fuera con su guardia. Se ha llevado la maza del Emperador y muy poca dignidad.',
      obj: { t: 'caza', sitio: 'fuera:3', nombre: 'la Voz del Emperador', guardia: ['guardia_topo', 'guardia_topo', 'escupidor_topo', 'escupidor_topo', 'lancero_topo', 'lancero_topo', 'excavador_topo'], mult: 1, jefe: { tipo: 'guardia_topo', nombre: 'La Voz del Emperador', mult: 1.3, aguante: 1.8 } },
      escena: { lineas: [
        { q: 'voz', t: '¿Sabes por qué lo hice? Porque la mañana que murió bajé a decírselo a todos, y todos me miraban esperando que les dijera qué hacer. Y se lo dije. Sólo eso. Era tan fácil.' },
        { q: 'voz', t: 'El segundo día ya no supe cómo parar.' }] }, premio: { oro: 4000, hierro: 800 } },
    { titulo: 'Quién enciende la próxima', diario: 'Madre Cuatromil y Rezongo me esperan. Hay un trono libre y demasiada gente que sabe obedecer.',
      obj: { t: 'charla', sitio: 'fuera:3' },
      escena: { lam: 3, lineas: [
        { q: 'madre', t: 'Los fortines siguen con sus capitanes, que tardarán en fiarse de ti. Pero los de abajo te escuchan. Es una cosa peligrosa que te escuchen. Mira cómo acabó el último.' },
        { q: 'rezongo', t: 'Yo sólo digo que hay miles de lámparas y alguien tiene que venderlas. Devolverlas, quería decir. Qué cosas digo.' }],
        opciones: [
          { texto: 'Contarlo todo y devolver las lámparas', marca: 'topo_verdad', lam: 7, respuesta: [
            { q: 'nar', t: 'Se reparten una por una, con el nombre de su dueño. Tardan once días. En el entierro del Emperador alguien cuenta el chiste del túnel. Se ríen hasta los guardias.' }, { q: 'madre', t: 'Cuando quieras pasar, pasa. Los capitanes te cobrarán algo, por orgullo. Será poco.' }] },
          { texto: 'Quedarte con el secreto de la caja fuerte de la Voz', marca: 'topo_oro', lam: 0, premio: { oro: 12000 }, respuesta: [
            { q: 'nar', t: 'Nueve años de multas por encender velas. Pesa mucho. Rezongo te ayuda a cargarlo sin decir nada, que en él es decir bastante.' }, { q: 'madre', t: 'Es tuyo si lo quieres. Pero no me pidas que me siente a tu lado en la fiesta.' }] }] }, premio: { oro: 3000 } },
  ],
  epilogos: [
    { si: 'topo_verdad', texto: 'Los túneles tienen luz otra vez. Los fortines aún defienden sus murallas, pero la tregua te cuesta la quinta parte: los de abajo recuerdan quién miró por la rendija.' },
    { si: 'topo_oro', texto: 'La caja de la Voz descansa en tu tesoro. Los capitanes topo saben lo que sabes, y la tregua te cuesta la mitad. Nadie te cuenta chistes.' },
  ],
};

export const SAGAS: Record<IdSaga, Saga> = { mar: MAR, hielo: HIELO, topo: TOPO };
