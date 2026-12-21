// v0.99.375: Gran invasión cooperativa. Durante el evento global «gran_invasion» todas las hordas rechazadas por todos los
// reyes suman a un contador común (en el servidor: supabase/invasion_v099375.sql). Al acabar, cada rey que ayudó cobra los tramos
// alcanzados. Reglas puras; las cifras DEBEN coincidir con era_invasion_cobrar.
import type { Recurso } from './economia';
import { BLOQUE_G, DESFASE, DURACION_G } from './eventosGlobales';

export interface Tramo { meta: number; premio: Partial<Record<Recurso, number>> }
export const TRAMOS: Tramo[] = [
  { meta: 10, premio: { oro: 400 } },
  { meta: 30, premio: { oro: 1200, hierro: 300 } },
  { meta: 60, premio: { oro: 3000, hierro: 800 } },
  { meta: 120, premio: { oro: 7000, hierro: 2000 } },
];
export const MAX_APORTE = 25; // por rey y evento
export const MAX_POR_LLAMADA = 3;
export const GRACIA_APORTE = 30 * 60 * 1000; // el servidor admite aportes hasta 30 min tras empezar el bloque

/** Bloque (de 2 h) al que pertenece el instante t: es la clave común del evento en el servidor. */
export const bloqueDe = (t: number) => Math.floor((t - DESFASE) / BLOQUE_G);
export const inicioBloque = (b: number) => b * BLOQUE_G + DESFASE;
/** ¿Se puede cobrar el bloque b en el instante t? Cuando acaba el evento y hasta 2 bloques después (= servidor). */
export const sePuedeCobrar = (b: number, t: number) => t - inicioBloque(b) >= DURACION_G && bloqueDe(t) - b <= 2;
/** Tramos alcanzados con un total común. */
export const tramosAlcanzados = (total: number) => TRAMOS.filter((x) => total >= x.meta).length;
/** Premio de los tramos desde `cobrado` (ya pagados) hasta `alcanzados`. */
export function premioDe(cobrado: number, alcanzados: number): Partial<Record<Recurso, number>> {
  const o: Partial<Record<Recurso, number>> = {};
  for (const t of TRAMOS.slice(Math.max(0, cobrado), Math.max(0, alcanzados))) for (const [r, v] of Object.entries(t.premio)) o[r as Recurso] = (o[r as Recurso] ?? 0) + (v ?? 0);
  return o;
}
/** ¿Se puede sumar ahora una horda al contador? */
export function motivoNoAportar(t: number, aportadas: number): string | null {
  const b = bloqueDe(t);
  if (t - inicioBloque(b) > GRACIA_APORTE) return 'El evento ya terminó.';
  if (aportadas >= MAX_APORTE) return 'Ya has aportado el máximo de este evento.';
  return null;
}
/** Texto de la barra de progreso del evento. */
export function textoProgreso(total: number, mio: number): string {
  const sig = TRAMOS.find((x) => total < x.meta);
  return `${total}${sig ? '/' + sig.meta : ''} hordas${sig ? '' : ' (¡todos los tramos!)'} · tú ${mio}`;
}
