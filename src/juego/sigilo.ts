/** v0.99.376: SIGILO. El Rey entra solo y disfrazado en una plaza enemiga; los guardias patrullan con un cono de visión. Las casas
 *  tapan la vista. Correr llama la atención. Si la sospecha se llena, se da la alarma. Lógica pura. */
export interface P { x: number; y: number }
export interface Guardia extends P { ang: number; ruta: P[]; i: number; espera: number }
export interface Infiltracion { clave: string; cx: number; cy: number; R: number; guardias: Guardia[]; tapas: (P & { r: number })[]; marcas: P[]; sospecha: number; fisgando: number; cual: number; visto: number }
export const VISTA = 7.5, MEDIO_CONO = 0.62, VEL = 1.7, FISGAR_S = 2.6, DIST_MARCA = 1.8, QUEMADO_S = 75, MARGEN_SALIDA = 7;

/** Reparte `n` guardias con rutas de 4 puntos entre los sitios pisables y elige dónde están las marcas (separadas entre sí). */
export function crear(clave: string, cx: number, cy: number, R: number, n: number, nMarcas: number, pisables: P[], tapas: (P & { r: number })[], r: () => number): Infiltracion | null {
  const libres = pisables.filter((p) => Math.hypot(p.x - cx, p.y - cy) < R - 1);
  if (libres.length < 12) return null;
  const al = () => libres[Math.floor(r() * libres.length)];
  const marcas: P[] = [];
  for (let sep = R * 0.8; marcas.length < nMarcas && sep > 1; sep *= 0.8) for (let k = 0; k < 60 && marcas.length < nMarcas; k++) { const p = al(); if (Math.hypot(p.x - cx, p.y - cy) < R * 0.8 && marcas.every((m) => Math.hypot(m.x - p.x, m.y - p.y) > sep)) marcas.push(p); }
  while (marcas.length < nMarcas) marcas.push(al());
  const guardias: Guardia[] = [];
  for (let k = 0; k < n; k++) {
    const m = marcas[k % nMarcas], cerca = libres.filter((p) => Math.hypot(p.x - m.x, p.y - m.y) < 10), base = k < nMarcas && cerca.length > 3 ? cerca : libres; // uno ronda cada marca
    const ruta = Array.from({ length: 4 }, () => base[Math.floor(r() * base.length)]);
    guardias.push({ x: ruta[0].x, y: ruta[0].y, ang: r() * Math.PI * 2, ruta, i: 1, espera: r() * 2 });
  }
  return { clave, cx, cy, R, guardias, tapas, marcas, sospecha: 0, fisgando: 0, cual: -1, visto: 0 };
}
const difAng = (a: number, b: number) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return Math.abs(d); };
/** ¿Tapa alguna casa la línea entre a y b? */
export function tapado(tapas: (P & { r: number })[], a: P, b: P): boolean {
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1;
  return tapas.some((c) => { const t = Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.y - a.y) * dy) / l2)); return t > 0.05 && t < 0.95 && Math.hypot(a.x + dx * t - c.x, a.y + dy * t - c.y) < c.r; });
}
/** Cuánto ve un guardia al Rey (0 = nada, 1 = lo tiene delante). */
export function ve(g: Guardia, rey: P, tapas: (P & { r: number })[]): number {
  const d = Math.hypot(rey.x - g.x, rey.y - g.y);
  if (d > VISTA || (d > 1.2 && difAng(Math.atan2(rey.y - g.y, rey.x - g.x), g.ang) > MEDIO_CONO) || tapado(tapas, g, rey)) return 0;
  return 0.35 + 0.65 * (1 - d / VISTA);
}
/** El punto pisable más cercano al Rey, ya fuera de la muralla (si ninguno lo es, en línea recta hacia fuera). */
export function salida(s: Infiltracion, rey: P, pisable: (x: number, y: number) => boolean): P {
  const R = s.R + MARGEN_SALIDA + 1.5, a0 = Math.atan2(rey.y - s.cy, rey.x - s.cx), en = (a: number): P => ({ x: s.cx + Math.cos(a) * R, y: s.cy + Math.sin(a) * R });
  for (let k = 0; k <= 24; k++) for (const g of k ? [1, -1] : [1]) { const q = en(a0 + (g * k * Math.PI) / 24); if (pisable(q.x, q.y)) return q; }
  return en(a0);
}
export interface Suceso { marca?: number; alarma?: boolean; fuera?: boolean }
/** Avanza dt: mueve guardias, sube o baja la sospecha y fisga en la marca donde esté parado el Rey. */
export function tick(s: Infiltracion, rey: P, dt: number, c: { corriendo: boolean; atacando: boolean; vistas: number[]; mult: number }, r: () => number): Suceso {
  let v = 0;
  for (const g of s.guardias) {
    const vv = ve(g, rey, s.tapas); v = Math.max(v, vv);
    if (vv > 0) { g.ang = Math.atan2(rey.y - g.y, rey.x - g.x); continue; } // se para y se queda mirando
    const o = g.ruta[g.i], d = Math.hypot(o.x - g.x, o.y - g.y);
    if (g.espera > 0) { g.espera -= dt; g.ang += Math.sin(g.espera * 1.7) * dt * 0.9; continue; }
    if (d < 0.25) { g.i = (g.i + 1) % g.ruta.length; g.espera = 0.8 + r() * 2.2; continue; }
    const p = Math.min(d, VEL * dt), a = Math.atan2(o.y - g.y, o.x - g.x), giro = difAng(a, g.ang);
    if (giro > 0.05) { const s2 = Math.sin(a - g.ang) >= 0 ? 1 : -1; g.ang += s2 * Math.min(giro, dt * 3.5); }
    if (giro < 0.9) { g.x += Math.cos(a) * p; g.y += Math.sin(a) * p; }
    if (c.corriendo && Math.hypot(rey.x - g.x, rey.y - g.y) < 4.5) { g.ang += (Math.sin(Math.atan2(rey.y - g.y, rey.x - g.x) - g.ang) >= 0 ? 1 : -1) * dt * 2.5; v = Math.max(v, 0.2); } // oye los pasos
  }
  s.visto = v;
  s.sospecha = Math.max(0, Math.min(1, s.sospecha + (v > 0 ? v * 0.75 * (c.corriendo ? 1.6 : 1) * c.mult : -0.14) * dt));
  if (c.atacando) s.sospecha = 1;
  if (s.sospecha >= 1) return { alarma: true };
  const k = s.marcas.findIndex((m, i) => !c.vistas.includes(i) && Math.hypot(m.x - rey.x, m.y - rey.y) < DIST_MARCA);
  if (k !== s.cual) { s.cual = k; s.fisgando = 0; }
  if (k >= 0) { s.fisgando += dt; if (s.fisgando >= FISGAR_S) { s.fisgando = 0; s.cual = -1; return { marca: k }; } }
  if (c.vistas.length >= s.marcas.length && Math.hypot(rey.x - s.cx, rey.y - s.cy) > s.R + MARGEN_SALIDA) return { fuera: true };
  return {};
}
