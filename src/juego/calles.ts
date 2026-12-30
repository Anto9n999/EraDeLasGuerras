// v0.99.7 «Calles». Tres reglas nuevas de la ciudad:
// 1. Todo edificio tiene que tocar una calle que llegue (por calles o puentes) hasta el castillo.
// 2. Los edificios son sólidos: nadie los atraviesa (solo se entra por la puerta, que está delante).
// 3. Los caminos, muros y distritos se trazan en línea (o en rectángulo) y luego se confirma la obra.
import * as HU from './huella';
import { clave, deClave } from './caminos';
import { casillaCastillo, deFrente } from './escalas';

export interface Rect { x: number; y: number; w: number; h: number; /** solo el castillo: hacia dónde mira (escalas.ts) */ rot?: number }

/** Edificios que no necesitan calle: los que van fuera de la ciudad o son trampas en el suelo. */
export const SIN_CALLE = new Set(['colonia', 'puesto', 'trampa', 'foso', 'farola', 'estatua']);
/** Edificios que se pisan (no tienen paredes): plazas, parques y trampas. */
export const PISABLES = new Set(['plaza', 'plaza_armas', 'parque', 'trampa', 'foso', 'farola', 'estatua']);
/** Lo que rinde un edificio que se ha quedado sin calle (antes de esta versión, 0,85). */
export const SIN_CALLE_FACTOR = 0.5;

/** Casillas pegadas a los lados de un rectángulo (sin las esquinas: la calle tiene que tocar un lado). */
export function lados(r: Rect): number[] {
  const out: number[] = [];
  for (let i = 0; i < r.w; i++) out.push(clave(r.x + i, r.y - 1), clave(r.x + i, r.y + r.h));
  for (let j = 0; j < r.h; j++) out.push(clave(r.x - 1, r.y + j), clave(r.x + r.w, r.y + j));
  return out;
}

/** Calles unidas al castillo: se parte de las que tocan sus lados y se sigue por calles y puentes vecinos. */
export function conectadas(calles: ReadonlySet<number>, castillo: Rect): Set<number> {
  const vistas = new Set<number>(), cola = lados(castillo).filter((k) => calles.has(k));
  for (const k of cola) vistas.add(k);
  while (cola.length) {
    const [x, y] = deClave(cola.pop()!);
    for (const n of [clave(x + 1, y), clave(x - 1, y), clave(x, y + 1), clave(x, y - 1)]) {
      if (!calles.has(n) || vistas.has(n)) continue;
      vistas.add(n);
      cola.push(n);
    }
  }
  return vistas;
}

/** v0.99.528: cuántas casillas de calle nueva hacen falta para llegar a cada sitio, desde las calles que ya llegan al castillo (o desde sus lados). Lo que no sale, no tiene calle posible (un acantilado, un río). */
export function pasosDeCalle(unidas: ReadonlySet<number>, castillo: Rect, pasa: (x: number, y: number) => boolean, max = 60): Map<number, number> {
  const m = new Map<number, number>(); let capa: number[] = [];
  for (const k of unidas) { m.set(k, 0); capa.push(k); }
  const sig0 = lados(castillo).filter((k) => !m.has(k) && pasa(...deClave(k)));
  for (let d = 1; d <= max && (capa.length || d === 1); d++) {
    const sig: number[] = []; if (d === 1) for (const k of sig0) { m.set(k, 1); sig.push(k); }
    for (const q of capa) { const [x, y] = deClave(q); for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const n = clave(a, b); if (!m.has(n) && pasa(a, b)) { m.set(n, d); sig.push(n); } } }
    capa = sig;
  }
  return m;
}
/** Calle que falta para que ese edificio la toque (Infinity: no hay por dónde). */
export const calleHasta = (r: Rect, pasos: ReadonlyMap<number, number>) => Math.min(...lados(r).map((k) => pasos.get(k) ?? Infinity));

/** ¿Llegaría al castillo alguna de estas casillas, contando las calles que ya hay? */
export function llegaria(casillas: readonly number[], todas: ReadonlySet<number>, castillo: Rect) {
  const u = conectadas(new Set([...todas, ...casillas]), castillo);
  return casillas.some((k) => u.has(k));
}

/** v0.99.436: la primera calle suele empezar a un par de casillas de la puerta: las que le faltan para tocar el castillo ([] = ya llega o queda lejos). */
export function hastaCastillo(casillas: readonly number[], castillo: Rect, max = 4): number[] {
  if (!casillas.length || llegaria(casillas, new Set(), castillo)) return [];
  const borde = lados(castillo).map(deClave); let mejor: [number, number][] | null = null;
  for (const k of casillas) { const [x, y] = deClave(k); for (const [bx, by] of borde) { const d = Math.abs(x - bx) + Math.abs(y - by); if (d <= max && (!mejor || d < mejor.length - 1)) mejor = linea(x, y, bx, by); } }
  return (mejor ?? []).slice(1).map(([x, y]) => clave(x, y));
}

const tocan = (a: Rect, b: Rect) => a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h;

/** ¿Este sitio tiene salida a una calle del castillo? (pegado al castillo también vale). */
export function tieneCalle(r: Rect, unidas: ReadonlySet<number>, castillo: Rect) {
  if (tocan(r, castillo)) return true;
  return lados(r).some((k) => unidas.has(k));
}

/** Motivo por el que no se puede construir ahí por falta de calle (null = vale). */
export function motivoSinCalle(tipo: string, r: Rect, unidas: ReadonlySet<number>, castillo: Rect, todas: ReadonlySet<number>): string | null {
  if (SIN_CALLE.has(tipo) || tieneCalle(r, unidas, castillo)) return null;
  if (lados(r).some((k) => todas.has(k))) return 'Esa calle no llega al castillo: únela a las demás.';
  return 'Tiene que tocar una calle que llegue al castillo (botón «Calles»).';
}

/** Casillas que ocupa cada edificio con paredes (para las colisiones). */
export function solidos(edificios: readonly { tipo: string; x: number; y: number; rot?: number }[], castillo?: Rect): Set<number> {
  const s = new Set<number>();
  for (const b of edificios) {
    if (PISABLES.has(b.tipo)) continue;
    for (const [cx, cy] of HU.casillas(b as { tipo: string; x: number; y: number; rot?: number })) s.add(clave(cx, cy));
  }
  // el castillo es sólido salvo la fila de la puerta (el patio de la puerta: ahí se cargan los materiales y llegan las hordas)
  if (castillo) { const { w, h } = deFrente(castillo); for (let j = 0; j < h - 1; j++) for (let i = 0; i < w; i++) s.add(clave(...casillaCastillo(castillo, i, j))); }
  return s;
}

/**
 * Casillas de una línea recta de (x0, y0) a (x1, y1), unidas por los lados (sin saltos en diagonal), para que el
 * camino o el muro quede continuo. Incluye los dos extremos.
 */
export function linea(x0: number, y0: number, x1: number, y1: number): [number, number][] {
  const out: [number, number][] = [[x0, y0]];
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0);
  let x = x0, y = y0, ix = 0, iy = 0;
  while (ix < dx || iy < dy) {
    // avanza en el eje que va más retrasado respecto a la recta ideal
    if ((0.5 + ix) / dx < (0.5 + iy) / dy || dy === 0) { x += sx; ix++; } else { y += sy; iy++; }
    out.push([x, y]);
  }
  return out;
}
/** Línea con el ángulo pegado a horizontal, vertical o diagonal si está cerca (para trazar recto con facilidad). */
export function lineaRecta(x0: number, y0: number, x1: number, y1: number): [number, number][] {
  const dx = x1 - x0, dy = y1 - y0, ax = Math.abs(dx), ay = Math.abs(dy);
  if (ay <= ax * 0.2) return linea(x0, y0, x1, y0);
  if (ax <= ay * 0.2) return linea(x0, y0, x0, y1);
  if (Math.abs(ax - ay) <= Math.max(ax, ay) * 0.2) { const m = Math.max(ax, ay); return linea(x0, y0, x0 + Math.sign(dx) * m, y0 + Math.sign(dy) * m); }
  return linea(x0, y0, x1, y1);
}
/** Casillas de un rectángulo con esquinas opuestas (para los distritos), con un tope de tamaño. */
export function rectangulo(x0: number, y0: number, x1: number, y1: number, max = 900): [number, number][] {
  const out: [number, number][] = [];
  for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++)
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) { out.push([x, y]); if (out.length >= max) return out; }
  return out;
}
