/** v0.99.355 (idea 20 de PROPUESTA_EXPLORAR): FAMA POR COMARCA. Cada comarca del mapa (960×960 casillas, la misma
 *  división que las zonas en disputa) recuerda lo que el Rey ha hecho allí: bandidos vencidos, caravanas salvadas,
 *  eventos del mundo, enemigos abatidos. Con más fama:
 *  · los mercaderes de la comarca te hacen descuento (caravanas errantes) y los premios de sus eventos crecen;
 *  · a partir de «Respetado», la gente de la comarca te pide ENCARGOS propios (limpiarla de enemigos o ir a un sitio
 *    concreto de la comarca), que dan oro y más fama.
 *  Al entrar en una comarca sale su nombre y tu fama allí. Lógica pura (se prueba con vitest). */
import { LADO } from './zonas';

export const NIVELES: { nombre: string; min: number }[] = [
  { nombre: 'Desconocido', min: 0 }, { nombre: 'Conocido', min: 10 }, { nombre: 'Respetado', min: 30 },
  { nombre: 'Admirado', min: 70 }, { nombre: 'Héroe', min: 150 }, { nombre: 'Leyenda', min: 300 },
];
/** Nivel desde el que la comarca te pide encargos. */
export const NIVEL_ENCARGOS = 2;
export type TipoEnc = 'cazar' | 'visitar';
export interface Encargo { tipo: TipoEnc; n: number; hecho: number; x?: number; y?: number; oro: number; fama: number }
export interface Renombre { c: Record<string, number>; enc: Record<string, Encargo>; ultima?: string }
export const nuevo = (): Renombre => ({ c: {}, enc: {} });
export function normalizar(r?: Partial<Renombre>): Renombre { return { c: { ...(r?.c ?? {}) }, enc: { ...(r?.enc ?? {}) }, ultima: r?.ultima }; }

export const comarcaDe = (x: number, y: number) => `${Math.floor(x / LADO)},${Math.floor(y / LADO)}`;
export const puntos = (r: Renombre, k: string) => r.c[k] ?? 0;
export function nivelDe(p: number): number { let n = 0; for (let i = 0; i < NIVELES.length; i++) if (p >= NIVELES[i].min) n = i; return n; }
export const nombreNivel = (p: number) => NIVELES[nivelDe(p)].nombre;
/** Cuánto falta para el siguiente nivel (null si ya es Leyenda). */
export function siguiente(p: number): { nombre: string; falta: number; avance: number } | null {
  const n = nivelDe(p); if (n >= NIVELES.length - 1) return null;
  const a = NIVELES[n].min, b = NIVELES[n + 1].min;
  return { nombre: NIVELES[n + 1].nombre, falta: Math.ceil(b - p), avance: (p - a) / (b - a) };
}
/** Suma fama en una comarca; devuelve el nivel nuevo si ha subido, si no null. */
export function sumar(r: Renombre, k: string, n: number): number | null {
  if (n <= 0) return null;
  const antes = nivelDe(puntos(r, k)); r.c[k] = Math.round((puntos(r, k) + n) * 100) / 100;
  const ahora = nivelDe(r.c[k]); return ahora > antes ? ahora : null;
}
/** Descuento de los mercaderes de la comarca: 5 % por nivel (máx. 25 %). */
export const descuento = (p: number) => 0.05 * nivelDe(p);
/** Los premios de los eventos de la comarca crecen un 6 % por nivel. */
export const multPremio = (p: number) => 1 + 0.06 * nivelDe(p);

/** Crea el encargo de una comarca si toca (nivel suficiente y ninguno pendiente). `punto` da un sitio pisable de la
 *  comarca lejos del Rey (o null si no hay). */
export function nuevoEncargo(r: Renombre, k: string, era: number, azar: () => number, punto: () => [number, number] | null): Encargo | null {
  const nv = nivelDe(puntos(r, k)); if (nv < NIVEL_ENCARGOS || r.enc[k]) return null;
  const e = Math.max(1, era), oro = Math.round(90 * e * (1 + 0.4 * (nv - NIVEL_ENCARGOS))), fama = 4 + nv;
  if (azar() < 0.5) { const p = punto(); if (p) return (r.enc[k] = { tipo: 'visitar', n: 1, hecho: 0, x: p[0], y: p[1], oro: oro + 40 * e, fama }); }
  return (r.enc[k] = { tipo: 'cazar', n: 4 + 2 * nv, hecho: 0, oro, fama });
}
/** Un enemigo abatido en la comarca: avanza su encargo de «cazar». Devuelve el encargo si se acaba de cumplir. */
export function baja(r: Renombre, k: string, n = 1): Encargo | null {
  const e = r.enc[k]; if (!e || e.tipo !== 'cazar') return null;
  e.hecho = Math.min(e.n, e.hecho + n); if (e.hecho < e.n) return null;
  delete r.enc[k]; return e;
}
export const DIST_VISITA = 3;
/** El Rey pasa por (x, y): si es el sitio del encargo de «visitar», se cumple. */
export function pasar(r: Renombre, k: string, x: number, y: number): Encargo | null {
  const e = r.enc[k]; if (!e || e.tipo !== 'visitar' || e.x === undefined || e.y === undefined) return null;
  if (Math.hypot(e.x - x, e.y - y) > DIST_VISITA) return null;
  delete r.enc[k]; return e;
}
export const textoEncargo = (e: Encargo) =>
  e.tipo === 'cazar' ? `Limpia la comarca de enemigos: ${e.hecho} / ${e.n}` : 'Ve al sitio marcado en el mapa (alfiler rojo)';
