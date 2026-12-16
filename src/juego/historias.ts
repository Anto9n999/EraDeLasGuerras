/** v0.99.116: MODOS HISTORIA. Cinco historias largas, una con cada reino no hostil, con capítulos, decisiones y giros.
 *  Cada capítulo pide algo jugable (crecer, entrenar tropas, rechazar hordas, viajar con el Rey, entregar recursos,
 *  firmar tratados, aguantar una vigilia…) y deja un premio. Al final de cada historia el Rey se casa con su
 *  protagonista: una ESPOSA con bonificaciones para todo el mandato. Una de ellas es la Reina (bono entero); las demás
 *  son consortes (un tercio del bono). Las decisiones cambian el final y la bonificación. Lógica pura (sin DOM). */
import type { Recurso } from './economia';

export type IdHist = 'marfil' | 'escudo' | 'ambar' | 'vapor' | 'jade';
export const IDS: IdHist[] = ['marfil', 'escudo', 'ambar', 'vapor', 'jade'];
export type Rec = Partial<Record<Recurso, number>>;
export interface Opcion { texto: string; efecto: string; rel?: number; rec?: Rec }
export type Obj =
  | { t: 'pob'; n: number } | { t: 'soldados'; n: number } | { t: 'edificio'; tipo: string; nombre: string; n: number }
  | { t: 'rel'; n: number } | { t: 'pacto'; alianza?: boolean } | { t: 'hordas'; n: number } | { t: 'abatidos'; n: number }
  | { t: 'entregar'; rec: Rec } | { t: 'aguantar'; seg: number; soldados?: number } | { t: 'era'; n: number } | { t: 'visita' }
  | { t: 'decidir'; a: Opcion; b: Opcion };
export interface Capitulo { titulo: string; texto: string; obj: Obj; premio?: Rec }
export interface Bono { prod?: number; oro?: number; comida?: number; ataque?: number; animo?: number; consumo?: number }
/** Los 5 finales: las 4 combinaciones de las dos grandes decisiones y el final trágico (si el reino se vuelve hostil a mitad
 *  de la historia). Sólo 3 de los 5 acaban en boda; los otros dejan un legado menor (o nada, el trágico). */
export type IdFinal = 'aa' | 'ab' | 'ba' | 'bb' | 'tragico';
export const FINALES: IdFinal[] = ['aa', 'ab', 'ba', 'bb', 'tragico'];
export interface Final { titulo: string; texto: string; esposa: boolean; bono: Bono }
export interface Historia { id: IdHist; imperio: string; titulo: string; resumen: string; relMin: number; caps: Capitulo[]; dama: { nombre: string; titulo: string; retrato: string }; finales: Record<IdFinal, Final> }

export const HISTORIAS: Record<IdHist, Historia> = {
  marfil: {
    id: 'marfil', imperio: 'marfil', titulo: 'La Torre Blanca', relMin: -10,
    resumen: 'La princesa guerrera de Marfil ha desaparecido en la frontera. Alguien de su propia sangre la ha vendido.',
    dama: { nombre: 'Ysara de Marfil', titulo: 'la Princesa de la Lanza', retrato: '⚔️' },
    caps: [
      { titulo: 'Un estandarte en la niebla', texto: 'Un jinete de Marfil cae del caballo a las puertas de tu ciudad, con una flecha de hueso en el hombro. «La princesa Ysara… desaparecida cazando en la frontera. El rey Aldric no confía en extraños, pero no le quedan amigos.» Demuestra que tienes con qué ayudar.', obj: { t: 'soldados', n: 8 }, premio: { oro: 60 } },
      { titulo: 'El rastro del colmillo', texto: 'Tus batidores encuentran huellas de garras draconianas y un broche de marfil partido en dos. Los saurios no capturan princesas por azar: alguien les dijo por dónde cazaba. Limpia la frontera y que hablen los prisioneros.', obj: { t: 'abatidos', n: 25 }, premio: { hierro: 40 } },
      { titulo: 'La prisionera', texto: 'Al amanecer, una mujer cubierta de barro llama a tus puertas con una espada robada. Es Ysara: escapó sola. «Mi hermano Corvan me vendió a los draconianos a cambio de la corona. Si vuelvo, me matará antes de que hable.» Tu consejo duda. Ella te mira a los ojos.', obj: { t: 'decidir', a: { texto: 'Creerla y darle asilo', efecto: 'Marfil se ofende (relación −10), pero Ysara jura lealtad a tu estandarte.', rel: -10 }, b: { texto: 'Devolverla a su padre con escolta', efecto: 'El rey Aldric te lo agradece (relación +15). Ysara acepta, con el ceño fruncido.', rel: 15 } } },
      { titulo: 'Muros que no caen', texto: 'Los draconianos saben dónde está Ysara y no piensan dejarla hablar. Sus tambores retumban más allá del bosque. Ella pide una lanza y un sitio en la muralla.', obj: { t: 'hordas', n: 2 }, premio: { piedra: 80, oro: 60 } },
      { titulo: 'La corte de marfil', texto: 'El viejo rey Aldric quiere conocer al soberano que protegió a su hija. Pero en Marfilia también está Corvan, sonriendo demasiado. Ve con tu Rey en persona a la capital de Marfil.', obj: { t: 'visita' }, premio: { oro: 100 } },
      { titulo: 'El duelo de honor', texto: 'Corvan te acusa ante la corte de haber secuestrado a su hermana. La ley de Marfil lo resuelve a espada. Ysara luchará como tu campeona, pero necesita testigos que no estén comprados por su hermano… y una espada digna.', obj: { t: 'entregar', rec: { oro: 200, hierro: 80 } }, premio: { acero: 10 } },
      { titulo: 'La espada en la garganta', texto: 'La espada de Ysara rompe la de Corvan al tercer golpe. Él cae de rodillas en el patio de armas y suplica. Toda la corte te mira a ti: Ysara luchó en tu nombre, así que la sentencia es tuya.', obj: { t: 'decidir', a: { texto: 'Perdonarlo y desterrarlo', efecto: 'Corvan huye al Imperio Draconiano. La corte respira; Ysara no dice nada.' }, b: { texto: 'Exigir su cabeza', efecto: 'La ley de Marfil se cumple. Nadie volverá a dudar de ti… ni a quererte del todo.', rel: -5 } } },
      { titulo: 'La Torre Blanca', texto: 'El viejo rey Aldric está cansado y la corona de Marfil pesa. Lo que pase ahora con Ysara depende de lo que hayas hecho… y de que su pueblo te aprecie de verdad.', obj: { t: 'rel', n: 60 } },
    ],
    finales: {
      aa: { titulo: 'La lanza y la misericordia', esposa: true, bono: { ataque: 0.12, animo: 3 }, texto: 'Ysara, que te debe la vida y vio cómo perdonabas a quien la vendió, se casa contigo en la Torre Blanca. Tus soldados la siguen sin dudar y el pueblo canta que su Reina es valiente y su Rey, justo.' },
      ab: { titulo: 'La Reina de Hierro', esposa: true, bono: { ataque: 0.2 }, texto: 'Ysara se casa contigo con la armadura puesta. Os une la sangre derramada: juntos sois temidos en todos los reinos, y tus ejércitos golpean como un martillo.' },
      ba: { titulo: 'La paz de dos coronas', esposa: true, bono: { ataque: 0.08, oro: 0.08, animo: 1 }, texto: 'La boda une Marfil y tu reino con una paz que nadie esperaba. Ysara trae su lanza… y las rutas de marfil de su padre.' },
      bb: { titulo: 'Reina por derecho propio', esposa: false, bono: { ataque: 0.06 }, texto: 'Aldric abdica y Ysara se corona Reina de Marfil. Te agradece todo, pero una reina no se casa con otro rey: os une un juramento de armas. Sus lanceros acudirán siempre a tu llamada.' },
      tragico: { titulo: 'Las escamas sobre el marfil', esposa: false, bono: {}, texto: 'Marfil te dio la espalda y Corvan aprovechó el caos: Ysara fue entregada de nuevo a los draconianos. Nadie volvió a verla.' },
    },
  },
  escudo: {
    id: 'escudo', imperio: 'escudo', titulo: 'El Juramento Roto', relMin: -10,
    resumen: 'Una caballera expulsada de la Orden del Escudo por negarse a quemar una aldea busca dónde servir.',
    dama: { nombre: 'Dama Elowen', titulo: 'la del Escudo Negro', retrato: '🛡️' },
    caps: [
      { titulo: 'La caballera sin orden', texto: 'Dama Elowen llega sola, con el escudo pintado de negro: la Orden del Escudo la expulsó por negarse a quemar una aldea rebelde. «Sé mandar soldados. Dadme un cuartel y os daré un ejército.»', obj: { t: 'edificio', tipo: 'cuartel', nombre: 'Cuartel', n: 1 }, premio: { oro: 50 } },
      { titulo: 'Disciplina', texto: 'Elowen entrena a tus reclutas al alba, bajo la lluvia, hasta que dejan de quejarse. «Quince buenos valen más que cien asustados.»', obj: { t: 'soldados', n: 15 }, premio: { hierro: 50 } },
      { titulo: 'La aldea que no ardió', texto: 'Una larga fila de carros aparece por el camino: son los vecinos de la aldea que Elowen salvó. No tienen a dónde ir. Haz sitio para ellos.', obj: { t: 'pob', n: 80 }, premio: { comida: 120 } },
      { titulo: 'El gran maestre', texto: 'Llega un heraldo de la Orden con un pergamino lacrado: el gran maestre exige que entregues a Elowen para juzgarla por desobediencia. Ella no dice nada; sólo deja su espada sobre tu mesa.', obj: { t: 'decidir', a: { texto: 'Protegerla aunque enfade a la Orden', efecto: 'La Orden se indigna (relación −20). Elowen no lo olvidará jamás.', rel: -20 }, b: { texto: 'Mediar pagando su multa', efecto: 'Pagas 150 de oro; la Orden acepta (relación +10) y Elowen queda libre, aunque herida en su orgullo.', rel: 10, rec: { oro: 150 } } } },
      { titulo: 'Prueba de fuego', texto: 'El gran maestre envía observadores: quiere ver si tu ciudad es digna de una caballera del Escudo. Que vean cómo resiste tu muralla.', obj: { t: 'hordas', n: 3 }, premio: { piedra: 100, oro: 80 } },
      { titulo: 'Un juramento nuevo', texto: 'Los observadores informan bien de ti. La Orden está dispuesta a pactar: si firmas un tratado con ellos, retirarán la acusación contra Elowen para siempre.', obj: { t: 'pacto' }, premio: { oro: 120 } },
      { titulo: 'El escudo vacante', texto: 'El viejo gran maestre muere. Los caballeros, avergonzados, ofrecen a Elowen volver… como Gran Maestre de la Orden. Ella te pregunta qué debe hacer. Por primera vez, le tiembla la voz.', obj: { t: 'decidir', a: { texto: 'Animarla a reformar la Orden', efecto: 'Elowen acepta el cargo. La Orden te lo agradece (relación +15).', rel: 15 }, b: { texto: 'Pedirle que se quede contigo', efecto: 'Elowen rechaza el cargo. Los caballeros lo entienden… a regañadientes.', rel: -5 } } },
      { titulo: 'Vigilia de armas', texto: 'En el Escudo, todo juramento importante —una investidura o una boda— se sella velando armas con la guardia formada. Diez minutos sin bajar la lanza.', obj: { t: 'aguantar', seg: 600, soldados: 25 } },
    ],
    finales: {
      aa: { titulo: 'La Gran Maestre', esposa: false, bono: { ataque: 0.06, consumo: -0.04 }, texto: 'Elowen jura como Gran Maestre y la Orden vuelve a proteger a los débiles. No será tu esposa, pero el Escudo velará siempre por tu reino.' },
      ab: { titulo: 'La espada fiel', esposa: true, bono: { ataque: 0.16, consumo: -0.08 }, texto: 'Elowen, a quien protegiste contra todos, renuncia a la Orden y se casa contigo al terminar la vigilia. Tus tropas comen menos y luchan más: ella no tolera el despilfarro.' },
      ba: { titulo: 'La mediadora', esposa: true, bono: { ataque: 0.08, prod: 0.08, consumo: -0.06 }, texto: 'Elowen vuelve a la Orden el tiempo justo para reformarla, y luego regresa a tu lado para casarse contigo. Organiza tus almacenes y tus cuarteles con disciplina de caballera.' },
      bb: { titulo: 'Escudo y corona', esposa: true, bono: { ataque: 0.1, animo: 2, consumo: -0.1 }, texto: 'Elowen deja el escudo negro colgado en tu salón del trono y se casa contigo. Los caballeros de la Orden vienen a la boda: es la primera vez que sonríen en años.' },
      tragico: { titulo: 'El juicio del Escudo', esposa: false, bono: {}, texto: 'La Orden se volvió contra ti y capturó a Elowen en un camino. La juzgaron por desobediencia. Su escudo negro apareció colgado en las puertas de tu ciudad.' },
    },
  },
  ambar: {
    id: 'ambar', imperio: 'ambar', titulo: 'La Heredera del Ámbar', relMin: -10,
    resumen: 'El padre de una heredera mercante murió en un naufragio demasiado oportuno. Su fortuna ha desaparecido.',
    dama: { nombre: 'Calista Vell', titulo: 'la Heredera del Ámbar', retrato: '🪙' },
    caps: [
      { titulo: 'Un contrato extraño', texto: 'Un mensajero de la Liga del Ámbar te ofrece oro por «acoger discretamente» a Calista Vell, heredera de una casa arruinada. Calista llega con un baúl de libros de cuentas y ninguna intención de ser discreta. Necesita un mercado donde volver a empezar.', obj: { t: 'edificio', tipo: 'mercado', nombre: 'Mercado', n: 1 }, premio: { oro: 80 } },
      { titulo: 'Libros de cuentas', texto: 'Calista extiende los libros de su padre sobre tu mesa. «Faltan mil barriles de ámbar. Nadie pierde mil barriles en un naufragio.» Paga a contables y a un viejo marinero que dice haberlo visto todo.', obj: { t: 'entregar', rec: { oro: 150 } }, premio: { madera: 120 } },
      { titulo: 'La caravana fantasma', texto: 'El marinero habla de una caravana que salió de noche de Puerto Ámbar el día del naufragio. Para seguirla necesitas abrir tus caminos a la Liga: firma un tratado con ellos.', obj: { t: 'pacto' }, premio: { oro: 120 } },
      { titulo: 'El socio', texto: 'La caravana lleva el sello del consejero Mordaunt, el hombre más rico de la Liga y socio del padre de Calista. Tienes pruebas suficientes para hundirlo… o para hacerle pagar en silencio.', obj: { t: 'decidir', a: { texto: 'Denunciarlo ante el consejo de la Liga', efecto: 'Escándalo en la Liga (relación −15), pero se hace justicia y Calista recupera su nombre.', rel: -15 }, b: { texto: 'Chantajearlo en secreto', efecto: 'Mordaunt paga 300 de oro por tu silencio. Calista sonríe: ha aprendido rápido.', rec: { oro: -300 } } } },
      { titulo: 'Ciudad de mercaderes', texto: 'Con Mordaunt fuera de juego, los comerciantes de Calista se mudan a tu reino. Necesitan clientes: haz crecer la ciudad.', obj: { t: 'pob', n: 150 }, premio: { oro: 150 } },
      { titulo: 'La subasta', texto: 'Los barcos de la casa Vell salen a subasta. Si los compras tú, Calista podrá devolver la vida a la flota de su padre… con tu bandera en las velas.', obj: { t: 'entregar', rec: { oro: 400, madera: 150 } }, premio: { cobre: 40 } },
      { titulo: 'Un asiento en el consejo', texto: 'La Liga, impresionada, ofrece a Calista el asiento de Mordaunt en el consejo: la mujer más poderosa del comercio a los veinticinco años. Pero tendría que vivir en Puerto Ámbar.', obj: { t: 'decidir', a: { texto: 'Animarla a aceptar el asiento', efecto: 'La Liga celebra su nombramiento (relación +15).', rel: 15 }, b: { texto: 'Pedirle que se quede en tu reino', efecto: 'Calista rechaza el asiento. Hay quien en la Liga no lo perdona.', rel: -5 } } },
      { titulo: 'Un brindis de ámbar', texto: 'Calista te invita a cenar en la cubierta del barco de su padre. «Mi familia siempre cerró sus mejores tratos con un brindis.» Para que la Liga lo bendiga, debe apreciarte de verdad.', obj: { t: 'rel', n: 70 } },
    ],
    finales: {
      aa: { titulo: 'La Primera Consejera', esposa: false, bono: { oro: 0.08 }, texto: 'Calista ocupa el asiento del consejo y limpia la Liga de corruptos. No se casa contigo: brinda por vuestra amistad y te garantiza los mejores precios de todos los mares.' },
      ab: { titulo: 'La heredera justa', esposa: true, bono: { oro: 0.15, animo: 2 }, texto: 'Calista rechaza el poder para casarse contigo. Lleva tus cuentas con una honradez que el pueblo admira: nadie roba en tu tesoro mientras ella vive.' },
      ba: { titulo: 'La reina de las sombras doradas', esposa: true, bono: { oro: 0.25, animo: -1 }, texto: 'Calista se casa contigo con un vestido de seda de Mordaunt, pagado con su propio chantaje. Tus arcas rebosan; el pueblo murmura que en palacio todo tiene un precio.' },
      bb: { titulo: 'La flota de ámbar', esposa: true, bono: { oro: 0.18, comida: 0.06 }, texto: 'Calista se queda contigo y relanza la flota de su padre bajo tu bandera. Los barcos de ámbar traen oro y comida de todos los puertos.' },
      tragico: { titulo: 'El naufragio de los Vell', esposa: false, bono: {}, texto: 'Sin tu protección ante la Liga, Mordaunt recuperó el poder. El barco de Calista se hundió una noche sin tormenta. La historia se repitió.' },
    },
  },
  vapor: {
    id: 'vapor', imperio: 'vapor', titulo: 'Engranajes y Cenizas', relMin: 0,
    resumen: 'Una caldera estalla en Nueva Caldera y culpan a su ingeniera jefe. Ella huye con los planos de una máquina imposible.',
    dama: { nombre: 'Odalys Brasa', titulo: 'la Ingeniera de las Calderas', retrato: '⚙️' },
    caps: [
      { titulo: 'Explosión en Nueva Caldera', texto: 'Una columna de humo negro se ve desde muy lejos: la Gran Caldera de la República del Vapor ha estallado. Días después llega Odalys Brasa, su ingeniera jefe, con las cejas quemadas y una cartera de planos. «Me culpan a mí. Necesito un reino que entienda el metal.» Alcanza la Era del Hierro.', obj: { t: 'era', n: 2 }, premio: { hierro: 60 } },
      { titulo: 'El taller prestado', texto: 'Odalys necesita una herrería para probar sus válvulas. Trabaja de noche; los vecinos se quejan del ruido, pero los fuelles nunca habían soplado tan bien.', obj: { t: 'edificio', tipo: 'herreria', nombre: 'Herrería', n: 1 }, premio: { carbon: 40 } },
      { titulo: 'Planos robados', texto: 'Una mañana la herrería aparece revuelta: unos saqueadores con máscaras de ceniza se han llevado los planos. Odalys está pálida: «Esos planos en malas manos son un arma.» Persíguelos y recupéralos.', obj: { t: 'abatidos', n: 40 }, premio: { oro: 120 } },
      { titulo: 'La verdad del vapor', texto: 'En los planos recuperados hay una marca: los Clanes de la Ceniza sabotearon la caldera para robar el diseño. Odalys es inocente. Ahora tiene en sus manos una máquina que puede cambiar el mundo.', obj: { t: 'decidir', a: { texto: 'Publicar los planos para todos los reinos', efecto: 'La República te honra (relación +20) y el saber se extiende.', rel: 20 }, b: { texto: 'Guardarlos en secreto para tu reino', efecto: 'Nadie más los tendrá. Odalys duda, pero acepta.' } } },
      { titulo: 'Hierro y piedra', texto: 'Para construir el prototipo hacen falta toneladas de material. Odalys dibuja la máquina en la pared del taller con tiza: una caldera que no puede estallar.', obj: { t: 'entregar', rec: { hierro: 200, piedra: 150 } }, premio: { laton: 30 } },
      { titulo: 'El juicio en Nueva Caldera', texto: 'La República juzga a Odalys en ausencia. Ve con tu Rey a Nueva Caldera con las pruebas: sólo su palabra en persona puede limpiar su nombre.', obj: { t: 'visita' }, premio: { oro: 150 } },
      { titulo: 'Para qué sirve una máquina', texto: 'Absuelta, Odalys enciende el prototipo por primera vez: el suelo tiembla y las chimeneas cantan. «Puede mover cien telares… o cien cañones. Tú decides qué construimos.»', obj: { t: 'decidir', a: { texto: 'Un motor de paz para las fábricas', efecto: 'Odalys sonríe por primera vez en meses.' }, b: { texto: 'Un coloso de guerra', efecto: 'Odalys obedece en silencio. Las chispas de la forja no la dejan dormir.' } } },
      { titulo: 'La gran caldera', texto: 'Para encender la máquina a plena potencia, tu reino tiene que dominar el vapor. Llega a la Era del Vapor.', obj: { t: 'era', n: 3 } },
    ],
    finales: {
      aa: { titulo: 'La ingeniera del pueblo', esposa: true, bono: { prod: 0.14, animo: 2 }, texto: 'Odalys se casa contigo en la sala de máquinas, entre aplausos de obreros de cinco reinos. Sus motores de paz hacen que todo el mundo trabaje menos y produzca más.' },
      ab: { titulo: 'La forjadora de colosos', esposa: true, bono: { prod: 0.08, ataque: 0.12 }, texto: 'Odalys construye tu coloso y se casa contigo bajo su sombra de acero. La República te teme; tus enemigos aún más.' },
      ba: { titulo: 'El motor secreto', esposa: true, bono: { prod: 0.18 }, texto: 'Sólo tus fábricas tienen el motor de Odalys. Ella se casa contigo y pasa las noches mejorándolo: nadie en el mundo produce como tu reino.' },
      bb: { titulo: 'Ceniza en las manos', esposa: false, bono: { prod: 0.06 }, texto: 'Un arma secreta. Odalys termina el coloso, deja los planos sobre tu mesa y se marcha al amanecer. Te deja sus mejoras de taller… y una carta que nunca abres.' },
      tragico: { titulo: 'La segunda explosión', esposa: false, bono: {}, texto: 'Rota tu relación con la República, Odalys tuvo que volver sola a Nueva Caldera para defenderse. La Gran Caldera estalló otra vez la noche del juicio.' },
    },
  },
  jade: {
    id: 'jade', imperio: 'jade', titulo: 'El Jardín de Seda', relMin: 0,
    resumen: 'Una fiebre verde asola Jadeópolis. Su joven sacerdotisa recorre los reinos buscando una cura.',
    dama: { nombre: 'Suyin de Jade', titulo: 'la Sacerdotisa de los Cerezos', retrato: '🌸' },
    caps: [
      { titulo: 'La fiebre verde', texto: 'Suyin, sacerdotisa de los jardines de Jadeópolis, llega con un séquito de enfermos. «La fiebre verde se lleva a los niños primero. Necesito comida para los que viajan conmigo, y tiempo.»', obj: { t: 'entregar', rec: { comida: 150 } }, premio: { oro: 60 } },
      { titulo: 'Agua limpia', texto: 'La cura está en una raíz que sólo crece en tierras frías. Mientras tus recolectores buscan, Suyin enseña a tus curanderos a reconocer la fiebre. Construye una fuente de agua limpia para los enfermos.', obj: { t: 'edificio', tipo: 'fuente', nombre: 'Fuente', n: 1 }, premio: { comida: 100 } },
      { titulo: 'La destilación', texto: 'Suyin destila la raíz durante días sin dormir. Tu ciudad debe aguantar mientras tanto.', obj: { t: 'aguantar', seg: 300 }, premio: { oro: 100 } },
      { titulo: 'Contagio', texto: 'La fiebre verde aparece en tu propia ciudad. Llegan cientos de enfermos de Jade pidiendo entrar. Tus consejeros están divididos.', obj: { t: 'decidir', a: { texto: 'Cerrar las puertas para proteger a los tuyos', efecto: 'Jade se siente traicionada (relación −10), pero tu ciudad se salva sin riesgos.', rel: -10 }, b: { texto: 'Abrir las puertas y repartir comida', efecto: 'Gastas 100 de comida. Jade no lo olvidará (relación +20).', rel: 20, rec: { comida: 100 } } } },
      { titulo: 'El jardín reconstruido', texto: 'La cura funciona. Muchos supervivientes de Jade deciden quedarse y plantan jardines de té en tus calles. Haz sitio para ellos.', obj: { t: 'pob', n: 120 }, premio: { comida: 200 } },
      { titulo: 'Pétalos y acero', texto: 'Las caravanas de seda que llevan la cura a los demás reinos sufren asaltos. Suyin, que nunca ha tocado un arma, pide que tus tropas las defiendan.', obj: { t: 'hordas', n: 2 }, premio: { oro: 150 } },
      { titulo: 'La raíz de la vida', texto: 'Suyin ha aprendido a cultivar la raíz. Hay suficiente para curar el mundo entero… incluidos los reinos que te odian. O suficiente para que sólo Jade y tu reino estén a salvo para siempre.', obj: { t: 'decidir', a: { texto: 'Compartir la cura con todos', efecto: 'La cura llega hasta tus enemigos. Jade te bendice (relación +10).', rel: 10 }, b: { texto: 'Guardarla para Jade y tu reino', efecto: 'Tus graneros de raíz serán los únicos del mundo.' } } },
      { titulo: 'Bajo los cerezos', texto: 'En Jadeópolis florecen los cerezos por primera vez desde la fiebre. El consejo de Jade quiere celebrar algo bajo ellos… si todo el reino te aprecia.', obj: { t: 'rel', n: 60 } },
    ],
    finales: {
      aa: { titulo: 'La sanadora prudente', esposa: true, bono: { comida: 0.1, consumo: -0.08, animo: 1 }, texto: 'Suyin entiende que cerraras las puertas para salvar a los tuyos, y admira que compartieras la cura con todos. Se casa contigo bajo los cerezos y administra tus graneros con mesura.' },
      ab: { titulo: 'El templo cerrado', esposa: false, bono: { comida: 0.06 }, texto: 'Cerraste las puertas a los enfermos y guardaste la cura. Suyin te lo agradece con cortesía… y se retira al templo para siempre. Te deja sus semillas de té.' },
      ba: { titulo: 'La santa de los cerezos', esposa: true, bono: { animo: 5, comida: 0.1 }, texto: 'Abriste las puertas y compartiste la cura con el mundo. Suyin se casa contigo y los pueblos de todos los reinos la llaman santa. Tu ciudad es la más feliz del mundo.' },
      bb: { titulo: 'Los jardines del reino', esposa: true, bono: { comida: 0.18, animo: 2 }, texto: 'Suyin se casa contigo y planta jardines de raíz por todo tu reino. Nadie pasa hambre ni fiebre en tus tierras.' },
      tragico: { titulo: 'La última flor', esposa: false, bono: {}, texto: 'Jade se volvió contra ti y Suyin tuvo que volver sola. La fiebre verde se la llevó antes de que floreciesen los cerezos.' },
    },
  },
};

export interface Prog { cap: number; t: number; base: { hordas: number; abatidos: number }; marcas: ('a' | 'b')[]; fin: boolean; final?: IdFinal }
export interface Historias { prog: Partial<Record<IdHist, Prog>>; activa: IdHist | null; esposas: IdHist[]; reina: IdHist | null; cambioReina: number }
export const nuevasHistorias = (): Historias => ({ prog: {}, activa: null, esposas: [], reina: null, cambioReina: 0 });
export function normalizarHistorias(x?: Partial<Historias>): Historias {
  const b = nuevasHistorias(), prog: Historias['prog'] = {};
  for (const id of IDS) { const p = x?.prog?.[id]; if (p) prog[id] = { cap: +p.cap || 0, t: +p.t || 0, base: { hordas: p.base?.hordas ?? 0, abatidos: p.base?.abatidos ?? 0 }, marcas: Array.isArray(p.marcas) ? p.marcas.filter((m) => m === 'a' || m === 'b') : [], fin: !!p.fin, final: p.final && FINALES.includes(p.final) ? p.final : undefined }; }
  return { ...b, prog, activa: x?.activa && IDS.includes(x.activa) ? x.activa : null, esposas: (x?.esposas ?? []).filter((i) => IDS.includes(i)), reina: x?.reina && IDS.includes(x.reina) ? x.reina : null, cambioReina: x?.cambioReina ?? 0 };
}

/** Lo que la historia necesita saber de la partida en este momento. */
export interface Ctx { pob: number; soldados: number; eds: (tipo: string) => number; rel: (imp: string) => number; pacto: (imp: string) => string; hordas: number; abatidos: number; era: number; rec: Record<string, number>; enPersona: (imp: string) => boolean; hostil: (imp: string) => boolean }

export function motivoNoEmpezar(s: Historias, id: IdHist, c: Ctx): string | null {
  const h = HISTORIAS[id], p = s.prog[id];
  if (p?.fin) return 'Historia terminada.';
  if (s.activa === id) return 'Ya la estás jugando.';
  if (c.hostil(h.imperio)) return 'Ese reino te es hostil ahora mismo.';
  if (!p && c.rel(h.imperio) < h.relMin) return `Necesitas relación ${h.relMin} con ese reino.`;
  return null;
}
/** Empieza (o retoma) una historia. Sólo se sigue una a la vez: las demás quedan en pausa con su progreso. */
export function empezar(s: Historias, id: IdHist, c: Ctx): string | null {
  const no = motivoNoEmpezar(s, id, c); if (no) return no;
  if (!s.prog[id]) s.prog[id] = { cap: 0, t: 0, base: { hordas: c.hordas, abatidos: c.abatidos }, marcas: [], fin: false };
  else s.prog[id]!.base = { hordas: c.hordas, abatidos: c.abatidos }; // al retomar, el contador del capítulo vuelve a empezar
  s.activa = id; return null;
}
export const capituloDe = (s: Historias, id: IdHist) => { const p = s.prog[id]; return p && !p.fin ? HISTORIAS[id].caps[p.cap] : null; };

const condAguantar = (o: Obj, c: Ctx) => o.t !== 'aguantar' || !o.soldados || c.soldados >= o.soldados;
/** ¿Cumplido el objetivo (los automáticos)? `entregar` y `decidir` se hacen con botones. */
export function cumplido(o: Obj, p: Prog, imp: string, c: Ctx): boolean {
  switch (o.t) {
    case 'pob': return c.pob >= o.n;
    case 'soldados': return c.soldados >= o.n;
    case 'edificio': return c.eds(o.tipo) >= o.n;
    case 'rel': return c.rel(imp) >= o.n;
    case 'pacto': return o.alianza ? c.pacto(imp) === 'alianza' : c.pacto(imp) !== 'ninguno';
    case 'hordas': return c.hordas - p.base.hordas >= o.n;
    case 'abatidos': return c.abatidos - p.base.abatidos >= o.n;
    case 'aguantar': return p.t >= o.seg;
    case 'era': return c.era >= o.n;
    case 'visita': return c.enPersona(imp);
    default: return false;
  }
}
export function progreso(o: Obj, p: Prog, imp: string, c: Ctx): { texto: string; frac: number } {
  const f = (a: number, b: number) => Math.max(0, Math.min(1, a / b));
  switch (o.t) {
    case 'pob': return { texto: `Llega a ${o.n} vecinos (${Math.floor(c.pob)})`, frac: f(c.pob, o.n) };
    case 'soldados': return { texto: `Ten ${o.n} soldados (${c.soldados})`, frac: f(c.soldados, o.n) };
    case 'edificio': return { texto: `Construye: ${o.nombre} (${c.eds(o.tipo)}/${o.n})`, frac: f(c.eds(o.tipo), o.n) };
    case 'rel': return { texto: `Relación ${o.n} con el reino (${Math.round(c.rel(imp))})`, frac: f(c.rel(imp), o.n) };
    case 'pacto': return { texto: o.alianza ? 'Firma una alianza con el reino' : 'Firma un tratado con el reino (paz, comercio o alianza)', frac: cumplido(o, p, imp, c) ? 1 : 0 };
    case 'hordas': { const n = c.hordas - p.base.hordas; return { texto: `Rechaza ${o.n} hordas (${n}/${o.n})`, frac: f(n, o.n) }; }
    case 'abatidos': { const n = c.abatidos - p.base.abatidos; return { texto: `Abate ${o.n} enemigos (${n}/${o.n})`, frac: f(n, o.n) }; }
    case 'aguantar': return { texto: `Aguanta ${Math.round(o.seg / 60)} min${o.soldados ? ` con ${o.soldados} soldados o más${c.soldados < o.soldados ? ` (tienes ${c.soldados}: el tiempo se para)` : ''}` : ''} (${Math.floor(p.t / 60)}:${String(Math.floor(p.t % 60)).padStart(2, '0')})`, frac: f(p.t, o.seg) };
    case 'era': return { texto: `Alcanza la era ${o.n} (estás en la ${c.era})`, frac: f(c.era, o.n) };
    case 'visita': return { texto: 'Ve con el Rey a la capital del reino', frac: c.enPersona(imp) ? 1 : 0 };
    case 'entregar': return { texto: `Entrega ${textoRec(o.rec)}`, frac: falta(c.rec, o.rec) ? 0 : 1 };
    case 'decidir': return { texto: 'Decide', frac: 0 };
  }
}
export const textoRec = (r: Rec) => Object.entries(r).map(([k, v]) => `${v} ${k}`).join(', ');
const falta = (rec: Record<string, number>, r: Rec) => Object.entries(r).some(([k, v]) => (v ?? 0) > 0 && (rec[k] ?? 0) < (v ?? 0));

export interface Paso { avisos: { texto: string; tipo: 'bien' | 'mal' }[]; premio: Rec; rel: number; final?: { id: IdHist; fin: IdFinal } }
const vacio = (): Paso => ({ avisos: [], premio: {}, rel: 0 });
/** Qué final toca según las dos grandes decisiones. */
export const finalDe = (p: Prog): IdFinal => ((p.marcas[0] ?? 'a') + (p.marcas[1] ?? 'a')) as IdFinal;
function terminar(s: Historias, id: IdHist, fin: IdFinal, r: Paso) {
  const h = HISTORIAS[id], p = s.prog[id]!, f = h.finales[fin];
  p.fin = true; p.final = fin; if (s.activa === id) s.activa = null; r.final = { id, fin };
  if (f.esposa) { s.esposas.push(id); if (!s.reina) s.reina = id; r.avisos.push({ texto: `💍 «${h.titulo}» · final «${f.titulo}»: el Rey se casa con ${h.dama.nombre}.`, tipo: 'bien' }); }
  else r.avisos.push({ texto: `📖 «${h.titulo}» · final «${f.titulo}»${fin === 'tragico' ? '' : ': no hay boda, pero queda su legado'}.`, tipo: fin === 'tragico' ? 'mal' : 'bien' });
}
function avanzar(s: Historias, id: IdHist, c: Ctx, r: Paso) {
  const h = HISTORIAS[id], p = s.prog[id]!, cap = h.caps[p.cap];
  for (const [k, v] of Object.entries(cap.premio ?? {})) r.premio[k as Recurso] = (r.premio[k as Recurso] ?? 0) + (v ?? 0);
  p.cap++; p.t = 0; p.base = { hordas: c.hordas, abatidos: c.abatidos };
  if (p.cap >= h.caps.length) terminar(s, id, finalDe(p), r);
  else r.avisos.push({ texto: `📖 ${h.titulo} · capítulo ${p.cap + 1}: «${h.caps[p.cap].titulo}».`, tipo: 'bien' });
}
/** Avanza la historia activa: cuenta el tiempo de las vigilias y pasa de capítulo cuando se cumple el objetivo.
 *  Si el reino se vuelve hostil a mitad de la historia, llega el final trágico. */
export function tick(s: Historias, c: Ctx, dt: number): Paso {
  const r = vacio(), id = s.activa; if (!id) return r;
  const h = HISTORIAS[id], p = s.prog[id]; if (!p || p.fin) { s.activa = null; return r; }
  if (c.hostil(h.imperio)) { terminar(s, id, 'tragico', r); return r; }
  const cap = h.caps[p.cap];
  if (condAguantar(cap.obj, c)) p.t += dt;
  if (cumplido(cap.obj, p, h.imperio, c)) avanzar(s, id, c, r);
  return r;
}
/** Botón «Entregar»: devuelve lo que hay que quitar del almacén (o un motivo). */
export function entregar(s: Historias, c: Ctx): { coste?: Rec; paso?: Paso; no?: string } {
  const id = s.activa, cap = id ? capituloDe(s, id) : null;
  if (!id || !cap || cap.obj.t !== 'entregar') return { no: 'Nada que entregar.' };
  if (falta(c.rec, cap.obj.rec)) return { no: `Te falta: ${textoRec(cap.obj.rec)}.` };
  const r = vacio(); avanzar(s, id, c, r); return { coste: cap.obj.rec, paso: r };
}
/** Botón de decisión: marca el camino (a/b) que decide el final. */
export function decidir(s: Historias, c: Ctx, cual: 'a' | 'b'): { coste?: Rec; paso?: Paso; no?: string; efecto?: string } {
  const id = s.activa, cap = id ? capituloDe(s, id) : null;
  if (!id || !cap || cap.obj.t !== 'decidir') return { no: 'No hay nada que decidir.' };
  const op = cap.obj[cual], coste: Rec = {}, ganancia: Rec = {};
  for (const [k, v] of Object.entries(op.rec ?? {})) (v! > 0 ? coste : ganancia)[k as Recurso] = Math.abs(v!);
  if (falta(c.rec, coste)) return { no: `Te falta: ${textoRec(coste)}.` };
  s.prog[id]!.marcas.push(cual);
  const r = vacio(); r.rel = op.rel ?? 0; avanzar(s, id, c, r);
  for (const [k, v] of Object.entries(ganancia)) r.premio[k as Recurso] = (r.premio[k as Recurso] ?? 0) + (v ?? 0);
  return { coste, paso: r, efecto: op.efecto };
}

export const CONSORTE = 1 / 3, ESPERA_REINA = 600;
/** Bonificación total del mandato: la Reina da su bono entero, cada otra esposa un tercio y los legados (finales sin boda) el suyo. */
export function efectos(s: Historias): Required<Bono> {
  const t: Required<Bono> = { prod: 0, oro: 0, comida: 0, ataque: 0, animo: 0, consumo: 0 };
  for (const id of IDS) {
    const p = s.prog[id]; if (!p?.fin || !p.final) continue;
    const f = HISTORIAS[id].finales[p.final], k = f.esposa ? (id === s.reina ? 1 : CONSORTE) : 1;
    for (const key of Object.keys(t) as (keyof Bono)[]) t[key] += (f.bono[key] ?? 0) * k;
  }
  t.animo = Math.round(t.animo);
  return t;
}
export function coronar(s: Historias, id: IdHist, ahoraSeg: number): string | null {
  if (!s.esposas.includes(id)) return 'No es tu esposa.';
  if (s.reina === id) return 'Ya es la Reina.';
  if (ahoraSeg < s.cambioReina) return `Espera ${Math.ceil((s.cambioReina - ahoraSeg) / 60)} min para cambiar de Reina.`;
  s.reina = id; s.cambioReina = ahoraSeg + ESPERA_REINA; return null;
}
export const textoBono = (b: Bono) => [b.prod && `producción +${Math.round(b.prod * 100)} %`, b.oro && `oro ${b.oro > 0 ? '+' : ''}${Math.round(b.oro * 100)} %`, b.comida && `comida +${Math.round(b.comida * 100)} %`, b.ataque && `ataque +${Math.round(b.ataque * 100)} %`, b.animo && `ánimo ${b.animo > 0 ? '+' : ''}${b.animo}`, b.consumo && `consumo ${Math.round(b.consumo * 100)} %`].filter(Boolean).join(', ');
