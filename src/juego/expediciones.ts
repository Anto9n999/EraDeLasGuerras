/** v0.80: EXPEDICIONES MINERAS ORGANIZADAS CON TROPAS.
 *  Sin fundar una colonia, puedes mandar a un yacimiento descubierto un grupo de mineros (salen de tu población)
 *  escoltados por soldados (salen de tu ejército). Marchan hasta allí, pican un rato y vuelven con el mineral.
 *  Mientras pican pueden sufrir emboscadas: cuanto más raro el mineral y más lejos, más peligro. Si la escolta
 *  es fuerte, las rechaza; si no, hay bajas y se pierde carga. Sin escolta, los mineros huyen a casa.
 *  Sin DOM: main.ts la dibuja, saca a las tropas del ejército y las devuelve al volver. */
import { conFalta, teFaltan } from './faltaGente';
import type { Recurso } from './economia';

export type Fase = 'ida' | 'mina' | 'vuelta';
export interface Expedicion {
  id: number;
  yac: { clave: string; kind: string; riq: number; x: number; y: number };
  desde: { x: number; y: number };
  rec: Recurso;
  /** tipos de las tropas que la escoltan (para devolverlas al ejército) y su fuerza */
  tropas: string[];
  fuerzas: number[];
  mineros: number;
  fase: Fase;
  t: number;
  /** segundos de marcha (cada sentido) */
  marcha: number;
  carga: number;
  bajas: number;
  mineros0: number;
  /** segundos hasta la siguiente posible emboscada */
  prox: number;
  diario: string[];
}

export const MAX_EXPEDICIONES = 3;
export const MIN_TROPAS = 1, MIN_MINEROS = 2, MAX_MINEROS = 20;
/** Casillas por segundo de la columna en marcha. */
export const VEL = 3;
/** Segundos que pasan picando en el yacimiento. */
export const T_MINA = 90;
/** Cada cuánto puede haber una emboscada mientras pican. */
export const T_PELIGRO = 30;
/** Carga máxima por minero. */
export const CARGA_MINERO = 30;

/** Mineral por minuto de cada minero (según la riqueza del yacimiento y lo fácil que sea de sacar). */
export const ritmo = (base: number, riq: number) => (base * riq) / 3;
/** Peligro de la zona: más con minerales raros (tier) y lejos del castillo. */
export const peligro = (tier: number, dist: number) => Math.round(15 + tier * 22 + dist / 25);
/** Probabilidad de emboscada en cada tramo de T_PELIGRO segundos. */
export const PROB_EMBOSCADA = 0.35;
/** Fuerza de una unidad para la escolta. */
export const fuerzaUnidad = (vida: number, ataque: number) => Math.round(ataque + vida / 10);
export const fuerzaTotal = (x: Expedicion) => x.fuerzas.reduce((a, b) => a + b, 0);

export function nueva(id: number, yac: Expedicion['yac'], rec: Recurso, desde: { x: number; y: number }, tropas: { tipo: string; fuerza: number }[], mineros: number): Expedicion {
  const dist = Math.hypot(yac.x - desde.x, yac.y - desde.y);
  return { id, yac, rec, desde: { ...desde }, tropas: tropas.map((t) => t.tipo), fuerzas: tropas.map((t) => t.fuerza), mineros, mineros0: mineros, fase: 'ida', t: 0, marcha: Math.max(5, dist / VEL), carga: 0, bajas: 0, prox: T_PELIGRO, diario: [] };
}

export function motivoNo(activas: number, tropas: number, mineros: number, poblacion: number, quedan: number): string | null {
  if (activas >= MAX_EXPEDICIONES) return `Como mucho ${MAX_EXPEDICIONES} expediciones a la vez.`;
  if (quedan <= 0) return 'Ese yacimiento está agotado.';
  if (tropas < MIN_TROPAS) return `Hace falta al menos ${MIN_TROPAS} soldado de escolta (entrénalos en el cuartel).`;
  if (mineros < MIN_MINEROS) return `Hacen falta al menos ${conFalta(MIN_MINEROS, mineros, 'mineros')}.`;
  if (mineros > poblacion - 2) return `Tienen que quedar 2 vecinos en casa: ${teFaltan(mineros + 2, poblacion)} para mandar ${mineros} mineros.`;
  return null;
}

/** Posición de la columna (en casillas). */
export function posicion(x: Expedicion) {
  const f = x.fase === 'mina' ? 1 : Math.min(1, x.t / x.marcha), g = x.fase === 'vuelta' ? 1 - f : f;
  return { x: x.desde.x + (x.yac.x - x.desde.x) * g, y: x.desde.y + (x.yac.y - x.desde.y) * g };
}

export interface Resultado { avisos: string[]; terminada: boolean }
/** Avanza dt segundos. `base` y `tier` del mineral; `quedan` = reserva que le queda al yacimiento.
 *  `extraer(q)` descuenta del yacimiento lo picado. */
export function avanzar(x: Expedicion, dt: number, base: number, tier: number, quedan: number, extraer: (q: number) => void, azar: () => number, nombre: string): Resultado {
  const av: string[] = [];
  x.t += dt;
  if (x.fase === 'ida') {
    if (x.t >= x.marcha) { x.fase = 'mina'; x.t = 0; av.push(`⛏ La expedición llega a ${nombre} y empieza a picar.`); }
    return { avisos: av, terminada: false };
  }
  if (x.fase === 'mina') {
    const q = Math.min((ritmo(base, x.yac.riq) * x.mineros * dt) / 60, Math.max(0, quedan), x.mineros * CARGA_MINERO - x.carga);
    if (q > 0) { x.carga += q; extraer(q); }
    x.prox -= dt;
    if (x.prox <= 0) {
      x.prox += T_PELIGRO;
      if (azar() < PROB_EMBOSCADA) av.push(emboscada(x, peligro(tier, Math.hypot(x.yac.x - x.desde.x, x.yac.y - x.desde.y)), azar));
    }
    const llena = x.carga >= x.mineros * CARGA_MINERO - 0.01 || quedan - q <= 0;
    if (x.t >= T_MINA || llena || x.mineros <= 0 || (!x.tropas.length && x.fase === 'mina')) {
      x.fase = 'vuelta'; x.t = 0;
      av.push(`🎒 La expedición de ${nombre} emprende la vuelta con ${Math.floor(x.carga)} de mineral.`);
    }
    return { avisos: av, terminada: false };
  }
  return { avisos: av, terminada: x.t >= x.marcha };
}

/** Emboscada: si la escolta es más fuerte que el peligro, la rechaza (quizá con una baja); si no, bajas y carga perdida. */
export function emboscada(x: Expedicion, amenaza: number, azar: () => number): string {
  const f = fuerzaTotal(x);
  if (f >= amenaza) {
    if (azar() < 0.25 && x.tropas.length > 1) { quitarTropa(x); x.diario.push('Emboscada rechazada (1 baja)'); return '⚔ La escolta rechaza una emboscada junto a la mina (1 baja).'; }
    x.diario.push('Emboscada rechazada'); return '⚔ La escolta rechaza una emboscada junto a la mina.';
  }
  // más débil: pierde tropas en proporción y parte de la carga; los mineros sin escolta huyen
  const perdidas = Math.max(1, Math.ceil(x.tropas.length * (1 - f / amenaza)));
  for (let i = 0; i < perdidas && x.tropas.length; i++) quitarTropa(x);
  x.carga *= 0.5;
  if (!x.tropas.length) { const m = Math.ceil(x.mineros / 3); x.mineros -= m; x.diario.push(`Emboscada: cae la escolta y ${m} mineros`); return `💀 ¡Emboscada! Cae toda la escolta y ${m} mineros. Los demás huyen a casa con lo que pueden.`; }
  x.diario.push(`Emboscada: ${perdidas} bajas`);
  return `💀 ¡Emboscada en la mina! ${perdidas} soldados caen y se pierde media carga. (Peligro ${amenaza}, escolta ${f})`;
}
function quitarTropa(x: Expedicion) {
  // cae el más débil primero
  let i = 0;
  x.fuerzas.forEach((v, j) => { if (v < x.fuerzas[i]) i = j; });
  x.tropas.splice(i, 1); x.fuerzas.splice(i, 1); x.bajas++;
}
