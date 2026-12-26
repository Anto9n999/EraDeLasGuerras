/** v0.99.498 (H704): ¿pueden llegar los obreros a esta puerta? Se mira desde la puerta hacia fuera: si el terreno se acaba enseguida (un hoyo entre barrancos,
 *  una orilla cerrada) y dentro no hay de dónde salir (castillo, almacén o colonia), no llegan. Si sigue y sigue, se da por bueno: aquí nunca se niega por si acaso.
 *  Lo ya mirado se recuerda, así que mover el fantasma del edificio no repite la búsqueda. Sin DOM. */
import type { Pisable } from './ruta';
import * as K from './caminos';
/** casillas de terreno seguido a partir de las que se da por comunicado */
export const TOPE_BOLSA = 6000;
export interface Alcance { llega(x: number, y: number, fuera?: (x: number, y: number) => boolean): boolean; olvidar(): void }
export function crear(pisable: Pisable, bases: () => { x: number; y: number }[]): Alcance {
  const sabido = new Map<number, boolean>();
  const zona = (sx: number, sy: number): boolean => {
    const k0 = K.clave(sx, sy), ya = sabido.get(k0); if (ya !== undefined) return ya;
    const bs = bases(), cola: [number, number][] = [[sx, sy]], vistas = new Set([k0]); let ok = false;
    for (let i = 0; i < cola.length && !ok; i++) {
      const [x, y] = cola[i]; if (cola.length >= TOPE_BOLSA || bs.some((b) => Math.hypot(b.x - x - 0.5, b.y - y - 0.5) <= 1.5)) { ok = true; break; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = K.clave(nx, ny); if (vistas.has(k) || !pisable(nx, ny)) continue; if (sabido.get(k) !== undefined) { ok = sabido.get(k)!; cola.length = i + 1; break; } vistas.add(k); cola.push([nx, ny]); }
    }
    if (sabido.size > 60000) sabido.clear(); for (const k of vistas) sabido.set(k, ok);
    return ok;
  };
  return {
    /** (x, y): punto de la puerta. Vale quedarse a 1,5 casillas, igual que al andar (andar.ts). `fuera`: casillas que ocupará el propio edificio. */
    llega(x, y, fuera) {
      const cx = Math.floor(x), cy = Math.floor(y);
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = cx + i, b = cy + j; if (Math.hypot(a + 0.5 - x, b + 0.5 - y) <= 1.5 && pisable(a, b) && !fuera?.(a, b) && zona(a, b)) return true; }
      return false;
    },
    olvidar: () => sabido.clear(),
  };
}
