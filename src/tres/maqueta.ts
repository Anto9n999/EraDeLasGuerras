// MAQUETA: las formas de la vista 3D de lejos. Todo son triángulos planos de un color liso, sin dibujo encima: árboles de pocas caras y
// edificios que son los mismos modelos de cerca quedándose solo con sus caras grandes. Cuanto más lejos, menos caras.
type V3 = [number, number, number];
/** partes de un árbol: 0 tronco, 1 copa, 2 lo alto de la copa (donde cuaja la nieve), 3 clara (pies de seta, puntas de cristal) */
class Forma {
  v: number[] = [];
  tri(a: V3, b: V3, c: V3, parte: number) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; for (const p of [a, b, c]) this.v.push(...p, n[0] / l, n[1] / l, n[2] / l, parte); }
  /** cuerpo de revolución de pocas caras: anillos [altura, radio, parte del tramo que sube desde él]; un radio 0 cierra en punta */
  torno(lados: number, anillos: [number, number, number][], cx = 0, cy = 0, inc = 0) {
    const pt = (i: number, k: number): V3 => { const a = ((i + (k % 2 ? 0.5 : 0)) / lados) * Math.PI * 2, [z, r] = anillos[k]; return [cx + Math.cos(a) * r + inc * z, cy + Math.sin(a) * r, z]; };
    for (let k = 0; k + 1 < anillos.length; k++) for (let i = 0; i < lados; i++) { const p = anillos[k][2], im = k % 2 ? 1 : 0; if (anillos[k][1] > 0) this.tri(pt(i, k), pt(i + 1, k), pt(i + im, k + 1), p); if (anillos[k + 1][1] > 0) this.tri(pt(i + 1, k), pt(i + im + 1, k + 1), pt(i + im, k + 1), p); }
    return this; }
}
export const FORMAS = ['redondo', 'pino', 'acacia', 'palmera', 'seta', 'cristal', 'seco', 'basalto'] as const;
export type NomForma = (typeof FORMAS)[number];
/** cada árbol, de radio 1: x, y, z, normal y parte de cada vértice */
export const ARBOLES: Record<NomForma, Float32Array> = (() => {
  const f = (h: (q: Forma) => void) => { const q = new Forma(); h(q); return new Float32Array(q.v); };
  return {
    redondo: f((q) => q.torno(4, [[0, 0.17, 0], [0.75, 0.15, 0]]).torno(7, [[0.5, 0.5, 1], [0.95, 1, 1], [1.55, 0.84, 2], [2, 0, 2]])),
    pino: f((q) => q.torno(4, [[0, 0.16, 0], [0.5, 0.16, 0]]).torno(6, [[0.4, 1, 1], [2.1, 0, 1]]).torno(6, [[1.35, 0.72, 2], [3.05, 0, 2]])),
    acacia: f((q) => q.torno(4, [[0, 0.15, 0], [1.2, 0.12, 0]]).torno(7, [[1.1, 0.35, 1], [1.4, 1.2, 2], [1.8, 0, 2]])),
    palmera: f((q) => { q.torno(4, [[0, 0.15, 0], [1.8, 0.1, 0]]); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, p = (r: number, z: number, d: number): V3 => [Math.cos(a + d) * r, Math.sin(a + d) * r, z]; q.tri([0, 0, 1.95], p(0.75, 2, -0.36), p(0.75, 2, 0.36), 2); q.tri(p(0.75, 2, -0.36), p(1.35, 1.35, 0), p(0.75, 2, 0.36), 1); } }),
    seta: f((q) => q.torno(5, [[0, 0.32, 3], [1.2, 0.24, 3]]).torno(8, [[1.05, 1, 1], [1.45, 0.8, 2], [1.8, 0, 2]])),
    cristal: f((q) => q.torno(5, [[0, 0.36, 1], [1.9, 0.44, 3], [2.7, 0, 3]]).torno(4, [[0, 0.24, 1], [1, 0.3, 3], [1.5, 0, 3]], 0.45, 0.1, 0.35).torno(4, [[0, 0.22, 1], [0.8, 0.27, 3], [1.25, 0, 3]], -0.4, -0.2, -0.4)),
    seco: f((q) => q.torno(4, [[0, 0.2, 0], [1.2, 0.12, 0], [2.2, 0, 0]]).torno(3, [[0.8, 0.1, 0], [1.8, 0, 0]], -0.4, 0, 0.5).torno(3, [[0.7, 0.1, 0], [1.5, 0, 0]], 0.4, 0.1, -0.55)),
    basalto: f((q) => q.torno(6, [[0, 0.42, 1], [2, 0.42, 2], [2.02, 0, 2]]).torno(6, [[0, 0.36, 1], [1.3, 0.36, 2], [1.32, 0, 2]], 0.6, 0.25).torno(6, [[0, 0.32, 1], [0.85, 0.32, 2], [0.87, 0, 2]], -0.5, 0.35)),
  };
})();

interface CaraM { o: number[]; u: number[]; v: number[]; n: number[] }
interface Cuerpo<C extends CaraM, B extends { c: number[]; r: number }> { caras: C[]; bolas: B[]; color: (c: C | B, a: number, b: number) => number[] | null }
/** triángulos de un modelo simplificado: 3 vértices de [x, y, z] y, por triángulo, normal y color */
export interface Simple { p: Float32Array; n: Float32Array; c: Uint8Array; /** triángulos */ t: number }
const OCTA: V3[] = [[1, 0, 0], [0, 1, 0], [-1, 0, 0], [0, -1, 0]];
/** se queda con las caras de un modelo que se van a notar: «e» es lo que mide un píxel del dibujo en unidades del modelo */
export function simplifica<C extends CaraM, B extends { c: number[]; r: number }>(q: Cuerpo<C, B>, e: number): Simple {
  const p: number[] = [], n: number[] = [], c: number[] = [];
  const liso = (f: C, lu: number, lv: number): number[] | null => { const s = [0, 0, 0]; let m = 0; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const k = q.color(f, ((i + 0.5) / 6) * lu, ((j + 0.5) / 6) * lv); if (k) { s[0] += k[0]; s[1] += k[1]; s[2] += k[2]; m++; } } return m < 14 ? null : s.map((x) => x / m); };
  const medidas = q.caras.map((f) => { const lu = Math.hypot(...f.u), lv = Math.hypot(...f.v); return { f, lu, lv, a: lu * lv }; }).filter((m) => m.f.n[2] > -0.5).sort((a, b) => b.a - a.a);
  medidas.forEach(({ f, lu, lv, a }, i) => {
    if (i >= 5 && (Math.min(lu, lv) < e * 1.5 || a < e * e * 14)) return;
    const k = liso(f, lu, lv); if (!k) return; const P = (s: number, t: number) => [0, 1, 2].map((j) => f.o[j] + f.u[j] * s + f.v[j] * t), A = P(0, 0), B = P(1, 0), D = P(1, 1), E = P(0, 1);
    p.push(...A, ...B, ...D, ...A, ...D, ...E); for (let j = 0; j < 2; j++) { n.push(...f.n); c.push(...k); }
  });
  for (const b of q.bolas) { if (b.r < e * 2.2) continue; const k = q.color(b, 0, 0); if (!k) continue; for (let i = 0; i < 4; i++) for (const s of [1, -1]) { const A = OCTA[i], B = OCTA[(i + 1) % 4], w = [A, B, [0, 0, s] as V3], l = Math.sqrt(3); for (const x of w) p.push(b.c[0] + x[0] * b.r, b.c[1] + x[1] * b.r, b.c[2] + x[2] * b.r); n.push((A[0] + B[0]) / l, (A[1] + B[1]) / l, s / l); c.push(...k); } }
  return { p: new Float32Array(p), n: new Float32Array(n), c: new Uint8Array(c.map((x) => Math.max(0, Math.min(255, Math.round(x))))), t: n.length / 3 };
}

// ---------------- Qué árboles se ven ----------------
const az = (x: number, y: number, s: number) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export { az };
/** escalón de árboles: celdas de 2^m casillas, de modo que cada árbol ocupe un tamaño parecido en pantalla (q = píxeles del dibujo por casilla).
 *  f va de 0 a 1 al alejarse: uno de cada cuatro árboles crece hasta ocupar el sitio de los otros tres, que encogen. Así nunca hay saltos. */
export function escalon(q: number, tam: number): { m: number; f: number } { const l = Math.log2(tam / q), m = Math.max(1, Math.ceil(l)); return { m, f: Math.max(0, Math.min(1, l - m + 1)) }; }
/** el árbol de una celda del escalón m: es uno de los del escalón anterior. x, y en casillas; id = su azar propio */
export function arbolDe(m: number, cx: number, cy: number): { x: number; y: number; ix: number; iy: number } { while (m > 1) { const a = Math.floor(az(cx, cy, 40 + m) * 4); cx = cx * 2 + (a & 1); cy = cy * 2 + (a >> 1); m--; } return { x: (cx + 0.5 + (az(cx, cy, 1) - 0.5) * 0.6) * 2, y: (cy + 0.5 + (az(cx, cy, 2) - 0.5) * 0.6) * 2, ix: cx, iy: cy }; }
/** ¿este árbol es el que sigue cuando se pasa al escalón siguiente? */
export function sigue(m: number, cx: number, cy: number): boolean { const px = Math.floor(cx / 2), py = Math.floor(cy / 2), a = Math.floor(az(px, py, 41 + m) * 4); return px * 2 + (a & 1) === cx && py * 2 + (a >> 1) === cy; }

// ---------------- Fichas: los sitios del mapa vistos de lejos ----------------
/** figuras gordas y claras, como las de un tablero, que se reconocen con 15 píxeles. A = color principal, B = segundo, C = el que llama la atención */
type Tono = 'A' | 'B' | 'C' | string;
class Ficha {
  p: number[] = []; n: number[] = []; c: { k: Tono; f: number }[] = [];
  private mete(f: Forma, k: Tono, l = 1) { for (let i = 0; i < f.v.length; i += 21) { for (let j = 0; j < 3; j++) this.p.push(f.v[i + j * 7] * 48, f.v[i + j * 7 + 1] * 48, f.v[i + j * 7 + 2] * 48); this.n.push(f.v[i + 3], f.v[i + 4], f.v[i + 5]); this.c.push({ k, f: l }); } return this; }
  torno(k: Tono, lados: number, anillos: [number, number][], x = 0, y = 0, inc = 0) { return this.mete(new Forma().torno(lados, anillos.map(([z, r]) => [z, r, 1]), x, y, inc), k); }
  caja(k: Tono, x: number, y: number, z: number, w: number, d: number, h: number) { const q = new Forma(), P = (a: number, b: number, c: number): V3 => [x + (a - 0.5) * w, y + (b - 0.5) * d, z + c * h]; const cara = (a: V3, b: V3, c: V3, e: V3) => { q.tri(a, b, c, 1); q.tri(a, c, e, 1); }; cara(P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)); cara(P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)); cara(P(0, 1, 0), P(0, 1, 1), P(1, 1, 1), P(1, 1, 0)); cara(P(0, 0, 0), P(0, 0, 1), P(0, 1, 1), P(0, 1, 0)); cara(P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)); return this.mete(q, k); }
  bandera(k: Tono, x: number, y: number, z: number, h: number) { this.caja('#4a3626', x, y, z, 0.1, 0.1, h); return this.caja(k, x + 0.3, y - 0.3, z + h - 0.42, 0.5, 0.5, 0.42); }
}
const F = (h: (q: Ficha) => Ficha) => { let q: Ficha | null = null; return () => (q ??= h(new Ficha())); };
const cristales = (q: Ficha) => q.torno('A', 6, [[0, 0.95], [0.35, 0.6], [0.42, 0]]).torno('C', 5, [[0.2, 0.3], [1.35, 0.36], [1.9, 0]], 0, 0).torno('C', 4, [[0.2, 0.22], [0.85, 0.27], [1.25, 0]], 0.42, 0.15, 0.3).torno('C', 4, [[0.2, 0.22], [0.75, 0.25], [1.1, 0]], -0.3, 0.35, -0.3);
const torre = (q: Ficha) => q.torno('A', 6, [[0, 0.7], [0.3, 0.52], [2.3, 0.44], [2.35, 0.66], [2.75, 0.66], [2.76, 0]]).torno('C', 6, [[2.76, 0.6], [3.6, 0]]);
export const FICHAS: Record<string, () => Ficha> = {
  campamento1: F((q) => q.torno('C', 4, [[0, 1.05], [1.45, 0]]).torno('#33160e', 3, [[0, 0.4], [0.75, 0]], 0.52, 0.52)),
  campamento2: F((q) => q.torno('C', 4, [[0, 1], [1.4, 0]], -0.7, 0.3).torno('C', 4, [[0, 0.8], [1.1, 0]], 0.75, -0.5).torno('#33160e', 3, [[0, 0.38], [0.72, 0]], -0.2, 0.8).bandera('#f0e0b0', -0.1, -0.8, 0, 2.3)),
  campamento3: F((q) => q.torno('C', 4, [[0, 1.1], [1.7, 0]], -0.8, 0.3).torno('C', 4, [[0, 0.9], [1.3, 0]], 0.9, -0.6).torno('C', 4, [[0, 0.7], [1, 0]], 0.6, 1).bandera('#2a1c14', -0.1, -1, 0, 2.9).torno('#33160e', 3, [[0, 0.42], [0.85, 0]], -0.24, 0.86)),
  nido: F((q) => q.torno('#8a6238', 8, [[0, 1.15], [0.5, 1.2], [0.62, 0.95], [0.25, 0.7], [0.26, 0]]).torno('A', 6, [[0.2, 0.24], [0.6, 0.36], [1.05, 0.2], [1.15, 0]], 0.1, 0.36).torno('A', 6, [[0.2, 0.22], [0.55, 0.33], [0.95, 0.18], [1.05, 0]], -0.38, -0.05).torno('A', 6, [[0.2, 0.22], [0.55, 0.33], [0.95, 0.18], [1.05, 0]], 0.3, -0.32)),
  gema: F(cristales), veta: F((q) => q.torno('A', 6, [[0, 1], [0.6, 0.75], [1, 0.35], [1.05, 0]]).torno('C', 5, [[0.3, 0.42], [0.95, 0.3], [1.1, 0]], 0.5, 0.5).torno('C', 4, [[0.7, 0.3], [1.35, 0.2], [1.45, 0]], -0.15, 0.1)),
  cueva: F((q) => q.torno('A', 7, [[0, 1.35], [0.8, 1.05], [1.4, 0.5], [1.5, 0]]).torno('#120e14', 6, [[0, 0.62], [0.75, 0.55], [1.05, 0]], 0.72, 0.72)),
  mazmorra: F((q) => q.caja('A', -0.6, 0.6, 0, 0.5, 0.5, 1.9).caja('A', 0.6, -0.6, 0, 0.5, 0.5, 1.9).caja('B', 0, 0, 1.6, 1.3, 1.3, 0.45).caja('#120e14', 0, 0, 0, 0.85, 0.85, 1.6).caja('C', 0, 0, 2.05, 0.4, 0.4, 0.4)),
  portal: F((q) => q.torno('A', 6, [[0, 1], [0.3, 0.85], [0.31, 0]]).torno('C', 4, [[0.3, 0.35], [1.4, 0.6], [2.6, 0]])),
  ruina: F((q) => q.caja('A', 0, 0, 0, 2, 2, 0.25).caja('A', -0.65, 0.65, 0.25, 0.4, 0.4, 1.7).caja('A', 0.65, 0.65, 0.25, 0.4, 0.4, 0.9).caja('A', 0.65, -0.65, 0.25, 0.4, 0.4, 1.4).caja('B', -0.65, -0.65, 0.25, 0.4, 0.4, 0.6)),
  guarida: F((q) => q.torno('A', 7, [[0, 1.4], [1, 1], [1.7, 0.4], [1.8, 0]]).torno('#160e0c', 6, [[0, 0.65], [0.8, 0.55], [1.1, 0]], 0.75, 0.75).torno('C', 4, [[1.5, 0.3], [2.4, 0]])),
  santuario: F((q) => q.torno('A', 6, [[0, 1.1], [0.35, 0.95], [0.36, 0]]).torno('C', 4, [[0.7, 0], [1.4, 0.5], [2.4, 0]])),
  tesoro: F((q) => q.caja('A', 0, 0, 0, 1.2, 0.85, 0.6).caja('C', 0, 0, 0.6, 1.25, 0.9, 0.3)),
  torre: F(torre), estatua: F((q) => q.caja('B', 0, 0, 0, 1.2, 1.2, 0.5).torno('A', 5, [[0.5, 0.42], [1.7, 0.5], [2.1, 0.2], [2.2, 0.32], [2.6, 0.28], [2.75, 0]])),
  arbol: F((q) => q.torno('B', 5, [[0, 0.45], [1.4, 0.3]]).torno('A', 7, [[1, 0.7], [1.7, 1.5], [2.7, 1.2], [3.3, 0]])),
  arco: F((q) => q.caja('A', -0.75, 0.75, 0, 0.55, 0.55, 2).caja('A', 0.75, -0.75, 0, 0.55, 0.55, 2).torno('A', 4, [[1.7, 0], [1.95, 1.5], [2.35, 1.4], [2.36, 0]])),
  obelisco: F((q) => q.caja('B', 0, 0, 0, 1.2, 1.2, 0.3).torno('A', 4, [[0.3, 0.5], [2.6, 0.32], [3.1, 0]]).torno('C', 4, [[1.2, 0.5], [1.5, 0.49], [1.51, 0]])),
  hoguera: F((q) => q.torno('#6a645c', 7, [[0, 0.8], [0.25, 0.7], [0.26, 0]]).torno('#ff9a2a', 5, [[0.2, 0.42], [0.6, 0.45], [1.5, 0]])),
  fortaleza: F((q) => { q.caja('A', 0, 0, 0, 5, 5, 1.6).caja('B', 0, 0, 1.6, 2.6, 2.6, 1.8); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q.torno('A', 6, [[0, 0.95], [2.8, 0.85], [2.81, 0]], a * 2.4, b * 2.4).torno('C', 6, [[2.8, 1], [4, 0]], a * 2.4, b * 2.4); return q.bandera('C', 0, 0, 3.4, 2); }),
};
/** qué ficha le toca a cada modelo de cerca */
export function fichaDe(m: string): string | null {
  const n = m.replace(/^s_|^z_/, ''); if (n in FICHAS) return n;
  if (/^campamento/.test(n)) return 'campamento1'; if (/^veta/.test(n)) return 'veta'; if (/^gema|^cristal/.test(n)) return 'gema'; if (n === 'grieta') return 'portal'; if (/^cubil|^banda/.test(n)) return 'guarida'; if (n === 'atalaya' || n === 'faro') return 'torre';
  if (n === 'estatuarey' || n === 'trono') return 'estatua'; if (n === 'arbolgigante') return 'arbol'; if (n === 'arcoviejo') return 'arco'; if (n === 'descanso' || n === 'fogata') return 'hoguera'; if (n === 'tienda') return 'campamento1'; if (n === 'mision') return 'obelisco'; return null; }
export function ficha(n: string, t: readonly [string, string, string, boolean?]): Simple { const q = FICHAS[n](), c = new Uint8Array(q.c.length * 3); q.c.forEach(({ k, f }, i) => { const h = k === 'A' ? t[0] : k === 'B' ? t[1] : k === 'C' ? t[2] : k; for (let j = 0; j < 3; j++) c[i * 3 + j] = Math.min(255, parseInt(h.slice(1 + j * 2, 3 + j * 2), 16) * f); }); return { p: new Float32Array(q.p), n: new Float32Array(q.n), c, t: q.c.length }; }
