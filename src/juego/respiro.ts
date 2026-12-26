/** v0.99.501 (H071): RESPIRO ENTRE ATAQUES ESPECIALES. La luna roja, la invasión de temporada y la gran invasión adelantan la horda; seguidas, no daba tiempo
 *  ni a apagar los fuegos. Ahora: entre una horda y otra adelantada pasa un rato, ninguna se junta con «la gran horda» y el reloj de la horda ya cuenta la luna
 *  roja desde la víspera (antes bajaba de golpe de 5 min a 30 s). Sin DOM. */
import { anunciada } from './tregua';
import { DIA_MS, horaDe } from './clima';
export interface HordaR { proxima: number; oleada: number; prep?: unknown; avisada?: number; /** segundos que faltan para que otro ataque pueda adelantar la horda */ calma?: number }
/** segundos entre un ataque y el siguiente adelantado (9 min) */
export const RESPIRO = 540;
/** a esta hora cae la noche (la luz baja de 0,35) y, si toca, sale la luna roja · la horda llega un poco después */
export const ANOCHECE = 19.95, TRAS_LUNA = 30;
/** momento (ms) del próximo anochecer */
export const proximaNoche = (t: number) => t + (((ANOCHECE - horaDe(t) + 24) % 24) / 24) * DIA_MS;
export const pasa = (h: HordaR, dt: number) => { if (h.calma) h.calma = Math.max(0, h.calma - dt) || undefined; };
/** ha salido una horda: la siguiente adelantada espera */
export const salida = (h: HordaR) => { h.calma = Math.max(h.calma ?? 0, RESPIRO); };
/** Un ataque especial quiere la horda dentro de `s` segundos. Devuelve cuándo llega de verdad, o null si la que viene es la gran horda: esa ya es bastante y no se toca. */
export function adelantar(h: HordaR, s: number, grande: boolean): number | null {
  if (grande) { h.calma = Math.max(h.calma ?? 0, RESPIRO); return null; }
  if (!anunciada(h)) h.proxima = Math.min(h.proxima, Math.max(s, h.calma ?? 0)); // la que ya viene, viene cuando se dijo
  h.calma = Math.max(h.calma ?? 0, h.proxima + RESPIRO); return h.proxima;
}
/** Faltan `s` segundos para la luna roja: el reloj de la horda ya lo cuenta; si la que viene es la gran horda y caerían juntas, la gran horda espera. */
export function antesDeLuna(h: HordaR, s: number, grande: boolean): void {
  if (anunciada(h)) return;
  if (!grande) h.proxima = Math.min(h.proxima, Math.max(s + TRAS_LUNA, h.calma ?? 0));
  else if (Math.abs(h.proxima - s) < RESPIRO) h.proxima = s + RESPIRO;
}
/** v0.99.503 (H082): el Rey rival ataca por su cuenta (no adelanta la horda): espera si hace poco de otro ataque o si la horda está al caer. */
export const CERCA = 300;
export const hayHueco = (h: HordaR): boolean => !h.calma && !anunciada(h) && h.proxima > CERCA;
/** Sale un ataque que no es la horda: la siguiente se aparta y nada más se adelanta en un rato. */
export function apartar(h: HordaR): void { h.proxima = Math.max(h.proxima, RESPIRO); salida(h); }
export const enCuanto = (s: number) => (s < 90 ? `${Math.max(5, Math.round(s / 5) * 5)} s` : `${Math.round(s / 60)} min`);
