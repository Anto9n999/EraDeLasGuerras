import { LLEVA_MIASMA } from './arboles';
// v0.99.46: consejos contextuales. Cuando pasa algo concreto en la partida (hambre, vecinos parados, horda cerca sin tropas,
// incendio, era lista…) sale UNA vez un consejo corto que dice qué hacer. Se muestran en la misma cajita del tutorial,
// después del tutorial básico, de uno en uno y con un respiro entre consejos. Sin DOM.

export interface CtxPista {
  comida: number; /** comida que se gana (+) o pierde (−) por minuto */ comidaMin: number;
  poblacion: number; vivienda: number; parados: number;
  /** segundos que faltan para la próxima horda (Infinity si no se sabe) */ hordaEn: number; soldados: number;
  fuegos: number; animo: number; era: number;
  /** ya se cumplen los requisitos para pasar de era */ eraLista: boolean;
  /** Era Industrial y aún sin Llama de llamas: se dice desde el principio (H089), que lo que pide lleva tiempo */ faltaLlama: boolean;
  /** bestias adultas del establo sin barda (solo cuenta si ya puede pagarse la de cuero) */ sinBarda: number;
  /** la lealtad más baja de los nobles (0-100) */ lealtadMin: number;
  puedeCoronar: boolean; castilloListo: boolean; murallas: number; reliquias: number; madera: number;
}
export interface Pista { id: string; titulo: string; texto: (c: CtxPista) => string; cuando: (c: CtxPista) => boolean; /** si lo tiene, el texto se pone al día mientras se ve y el consejo se quita solo cuando ya no toca */ sigue?: (c: CtxPista) => boolean }

export const PISTAS: Pista[] = [
  { id: 'hambre', titulo: 'Tu gente pasa hambre', texto: (c) => `Pierdes ${Math.round(-c.comidaMin)} de comida por minuto. Construye otra granja o un pesquero, caza con el Rey o compra comida en el mercado.`, cuando: (c) => c.comidaMin < -2 && c.comida < 80 },
  { id: 'parados', titulo: 'Vecinos sin trabajo', texto: (c) => `Tienes ${c.parados} vecinos parados. Construye edificios que den trabajo (aserradero, cantera, taller…) o súbelos de nivel para que haya más puestos.`, cuando: (c) => c.parados >= 6 && c.poblacion >= 16 },
  { id: 'sintecho', titulo: 'Falta vivienda', texto: () => 'Hay más gente que casas: los que duermen en la calle bajan el ánimo. Construye casas o mejora el castillo.', cuando: (c) => c.poblacion > c.vivienda + 1 },
  { id: 'horda', titulo: 'Se acerca una horda', texto: (c) => `Llega en ${Math.ceil(c.hordaEn)} s y ${c.soldados ? `solo tienes ${c.soldados} soldado${c.soldados === 1 ? '' : 's'}` : 'no tienes soldados'}. Entrena tropas en el cuartel, levanta una torre y mira los preparativos de defensa en el castillo.`, cuando: (c) => c.hordaEn > 0 && c.hordaEn < 70 && c.soldados < 3, sigue: (c) => c.hordaEn > 0 && c.hordaEn < 70 && c.soldados < 3 },
  { id: 'fuego', titulo: '¡Fuego!', texto: () => 'Un edificio arde y no produce. Un pozo cerca apaga el fuego antes; en eras avanzadas, el cuartel de bomberos lo hace solo.', cuando: (c) => c.fuegos > 0 },
  { id: 'animo', titulo: 'El pueblo está descontento', texto: () => 'Con el ánimo bajo hay protestas y la gente se marcha. Tabernas, templos, plazas y fiestas lo suben; mira «Vecinos» para ver las causas.', cuando: (c) => c.animo < 40 && c.poblacion >= 10 },
  { id: 'muralla', titulo: 'Ciérrate con murallas', texto: () => 'Desde la Era del Hierro las hordas son más duras. Una muralla cerrada alrededor de la ciudad (con puertas) y fosos al lado frenan mucho a los saurios.', cuando: (c) => c.era >= 2 && c.murallas === 0 },
  { id: 'castillo', titulo: 'Puedes mejorar el castillo', texto: () => 'Ya tienes lo que pide la siguiente mejora del castillo: más territorio y más vivienda. Ábrelo y pulsa «Mejorar».', cuando: (c) => c.castilloListo },
  { id: 'era', titulo: 'Puedes cambiar de era', texto: () => 'Cumples todo para la siguiente era. Ve a la Biblioteca (en la Era Tribal, a la Plaza) y avanza: tendrás edificios y tropas nuevas (y hordas más fuertes).', cuando: (c) => c.eraLista },
  { id: 'llama', titulo: 'Falta la Llama de llamas', texto: () => 'Para la Era del Éter necesitas una Llama de llamas en el establo. Solo vive en un sitio del mundo: el Claro de las Llamas Rosas, un claro de cristales en las Tierras Reinadas, muy lejos al este. La flecha rosa y el mapa te llevan cerca. Antes de ir, ten un Rey de nivel 19, un Nido de dragones y la Casa del domador: sin eso no se puede capturar. Quédate por allí hasta que salga una. ' + LLEVA_MIASMA + ' Debilítala y captúrala con E: si se suelta, la próxima vez es más fácil.', cuando: (c) => c.faltaLlama },
  { id: 'barda', titulo: 'Protege a tus bestias', texto: (c) => `${c.sinBarda} bestia${c.sinBarda === 1 ? '' : 's'} sin barda. En el establo puedes ponerles armadura: más vida, y en eras altas más ataque.`, cuando: (c) => c.sinBarda > 0 },
  { id: 'noble', titulo: 'Un noble conspira', texto: () => 'La lealtad de uno de tus nobles está muy baja. Mira «La Corte» en el panel del Rey: un regalo a tiempo evita una rebelión.', cuando: (c) => c.lealtadMin < 35 },
  { id: 'reliquia', titulo: 'Busca reliquias', texto: () => 'Las ruinas antiguas (columnas rotas) guardan reliquias con bonos permanentes. Vence a sus guardianes con el Rey y tu ejército.', cuando: (c) => c.era >= 2 && c.reliquias === 0 },
  { id: 'madera', titulo: 'Te quedas sin madera', texto: () => 'Casi todo se construye con madera. Pon un aserradero junto a un bosque, o abre el que tienes y mira si le faltan árboles o trabajadores.', cuando: (c) => c.madera < 40 },
  { id: 'corona', titulo: 'Ya puedes coronarte', texto: () => 'Cumples todo para ser Emperador. En el panel del Rey, «Coronarte Emperador», y después desafía al Rey Saurio.', cuando: (c) => c.puedeCoronar },
  // I061: lo que antes eran pasos del tutorial, cuando ya hay algo que mirar
  { id: 'recursos', titulo: 'Tus recursos', texto: () => 'Arriba ves lo que tienes y lo que ganas por minuto: verde es bueno, rojo es que pierdes. Toca uno para ver de dónde sale y en qué se va.', cuando: (c) => c.poblacion >= 4 },
  { id: 'trabajadores', titulo: 'Tus trabajadores', texto: () => 'Los vecinos buscan trabajo solos. Toca un edificio y, con «+» y «−», decides tú cuántos trabajan en él.', cuando: (c) => c.poblacion >= 8 },
];

/** Segundos mínimos entre dos consejos. */
export const RESPIRO_S = 90;
/** `vistas` puede ser el mismo registro que los «vistos» del tutorial (claves «p:id»): así se guarda con él. */
export interface EstadoPistas { vistas: Record<string, 1>; espera: number }
export const nuevo = (): EstadoPistas => ({ vistas: {}, espera: 30 });

/** El consejo que toca enseñar ahora (o null). `dt` = segundos desde la última llamada. */
export function elegir(e: EstadoPistas, c: CtxPista, dt: number): Pista | null {
  e.espera = Math.max(0, e.espera - dt);
  if (e.espera > 0) return null;
  return PISTAS.find((p) => !e.vistas['p:' + p.id] && p.cuando(c)) ?? null;
}
/** El jugador lo ha leído: no vuelve a salir y hay un respiro hasta el siguiente. */
export function vista(e: EstadoPistas, id: string) { e.vistas['p:' + id] = 1; e.espera = RESPIRO_S; }
