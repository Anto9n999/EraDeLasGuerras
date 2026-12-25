// VISTA 3D: el relieve. El mapa sigue siendo el de siempre (casillas y niveles); aquí se decide cómo se ve de verdad el terreno: lomas y
// dunas dentro de cada nivel, orillas que bajan al agua, derrubios al pie de los acantilados y bordes que no siguen la cuadrícula.
// Donde hay casas, calles, muros o rampas el suelo queda liso. Solo cambia el dibujo: ninguna regla mira esto.
import * as M from './terreno';
import { deObra } from '../mundo/hueco';
import type { Losa, V3 } from './motor';
const T = M.T;
export const LADO = 16, AGUA = -8;
/** cuánto se ondula cada bioma (en unidades; un nivel son 52) */
const ONDA: Record<number, number> = { [T.PRADERA]: 38, [T.BOSQUE]: 42, [T.SELVA]: 42, [T.COLINA]: 66, [T.MONTANA]: 62, [T.CUMBRE]: 66, [T.DESIERTO]: 58, [T.SABANA]: 28, [T.TUNDRA]: 34, [T.CIENAGA]: 9, [T.VOLCAN]: 54, [T.GLACIAR]: 38, [T.ARENA]: 18, [T.TAIGA]: 42, [T.ESTEPA]: 38, [T.MANGLAR]: 8, [T.TIERRAS_ROJAS]: 44, [T.SECUOYAS]: 40, [T.ALTA_MONTANA]: 60, [T.PARED_SUBT]: 34 };
const DUNAS = new Set<number>([T.DESIERTO, T.ARENA]), ROCOSO = new Set<number>([T.MONTANA, T.CUMBRE, T.VOLCAN, T.TIERRAS_ROJAS, T.ALTA_MONTANA, T.PARED_SUBT]);
const suave = (f: number) => f * f * (3 - 2 * f);
export function ruido(x: number, y: number, s: number): number { const i = Math.floor(x), j = Math.floor(y), f = suave(x - i), g = suave(y - j), a = M.azar(i, j, s), b = M.azar(i + 1, j, s), c = M.azar(i, j + 1, s), d = M.azar(i + 1, j + 1, s); return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; }
/** altura de una loma en ese punto, de 0 a 1 */
export function loma(x: number, y: number, t: number): number {
  if (DUNAS.has(t)) { const s = (x * 0.8 + y * 0.42) / 7 + ruido(x / 9, y / 9, 701) * 1.5, f = s - Math.floor(s), c = f < 0.72 ? suave(f / 0.72) : suave((1 - f) / 0.28); return c * (0.45 + 0.55 * ruido(x / 11, y / 11, 702)); }
  const a = ruido(x / 5.6, y / 5.6, 703), b = ruido(x / 2.9, y / 2.9, 704); return Math.max(0, Math.min(1, (a * 0.84 + b * 0.16 - 0.22) * 1.7 + (ROCOSO.has(t) ? (M.azar(x, y, 705) - 0.5) * 0.24 : 0)));
}
/** suelos que en 3D llevan otro color para que se distinga lo que hay encima */
export const TIERRA: Record<number, number[]> = { [T.BREA]: [94, 74, 122], [T.GEISERES]: [112, 106, 112], /* I060: cada hielo, su color: agujas violetas, iceberg turquesa, montaña de pizarra azul (el glaciar se queda con el azul claro) */ [T.AGUJAS_HIELO]: [186, 186, 232], [T.ICEBERG]: [160, 220, 226], [T.MONTANA_HIELO]: [146, 162, 190] };
/** biomas donde crecen arboledas de adorno, y los que las tienen espesas */
export const FRONDOSOS = new Set<number>([T.PRADERA, T.BOSQUE, T.SELVA, T.COLINA, T.TAIGA, T.SECUOYAS, T.PRADO_MARINO]);
/** cuánta arboleda hay en un sitio, de 0 (claro) a 1 (espesura): manchas grandes con el borde mordido */
export const arboleda = (x: number, y: number) => ruido(x / 13, y / 13, 730) * 0.68 + ruido(x / 4.2, y / 4.2, 735) * 0.32;
/** relieve de un trozo: por casilla, la altura de sus 4 esquinas (no, ne, so, se) sobre su nivel; por esquina, cuánto se corre de lado */
export interface Relieve { z: Float32Array; d: Float32Array; liso: Uint8Array }
const G = 6, A = LADO + 2 * G; // casillas de margen que hay que mirar alrededor
export function relieve(x0: number, y0: number, libre: (x: number, y: number) => boolean): Relieve {
  const niv = new Int8Array(A * A), tipo = new Uint8Array(A * A), quieta = new Uint8Array(A * A), E = A + 1, dist = new Uint8Array(E * E).fill(9), fija = new Uint8Array(E * E), borde = new Uint8Array(E * E);
  for (let j = 0; j < A; j++) for (let i = 0; i < A; i++) { const x = x0 - G + i, y = y0 - G + j, k = j * A + i, t = M.tipoEn(x, y); niv[k] = M.nivelEn(x, y); tipo[k] = t === T.ACANTILADO ? M.sueloEn(x, y) : t; quieta[k] = t === T.ESCALERA || t === T.CASCADA || !libre(x, y) || (y >= M.Y_SUP && deObra(x)) ? 1 : 0; }
  const cuatro = (i: number, j: number) => [(j - 1) * A + i - 1, (j - 1) * A + i, j * A + i - 1, j * A + i];
  for (let j = 1; j < A; j++) for (let i = 1; i < A; i++) { const l = cuatro(i, j), k = j * E + i; fija[k] = l.some((q) => quieta[q]) ? 1 : 0; borde[k] = l.some((q) => niv[q] !== niv[l[0]]) ? 1 : 0; if (fija[k] || borde[k] || l.some((q) => M.esAgua(tipo[q]))) dist[k] = 0; }
  // lo lejos que queda cada esquina de algo que la sujeta (dos pasadas)
  for (let j = 1; j < A; j++) for (let i = 1; i < A; i++) { const k = j * E + i; dist[k] = Math.min(dist[k], dist[k - 1] + 1, dist[k - E] + 1, dist[k - E - 1] + 1, dist[k - E + 1] + 1); }
  for (let j = A - 1; j > 0; j--) for (let i = A - 1; i > 0; i--) { const k = j * E + i; dist[k] = Math.min(dist[k], dist[k + 1] + 1, dist[k + E] + 1, dist[k + E + 1] + 1, dist[k + E - 1] + 1); }
  const z = new Float32Array(LADO * LADO * 4), d = new Float32Array((LADO + 1) * (LADO + 1) * 2), liso = new Uint8Array(LADO * LADO), medio = (n: number) => Math.round(n * 2) / 2;
  const alto = (i: number, j: number, n: number): number => { const k = j * E + i; if (fija[k]) return 0; const l = cuatro(i, j); let sube = false, agua = false; for (const q of l) { if (niv[q] < n) return 0; if (niv[q] > n) sube = true; else if (M.esAgua(tipo[q])) agua = true; } if (agua) return AGUA; const x = x0 - G + i, y = y0 - G + j; if (sube) return medio(3 + M.azar(x, y, 711) * 9);
    let o = 0; for (const q of l) o += (ONDA[tipo[q]] ?? 14) / 4; return medio(o * 0.62 * loma(x, y, tipo[l[3]]) * suave(Math.min(1, dist[k] / 5))); };
  // los bordes de los niveles se alisan (cada esquina se acerca al medio de sus dos vecinas del borde): las escaleritas de la cuadrícula
  // se vuelven curvas y diagonales limpias, con una ondulación larga y suave encima
  let dx = new Float32Array(E * E), dy = new Float32Array(E * E); const junta = (k: number, s: number): boolean => { // ¿hay borde entre la esquina k y la siguiente en el sentido s?
    const [a, b] = s === 1 ? [k - Math.floor(k / E) - A, k - Math.floor(k / E)] : s === -1 ? [k - 1 - Math.floor(k / E) - A, k - 1 - Math.floor(k / E)] : s === E ? [k - Math.floor(k / E) - 1, k - Math.floor(k / E)] : [k - Math.floor(k / E) - A - 1, k - Math.floor(k / E) - A]; return niv[a] !== niv[b]; };
  for (let v = 0; v < 3; v++) { const nx = dx.slice(), ny = dy.slice(); for (let j = 2; j < A - 1; j++) for (let i = 2; i < A - 1; i++) { const k = j * E + i; if (!borde[k] || fija[k]) continue; let sx = 0, sy = 0, n = 0; for (const [s, ox, oy] of [[1, 48, 0], [-1, -48, 0], [E, 0, 48], [-E, 0, -48]]) if (junta(k, s)) { sx += ox + dx[k + s]; sy += oy + dy[k + s]; n++; } if (n !== 2) continue; const tope = (q: number) => Math.max(-19, Math.min(19, q)); nx[k] = tope(dx[k] * 0.35 + (sx / n) * 0.65); ny[k] = tope(dy[k] * 0.35 + (sy / n) * 0.65); } dx = nx; dy = ny; }
  // la pared se mete un poco hacia el terreno de arriba, para que no se eche encima de quien anda por abajo
  const mete = (k: number, i: number, j: number): [number, number] => { const l = cuatro(i, j), a = niv[l[1]] + niv[l[3]] - niv[l[0]] - niv[l[2]], b = niv[l[2]] + niv[l[3]] - niv[l[0]] - niv[l[1]], h = Math.hypot(a, b); if (!h) return [0, 0]; const ux = a / h, uy = b / h, q = k + Math.round(ux) + Math.round(uy) * E; return borde[q] || fija[q] ? [0, 0] : [ux * 13, uy * 13]; };
  for (let j = 0; j <= LADO; j++) for (let i = 0; i <= LADO; i++) { const k = (j + G) * E + i + G, x = x0 + i, y = y0 + j; if (borde[k] && !fija[k]) { const [mx, my] = mete(k, i + G, j + G); d[(j * (LADO + 1) + i) * 2] = medio(dx[k] + mx + (ruido(x / 3.5, y / 3.5, 712) - 0.5) * 11); d[(j * (LADO + 1) + i) * 2 + 1] = medio(dy[k] + my + (ruido(x / 3.5, y / 3.5, 713) - 0.5) * 11); } }
  for (let j = 0; j < LADO; j++) for (let i = 0; i < LADO; i++) { const k = j * LADO + i, n = niv[(j + G) * A + i + G]; let algo = false; for (let q = 0; q < 4; q++) { const a = i + (q & 1), b = j + (q >> 1), v = alto(a + G, b + G, n); z[k * 4 + q] = v; const o = (b * (LADO + 1) + a) * 2; if (v || d[o] || d[o + 1]) algo = true; } liso[k] = algo ? 0 : 1; }
  return { z, d, liso };
}
/** altura en un punto de dentro de la casilla k (u, v de 0 a 1) */
export const enCasilla = (r: Relieve, k: number, u: number, v: number): number => { const o = k * 4, a = r.z; return (a[o] * (1 - u) + a[o + 1] * u) * (1 - v) + (a[o + 2] * (1 - u) + a[o + 3] * u) * v; };
/** Lo que se sale la cuarta esquina de una losa viaja en un número pequeño (de -63,5 a 63,5). Donde el borde de un nivel se tuerce mucho no
 *  cabía, daba la vuelta y dejaba un triángulo negro en el suelo (I057): esa losa se parte en dos mitades, que juntas son la misma. */
export function partir(q: Losa): Losa[] {
  if (!q.e || q.e.every((v) => Math.abs(v) <= 63)) return [q];
  const e = q.e.map((v) => v / 2) as V3, u = q.u.map((v) => v / 2) as V3, n = q.nn, m = n && [n[0] + n[2], n[1] + n[3], n[4] + n[6], n[5] + n[7]].map((v) => v / 2);
  return [{ ...q, u, e, nn: n && m && [n[0], n[1], m[0], m[1], n[4], n[5], m[2], m[3]] },
    { ...q, o: q.o.map((v, i) => v + u[i]) as V3, u, v: q.v.map((v, i) => v + e[i]) as V3, e, nn: n && m && [m[0], m[1], n[2], n[3], m[2], m[3], n[6], n[7]] }];
}
