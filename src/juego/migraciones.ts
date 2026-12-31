/** v0.99.185: migraciones de bestias (mapa mental): en primavera y otoño, de vez en cuando una manada CRUZA tus tierras.
 *  Si pasa por la ciudad pisotea los campos (−25 % comida mientras dura). Se puede cazar o domesticar (son bestias salvajes:
 *  agotadas se capturan) o DESVIAR con murallas: con muralla, la manada rodea la ciudad. Avisa antes. Módulo puro. */
export const CADA = 30 * 60 * 1000, AVISO = 2 * 60 * 1000, CRUCE = 4 * 60 * 1000, DIST = 32, PISOTEO = 0.75;
const azar = (n: number, s: number) => { let h = (n * 374761393 + s * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export interface Migracion { n: number; ini: number; fin: number; ang: number; tam: number; /** 0-1: qué especie */ esp: number }
/** La migración que toca en t (si estamos en temporada): empieza a cruzar en `ini` y acaba en `fin`. */
export function migracionEn(t: number, temporada: boolean): Migracion | null {
  if (!temporada) return null;
  const n = Math.floor(t / CADA), ini = n * CADA + AVISO + azar(n, 7) * (CADA - CRUCE - AVISO * 2);
  return { n, ini, fin: ini + CRUCE, ang: azar(n, 11) * Math.PI * 2, tam: 4 + Math.floor(azar(n, 13) * 4), esp: azar(n, 17) };
}
/** Dónde va la manada en t: entra por un lado y sale por el contrario. Con muralla, el camino se aparta de la ciudad. */
export function posicion(m: Migracion, cx: number, cy: number, t: number, muralla: boolean, radio: number, /** `desvio` */ aparte?: number | null): { x: number; y: number } {
  return camino(m, cx, cy, Math.min(1, Math.max(0, (t - m.ini) / (m.fin - m.ini))), aparte ?? (muralla ? radio + 6 : 0));
}
function camino(m: Migracion, cx: number, cy: number, p: number, lado: number) {
  const dx = Math.cos(m.ang), dy = Math.sin(m.ang), along = -DIST + 2 * DIST * p;
  return { x: cx + dx * along - dy * lado, y: cy + dy * along + dx * lado };
}
/** v0.99.537 (H117): en la primera era, las bestias grandes cruzan lejos: cuánto se aparta el camino de la ciudad (con signo: a un lado o al otro) para no pasar cerca del
 *  castillo ni del camino a las vetas que se piden; null si no hay por dónde (entonces pasa una manada pequeña). */
export const LEJOS = 75, LEJOS_VETA = 40;
export function desvio(m: Migracion, c: { x: number; y: number }, vale: (x: number, y: number) => boolean): number | null {
  const lado0 = azar(m.n, 19) < 0.5 ? 1 : -1;
  for (let l = LEJOS; l <= 210; l += 15) for (const s of [lado0, -lado0]) { let ok = true; for (let k = 0; k <= 8 && ok; k++) { const p = camino(m, c.x, c.y, k / 8, s * l); ok = vale(p.x, p.y); } if (ok) return s * l; }
  return null;
}
/** ¿Está la manada pisando los campos de la ciudad? */
export const pisando = (pos: { x: number; y: number }, cx: number, cy: number, radio: number) => Math.hypot(pos.x - cx, pos.y - cy) <= radio + 2;
