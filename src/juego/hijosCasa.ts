// LOS HIJOS EN EL CASTILLO (v0.99.511, U023): los que ya no están en la cuna y viven en casa van de sala en sala mientras el Rey está dentro. Sin DOM.
import * as AN from './andar';
import { etapa, type Hijo } from './hijos';
import { SUELO } from './mazmorra3d';

/** los niños, desde que salen de la cuna; se han ido los casados fuera y los que gobiernan una colonia; el oficial y el héroe siguen viviendo en el castillo */
export const enCasa = (l: readonly Hijo[]) => l.filter((h) => etapa(h) !== 'bebe' && h.virrey === undefined && (!h.destino || h.destino === 'oficial' || h.destino === 'heroe')).slice(0, 10);

export interface Paseante extends AN.Andante { id: number; /** segundos que le quedan de estar quieto */ t: number; dir: number }
interface Casa { capa: { w: number; h: number; t: Uint8Array }; tapas: readonly number[]; ini: { x: number; y: number }; cunas: readonly { x: number; y: number }[]; damas: readonly { x: number; y: number }[] }
/** casillas en las que se puede estar: suelo sin mueble, lejos de la puerta, de las cunas y del sitio de cada esposa */
export function sitios(q: Casa): [number, number][] {
  const { w, h, t } = q.capa, no = new Set(q.tapas), l: [number, number][] = [], lejos = (p: { x: number; y: number }, x: number, y: number, d: number) => Math.hypot(p.x - x, p.y - y) > d;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (t[y * w + x] === SUELO && !no.has(y * w + x) && lejos(q.ini, x + 0.5, y + 0.5, 1.6) && q.cunas.every((c) => lejos(c, x + 0.5, y + 0.5, 0.8)) && q.damas.every((c) => lejos(c, x + 0.5, y + 0.5, 0.9))) l.push([x + 0.5, y + 0.5]);
  return l;
}
/** camino de casilla en casilla (sin diagonales, para no rozar los muebles), o null */
function camino(q: Casa, pisa: (x: number, y: number) => boolean, a: { x: number; y: number }, b: readonly [number, number]): [number, number][] | null {
  const w = q.capa.w, ini = Math.floor(a.y) * w + Math.floor(a.x), fin = Math.floor(b[1]) * w + Math.floor(b[0]), de = new Map<number, number>([[ini, -1]]), cola = [ini];
  for (let i = 0; i < cola.length && !de.has(fin); i++) { const k = cola[i], x = k % w, y = (k - x) / w; for (const [m, n] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const j = (y + n) * w + x + m; if (!de.has(j) && pisa(x + m, y + n)) { de.set(j, k); cola.push(j); } } }
  if (!de.has(fin) || fin === ini) return null; const l: [number, number][] = []; for (let k = fin; k !== ini; k = de.get(k)!) l.unshift([(k % w) + 0.5, Math.floor(k / w) + 0.5]); return l;
}
/** cada uno pasea un rato, se para y elige otro sitio. Los nuevos aparecen ya en una sala, repartidos */
export function mover(antes: Paseante[], hijos: readonly Hijo[], q: Casa, libres: readonly [number, number][], dt: number, azar: () => number): Paseante[] {
  if (!libres.length) return [];
  const no = new Set(q.tapas), w = q.capa.w, pisa = (x: number, y: number) => { const k = Math.floor(y) * w + Math.floor(x); return q.capa.t[k] === SUELO && !no.has(k); };
  const ocupado = (x: number, y: number, id: number) => out.some((p) => p.id !== id && Math.hypot(p.x - x, p.y - y) < 1), out: Paseante[] = [];
  for (const h of hijos) {
    let p = antes.find((a) => a.id === h.id);
    if (!p || !pisa(p.x, p.y)) { let s = libres[Math.floor(azar() * libres.length)]; for (let i = 0; i < 12 && ocupado(s[0], s[1], h.id); i++) s = libres[Math.floor(azar() * libres.length)]; p = { id: h.id, x: s[0], y: s[1], t: 1 + azar() * 5, dir: 0 }; }
    out.push(p);
    if (p.ruta) { p.dir = AN.direccion(p) ?? p.dir; if (AN.avanzar(p, 1.5 * dt)) { p.t = 4 + azar() * 8; p.dir = 0; } continue; }
    if ((p.t -= dt) > 0) continue;
    const s = libres[Math.floor(azar() * libres.length)]; const r = ocupado(s[0], s[1], p.id) ? null : camino(q, pisa, p, s); if (r) { p.ruta = r; p.ri = 0; } else p.t = 0.8;
  }
  return out;
}
