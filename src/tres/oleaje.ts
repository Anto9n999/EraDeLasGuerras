// VISTA 3D: el mar. Olas de verdad (de Gerstner: el agua sube y baja y se amontona en las crestas), las mismas cuentas en la tarjeta
// gráfica (dibujo) y aquí (para que los barcos suban, bajen y se inclinen). Cerca de tierra se calman y rompen en la orilla.
import * as M from './terreno';
const T = M.T, G = 96;
/** cada tren de olas: hacia dónde va, largo de ola (48 = una casilla), alto y lo picuda que es */
const TRENES: [ang: number, largo: number, alto: number, pico: number][] = [[0.55, 640, 25, 0.85], [1.05, 430, 15, 0.8], [0.02, 270, 8.5, 0.8], [1.6, 175, 4.4, 0.7], [-0.45, 112, 2.2, 0.6]];
export const OLAS = TRENES.map(([a, l, h, p]) => { const k = (2 * Math.PI) / l; return { x: Math.cos(a), y: Math.sin(a), k, w: Math.sqrt(G * k), h, p }; });
export const ALTO_MAR = OLAS.reduce((a, o) => a + o.h, 0);
const f = (n: number) => n.toFixed(6);
/** la suma de olas en un punto quieto q: x,y = cuánto se corre, z = cuánto sube; pendiente y lo apretada que está el agua (menos de 0,4 = rompe) */
export const GLSL_OLAS = `vec3 oleaje(vec2 q,float A,float t,out vec2 pen,out float junta){ vec3 r=vec3(0.); pen=vec2(0.); junta=1.; float f,s,c;
${OLAS.map((o) => ` f=dot(q,vec2(${f(o.x)},${f(o.y)}))*${f(o.k)}-t*${f(o.w)}; s=sin(f)*A; c=cos(f)*A; r+=vec3(-vec2(${f(o.x)},${f(o.y)})*s*${f(o.p * o.h)},c*${f(o.h)}); pen-=vec2(${f(o.x)},${f(o.y)})*s*${f(o.h * o.k)}; junta-=c*${f(o.p * o.h * o.k)};`).join('\n')} return r; }
`;
/** altura del agua sobre un punto fijo del mundo (en unidades del mundo, 48 por casilla) y su pendiente */
export function olaEn(x: number, y: number, A: number, t: number): { z: number; px: number; py: number } {
  if (A <= 0.001) return { z: 0, px: 0, py: 0 }; let a = x, b = y, z = 0, px = 0, py = 0;
  for (let v = 0; v < 4; v++) { let dx = 0, dy = 0; z = px = py = 0; for (const o of OLAS) { const q = (a * o.x + b * o.y) * o.k - t * o.w, s = Math.sin(q) * A, c = Math.cos(q) * A; dx -= o.x * s * o.p * o.h; dy -= o.y * s * o.p * o.h; z += c * o.h; px -= o.x * s * o.h * o.k; py -= o.y * s * o.h * o.k; } a = x - dx; b = y - dy; }
  return { z, px, py }; }

/** fuerza del mar de cada tipo de agua, de 1 a 7 (0 = agua dulce; 1 = hielo grueso; 2 = placas a la deriva) */
export const furia = (t: number): number => (t === T.MAR_BRAVO ? 7 : t === T.PROFUNDO ? 5 : t === T.COSTA || t === T.ARRECIFE ? 4 : t === T.MAR_HELADO ? 2 : t === T.HIELO_GRUESO ? 1 : 0);
/** a cuántas medias casillas de tierra empieza a levantarse el mar, y a cuántas está entero */
export const CALMA = 5, ENTERO = 21;
export const fuerza = (dist: number, fu: number): number => { const f = Math.max(0, Math.min(1, (dist - CALMA) / (ENTERO - CALMA))), g = Math.max(0, Math.min(1, fu - 1)); return ((f * f * (3 - 2 * f)) * fu * g * g * (3 - 2 * g)) / 7; };
/** distancia a tierra de cada casilla de mar (medias casillas, tope 31) en una rejilla de lado n; tierra = lo que no es mar */
export function distancias(mar: Uint8Array, n: number): Uint8Array {
  const d = new Uint8Array(n * n), D = new Float32Array(n * n); for (let k = 0; k < n * n; k++) D[k] = mar[k] ? 99 : 0; const m = (k: number, q: number, c: number) => { if (D[q] + c < D[k]) D[k] = D[q] + c; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; if (!D[k]) continue; if (i) m(k, k - 1, 1); if (j) { m(k, k - n, 1); if (i) m(k, k - n - 1, 1.4); if (i < n - 1) m(k, k - n + 1, 1.4); } }
  for (let j = n - 1; j >= 0; j--) for (let i = n - 1; i >= 0; i--) { const k = j * n + i; if (!D[k]) continue; if (i < n - 1) m(k, k + 1, 1); if (j < n - 1) { m(k, k + n, 1); if (i < n - 1) m(k, k + n + 1, 1.4); if (i) m(k, k + n - 1, 1.4); } }
  for (let k = 0; k < n * n; k++) d[k] = Math.min(31, Math.round(D[k] * 2)); return d; }
/** los siete tonos de cada mar: de lo hondo a la espuma */
export const RAMPAS: Record<'mar' | 'bravo' | 'helado', string[]> = {
  mar: ['#0d2f66', '#13427f', '#1b5a9c', '#2577b4', '#35a0c4', '#8ddcdc', '#f2fbff'],
  bravo: ['#0a2044', '#10305a', '#184873', '#22648a', '#3a8f9e', '#93cfcb', '#eef8f8'],
  helado: ['#143a5c', '#1c5074', '#2a6a8e', '#4088a8', '#68aec4', '#b0dce8', '#ffffff'],
};
