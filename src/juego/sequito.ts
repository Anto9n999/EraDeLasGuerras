/** v0.99.509 (pedido del usuario): EL SÉQUITO DEL REY. Al desmontar, la montura no desaparece: va detrás del Rey, y con ella todos los animales
 *  adultos que ha domado y no están en el ejército. Caben los mismos de siempre (las plazas del criadero). El que quieras dejar en casa
 *  se queda en el criadero (`casa`). Es compañía: no pelean (para eso está el ejército) ni se les hace daño. Lógica pura. */
import type { Bestia, Establo } from './bestias';

export interface Seguidor { id: number; x: number; y: number; paso: number; flip: boolean; moviendo: boolean }
/** a partir de cuántas casillas aparecen a su lado (viajes, barco, cuevas) */
export const SALTO = 22;
/** quiénes van con el Rey: primero la última que ha montado */
export const miembros = (est: Pick<Establo, 'lista' | 'ultima'>, sana: (b: Bestia) => boolean): Bestia[] =>
  est.lista.filter((b) => b.lugar === 'criadero' && b.crece <= 0 && !b.casa && sana(b)).sort((a, b) => +(b.id === est.ultima) - +(a.id === est.ultima) || a.id - b.id);
/** los sitios detrás de quien mira hacia (hx, hy), por filas: cada animal ocupa lo que mide (`anchos`, en casillas) y cada fila es más ancha que la anterior */
export function puestos(anchos: readonly number[], hx: number, hy: number): [number, number][] {
  const l: [number, number][] = []; let i = 0, atras = 0.9, cabe = 6;
  while (i < anchos.length) {
    let n = 1, w = anchos[i], hondo = anchos[i]; while (i + n < anchos.length && w + anchos[i + n] <= cabe) { w += anchos[i + n]; hondo = Math.max(hondo, anchos[i + n]); n++; }
    atras += hondo * 0.32; let lado = -w / 2; for (let k = i; k < i + n; k++) { const q = lado + anchos[k] / 2; lado += anchos[k]; l.push([-hx * atras - hy * q, -hy * atras + hx * q]); }
    atras += hondo * 0.32 + 0.2; i += n; cabe += 2;
  }
  return l;
}
/** un paso de todos: cada uno va a su puesto; si está lejos corre, y si está cerca se queda quieto */
export function mover(l: Seguidor[], quienes: readonly { id: number; ancho?: number }[], rey: { x: number; y: number }, h: [number, number], vel: number, dt: number, pisable: (x: number, y: number) => boolean): Seguidor[] {
  const antes = new Map(l.map((s) => [s.id, s])), sitio = puestos(quienes.map((q) => q.ancho ?? 1.6), ...h);
  return quienes.map(({ id }, i) => {
    let [ox, oy] = sitio[i]; for (let k = 0; k < 3 && !pisable(rey.x + ox, rey.y + oy); k++) { ox *= 0.55; oy *= 0.55; }
    if (!pisable(rey.x + ox, rey.y + oy)) { ox = 0; oy = 0.4; }
    const tx = rey.x + ox, ty = rey.y + oy, s = antes.get(id) ?? { id, x: tx, y: ty, paso: id % 4, flip: false, moviendo: false }, dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy);
    if (d > SALTO) { s.x = tx; s.y = ty; s.moviendo = false; return s; }
    if (d < (s.moviendo ? 0.15 : 0.7)) { s.moviendo = false; return s; }
    const v = Math.min(d, vel * (d > 5 ? 1.7 : d > 2.5 ? 1.25 : 1) * dt); s.x += (dx / d) * v; s.y += (dy / d) * v; s.paso += v; s.moviendo = true; if (Math.abs(dx) > 0.2) s.flip = dx < 0;
    return s;
  });
}
