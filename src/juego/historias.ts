/** v0.99.116: MODOS HISTORIA. Cinco historias largas, una con cada reino no hostil, con capítulos, decisiones y giros.
 *  Cada capítulo pide algo jugable (crecer, entrenar tropas, rechazar hordas, viajar con el Rey, entregar recursos,
 *  firmar tratados, aguantar una vigilia…) y deja un premio. Al final de cada historia el Rey se casa con su
 *  protagonista: una ESPOSA con bonificaciones para todo el mandato. Una de ellas es la Reina (bono entero); las demás
 *  son consortes (un tercio del bono). Las decisiones cambian el final y la bonificación. Lógica pura (sin DOM). */
import * as TRG from './tregua';
import * as RLJ from '../reloj';
import { DEF, ERAS, NOMBRE_RECURSO, RECURSOS_ETER, RECURSOS_HIERRO, RECURSOS_INDUSTRIA, RECURSOS_VAPOR, type Recurso } from './economia';
import { HIST_RPG } from './historiasRpg';
import { HIST_ENEMISTAD } from './historiasEnemistad';
import { HIST_MIXTAS } from './historiasMixtas';

export type IdHist = 'marfil' | 'escudo' | 'ambar' | 'vapor' | 'jade' | 'sal' | 'ceniza' | 'laton' | 'brea' | 'eter' | 'tormenta' | 'legion' | 'draconis' | 'corona';
export const IDS: IdHist[] = ['marfil', 'escudo', 'jade', 'sal', 'vapor', 'ambar', 'ceniza', 'laton', 'brea', 'eter', 'tormenta', 'legion', 'draconis', 'corona'];
/** Dinámicas (apuntes/HISTORIAS.md): A ayuda militar, B Rey aventurero, C enemistad desde casa, D mixta. */
export type Dinamica = 'ayuda' | 'rpg' | 'enemistad' | 'mixta';
export const NOMBRE_DINAMICA: Record<Dinamica, string> = { ayuda: '⚔ Ayuda militar', rpg: '🗡 Rey aventurero', enemistad: '🏰 Enemistad', mixta: '📖 Mixta' };
/** Tamaño del reino: cuanto mayor, mejor el bono de la Reina (y de los legados). */
export type Tam = 'pequeno' | 'mediano' | 'grande' | 'imperio';
export const MULT_TAM: Record<Tam, number> = { pequeno: 1, mediano: 1.3, grande: 1.6, imperio: 2 };
export const NOMBRE_TAM: Record<Tam, string> = { pequeno: 'reino pequeño', mediano: 'reino mediano', grande: 'reino grande', imperio: 'gran imperio' };
/** Dónde ocurre una batalla o guarnición: junto a su capital o junto a una de sus aldeas. */
export type Donde = 'capital' | 'aldea';
export type Rec = Partial<Record<Recurso, number>>;
export interface Opcion { texto: string; efecto: string; rel?: number; rec?: Rec }
export type Obj =
  | { t: 'pob'; n: number } | { t: 'soldados'; n: number } | { t: 'edificio'; tipo: string; nombre: string; n: number; /** v0.99.131: vale en su lugar si tu ciudad no da al mar */ alt?: { tipo: string; nombre: string } }
  | { t: 'rel'; n: number } | { t: 'pacto'; alianza?: boolean; /** pacto con OTRO imperio (enemistad: buscar aliados) */ con?: string; conNombre?: string } | { t: 'hordas'; n: number } | { t: 'abatidos'; n: number }
  | { t: 'entregar'; rec: Rec } | { t: 'aguantar'; seg: number; soldados?: number } | { t: 'era'; n: number } | { t: 'visita' }
  | { t: 'decidir'; a: Opcion; b: Opcion }
  /** Ayuda militar: un campamento enemigo junto a su ciudad; hay que vencer `oleadas` grupos seguidos con tus tropas allí. */
  | { t: 'batalla'; nombre: string; donde: Donde; oleadas: number; guardia: string[]; mult: number; /** Rey aventurero: sólo cuenta si el Rey pelea solo */ solo?: boolean }
  /** Rey aventurero: vivir de incógnito en su ciudad `seg` segundos, solo (sin tus tropas cerca). */
  | { t: 'estancia'; nombre: string; donde: Donde; seg: number }
  /** Conquistas: la capital de un reino de las Tierras Reinadas, ciudades saqueadas de ese reino, poblados tomados a un
   *  imperio, su capital sometida, o capitales de las Tierras Reinadas en total. */
  | { t: 'capitalReino' } | { t: 'victorias'; n: number } | { t: 'plazas'; n: number } | { t: 'sometido' } | { t: 'capitales'; n: number }
  /** Ayuda militar: tener al menos `soldados` tuyos junto a su ciudad durante `seg` segundos (el tiempo se para si no). */
  | { t: 'guarnicion'; nombre: string; donde: Donde; seg: number; soldados: number }
  /** Enemistad desde casa: una operación secreta (espías, sabotaje, bloqueo) que se paga y se lanza desde tu ciudad; tarda
   *  `seg` segundos y sale bien con probabilidad `prob` (+12 % por cada edificio de `ayuda` que tengas). Si falla, se pierde
   *  lo pagado, te descubren (relación −5) y hay que volver a intentarlo. */
  | { t: 'operacion'; nombre: string; icono: string; coste: Rec; seg: number; prob: number; ayuda: { tipo: string; nombre: string }[] }
  /** Enemistad desde casa: el enemigo asalta TU ciudad (avisa con tiempo). Hay que rechazar `oleadas` asaltos sin que te
   *  saqueen: si te saquean, cuenta como golpe y vuelven a intentarlo. `asesinos`: llegan por sorpresa, mucho más cerca. */
  | { t: 'asalto'; nombre: string; oleadas: number; tropas: string[]; mult: number; asesinos?: boolean };
export interface Capitulo { titulo: string; texto: string; obj: Obj; premio?: Rec }
export interface Bono { prod?: number; oro?: number; comida?: number; ataque?: number; animo?: number; consumo?: number }
/** Los 5 finales: las 4 combinaciones de las dos grandes decisiones y el final trágico (si el reino se vuelve hostil a mitad
 *  de la historia). Sólo 3 de los 5 acaban en boda; los otros dejan un legado menor (o nada, el trágico). */
export type IdFinal = 'aa' | 'ab' | 'ba' | 'bb' | 'tragico';
export const FINALES: IdFinal[] = ['aa', 'ab', 'ba', 'bb', 'tragico'];
export interface Final { titulo: string; texto: string; esposa: boolean; bono: Bono }
/** `imperio`: id del imperio NPC, o «reino:<id>» para los reinos de las Tierras Reinadas. */
export interface Historia { id: IdHist; imperio: string; titulo: string; resumen: string; relMin: number; dinamica: Dinamica; tam: Tam; hostil: boolean; origen: 'imperio' | 'reino';
  /** Lo que pasa cuando el Rey llega a su reino: así se descubre la historia (nunca se presentan en tu puerta). */
  encuentro: string; caps: Capitulo[]; dama: { nombre: string; titulo: string; retrato: string }; finales: Record<IdFinal, Final> }

export const HISTORIAS: Record<IdHist, Historia> = {
  marfil: {
    id: 'marfil', imperio: 'marfil', titulo: 'La Torre Blanca', relMin: -10, dinamica: 'ayuda', tam: 'mediano', hostil: false, origen: 'imperio',
    encuentro: 'Al acercarte a las tierras de Marfil ves humo sobre Marfilia: los draconianos la asedian. Un jinete herido te reconoce: «¡Un rey extranjero! El rey Aldric pagaría cualquier precio por ayuda. Su hija, la princesa Ysara, defiende la muralla con cuatro lanceros.»',
    resumen: 'La princesa guerrera de Marfil ha desaparecido en la frontera. Alguien de su propia sangre la ha vendido.',
    dama: { nombre: 'Ysara de Marfil', titulo: 'la Princesa de la Lanza', retrato: '⚔️' },
    caps: [
      { titulo: 'Romper el asedio', texto: 'Los draconianos acampan ante las puertas de Marfilia. Desde la muralla, una mujer con armadura blanca dirige a los últimos lanceros: Ysara. Trae tu ejército hasta Marfilia y rompe el asedio: vendrán en dos oleadas.', obj: { t: 'batalla', nombre: 'Asedio de Marfilia', donde: 'capital', oleadas: 2, guardia: ['saqueador', 'saqueador', 'saqueador', 'lanzador', 'lanzador', 'raptor', 'raptor', 'jefe'], mult: 1.2 }, premio: { oro: 150 } },
      { titulo: 'Graneros vacíos', texto: 'El asedio ha vaciado los graneros de Marfilia. El rey Aldric, viejo y orgulloso, no pide nada; su hija sí: «Mi gente come raíces. Si de verdad eres un aliado, demuéstralo.» Manda un convoy.', obj: { t: 'entregar', rec: { comida: 200, madera: 100 } }, premio: { hierro: 60 } },
      { titulo: 'La princesa cautiva', texto: 'De madrugada, una partida draconiana entra por una poterna que nadie vigilaba y se lleva a Ysara. Alguien les abrió. Rastreadores de Marfil han visto su campamento en la frontera, junto a una de sus aldeas. Ve a por ella con tus tropas: el campamento es fuerte.', obj: { t: 'batalla', nombre: 'Campamento del Colmillo', donde: 'aldea', oleadas: 1, guardia: ['saqueador', 'saqueador', 'saqueador', 'saqueador', 'lanzador', 'lanzador', 'lanzador', 'raptor', 'raptor', 'raptor', 'jefe', 'jefe'], mult: 1.3 }, premio: { acero: 10 } },
      { titulo: 'Lo que vio en la jaula', texto: 'Liberas a Ysara de una jaula de hueso. Lo primero que dice es un nombre: «Corvan. Mi hermano les abrió la poterna. Quiere la corona.» Si vuelve a la corte, Corvan la matará antes de que hable. Ella te mira a los ojos.', obj: { t: 'decidir', a: { texto: 'Darle asilo en tu reino', efecto: 'Marfil se ofende (relación −10), pero Ysara jura lealtad a tu estandarte.', rel: -10 }, b: { texto: 'Devolverla a su padre y que él juzgue', efecto: 'El rey Aldric te lo agradece (relación +15). Ysara acepta, con el ceño fruncido.', rel: 15 } } },
      { titulo: 'La puerta traicionada', texto: 'Corvan, descubierto, abre las puertas de Marfilia a la mayor horda draconiana que se ha visto. Ysara pide una lanza y un sitio junto a tus soldados. Defiende Marfilia: tres oleadas.', obj: { t: 'batalla', nombre: 'La puerta traicionada', donde: 'capital', oleadas: 3, guardia: ['saqueador', 'saqueador', 'saqueador', 'lanzador', 'lanzador', 'raptor', 'raptor', 'jefe'], mult: 1.4 }, premio: { piedra: 120, oro: 150 } },
      { titulo: 'Vigilar la frontera', texto: 'Corvan ha huido hacia una de las aldeas de la frontera con sus fieles. Deja una guarnición allí mientras Marfil reorganiza su ejército.', obj: { t: 'guarnicion', nombre: 'la aldea de la frontera', donde: 'aldea', seg: 300, soldados: 12 }, premio: { oro: 120 } },
      { titulo: 'El duelo de honor', texto: 'Capturado, Corvan exige un duelo de honor ante la corte, como manda la ley de Marfil. Ysara luchará como tu campeona, pero necesita testigos que no estén comprados… y una espada digna.', obj: { t: 'entregar', rec: { oro: 200, hierro: 80 } }, premio: { acero: 10 } },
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
    id: 'escudo', imperio: 'escudo', titulo: 'El Juramento Roto', relMin: -10, dinamica: 'ayuda', tam: 'pequeno', hostil: false, origen: 'imperio',
    encuentro: 'En un camino de la Orden del Escudo te cruzas con una aldea a punto de arder: mercenarios con antorchas pagados por la Orden y, delante de ellos, una caballera sola con el escudo pintado de negro que les cierra el paso. Se llama Elowen.',
    resumen: 'Una caballera expulsada de la Orden del Escudo por negarse a quemar una aldea busca dónde servir.',
    dama: { nombre: 'Dama Elowen', titulo: 'la del Escudo Negro', retrato: '🛡️' },
    caps: [
      { titulo: 'La aldea que no ardió', texto: 'Los mercenarios contratados por la Orden avanzan con antorchas hacia la aldea. Elowen no se moverá. Trae tu ejército y ponte a su lado.', obj: { t: 'batalla', nombre: 'Mercenarios del Escudo', donde: 'aldea', oleadas: 1, guardia: ['mercenario_ambar', 'mercenario_ambar', 'mosquetero_ambar'], mult: 0.66 }, premio: { oro: 80 } },
      { titulo: 'La evacuación', texto: 'La Orden enviará a más. Los aldeanos cargan sus carros para huir. Deja una guarnición en la aldea mientras evacúan.', obj: { t: 'guarnicion', nombre: 'la aldea', donde: 'aldea', seg: 240, soldados: 10 }, premio: { comida: 120 } },
      { titulo: 'Disciplina', texto: 'Elowen se une a ti como capitana. Entrena a tus reclutas al alba, bajo la lluvia, hasta que dejan de quejarse. «Veinte buenos valen más que cien asustados.»', obj: { t: 'soldados', n: 20 }, premio: { hierro: 60 } },
      { titulo: 'El gran maestre', texto: 'Llega un heraldo de la Orden con un pergamino lacrado: el gran maestre exige que entregues a Elowen para juzgarla por desobediencia. Ella no dice nada; sólo deja su espada sobre tu mesa.', obj: { t: 'decidir', a: { texto: 'Protegerla aunque enfade a la Orden', efecto: 'La Orden se indigna (relación −20). Elowen no lo olvidará jamás.', rel: -20 }, b: { texto: 'Mediar pagando su multa', efecto: 'Pagas 150 de oro; la Orden acepta (relación +10) y Elowen queda libre, aunque herida en su orgullo.', rel: 10, rec: { oro: 150 } } } },
      { titulo: 'Prueba de fuego', texto: 'Bandidos de la frontera rodean el Baluarte Azul, la capital de la Orden, y sus caballeros no dan abasto. El gran maestre acepta tu ayuda «para ver de qué estás hecho». Defiende el Baluarte: tres oleadas.', obj: { t: 'batalla', nombre: 'Asedio del Baluarte Azul', donde: 'capital', oleadas: 3, guardia: ['saqueador', 'saqueador', 'saqueador', 'lanzador', 'lanzador', 'raptor', 'raptor', 'jefe'], mult: 1.2 }, premio: { piedra: 100, oro: 150 } },
      { titulo: 'Un juramento nuevo', texto: 'Los caballeros han visto a Elowen luchar a tu lado. La Orden está dispuesta a pactar: si firmas un tratado con ellos, retirarán la acusación para siempre.', obj: { t: 'pacto' }, premio: { oro: 120 } },
      { titulo: 'El escudo vacante', texto: 'El viejo gran maestre muere. Los caballeros, avergonzados, ofrecen a Elowen volver… como Gran Maestre de la Orden. Ella te pregunta qué debe hacer. Por primera vez, le tiembla la voz.', obj: { t: 'decidir', a: { texto: 'Animarla a reformar la Orden', efecto: 'Elowen acepta el cargo. La Orden te lo agradece (relación +15).', rel: 15 }, b: { texto: 'Pedirle que se quede contigo', efecto: 'Elowen rechaza el cargo. Los caballeros lo entienden… a regañadientes.', rel: -5 } } },
      { titulo: 'Vigilia de armas', texto: 'En el Escudo, todo juramento importante —una investidura o una boda— se sella velando armas en el Baluarte con la guardia formada. Diez minutos sin bajar la lanza.', obj: { t: 'guarnicion', nombre: 'el Baluarte Azul', donde: 'capital', seg: 600, soldados: 20 } },
    ],
    finales: {
      aa: { titulo: 'La Gran Maestre', esposa: false, bono: { ataque: 0.06, consumo: -0.04 }, texto: 'Elowen jura como Gran Maestre y la Orden vuelve a proteger a los débiles. No será tu esposa, pero el Escudo velará siempre por tu reino.' },
      ab: { titulo: 'La espada fiel', esposa: true, bono: { ataque: 0.16, consumo: -0.08 }, texto: 'Elowen, a quien protegiste contra todos, renuncia a la Orden y se casa contigo al terminar la vigilia. Tus tropas comen menos y luchan más: ella no tolera el despilfarro.' },
      ba: { titulo: 'La mediadora', esposa: true, bono: { ataque: 0.08, prod: 0.08, consumo: -0.06 }, texto: 'Elowen vuelve a la Orden el tiempo justo para reformarla, y luego regresa a tu lado para casarse contigo. Organiza tus almacenes y tus cuarteles con disciplina de caballera.' },
      bb: { titulo: 'Escudo y corona', esposa: true, bono: { ataque: 0.1, animo: 2, consumo: -0.1 }, texto: 'Elowen deja el escudo negro colgado en tu salón del trono y se casa contigo. Los caballeros de la Orden vienen a la boda: es la primera vez que sonríen en años.' },
      tragico: { titulo: 'El juicio del Escudo', esposa: false, bono: {}, texto: 'La Orden se volvió contra ti y capturó a Elowen en un camino. La juzgaron por desobediencia. Su escudo negro apareció colgado en las puertas de tu ciudad.' },
    },
  },
  vapor: {
    id: 'vapor', imperio: 'vapor', titulo: 'Engranajes y Cenizas', relMin: 0, dinamica: 'ayuda', tam: 'mediano', hostil: false, origen: 'imperio',
    encuentro: 'Al llegar a la República del Vapor ves una columna de humo negro sobre Nueva Caldera: la Gran Caldera ha estallado y los Clanes de la Ceniza aprovechan el caos para atacar. Entre las ruinas, una ingeniera con las cejas quemadas dirige a los bomberos: Odalys Brasa.',
    resumen: 'Una caldera estalla en Nueva Caldera y culpan a su ingeniera jefe. Ella huye con los planos de una máquina imposible.',
    dama: { nombre: 'Odalys Brasa', titulo: 'la Ingeniera de las Calderas', retrato: '⚙️' },
    caps: [
      { titulo: 'Fuego en Nueva Caldera', texto: 'Los Clanes de la Ceniza entran por las brechas que dejó la explosión. Odalys reparte llaves inglesas a los obreros para que se defiendan. Trae tu ejército: dos oleadas.', obj: { t: 'batalla', nombre: 'Saqueo de Nueva Caldera', donde: 'capital', oleadas: 2, guardia: ['incursor_ceniza', 'incursor_ceniza', 'incursor_ceniza', 'incendiario_ceniza', 'incendiario_ceniza', 'caudillo_ceniza'], mult: 0.6 }, premio: { hierro: 80 } },
      { titulo: 'Reconstruir la caldera', texto: 'La República culpa a Odalys de la explosión y la ha apartado. Ella quiere demostrar su inocencia reconstruyendo la caldera… con material de tu reino.', obj: { t: 'entregar', rec: { hierro: 120, piedra: 100 } }, premio: { carbon: 60 } },
      { titulo: 'Planos robados', texto: 'Unos saqueadores con máscaras de ceniza han robado los planos de Odalys y se esconden en un campamento junto a una aldea de la República. «Esos planos en malas manos son un arma.» Recupéralos.', obj: { t: 'batalla', nombre: 'Guarida de las máscaras', donde: 'aldea', oleadas: 1, guardia: ['incursor_ceniza', 'incursor_ceniza', 'incursor_ceniza', 'incursor_ceniza', 'incendiario_ceniza', 'incendiario_ceniza', 'incendiario_ceniza', 'caudillo_ceniza'], mult: 0.6 }, premio: { oro: 150 } },
      { titulo: 'La verdad del vapor', texto: 'En los planos recuperados hay una marca: los Clanes de la Ceniza sabotearon la caldera para robar el diseño. Odalys es inocente. Ahora tiene en sus manos una máquina que puede cambiar el mundo.', obj: { t: 'decidir', a: { texto: 'Publicar los planos para todos los reinos', efecto: 'La República te honra (relación +20) y el saber se extiende.', rel: 20 }, b: { texto: 'Guardarlos en secreto para tu reino', efecto: 'Nadie más los tendrá. Odalys duda, pero acepta.' } } },
      { titulo: 'El juicio', texto: 'La República juzga a Odalys en Nueva Caldera. Los Clanes mandan asesinos para que no llegue a declarar. Deja una guarnición en la capital mientras dura el juicio.', obj: { t: 'guarnicion', nombre: 'Nueva Caldera', donde: 'capital', seg: 300, soldados: 15 }, premio: { oro: 150 } },
      { titulo: 'La venganza de la Ceniza', texto: 'Absuelta Odalys, los Clanes atacan con todo lo que tienen una de las aldeas fabriles de la República. Defiéndela: tres oleadas.', obj: { t: 'batalla', nombre: 'Venganza de la Ceniza', donde: 'aldea', oleadas: 3, guardia: ['incursor_ceniza', 'incursor_ceniza', 'incursor_ceniza', 'incendiario_ceniza', 'incendiario_ceniza', 'caudillo_ceniza'], mult: 0.77 }, premio: { laton: 30, oro: 150 } },
      { titulo: 'Para qué sirve una máquina', texto: 'Odalys enciende el prototipo por primera vez: el suelo tiembla y las chimeneas cantan. «Puede mover cien telares… o cien cañones. Tú decides qué construimos.»', obj: { t: 'decidir', a: { texto: 'Un motor de paz para las fábricas', efecto: 'Odalys sonríe por primera vez en meses.' }, b: { texto: 'Un coloso de guerra', efecto: 'Odalys obedece en silencio. Las chispas de la forja no la dejan dormir.' } } },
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
    id: 'jade', imperio: 'jade', titulo: 'El Jardín de Seda', relMin: 0, dinamica: 'ayuda', tam: 'mediano', hostil: false, origen: 'imperio',
    encuentro: 'En los caminos de las Ciudades de Jade te cruzas con carros llenos de enfermos: la fiebre verde. Una sacerdotisa joven, Suyin, les reparte agua. De pronto, unos saqueadores salen del bosque a por la caravana.',
    resumen: 'Una fiebre verde asola Jadeópolis. Su joven sacerdotisa recorre los reinos buscando una cura.',
    dama: { nombre: 'Suyin de Jade', titulo: 'la Sacerdotisa de los Cerezos', retrato: '🌸' },
    caps: [
      { titulo: 'Asalto a la caravana', texto: 'Los saqueadores no respetan ni a los enfermos. Suyin se pone delante de los carros con los brazos abiertos. Trae tus tropas antes de que lleguen a ella.', obj: { t: 'batalla', nombre: 'Saqueadores de caravanas', donde: 'aldea', oleadas: 1, guardia: ['saqueador', 'saqueador', 'lanzador', 'lanzador', 'raptor'], mult: 1 }, premio: { oro: 80 } },
      { titulo: 'La fiebre verde', texto: '«La fiebre se lleva a los niños primero», dice Suyin. «La cura está en una raíz del norte, pero hasta encontrarla necesito comida para los enfermos.» Manda un convoy a Jade.', obj: { t: 'entregar', rec: { comida: 180 } }, premio: { oro: 80 } },
      { titulo: 'La destilación', texto: 'Suyin destila la raíz en un templo de la aldea, día y noche. Los saqueadores quieren la cura para venderla. Deja una guarnición en la aldea hasta que termine.', obj: { t: 'guarnicion', nombre: 'el templo de la aldea', donde: 'aldea', seg: 300, soldados: 10 }, premio: { oro: 100 } },
      { titulo: 'Contagio', texto: 'La fiebre verde aparece en tu propia ciudad. Llegan cientos de enfermos de Jade pidiendo entrar. Tus consejeros están divididos.', obj: { t: 'decidir', a: { texto: 'Cerrar las puertas para proteger a los tuyos', efecto: 'Jade se siente traicionada (relación −10), pero tu ciudad se salva sin riesgos.', rel: -10 }, b: { texto: 'Abrir las puertas y repartir comida', efecto: 'Gastas 100 de comida. Jade no lo olvidará (relación +20).', rel: 20, rec: { comida: 100 } } } },
      { titulo: 'Agua limpia', texto: 'Suyin enseña a tus curanderos que la fiebre viaja por el agua sucia. Construye una fuente en tu ciudad.', obj: { t: 'edificio', tipo: 'fuente', nombre: 'Fuente', n: 1 }, premio: { comida: 100 } },
      { titulo: 'Los jardines asediados', texto: 'Los saqueadores se han unido en una banda enorme y rodean Jadeópolis para robar toda la cura. Suyin, que nunca ha tocado un arma, sube a la muralla. Defiende la ciudad: dos oleadas.', obj: { t: 'batalla', nombre: 'Asedio de Jadeópolis', donde: 'capital', oleadas: 2, guardia: ['saqueador', 'saqueador', 'saqueador', 'lanzador', 'lanzador', 'raptor', 'raptor', 'jefe'], mult: 1.2 }, premio: { oro: 150 } },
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
  sal: {
    id: 'sal', imperio: 'sal', titulo: 'Lágrimas de Sal', relMin: -10, dinamica: 'ayuda', tam: 'pequeno', hostil: false, origen: 'imperio',
    encuentro: 'En la costa del Gremio de la Sal, el Faro de Cristal está apagado. A su pie, una farera de manos agrietadas, Nerea, se enfrenta sola con un farol a unos contrabandistas armados que descargan barriles de brea.',
    resumen: 'Los pozos del Gremio de la Sal saben a brea y el Faro de Cristal se ha apagado. Su farera sospecha de su propio gremio.',
    dama: { nombre: 'Nerea Salobre', titulo: 'la Guardiana del Faro', retrato: '🧂' },
    caps: [
      { titulo: 'Los contrabandistas del faro', texto: 'Los contrabandistas apagaron el faro para descargar de noche. Nerea no tiene más arma que su farol. Trae tus tropas y échalos de la costa.', obj: { t: 'batalla', nombre: 'Contrabandistas del faro', donde: 'aldea', oleadas: 1, guardia: ['pirata_tierra', 'pirata_tierra', 'pirata_tierra'], mult: 0.7 }, premio: { oro: 60 } },
      { titulo: 'El faro apagado', texto: '«Trescientos años guiando caravanas y ahora está a oscuras.» Nerea necesita madera seca para volver a encenderlo; su gremio no se la da. Manda un convoy.', obj: { t: 'entregar', rec: { madera: 120 } }, premio: { comida: 100 } },
      { titulo: 'Pozos amargos', texto: 'Los barriles de brea iban a los pozos de sal. Nerea te enseña un puñado de sal negra: «Si la gente come esto, enfermará.» Deja una guarnición en los pozos mientras ella los limpia.', obj: { t: 'guarnicion', nombre: 'los pozos de sal', donde: 'aldea', seg: 240, soldados: 10 }, premio: { oro: 100 } },
      { titulo: 'La sal envenenada', texto: 'Los contrabandistas confiesan: el Gremio lo sabe todo y piensa vender la sal envenenada igualmente, porque tirarla les arruinaría. Nerea llora de rabia.', obj: { t: 'decidir', a: { texto: 'Denunciar al Gremio en todos los mercados', efecto: 'El Gremio pierde clientes y te odia un poco (relación −15), pero nadie comerá sal negra.', rel: -15 }, b: { texto: 'Comprar la sal envenenada y destruirla en secreto', efecto: 'Pagas 150 de oro. El Gremio salva la cara y te lo agradece (relación +10).', rel: 10, rec: { oro: 150 } } } },
      { titulo: 'La Caravana Blanca', texto: 'Los contrabandistas de brea, sin negocio, se han juntado en una banda que ataca Salinas Grandes. Nerea guía a tus tropas por los saladares. Dos oleadas.', obj: { t: 'batalla', nombre: 'Asalto a Salinas Grandes', donde: 'capital', oleadas: 2, guardia: ['pirata_tierra', 'pirata_tierra', 'pirata_tierra', 'pirata_tierra', 'pirata_tierra', 'jefe'], mult: 0.66 }, premio: { oro: 150 } },
      { titulo: 'Un tratado de sal', texto: 'Tras la batalla, el Gremio está dispuesto a firmar contigo. Sin tratado, su consejo no escuchará a Nerea.', obj: { t: 'pacto' }, premio: { oro: 100 } },
      { titulo: 'El manantial blanco', texto: 'Bajo tu propio reino, Nerea descubre un manantial de sal pura, la más blanca que se ha visto. Vale una fortuna. «Esto salvaría al Gremio… o te haría rico a ti.»', obj: { t: 'decidir', a: { texto: 'Regalarlo al Gremio', efecto: 'El Gremio queda en deuda contigo (relación +15).', rel: 15 }, b: { texto: 'Explotarlo para tu reino', efecto: 'Ganas 200 de oro, y el Gremio te mira con envidia (relación −10).', rel: -10, rec: { oro: -200 } } } },
      { titulo: 'Luz en el faro', texto: 'El Faro de Cristal vuelve a brillar sobre la costa. Para que el Gremio bendiga lo que venga después, debe apreciarte.', obj: { t: 'rel', n: 50 } },
    ],
    finales: {
      aa: { titulo: 'La Gran Maestra de la Sal', esposa: false, bono: { comida: 0.05 }, texto: 'El Gremio, avergonzado, nombra a Nerea su Gran Maestra. No se casa contigo, pero tus graneros nunca volverán a pagar la sal.' },
      ab: { titulo: 'La farera del rey', esposa: true, bono: { oro: 0.1, comida: 0.06 }, texto: 'Nerea deja el Gremio que la traicionó y se casa contigo a la luz de su faro. Con tu manantial, tu sal es la más buscada del mundo.' },
      ba: { titulo: 'Sal y miel', esposa: true, bono: { comida: 0.12, animo: 2 }, texto: 'Nerea se casa contigo en Salinas Grandes, entre caravanas blancas. Nunca falta sal en las mesas de tu pueblo.' },
      bb: { titulo: 'La reina de la sal', esposa: true, bono: { oro: 0.15 }, texto: 'Nerea aprende de ti a pensar en grande: juntos controláis la sal de medio mundo.' },
      tragico: { titulo: 'El faro se derrumba', esposa: false, bono: {}, texto: 'El Gremio se volvió contra ti y mandó derribar el faro con Nerea dentro. Nunca volvió a encenderse.' },
    },
  },
  ...HIST_RPG,
  ...HIST_ENEMISTAD,
  ...HIST_MIXTAS,
};

export interface Prog { cap: number; /** v0.99.495 (H018): el asalto espera a que acabe la tregua */ espera?: boolean; /** v0.99.501 (H073): el capítulo del asalto se empezó con el Rey lejos: la vuelta a casa cuenta como parte del viaje */ desdeLejos?: boolean; /** v0.99.135: plan de batalla hecho en la tienda de campaña (enemigo más débil en ese capítulo) */ plan?: { cap: number; v: number }; /** v0.99.135: capítulo en el que ya se hizo la ofrenda del templo */ ofrenda?: number; /** v0.99.134: probabilidad extra de la operación en marcha (informes de la sala del consejo) */ opExtra?: number; /** v0.99.130: último capítulo cuya carta ya vio el jugador */ visto?: number; t: number; base: { hordas: number; abatidos: number }; marcas: ('a' | 'b')[]; fin: boolean; final?: IdFinal; /** oleadas vencidas en la batalla del capítulo */ ola: number; /** golpes (reinos hostiles): con GOLPES_MAX, final trágico */ golpes: number; /** peleas en solitario fallidas (cambia la clave del campamento) */ intento: number; /** operación secreta en marcha: segundos que le quedan */ op?: number; /** clave del asalto ya lanzado contra tu ciudad */ lanzado?: string; /** E109: la carta del final aún no se ha enseñado (se guarda por si se cierra el juego justo entonces) */ porVer?: boolean }
export interface Historias { prog: Partial<Record<IdHist, Prog>>; activa: IdHist | null; esposas: IdHist[]; reina: IdHist | null; cambioReina: number; /** v0.99.502 (H079): madres del Rey que reina o de uno anterior (clave de la familia): son Reina Madre, no esposas */ madres?: string[]; /** v0.99.136: esposas de luto tras la muerte del Rey (clave de la familia → segundo en que acaba) */ luto?: Record<string, number>; /** historias descubiertas (el Rey pasó por su reino) */ ofrecidas: IdHist[]; /** v0.99.495 (H018): tregua de historia (tregua.ts) */ tregua?: TRG.Tregua }
export const nuevasHistorias = (): Historias => ({ prog: {}, activa: null, esposas: [], reina: null, cambioReina: 0, ofrecidas: [] });
export const GOLPES_MAX = 2;
export function normalizarHistorias(x?: Partial<Historias>): Historias {
  const b = nuevasHistorias(), prog: Historias['prog'] = {};
  for (const id of IDS) {
    const p = x?.prog?.[id]; if (!p) continue;
    const n = HISTORIAS[id].caps.length;
    prog[id] = { cap: Math.min(n - 1, +p.cap || 0), t: +p.t || 0, base: { hordas: p.base?.hordas ?? 0, abatidos: p.base?.abatidos ?? 0 }, marcas: Array.isArray(p.marcas) ? p.marcas.filter((m) => m === 'a' || m === 'b') : [], fin: !!p.fin, final: p.final && FINALES.includes(p.final) ? p.final : undefined, ola: +p.ola || 0, golpes: +p.golpes || 0, intento: +p.intento || 0, ...(typeof p.op === 'number' && p.op > 0 ? { op: p.op, ...(typeof p.opExtra === 'number' ? { opExtra: Math.max(0, Math.min(0.15, p.opExtra)) } : {}) } : {}), ...(p.plan && typeof p.plan.v === 'number' ? { plan: { cap: +p.plan.cap || 0, v: Math.max(0, Math.min(PLAN_MAX, p.plan.v)) } } : {}), ...(typeof p.ofrenda === 'number' ? { ofrenda: p.ofrenda } : {}),
      ...(p.desdeLejos ? { desdeLejos: true } : {}), ...(typeof p.lanzado === 'string' ? { lanzado: p.lanzado } : {}) /* E106: el asalto en marcha sigue siendo el mismo */, ...(typeof p.visto === 'number' ? { visto: p.visto } : {}) /* E107: la carta ya leída no vuelve a salir */, ...(p.fin && p.porVer ? { porVer: true } : {}) };
  }
  // H018: partidas de antes de la tregua, a mitad de la cuenta de un asalto: la cuenta empieza de nuevo, con el aviso entero
  if (!x?.tregua) for (const id of IDS) { const p = prog[id]; if (p && !p.lanzado && HISTORIAS[id].caps[p.cap].obj.t === 'asalto') p.t = 0; }
  const ofrecidas = [...new Set([...(x?.ofrecidas ?? []), ...(Object.keys(prog) as IdHist[])])].filter((i) => IDS.includes(i));
  return { ...b, prog, ofrecidas, tregua: TRG.normalizar(x?.tregua), activa: x?.activa && IDS.includes(x.activa) && !prog[x.activa]?.fin ? x.activa : null, esposas: (x?.esposas ?? []).filter((i) => IDS.includes(i)), reina: x?.reina && IDS.includes(x.reina) ? x.reina : null, cambioReina: x?.cambioReina ?? 0, ...(x?.madres?.length ? { madres: x.madres.filter((k) => typeof k === 'string') } : {}), luto: Object.fromEntries(Object.entries(x?.luto ?? {}).filter(([k, v]) => typeof k === 'string' && typeof v === 'number' && v > 0)) };
}

/** Lo que la historia necesita saber de la partida en este momento. */
export interface Ctx {
  /** v0.99.495 (H018): hay tregua de historia: el asalto espera */ tregua?: boolean; /** v0.99.501 (H073): el Rey está lejos de su ciudad */ lejosCasa?: boolean;
  pob: number; soldados: number; eds: (tipo: string) => number; rel: (imp: string) => number; pacto: (imp: string) => string; hordas: number; abatidos: number; era: number; rec: Record<string, number>;
  enPersona: (imp: string) => boolean; hostil: (imp: string) => boolean;
  /** v0.99.131: tu ciudad no toca el mar (no puede tener puerto) */
  sinCosta?: boolean;
  /** ¿está el Rey en ese reino o en sus alrededores? (así se descubre la historia) */
  reyCerca: (imp: string) => boolean;
  /** tus soldados junto a su capital o a la aldea de la historia */
  tropasEn: (imp: string, donde: Donde) => number;
  /** ¿está el Rey en ese sitio, vivo y sin tropas suyas cerca? (Rey aventurero) */
  reySoloEn: (imp: string, donde: Donde) => boolean;
  victorias: (imp: string) => number; capitalReino: (imp: string) => boolean; plazas: (imp: string) => number; sometido: (imp: string) => boolean; capitales: number;
  /** azar para las operaciones secretas (por defecto Math.random) */
  azar?: () => number;
}

export function motivoNoEmpezar(s: Historias, id: IdHist, c: Ctx): string | null {
  const h = HISTORIAS[id], p = s.prog[id];
  if (p?.fin) return 'Historia terminada.';
  if (s.activa === id) return 'Ya la estás jugando.';
  if (!s.ofrecidas.includes(id)) return 'Ve con el Rey a ese reino para descubrir su historia.';
  if (!h.hostil && c.hostil(h.imperio)) return 'Ese reino te es hostil ahora mismo.';
  if (!p && !h.hostil && c.rel(h.imperio) < h.relMin) return `Necesitas relación ${h.relMin} con ese reino.`;
  return null;
}
const nuevoProg = (c: Ctx): Prog => ({ cap: 0, t: 0, base: { hordas: c.hordas, abatidos: c.abatidos }, marcas: [], fin: false, ola: 0, golpes: 0, intento: 0 });
/** Empieza (o retoma) una historia. Sólo se sigue una a la vez: las demás quedan en pausa con su progreso. */
export function empezar(s: Historias, id: IdHist, c: Ctx): string | null {
  const no = motivoNoEmpezar(s, id, c); if (no) return no;
  if (!s.prog[id]) s.prog[id] = nuevoProg(c);
  else s.prog[id]!.base = { hordas: c.hordas, abatidos: c.abatidos }; // al retomar, el contador del capítulo vuelve a empezar
  const p = s.prog[id]!; if (c.lejosCasa && HISTORIAS[id].caps[p.cap]?.obj.t === 'asalto' && p.t <= 0 && !p.lanzado) p.desdeLejos = true;
  s.activa = id; return null;
}
/** v0.99.501 (H073): lo que hay que saber ANTES de empezar o retomar una historia cuyo capítulo es un asalto a tu ciudad ('' si no lo es) */
export function avisoAsalto(s: Historias, id: IdHist, lejosCasa: boolean): string {
  const p = s.prog[id], cap = p?.fin ? undefined : HISTORIAS[id].caps[p?.cap ?? 0]; if (cap?.obj.t !== 'asalto') return '';
  return `Al empezarla atacan tu ciudad: tendrás ${reloj(AVISO_ASALTO)}${lejosCasa ? ' desde que vuelvas cerca de casa (hay tregua mientras viajas, y el guía te lleva gratis)' : ''}.`;
}
export const capituloDe = (s: Historias, id: IdHist) => { const p = s.prog[id]; return p && !p.fin ? HISTORIAS[id].caps[p.cap] : null; };

/** ¿Corre el reloj de este objetivo? (vigilias y guarniciones sólo con las tropas pedidas en su sitio) */
const corre = (o: Obj, imp: string, c: Ctx) => (o.t === 'asalto' ? true : o.t === 'aguantar' ? !o.soldados || c.soldados >= o.soldados : o.t === 'guarnicion' ? c.tropasEn(imp, o.donde) >= o.soldados : o.t === 'estancia' ? c.reySoloEn(imp, o.donde) : false);
/** ¿Cumplido el objetivo (los automáticos)? `entregar`, `decidir` y `batalla` se cumplen con botones o al vencer. */
const edsObj = (o: Extract<Obj, { t: 'edificio' }>, c: Ctx) => c.eds(o.tipo) + (o.alt && c.sinCosta ? c.eds(o.alt.tipo) : 0);
export function cumplido(o: Obj, p: Prog, imp: string, c: Ctx): boolean {
  switch (o.t) {
    case 'pob': return c.pob >= o.n;
    case 'soldados': return c.soldados >= o.n;
    case 'edificio': return edsObj(o, c) >= o.n;
    case 'rel': return c.rel(imp) >= o.n;
    case 'pacto': { const q = c.pacto(o.con ?? imp); return o.alianza ? q === 'alianza' : q !== 'ninguno'; }
    case 'hordas': return c.hordas - p.base.hordas >= o.n;
    case 'abatidos': return c.abatidos - p.base.abatidos >= o.n;
    case 'aguantar': case 'guarnicion': case 'estancia': return p.t >= o.seg;
    case 'capitalReino': return c.capitalReino(imp);
    case 'victorias': return c.victorias(imp) >= o.n;
    case 'plazas': return c.plazas(imp) >= o.n;
    case 'sometido': return c.sometido(imp);
    case 'capitales': return c.capitales >= o.n;
    case 'era': return c.era >= o.n;
    case 'visita': return c.enPersona(imp);
    default: return false;
  }
}
/** Probabilidad de éxito de una operación secreta (sube con los edificios que ayudan). */
export const probOperacion = (o: Extract<Obj, { t: 'operacion' }>, c: Ctx) => Math.min(0.95, o.prob + 0.12 * o.ayuda.filter((a) => c.eds(a.tipo) > 0).length);
/** Segundos de aviso antes de que un asalto llegue a tu ciudad. */
export const AVISO_ASALTO = 150; // v0.99.495 (H018): 2 min y medio de aviso, esté donde esté el Rey; si viene de un capítulo lejano, la cuenta espera a que acabe la tregua (tregua.ts)
const SOLA = 'Tu ciudad se defiende con sus torres, sus murallas y la tropa que dejaste: tú decides si vuelves.';
/** capítulos que se juegan lejos: conviene dejar guarnición en casa */
export const lejos = (o: Obj) => ['batalla', 'estancia', 'guarnicion', 'visita', 'capitalReino', 'victorias', 'plazas', 'sometido', 'capitales'].includes(o.t);
export const DEJA_GUARNICION = `Se juega lejos: las hordas esperan ${TRG.TOPE / 60} min como mucho. Deja tropa y torres en casa: si cae tu castillo, se acaba la partida. Un guía te acerca: «Viajar con guía», en Historias.`;
/** el capítulo activo se juega lejos, o es el asalto en casa que sigue a uno lejano */
export function capituloLejos(s: Historias, flechaLejos = false): boolean {
  const p = s.activa ? s.prog[s.activa] : undefined, caps = s.activa ? HISTORIAS[s.activa].caps : [], cap = p && !p.fin ? caps[p.cap] : undefined;
  if (!p || !cap) return false;
  return cap.obj.t === 'asalto' ? !!p.desdeLejos || (p.cap > 0 && lejos(caps[p.cap - 1].obj)) : lejos(cap.obj) || flechaLejos;
}
/** el primer reintento llega a los 2:30; desde el segundo, a los 10 min: con el Rey a media hora de casa te saqueaban la ciudad cada 3 min */
const RESPIRO = 450;
/** el asalto del capítulo activo aún no ha empezado a contar */
export const asaltoSinContar = (s: Historias): boolean => { const p = s.activa ? s.prog[s.activa] : undefined, cap = s.activa ? capituloDe(s, s.activa) : null; return !!p && cap?.obj.t === 'asalto' && p.t <= 0 && p.lanzado !== marcaAsalto(p); };
/** v0.99.500: el asalto del capítulo ya tiene la cuenta atrás en marcha: ningún guía se lleva al Rey (volver a casa, sí) */
export const asaltoEnCamino = (s: Historias): boolean => { const p = s.activa ? s.prog[s.activa] : undefined, cap = s.activa ? capituloDe(s, s.activa) : null; return !!p && cap?.obj.t === 'asalto' && !p.espera && p.t > 0 && p.lanzado !== marcaAsalto(p); };
/** v0.99.499 (H053): segundos de guardia del capítulo activo, si es de los de quedarse en un sitio (−1 si no) */
export const guardiaT = (s: Historias): number => { const p = s.activa ? s.prog[s.activa] : undefined, cap = s.activa ? capituloDe(s, s.activa) : null; return p && (cap?.obj.t === 'guarnicion' || cap?.obj.t === 'estancia') ? p.t : -1; };
/** capítulos completados de cada historia */
export const capsHechos = (s: Historias): Record<string, number> => Object.fromEntries(Object.entries(s.prog).map(([id, p]) => [id, p!.fin ? HISTORIAS[id as IdHist].caps.length : p!.cap]));
const marcaAsalto = (p: Prog) => `${p.cap}:${p.ola}:${p.intento}`;
export const reloj = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
/** v0.99.408: si el capítulo pide algo que tu era aún no tiene, se dice cuándo llega (antes parecía que la historia se había roto). */
const eraRec = (r: Recurso) => (RECURSOS_HIERRO.includes(r) ? 2 : RECURSOS_VAPOR.includes(r) ? 3 : RECURSOS_INDUSTRIA.includes(r) ? 4 : RECURSOS_ETER.includes(r) ? 5 : 1);
export function aunNo(o: Obj, c: Ctx): string {
  if (o.t === 'edificio') { const tipos = [o.tipo, ...(o.alt && c.sinCosta ? [o.alt.tipo] : [])], e = Math.min(...tipos.map((t) => DEF[t as keyof typeof DEF]?.era ?? 1)); return edsObj(o, c) < o.n && e > c.era ? ` · se puede construir desde la ${ERAS[e - 1].nombre}` : ''; }
  const pide = o.t === 'entregar' ? o.rec : o.t === 'operacion' ? o.coste : null; if (!pide) return '';
  const l = Object.entries(pide).filter(([k, v]) => eraRec(k as Recurso) > c.era && (c.rec[k] ?? 0) < (v ?? 0)).map(([k]) => `${NOMBRE_RECURSO[k as Recurso].toLowerCase()}: desde la ${ERAS[eraRec(k as Recurso) - 1].nombre}`);
  return l.length ? ` · ${l.join(', ')}` : '';
}
export function progreso(o: Obj, p: Prog, imp: string, c: Ctx): { texto: string; frac: number } {
  const f = (a: number, b: number) => Math.max(0, Math.min(1, a / b));
  switch (o.t) {
    case 'pob': return { texto: `Llega a ${o.n} vecinos (${Math.floor(c.pob)})`, frac: f(c.pob, o.n) };
    case 'soldados': return { texto: `Ten ${o.n} soldados (${c.soldados})`, frac: f(c.soldados, o.n) };
    case 'edificio': { const alt = o.alt && c.sinCosta ? ` (tu ciudad no da al mar: vale un ${o.alt.nombre})` : ''; return { texto: `Construye en tu ciudad: ${o.nombre}${alt} (${edsObj(o, c)}/${o.n})${aunNo(o, c)}`, frac: f(edsObj(o, c), o.n) }; }
    case 'rel': return { texto: `Relación ${o.n} con el reino (${Math.round(c.rel(imp))}): sube con regalos, tratados, visitas del Rey y una ofrenda en su templo`, frac: f(c.rel(imp), o.n) };
    case 'pacto': { const con = o.conNombre ? `con ${o.conNombre}` : 'con el reino'; return { texto: o.alianza ? `Firma una alianza ${con}` : `Firma un tratado ${con} (paz, comercio o alianza)`, frac: cumplido(o, p, imp, c) ? 1 : 0 }; }
    case 'hordas': { const n = c.hordas - p.base.hordas; return { texto: `Rechaza ${o.n} hordas (${n}/${o.n})`, frac: f(n, o.n) }; }
    case 'abatidos': { const n = c.abatidos - p.base.abatidos; return { texto: `Abate ${o.n} enemigos (${n}/${o.n})`, frac: f(n, o.n) }; }
    case 'aguantar': return { texto: `Aguanta ${Math.round(o.seg / 60)} min${o.soldados ? ` con ${o.soldados} soldados o más${c.soldados < o.soldados ? ` (tienes ${c.soldados}: el tiempo se para)` : ''}` : ''} (${reloj(p.t)})`, frac: f(p.t, o.seg) };
    case 'guarnicion': { const n = c.tropasEn(imp, o.donde); return { texto: `Guarnición en ${o.nombre}: ${o.soldados} soldados durante ${Math.round(o.seg / 60)} min (allí tienes ${n}${n < o.soldados ? ': el tiempo se para' : ''}) · ${reloj(p.t)}`, frac: f(p.t, o.seg) }; }
    case 'batalla': return o.solo
      ? { texto: `${o.nombre}: pelea SOLO con el Rey junto a ${o.donde === 'capital' ? 'su capital' : 'su ciudad'} (si llevas soldados, no aparecen)`, frac: f(p.ola, o.oleadas) }
      : { texto: `${o.nombre}: vence ${o.oleadas > 1 ? `${o.oleadas} oleadas (${p.ola}/${o.oleadas})` : 'al enemigo'} con tus tropas junto a ${o.donde === 'capital' ? 'su capital' : 'su ciudad'}`, frac: f(p.ola, o.oleadas) };
    case 'estancia': { const ok = c.reySoloEn(imp, o.donde); return { texto: `Vive de incógnito en ${o.nombre} ${Math.round(o.seg / 60)} min: el Rey allí y sin tropas cerca${ok ? '' : ' (ahora no: el tiempo se para)'} · ${reloj(p.t)}`, frac: f(p.t, o.seg) }; }
    case 'capitalReino': return { texto: 'Conquista la capital de ese reino con tu ejército', frac: c.capitalReino(imp) ? 1 : 0 };
    case 'victorias': return { texto: `Saquea ${o.n} ciudades de ese reino (${c.victorias(imp)})`, frac: f(c.victorias(imp), o.n) };
    case 'plazas': return { texto: `Toma ${o.n} poblados de ese reino (${c.plazas(imp)})`, frac: f(c.plazas(imp), o.n) };
    case 'sometido': return { texto: 'Toma su capital con tu ejército', frac: c.sometido(imp) ? 1 : 0 };
    case 'capitales': return { texto: `Conquista ${o.n} capitales de las Tierras Reinadas (${c.capitales})`, frac: f(c.capitales, o.n) };
    case 'era': return { texto: `Alcanza la era ${o.n} (estás en la ${c.era})`, frac: f(c.era, o.n) };
    case 'visita': return { texto: 'Ve con el Rey a la capital del reino', frac: c.enPersona(imp) ? 1 : 0 };
    case 'entregar': return { texto: `Manda un convoy con ${textoRec(o.rec)}${aunNo(o, c)}`, frac: falta(c.rec, o.rec) ? 0 : 1 };
    case 'decidir': return { texto: 'Decide', frac: 0 };
    case 'operacion': { const pr = Math.round(probOperacion(o, c) * 100), mejora = o.ayuda.filter((a) => c.eds(a.tipo) < 1).map((a) => a.nombre);
      return p.op !== undefined ? { texto: `${o.icono} ${o.nombre}: en marcha, ${reloj(p.op)} (éxito ${pr} %)`, frac: f(o.seg - p.op, o.seg) }
        : { texto: `${o.icono} ${o.nombre}: cuesta ${textoRec(o.coste)} · éxito ${pr} %${mejora.length ? ` (sube con: ${mejora.join(', ')})` : ''}${aunNo(o, c)}`, frac: 0 }; }
    case 'asalto': { const lanz = p.lanzado === marcaAsalto(p);
      return lanz ? { texto: `🔥 ${o.nombre}: ¡defiende tu ciudad! Que no lleguen al castillo${o.oleadas > 1 ? ` (asalto ${p.ola + 1}/${o.oleadas})` : ''}`, frac: f(p.ola, o.oleadas) }
        : p.espera ? { texto: `🔥 ${o.nombre}: hay tregua. Atacarán tu ciudad ${reloj(AVISO_ASALTO - p.t)} después de que vuelvas cerca de casa o de que se acabe`, frac: f(p.ola, o.oleadas) }
        : { texto: `🔥 ${o.nombre}: llegan a tu ciudad en ${reloj(Math.max(0, AVISO_ASALTO - p.t))}${o.oleadas > 1 ? ` (asalto ${p.ola + 1}/${o.oleadas})` : ''}: prepara murallas, torres y tropas`, frac: f(p.ola, o.oleadas) }; }
  }
}
export const textoRec = (r: Rec) => Object.entries(r).map(([k, v]) => `${v} ${(NOMBRE_RECURSO[k as Recurso] ?? k).toLowerCase()}`).join(', ');
const falta = (rec: Record<string, number>, r: Rec) => Object.entries(r).some(([k, v]) => (v ?? 0) > 0 && (rec[k] ?? 0) < (v ?? 0));

export interface Paso { avisos: { texto: string; tipo: 'bien' | 'mal' }[]; premio: Rec; rel: number; final?: { id: IdHist; fin: IdFinal }; /** v0.99.495 (H022): combate perdido: sale en una sola carta, con el capítulo por el que se sigue */ perdida?: { id: IdHist; titulo: string; texto: string; sigue: string }; /** historia recién descubierta (para abrir su panel) */ nueva?: IdHist }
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
  p.cap++; p.t = 0; p.ola = 0; p.op = undefined; p.lanzado = undefined; p.desdeLejos = undefined; p.base = { hordas: c.hordas, abatidos: c.abatidos };
  if (p.cap >= h.caps.length) terminar(s, id, finalDe(p), r);
  else r.avisos.push({ texto: `📖 ${h.titulo} · capítulo ${p.cap + 1}: «${h.caps[p.cap].titulo}».${h.caps[p.cap].obj.t === 'asalto' ? c.tregua && lejos(cap.obj) ? ` ⚠ Van a por tu ciudad: atacarán ${reloj(AVISO_ASALTO)} después de que vuelvas cerca de casa o de que se acabe la tregua.` : ` ⚠ Atacarán tu ciudad en ${reloj(AVISO_ASALTO)}. ${SOLA}` : lejos(h.caps[p.cap].obj) ? ` ${DEJA_GUARNICION}` : ''}`, tipo: h.caps[p.cap].obj.t === 'asalto' ? 'mal' : 'bien' });
}
/** Descubre historias (el Rey en su reino) y avanza la activa: relojes de vigilias y guarniciones, y objetivos cumplidos.
 *  Si un reino amistoso se vuelve hostil a mitad de su historia, llega el final trágico. */
export function tick(s: Historias, c: Ctx, dt: number): Paso {
  const r = vacio();
  for (const id of IDS) {
    if (s.ofrecidas.includes(id)) continue;
    const h = HISTORIAS[id];
    if (!c.reyCerca(h.imperio) || (!h.hostil && c.hostil(h.imperio))) continue;
    s.ofrecidas.push(id); r.nueva = id;
    r.avisos.push({ texto: `📖 ${h.encuentro} (Nueva historia: «${h.titulo}». Ábrela en Imperios.)`, tipo: 'bien' });
  }
  const id = s.activa; if (!id) return r;
  const h = HISTORIAS[id], p = s.prog[id]; if (!p || p.fin) { s.activa = null; return r; }
  if (!h.hostil && c.hostil(h.imperio)) { terminar(s, id, 'tragico', r); return r; }
  const cap = h.caps[p.cap];
  if (cap.obj.t === 'asalto' && p.lanzado !== marcaAsalto(p) && p.t < AVISO_ASALTO - 60 && p.t + dt >= AVISO_ASALTO - 60) r.avisos.push({ texto: `🔥 ${cap.obj.nombre}: atacarán tu ciudad en un minuto. ${SOLA}`, tipo: 'mal' }); // H018
  const espera = !!c.tregua && asaltoSinContar(s) && capituloLejos(s);
  if (p.espera && !espera && asaltoSinContar(s)) r.avisos.push({ texto: `🔥 ${cap.obj.t === 'asalto' ? cap.obj.nombre : ''}: atacarán tu ciudad en ${reloj(AVISO_ASALTO - p.t)}. ${SOLA}`, tipo: 'mal' });
  p.espera = espera || undefined;
  if (!espera && corre(cap.obj, h.imperio, c)) p.t += dt;
  if (cap.obj.t === 'operacion' && p.op !== undefined) {
    p.op -= dt;
    if (p.op <= 0) {
      p.op = undefined;
      if ((c.azar ?? Math.random)() < Math.min(0.95, probOperacion(cap.obj, c) + (p.opExtra ?? 0))) { r.avisos.push({ texto: `${cap.obj.icono} ${cap.obj.nombre}: ¡ha salido bien!`, tipo: 'bien' }); avanzar(s, id, c, r); }
      else { r.rel = -5; r.avisos.push({ texto: `${cap.obj.icono} ${cap.obj.nombre}: ha fracasado. Han descubierto a tus agentes (relación −5) y se ha perdido lo pagado. Puedes volver a intentarlo.`, tipo: 'mal' }); }
    }
    return r;
  }
  if (cumplido(cap.obj, p, h.imperio, c)) avanzar(s, id, c, r);
  return r;
}
/** v0.99.133: el Rey ha hecho la escena de la taberna: la estancia de incógnito se da por cumplida (avanza en el siguiente tick). */
export function completarEstancia(s: Historias): boolean {
  const id = s.activa, cap = id ? capituloDe(s, id) : null;
  if (!id || !cap || cap.obj.t !== 'estancia') return false;
  const p = s.prog[id]!; p.t = Math.max(p.t, cap.obj.seg); return true;
}
/** Batalla de la historia activa: dónde y con qué (para que main ponga el campamento). `clave` cambia en cada oleada. */
export function batallaActiva(s: Historias): { clave: string; imperio: string; donde: Donde; guardia: string[]; mult: number; nombre: string; solo: boolean } | null {
  const id = s.activa, cap = id ? capituloDe(s, id) : null;
  if (!id || !cap || cap.obj.t !== 'batalla') return null;
  const p = s.prog[id]!;
  return { clave: `hist:${id}:${p.cap}:${p.ola}:${p.intento}`, imperio: HISTORIAS[id].imperio, donde: cap.obj.donde, guardia: cap.obj.guardia, mult: cap.obj.mult * (1 - (p.plan && p.plan.cap === p.cap ? p.plan.v : 0)), nombre: cap.obj.nombre, solo: !!cap.obj.solo };
}
/** v0.99.135: cada pista del plan de batalla (tienda de campaña) quita un 5 % de fuerza al enemigo, hasta un 15 %. */
export const PLAN_PISTA = 0.05, PLAN_MAX = 0.15;
export function planBatalla(s: Historias): number { const id = s.activa, p = id ? s.prog[id] : null; return p?.plan && p.plan.cap === p.cap ? p.plan.v : 0; }
/** Guarda el plan hecho en la tienda (vale para todas las oleadas del capítulo; si repites, se queda el mejor). */
export function planear(s: Historias, pistas: number): boolean {
  const id = s.activa, cap = id ? capituloDe(s, id) : null; if (!id || !cap || cap.obj.t !== 'batalla') return false;
  const p = s.prog[id]!, v = Math.min(PLAN_MAX, Math.max(0, pistas) * PLAN_PISTA);
  p.plan = { cap: p.cap, v: Math.max(v, planBatalla(s)) }; return true;
}
/** v0.99.135: ofrenda del templo en un capítulo de «relación»: una vez por capítulo. */
export const OFRENDA_REL = 5;
export function puedeOfrenda(s: Historias): boolean { const id = s.activa, cap = id ? capituloDe(s, id) : null; return !!id && !!cap && cap.obj.t === 'rel' && s.prog[id]!.ofrenda !== s.prog[id]!.cap; }
export function hacerOfrenda(s: Historias): boolean { if (!puedeOfrenda(s)) return false; const p = s.prog[s.activa!]!; p.ofrenda = p.cap; return true; }
/** Lugar de la historia activa (batalla o guarnición), para la flecha y el minimapa. */
export function lugarActivo(s: Historias): { imperio: string; donde: Donde; nombre: string } | null {
  const id = s.activa, cap = id ? capituloDe(s, id) : null;
  if (!id || !cap || (cap.obj.t !== 'batalla' && cap.obj.t !== 'guarnicion' && cap.obj.t !== 'estancia')) return null;
  return { imperio: HISTORIAS[id].imperio, donde: cap.obj.donde, nombre: cap.obj.nombre };
}
/** Se ha vaciado un campamento de historia: oleada vencida (y, si era la última, capítulo superado). */
export function campamentoVencido(s: Historias, clave: string, c: Ctx): Paso {
  const r = vacio(), b = batallaActiva(s);
  if (!b || b.clave !== clave) return r;
  const id = s.activa!, p = s.prog[id]!, cap = capituloDe(s, id)!, o = cap.obj as Extract<Obj, { t: 'batalla' }>;
  if (o.solo && c.tropasEn(b.imperio, o.donde) > 0) { p.intento++; r.avisos.push({ texto: `🗡 ${o.nombre}: te han visto con tus soldados. No cuenta: vuelve con el Rey solo.`, tipo: 'mal' }); return r; }
  p.ola++;
  if (p.ola >= o.oleadas) avanzar(s, id, c, r);
  else r.avisos.push({ texto: `⚔ ${o.nombre}: oleada ${p.ola}/${o.oleadas} vencida. ¡Llegan más!`, tipo: 'bien' });
  return r;
}
/** Botón «Lanzar» de una operación secreta: devuelve lo que cuesta (o un motivo). */
export function lanzarOperacion(s: Historias, c: Ctx, extra = 0): { coste?: Rec; no?: string } {
  const id = s.activa, cap = id ? capituloDe(s, id) : null;
  if (!id || !cap || cap.obj.t !== 'operacion') return { no: 'No hay ninguna operación que lanzar.' };
  const p = s.prog[id]!;
  if (p.op !== undefined) return { no: 'La operación ya está en marcha.' };
  if (falta(c.rec, cap.obj.coste)) return { no: `Te falta: ${textoRec(cap.obj.coste)}.` };
  p.op = cap.obj.seg; p.opExtra = Math.max(0, Math.min(0.15, extra)); return { coste: cap.obj.coste };
}
/** Final cuya carta no llegó a verse (se cerró el juego antes). */
export const finalPorVer = (s: Historias): { id: IdHist; fin: IdFinal } | null => { const id = IDS.find((i) => s.prog[i]?.fin && s.prog[i]?.porVer && s.prog[i]?.final); return id ? { id, fin: s.prog[id]!.final! } : null; };
/** Asalto de la historia activa listo para lanzarse contra tu ciudad (ya pasó el aviso y no se ha lanzado). */
export function asaltoPendiente(s: Historias): { imperio: string; nombre: string; tropas: string[]; mult: number; asesinos: boolean } | null {
  const id = s.activa, cap = id ? capituloDe(s, id) : null;
  if (!id || !cap || cap.obj.t !== 'asalto') return null;
  const p = s.prog[id]!;
  if (p.lanzado === marcaAsalto(p) || p.t < AVISO_ASALTO) return null;
  return { imperio: HISTORIAS[id].imperio, nombre: cap.obj.nombre, tropas: cap.obj.tropas, mult: cap.obj.mult, asesinos: !!cap.obj.asesinos };
}
export function asaltoLanzado(s: Historias) { const p = s.activa ? s.prog[s.activa] : undefined; if (p) p.lanzado = marcaAsalto(p); }
/** El asalto lanzado se ha perdido (p. ej. al recargar la partida): se vuelve a lanzar tras un aviso corto. */
export function asaltoPerdido(s: Historias) { const p = s.activa ? s.prog[s.activa] : undefined; if (p?.lanzado && p.lanzado === marcaAsalto(p)) { p.lanzado = undefined; p.t = Math.min(p.t, AVISO_ASALTO - 15); } }
/** Ha terminado el asalto contra tu ciudad: rechazado (avanza) o con saqueo (el golpe lo cuenta `golpe`; vuelven a intentarlo). */
export function asaltoAcabado(s: Historias, saqueado: boolean, c: Ctx): Paso {
  const r = vacio(), id = s.activa, cap = id ? capituloDe(s, id) : null;
  if (!id || !cap || cap.obj.t !== 'asalto') return r;
  const p = s.prog[id]!, o = cap.obj;
  if (p.lanzado !== marcaAsalto(p)) return r;
  p.t = 0; p.lanzado = undefined;
  if (saqueado) { p.intento++; /* v0.99.501 (H074): los asaltos ya rechazados del capítulo no se repiten */ if (p.intento % 1000 > 1) p.t = -RESPIRO; r.avisos.push({ texto: `🔥 ${o.nombre}: han llegado demasiados a tu castillo. Repites ${o.oleadas > 1 ? `el asalto ${p.ola + 1} de ${o.oleadas}` : 'este capítulo'}: volverán en ${reloj(AVISO_ASALTO - p.t)}. Refuerza las defensas.`, tipo: 'mal' }); r.perdida = { id, titulo: 'Han golpeado tu castillo', texto: `${o.nombre}: han entrado en tu ciudad y han golpeado tu castillo. No pierdes la historia: solo se repite ${o.oleadas > 1 ? `este asalto (${p.ola + 1} de ${o.oleadas})` : 'este capítulo'}.`, sigue: `${p.ola ? 'Sigues en' : 'Repites'} el capítulo ${p.cap + 1}, «${cap.titulo}». Volverán en ${reloj(AVISO_ASALTO - p.t)}: refuerza murallas, torres y tropa.` }; return r; }
  p.ola++;
  if (p.ola >= o.oleadas) { r.avisos.push({ texto: `🛡 ${o.nombre}: ¡asalto rechazado!`, tipo: 'bien' }); avanzar(s, id, c, r); }
  else r.avisos.push({ texto: `🛡 ${o.nombre}: asalto ${p.ola}/${o.oleadas} rechazado. Preparan otro: llegará en ${reloj(AVISO_ASALTO)}.`, tipo: 'bien' });
  return r;
}
/** v0.99.531 (H109): ¿está el Rey en la batalla del capítulo, ya empezada? Tiene que haber cerca enemigos vivos de su campamento. Las batallas son siempre fuera: una horda, la luna roja,
 *  un rival o las criaturas de la noche que lleguen a tu ciudad no son la batalla (una horda rechazada borraba la historia entera). */
export const CERCA_BATALLA = 30;
export function enBatalla(s: Historias, rey: { x: number; y: number }, us: readonly { campamento?: string; bando?: string; vida: number; x: number; y: number }[]): boolean {
  const b = batallaActiva(s); return !!b && us.some((u) => u.campamento === b.clave && u.bando !== 'rey' && u.vida > 0 && Math.hypot(u.x - rey.x, u.y - rey.y) < CERCA_BATALLA);
}
/** v0.99.147 (pedido del usuario): PERDER = EMPEZAR DE NUEVO. Si cae el Rey en la batalla de un capítulo (enBatalla)
 *  (también la pelea en solitario), la historia vuelve a su capítulo 1 y se pierde todo el progreso. Las historias descubiertas se conservan.
 *  `intento` sube en bloques de 1000 para que los campamentos nuevos no se confundan con los antiguos. */
export function golpe(s: Historias, motivo: string, c?: Ctx): Paso {
  const r = vacio(), id = s.activa; if (!id) return r;
  const h = HISTORIAS[id], p = s.prog[id], cap = capituloDe(s, id); if (!p || p.fin || !cap) return r;
  if (cap.obj.t !== 'batalla') return r; // v0.99.495 (H018): perder un asalto a tu ciudad repite solo ese capítulo (asaltoAcabado)
  const n = reinicios(p) + 1;
  s.prog[id] = { ...(c ? nuevoProg(c) : { cap: 0, t: 0, base: { hordas: 0, abatidos: 0 }, marcas: [], fin: false, ola: 0, golpes: 0, intento: 0 }), intento: n * 1000 };
  r.avisos.push({ texto: `💀 ${motivo}: has perdido en «${h.titulo}». La historia empieza de nuevo desde el capítulo 1 (derrotas: ${n}).`, tipo: 'mal' });
  r.perdida = { id, titulo: 'Has perdido la historia', texto: `${motivo} en el capítulo ${p.cap + 1}, «${cap.titulo}». Al perder una batalla de la historia, se vuelve al principio.`, sigue: `Empiezas otra vez por el capítulo 1, «${h.caps[0].titulo}». Derrotas: ${n}. Antes de volver a la batalla, prepara más tropa y curas.` };
  return r;
}
/** Cuántas veces has perdido y reiniciado esta historia. */
export const reinicios = (p: Prog): number => Math.floor((p.intento || 0) / 1000);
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
/** Bono de un final ya escalado por el tamaño del reino. */
export function bonoFinal(id: IdHist, fin: IdFinal): Bono {
  const h = HISTORIAS[id], m = MULT_TAM[h.tam], b: Bono = {};
  for (const [k, v] of Object.entries(h.finales[fin].bono)) b[k as keyof Bono] = k === 'animo' ? Math.round((v ?? 0) * m) : (v ?? 0) * m;
  return b;
}
/** Bonificación total del mandato: la Reina da su bono entero, cada otra esposa un tercio y los legados (finales sin boda) el suyo. */
export function efectos(s: Historias, ahoraSeg = RLJ.ahora() / 1000): Required<Bono> {
  const t: Required<Bono> = { prod: 0, oro: 0, comida: 0, ataque: 0, animo: 0, consumo: 0 };
  for (const id of IDS) {
    const p = s.prog[id]; if (!p?.fin || !p.final) continue;
    const f = HISTORIAS[id].finales[p.final], k = f.esposa ? ((s.luto?.['h:' + id] ?? 0) > ahoraSeg ? 0 : id === s.reina ? 1 : CONSORTE) : 1, b = bonoFinal(id, p.final); // de luto no ayuda
    for (const key of Object.keys(t) as (keyof Bono)[]) t[key] += (b[key] ?? 0) * k;
  }
  t.animo = Math.round(t.animo);
  return t;
}
export function coronar(s: Historias, id: IdHist, ahoraSeg: number): string | null {
  if (!s.esposas.includes(id)) return 'No es tu esposa.';
  if (s.reina === id) return 'Ya es la Reina.';
  if ((s.luto?.['h:' + id] ?? 0) > ahoraSeg) return 'Está de luto por el Rey caído.';
  if (ahoraSeg < s.cambioReina) return `Espera ${Math.ceil((s.cambioReina - ahoraSeg) / 60)} min para cambiar de Reina.`;
  s.reina = id; s.cambioReina = ahoraSeg + ESPERA_REINA; return null;
}
export const textoBono = (b: Bono) => [b.prod && `producción +${Math.round(b.prod * 100)} %`, b.oro && `oro ${b.oro > 0 ? '+' : ''}${Math.round(b.oro * 100)} %`, b.comida && `comida +${Math.round(b.comida * 100)} %`, b.ataque && `ataque +${Math.round(b.ataque * 100)} %`, b.animo && `ánimo ${b.animo > 0 ? '+' : ''}${b.animo}`, b.consumo && `consumo ${Math.round(b.consumo * 100)} %`].filter(Boolean).join(', ');
