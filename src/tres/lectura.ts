// VISTA DE LEJOS: leer el mundo a grandes trazos. Son cuentas puras (nada de pantalla) para que las hagan los otros hilos (render/mundoWorker.ts):
// en el hilo del juego se comían más de un tercio de cada fotograma al mover la cámara de lejos.
import * as M from './terreno';
import { FRONDOSOS, arboleda } from './relieve';
const T = M.T;
/** casillas de lado (de la cuadrícula) que se leen de una vez */
export const BLOQUE = 32;
export const VERDES = new Set<number>([T.PRADERA, T.BOSQUE, T.SELVA, T.COLINA, T.SABANA, T.CIENAGA, T.TAIGA, T.ESTEPA, T.MANGLAR, T.SECUOYAS, T.PRADO_MARINO, T.ISLA_ACANTILADO]);
/** arboledas de adorno (las mismas manchas que de cerca) */
const espesura = (t: number, x: number, y: number) => { if (!FRONDOSOS.has(t)) return 0; const a = arboleda(x, y), es = t === T.PRADERA || t === T.COLINA || t === T.PRADO_MARINO ? 0.6 : 0.47; return a > es ? Math.min(0.85, (a - 0.42) * 2.6) : 0; };
/** qué hay en una casilla de la superficie: bioma, nivel (128 = agua) y cuántos árboles. p = casillas por celda */
export function lee(d: Uint8Array, o: number, x: number, y: number, p: number) {
  if (x < M.X_MIN || y < M.Y_MIN || x >= M.ANCHO || y >= M.Y_SUP) { d[o] = 0; d[o + 1] = 128; d[o + 2] = 0; d[o + 3] = 1; return; }
  let t: number, n: number; if (p === 1) { t = M.tipoEn(x, y); n = M.nivelEn(x, y); } else { const m = M.muestra(x, y); t = m.tipo; n = m.nivel; }
  const agua = M.esAgua(t); if (!agua && p === 1) { t = M.sueloEn(x, y); if (M.esAgua(t)) t = T.ARENA; }
  d[o] = t; d[o + 1] = Math.max(0, Math.min(11, n)) | (agua ? 128 : 0); d[o + 2] = agua ? 0 : Math.min(225, Math.round(Math.max((M.FRAC_ARBOL[t] ?? (VERDES.has(t) ? 0.008 : 0)) * (p > 1 ? 8 : 4.2), espesura(t, x, y)) * 255)); d[o + 3] = 1;
}
const cuenta = new Uint8Array(256), copiaT = new Uint8Array(BLOQUE * BLOQUE);
/** de lejos, cada celda toma el bioma que más abunda a su alrededor (tierra con tierra, agua con agua): sin él, los bordes salen a motas. w = ancho de d */
export function manda(d: Uint8Array, w: number, i0: number, j0: number) {
  const l: number[] = [];
  for (let j = 0; j < BLOQUE; j++) for (let i = 0; i < BLOQUE; i++) {
    const o = ((j0 + j) * w + i0 + i) * 4, ag = d[o + 1] & 128; let mejor = d[o], n = 0; l.length = 0;
    for (let b = -2; b < 3; b++) for (let c = -2; c < 3; c++) { if (i + c < 0 || j + b < 0 || i + c >= BLOQUE || j + b >= BLOQUE) continue; const q = o + (b * w + c) * 4; if ((d[q + 1] & 128) !== ag) continue; const t = d[q]; l.push(t); if (++cuenta[t] > n || (cuenta[t] === n && t === d[o])) { n = cuenta[t]; mejor = t; } }
    for (const t of l) cuenta[t] = 0; copiaT[j * BLOQUE + i] = mejor;
  }
  for (let j = 0; j < BLOQUE; j++) for (let i = 0; i < BLOQUE; i++) d[((j0 + j) * w + i0 + i) * 4] = copiaT[j * BLOQUE + i];
}
/** suaviza nivel y agua con los vecinos, para que orillas y precipicios hagan curvas y no dientes de sierra */
export function alisa(d: Uint8Array, s: Uint8Array, w: number, h: number, x0: number, y0: number, x1: number, y1: number, ancho = 1, fino = false) {
  const P = ancho > 1 ? [1, 3, 4, 3, 1] : [1, 4, 1], R = ancho;
  for (let j = Math.max(0, y0); j < Math.min(h, y1); j++) for (let i = Math.max(0, x0); i < Math.min(w, x1); i++) {
    const o = (j * w + i) * 4; if (!d[o + 3]) continue; let n = 0, m = 0, a = 0, ma = 0, v = 0;
    for (let b = -R; b <= R; b++) for (let c = -R; c <= R; c++) { let q = ((j + b) * w + i + c) * 4; if (i + c < 0 || j + b < 0 || i + c >= w || j + b >= h || !d[q + 3]) q = o; const p = P[b + R] * P[c + R]; n += (d[q + 1] & 127) * p; v += d[q + 2] * p; m += p; const pa = fino && ancho > 1 ? (b < -1 || b > 1 || c < -1 || c > 1 ? 0 : (b ? 1 : 4) * (c ? 1 : 4)) : p; a += (d[q + 1] >> 7) * pa; ma += pa; }
    s[o] = Math.round((n / m) * 20); s[o + 1] = Math.round((a / ma) * 255); s[o + 2] = Math.round(v / m); s[o + 3] = 255;
  }
}
/** cuántos vecinos mira el suavizado */
export const borde = (p: number) => (p > 2 ? 2 : 1);
/** Un bloque de la superficie, ya suavizado (lee también el borde, así no depende de los de al lado). x, y = su esquina en casillas */
export function bloqueLejos(p: number, x: number, y: number): { d: Uint8Array; s: Uint8Array } {
  const a = borde(p), w = BLOQUE + 2 * a, D = new Uint8Array(w * w * 4), S = new Uint8Array(w * w * 4), m = p >> 1;
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) lee(D, (j * w + i) * 4, x + (i - a) * p + m, y + (j - a) * p + m, p);
  alisa(D, S, w, w, a, a, a + BLOQUE, a + BLOQUE, a, p < 8); if (p > 1) manda(D, w, a, a);
  const d = new Uint8Array(BLOQUE * BLOQUE * 4), s = new Uint8Array(BLOQUE * BLOQUE * 4);
  for (let j = 0; j < BLOQUE; j++) { const q = ((j + a) * w + a) * 4; d.set(D.subarray(q, q + BLOQUE * 4), j * BLOQUE * 4); s.set(S.subarray(q, q + BLOQUE * 4), j * BLOQUE * 4); }
  return { d, s };
}
