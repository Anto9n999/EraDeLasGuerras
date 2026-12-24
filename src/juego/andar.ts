// v0.47 — Los NPC andan con LAS MISMAS REGLAS que el Rey: solo por casillas pisables (nada de cruzar acantilados,
// agua o paredes de roca; los niveles se cambian por las escaleras). Usan el mismo A* que las tropas (ruta.ts).
import { buscarRuta, lineaLibre, rutaARatos } from './ruta';
import type { Pisable, Coste } from './ruta';
/** v0.99.379: caminos ya calculados (los vecinos repiten casa-trabajo cada día): se olvidan al cambiar una calle o un edificio. */
const recordadas = new Map<string, [number, number][] | null>(); let pisableRec: Pisable | null = null;
/** la búsqueda larga que se quedó a medias en otro fotograma: hasta que no acaba no empieza otra (y al acabar queda recordada para quien la pidió) */
let aMedias: { k: string; sigue: ReturnType<typeof rutaARatos> } | null = null;
export const olvidarRutas = () => { recordadas.clear(); aMedias = null; };

export interface Andante { x: number; y: number; ruta?: [number, number][]; ri?: number }
/** Búsquedas de camino que quedan en este fotograma (para no congelar el juego con muchos vecinos). */
/** v0.99.382: además, un tope de milisegundos por fotograma (`ms`; lo pone main.ts): al cambiar de turno, 200 vecinos buscan camino a la vez y en
 *  un móvil lento las 6 búsquedas se comían el fotograma. La que no cabe se deja a medias y sigue en el siguiente. */
export const presupuesto = { n: 6, ms: Infinity, gastado: 0 };
export const reponer = (n = 6) => { presupuesto.n = n; presupuesto.gastado = 0; };
/** v0.99.4: coste de las casillas para la gente de la ciudad (main.ts pone los caminos más baratos). */
export const preferencia: { coste?: Coste } = {};
/** Casillas que se miran como mucho: con 5000 fijas, las obras a unas 30 casillas (el puesto avanzado) se daban por inalcanzables. Crece con la distancia, con techo. */
export const topeDe = (ax: number, ay: number, bx: number, by: number) => Math.round(Math.min(24000, Math.max(5000, ((bx - ax) ** 2 + (by - ay) ** 2) * 24)));

/**
 * Prepara el camino hasta (bx, by). Devuelve 'ok', 'espera' (sin presupuesto este fotograma: probar luego) o 'no' (no se puede llegar).
 * Si el destino no es pisable (la puerta pegada a una roca) vale llegar a la casilla pisable más cercana.
 */
export function rumbo(a: Andante, bx: number, by: number, pisable: Pisable, coste: Coste | undefined = preferencia.coste): 'ok' | 'espera' | 'no' {
  if ((!coste || Math.hypot(bx - a.x, by - a.y) < 4) && lineaLibre(a.x, a.y, bx, by, pisable) && pisable(bx, by)) { a.ruta = [[bx, by]]; a.ri = 0; return 'ok'; }
  if (pisable !== pisableRec) { olvidarRutas(); pisableRec = pisable; }
  const rec = coste !== undefined && coste === preferencia.coste, k = rec ? `${Math.floor(a.x)},${Math.floor(a.y)},${bx.toFixed(2)},${by.toFixed(2)}` : '';
  let r = rec ? recordadas.get(k) : undefined;
  if (r === undefined) {
    if (presupuesto.n <= 0) return 'espera';
    const t0 = performance.now(), gasta = () => { if ((presupuesto.gastado += performance.now() - t0) >= presupuesto.ms) presupuesto.n = 0; }, recuerda = (q: string, l: [number, number][] | null) => { if (recordadas.size > 1500) recordadas.clear(); recordadas.set(q, l); };
    if (!rec || presupuesto.ms === Infinity) { presupuesto.n--; r = buscarRuta(a.x, a.y, bx, by, pisable, topeDe(a.x, a.y, bx, by), true, coste); gasta(); if (rec) recuerda(k, r); }
    else {
      const hasta = t0 + presupuesto.ms - presupuesto.gastado;
      for (let vez = 0; vez < 2 && r === undefined; vez++) { // primero, la que estaba a medias; si sobra rato, la de este
        if (!aMedias) { presupuesto.n--; aMedias = { k, sigue: rutaARatos(a.x, a.y, bx, by, pisable, topeDe(a.x, a.y, bx, by), coste) }; }
        const m = aMedias, l = m.sigue(hasta); if (l === undefined) break;
        aMedias = null; recuerda(m.k, l); if (m.k === k) r = l; else if (performance.now() >= hasta) break;
      }
      gasta(); if (r === undefined) return 'espera';
    }
  }
  if (!r || !r.length) return 'no';
  const [ex, ey] = r[r.length - 1];
  if (Math.hypot(ex - bx, ey - by) > 1.5) return 'no'; // solo se acerca (p. ej. al otro lado de un acantilado): no vale
  a.ruta = r; a.ri = 0;
  return 'ok';
}
/** Avanza `paso` casillas por su camino. true al llegar al final. */
export function avanzar(a: Andante, paso: number): boolean {
  const r = a.ruta;
  if (!r || !r.length) return true;
  let i = a.ri ?? 0, queda = paso;
  while (i < r.length && queda > 0) {
    const [tx, ty] = r[i], d = Math.hypot(tx - a.x, ty - a.y);
    if (d <= queda) { a.x = tx; a.y = ty; queda -= d; i++; } else { a.x += ((tx - a.x) / d) * queda; a.y += ((ty - a.y) / d) * queda; queda = 0; }
  }
  a.ri = i;
  if (i >= r.length) { a.ruta = undefined; a.ri = 0; return true; }
  return false;
}
/** Hacia dónde mira (0 abajo, 1 arriba, 2 derecha, 3 izquierda) según el tramo que anda. */
export function direccion(a: Andante): number | null {
  const r = a.ruta;
  if (!r || !r.length) return null;
  const [tx, ty] = r[Math.min(r.length - 1, a.ri ?? 0)], dx = tx - a.x, dy = ty - a.y;
  if (Math.abs(dx) + Math.abs(dy) < 0.01) return null;
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1;
}
