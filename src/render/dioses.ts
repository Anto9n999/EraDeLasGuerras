/** v0.99.137: retratos de los dioses del panteón (pixel art 96×96, de busto, como los de las reinas pero más grandes).
 *  Cada parte (alas, cuerpo, cabeza, pelo…) se dibuja en su capa, se «pixeliza» (alfa 0/1), recibe luz arriba-izquierda,
 *  sombra abajo-derecha y un contorno oscuro: así se lee como pixel art hecho a mano. Los ojos y los brillos van encima. */
import { arteListo, hayRetrato, pintarRetrato, T } from './arte';
const N = 96;
export type Pt = [number, number];
export class Capa {
  c = document.createElement('canvas'); g: CanvasRenderingContext2D;
  constructor() { this.c.width = N; this.c.height = N; this.g = this.c.getContext('2d')!; }
  R(col: string, x: number, y: number, w: number, h: number) { this.g.fillStyle = col; this.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  elip(col: string, cx: number, cy: number, rx: number, ry: number, rot = 0) { const g = this.g; g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, Math.PI * 2); g.fill(); }
  poly(col: string, p: Pt[]) { const g = this.g; g.fillStyle = col; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }
  linea(col: string, p: Pt[], ancho: number) { const g = this.g; g.strokeStyle = col; g.lineWidth = ancho; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  /** Curva suave por puntos (Bézier cuadrática). */
  curva(col: string, p: Pt[], ancho: number) { const g = this.g; g.strokeStyle = col; g.lineWidth = ancho; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) { const m: Pt = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; g.quadraticCurveTo(p[i][0], p[i][1], m[0], m[1]); } const u = p[p.length - 1]; g.lineTo(u[0], u[1]); g.stroke(); }
  px(col: string, x: number, y: number) { this.R(col, x, y, 1, 1); }
}
const hex = (c: string) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
/** Pixeliza, da volumen (luz y sombra en el borde) y contorno. */
export function procesar(k: Capa, contorno = '#140a12', luz = 0.28, sombra = 0.32) {
  const im = k.g.getImageData(0, 0, N, N), d = im.data, a = (x: number, y: number) => (x < 0 || y < 0 || x >= N || y >= N ? 0 : d[(y * N + x) * 4 + 3]);
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] >= 110 ? 255 : 0;
  const orig = new Uint8ClampedArray(d), oa = (x: number, y: number) => (x < 0 || y < 0 || x >= N || y >= N ? 0 : orig[(y * N + x) * 4 + 3]);
  const [cr, cg, cb] = hex(contorno);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    if (oa(x, y)) {
      if (!oa(x - 1, y) || !oa(x, y - 1)) for (let j = 0; j < 3; j++) d[i + j] = d[i + j] + (255 - d[i + j]) * luz;
      else if (!oa(x + 1, y) || !oa(x, y + 1) || !oa(x + 1, y + 1)) for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * (1 - sombra);
    } else if (oa(x - 1, y) || oa(x + 1, y) || oa(x, y - 1) || oa(x, y + 1)) { d[i] = cr; d[i + 1] = cg; d[i + 2] = cb; d[i + 3] = 255; }
  }
  void a; k.g.putImageData(im, 0, 0);
}
interface Lienzo { fig: CanvasRenderingContext2D; det: Capa; parte: (f: (k: Capa) => void, contorno?: string) => void }

// ---------------- piezas comunes ----------------
export const ojo = (k: Capa, x: number, y: number, iris: string, brillo = '#ffffff', ancho = 3) => { k.R('#f4efe6', x, y, ancho, 2); k.R(iris, x + ancho - 2, y, 2, 2); k.px(brillo, x + ancho - 2, y); };
export const ojoBrillante = (k: Capa, x: number, y: number, col: string, w = 3, h = 2) => { k.R(col, x, y, w, h); k.R('#ffffff', x + 1, y, 1, 1); k.g.fillStyle = col + '55'; k.g.fillRect(x - 1, y - 1, w + 2, h + 2); };
export const hombros = (k: Capa, col: string, ancho = 30, alto = 22, cuello = 0) => { k.poly(col, [[48 - ancho, N], [48 - ancho + 4, N - alto + 6], [48 - 10 - cuello, N - alto], [48 + 10 + cuello, N - alto], [48 + ancho - 4, N - alto + 6], [48 + ancho, N]]); };
const halo = (L: Lienzo, cx: number, cy: number, r: number, col: string) => { const g = L.det.g; g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, r, r * 0.35, 0, 0, Math.PI * 2); g.stroke(); g.strokeStyle = col + '55'; g.lineWidth = 5; g.stroke(); };
const alasPluma = (k: Capa, col: string, col2: string, y = 52, abre = 1, plumas = 6) => {
  for (const s of [-1, 1]) {
    k.poly(col, [[48 + s * 12, y + 4], [48 + s * 46 * abre, y - 30], [48 + s * 47 * abre, y - 6], [48 + s * 40 * abre, y + 22], [48 + s * 16, y + 22]]);
    for (let i = 0; i < plumas; i++) { const t = i / plumas; k.elip(i % 2 ? col2 : col, 48 + s * (20 + 24 * t) * abre, y + 18 - 6 * t + (i % 2) * 2, 4, 9 - 2 * t, s * 0.3); }
  }
};
const alasMurcielago = (k: Capa, col: string, y = 50) => { for (const s of [-1, 1]) { k.poly(col, [[48 + s * 14, y], [48 + s * 34, y - 34], [48 + s * 46, y - 26], [48 + s * 47, y + 10], [48 + s * 40, y + 4], [48 + s * 36, y + 16], [48 + s * 28, y + 8], [48 + s * 22, y + 20]]); } };
export const cuerno = (k: Capa, col: string, x: number, y: number, s: number, largo = 1) => k.poly(col, [[x, y], [x + s * 4, y - 3], [x + s * 12 * largo, y - 14 * largo], [x + s * 8 * largo, y - 22 * largo], [x + s * 10 * largo, y - 13 * largo], [x + s * 2, y + 3]]);
const corona = (k: Capa, col: string, cx: number, y: number, ancho = 18, puntas = 5, alto = 7) => { k.R(col, cx - ancho / 2, y, ancho, 4); for (let i = 0; i < puntas; i++) { const x = cx - ancho / 2 + (i + 0.5) * (ancho / puntas); k.poly(col, [[x - 2, y + 1], [x, y - alto + (i % 2) * 2], [x + 2, y + 1]]); } };
export const cara = (k: Capa, piel: string, cx = 48, cy = 42, rx = 11, ry = 13) => { k.elip(piel, cx, cy, rx, ry); k.R(piel, cx - 4, cy + 8, 8, 10); };
export const boca = (k: Capa, col: string, cx: number, y: number, w = 4) => k.R(col, cx - w / 2, y, w, 1);

// ---------------- los dioses ----------------
const DIBUJO: Record<string, { fondo: [string, string]; deco: 'estrellas' | 'llamas' | 'hojas' | 'olas' | 'engranajes' | 'runas' | 'rayos' | 'flores' | 'monedas' | 'huesos' | 'humo'; f: (L: Lienzo) => void }> = {
  axion: { fondo: ['#2a5a7a', '#0a1420'], deco: 'engranajes', f: (L) => {
    L.parte((k) => { hombros(k, '#3a4a5a', 30, 24); k.R('#c8963a', 36, 76, 24, 4); k.R('#e8c84a', 44, 80, 8, 16); });
    L.parte((k) => { k.R('#8a6a3a', 40, 56, 16, 10); k.elip('#c8963a', 48, 58, 14, 4); });
    L.parte((k) => { k.elip('#bfe8ff', 48, 34, 18, 20); }, '#2a4a6a');
    L.parte((k) => { k.elip('#f0a0c8', 48, 32, 12, 11); k.curva('#c86a98', [[39, 30], [44, 26], [48, 32], [53, 26], [57, 31]], 1.5); k.curva('#c86a98', [[40, 36], [46, 34], [50, 38], [56, 35]], 1.5); });
    const d = L.det; d.R('#ffffff88', 37, 20, 4, 8); d.R('#ffffff55', 58, 26, 2, 10);
    d.elip('#ffe070', 48, 31, 3, 3); d.R('#ffffff', 47, 30, 1, 1); d.R('#3a4a5a', 46, 50, 4, 3);
    d.R('#e8c84a', 30, 44, 4, 4); d.R('#e8c84a', 62, 44, 4, 4); d.R('#7fe0ff', 31, 45, 2, 2); d.R('#7fe0ff', 63, 45, 2, 2);
  } },
  totehl: { fondo: ['#7a6a2a', '#1a140a'], deco: 'hojas', f: (L) => {
    L.parte((k) => { hombros(k, '#5a6a2a', 26, 26); k.poly('#8a7a3a', [[30, 96], [48, 72], [66, 96]]); for (let i = 0; i < 5; i++) k.R('#3a4a1a', 34 + i * 7, 84, 3, 12); });
    L.parte((k) => { k.R('#6a8a3a', 41, 60, 14, 14); k.elip('#6a8a3a', 48, 42, 15, 14); k.poly('#6a8a3a', [[33, 44], [38, 62], [58, 62], [63, 44]]); for (let i = 0; i < 5; i++) k.R('#4a6a2a', 39 + i * 4, 56 + (i % 2) * 3, 2, 2); });
    L.parte((k) => { k.poly('#c8a85a', [[33, 34], [48, 20], [63, 34], [60, 48], [36, 48]]); for (let y = 24; y < 48; y += 3) k.R('#9a7a3a', 35, y, 26, 1); for (let x = 37; x < 61; x += 4) k.R('#a88a4a', x, 22, 1, 26); }, '#3a2a0a');
    L.parte((k) => { for (let i = 0; i < 7; i++) k.poly(i % 2 ? '#e8c84a' : '#c83a2a', [[40 + i * 3, 21], [41 + i * 3, 8 - (i % 3) * 3], [43 + i * 3, 21]]); });
    const d = L.det; for (const [x, y] of [[38, 31], [55, 31], [40, 39], [53, 39]] as Pt[]) { d.R('#1a0a00', x - 1, y - 1, 6, 4); ojoBrillante(d, x, y, '#f2e040', 4, 2); }
    d.R('#2a1a0a', 38, 61, 20, 1); for (let i = 0; i < 5; i++) d.poly('#f4f0d8', [[40 + i * 4, 61], [41 + i * 4, 64], [42 + i * 4, 61]]); d.R('#2a1a0a', 45, 50, 2, 1); d.R('#2a1a0a', 50, 50, 2, 1);
  } },
  ixhara: { fondo: ['#3a5aa8', '#0a0e24'], deco: 'estrellas', f: (L) => {
    L.parte((k) => { for (const s of [-1, 1]) { k.curva('#dfe6f2', [[48 + s * 8, 24], [48 + s * 18, 12], [48 + s * 20, 2], [48 + s * 30, 6]], 3); k.curva('#dfe6f2', [[48 + s * 18, 12], [48 + s * 30, 16], [48 + s * 38, 10]], 2.5); k.curva('#dfe6f2', [[48 + s * 22, 6], [48 + s * 24, 0]], 2); } }, '#2a3a6a');
    L.parte((k) => { hombros(k, '#a8c0e8', 28, 26); k.poly('#e8eef8', [[38, 70], [48, 96], [58, 70]]); });
    L.parte((k) => { k.R('#f4f2ee', 42, 52, 12, 18); k.elip('#f4f2ee', 48, 38, 12, 13); k.poly('#f4f2ee', [[40, 40], [48, 60], [56, 40]]); for (const s of [-1, 1]) k.poly('#f4f2ee', [[48 + s * 9, 30], [48 + s * 22, 22], [48 + s * 13, 36]]); k.elip('#e8c8d8', 48, 56, 4, 3); });
    L.parte((k) => { for (const [x, y, c] of [[36, 12, '#ff9ac8'], [60, 12, '#ffffff'], [30, 4, '#c8a8ff'], [66, 4, '#ff9ac8']] as [number, number, string][]) k.elip(c, x, y, 3, 3); });
    const d = L.det; ojoBrillante(d, 41, 38, '#4a7ad8', 4, 3); ojoBrillante(d, 51, 38, '#4a7ad8', 4, 3); d.R('#2a2a3a', 47, 57, 2, 1); d.R('#c8d8ff', 47, 26, 2, 4);
  } },
  saydra: { fondo: ['#e8702a', '#2a0a04'], deco: 'llamas', f: (L) => {
    L.parte((k) => { for (let i = 0; i < 9; i++) { const x = 26 + i * 5.5, h = 30 + ((i * 7) % 5) * 6; k.poly(i % 2 ? '#ffb040' : '#ff7a2a', [[x - 5, 50], [x + (i % 2 ? 3 : -3), 50 - h], [x + 5, 50]]); } }, '#5a1a04');
    L.parte((k) => { hombros(k, '#fff4e0', 28, 26); k.poly('#ffd890', [[36, 96], [48, 74], [60, 96]]); });
    L.parte((k) => cara(k, '#fff0dc', 48, 42, 11, 13));
    L.parte((k) => { k.poly('#ffe8a0', [[36, 40], [38, 24], [48, 20], [58, 24], [60, 40], [56, 30], [48, 27], [40, 30]]); }, '#c86a1a');
    const d = L.det; ojoBrillante(d, 41, 42, '#ff8a1a', 4, 2); ojoBrillante(d, 51, 42, '#ff8a1a', 4, 2); boca(d, '#e87a3a', 48, 50); d.R('#ff5a1a', 47, 32, 2, 4); d.R('#ffd040', 46, 33, 4, 1);
  } },
  ceressa: { fondo: ['#c8a83a', '#2a1a06'], deco: 'hojas', f: (L) => {
    L.parte((k) => { for (let i = 0; i < 14; i++) { const a = -Math.PI * 0.9 + i * Math.PI * 0.8 / 13; k.linea('#e8c048', [[48, 40], [48 + Math.cos(a) * 36, 40 + Math.sin(a) * 34]], 3); k.elip('#f2d060', 48 + Math.cos(a) * 36, 40 + Math.sin(a) * 34, 3, 5, a + Math.PI / 2); } }, '#6a4a0a');
    L.parte((k) => { hombros(k, '#5a7a2a', 30, 26); k.R('#8a5a2a', 18, 88, 60, 8); for (let x = 20; x < 76; x += 6) k.R('#6a4a1a', x, 88, 1, 8); });
    L.parte((k) => cara(k, '#e8b888', 48, 42, 11, 13));
    L.parte((k) => { k.poly('#d8a83a', [[35, 50], [36, 28], [48, 22], [60, 28], [61, 50], [57, 36], [48, 31], [39, 36]]); });
    const d = L.det; ojo(d, 41, 42, '#5a7a2a'); ojo(d, 51, 42, '#5a7a2a'); boca(d, '#b85a4a', 48, 50); d.R('#e88a6a', 40, 46, 2, 1); d.R('#e88a6a', 55, 46, 2, 1);
    for (let i = 0; i < 5; i++) d.R('#ffe070', 40 + i * 4, 22 - (i % 2) * 2, 2, 3);
  } },
  gulbo: { fondo: ['#c83a8a', '#200818'], deco: 'monedas', f: (L) => {
    L.parte((k) => { k.elip('#e8702a', 48, 90, 44, 26); k.R('#ffd040', 20, 82, 56, 4); });
    L.parte((k) => { k.elip('#c84a9a', 48, 52, 30, 24); k.elip('#e8a0c8', 48, 62, 20, 12); });
    L.parte((k) => { k.elip('#c84a9a', 34, 30, 8, 8); k.elip('#c84a9a', 62, 30, 8, 8); });
    L.parte((k) => { k.poly('#ffd040', [[30, 26], [34, 14], [40, 22], [48, 10], [56, 22], [62, 14], [66, 26]]); }, '#6a3a0a');
    const d = L.det; d.elip('#ffe070', 34, 30, 5, 5); d.elip('#ffe070', 62, 30, 5, 5); d.R('#1a0a10', 33, 27, 2, 6); d.R('#1a0a10', 61, 27, 2, 6);
    d.R('#3a0a1a', 30, 54, 36, 4); d.R('#ff5a7a', 34, 56, 28, 2); d.R('#ffffff', 36, 53, 3, 3); d.R('#ffffff', 57, 53, 3, 3);
  } },
  aviquel: { fondo: ['#2aa8a8', '#081a20'], deco: 'flores', f: (L) => {
    L.parte((k) => alasPluma(k, '#2ac8b8', '#ff7a5a', 50, 1, 7), '#0a3a3a');
    L.parte((k) => { hombros(k, '#ff8a5a', 24, 26); k.poly('#ffd040', [[38, 72], [48, 90], [58, 72]]); });
    L.parte((k) => cara(k, '#f0c8a0', 48, 42, 10, 12));
    L.parte((k) => { for (let i = 0; i < 7; i++) k.elip(['#ff5a5a', '#ffd040', '#2ac8b8'][i % 3], 34 + i * 4.5, 26 - Math.sin(i / 6 * Math.PI) * 14, 3, 9, (i - 3) * 0.25); });
    const d = L.det; ojoBrillante(d, 41, 41, '#ffd040', 4, 2); ojoBrillante(d, 51, 41, '#ffd040', 4, 2); d.poly('#e8a030', [[46, 46], [50, 46], [48, 51]]); d.R('#2ac8b8', 39, 37, 6, 1); d.R('#2ac8b8', 51, 37, 6, 1);
  } },
  vharzul: { fondo: ['#c8322a', '#200404'], deco: 'llamas', f: (L) => {
    L.parte((k) => { for (const s of [-1, 1]) cuerno(k, '#f2c860', 48 + s * 9, 26, s, 1.1); }, '#5a3a0a');
    L.parte((k) => { hombros(k, '#a82a2a', 32, 26); for (let i = 0; i < 6; i++) k.elip('#e8c84a', 26 + i * 9, 84, 4, 3); });
    L.parte((k) => { k.R('#c83a2a', 40, 50, 16, 22); k.elip('#c83a2a', 48, 38, 13, 13); k.poly('#c83a2a', [[38, 38], [44, 62], [52, 62], [58, 38]]); k.elip('#e8604a', 48, 58, 6, 4); });
    L.parte((k) => { for (let i = 0; i < 5; i++) k.poly('#f2c860', [[44 + i * 2 - 6, 26], [46 + i * 2 - 6, 16 - i % 2 * 4], [48 + i * 2 - 6, 26]]); });
    const d = L.det; ojoBrillante(d, 40, 37, '#ffe070', 5, 2); ojoBrillante(d, 52, 37, '#ffe070', 5, 2); d.R('#1a0a04', 42, 37, 1, 2); d.R('#1a0a04', 54, 37, 1, 2); d.R('#5a0a04', 45, 58, 2, 1); d.R('#5a0a04', 50, 58, 2, 1);
    for (let i = 0; i < 4; i++) d.R('#ffe070', 42 + i * 4, 64, 2, 3);
  } },
  ulkhan: { fondo: ['#3a5a7a', '#060a14'], deco: 'runas', f: (L) => {
    L.parte((k) => { for (const s of [-1, 1]) { k.curva('#d8c8a8', [[48 + s * 10, 22], [48 + s * 20, 10], [48 + s * 24, -2]], 3); k.curva('#d8c8a8', [[48 + s * 18, 12], [48 + s * 30, 8]], 2.5); k.curva('#d8c8a8', [[48 + s * 22, 4], [48 + s * 32, -2]], 2); } }, '#3a2a1a');
    L.parte((k) => { hombros(k, '#6a5a4a', 32, 26); k.poly('#8a7a6a', [[18, 96], [30, 72], [66, 72], [78, 96]]); for (let i = 0; i < 8; i++) k.poly('#a89a88', [[20 + i * 8, 76], [24 + i * 8, 70], [28 + i * 8, 76]]); });
    L.parte((k) => { k.elip('#7a7a8a', 48, 40, 14, 14); k.poly('#7a7a8a', [[40, 42], [44, 64], [52, 64], [56, 42]]); for (const s of [-1, 1]) k.poly('#7a7a8a', [[48 + s * 8, 30], [48 + s * 16, 16], [48 + s * 15, 34]]); k.elip('#b8b8c4', 48, 58, 5, 5); });
    const d = L.det; ojoBrillante(d, 40, 38, '#7fe0ff', 4, 2); ojoBrillante(d, 52, 38, '#7fe0ff', 4, 2); d.R('#1a1a24', 46, 62, 4, 3);
    d.R('#4ab8ff', 38, 44, 1, 6); d.R('#4ab8ff', 57, 44, 1, 6); d.R('#4ab8ff', 47, 28, 2, 6); d.R('#4ab8ff', 30, 80, 6, 1); d.R('#4ab8ff', 60, 80, 6, 1);
  } },
  aurumna: { fondo: ['#7a3aa8', '#140820'], deco: 'monedas', f: (L) => {
    L.parte((k) => { hombros(k, '#6a2a9a', 30, 26); k.R('#ffd040', 30, 74, 36, 4); for (let i = 0; i < 7; i++) k.elip(i % 2 ? '#ff4a6a' : '#4ad8ff', 34 + i * 5, 80, 2, 2); });
    L.parte((k) => cara(k, '#e8b848', 48, 42, 11, 13));
    L.parte((k) => { k.poly('#2a1a3a', [[35, 54], [36, 28], [48, 22], [60, 28], [61, 54], [57, 36], [48, 32], [39, 36]]); });
    L.parte((k) => corona(k, '#ffd040', 48, 20, 22, 5, 9), '#6a4a0a');
    const d = L.det; ojo(d, 41, 42, '#8a2aa8'); ojo(d, 51, 42, '#8a2aa8'); boca(d, '#a82a4a', 48, 50, 5); d.R('#ff4a6a', 47, 23, 2, 2); d.R('#ffffff', 47, 46, 1, 1);
    for (const x of [36, 59]) { d.R('#ffd040', x, 48, 1, 4); d.elip('#4ad8ff', x + 0.5, 53, 1.5, 1.5); }
  } },
  ennis: { fondo: ['#8a7a6a', '#1a140e'], deco: 'humo', f: (L) => {
    L.parte((k) => { hombros(k, '#8a6a4a', 32, 30); k.poly('#a8885a', [[30, 30], [48, 14], [66, 30], [64, 66], [32, 66]]); });
    L.parte((k) => { k.elip('#c8a070', 48, 44, 10, 12); });
    L.parte((k) => { for (const s of [-1, 1]) { k.elip('#c8a070', 48 + s * 18, 80, 8, 5); for (let i = 0; i < 4; i++) k.R('#c8a070', 48 + s * 18 - 6 + i * 3, 73, 2, 4); } });
    const d = L.det; d.R('#3a2a1a', 42, 42, 4, 2); d.R('#3a2a1a', 51, 42, 4, 2); d.R('#8a5a3a', 46, 51, 4, 1); d.R('#ffe8a0', 47, 34, 2, 2);
    for (const s of [-1, 1]) { d.elip('#ffe8a066', 48 + s * 18, 76, 6, 3); d.R('#ffffff', 48 + s * 18, 76, 1, 1); }
  } },
  nhul: { fondo: ['#5a2a8a', '#08040e'], deco: 'runas', f: (L) => {
    L.parte((k) => { for (let i = 0; i < 6; i++) k.curva('#3a1a5a', [[30 + i * 7, 70], [24 + i * 9, 84], [28 + i * 8, 96]], 4); });
    L.parte((k) => { k.poly('#7a3ab8', [[22, 96], [28, 40], [48, 10], [68, 40], [74, 96]]); for (let x = 28; x < 70; x += 6) k.R('#5a2a8a', x, 30, 2, 66); });
    const d = L.det; const ojos: [number, number, number][] = [[48, 34, 5], [38, 44, 3], [58, 44, 3], [44, 54, 2], [53, 56, 3], [34, 62, 2], [62, 62, 2], [48, 68, 3], [40, 76, 2], [57, 78, 2]];
    for (const [x, y, r] of ojos) { d.elip('#f4e8ff', x, y, r + 1, r * 0.7 + 0.5); d.elip('#c83aff', x, y, r * 0.6 + 0.4, r * 0.6 + 0.4); d.R('#000000', x, y - 1, 1, 2); }
    d.R('#ffe070', 46, 82, 4, 4); d.R('#7fe0ff', 30, 86, 3, 3); d.R('#7fe0ff', 64, 86, 3, 3);
  } },
  kragmor: { fondo: ['#a8140e', '#140202'], deco: 'llamas', f: (L) => {
    L.parte((k) => { for (const s of [-1, 1]) cuerno(k, '#2a1a1a', 48 + s * 10, 26, s, 1.5); }, '#000000');
    L.parte((k) => { hombros(k, '#2a1a1a', 36, 28); for (const s of [-1, 1]) k.poly('#4a3a3a', [[48 + s * 22, 70], [48 + s * 38, 66], [48 + s * 36, 82], [48 + s * 20, 80]]); for (const s of [-1, 1]) k.poly('#8a8a8a', [[48 + s * 30, 68], [48 + s * 34, 56], [48 + s * 34, 68]]); });
    L.parte((k) => { cara(k, '#c8281e', 48, 42, 13, 14); k.poly('#c8281e', [[36, 46], [48, 62], [60, 46]]); });
    const d = L.det; d.poly('#1a0000', [[38, 36], [46, 40], [38, 40]]); d.poly('#1a0000', [[58, 36], [50, 40], [58, 40]]); ojoBrillante(d, 40, 39, '#ffe040', 4, 1); ojoBrillante(d, 52, 39, '#ffe040', 4, 1);
    d.R('#2a0000', 41, 52, 14, 4); for (let i = 0; i < 4; i++) d.poly('#f4f0e0', [[42 + i * 4, 52], [43 + i * 4, 55], [44 + i * 4, 52]]); d.R('#2a0000', 44, 30, 8, 1); d.R('#2a0000', 47, 28, 2, 5);
  } },
  morvessa: { fondo: ['#4a2a6a', '#06040c'], deco: 'humo', f: (L) => {
    L.parte((k) => alasPluma(k, '#1a1a24', '#2a2a3a', 52, 1.05, 8), '#000000');
    L.parte((k) => { hombros(k, '#2a1a3a', 26, 28); k.poly('#4a2a6a', [[36, 70], [48, 96], [60, 70]]); });
    L.parte((k) => cara(k, '#d8d0e0', 48, 42, 10, 13));
    L.parte((k) => { k.poly('#1a1020', [[34, 64], [35, 28], [48, 20], [61, 28], [62, 64], [56, 36], [48, 30], [40, 36]]); });
    L.parte((k) => { for (let i = 0; i < 5; i++) k.poly('#2a2a3a', [[39 + i * 4, 22], [40 + i * 4, 12 - (i === 2 ? 6 : 0)], [42 + i * 4, 22]]); });
    const d = L.det; ojoBrillante(d, 41, 42, '#c83aff', 4, 2); ojoBrillante(d, 51, 42, '#c83aff', 4, 2); boca(d, '#5a1a4a', 48, 50, 4); d.R('#2a1a3a', 42, 45, 1, 3); d.R('#2a1a3a', 55, 45, 1, 3);
  } },
  lumiel: { fondo: ['#e8d8a0', '#2a2010'], deco: 'rayos', f: (L) => {
    L.parte((k) => alasPluma(k, '#f8f6f0', '#e8e0c8', 52, 1, 7), '#8a7a4a');
    L.parte((k) => { hombros(k, '#f4f0e8', 28, 26); k.R('#e8c84a', 46, 72, 4, 24); k.R('#e8c84a', 40, 80, 16, 3); });
    L.parte((k) => cara(k, '#f4dcc0', 48, 42, 10, 12));
    L.parte((k) => { k.poly('#ffe8a0', [[35, 58], [36, 30], [48, 24], [60, 30], [61, 58], [57, 36], [48, 31], [39, 36]]); });
    halo(L, 48, 20, 14, '#ffe070');
    const d = L.det; d.R('#6a5a3a', 41, 42, 4, 1); d.R('#6a5a3a', 51, 42, 4, 1); boca(d, '#c88a6a', 48, 49, 3);
  } },
  sylvaran: { fondo: ['#2a6a2a', '#040e04'], deco: 'hojas', f: (L) => {
    L.parte((k) => { for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = 30 + (i % 3) * 4; k.elip(i % 2 ? '#3a8a3a' : '#5aaa3a', 48 + Math.cos(a) * r, 40 + Math.sin(a) * r * 0.9, 8, 5, a); } }, '#0a2a0a');
    L.parte((k) => { hombros(k, '#5a3a1a', 32, 28); for (let x = 20; x < 78; x += 5) k.R('#3a2a12', x, 72, 2, 24); });
    L.parte((k) => { k.elip('#7a5a32', 48, 42, 15, 18); for (let y = 26; y < 60; y += 4) k.R('#5a3a1a', 36 + (y % 8), y, 2, 3); });
    const d = L.det; d.R('#1a0a00', 39, 38, 7, 4); d.R('#1a0a00', 51, 38, 7, 4); ojoBrillante(d, 41, 39, '#b8ff5a', 3, 2); ojoBrillante(d, 53, 39, '#b8ff5a', 3, 2);
    d.R('#1a0a00', 43, 50, 10, 3); for (const [x, y] of [[38, 30], [56, 28], [46, 58], [36, 52]] as Pt[]) d.R('#5aaa3a', x, y, 3, 2); d.R('#ff9ac8', 58, 52, 2, 2);
  } },
  marenhor: { fondo: ['#1a6aa8', '#020a1a'], deco: 'olas', f: (L) => {
    L.parte((k) => { hombros(k, '#2a8aa8', 32, 26); for (let i = 0; i < 6; i++) k.elip('#4ac8d8', 26 + i * 9, 86, 4, 3); });
    L.parte((k) => { k.elip('#3aa8c8', 48, 36, 14, 15); });
    L.parte((k) => { for (let i = 0; i < 7; i++) { const x = 37 + i * 3.7; k.curva(i % 2 ? '#2a8aa8' : '#3a98b8', [[x, 44], [x + (i - 3) * 1.5, 58], [x + (i - 3) * 3, 68], [x + (i - 3) * 2 + (i % 2 ? 3 : -3), 74]], 3.5); } });
    L.parte((k) => corona(k, '#f2e8c8', 48, 20, 20, 3, 10), '#3a5a6a');
    const d = L.det; ojoBrillante(d, 40, 34, '#ffe070', 5, 3); ojoBrillante(d, 52, 34, '#ffe070', 5, 3); d.R('#000000', 42, 35, 2, 1); d.R('#000000', 54, 35, 2, 1);
    for (let i = 0; i < 7; i++) d.R('#9af0ff', 37 + i * 3.7 + (i - 3) * 2, 64 + (i % 2) * 3, 1, 1);
  } },
  orvanthe: { fondo: ['#6a6a7a', '#0a0a10'], deco: 'runas', f: (L) => {
    L.parte((k) => { hombros(k, '#5a5a6a', 34, 28); k.R('#8a1a2a', 18, 78, 60, 18); k.R('#e8e0d0', 18, 76, 60, 3); for (let x = 20; x < 76; x += 4) k.R('#2a2a2a', x, 77, 2, 1); });
    L.parte((k) => cara(k, '#a8a098', 48, 42, 11, 13));
    L.parte((k) => { k.poly('#d8d8d0', [[38, 50], [58, 50], [56, 66], [48, 74], [40, 66]]); });
    L.parte((k) => corona(k, '#7a7a82', 48, 22, 24, 4, 10), '#1a1a20');
    const d = L.det; d.R('#e8e8e0', 39, 39, 7, 2); d.R('#e8e8e0', 51, 39, 7, 2); ojoBrillante(d, 41, 42, '#7fe0ff', 3, 1); ojoBrillante(d, 52, 42, '#7fe0ff', 3, 1);
    d.R('#4a4a4a', 46, 45, 4, 3); d.R('#3a3a40', 35, 32, 1, 10); d.R('#3a3a40', 60, 34, 1, 8); d.R('#7fe0ff', 47, 24, 2, 2);
  } },
  ruka: { fondo: ['#e8b82a', '#201404'], deco: 'flores', f: (L) => {
    L.parte((k) => { for (const s of [-1, 1]) { k.elip('#e8f4ff', 48 + s * 26, 36, 18, 9, s * -0.5); k.elip('#d8ecff', 48 + s * 22, 50, 13, 6, s * -0.2); } }, '#5a7a9a');
    L.parte((k) => { hombros(k, '#2a1a0a', 28, 26); for (let y = 76; y < 96; y += 7) k.R('#f2c230', 22, y, 52, 3); });
    L.parte((k) => { k.elip('#f2c230', 48, 42, 14, 14); k.R('#2a1a0a', 34, 46, 28, 3); });
    L.parte((k) => { for (const s of [-1, 1]) k.curva('#2a1a0a', [[48 + s * 5, 30], [48 + s * 10, 16], [48 + s * 16, 12]], 2); }, '#000000');
    const d = L.det; for (const s of [-1, 1]) { d.elip('#2a1a0a', 48 + s * 7, 40, 5, 6); d.R('#ffffff', 48 + s * 7 - 2, 37, 2, 2); }
    d.elip('#ffd040', 32, 12, 2, 2); d.elip('#ffd040', 64, 12, 2, 2); corona(d, '#ffd040', 48, 26, 12, 3, 5); d.R('#8a4a1a', 46, 50, 4, 2);
  } },
  engranel: { fondo: ['#2a7a6a', '#04100e'], deco: 'engranajes', f: (L) => {
    L.parte((k) => { hombros(k, '#a8783a', 32, 28); for (const s of [-1, 1]) k.elip('#c8963a', 48 + s * 26, 74, 8, 8); k.R('#6a4a1a', 40, 72, 16, 16); });
    L.parte((k) => { k.R('#c8963a', 34, 22, 28, 32); k.R('#a8783a', 36, 50, 24, 6); k.R('#8a5a2a', 44, 56, 8, 10); });
    L.parte((k) => { k.R('#5a3a1a', 44, 8, 8, 14); k.R('#3a3a3a', 42, 6, 12, 3); });
    const d = L.det; for (const s of [-1, 1]) { d.elip('#1a1a1a', 48 + s * 7, 34, 5, 5); d.elip('#7fffd0', 48 + s * 7, 34, 3, 3); d.R('#ffffff', 48 + s * 7 - 1, 33, 1, 1); }
    d.R('#1a1a1a', 40, 46, 16, 3); for (let x = 41; x < 56; x += 3) d.R('#7fffd0', x, 47, 1, 1); d.elip('#ff7a3a', 48, 80, 4, 4); d.R('#ffe070', 47, 79, 2, 2);
    d.g.fillStyle = '#ffffff55'; d.g.fillRect(44, 0, 4, 5); d.g.fillRect(49, 1, 3, 3);
    for (const [x, y] of [[36, 24], [58, 24], [36, 52], [58, 52]] as Pt[]) d.R('#e8c84a', x, y, 2, 2);
  } },
  gorr: { fondo: ['#5a7a4a', '#0a1008'], deco: 'hojas', f: (L) => {
    L.parte((k) => { k.elip('#5a6a3a', 48, 74, 44, 30); k.poly('#8a8a8a', [[22, 56], [36, 22], [44, 34], [52, 16], [62, 30], [74, 56]]); k.poly('#e8e8f0', [[48, 22], [52, 16], [56, 22]]); k.poly('#e8e8f0', [[33, 28], [36, 22], [39, 28]]); }, '#1a2010');
    L.parte((k) => { for (let i = 0; i < 6; i++) k.poly('#4a5a2a', [[22 + i * 10, 72], [27 + i * 10, 64], [32 + i * 10, 72], [27 + i * 10, 80]]); });
    L.parte((k) => { k.elip('#8aa85a', 48, 58, 14, 11); k.elip('#8aa85a', 48, 66, 10, 6); });
    const d = L.det; ojo(d, 40, 55, '#3a2a1a', '#ffffff', 4); ojo(d, 52, 55, '#3a2a1a', '#ffffff', 4); d.R('#3a4a1a', 42, 66, 12, 1); for (let i = 0; i < 4; i++) d.R('#3a8a3a', 30 + i * 12, 40 + (i % 2) * 6, 3, 2);
  } },
  elune: { fondo: ['#a88ad8', '#140e24'], deco: 'flores', f: (L) => {
    L.parte((k) => { alasPluma(k, '#f0eaff', '#d8c8f8', 52, 1, 7); k.g.clearRect(70, 20, 30, 20); k.poly('#d8c8f8', [[72, 46], [88, 30], [80, 48]]); }, '#5a4a8a');
    L.parte((k) => { hombros(k, '#c8b0f0', 26, 26); k.poly('#f0eaff', [[38, 72], [48, 96], [58, 72]]); });
    L.parte((k) => cara(k, '#f4e4e8', 48, 42, 10, 12));
    L.parte((k) => { k.poly('#e8e0f8', [[34, 62], [36, 28], [48, 23], [60, 28], [62, 62], [57, 36], [48, 31], [39, 36]]); });
    halo(L, 48, 20, 12, '#d8c8ff');
    const d = L.det; d.R('#5a4a8a', 41, 42, 4, 1); d.R('#5a4a8a', 51, 42, 4, 1); d.R('#8ab8ff', 41, 44, 1, 3); boca(d, '#c88a9a', 48, 50, 3);
    d.R('#ffffff', 44, 76, 8, 5); d.R('#ffffff', 50, 74, 4, 3); d.R('#3a3a5a', 52, 75, 1, 1); // paloma en las manos
  } },
  ozzyrion: { fondo: ['#3a1a8a', '#04020e'], deco: 'estrellas', f: (L) => {
    L.parte((k) => { hombros(k, '#1a1048', 30, 26); for (let i = 0; i < 10; i++) k.R('#ffffff', 22 + i * 6, 78 + (i % 3) * 5, 1, 1); });
    L.parte((k) => { k.elip('#5a2ab8', 48, 40, 26, 26); k.elip('#a83ac8', 40, 32, 14, 12); k.elip('#ff7ad8', 56, 46, 10, 9); k.elip('#3a6ae8', 52, 26, 10, 8); }, '#0a0420');
    const d = L.det; const ojos: [number, number, number][] = [[48, 40, 6], [34, 30, 3], [62, 30, 3], [30, 46, 3], [66, 46, 3], [40, 54, 2.5], [56, 56, 2.5]];
    for (const [x, y, r] of ojos) { d.elip('#ffffff', x, y, r, r); d.elip('#ffd040', x, y, r * 0.6, r * 0.6); d.R('#000000', x - 0.5, y - r * 0.4, 1, r * 0.8); }
    for (let i = 0; i < 14; i++) d.R('#ffffff', 26 + ((i * 37) % 44), 18 + ((i * 23) % 44), 1, 1);
  } },
  fossarum: { fondo: ['#a87a3a', '#140a04'], deco: 'huesos', f: (L) => {
    L.parte((k) => { hombros(k, '#4a3a2a', 32, 24); for (let i = 0; i < 6; i++) k.R('#e8dcc0', 24 + i * 9, 76, 5, 20); });
    L.parte((k) => { k.poly('#e8dcc0', [[24, 42], [32, 26], [52, 20], [66, 28], [72, 44], [70, 56], [50, 62], [30, 58]]); k.poly('#e8dcc0', [[30, 56], [66, 56], [62, 68], [34, 68]]); }, '#3a2a1a');
    L.parte((k) => corona(k, '#e8902a', 50, 16, 22, 4, 8), '#5a2a0a');
    const d = L.det; d.elip('#1a0e06', 42, 38, 6, 5); d.elip('#1a0e06', 60, 40, 5, 4); ojoBrillante(d, 41, 37, '#ffb040', 3, 2); ojoBrillante(d, 59, 39, '#ffb040', 2, 2);
    d.R('#1a0e06', 28, 46, 4, 3); for (let i = 0; i < 8; i++) d.poly('#f4f0e0', [[34 + i * 4, 56], [35 + i * 4, 62], [36 + i * 4, 56]]); d.R('#3a2a1a', 32, 58, 34, 1);
    d.elip('#ffb040', 50, 15, 2, 2);
  } },
  // ---------------- mayores ----------------
  zarkhaal: { fondo: ['#e8401a', '#0a0000'], deco: 'llamas', f: (L) => {
    L.parte((k) => alasMurcielago(k, '#2a1012', 50), '#000000');
    L.parte((k) => { for (const s of [-1, 1]) { cuerno(k, '#3a2a2a', 48 + s * 9, 24, s, 1.3); cuerno(k, '#3a2a2a', 48 + s * 13, 32, s, 0.8); } }, '#000000');
    L.parte((k) => { hombros(k, '#1a1012', 34, 28); for (let i = 0; i < 7; i++) k.poly('#3a2024', [[24 + i * 8, 80], [28 + i * 8, 72], [32 + i * 8, 80]]); });
    L.parte((k) => { k.R('#2a1418', 40, 50, 16, 22); k.elip('#2a1418', 48, 38, 13, 13); k.poly('#2a1418', [[36, 38], [42, 64], [54, 64], [60, 38]]); });
    const d = L.det; ojoBrillante(d, 39, 36, '#ff5a10', 6, 2); ojoBrillante(d, 51, 36, '#ff5a10', 6, 2); d.R('#ffe040', 41, 36, 2, 1); d.R('#ffe040', 53, 36, 2, 1);
    for (let i = 0; i < 5; i++) d.R('#ff5a10', 42 + i * 3, 60, 1, 4); d.R('#ff8a2a', 40, 64, 16, 1); for (let i = 0; i < 6; i++) d.R('#ff5a10', 28 + i * 8, 74, 2, 2);
  } },
  ursanna: { fondo: ['#4a8a3a', '#081006'], deco: 'flores', f: (L) => {
    L.parte((k) => { k.elip('#6a4a2a', 48, 84, 42, 26); });
    L.parte((k) => { k.elip('#7a5a32', 48, 44, 20, 18); k.elip('#7a5a32', 30, 28, 7, 7); k.elip('#7a5a32', 66, 28, 7, 7); k.elip('#c8a070', 48, 54, 10, 7); });
    L.parte((k) => { for (const [x, y, c] of [[28, 22, '#ff7ab8'], [36, 26, '#ffffff'], [60, 24, '#ffd040'], [68, 22, '#ff7ab8'], [48, 24, '#c8a8ff'], [22, 70, '#ffd040'], [74, 72, '#ff7ab8']] as [number, number, string][]) k.elip(c, x, y, 3.5, 3.5); });
    const d = L.det; d.elip('#c88a5a', 30, 28, 3, 3); d.elip('#c88a5a', 66, 28, 3, 3); ojo(d, 39, 42, '#3a2a10'); ojo(d, 54, 42, '#3a2a10'); d.elip('#1a0a00', 48, 51, 3, 2); d.R('#6a3a1a', 47, 55, 2, 2);
    d.R('#3a8a3a', 34, 30, 3, 2); d.R('#3a8a3a', 58, 28, 3, 2);
  } },
  astrolabia: { fondo: ['#1a2a6a', '#02040e'], deco: 'estrellas', f: (L) => {
    L.parte((k) => { const g = k.g; g.lineWidth = 3; for (const [rx, ry, rot, c] of [[40, 12, 0.3, '#c8963a'], [38, 14, -0.5, '#e8c84a'], [42, 10, 1.4, '#a8783a']] as [number, number, number, string][]) { g.strokeStyle = c; g.beginPath(); g.ellipse(48, 42, rx, ry, rot, 0, Math.PI * 2); g.stroke(); } }, '#1a1004');
    L.parte((k) => { hombros(k, '#a8783a', 30, 24); k.elip('#1a2a6a', 48, 84, 10, 8); });
    L.parte((k) => { k.elip('#c8963a', 48, 40, 15, 16); k.elip('#1a2a6a', 48, 40, 10, 11); });
    const d = L.det; d.elip('#ffe070', 48, 40, 4, 4); d.R('#ffffff', 47, 38, 1, 1); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; d.R('#ffffff', 48 + Math.cos(a) * 8, 40 + Math.sin(a) * 8, 1, 1); }
    for (const [x, y, c] of [[14, 36, '#ff7a5a'], [84, 48, '#7fe0ff'], [30, 12, '#c8a8ff'], [70, 72, '#ffe070']] as [number, number, string][]) { d.elip(c, x, y, 3, 3); d.R('#ffffff', x - 1, y - 1, 1, 1); }
    d.elip('#7fe0ff', 48, 84, 3, 3);
  } },
  necrovar: { fondo: ['#2a8a4a', '#020a04'], deco: 'huesos', f: (L) => {
    L.parte((k) => { hombros(k, '#1a1a24', 34, 28); k.poly('#2a2a3a', [[14, 96], [20, 60], [32, 70], [48, 66], [64, 70], [76, 60], [82, 96]]); for (const s of [-1, 1]) k.elip('#d8d0c0', 48 + s * 24, 70, 6, 5); });
    L.parte((k) => { k.elip('#d8d0c0', 48, 38, 13, 14); k.poly('#d8d0c0', [[39, 46], [57, 46], [54, 58], [42, 58]]); });
    L.parte((k) => corona(k, '#5a5a6a', 48, 18, 24, 5, 12), '#0a0a10');
    const d = L.det; d.elip('#0a0a10', 42, 38, 4, 4); d.elip('#0a0a10', 54, 38, 4, 4); ojoBrillante(d, 41, 37, '#5aff7a', 2, 2); ojoBrillante(d, 53, 37, '#5aff7a', 2, 2);
    d.poly('#0a0a10', [[46, 45], [50, 45], [48, 49]]); for (let i = 0; i < 5; i++) d.R('#0a0a10', 42 + i * 3, 53, 1, 4); d.elip('#5aff7a88', 48, 80, 6, 6); d.elip('#aaffb8', 48, 80, 2, 3);
    for (const x of [38, 48, 58]) d.elip('#5aff7a', x, 15, 1.5, 1.5);
  } },
  mammorr: { fondo: ['#2a8a3a', '#040e04'], deco: 'monedas', f: (L) => {
    L.parte((k) => { k.elip('#c8a030', 48, 92, 46, 26); for (let i = 0; i < 9; i++) k.elip('#ffd040', 14 + i * 9, 76 + (i % 2) * 4, 4, 3); });
    L.parte((k) => { for (const s of [-1, 1]) cuerno(k, '#e8e0c8', 48 + s * 12, 30, s, 0.9); }, '#3a3020');
    L.parte((k) => { k.elip('#e8b83a', 48, 46, 22, 20); k.elip('#f2c860', 48, 56, 11, 8); for (const s of [-1, 1]) k.poly('#e8b83a', [[48 + s * 14, 30], [48 + s * 24, 20], [48 + s * 22, 36]]); });
    const d = L.det; d.elip('#5a3a0a', 44, 56, 2, 3); d.elip('#5a3a0a', 52, 56, 2, 3); ojoBrillante(d, 37, 42, '#3aff5a', 5, 2); ojoBrillante(d, 54, 42, '#3aff5a', 5, 2);
    d.R('#3a1a04', 38, 64, 20, 3); for (const x of [39, 55]) d.poly('#f4f0e0', [[x, 64], [x + 1, 58], [x + 2, 64]]); d.elip('#ffd040', 48, 68, 3, 3); d.R('#5a3a0a', 47, 67, 2, 2);
  } },
  seraphel: { fondo: ['#4a8ae8', '#040a1e'], deco: 'rayos', f: (L) => {
    L.parte((k) => { alasPluma(k, '#f8f8ff', '#d8e4ff', 34, 0.9, 5); alasPluma(k, '#eef2ff', '#c8d8ff', 58, 1.05, 6); alasPluma(k, '#f8f8ff', '#d8e4ff', 80, 0.8, 5); }, '#3a5a9a');
    L.parte((k) => { hombros(k, '#e8f0ff', 22, 26); k.R('#4a8ae8', 44, 72, 8, 24); });
    L.parte((k) => cara(k, '#f8e8d8', 48, 42, 9, 11));
    L.parte((k) => { k.poly('#fff4c8', [[37, 50], [38, 30], [48, 25], [58, 30], [59, 50], [56, 36], [48, 32], [40, 36]]); });
    halo(L, 48, 20, 15, '#ffffff');
    const d = L.det; ojoBrillante(d, 42, 41, '#7fc4ff', 3, 2); ojoBrillante(d, 51, 41, '#7fc4ff', 3, 2); boca(d, '#d89a8a', 48, 48, 3);
  } },
  ghultav: { fondo: ['#5a4a6a', '#08060c'], deco: 'humo', f: (L) => {
    L.parte((k) => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.curva('#8a8494', [[48 + s * 14, 70 + i * 6], [48 + s * (30 + i * 6), 58 + i * 8], [48 + s * (40 + i * 4), 80 + i * 6]], 2.5); });
    L.parte((k) => { k.poly('#8a8494', [[36, 96], [40, 64], [56, 64], [60, 96]]); for (let y = 66; y < 96; y += 4) k.R('#6a6474', 40, y, 16, 1); });
    L.parte((k) => { k.elip('#a8a2b0', 48, 32, 10, 24); k.R('#a8a2b0', 44, 50, 8, 16); });
    const d = L.det; d.elip('#0a060e', 44, 26, 3, 5); d.elip('#0a060e', 53, 26, 3, 5); ojoBrillante(d, 43, 27, '#c8a8ff', 2, 2); ojoBrillante(d, 52, 27, '#c8a8ff', 2, 2);
    d.R('#2a1a2a', 43, 44, 10, 1); for (let x = 44; x < 53; x += 2) d.R('#d8c8e8', x, 43, 1, 3); d.R('#5a4a6a', 47, 14, 2, 6);
  } },
  fenrakh: { fondo: ['#8a0a1a', '#0a0002'], deco: 'runas', f: (L) => {
    L.parte((k) => { hombros(k, '#1a1418', 36, 30); for (let i = 0; i < 9; i++) k.poly('#2a2028', [[14 + i * 9, 80], [18 + i * 9, 66], [22 + i * 9, 80]]); });
    L.parte((k) => { k.elip('#2a2028', 48, 40, 16, 15); k.poly('#2a2028', [[38, 40], [42, 66], [54, 66], [58, 40]]); for (const s of [-1, 1]) k.poly('#2a2028', [[48 + s * 6, 30], [48 + s * 20, 10], [48 + s * 17, 34]]); });
    const d = L.det; ojoBrillante(d, 38, 38, '#ff2a2a', 5, 2); ojoBrillante(d, 53, 38, '#ff2a2a', 5, 2);
    d.R('#5a0a10', 41, 58, 14, 8); for (let i = 0; i < 4; i++) { d.poly('#f4f0e0', [[42 + i * 3.5, 58], [43 + i * 3.5, 62], [44 + i * 3.5, 58]]); d.poly('#f4f0e0', [[42 + i * 3.5, 66], [43 + i * 3.5, 62], [44 + i * 3.5, 66]]); }
    d.R('#ff2a2a', 46, 66, 2, 4); d.R('#1a0a0a', 46, 50, 4, 3); d.R('#c81a2a', 36, 22, 1, 6); d.R('#c81a2a', 59, 22, 1, 6);
  } },
  haldor: { fondo: ['#c8883a', '#140c04'], deco: 'humo', f: (L) => {
    L.parte((k) => { hombros(k, '#6a4a2a', 34, 30); k.poly('#8a6a3a', [[24, 96], [26, 60], [48, 54], [70, 60], [72, 96]]); });
    L.parte((k) => { k.poly('#7a5a32', [[28, 64], [32, 30], [48, 12], [64, 30], [68, 64], [58, 46], [48, 40], [38, 46]]); }, '#1a0e04');
    L.parte((k) => { k.elip('#2a1a0e', 48, 44, 10, 11); });
    L.parte((k) => { k.R('#3a3a3a', 70, 60, 2, 10); k.R('#c8963a', 66, 68, 10, 14); k.R('#3a3a3a', 65, 66, 12, 2); }, '#1a1004');
    const d = L.det; ojoBrillante(d, 42, 43, '#7fc4ff', 3, 1); ojoBrillante(d, 51, 43, '#7fc4ff', 3, 1);
    d.elip('#ffe070', 71, 75, 3, 4); d.R('#ffffff', 70, 73, 1, 2); d.g.fillStyle = '#ffe07033'; d.g.beginPath(); d.g.arc(71, 75, 12, 0, Math.PI * 2); d.g.fill(); d.R('#2a6aa8', 36, 84, 24, 3);
  } },
  ythollo: { fondo: ['#4aa82a', '#020a02'], deco: 'estrellas', f: (L) => {
    L.parte((k) => { for (let i = 0; i < 8; i++) { const a = Math.PI * 0.15 + (i / 7) * Math.PI * 0.7, r1 = 18; k.curva(i % 2 ? '#2a4a2a' : '#3a5a32', [[48 + Math.cos(a) * r1, 44 + Math.sin(a) * r1], [48 + Math.cos(a) * 32 + (i % 2 ? 6 : -6), 44 + Math.sin(a) * 30], [48 + Math.cos(a) * 40, 50 + Math.sin(a) * 44]], 4); } });
    L.parte((k) => { k.elip('#3a5a32', 48, 40, 24, 22); }, '#0a1a04');
    L.parte((k) => { k.elip('#f4f8e0', 48, 40, 18, 14); }, '#1a2a0a');
    const d = L.det; d.elip('#8aff3a', 48, 40, 10, 10); d.elip('#2a8a0a', 48, 40, 7, 7); d.R('#000000', 46, 33, 4, 14); d.R('#ffffff', 42, 34, 3, 3);
    for (const [x, y] of [[30, 26], [66, 26], [24, 44], [72, 44]] as Pt[]) { d.elip('#f4f8e0', x, y, 2.5, 2); d.R('#8aff3a', x, y - 1, 1, 2); }
    d.g.fillStyle = '#8aff3a22'; d.g.beginPath(); d.g.arc(48, 40, 30, 0, Math.PI * 2); d.g.fill();
  } },
  jestreth: { fondo: ['#c81a3a', '#140208'], deco: 'monedas', f: (L) => {
    L.parte((k) => { hombros(k, '#c81a2a', 32, 26); for (let i = 0; i < 4; i++) k.R(i % 2 ? '#1a1a1a' : '#e8c84a', 18 + i * 15, 76, 15, 20); k.poly('#f4f0e0', [[26, 72], [48, 80], [70, 72], [66, 78], [48, 86], [30, 78]]); });
    L.parte((k) => { k.poly('#c81a2a', [[36, 30], [20, 10], [30, 34]]); k.poly('#e8c84a', [[48, 26], [48, 2], [54, 26]]); k.poly('#1a1a1a', [[60, 30], [78, 10], [66, 34]]); }, '#2a0004');
    L.parte((k) => { k.elip('#f4ece0', 48, 42, 12, 14); });
    const d = L.det; d.poly('#1a1a1a', [[38, 38], [46, 34], [46, 42]]); d.poly('#c81a2a', [[58, 38], [50, 34], [50, 42]]); ojoBrillante(d, 41, 38, '#ffe040', 3, 2); ojoBrillante(d, 52, 38, '#ffe040', 3, 2);
    d.curva('#1a0004', [[38, 48], [43, 53], [48, 54], [53, 53], [58, 48]], 2); d.R('#c81a2a', 45, 53, 6, 2); d.elip('#ffe040', 20, 10, 2, 2); d.elip('#ffe040', 78, 10, 2, 2); d.elip('#ffe040', 51, 2, 2, 2);
    d.R('#1a1a1a', 46, 30, 4, 2);
  } },
  helior: { fondo: ['#ffb02a', '#201002'], deco: 'rayos', f: (L) => {
    L.parte((k) => { for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; k.poly(i % 2 ? '#ffd040' : '#ff9a2a', [[48 + Math.cos(a - 0.12) * 24, 40 + Math.sin(a - 0.12) * 24], [48 + Math.cos(a) * 44, 40 + Math.sin(a) * 44], [48 + Math.cos(a + 0.12) * 24, 40 + Math.sin(a + 0.12) * 24]]); } }, '#6a3a04');
    L.parte((k) => { hombros(k, '#f8f0d8', 28, 22); k.R('#e8c84a', 30, 78, 36, 3); });
    L.parte((k) => { k.elip('#ffe8a0', 48, 40, 22, 22); });
    L.parte((k) => { cara(k, '#f8d8a8', 48, 42, 9, 11); k.elip('#e8c088', 31, 42, 6, 9); k.elip('#e8c088', 65, 42, 6, 9); });
    const d = L.det; d.R('#8a5a2a', 43, 41, 3, 1); d.R('#8a5a2a', 50, 41, 3, 1); boca(d, '#c87a5a', 48, 48, 3);
    d.R('#8a5a2a', 29, 41, 2, 1); d.R('#6a4a2a', 30, 47, 2, 1); d.R('#8a5a2a', 65, 41, 2, 1); d.R('#6a4a2a', 64, 47, 2, 1);
    d.elip('#ffffff', 48, 34, 2, 2);
  } },
};
// ---------------- fondo ----------------
function fondo(g: CanvasRenderingContext2D, c1: string, c2: string, deco: string, sem: number) {
  const gr = g.createRadialGradient(48, 40, 4, 48, 48, 70); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, N, N);
  // bandas para que el degradado se vea «pixel art»
  const im = g.getImageData(0, 0, N, N), d = im.data; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) d[i + j] = Math.round(d[i + j] / 18) * 18; g.putImageData(im, 0, 0);
  let s = sem; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const a = (col: string, al: number) => { g.globalAlpha = al; g.fillStyle = col; };
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(r() * N), y = Math.floor(r() * N);
    switch (deco) {
      case 'estrellas': a('#ffffff', 0.5 + r() * 0.5); g.fillRect(x, y, 1, 1); if (i % 6 === 0) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } break;
      case 'llamas': a('#ffd040', 0.25); g.fillRect(x, y, 1, 3 + Math.floor(r() * 4)); break;
      case 'hojas': a('#a8ff7a', 0.25); g.fillRect(x, y, 3, 2); g.fillRect(x + 1, y - 1, 1, 1); break;
      case 'olas': a('#9af0ff', 0.25); g.fillRect(x, y, 4, 1); g.fillRect(x + 4, y - 1, 2, 1); break;
      case 'engranajes': a('#e8c84a', 0.18); g.fillRect(x, y, 4, 4); g.fillRect(x - 1, y + 1, 6, 2); g.fillRect(x + 1, y - 1, 2, 6); break;
      case 'runas': a('#9ad0ff', 0.22); g.fillRect(x, y, 1, 5); g.fillRect(x, y, 3, 1); g.fillRect(x + 2, y + 2, 1, 3); break;
      case 'rayos': a('#ffffff', 0.12); g.save(); g.translate(48, 40); g.rotate(i / 26 * Math.PI * 2); g.fillRect(0, -1, 70, 2); g.restore(); break;
      case 'flores': a(['#ff9ac8', '#ffffff', '#ffe070'][i % 3], 0.35); g.fillRect(x, y, 2, 2); break;
      case 'monedas': a('#ffd040', 0.35); g.fillRect(x, y, 3, 3); a('#fff4b0', 0.4); g.fillRect(x, y, 1, 1); break;
      case 'huesos': a('#e8dcc0', 0.18); g.fillRect(x, y, 6, 1); g.fillRect(x - 1, y - 1, 2, 3); g.fillRect(x + 5, y - 1, 2, 3); break;
      case 'humo': a('#ffffff', 0.08); g.beginPath(); g.arc(x, y, 3 + r() * 6, 0, Math.PI * 2); g.fill(); break;
    }
  }
  g.globalAlpha = 1;
}
const cache = new Map<string, HTMLCanvasElement>();
/** Retrato del dios (96×96). */
export function retratoDios(id: string): HTMLCanvasElement {
  const ya = cache.get(id); if (ya) return ya;
  if (arteListo() && hayRetrato('dios:' + id)) { const a = document.createElement('canvas'); a.width = a.height = T; pintarRetrato(a.getContext('2d')!, 'dios:' + id); cache.set(id, a); return a; }
  const def = DIBUJO[id] ?? DIBUJO.axion, c = document.createElement('canvas'); c.width = N; c.height = N;
  const g = c.getContext('2d')!; g.imageSmoothingEnabled = false;
  fondo(g, def.fondo[0], def.fondo[1], def.deco, id.length * 7919 + id.charCodeAt(0));
  const det = new Capa();
  const L: Lienzo = { fig: g, det, parte: (f, contorno) => { const k = new Capa(); f(k); procesar(k, contorno); g.drawImage(k.c, 0, 0); } };
  def.f(L); g.drawImage(det.c, 0, 0);
  // marco
  g.fillStyle = '#00000055'; g.fillRect(0, 0, N, 1); g.fillRect(0, 0, 1, N);
  if (!hayRetrato('dios:' + id)) cache.set(id, c);
  return c;
}
export const DIOSES_DIBUJADOS = Object.keys(DIBUJO);
