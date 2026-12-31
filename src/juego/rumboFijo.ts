// v0.99.536 (H118): LA FLECHA QUE SE QUEDA. «Llévame» movía la cámara unos segundos y al ir andando no quedaba ninguna seña (en el móvil ni siquiera hay minimapa).
// Ahora lleva al Rey y deja una flecha con las casillas que faltan hasta llegar; y otra hacia el castillo cuando se está lejos. Lógica pura.
interface P { x: number; y: number }
export interface Destino extends P { nombre: string; /** v0.99.538 (H126): veta sin explorar: se descubre al llegar */ clave?: string }
export const destino = (v: P & { clave?: string }, nombre: string, vista: boolean): Destino => ({ x: v.x + 0.5, y: v.y + 0.5, nombre, ...(!vista && v.clave ? { clave: v.clave } : {}) });
/** A esta distancia ya se ha llegado. */
export const LLEGA = 5;
/** Casillas fuera del territorio desde las que se señala el camino a casa. */
export const LEJOS_CASA = 12;
export const llego = (r: P, d: P) => Math.hypot(d.x - r.x, d.y - r.y) <= LLEGA;
/** La del castillo: fuera del territorio y si no hay ya otra flecha que lleve a él. */
export const aCasa = (r: P, casa: P & { radio: number }, otras: readonly (P | null | undefined)[]) => Math.hypot(casa.x - r.x, casa.y - r.y) > casa.radio + LEJOS_CASA && !otras.some((o) => o && Math.hypot(o.x - casa.x, o.y - casa.y) < 15);
