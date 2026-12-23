/** Lo que se pinta casilla a casilla (calles, muros, distritos, muelles, estancias): qué queda marcado con cada arrastre. Sin DOM.
 *  Empezar en una casilla libre marca; empezar en una ya marcada la borra, y con ella todo lo que toque ese arrastre.
 *  Pero si desde una marcada se arrastra hacia casillas libres, la línea sigue desde ahí (doblar una esquina, alargar la calle).
 *  Mientras se mantiene el mismo clic nunca se cambia de marcar a borrar, aunque se vuelva a pasar por encima. */
import { clave } from './caminos';
import { lineaRecta, rectangulo } from './calles';

export interface Tramo { x0: number; y0: number; x1: number; y1: number; /** la herramienta quita cosas ya hechas */ quitar: boolean; /** este arrastre borra marcas */ borra: boolean; /** casillas por las que ha pasado */ pasadas: number[]; /** salió de una marcada y aún no se sabe si borra o alarga */ duda?: boolean }

export function empezar(marcadas: readonly number[], x: number, y: number, quitar: boolean): Tramo {
  const k = clave(x, y);
  return { x0: x, y0: y, x1: x, y1: y, quitar, borra: marcadas.includes(k), pasadas: [k], ...(marcadas.includes(k) ? { duda: true } : {}) };
}
/** El puntero llega a otra casilla. Con `marcadas` (solo líneas), el primer paso desde una marcada decide: a otra marcada, borra; a una libre, alarga. Devuelve si algo ha cambiado. */
export function mover(t: Tramo, x: number, y: number, marcadas?: readonly number[]): boolean {
  if (t.x1 === x && t.y1 === y) return false;
  const lejos = Math.max(Math.abs(x - t.x0), Math.abs(y - t.y0));
  if (t.duda && marcadas && lejos) { const [a, b] = lineaRecta(t.x0, t.y0, x, y)[1]; t.borra = marcadas.includes(clave(a, b)); if (t.borra || lejos > 1) t.duda = false; } // un dedo que tiembla una casilla aún no decide
  if (t.borra) for (const [a, b] of entre(t.x1, t.y1, x, y)) { const k = clave(a, b); if (!t.pasadas.includes(k)) t.pasadas.push(k); }
  t.x1 = x; t.y1 = y; return true;
}
/** Todas las casillas entre dos puntos, sin saltarse ninguna (un ratón rápido se come casillas). */
function entre(x0: number, y0: number, x1: number, y1: number): [number, number][] {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), l: [number, number][] = [];
  for (let i = 1; i <= n; i++) l.push([Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n)]);
  return l;
}
/** Lo que queda marcado con ese arrastre. `area`: la herramienta pinta rectángulos en vez de líneas. */
export function marcar(marcadas: readonly number[], t: Tramo | null, area = false): number[] {
  if (!t) return [...marcadas];
  const rect = () => rectangulo(t.x0, t.y0, t.x1, t.y1).map(([x, y]) => clave(x, y));
  if (t.borra) { const f = new Set(area ? rect() : t.pasadas); return marcadas.filter((k) => !f.has(k)); }
  const l = new Set(marcadas); for (const k of area ? rect() : lineaRecta(t.x0, t.y0, t.x1, t.y1).map(([x, y]) => clave(x, y))) l.add(k);
  return [...l];
}
