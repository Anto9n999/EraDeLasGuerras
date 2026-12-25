// v0.99.436: el retrato del Rey a 128×128, como los demás: capas dibujadas (`public/arte/rey.webp`, hechas con scripts/arte/rey.py) que se
// tiñen con lo que elige el jugador. Si la hoja no ha cargado, sale el de siempre (40×40).
import { T, capaRey, hayCapasRey } from './arte';
// v0.99.236: RETRATO GRANDE del Rey para el creador de personaje (40×40 px de pixel art), para que se vea bien
// cada cambio: piel, ojos, marcas, pelo y peinado, barba, complemento y ropa.
export interface DatosRetrato { piel?: string; pelo?: string; ojos?: string; ropa?: string; peinado?: string; barba?: string; marca?: string; complemento?: string; corona?: string }
const osc = (h: string, f = 0.7) => { const n = parseInt(h.slice(1, 7), 16); return '#' + [16, 8, 0].map((d) => Math.round(((n >> d) & 255) * f).toString(16).padStart(2, '0')).join(''); };
const cla = (h: string, f = 0.35) => { const n = parseInt(h.slice(1, 7), 16); return '#' + [16, 8, 0].map((d) => { const v = (n >> d) & 255; return Math.round(v + (255 - v) * f).toString(16).padStart(2, '0'); }).join(''); };
const rgb = (h: string) => { const n = parseInt(h.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
/** Traduce los colores clave de la hoja: pelo (0,0,L), ropa (0,L,0), piel (L,0,L), iris (L,L,0) y metal (0,L,L); L = 128 es el color elegido. */
export function colorearRey(d: Uint8ClampedArray, c: { pelo: string; ropa: string; piel: string; ojos: string; metal: string }) {
  const P = rgb(c.pelo), R = rgb(c.ropa), S = rgb(c.piel), O = rgb(c.ojos), M = rgb(c.metal);
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue; const r = d[i], g = d[i + 1], b = d[i + 2]; let q: number[] | null = null, l = 0, piel = false;
    if (!r && !g && b) { q = P; l = b; } else if (!r && g && !b) { q = R; l = g; } else if (!g && r && r === b) { q = S; l = r; piel = true; } else if (!b && r && r === g) { q = O; l = r; } else if (!r && g && g === b) { q = M; l = g; } else continue;
    const k = l / 128; // sombras más frías (o más rojas en la piel), luces hacia el blanco
    for (let j = 0; j < 3; j++) { const v = q[j]; d[i + j] = k <= 1 ? v * Math.pow(k, piel ? [0.72, 1.05, 1.15][j] : [1.06, 1, 0.9][j]) : v + (255 - v) * Math.min(0.85, (k - 1) * 0.62); }
  }
}
const METAL: Record<string, string> = { oro: '#e8b020', hierro: '#8e98a8', laton: '#c08a3a', eter: '#4ac0ea' };
const coloresRey = (a: DatosRetrato) => ({ pelo: a.pelo ?? '#5a3a22', ropa: a.ropa ?? '#b8322e', piel: a.piel ?? '#f0c8a0', ojos: a.ojos ?? '#2a1c14', metal: METAL[a.corona ?? 'oro'] ?? METAL.oro });
/** Capas de un aspecto, de abajo a arriba. */
export function capasRey(a: DatosRetrato): string[] {
  const co = a.complemento ?? 'nada', L = ['pelo:' + (a.peinado ?? 'corto')];
  if (a.marca && a.marca !== 'nada') L.push('marca:' + a.marca); if (a.barba && a.barba !== 'ninguna') L.push('barba:' + a.barba);
  if (co === 'parche' || co === 'gafas' || co === 'pendiente') L.push('comp:' + co); L.push(co === 'cuernos' || co === 'diadema' ? 'comp:' + co : 'corona'); return L;
}
function retratoRey128(a: DatosRetrato): HTMLCanvasElement | null {
  const c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d', { willReadFrequently: true })!;
  for (const n of capasRey(a)) if (!capaRey(g, n) && n.startsWith('pelo:')) return null;
  const im = g.getImageData(0, 0, T, T); colorearRey(im.data, coloresRey(a));
  g.putImageData(im, 0, 0); return c;
}
/** v0.99.494 (H012): qué parte del retrato es cabeza (pelo, piel, barba, corona…) y no fondo ni ropa. `d` = la capa del peinado SIN teñir: los colores clave dicen qué es cada cosa. Pura. */
export function mascaraCabeza(d: Uint8ClampedArray, T = 128): Uint8Array {
  const N = T * T, m = new Uint8Array(N), de = (i: number) => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; return (!r && !g && b > 0) || (!g && r > 0 && r === b) || (!b && r > 0 && r === g) || (!r && g > 0 && g === b); };
  const oscuro = (i: number) => d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] < 150, CUELLO = Math.round(T * 0.52);
  // hasta el cuello: todo lo que no toca el borde del cuadro es cabeza (ojos, boca, joyas)
  const fuera = new Uint8Array(N), cola: number[] = []; const mete = (i: number) => { if (!fuera[i] && !de(i) && !oscuro(i)) { fuera[i] = 1; cola.push(i); } };
  for (let k = 0; k < T; k++) { mete(k); mete(k * T); mete(k * T + T - 1); }
  while (cola.length) { const i = cola.pop()!, x = i % T; if (x) mete(i - 1); if (x < T - 1) mete(i + 1); if (i >= T) mete(i - T); if (i < N - T) mete(i + T); }
  for (let i = 0; i < N; i++) if (de(i)) m[i] = 1;
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const i = y * T + x; if (m[i]) continue; const cerca = (x > 0 && m[i - 1] === 1) || (x < T - 1 && m[i + 1] === 1) || (y > 0 && m[i - T] === 1) || (y < T - 1 && m[i + T] === 1); if (y < CUELLO ? !fuera[i] && (!oscuro(i) || cerca) : oscuro(i) && cerca) m[i] = 2; }
  return m;
}
/** La cabeza de tu Rey (sin fondo ni ropa), en el mismo cuadro de 128, para ponérsela a su figura de cuerpo entero. */
export function cabezaRey(a: DatosRetrato): HTMLCanvasElement | null {
  const c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d', { willReadFrequently: true })!;
  const [pelo, ...mas] = capasRey(a); if (!capaRey(g, pelo)) return null;
  const im = g.getImageData(0, 0, T, T), m = mascaraCabeza(im.data); for (let i = 0; i < m.length; i++) if (!m[i]) im.data[i * 4 + 3] = 0;
  g.putImageData(im, 0, 0); for (const n of mas) capaRey(g, n); im.data.set(g.getImageData(0, 0, T, T).data); // barba, corona, cuernos… enteros, encima
  // las melenas y barbas que el cuadro cortaba en recto acaban en puntas
  const d = im.data, pie = (T - 1) * T; for (let x = 0; x < T; x++) if (d[(pie + x) * 4 + 3]) { const fin = T - 3 - Math.abs((x % 9) - 4) * 2 - (x % 2); for (let y = fin; y < T; y++) d[(y * T + x) * 4 + 3] = 0; d[((fin - 1) * T + x) * 4 + 2] = 40; }
  colorearRey(im.data, coloresRey(a)); g.putImageData(im, 0, 0); return c;
}
/** El Rey que lleva el jugador, para los diálogos: `main.ts` dice de dónde sale su aspecto. */
let aspecto: (() => DatosRetrato) | null = null;
export const ponAspectoRey = (f: () => DatosRetrato) => { aspecto = f; };
/** Huella de su aspecto (y de si ya hay dibujo), para no guardar uno viejo. */
export const claveRey = () => { const a = aspecto?.(); return a ? capasRey(a).join() + [a.pelo, a.ropa, a.piel, a.ojos, a.corona].join() + hayCapasRey() : ''; };
export const reyActual = (): HTMLCanvasElement | null => { const a = aspecto?.(); return a ? retratoRey128(a) : null; };
export function retratoRey(a: DatosRetrato, tam = 40): HTMLCanvasElement {
  const grande = tam === 40 ? retratoRey128(a) : null; if (grande) return grande;
  const c = document.createElement('canvas'); c.width = c.height = tam; const g = c.getContext('2d')!;
  const r = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const piel = a.piel ?? '#f0c8a0', pelo = a.pelo ?? '#5a3a22', ojos = a.ojos ?? '#2a1c14', ropa = a.ropa ?? '#b8322e';
  const pO = osc(piel, 0.78), peO = osc(pelo, 0.65), peC = cla(pelo, 0.25), k = '#1a120c';
  const pe = a.peinado ?? 'corto', ba = a.barba ?? 'ninguna', ma = a.marca ?? 'nada', co = a.complemento ?? 'nada';
  // pelo largo por detrás de los hombros
  if (pe === 'largo') { r(9, 14, 22, 20, k); r(10, 15, 20, 19, pelo); r(10, 15, 2, 19, peO); r(28, 15, 2, 19, peO); }
  if (pe === 'coleta') { r(29, 13, 5, 14, k); r(30, 14, 3, 12, pelo); r(30, 24, 3, 2, peO); r(29, 13, 4, 2, '#c8a040'); }
  // hombros y ropa
  r(5, 32, 30, 8, k); r(6, 33, 28, 7, ropa); r(6, 33, 28, 1, cla(ropa, 0.3)); r(6, 38, 28, 2, osc(ropa, 0.75));
  r(15, 32, 10, 3, '#f4efe6'); r(16, 34, 8, 2, '#e0d8c8'); r(19, 35, 2, 3, '#e8c060'); // cuello y broche
  r(17, 27, 6, 6, k); r(18, 27, 4, 6, pO); // cuello
  // cabeza
  r(11, 9, 18, 21, k); r(12, 10, 16, 19, piel); r(12, 26, 16, 3, pO); r(13, 29, 14, 1, k); r(12, 10, 2, 16, cla(piel, 0.15));
  r(10, 17, 2, 5, k); r(28, 17, 2, 5, k); r(10, 18, 1, 3, piel); r(29, 18, 1, 3, piel); // orejas
  // ojos y cejas
  r(14, 17, 5, 3, '#ffffff'); r(21, 17, 5, 3, '#ffffff'); r(15, 17, 3, 3, ojos); r(22, 17, 3, 3, ojos); r(16, 18, 1, 1, k); r(23, 18, 1, 1, k); r(15, 17, 1, 1, '#ffffffc0'); r(22, 17, 1, 1, '#ffffffc0');
  r(14, 15, 5, 1, pe === 'calvo' ? peO : pelo); r(21, 15, 5, 1, pe === 'calvo' ? peO : pelo);
  r(19, 19, 2, 4, pO); r(18, 22, 4, 1, pO); // nariz
  r(17, 25, 6, 1, '#8a3a2a'); r(18, 26, 4, 1, '#c86a5a'); // boca
  // marcas de la cara
  if (ma === 'cicatriz') { for (let i = 0; i < 9; i++) r(23 + Math.floor(i / 3), 13 + i, 1, 1, '#b84a4a'); r(24, 15, 1, 1, '#f0a0a0'); }
  if (ma === 'pintura') { r(13, 21, 6, 1, '#2a6ad8'); r(13, 23, 5, 1, '#2a6ad8'); r(21, 21, 6, 1, '#2a6ad8'); r(22, 23, 5, 1, '#2a6ad8'); r(19, 11, 2, 4, '#c83a2a'); }
  if (ma === 'pecas') for (const [x, y] of [[14, 21], [16, 22], [15, 23], [24, 21], [23, 22], [25, 23], [19, 21]]) r(x, y, 1, 1, osc(piel, 0.62));
  if (ma === 'escamas') for (const [x, y] of [[13, 20], [15, 20], [14, 22], [24, 20], [26, 20], [25, 22], [17, 11], [19, 12], [21, 11]]) { r(x, y, 2, 1, '#3a9a5a'); r(x, y + 1, 1, 1, '#2a6a3a'); }
  // barba
  const jb = (x: number, y: number, w: number, h: number) => { r(x, y, w, h, pelo); r(x, y + h - 1, w, 1, peO); };
  if (ba === 'bigote' || ba === 'barba' || ba === 'larga') { jb(15, 23, 10, 2); r(14, 24, 2, 2, pelo); r(24, 24, 2, 2, pelo); }
  if (ba === 'perilla') { jb(17, 23, 6, 1); jb(18, 27, 4, 4); }
  if (ba === 'barba' || ba === 'larga') { jb(12, 21, 2, 7); jb(26, 21, 2, 7); jb(13, 26, 4, 4); jb(23, 26, 4, 4); jb(16, 27, 8, 4); r(17, 25, 6, 1, '#8a3a2a'); }
  if (ba === 'larga') { jb(15, 30, 10, 5); jb(17, 35, 6, 3); r(19, 31, 2, 6, peO); }
  // pelo de arriba según el peinado
  if (pe === 'calvo') { r(15, 11, 4, 1, cla(piel, 0.5)); r(12, 13, 1, 4, peO); r(27, 13, 1, 4, peO); }
  else {
    r(11, 7, 18, 7, k); r(12, 8, 16, 6, pelo); r(12, 8, 16, 1, peC); r(11, 11, 3, 8, k); r(26, 11, 3, 8, k); r(12, 12, 2, 7, pelo); r(26, 12, 2, 7, pelo);
    if (pe === 'rizado') for (let x = 11; x < 29; x += 3) { r(x, 6, 3, 3, k); r(x + 1, 7, 2, 2, pelo); r(x + 1, 7, 1, 1, peC); }
    if (pe === 'largo') { r(11, 12, 3, 16, k); r(26, 12, 3, 16, k); r(12, 12, 2, 16, pelo); r(26, 12, 2, 16, pelo); }
    if (pe === 'corto') { r(14, 13, 4, 1, pelo); }
    r(15, 13, 1, 1, peO); r(22, 12, 4, 2, pelo); // flequillo
  }
  // complemento
  if (co === 'parche') { r(14, 16, 6, 5, k); r(15, 17, 4, 3, '#2a2a30'); r(11, 14, 18, 1, k); }
  if (co === 'gafas') { for (const x of [13, 20]) { r(x, 15, 7, 6, '#8a5a1a'); r(x + 1, 16, 5, 4, '#c8e8f0'); r(x + 1, 16, 2, 1, '#ffffff'); } r(19, 17, 2, 1, '#8a5a1a'); r(11, 16, 2, 1, '#5a3a10'); r(27, 16, 2, 1, '#5a3a10'); }
  if (co === 'pendiente') { r(9, 21, 2, 3, '#e8c060'); r(9, 23, 2, 1, '#a87a20'); }
  if (co === 'cuernos') { r(10, 4, 3, 6, '#e8dcc0'); r(9, 2, 2, 3, '#e8dcc0'); r(27, 4, 3, 6, '#e8dcc0'); r(29, 2, 2, 3, '#e8dcc0'); r(10, 8, 3, 1, '#a8987a'); r(27, 8, 3, 1, '#a8987a'); }
  if (co === 'diadema') { r(12, 8, 16, 2, '#c8c8d8'); r(19, 7, 2, 2, '#5fc8f0'); }
  // corona
  if (co !== 'cuernos' && co !== 'diadema') { const cc = a.corona === 'hierro' ? '#a9b0bb' : a.corona === 'eter' ? '#7fe0ff' : '#f2c230'; r(12, 3, 16, 5, k); r(13, 4, 14, 3, cc); for (const x of [13, 19, 25]) { r(x, 1, 2, 3, k); r(x, 2, 2, 2, cc); } r(19, 5, 2, 1, '#d83a3a'); r(13, 4, 14, 1, cla(cc, 0.4)); }
  return c;
}
