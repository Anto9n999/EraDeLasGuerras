// VISTA 3D: el terreno tal como se VE. Es el del mundo salvo bajo tierra: ahí la roca maciza, que para el juego es una casilla cualquiera sin
// paso, se levanta alrededor de las salas y sube en terrazas hacia dentro (nunca más deprisa que la mirada de la cámara, para no tapar nada).
import * as M0 from '../mundo/mundo';
import { SUBT_H, SUBT_W, subterraneo } from '../mundo/subterraneo';
import * as HUECO from '../mundo/hueco';
export * from '../mundo/mundo';
const T = M0.T, L = 32, G = 9, A = L + 2 * G, HONDO = 4;
let B: Uint8Array | null = null; const trozos = new Map<number, Int8Array>();
/** ¿es una casilla del mundo de abajo? */
export const abajo = (y: number) => y >= M0.Y_SUP;
/** lo que se ve como un líquido: el agua y, en las cuevas, la lava */
export const esAgua = (t: number) => t === T.LAVA_SUBT || M0.esAgua(t);
/** ¿es roca maciza (el «techo» de las cuevas)? */
export const esPared = (x: number, y: number) => y >= M0.Y_SUP && M0.tipoSubt(x, y) === T.PARED_SUBT;
/** bioma (0 a 19) de una casilla de abajo, sea suelo o roca */
export function biomaSubt(x: number, y: number): number { B ??= subterraneo(M0.SEMILLA).bioma; const i = Math.floor(x), j = Math.floor(y - M0.Y_SUP); if (i >= SUBT_W) return HUECO.actual()?.bioma ?? 0; return i < 0 || j < 0 || i >= SUBT_W || j >= SUBT_H ? 0 : Math.min(19, B[j * SUBT_W + i]); }
/** altura del suelo; los picos sueltos entre casillas mucho más bajas (alturas a cuadros) se allanan */
function llano(x: number, y: number): number { const n = M0.nivelEn(x, y); if (n < 2 || M0.tipoEn(x, y) === T.ESCALERA) return n; let c = 0, m = n; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (M0.tipoSubt(x + a, y + b) === T.PARED_SUBT) continue; const k = M0.nivelEn(x + a, y + b); if (k < n - 1) { c++; m = Math.min(m, k); } } return c > 1 ? m : n; }
/** al montar otra mazmorra en el hueco (src/mundo/hueco.ts) */
export const olvidar = () => trozos.clear();
const onda = (x: number, y: number) => { if (HUECO.deObra(x)) return 0.35; /* paredes rectas */ const a = Math.floor(x / 7), b = Math.floor(y / 7), s = (f: number) => f * f * (3 - 2 * f), u = s(x / 7 - a), v = s(y / 7 - b), h = (i: number, j: number) => M0.azar(a + i, b + j, 77); return (h(0, 0) * (1 - u) + h(1, 0) * u) * (1 - v) + (h(0, 1) * (1 - u) + h(1, 1) * u) * v; };
/** a cuántas casillas de roca está el suelo más cercano y a qué altura se ve cada casilla; se guarda por trozos de 32 x 32 (alto + 16 * hondo) */
function trozo(cx: number, cy: number): Int8Array {
  const k = cy * 4096 + cx, ya = trozos.get(k); if (ya) return ya; if (trozos.size > 700) trozos.clear();
  const d = new Uint8Array(A * A).fill(99), n = new Int8Array(A * A), x0 = cx * L - G, y0 = M0.Y_SUP + cy * L - G;
  for (let j = 0; j < A; j++) for (let i = 0; i < A; i++) { const x = x0 + i, y = y0 + j, o = j * A + i; if (y < M0.Y_SUP || x < 0 || M0.tipoSubt(x, y) === T.PARED_SUBT) continue; d[o] = 0; n[o] = llano(x, y); }
  // dos pasadas: distancia y altura del suelo más cercano (a igual distancia, el más alto)
  const mira = (o: number, q: number) => { const v = d[q] + 1; if (v < d[o] || (v === d[o] && n[q] > n[o])) { d[o] = v; n[o] = n[q]; } };
  for (let j = 1; j < A - 1; j++) for (let i = 1; i < A - 1; i++) { const o = j * A + i; if (d[o]) { mira(o, o - 1); mira(o, o - A); mira(o, o - A - 1); mira(o, o - A + 1); } }
  for (let j = A - 2; j > 0; j--) for (let i = A - 2; i > 0; i--) { const o = j * A + i; if (d[o]) { mira(o, o + 1); mira(o, o + A); mira(o, o + A + 1); mira(o, o + A - 1); } }
  const r = new Int8Array(L * L); for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { const o = (j + G) * A + i + G, h = Math.min(d[o], G); r[j * L + i] = d[o] === 0 ? n[o] : HUECO.casaEn(x0 + i) ? (d[o] === 1 ? n[o] + 1 : h < G ? n[o] : 0) + 16 * Math.min(7, h) : Math.min(7, n[o] + 1 + Math.min(HONDO - 1, Math.floor((h + onda(x0 + i, y0 + j) * 2 - 0.7) / 2.2))) + 16 * Math.min(7, h); }
  trozos.set(k, r); return r; }
const de = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y - M0.Y_SUP); return i < 0 || i >= SUBT_W + HUECO.ANCHO || j >= SUBT_H ? 4 + 16 * 7 : trozo(Math.floor(i / L), Math.floor(j / L))[(j & (L - 1)) * L + (i & (L - 1))]; };
export const nivelEn = (x: number, y: number): number => (y < M0.Y_SUP ? M0.nivelEn(x, y) : de(x, y) & 15);
/** cuántas casillas de roca hay hasta el suelo más cercano (0 = es suelo; tope 7) */
export const hondoEn = (x: number, y: number): number => (y < M0.Y_SUP ? 0 : de(x, y) >> 4);
/** el suelo de una casilla; en la roca de abajo, el del bioma al que rodea */
export const sueloEn = (x: number, y: number): number => (esPared(x, y) ? M0.SUELO_SUBT + biomaSubt(x, y) : M0.sueloEn(x, y));
