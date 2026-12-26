// v0.99.243: LOS PADRES DEL REY. Al empezar la aventura (antes de personalizar al Rey) se eligen un padre y una madre
// entre 30 (15 y 15). Al menos uno tiene que ser noble: sin sangre noble no hay corona. Cada uno da bonos distintos
// que leen las mismas funciones que el árbol de habilidades (habilidades.ts). Al confirmar se cuenta un pequeño
// contexto aleatorio (solo narrativo) según la pareja elegida.
import { coma } from './numeros';

/** Lo que puede mejorar un padre. ataque/vida: puntos fijos del Rey; el resto, fracciones (0.1 = +10 %) o puntos de felicidad. */
export type ClaveBono = 'ataque' | 'vida' | 'vel' | 'impuestos' | 'obras' | 'felicidad' | 'venta' | 'investigacion' | 'captura' | 'recurso' | 'bestias' | 'tropas';
export type Bonos = Partial<Record<ClaveBono, number>>;

/** Cómo se dibuja: ficha del generador de retratos grandes (render/retratos.ts, el de las princesas). Solo retrato: no salen en el mapa. */
export interface AspectoPadre { viejo?: boolean; peinado: string; torso: string; extras: string[]; rasgos?: Record<string, unknown>; ropa: string; ropa2: string; fondo: string; piel: string; pelo: string; ojos: string }
export interface DefPadre {
  id: string; mujer: boolean; noble: boolean; nombre: string; titulo: string; oficio: string;
  desc: string; bonos: Bonos; aspecto: AspectoPadre; /** frase para el contexto: «tu padre/madre …» */ frase: string;
}

const P = (peinado: string, torso: string, extras: string[], ropa: string, ropa2: string, fondo: string, piel: string, pelo: string, ojos: string): AspectoPadre => ({ peinado, torso, extras, ropa, ropa2, fondo, piel, pelo, ojos });

/** v0.99.243 (pedido del usuario): TODOS LOS PADRES VALEN LO MISMO, nobles o no: cada uno da 2 «dosis» del mismo valor;
 *  un especialista pone las dos en lo suyo (+doble) y uno más completo reparte. La elección es de estilo de juego, no de poder.
 *  v0.99.245 (usuario): es SOLO UNA PEQUEÑA AYUDA: cifras bajas, y los porcentajes se SUMAN sobre la base (no multiplican). */
export const DOSIS: Record<ClaveBono, number> = { ataque: 2, vida: 20, vel: 0.02, impuestos: 0.02, obras: 0.03, felicidad: 1, venta: 0.02, investigacion: 0.03, captura: 0.02, recurso: 0.02, bestias: 0.03, tropas: 0.02 };
const dosis = (a: ClaveBono, b: ClaveBono): Bonos => (a === b ? { [a]: DOSIS[a] * 2 } : { [a]: DOSIS[a], [b]: DOSIS[b] });
/** Cuántas dosis da un padre (siempre 2: hay test). */
export const dosisDe = (b: Bonos) => (Object.entries(b) as [ClaveBono, number][]).reduce((t, [k, v]) => t + v / DOSIS[k], 0);

export const PADRES: DefPadre[] = [
  // ---------------- padres nobles ----------------
  { id: 'duque_frontera', mujer: false, noble: true, nombre: 'Gaudric', titulo: 'Duque de la Frontera', oficio: 'guerrero',
    desc: 'Defendió la marca del este durante treinta inviernos.', bonos: dosis('ataque', 'vida'),
    aspecto: P('corto','armadura',['corona','barba','arrugas','cicatriz'],'#5a6a8a','#f2c230','#2a3a5a','#f0c8a0','#c8c4bc','#3a5a8a'), frase: 'te enseñó a sostener la espada antes que la cuchara' },
  { id: 'conde_mercader', mujer: false, noble: true, nombre: 'Orsino', titulo: 'Conde de los Puertos', oficio: 'mercader',
    desc: 'Hizo fortuna con las caravanas de especias y escamas.', bonos: dosis('venta', 'impuestos'),
    aspecto: P('corto','capa',['corona','bigote','collar'],'#2f7a6a','#f2c230','#1f4a42','#c89068','#1e1612','#5a4a2a'), frase: 'te hizo contar monedas en el puerto desde la cuna' },
  { id: 'marques_erudito', mujer: false, noble: true, nombre: 'Aurelio', titulo: 'Marqués de la Biblioteca', oficio: 'sabio',
    desc: 'Pasó la vida entre pergaminos y mapas de estrellas.', bonos: dosis('investigacion', 'investigacion'),
    aspecto: P('calvo','tunica',['corona','barba','arrugas','monoculo'],'#4a3a6a','#e8d8f0','#2e2448','#e8d0b8','#f0ece4','#4a6a8a'), frase: 'te leía crónicas antiguas cada noche' },
  { id: 'baron_dragones', mujer: false, noble: true, nombre: 'Brann', titulo: 'Barón Cazadragones', oficio: 'cazador',
    desc: 'Lleva en la capa las escamas de tres dragones.', bonos: dosis('captura', 'bestias'),
    aspecto: P('melena','armadura',['corona','barba','cicatriz','escamas'],'#6a4a2a','#c8a070','#4a1a14','#c89068','#a8401e','#5a8a3a'), frase: 'te llevaba a las cuevas a seguir rastros de dragón' },
  { id: 'gran_maestre', mujer: false, noble: true, nombre: 'Leopold', titulo: 'Gran Maestre de la Orden', oficio: 'caballero',
    desc: 'Dirigió la orden de caballería más temida del reino.', bonos: dosis('tropas', 'vida'),
    aspecto: P('corto','armadura',['casco','bigote'],'#e8e0d0','#b8322e','#4a3a3a','#f0c8a0','#5a3a22','#3a5a8a'), frase: 'te hizo formar con sus caballeros cada amanecer' },
  { id: 'vizconde_minas', mujer: false, noble: true, nombre: 'Hadrik', titulo: 'Vizconde de las Minas', oficio: 'minero',
    desc: 'Sus galerías sacaron el hierro de media comarca.', bonos: dosis('recurso', 'obras'),
    aspecto: P('corto','uniforme',['corona','barba','copa'],'#3a3e48','#c8d0d8','#24262e','#f0c8a0','#1e1612','#3a3a3a'), frase: 'te bajaba a las minas con un farol' },
  { id: 'principe_desterrado', mujer: false, noble: true, nombre: 'Valerian', titulo: 'Príncipe desterrado', oficio: 'exiliado',
    desc: 'Perdió su trono por una traición y vagó por medio mundo.', bonos: dosis('felicidad', 'vel'),
    aspecto: P('melena','capa',['corona','cicatriz'],'#8a1c2e','#e8d8a0','#3a1a22','#f0c8a0','#d8b048','#4a7aa8'), frase: 'te contaba que algún día recuperaríais la corona' },
  { id: 'lord_vapor', mujer: false, noble: true, nombre: 'Cornelius', titulo: 'Lord Ingeniero', oficio: 'ingeniero',
    desc: 'Un noble raro: prefiere las calderas a los bailes de la corte.', bonos: dosis('obras', 'obras'),
    aspecto: P('corto','uniforme',['corona','gafas','bigote','engranaje'],'#6a4a2a','#d8b040','#4a3a2a','#f4d0b8','#5a3a22','#5a8a3a'), frase: 'te dejaba apretar tornillos en su taller de vapor' },
  // ---------------- padres plebeyos ----------------
  { id: 'herrero', mujer: false, noble: false, nombre: 'Torvald', titulo: 'Herrero', oficio: 'herrero',
    desc: 'Forjaba espadas para la guardia de la ciudad.', bonos: dosis('ataque', 'tropas'),
    aspecto: P('calvo','tunica',['barba','cicatriz'],'#5a4a3a','#8a6a4a','#3a2a1a','#c89068','#1e1612','#3a3a3a'), frase: 'te dejaba dar martillazos en la fragua' },
  { id: 'granjero', mujer: false, noble: false, nombre: 'Ambrosio', titulo: 'Granjero', oficio: 'granjero',
    desc: 'Nadie sacaba más trigo de una tierra tan pobre.', bonos: dosis('recurso', 'recurso'),
    aspecto: P('rizos','harapos',['barba'],'#7a6a3a','#e8e0c8','#5a6a2a','#c89068','#5a3a22','#5a7a3a'), frase: 'te enseñó a leer el cielo antes de sembrar' },
  { id: 'cartografo', mujer: false, noble: false, nombre: 'Nilo', titulo: 'Cartógrafo errante', oficio: 'explorador',
    desc: 'Recorrió todos los caminos y los dibujó en sus mapas.', bonos: dosis('vel', 'vel'),
    aspecto: P('capucha','capa',['pluma'],'#4a6a4a','#c8b890','#2a4a3a','#f0c8a0','#d8b048','#3a8ac8'), frase: 'te llevaba a hombros por caminos que nadie conocía' },
  { id: 'domador', mujer: false, noble: false, nombre: 'Rasko', titulo: 'Domador de lagartos', oficio: 'domador',
    desc: 'Los raptores comían de su mano.', bonos: dosis('captura', 'captura'),
    aspecto: P('coleta','harapos',['pintura','cicatriz'],'#8a6a3a','#9ac87a','#3a4a1a','#8a5a3a','#1e1612','#c85a1a'), frase: 'te subió a lomos de un lagarto antes de que supieras andar' },
  { id: 'mercenario', mujer: false, noble: false, nombre: 'Kael', titulo: 'Mercenario', oficio: 'mercenario',
    desc: 'Luchó por el mejor postor en diez guerras.', bonos: dosis('ataque', 'ataque'),
    aspecto: P('corto','armadura',['parche','barba','cicatriz'],'#4a4a4a','#8a2a2a','#2a1a1a','#c89068','#5a3a22','#3a3a2a'), frase: 'te enseñó a pelear sucio y a ganar' },
  { id: 'cantero', mujer: false, noble: false, nombre: 'Bruno', titulo: 'Maestro cantero', oficio: 'constructor',
    desc: 'Levantó medio castillo piedra a piedra.', bonos: dosis('obras', 'vida'),
    aspecto: P('calvo','tunica',['bigote','arrugas'],'#8a8070','#d8d0c0','#5a5448','#f0c8a0','#c8c4bc','#4a6a8a'), frase: 'te enseñó a cuadrar una piedra a ojo' },
  { id: 'contrabandista', mujer: false, noble: false, nombre: 'Silas', titulo: 'Contrabandista', oficio: 'contrabandista',
    desc: 'Sabía de qué carro sacar cada moneda.', bonos: dosis('venta', 'venta'),
    aspecto: P('capucha','capa',['bigote','pendientes'],'#2a2a3a','#6a5a8a','#1a1a24','#c89068','#1e1612','#5a4a2a'), frase: 'te enseñó a regatear y a no fiarte de nadie' },

  // ---------------- madres nobles ----------------
  { id: 'duquesa_diplomatica', mujer: true, noble: true, nombre: 'Isolda', titulo: 'Duquesa embajadora', oficio: 'diplomática',
    desc: 'Firmó la paz entre tres reinos con una sola cena.', bonos: dosis('felicidad', 'impuestos'),
    aspecto: P('recogido','vestido',['tiara','collar','pendientes'],'#2a4a8a','#fffaf0','#1a2f5a','#f8e2d0','#1e1612','#3a6a9a'), frase: 'te enseñó a sonreír a tus enemigos' },
  { id: 'princesa_escamas', mujer: true, noble: true, nombre: 'Seraphine', titulo: 'Princesa de las Escamas', oficio: 'guerrera',
    desc: 'Una princesa que cabalgaba al frente de sus tropas.', bonos: dosis('ataque', 'vida'),
    aspecto: P('trenza','armadura',['tiara','escamas'],'#2f7a4a','#dfe4ea','#1f4232','#f6dccb','#a8401e','#4a8a3a'), frase: 'te regaló tu primera armadura de escamas' },
  { id: 'condesa_alquimista', mujer: true, noble: true, nombre: 'Morgana', titulo: 'Condesa alquimista', oficio: 'alquimista',
    desc: 'Su torre olía a azufre y a descubrimientos.', bonos: dosis('investigacion', 'vida'),
    aspecto: P('largo','vestido',['tiara','collar'],'#5a2fa0','#7fe0ff','#2a1a4a','#f2e0d8','#141018','#a87aff'), frase: 'te dejaba mezclar pócimas (casi nunca explotaban)' },
  { id: 'marquesa_wyvern', mujer: true, noble: true, nombre: 'Elara', titulo: 'Marquesa jinete de wyverns', oficio: 'jinete',
    desc: 'Criaba wyverns en las torres de su castillo.', bonos: dosis('vel', 'bestias'),
    aspecto: P('coleta','uniforme',['tiara','pluma'],'#8a4a2a','#f0d890','#5a3a3a','#e8c0a0','#5a3a22','#8a5a1a'), frase: 'te llevó a volar por encima de las nubes' },
  { id: 'baronesa_tesorera', mujer: true, noble: true, nombre: 'Clotilde', titulo: 'Baronesa tesorera', oficio: 'tesorera',
    desc: 'Llevaba las cuentas del rey anterior al último cobre.', bonos: dosis('impuestos', 'impuestos'),
    aspecto: P('mono','vestido',['tiara','collar','arrugas','monoculo'],'#6a3a1a','#f2c230','#4a2a10','#f8e2d0','#c8c4bc','#5a6a9a'), frase: 'te enseñó que un reino se gana con oro' },
  { id: 'gran_sacerdotisa', mujer: true, noble: true, nombre: 'Ysolde', titulo: 'Gran Sacerdotisa', oficio: 'sacerdotisa',
    desc: 'El pueblo la adoraba casi tanto como a sus dioses.', bonos: dosis('felicidad', 'felicidad'),
    aspecto: P('largo','vestido',['velo','collar'],'#e8e0d0','#f2c230','#6a5a3a','#f8e4d0','#d8b048','#3a8ac8'), frase: 'te llevaba al templo a escuchar al pueblo' },
  { id: 'dama_inventora', mujer: true, noble: true, nombre: 'Ada', titulo: 'Dama inventora', oficio: 'inventora',
    desc: 'Diseñó la primera caldera que no explotaba.', bonos: dosis('obras', 'investigacion'),
    aspecto: P('recogido','uniforme',['tiara','gafas','engranaje'],'#8a3a2a','#d8b040','#4a3a3a','#f6e0d0','#d8b048','#5a8a3a'), frase: 'te hizo tu primer juguete de vapor' },
  { id: 'archiduquesa_cosechas', mujer: true, noble: true, nombre: 'Demetria', titulo: 'Archiduquesa de las Cosechas', oficio: 'terrateniente',
    desc: 'Sus tierras daban de comer a todo el valle.', bonos: dosis('recurso', 'felicidad'),
    aspecto: P('trenzaCorona','vestido',['corona','flor','collar'],'#7a8a2a','#f4efe6','#4a5a1a','#e8c0a0','#5a3a22','#6a4a2a'), frase: 'te paseaba por los campos en época de siega' },
  // ---------------- madres plebeyas ----------------
  { id: 'curandera', mujer: true, noble: false, nombre: 'Maela', titulo: 'Curandera', oficio: 'curandera',
    desc: 'Sabía qué hierba cura cada herida.', bonos: dosis('vida', 'vida'),
    aspecto: P('trenza','vestido',['flor'],'#4a6a3a','#e8e0c8','#2a4a2a','#f0d0b8','#5a3a22','#5a7a3a'), frase: 'te curó mil rasguños con sus ungüentos' },
  { id: 'tabernera', mujer: true, noble: false, nombre: 'Berta', titulo: 'Tabernera', oficio: 'tabernera',
    desc: 'En su taberna se enteraba de todo y todos la querían.', bonos: dosis('felicidad', 'venta'),
    aspecto: P('rizos','vestido',['pendientes'],'#8a3a2a','#f4efe6','#4a2a1a','#f4d0b8','#a8401e','#4a7aa8'), frase: 'te crió entre canciones y jarras de cerveza' },
  { id: 'pescadora', mujer: true, noble: false, nombre: 'Marina', titulo: 'Pescadora del puerto', oficio: 'pescadora',
    desc: 'Vendía el mejor pescado del mercado.', bonos: dosis('venta', 'recurso'),
    aspecto: P('coleta','harapos',['pendientes'],'#2a5a8a','#e8e0c8','#2a4a6a','#c89068','#1e1612','#3a6a8a'), frase: 'te enseñó a pregonar en el mercado' },
  { id: 'domadora', mujer: true, noble: false, nombre: 'Ixchel', titulo: 'Domadora de dinosaurios', oficio: 'domadora',
    desc: 'Montaba un triceratops como quien monta un poni.', bonos: dosis('bestias', 'captura'),
    aspecto: P('trenza','harapos',['pintura','pluma'],'#7a5a2a','#9ac87a','#3a4a1a','#8a5a3a','#1e1612','#c85a1a'), frase: 'te dio a cuidar tu primera cría de dinosaurio' },
  { id: 'arquera', mujer: true, noble: false, nombre: 'Rowena', titulo: 'Arquera cazadora', oficio: 'cazadora',
    desc: 'No había ciervo ni bandido que escapara a sus flechas.', bonos: dosis('ataque', 'vel'),
    aspecto: P('capucha','capa',['pluma'],'#3a5a2a','#a8c070','#2a3a1a','#f0d0b8','#d8b048','#4a8a3a'), frase: 'te enseñó a tensar el arco y a moverte sin ruido' },
  { id: 'maestra', mujer: true, noble: false, nombre: 'Lucía', titulo: 'Maestra de escuela', oficio: 'maestra',
    desc: 'Enseñó a leer a todos los niños del barrio.', bonos: dosis('investigacion', 'felicidad'),
    aspecto: P('mono','vestido',['monoculo'],'#4a4a6a','#e8e8f0','#3a3a4a','#f0d0b8','#5a3a22','#5a6a9a'), frase: 'te enseñó a leer, a escribir y a preguntar siempre por qué' },
  { id: 'tejedora', mujer: true, noble: false, nombre: 'Greta', titulo: 'Tejedora del gremio', oficio: 'tejedora',
    desc: 'Sus telas se vendían hasta en las Tierras Reinadas.', bonos: dosis('impuestos', 'venta'),
    aspecto: P('mono','vestido',['arrugas','collar'],'#a84a6a','#f0d0e0','#5a2a3a','#f4d0b8','#c8c4bc','#6a4a2a'), frase: 'te enseñó que cada hilo cuenta' },
];

export const POR_ID: Record<string, DefPadre> = Object.fromEntries(PADRES.map((p) => [p.id, p]));
export const PADRES_H = PADRES.filter((p) => !p.mujer);
export const MADRES = PADRES.filter((p) => p.mujer);

/** Elección guardada: padre, madre y el contexto que salió. */
export interface Origen { padre: string; madre: string; contexto: string }
type ConPadres = { donRey?: Don; padres?: Origen };

/** Motivo por el que la pareja no vale (o null). */
export function motivoNo(padre?: string, madre?: string): string | null {
  const p = padre ? POR_ID[padre] : undefined, m = madre ? POR_ID[madre] : undefined;
  if (!p || p.mujer) return 'Elige a tu padre.';
  if (!m || !m.mujer) return 'Elige a tu madre.';
  if (!p.noble && !m.noble) return 'Cambia a uno de los dos por un noble: sin sangre noble no hay corona.';
  return null;
}

/** Suma de los bonos de los dos padres. */
export function bonosDe(padre?: string, madre?: string): Bonos {
  const r: Bonos = {};
  for (const id of [padre, madre]) {
    const d = id ? POR_ID[id] : undefined;
    if (!d) continue;
    for (const [k, v] of Object.entries(d.bonos) as [ClaveBono, number][]) r[k] = (r[k] ?? 0) + v;
  }
  return r;
}
/** Bono de una clave para quien tenga padres elegidos (0 si no). */
export const bono = (e: ConPadres, k: ClaveBono) => (e.padres ? bonosDe(e.padres.padre, e.padres.madre)[k] ?? 0 : 0) + (e.donRey?.clave === k ? DOSIS[k] * e.donRey.dosis : 0);
/** v0.99.496 (H506): el don con el que reina un heredero (hijos.ts). Es uno: el del Rey siguiente ocupa el sitio del anterior. */
export interface Don { clave: ClaveBono; dosis: number }
export const CLAVES_DON = Object.keys(DOSIS) as ClaveBono[];
export const textoDon = (d: Don) => textoBonos({ [d.clave]: DOSIS[d.clave] * d.dosis });

const PCT = (v: number) => `+${Math.round(v * 100)} %`;
const TXT: Record<ClaveBono, (v: number) => string> = {
  ataque: (v) => `+${coma(v)} de ataque del Rey`, vida: (v) => `+${v} de vida del Rey`, vel: (v) => `el Rey camina un ${Math.round(v * 100)} % más rápido`,
  impuestos: (v) => `${PCT(v)} de oro de impuestos`, obras: (v) => `obras un ${Math.round(v * 100)} % más rápidas`, felicidad: (v) => `+${coma(v)} de felicidad`,
  venta: (v) => `el mercado paga un ${Math.round(v * 100)} % más al vender`, investigacion: (v) => `investigación un ${Math.round(v * 100)} % más rápida`,
  captura: (v) => `${PCT(v)} de probabilidad de capturar bestias`, recurso: (v) => `${PCT(v)} de comida, madera y piedra`,
  bestias: (v) => `${PCT(v)} de vida de tus bestias`, tropas: (v) => `${PCT(v)} de ataque de tropas y torres`,
};
/** Texto de unos bonos: «+6 de ataque del Rey · +40 de vida del Rey». */
export const textoBonos = (b: Bonos) => (Object.entries(b) as [ClaveBono, number][]).filter(([, v]) => v).map(([k, v]) => TXT[k](v)).join(' · ');

// ---------------- contexto narrativo ----------------
const LUGARES = ['un castillo junto al río Escama', 'una torre azotada por el viento del norte', 'una mansión de piedra roja en la meseta', 'una casa fortificada al borde del pantano', 'un palacete con chimeneas de vapor', 'una aldea a la sombra de un volcán dormido'];
const PRESAGIOS = ['La noche en que naciste cruzó el cielo un cometa verde.', 'Dicen que un dragón sobrevoló la casa el día de tu nacimiento.', 'Naciste durante la peor tormenta en cien años.', 'Una vieja adivina dijo que llevarías una corona de fuego.', 'Tu primer llanto asustó a los cuervos de toda la comarca.', 'Naciste el mismo día en que cayó el último rey de la región.'];
const FINALES = ['Ahora el reino está sin señor, y te toca a ti fundar tu propia ciudad.', 'Con su bendición (y sus deudas) sales a buscar tierras donde levantar tu castillo.', 'Un día recogiste tus cosas y te fuiste a reclamar tu lugar en el mundo.', 'Las guerras han vuelto y el pueblo busca a alguien que lo guíe: ese alguien eres tú.', 'Ha llegado tu hora: el mundo es grande y una corona espera a quien sepa ganarla.'];

/** Contexto aleatorio según la pareja (rnd en [0,1); se pasa para poder probarlo). */
export function contexto(padre: string, madre: string, rnd: () => number = Math.random): string {
  const p = POR_ID[padre], m = POR_ID[madre];
  if (!p || !m) return '';
  const elige = <T>(l: T[]) => l[Math.floor(rnd() * l.length) % l.length];
  const quienP = `${p.nombre}, ${p.titulo.toLowerCase()}`, quienM = `${m.nombre}, ${m.titulo.toLowerCase()}`;
  let union: string;
  if (p.noble && m.noble) union = elige([
    `Naciste de ${quienP}, y de ${quienM}. Su boda unió dos casas nobles y llenó de banderas ${elige(LUGARES)}.`,
    `Tus padres, ${quienP}, y ${quienM}, se casaron por un pacto entre sus familias… y acabaron queriéndose de verdad.`,
  ]);
  else {
    const n = p.noble ? p : m, c = p.noble ? m : p;
    const quienN = n === p ? quienP : quienM, quienC = c === p ? quienP : quienM;
    union = elige([
      `Naciste de ${quienN}, y de ${quienC}. La corte nunca aceptó aquel matrimonio, así que te criaste en ${elige(LUGARES)}, lejos de las intrigas.`,
      `${quienN.charAt(0).toUpperCase() + quienN.slice(1)}, se enamoró de ${quienC}, contra la voluntad de su familia. De esa unión escandalosa naciste tú.`,
      `Tu sangre noble viene de ${quienN}; tu fuerza, de ${quienC}. Creciste entre dos mundos: el salón del trono y la calle.`,
    ]);
  }
  return `${union} ${elige(PRESAGIOS)} Tu padre ${p.frase}, y tu madre ${m.frase}. ${elige(FINALES)}`;
}

/** Elige una pareja al azar que valga (para «Al azar»). */
export function alAzar(rnd: () => number = Math.random): { padre: string; madre: string } {
  for (;;) {
    const p = PADRES_H[Math.floor(rnd() * PADRES_H.length) % PADRES_H.length], m = MADRES[Math.floor(rnd() * MADRES.length) % MADRES.length];
    if (!motivoNo(p.id, m.id)) return { padre: p.id, madre: m.id };
  }
}

// v0.99.243: caras propias (no las de las princesas): rasgos fijos por padre a partir de su id, y casi todos con arrugas
// (son tus padres: gente madura), fondo oscuro de cuadro al óleo.
const hash = (t: string) => { let h = 2166136261; for (const ch of t) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
for (const d of PADRES) {
  let h = hash(d.id); const az = () => { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h & 0xffff) / 65536; };
  const a = d.aspecto;
  a.rasgos = { ancho: Math.floor(az() * 3) - 1 + (d.mujer ? 0 : 1), alto: Math.floor(az() * 3) - 1, pecas: az() < 0.25, lunar: az() < 0.7 ? 0 : az() < 0.5 ? 1 : 2, colorete: d.mujer ? Math.floor(az() * 2) : 0,
    cejaGruesa: !d.mujer || az() < 0.3, bocaAncha: az() < 0.45, ojosJuntos: az() < 0.35, fondo2: a.fondo };
  if (!a.extras.includes('arrugas')) a.extras.push('arrugas');
  if (az() < 0.6) a.extras.push('ojera');
  // v0.99.245 (pedido del usuario): TIENEN QUE VERSE VIEJOS: canas (el pelo se mezcla con gris o blanco) y cara de mayor
  const gris = az() < 0.4 ? '#f0ece4' : '#b8b4ac', mezcla = 0.55 + az() * 0.35;
  const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  a.pelo = '#' + hx(a.pelo).map((v, i) => Math.round(v + (hx(gris)[i] - v) * mezcla).toString(16).padStart(2, '0')).join('');
  a.viejo = true;
}
