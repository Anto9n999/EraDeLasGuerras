// v0.99.4 «El pueblo»: gente sin techo, manifestaciones y la PACIENCIA DEL PUEBLO (game over).
// - Si la ciudad es atractiva llegan vecinos aunque no haya casa: duermen con una manta a la puerta del castillo.
// - Si en 2 días de juego no tienen casa, se manifiestan (menos ánimo y menos trabajo) hasta que se les dé casa.
// - La paciencia del pueblo baja con la despoblación, el descontento, las manifestaciones y si el Rey muere una y otra
//   vez. Se recupera poco a poco cuando todo va bien. Si llega a 0, el pueblo destrona al Rey: fin de la partida.
// Lógica pura (sin DOM).

export interface Pueblo {
  /** segundos seguidos con gente sin techo */
  sinTechoT: number;
  manif: boolean;
  /** récord de población (para medir la despoblación) */
  popMax: number;
  /** reloj de partida (s) y muertes del Rey (marcas de ese reloj) */
  reloj: number; muertes: number[];
  /** 0..100: a 0 se acaba la partida */
  paciencia: number;
  /** último umbral avisado (75, 50, 25) */
  avisado: number;
  /** segundos seguidos con el ánimo por los suelos */
  tristeT: number;
  /** v0.99.470: reloj del último aliento del Rey (supervivencia.ts) y, si la dinastía se ha acabado, por qué (al recargar sigue acabada) */
  alientoT?: number; /** daño que recibe ahora el Rey (×), que sube poco a poco */ dano?: number; fin?: string;
}
export const nuevo = (): Pueblo => ({ sinTechoT: 0, manif: false, popMax: 0, reloj: 0, muertes: [], paciencia: 100, avisado: 100, tristeT: 0 });
export function normalizar(x: Partial<Pueblo> | null | undefined): Pueblo {
  const n = nuevo();
  if (!x || typeof x !== 'object') return n;
  return { ...n, ...x, muertes: Array.isArray(x.muertes) ? x.muertes.slice(-10) : [] };
}

/** Vecinos de la primera boda posible (la «hija del pueblo» de cortejo.ts). Eran 80 (unos 130 minutos). v0.99.472: 25, para poder casarse antes del primer jefe (medido: llega hacia el minuto 46). */
export const VECINOS_BODA = 25;

/** Días de juego sin casa antes de manifestarse. */
export const DIAS_MANIF = 2;
/** Cuántos pueden llegar sin tener casa (por encima de la vivienda). */
export const maxSinTecho = (viv: number) => Math.max(2, Math.ceil(viv * 0.15));
export const sinTecho = (pop: number, viv: number) => Math.max(0, Math.floor(pop) - viv);
/** Ánimo que restan los sin techo y la manifestación. */
export function animo(p: Pueblo, sinCasa: number, apunta?: (causa: string, v: number, ir?: string) => void) {
  let animo = 0; const s = (causa: string, v: number, ir?: string) => { animo += v; if (v) apunta?.(causa, v, ir); };
  s('Vecinos sin casa', -Math.min(10, sinCasa * 2), 'haz:casa'); s('Protestan en la calle', p.manif ? -15 : 0); return animo;
}
/** La producción baja mientras hay manifestación (muchos no van a trabajar). */
export const factorTrabajo = (p: Pueblo) => (p.manif ? 0.8 : 1);

export interface Info { pop: number; viv: number; animo: number; dt: number; diaS: number; /** v0.99.496 (H031): en el asedio final el pueblo está con su Rey: la paciencia ni baja ni sube */ asedio?: boolean }
export interface Causa { id: 'despoblacion' | 'descontento' | 'manifestacion' | 'rey'; texto: string; ritmo: number }
/** Lo que está agotando la paciencia ahora (ritmo = puntos por minuto). */
export function causas(p: Pueblo, i: Pick<Info, 'pop' | 'animo'>): Causa[] {
  const out: Causa[] = [];
  if (p.popMax >= 12 && i.pop < p.popMax * 0.5) out.push({ id: 'despoblacion', texto: `La ciudad se vacía (${Math.floor(i.pop)} de ${p.popMax} vecinos)`, ritmo: 10 });
  if (i.animo < 20 && p.tristeT >= 60) out.push({ id: 'descontento', texto: `El pueblo está muy descontento (${Math.round(i.animo)} %)`, ritmo: 8 });
  if (p.manif) out.push({ id: 'manifestacion', texto: 'Manifestación: piden casas', ritmo: 6 });
  const recientes = muertesRecientes(p);
  if (recientes >= 2) out.push({ id: 'rey', texto: `El Rey ha caído ${recientes} veces en poco tiempo`, ritmo: 0 });
  return out;
}
export const VENTANA_MUERTES = 20 * 60;
export const muertesRecientes = (p: Pueblo) => p.muertes.filter((t) => p.reloj - t <= VENTANA_MUERTES).length;

export type Evento = 'manif-empieza' | 'manif-acaba' | 'aviso' | 'fin';
/** Avanza `dt` segundos. Devuelve lo que ha pasado (para avisar al jugador). */
export function tick(p: Pueblo, i: Info): Evento[] {
  const ev: Evento[] = [];
  p.reloj += i.dt;
  p.popMax = Math.max(p.popMax, Math.floor(i.pop));
  p.tristeT = i.animo < 20 ? p.tristeT + i.dt : 0;
  // sin techo → manifestación
  const sc = sinTecho(i.pop, i.viv);
  if (sc > 0) p.sinTechoT += i.dt; else p.sinTechoT = 0;
  const debe = sc > 0 && p.sinTechoT >= DIAS_MANIF * i.diaS;
  if (debe && !p.manif) { p.manif = true; ev.push('manif-empieza'); }
  else if (!debe && p.manif) { p.manif = false; ev.push('manif-acaba'); }
  if (i.asedio) { p.tristeT = 0; return ev; }
  // paciencia
  const cs = causas(p, i), ritmo = cs.reduce((a, c) => a + c.ritmo, 0);
  if (ritmo > 0) p.paciencia -= (ritmo * i.dt) / 60;
  else if (!muertesRecientes(p)) p.paciencia += (4 * i.dt) / 60; // se recupera despacio
  p.paciencia = Math.max(0, Math.min(100, p.paciencia));
  if (p.paciencia <= 0) { ev.push('fin'); return ev; }
  for (const u of [75, 50, 25]) if (p.paciencia <= u && p.avisado > u) { p.avisado = u; ev.push('aviso'); break; }
  if (p.paciencia >= 90) p.avisado = 100;
  return ev;
}
/** El Rey ha muerto: si ya cayó hace poco, el pueblo pierde la fe en la corona. */
export function reyMuere(p: Pueblo, asedio = false, /** v0.99.502 (H078): otra caída defendiendo la ciudad en el mismo ataque: es la misma derrota, no otra */ mismoAtaque = false): number {
  if (mismoAtaque) return 0;
  if (asedio) return 0; // H031: caer ante el Rey Saurio no cuesta el trono
  p.muertes.push(p.reloj);
  p.muertes = p.muertes.slice(-10);
  const n = muertesRecientes(p), golpe = n <= 1 ? 5 : n === 2 ? 20 : 35;
  p.paciencia = Math.max(0, p.paciencia - golpe);
  return golpe;
}
/** H031: al acabar el asedio, los vecinos perdidos en él no cuentan como abandono y queda margen para rehacerse. */
export const PACIENCIA_TRAS_ASEDIO = 40;
export function trasAsedio(p: Pueblo, pop: number) {
  p.popMax = Math.min(p.popMax, Math.max(12, Math.floor(pop))); p.tristeT = 0;
  if (p.paciencia < PACIENCIA_TRAS_ASEDIO) { p.paciencia = PACIENCIA_TRAS_ASEDIO; p.avisado = 50; }
}
export const motivoFin = (p: Pueblo, i: Pick<Info, 'pop' | 'animo'>) => {
  const c = causas(p, i);
  return c.length ? c.map((x) => x.texto).join(' · ') : 'El pueblo ha perdido la paciencia con su Rey.';
};
