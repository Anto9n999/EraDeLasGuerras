/** v0.99.523 (camino real): UN CAMINO DE VERDAD ENTRE DOS CIUDADES. Las ciudades de los jugadores están a 480 casillas o más: trazarlo a mano no es jugar.
 *  Se busca solo el mejor trazado (rodea lagos y riscos, aprovecha los vados y tus calles), se enseña lo que cuesta y los peones lo van haciendo tramo a tramo,
 *  gastando la piedra según avanzan. Une tu castillo con la ciudad de otro rey (hasta su frontera) o con una colonia tuya. Terminado, las caravanas van por él
 *  y tardan mucho menos; y tu aliado recibe el mismo camino, así que las suyas también. Sin DOM ni red. */
import { clave } from './caminos';

export interface P { x: number; y: number }
/** `pasos`: el trazado letra a letra (n, s, e, o) desde `ini`: 3.000 casillas son 3 KB */
export interface Enlace { clave: string; nombre: string; ini: [number, number]; pasos: string; /** casillas ya hechas */ hechas: number; /** lo hizo el otro rey */ ajeno?: 1; /** el otro ya lo tiene */ dicho?: 1 }
/** era en la que se puede · casillas en línea recta como mucho · casillas del trazado · enlaces a la vez · casillas de puente de un solo camino */
export const ERA_CAMINO = 2, LEJOS_MAX = 3000, PASOS_MAX = 6000, MAX_ENLACES = 6, PUENTES_MAX = 160;
/** veces que corre una caravana por el camino */
export const VEL = 2.5;
/** lo que descuenta el servidor en las caravanas del Mundial (= supabase/caminos_v099523.sql) */
export const FACTOR_MUNDIAL = 0.5;
export const COSTE_CASILLA = { piedra: 2 } as const, COSTE_OBRA = { madera: 10, piedra: 8 } as const; // la obra: puente de madera sobre el agua o paso abierto en la roca
/** casillas por segundo que hacen los peones en cada era */
export const ritmo = (era: number) => [0, 2, 3, 4.5, 6, 8, 10][Math.max(1, Math.min(6, Math.floor(era)))];
export const TANDA_S = 10;

const D: Record<string, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] };
const memo = new WeakMap<Enlace, { p: string; l: [number, number][] }>();
export function casillas(e: Enlace): [number, number][] {
  const m = memo.get(e); if (m && m.p === e.pasos) return m.l;
  let [x, y] = e.ini; const l: [number, number][] = [[x, y]];
  for (const q of e.pasos) { x += D[q][0]; y += D[q][1]; l.push([x, y]); }
  memo.set(e, { p: e.pasos, l }); return l;
}
export const total = (e: Enlace) => e.pasos.length + 1;
export const hecho = (e: Enlace) => e.hechas >= total(e);
export function aPasos(l: readonly [number, number][]): string {
  let s = ''; for (let i = 1; i < l.length; i++) { const a = l[i][0] - l[i - 1][0], b = l[i][1] - l[i - 1][1]; s += a > 0 ? 'e' : a < 0 ? 'o' : b > 0 ? 's' : 'n'; } return s;
}
/** el recorrido en pocos puntos, empezando por la punta más cercana a `desde`: por aquí van las caravanas */
export function via(e: Enlace, desde: P, hasta: P): P[] {
  const l = casillas(e), a = l[0], b = l[l.length - 1], v: P[] = [];
  for (let i = 0; i < l.length; i += 8) v.push({ x: l[i][0] + 0.5, y: l[i][1] + 0.5 });
  if ((l.length - 1) % 8) v.push({ x: b[0] + 0.5, y: b[1] + 0.5 });
  if (Math.hypot(b[0] - desde.x, b[1] - desde.y) < Math.hypot(a[0] - desde.x, a[1] - desde.y)) v.reverse();
  return [{ x: desde.x, y: desde.y }, ...v, { x: hasta.x, y: hasta.y }];
}
export const largo = (v: readonly P[]) => { let s = 0; for (let i = 1; i < v.length; i++) s += Math.hypot(v[i].x - v[i - 1].x, v[i].y - v[i - 1].y); return s; };
/** dónde está quien lleva hecha la fracción `f` del recorrido */
export function enVia(v: readonly P[], f: number): P & { dx: number } {
  if (f >= 1) { const u = v[v.length - 1]; return { ...u, dx: 0 }; }
  let d = Math.max(0, f) * largo(v);
  for (let i = 1; i < v.length; i++) { const a = v[i - 1], b = v[i], t = Math.hypot(b.x - a.x, b.y - a.y); if (d <= t || i === v.length - 1) { const q = t ? Math.min(1, d / t) : 0; return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q, dx: b.x - a.x }; } d -= t; }
  return { ...v[0], dx: 0 };
}

function numero(v: unknown): v is number { return typeof v === 'number' && Number.isInteger(v) && Math.abs(v) < 1e6; }
function trazado(q: unknown): { ini: [number, number]; pasos: string } | null {
  const o = q as { ini?: unknown; pasos?: unknown } | null; if (!o || !Array.isArray(o.ini) || !numero(o.ini[0]) || !numero(o.ini[1])) return null;
  if (typeof o.pasos !== 'string' || o.pasos.length < 1 || o.pasos.length > PASOS_MAX || /[^nseo]/.test(o.pasos)) return null;
  return { ini: [o.ini[0], o.ini[1]], pasos: o.pasos };
}
export function normalizar(l: unknown): Enlace[] {
  if (!Array.isArray(l)) return [];
  return l.flatMap((q): Enlace[] => { const t = trazado(q); if (!t || typeof q.clave !== 'string' || typeof q.nombre !== 'string') return []; const h = Number(q.hechas); return [{ clave: q.clave, nombre: q.nombre.slice(0, 40), ...t, hechas: Number.isFinite(h) ? Math.max(0, Math.min(t.pasos.length + 1, Math.floor(h))) : 0, ...(q.ajeno ? { ajeno: 1 as const } : {}), ...(q.dicho ? { dicho: 1 as const } : {}) }]; }).slice(0, MAX_ENLACES * 3);
}
/** lo que manda el otro rey no es de fiar: tiene que salir de su ciudad y acabar a las puertas de la mía */
export function recibido(q: unknown, clv: string, nombre: string, suya: P & { radio: number }, mia: P & { radio: number }): Enlace | null {
  const t = trazado(q); if (!t) return null;
  const e: Enlace = { clave: clv, nombre, ...t, hechas: t.pasos.length + 1, ajeno: 1 }, l = casillas(e), a = l[0], b = l[l.length - 1];
  return Math.hypot(a[0] - suya.x, a[1] - suya.y) <= suya.radio + 10 && Math.hypot(b[0] - mia.x, b[1] - mia.y) <= mia.radio + 10 ? e : null;
}

export function motivoNo(p: { era: number; dist: number; enlaces: readonly Enlace[]; clave: string }): string | null {
  if (p.enlaces.some((e) => e.clave === p.clave)) return 'Ya tenéis camino.';
  if (p.era < ERA_CAMINO) return 'Los caminos reales llegan en la era 2.';
  if (p.dist > LEJOS_MAX) return `Demasiado lejos para un camino (como mucho ${LEJOS_MAX} casillas).`;
  if (p.enlaces.filter((e) => !e.ajeno).length >= MAX_ENLACES) return `Ya tienes ${MAX_ENLACES} caminos reales.`;
  if (p.enlaces.some((e) => !hecho(e))) return 'Tus peones ya están haciendo otro camino: espera a que acaben.';
  return null;
}

// ---------------- buscar el trazado ----------------
/** lo que cuesta pasar por una casilla: 1 en tierra, menos por una calle tuya, OBRA si hay que hacer puente o abrir la roca, Infinity si no se puede */
export const OBRA = 9;
export interface Mapa { coste: (x: number, y: number) => number; /** casillas de las que puede salir */ salidas: readonly [number, number][]; meta: P & { r: number } }
class Monton {
  private d: number[] = []; private k: number[] = [];
  get n() { return this.d.length; }
  mete(d: number, k: number) { const A = this.d, B = this.k; let i = A.length; A.push(d); B.push(k); while (i) { const p = (i - 1) >> 1; if (A[p] <= d) break; A[i] = A[p]; B[i] = B[p]; i = p; } A[i] = d; B[i] = k; }
  saca(): number { const A = this.d, B = this.k, r = B[0], d = A.pop()!, k = B.pop()!, n = A.length; if (n) { let i = 0; for (;;) { let h = 2 * i + 1; if (h >= n) break; if (h + 1 < n && A[h + 1] < A[h]) h++; if (A[h] >= d) break; A[i] = A[h]; B[i] = B[h]; i = h; } A[i] = d; B[i] = k; } return r; }
}
const G = 6;
const lleno = 1 << 20, cl = (x: number, y: number) => (y + (lleno >> 1)) * lleno + x + (lleno >> 1), de = (k: number): [number, number] => { const b = Math.floor(k / lleno); return [k - b * lleno - (lleno >> 1), b - (lleno >> 1)]; };
const VEC = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
function* estrella(ini: readonly [number, number][], coste: (x: number, y: number) => number, h: (x: number, y: number) => number, fin: (x: number, y: number) => boolean, tope: number): Generator<void, [number, number][] | null> {
  const g = new Map<number, number>(), padre = new Map<number, number>(), ya = new Set<number>(), m = new Monton();
  for (const [x, y] of ini) { const k = cl(x, y); g.set(k, 0); m.mete(h(x, y), k); }
  for (let n = 0; m.n && n < tope; n++) {
    if (n % 64 === 63) yield;
    const k = m.saca(); if (ya.has(k)) continue; ya.add(k); const [x, y] = de(k);
    if (fin(x, y)) { const l: [number, number][] = []; for (let q: number | undefined = k; q !== undefined; q = padre.get(q)) l.push(de(q)); return l.reverse(); }
    const d = g.get(k)!;
    for (const [a, b] of VEC) { const q = cl(x + a, y + b); if (ya.has(q)) continue; const c = coste(x + a, y + b); if (c === Infinity) continue; const nd = d + c; if (nd < (g.get(q) ?? Infinity)) { g.set(q, nd); padre.set(q, k); m.mete(nd + h(x + a, y + b), q); } }
  }
  return null;
}
/** El mejor camino, por pasos (para repartirlo entre fotogramas): primero a grandes rasgos, en bloques de 6 casillas, y luego casilla a casilla alrededor de eso. */
export function* trazar(m: Mapa): Generator<void, [number, number][] | null> {
  if (!m.salidas.length) return null;
  const { meta } = m, mem = new Map<number, number>(), grueso = (i: number, j: number) => {
    const k = cl(i, j); let v = mem.get(k); if (v !== undefined) return v; let s = 0, no = 0;
    for (const [a, b] of [[1, 1], [4, 1], [1, 4], [4, 4], [2, 3]]) { const c = m.coste(i * G + a, j * G + b); if (c === Infinity) { no++; s += 40; } else s += c; }
    v = no === 5 ? Infinity : s / 5; mem.set(k, v); return v;
  };
  const c0 = m.salidas.map(([x, y]): [number, number] => [Math.floor(x / G), Math.floor(y / G)]), mi = Math.floor(meta.x / G), mj = Math.floor(meta.y / G), rr = Math.ceil(meta.r / G);
  const gordo = yield* estrella(c0, grueso, (i, j) => Math.max(0, Math.hypot(i - mi, j - mj) - rr), (i, j) => Math.hypot(i - mi, j - mj) <= rr, 400000);
  if (!gordo) return null;
  for (const ancho of [3, 9]) {
    const pasillo = new Set<number>(); for (const [i, j] of gordo) for (let b = -ancho; b <= ancho; b++) for (let a = -ancho; a <= ancho; a++) pasillo.add(cl(i + a, j + b));
    const [sx, sy] = m.salidas[0], ux = meta.x - sx, uy = meta.y - sy, L = Math.hypot(ux, uy) || 1;
    const h = (x: number, y: number) => Math.max(0, Math.abs(x - meta.x) + Math.abs(y - meta.y) - meta.r * 1.42) + Math.abs((x - meta.x) * uy - (y - meta.y) * ux) / L * 0.002; // a igualdad, el más recto
    const memF = new Map<number, number>(), fino = (x: number, y: number) => { const k = cl(x, y); let v = memF.get(k); if (v === undefined) memF.set(k, v = pasillo.has(cl(Math.floor(x / G), Math.floor(y / G))) ? m.coste(x, y) : Infinity); return v; };
    const r = yield* estrella(m.salidas, fino, h, (x, y) => Math.hypot(x - meta.x, y - meta.y) <= meta.r, 900000);
    if (r) return r.length <= PASOS_MAX ? r : null;
  }
  return null;
}
/** lo que hay que pagar por las casillas que faltan (las calles que ya están no se pagan) */
export function presupuesto(l: readonly [number, number][], coste: (x: number, y: number) => number): { casillas: number; obras: number; piedra: number; madera: number } {
  let n = 0, o = 0; for (const [x, y] of l) { const c = coste(x, y); if (c === OBRA) o++; else if (c >= 1) n++; }
  return { casillas: n, obras: o, piedra: n * COSTE_CASILLA.piedra + o * COSTE_OBRA.piedra, madera: o * COSTE_OBRA.madera };
}
/** ¿pasa por aquí un camino que hizo otro rey? (quitarlo no devuelve piedra) */
export function esAjeno(l: readonly Enlace[], x: number, y: number): boolean { return l.some((e) => e.ajeno && setDe(e).has(clave(x, y))); }
const memoS = new WeakMap<Enlace, Set<number>>();
const setDe = (e: Enlace) => { let s = memoS.get(e); if (!s) memoS.set(e, s = new Set(casillas(e).map(([x, y]) => clave(x, y)))); return s; };
