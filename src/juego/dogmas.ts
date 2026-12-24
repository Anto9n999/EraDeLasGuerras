/** v1.4: 40 dogmas para las religiones. Cada uno tiene efectos reales (datos puros, sin DOM). */
import type { TipoEd } from './economia';
export type Cat = 'comida' | 'animales' | 'atuendo' | 'ideologia' | 'economia' | 'guerra' | 'culto';
export const NOMBRE_CAT: Record<Cat, string> = { comida: '🍽 Comida', animales: '🐾 Animales', atuendo: '💍 Atuendo y amuletos', ideologia: '🏛 Ideología', economia: '💰 Economía', guerra: '⚔ Guerra', culto: '🕯 Culto' };
/** Efectos pasivos (por fracción de vecinos que la sigue: al 100 % se aplican enteros) y cosas que enfadan. */
export interface Efectos {
  animo?: number; oro?: number; prod?: number; comida?: number; consumo?: number; defensa?: number; ataque?: number; fe?: number; fiesta?: number;
  ropa?: string; adorno?: string;
  /** edificios que prohíbe construir si la sigue la mayoría (50 %) */
  prohibe?: TipoEd[];
  molesta?: Partial<Record<TipoEd, number>>; gusta?: Partial<Record<TipoEd, number>>;
  /** enfado que provoca cada hecho (claves en `clavesHecho`) */
  ira?: Record<string, number>;
}
export interface DefDogma extends Efectos { nombre: string; desc: string; cat: Cat }
const D = (cat: Cat, nombre: string, desc: string, e: Efectos = {}): DefDogma => ({ cat, nombre, desc, ...e });
const IND: TipoEd[] = ['fabrica', 'forja', 'canon', 'mina_carbon', 'latoneria', 'taller', 'tesla', 'pozo_eter'];
export const FABRICAS = IND;

export const DOGMAS = {
  // ---- comida ----
  vegetariana: D('comida', 'No comer carne', 'No comen carne: tus granjas de animales rinden menos y se enfadan si cazas o cocinas carne.', { ira: { cazar: 6, carne: 8 } }),
  sin_cerdo: D('comida', 'Sin cerdo ni jabalí', 'Les repugna el cerdo: se enfadan si cazas jabalíes o cerdos.', { ira: { cazar_cerdo: 18 }, comida: 0.04 }),
  ayuno: D('comida', 'Ayuno frecuente', 'Comen un 10 % menos; si son mayoría no te dejan abrir despensas.', { prohibe: ['despensa'], consumo: -0.1, animo: -2, molesta: { despensa: 4 } }),
  sin_alcohol: D('comida', 'Sin alcohol', 'Detestan las tabernas (y si son mayoría no te dejan construir más), pero trabajan más serenos.', { prohibe: ['taberna'], prod: 0.05, molesta: { taberna: 12 } }),
  pan_bendito: D('comida', 'Pan bendito', 'Las cosechas de sus campos rinden un 10 % más; no quieren que cacen.', { comida: 0.1, ira: { cazar: 3 } }),
  sin_dulce: D('comida', 'Nada dulce', 'No prueban nada dulce, ni miel ni pasteles: más disciplina (+4 % de producción), pero comer dulce les ofende.', { prod: 0.04, ira: { dulce: 10 } }), // v0.99.137 (Totehl)
  gran_banquete: D('comida', 'Banquetes sagrados', 'Sus fiestas dan un 60 % más de oro, pero comen un 8 % más.', { fiesta: 0.6, consumo: 0.08, gusta: { plaza: 4 } }),
  // ---- animales ----
  protectora: D('animales', 'Proteger a los animales', 'Se enfadan cuando cazas, sobre todo animales raros.', { ira: { cazar: 4, cazar_raro: 10 } }),
  ave_sagrada: D('animales', 'Aves sagradas', 'No toleran que se cace ningún ave. Les alegran los parques.', { ira: { cazar_ave: 24 }, gusta: { parque: 5 } }),
  reptil_sagrado: D('animales', 'Reptiles sagrados', 'Veneran a los reptiles (¡y a tus dragones!): +10 de defensa, pero no se puede cazarlos.', { ira: { cazar_reptil: 22 }, defensa: 10 }),
  cazadora: D('animales', 'Pueblo cazador', 'Aman la caza: nunca se enfadan por ella y aportan un 5 % de comida, pero odian a los pacifistas.', { comida: 0.05, ira: { paz: 8 } }),
  domadora: D('animales', 'Hermandad de las bestias', 'Los criaderos les alegran y sus fieles dan +6 de defensa.', { defensa: 6, gusta: { criadero: 6 } }),
  // ---- atuendo y amuletos ----
  joyas: D('atuendo', 'Joyas y oro', 'Adornan a todos con joyas: pagan un 12 % más de impuestos, pero no se fían de quien no tiene banco.', { oro: 0.12, adorno: '#f2c230', gusta: { banco: 8 } }),
  sin_joyas: D('atuendo', 'Sin joyas', 'Rechazan el lujo: si son mayoría no te dejan construir bancos; están más contentos.', { prohibe: ['banco'], animo: 4, molesta: { banco: 10, taberna: 6 } }),
  amuletos: D('atuendo', 'Amuletos protectores', 'Llevan amuletos al cuello: +12 de defensa y menos miedo.', { defensa: 12, animo: 2, adorno: '#7fe0ff' }),
  tatuajes: D('atuendo', 'Tatuajes rituales', 'Sus guerreros se tatúan: +6 % de ataque.', { ataque: 0.06, adorno: '#3a4a8a' }),
  color_rojo: D('atuendo', 'Vestir de rojo', 'Visten de rojo fuego: +5 % de ataque y las fiestas son más animadas.', { ropa: '#c8322e', ataque: 0.05, fiesta: 0.15 }),
  color_azul: D('atuendo', 'Vestir de azul', 'Visten de azul mar: +8 % de impuestos por comercio.', { ropa: '#2f6fb0', oro: 0.08 }),
  color_blanco: D('atuendo', 'Vestir de blanco', 'Pureza: el templo les alegra más (+6).', { ropa: '#f0ece0', gusta: { templo: 6 } }),
  color_negro: D('atuendo', 'Vestir de luto', 'Siempre de negro: -3 de ánimo, pero +8 de defensa.', { ropa: '#2a2a30', animo: -3, defensa: 8 }),
  color_verde: D('atuendo', 'Vestir de verde', 'Verde bosque: les gustan las fuentes y los parques.', { ropa: '#3f7a4a', gusta: { fuente: 4, parque: 4 } }),
  velo: D('atuendo', 'Rostros velados', 'Nadie ve su cara: +10 de defensa contra espías, pero la plaza les incomoda.', { defensa: 5, adorno: '#8a6ad8', molesta: { plaza: 5 } }),
  // ---- ideologías ----
  igualitaria: D('ideologia', 'Igualdad', 'Rechazan los lujos y los bancos, pero se ayudan: +5 de ánimo.', { animo: 5, molesta: { banco: 8 } }),
  jerarquica: D('ideologia', 'Jerarquía', 'Cada cual en su sitio: +8 % de producción, -3 de ánimo.', { prod: 0.08, animo: -3 }),
  comunal: D('ideologia', 'Vida comunal', 'Comparten todo: la plaza y el parque los alegran mucho.', { gusta: { plaza: 8, parque: 6 }, animo: 2 }),
  tradicionalista: D('ideologia', 'Tradición', 'Odian las fábricas: si son mayoría no te dejan construirlas.', { prohibe: ['fabrica', 'tesla'], ira: { construir_industria: 14 }, molesta: { fabrica: 8, forja: 4 }, animo: 3 }),
  progresista: D('ideologia', 'Progreso', 'Aman las máquinas: +10 % de producción con fábricas, no soportan que talen sin parar.', { prod: 0.07, gusta: { fabrica: 6, taller: 6 }, ira: { talar: 2 } }),
  ecologista: D('ideologia', 'Respeto a la naturaleza', 'Se enfadan si talas árboles y, si son mayoría, no te dejan construir minas de carbón; aman los parques.', { prohibe: ['mina_carbon'], ira: { talar: 10 }, gusta: { parque: 8 } }),
  aislacionista: D('ideologia', 'Aislamiento', 'Rechazan el comercio: si son mayoría no te dejan construir puertos ni embajadas; trabajan un 6 % más.', { prohibe: ['puerto', 'embajada'], prod: 0.06, ira: { comerciar: 14 } }),
  universalista: D('ideologia', 'Hermandad universal', 'Aman el comercio y la paz: +10 % de oro por tratos, odian la guerra.', { oro: 0.1, ira: { guerra: 16 } }),
  // ---- economía ----
  diezmo: D('economia', 'Diezmo', 'Entregan una parte de sus ganancias: +15 % de oro, -2 de ánimo.', { oro: 0.15, animo: -2 }),
  caridad: D('economia', 'Caridad', 'Ayudan a los pobres: +5 de ánimo, -6 % de oro.', { animo: 5, oro: -0.06 }),
  autosuficiente: D('economia', 'Autosuficiencia', 'Aman sus granjas: +6 % de comida, odian el mercado.', { comida: 0.06, molesta: { mercado: 6 } }),
  artesana: D('economia', 'Gremio de artesanos', 'El taller y la herrería los alegran; +5 % de producción.', { prod: 0.05, gusta: { taller: 6, herreria: 6 } }),
  // ---- guerra ----
  pacifista: D('guerra', 'Paz', 'Se revuelven si declaras guerras o tomas poblados.', { ira: { guerra: 22 } }),
  militarista: D('guerra', 'Militarismo', 'Aman al ejército: +10 de defensa y +6 % de ataque, pero odian los pactos de paz.', { defensa: 10, ataque: 0.06, ira: { paz: 14 }, gusta: { cuartel: 6 } }),
  sin_sangre: D('guerra', 'Sin derramar sangre', 'Se enfadan cada vez que tus soldados matan (defender la ciudad no cuenta); si son mayoría no permiten cañones.', { prohibe: ['canon'], ira: { matar: 1.2 } }),
  martir: D('guerra', 'Culto al mártir', 'Mueren con honor: +8 de defensa, pero el ánimo baja un poco.', { defensa: 8, animo: -2 }),
  // ---- culto ----
  devota: D('culto', 'Muy devota', 'Los templos alegran más a sus fieles y la fe crece más rápido.', { fe: 0.6, gusta: { templo: 6 } }),
  austera: D('culto', 'Austeridad', 'Les molestan las tabernas y los bancos (lujos).', { molesta: { taberna: 8, banco: 8 } }),
  peregrina: D('culto', 'Peregrinación', 'Su fe se contagia deprisa, pero trabajan un 4 % menos.', { fe: 1, prod: -0.04 }),
  oracion: D('culto', 'Oración diaria', 'Rezan al amanecer: +4 de ánimo, -4 % de producción.', { animo: 4, prod: -0.04 }),
  festiva: D('culto', 'Fe festiva', 'Sus fiestas dan el doble de oro.', { fiesta: 1, gusta: { plaza: 4, taberna: 4 } }),
  astral: D('culto', 'Culto astral', 'Miran las estrellas: el observatorio y el templo los alegran.', { gusta: { observatorio: 12, templo: 4 } }),
  reliquias: D('culto', 'Culto a las reliquias', 'Veneran el Fósil, el Coloso y demás maravillas: +4 de ánimo y +5 de defensa.', { animo: 4, defensa: 5, gusta: { fosil: 10, coloso: 10 } }),
} satisfies Record<string, DefDogma>;
export type Dogma = keyof typeof DOGMAS;
export const IDS_DOGMAS = Object.keys(DOGMAS) as Dogma[];
export const MAX_DOGMAS = 3;

/** Claves de enfado que provoca un hecho. */
export function clavesHecho(h: { t: string; [k: string]: unknown }): string[] {
  switch (h.t) {
    case 'cazar': {
      const k = ['cazar'];
      if ((h.peso as number) < 3) k.push('cazar_raro');
      if (h.cat === 'ave') k.push('cazar_ave');
      if (h.cat === 'reptil') k.push('cazar_reptil');
      if (h.id === 'jabali' || h.id === 'cerdo') k.push('cazar_cerdo');
      return k;
    }
    case 'comer': return ['comer', ...(h.carne ? ['carne'] : []), ...(h.dulce ? ['dulce'] : []), ...(h.cerdo ? ['cerdo'] : [])];
    case 'guerra': return ['guerra'];
    case 'talar': return ['talar'];
    case 'comerciar': return ['comerciar'];
    case 'paz': return ['paz'];
    case 'matar': return ['matar'];
    case 'construir': return IND.includes(h.tipo as TipoEd) ? ['construir_industria'] : [];
    default: return [];
  }
}
