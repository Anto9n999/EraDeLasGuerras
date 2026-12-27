// v0.99.524 (U037): ANDAR POR ENCIMA DE LA MURALLA. Desde la segunda era, el Rey y sus soldados suben por las escaleras
// y recorren lo alto de muros, torreones y puertas. Quien está arriba solo recibe de quien dispara, vuela o trepa. Lógica pura.
import type { Economia } from './economia';
import { muroEn, DIRS, ERA_ADARVE } from './muros';
import type { Muro } from './muros';
import { clave, deClave } from './caminos';

/** dónde está alguien: 0 en el suelo, 1 en lo alto de la muralla, 2 en una escalera */
export type Capa = 0 | 1 | 2;
type Nivel = (x: number, y: number) => number;
interface P { x: number; y: number }
/** altura de lo que se pisa en cada pieza, en puntos del modelo (vista.ts: 52 por nivel de terreno) */
export const CIMA = { muro: 40, puerta: 52, torreon: 78 }, ESC = 52;
export const cimaDe = (m: Muro) => (m.puerta ? CIMA.puerta : m.torreon ? CIMA.torreon : CIMA.muro) + ((m.alto ?? 1) - 1) * CIMA.muro;
const f = Math.floor, pisable = (m?: Muro) => !!m && !m.escalera;
/** casilla a la que sube una escalera */
const arribaDe = (m: Muro, x: number, y: number): [number, number] => { const [a, b] = DIRS[m.rot ?? 0]; return [x + a, y + b]; };

/** ¿puede pasar de (x0, y0) a (x1, y1)? null = eso no es cosa de la muralla (decide el terreno de siempre) */
export function paso(e: Economia, capa: Capa, x0: number, y0: number, x1: number, y1: number, nivel: Nivel): boolean | null {
  if (!e.muros?.length) return null;
  const a = f(x0), b = f(y0), c = f(x1), d = f(y1), m1 = muroEn(e, c, d);
  if (a === c && b === d) return capa ? true : null;
  const m0 = muroEn(e, a, b);
  if (!capa) {
    if (!m1 || m1.puerta) return null;
    if (!m1.escalera) return false;
    const [r, s] = DIRS[m1.rot ?? 0]; return a === c - r && b === d - s; // solo por el pie
  }
  if (Math.abs(a - c) + Math.abs(b - d) > 1) return false;
  if (capa === 2 && m0?.escalera) { const [r, s] = arribaDe(m0, a, b); if (c === r && d === s) return pisable(m1); return !m1 && a - (r - a) === c && b - (s - b) === d ? null : false; }
  if (m1?.escalera) { const [r, s] = arribaDe(m1, c, d); return r === a && s === b; }
  return !!m1 && Math.abs(nivel(a, b) - nivel(c, d)) <= 1;
}
/** en qué capa queda después de moverse */
export function capaEn(e: Economia, capa: Capa, x: number, y: number): Capa {
  const m = e.muros?.length ? muroEn(e, x, y) : undefined;
  return !m ? 0 : m.escalera ? 2 : capa ? 1 : 0;
}
const MARGEN = 0.17, MARGEN_T = 0.36;
/** el camino de ronda es estrecho: no se sale del muro por los lados */
export function centrar(e: Economia, capa: Capa, p: P) {
  if (!capa) return;
  const x = f(p.x), y = f(p.y), m = muroEn(e, x, y); if (!m) return;
  let u = p.x - x - 0.5, v = p.y - y - 0.5;
  if (m.escalera) { if ((m.rot ?? 0) % 2) v = Math.max(-0.22, Math.min(0.22, v)); else u = Math.max(-0.22, Math.min(0.22, u)); p.x = x + 0.5 + u; p.y = y + 0.5 + v; return; }
  const g = m.torreon ? MARGEN_T : MARGEN, sigue = (a: number, b: number) => { const n = muroEn(e, x + a, y + b); return !!n && (!n.escalera || (() => { const [r, s] = arribaDe(n, x + a, y + b); return r === x && s === y; })()); };
  if (Math.abs(u) > g && !sigue(Math.sign(u), 0)) u = Math.sign(u) * g;
  if (Math.abs(v) > g && !sigue(0, Math.sign(v))) v = Math.sign(v) * g;
  if (Math.abs(u) > g && Math.abs(v) > g) { if (Math.abs(u) < Math.abs(v)) u = Math.sign(u) * g; else v = Math.sign(v) * g; }
  p.x = x + 0.5 + u; p.y = y + 0.5 + v;
}
/** altura a la que se pisa en ese punto de la muralla (contando la del terreno), o null si ahí no hay */
export function altura(e: Economia, x: number, y: number, nivel: Nivel): number | null {
  const m = e.muros?.length ? muroEn(e, x, y) : undefined; if (!m) return null;
  const i = f(x), j = f(y), u = x - i - 0.5, v = y - j - 0.5;
  if (m.escalera) { const [a, b] = DIRS[m.rot ?? 0], n = muroEn(e, i + a, j + b), t = Math.max(0, Math.min(1, u * a + v * b + 0.5)), z0 = nivel(i, j) * ESC; return z0 + ((n ? nivel(i + a, j + b) * ESC + cimaDe(n) : z0 + CIMA.muro) - z0) * t; }
  const z = nivel(i, j) * ESC + cimaDe(m), eje = Math.abs(u) > Math.abs(v), w = eje ? u : v; if (Math.abs(w) < 0.3) return z;
  const s = Math.sign(w), n = eje ? muroEn(e, i + s, j) : muroEn(e, i, j + s); if (!n || n.escalera) return z;
  const zn = (eje ? nivel(i + s, j) : nivel(i, j + s)) * ESC + cimaDe(n); return Math.abs(zn - z) > ESC + 60 ? z : z + ((zn - z) / 2) * ((Math.abs(w) - 0.3) / 0.2);
}
/** escaleras que llevan a algún sitio, con su pie */
export function escaleras(e: Economia): { x: number; y: number; pie: P; arriba: [number, number] }[] {
  return (e.muros ?? []).filter((m) => m.escalera).flatMap((m) => {
    const [x, y] = deClave(m.k), q = { x, y }, [a, b] = DIRS[m.rot ?? 0];
    return pisable(muroEn(e, q.x + a, q.y + b)) ? [{ ...q, pie: { x: q.x - a + 0.5, y: q.y - b + 0.5 }, arriba: [q.x + a, q.y + b] as [number, number] }] : [];
  });
}
const VUELTAS = 1500;
/** Camino por lo alto desde una casilla de la muralla (o una escalera) hasta la que cumpla `meta`; con `puntua`, la mejor de todas las que se alcanzan. Devuelve las casillas, sin la de salida. */
export function rutaArriba(e: Economia, x: number, y: number, nivel: Nivel, puntua: (x: number, y: number, m: Muro) => number): [number, number][] {
  const de = new Map<number, number>(), cola: [number, number][] = [[f(x), f(y)]]; de.set(clave(f(x), f(y)), -1);
  let mejor = cola[0], mp = -Infinity;
  for (let i = 0; i < cola.length && i < VUELTAS; i++) {
    const [a, b] = cola[i], m = muroEn(e, a, b)!; if (!m) break;
    const p = puntua(a, b, m); if (p > mp) { mp = p; mejor = [a, b]; }
    for (const [r, s] of DIRS) { const k = clave(a + r, b + s); if (!de.has(k) && paso(e, m.escalera ? 2 : 1, a, b, a + r, b + s, nivel) === true) { de.set(k, i); cola.push([a + r, b + s]); } }
  }
  const out: [number, number][] = []; let q: [number, number] | undefined = mejor;
  while (q) { const i: number = de.get(clave(q[0], q[1]))!; if (i < 0) break; out.unshift(q); q = cola[i]; }
  return out;
}

export interface Andante extends P { capa?: Capa; id: number; ronda?: { p: [number, number][]; t: number; k: string } }
/** Hacia dónde da el siguiente paso una tropa para ir a lo alto (o bajar de ahí). `a: 'suelo'` = anda por el suelo como siempre hasta ese punto; 'recto' = directo; null = ya está o no puede. */
export function siguiente(e: Economia, u: Andante, meta: { x: number; y: number; arriba: boolean; /** el que dispara: se asoma al sitio libre más cercano a la meta */ tirador?: boolean }, ocupado: (x: number, y: number) => boolean, nivel: Nivel, dt: number): { x: number; y: number; a: 'suelo' | 'recto' } | null {
  const capa = u.capa ?? 0;
  if (!capa) {
    if (!meta.arriba) return null;
    let q = null as ReturnType<typeof escaleras>[number] | null, dq = Infinity;
    for (const s of escaleras(e)) { const d = Math.hypot(s.pie.x - u.x, s.pie.y - u.y) + Math.hypot(s.x - meta.x, s.y - meta.y); if (d < dq) { dq = d; q = s; } }
    if (!q) return null;
    const ex = q.x + 0.5 - q.pie.x, ey = q.y + 0.5 - q.pie.y, dx = u.x - q.pie.x, dy = u.y - q.pie.y, lado = Math.abs(dx * ey - dy * ex), av = dx * ex + dy * ey; // ya delante de la escalera y centrado: sube
    return lado < 0.25 && av > -0.3 && av < 1 ? { x: q.x + 0.5, y: q.y + 0.5, a: 'recto' } : { ...q.pie, a: 'suelo' };
  }
  const k = `${meta.arriba}|${Math.round(meta.x / 2)}|${Math.round(meta.y / 2)}`;
  if (!u.ronda || u.ronda.k !== k || (u.ronda.t -= dt) <= 0) {
    u.ronda = { k, t: 2 + (u.id % 5) / 5, p: rutaArriba(e, u.x, u.y, nivel, (x, y, m) => -Math.hypot(x + 0.5 - meta.x, y + 0.5 - meta.y) - (meta.arriba ? (m.escalera ? 40 : 0) + (ocupado(x, y) ? 6 : 0) : m.escalera ? 0 : 1000)) };
  }
  const r = u.ronda.p; while (r.length && f(u.x) === r[0][0] && f(u.y) === r[0][1]) r.shift();
  if (r.length) return { x: r[0][0] + 0.5, y: r[0][1] + 0.5, a: 'recto' };
  const m = muroEn(e, u.x, u.y);
  if (!meta.arriba && m?.escalera) { const [a, b] = DIRS[m.rot ?? 0]; return { x: f(u.x) - a + 0.5, y: f(u.y) - b + 0.5, a: 'recto' }; }
  return meta.arriba && Math.hypot(f(u.x) + 0.5 - u.x, f(u.y) + 0.5 - u.y) > 0.12 ? { x: f(u.x) + 0.5, y: f(u.y) + 0.5, a: 'recto' } : null;
}
export const hayAdarve = (e: Economia, era: number) => era >= ERA_ADARVE && !!e.muros?.some((m) => m.escalera);
