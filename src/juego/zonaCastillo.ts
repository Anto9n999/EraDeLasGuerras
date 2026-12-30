/** Dónde cabe el castillo al elegir reino: por casillas, para el marco del mapa. Sin DOM.
 *  (tx, ty) es la casilla de la puerta mirando al sur, como al fundar: el centro es (tx + 0,5, ty − 0,5). */
import { pasoCastillo, rectDeCastillo } from './escalas';

/** 0 = se puede · 1 = el terreno no vale · 2 = demasiado cerca de otra ciudad */
export type Valor = 0 | 1 | 2;
export interface Ocupada { x: number; y: number; r: number }
/** las casillas que tienen que ser tierra firme: el castillo y las dos filas de delante de la puerta (para poder salir) */
export function huellaSitio(tx: number, ty: number, rot = 0) {
  const r = rectDeCastillo(tx + 0.5, ty - 0.5, 1, rot), p = pasoCastillo(r, 2), x = Math.min(r.x, p.x), y = Math.min(r.y, p.y);
  return { x, y, w: Math.max(r.x + r.w, p.x + p.w) - x, h: Math.max(r.y + r.h, p.y + p.h) - y };
}
export const lejosDe = (x: number, y: number, l: readonly Ocupada[]) => !l.some((o) => Math.hypot(o.x - x, o.y - y) < o.r);
/** casillas de más que hay que conocer alrededor cuando se mira de cerca (paso 1) */
export const MARGEN = 8;
/** el valor de w×h puntos desde (x0, y0), uno cada `paso` casillas. Con sumas acumuladas: mirar cada huella cuesta lo mismo que una casilla. */
export function zonas(x0: number, y0: number, w: number, h: number, paso: number, suelo: (x: number, y: number) => boolean, ocupadas: readonly Ocupada[], rot = 0): Uint8Array {
  const v = new Uint8Array(w * h), cerca = ocupadas.filter((o) => o.x + o.r > x0 && o.y + o.r > y0 && o.x - o.r < x0 + w * paso && o.y - o.r < y0 + h * paso);
  if (paso > 1) { // de lejos, cada punto es un cuadro. A media distancia, con un margen alrededor de lo malo; de muy lejos, lo que manda es la mayoría (un risco suelto no se vería)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = Math.floor(x0 + (i + 0.5) * paso), y = Math.floor(y0 + (j + 0.5) * paso); v[j * w + i] = !suelo(x, y) ? 1 : lejosDe(x + 0.5, y - 0.5, cerca) ? 0 : 2; }
    return paso > 2 ? limpiar(limpiar(v, w, h), w, h) : margen(v, w, h); }
  const M = MARGEN, W = w + M * 2, H = h + M * 2, s = new Int32Array((W + 1) * (H + 1));
  for (let j = 0; j < H; j++) for (let i = 0, f = 0; i < W; i++) { if (!suelo(x0 + i - M, y0 + j - M)) f++; s[(j + 1) * (W + 1) + i + 1] = s[j * (W + 1) + i + 1] + f; }
  const q = huellaSitio(0, 0, rot);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const a = i + M + q.x, b = j + M + q.y, malas = s[(b + q.h) * (W + 1) + a + q.w] - s[b * (W + 1) + a + q.w] - s[(b + q.h) * (W + 1) + a] + s[b * (W + 1) + a];
    v[j * w + i] = malas ? 1 : lejosDe(x0 + i + 0.5, y0 + j - 0.5, cerca) ? 0 : 2;
  }
  return v;
}
/** casillas de alrededor, de la más cercana a la más lejana */
const VUELTA: [number, number][] = []; export const ALCANCE = 16;
for (let y = -ALCANCE; y <= ALCANCE; y++) for (let x = -ALCANCE; x <= ALCANCE; x++) if (x * x + y * y <= ALCANCE * ALCANCE) VUELTA.push([x, y]);
VUELTA.sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2);
/** el hueco bueno más cercano a donde se toca (él mismo si vale), o null: así una terraza o un risco suelto no impide poner el castillo */
export function huecoCerca(tx: number, ty: number, vale: (x: number, y: number) => boolean): { tx: number; ty: number } | null {
  for (const [x, y] of VUELTA) if (vale(tx + x, ty + y)) return { tx: tx + x, ty: ty + y }; return null;
}
/** lo malo se ensancha un punto: el castillo no cabe pegado a un risco */
function margen(v: Uint8Array, w: number, h: number): Uint8Array {
  const o = v.slice();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (v[j * w + i] === 1) for (let b = Math.max(0, j - 1); b <= Math.min(h - 1, j + 1); b++) for (let a = Math.max(0, i - 1); a <= Math.min(w - 1, i + 1); a++) o[b * w + a] ||= 1;
  return o;
}
/** quita los puntos sueltos: cada uno se queda con lo que diga la mayoría de alrededor */
function limpiar(v: Uint8Array, w: number, h: number): Uint8Array {
  const o = v.slice();
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { let n = 0, malo = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = v[(j + b) * w + i + a]; if (q) malo = q; else n++; } o[j * w + i] = n >= 5 ? 0 : v[j * w + i] || malo; }
  return o;
}
/** v0.99.521: al tocar en lo malo el castillo se va solo al hueco de al lado (huecoCerca), así que solo se marca lo que queda a más de
 *  `r` puntos de un sitio bueno. Antes cada risco pintaba una franja roja y el mapa entero salía a rayas. Distancia en dos pasadas (3-4). */
export function ablandar(v: Uint8Array, w: number, h: number, r: number): Uint8Array {
  if (r < 1) return v;
  const d = new Int32Array(w * h).fill(1e8), o = v.slice(), ve = (k: number, i: number, j: number, c: number) => { if (i >= 0 && j >= 0 && i < w && j < h && d[j * w + i] + c < d[k]) d[k] = d[j * w + i] + c; };
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) { if (!v[k]) { d[k] = 0; continue; } ve(k, i - 1, j, 3); ve(k, i, j - 1, 3); ve(k, i - 1, j - 1, 4); ve(k, i + 1, j - 1, 4); }
  for (let j = h - 1, k = w * h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--, k--) { ve(k, i + 1, j, 3); ve(k, i, j + 1, 3); ve(k, i + 1, j + 1, 4); ve(k, i - 1, j + 1, 4); if (d[k] <= r * 3) o[k] = 0; }
  return o;
}
/** el trozo de dentro, quitando `m` puntos por cada lado */
export function recorte(v: Uint8Array, w: number, h: number, m: number): Uint8Array {
  const W = w - m * 2, H = h - m * 2, o = new Uint8Array(W * H); for (let j = 0; j < H; j++) o.set(v.subarray((j + m) * w + m, (j + m) * w + m + W), j * W); return o;
}
/** lo que se dice de un sitio: qué tiene cerca y qué nota saca (0 a 3) */
export interface Valoracion { piedra: boolean; bosque: boolean; llano: number; nota: number }
export function valorar(piedra: boolean, bosque: number, llano: number): Valoracion {
  const b = bosque >= 0.02; return { piedra, bosque: b, llano, nota: Math.min(piedra ? 3 : 1, (piedra ? 1 : 0) + (b ? 1 : 0) + (llano >= 0.75 ? 1 : 0)) }; // sin piedra la Era del Hierro llega media hora más tarde: nunca es un buen sitio
}
/** los trozos de borde entre donde se puede y donde no: [x0, y0, x1, y1] en puntos de la rejilla, unidos en tiras largas */
export function borde(v: Uint8Array, w: number, h: number): [number, number, number, number][] {
  const l: [number, number, number, number][] = [], si = (i: number, j: number) => v[j * w + i] === 0;
  for (let j = 1; j < h; j++) for (let i = 0; i < w; i++) { if (si(i, j) === si(i, j - 1)) continue; const a = i; while (i + 1 < w && si(i + 1, j) !== si(i + 1, j - 1)) i++; l.push([a, j, i + 1, j]); }
  for (let i = 1; i < w; i++) for (let j = 0; j < h; j++) { if (si(i, j) === si(i - 1, j)) continue; const a = j; while (j + 1 < h && si(i, j + 1) !== si(i - 1, j + 1)) j++; l.push([i, a, i, j + 1]); }
  return l;
}
