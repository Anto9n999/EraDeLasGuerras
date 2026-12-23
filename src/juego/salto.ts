/** v0.99.412: tirarse por un acantilado (pedido del usuario). De arriba abajo se puede saltar; para subir hacen falta rampas. */
import { T } from '../mundo/mundo';
export interface Salto { x0: number; y0: number; x1: number; y1: number; t: number; dur: number; caida: number }
/** Hasta dónde llega un salto, en casillas, y cuánto hay que empujar contra el borde para lanzarse. */
export const ALCANCE_SALTO = 4.6, EMPUJE_SALTO = 0.3;
/** Desde (x, y) hacia (dx, dy), ¿hay un borde y suelo más bajo al otro lado? Devuelve dónde se cae y cuántos niveles, o null. */
export function bajada(x: number, y: number, dx: number, dy: number, tipoEn: (x: number, y: number) => number, nivelEn: (x: number, y: number) => number, pisable: (x: number, y: number) => boolean): { x: number; y: number; caida: number } | null {
  const m = Math.hypot(dx, dy); if (m < 0.1) return null;
  const n0 = nivelEn(x, y); let roca = false; dx /= m; dy /= m;
  for (let d = 0.2; d <= ALCANCE_SALTO; d += 0.2) {
    const a = x + dx * d, b = y + dy * d;
    if (tipoEn(a, b) === T.ACANTILADO) { roca = true; continue; }
    if (!roca) { if (d > 1) return null; if (!pisable(a, b)) return null; continue; } // el borde tiene que estar justo delante
    const n = nivelEn(a, b); if (n >= n0 || !pisable(a, b)) return null;
    const c = x + dx * (d + 0.35), e = y + dy * (d + 0.35); return pisable(c, e) && nivelEn(c, e) === n ? { x: c, y: e, caida: n0 - n } : { x: a, y: b, caida: n0 - n };
  }
  return null;
}
/** Parte de la vida que se pierde al caer: los dos primeros niveles, nada. Nunca mata. */
export const danoCaida = (niveles: number, montado = false) => Math.min(0.45, Math.max(0, niveles - (montado ? 4 : 2)) * 0.09);
export const duracionSalto = (dist: number, niveles: number) => 0.28 + dist * 0.05 + niveles * 0.06;
/** altura en este instante, entre la de salida y la de llegada (con el saltito del principio) */
export const alturaSalto = (f: number, z0: number, z1: number, impulso: number) => z0 + (z1 - z0) * f * f + Math.sin(Math.PI * Math.min(1, f)) * impulso;
