// v0.99.367: oferta y demanda en tu mercado. Además de la cotización mundial (mercado.ts), cada ciudad mueve sus
// propios precios: si vendes mucho de algo, los mercaderes ya tienen de sobra y te pagan menos; si compras mucho,
// lo encarecen. Con el tiempo los precios vuelven solos a lo normal (el exceso se va «gastando»).
import { coma } from './numeros';
import type { Recurso } from './economia';

/** Unidades que hacen falta para mover el precio un 10 %. */
export const PASO = 400;
/** Lo que se recupera por minuto (fracción del exceso). */
export const RECUPERA_MIN = 0.08;
/** v0.99.502: vender baja el precio el doble de deprisa que comprar lo sube (con 400, vaciar los almacenes pagaba casi todo el paso de era). */
export const PASO_VENTA = 200;
export const MIN = 0.3, MAX = 1.6;

export type Saturacion = Partial<Record<Recurso, number>>;
export function normalizar(s?: Saturacion): Saturacion {
  const r: Saturacion = {};
  for (const [k, v] of Object.entries(s ?? {})) if (Number.isFinite(v) && Math.abs(v as number) > 0.5) r[k as Recurso] = Math.max(-PASO * 8, Math.min(PASO * 8, v as number));
  return r;
}
/** Multiplicador local del precio: < 1 si has vendido mucho (oferta), > 1 si has comprado mucho (demanda). */
export function factor(s: Saturacion, r: Recurso): number {
  const v = s[r] ?? 0;
  return Math.round(Math.min(MAX, Math.max(MIN, 1 - 0.1 * (v / (v > 0 ? PASO_VENTA : PASO)))) * 100) / 100;
}
/** v0.99.502: precio medio de un lote: cada 50 mueven el precio de los siguientes, así que vender 1.000 de golpe paga lo mismo que de 50 en 50. */
export function factorLote(s: Saturacion, r: Recurso, cantidad: number, comprar: boolean): number {
  const q = { ...s }; let suma = 0;
  for (let n = 0; n < cantidad; n += LOTE) { const c = Math.min(LOTE, cantidad - n); suma += factor(q, r) * c; anotar(q, r, c, comprar); }
  return cantidad > 0 ? suma / cantidad : factor(s, r);
}
export const LOTE = 50, LOTES = [50, 200, 1000];
/** Anota una venta (+) o una compra (−). */
export function anotar(s: Saturacion, r: Recurso, cantidad: number, comprar: boolean) { s[r] = (s[r] ?? 0) + (comprar ? -cantidad : cantidad); }
/** El exceso se va olvidando con el tiempo. */
export function recuperar(s: Saturacion, dtS: number) {
  const k = Math.pow(1 - RECUPERA_MIN, dtS / 60);
  for (const r of Object.keys(s) as Recurso[]) { s[r] = s[r]! * k; if (Math.abs(s[r]!) < 0.5) delete s[r]; }
}
export function texto(f: number): string { return f < 0.97 ? `tu mercado está lleno: ×${coma(f)}` : f > 1.03 ? `escasea en tu mercado: ×${coma(f)}` : ''; }
