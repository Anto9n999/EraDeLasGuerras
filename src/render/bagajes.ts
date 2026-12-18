// v0.99.216 — dibujos pixel art de los BAGAJES (transportes de víveres de las compañías): vista de lado, 2 fotogramas
// (patas o ruedas). Tamaño de dibujo 44×28, con contorno, luces y sombras (v0.99.217: más currados).
import type { IdBagaje } from '../juego/bagajes';

type R = (x: number, y: number, w: number, h: number, c: string) => void;
const W = 44, Hh = 28;
/** caja con luz arriba/izquierda y sombra abajo/derecha */
const caja = (r: R, x: number, y: number, w: number, h: number, m: string, l: string, d: string) => { r(x, y, w, h, m); r(x, y, w, 1, l); r(x, y, 1, h, l); r(x, y + h - 1, w, 1, d); r(x + w - 1, y + 1, 1, h - 1, d); };
/** rueda de radios que gira con el fotograma */
const rueda = (r: R, cx: number, cy: number, rad: number, fr: number, llanta = '#2a1e14', cubo = '#8a6a3a', fondo = '#5a4030') => {
  for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) { const d = Math.hypot(x, y); if (d <= rad + 0.3) r(cx + x, cy + y, 1, 1, d > rad - 1.2 ? llanta : fondo); }
  const a0 = fr ? Math.PI / 4 : 0; for (let k = 0; k < 4; k++) { const a = a0 + (k * Math.PI) / 4; for (let t = -rad + 1; t <= rad - 1; t++) r(cx + Math.round(Math.cos(a) * t), cy + Math.round(Math.sin(a) * t), 1, 1, cubo); }
  r(cx - 1, cy - 1, 3, 3, llanta); r(cx, cy, 1, 1, cubo); r(cx - rad + 1, cy - rad + 2, 1, 2, '#ffffff30');
};
/** cuadrúpedo de lado: cuerpo, cuello, cabeza y 4 patas que se mueven */
function bestia(r: R, x: number, y: number, fr: number, o: { m: string; l: string; d: string; largo: number; alto: number; cuello?: number; cuernos?: string; orejas?: boolean; crin?: string; cola?: string; pezuna?: string }) {
  const { m, l, d, largo: L, alto: A } = o, pz = o.pezuna ?? '#2a1e14', pt = A + 1;
  const pa = (px: number, adelante: boolean) => { const s = (adelante ? fr : 1 - fr) ? 1 : -1; r(px, y + A - 1, 2, 2, d); r(px + (s > 0 ? 1 : 0), y + A + 1, 2, pt - 2, d); r(px + (s > 0 ? 1 : 0), y + A + pt - 1, 2, 1, pz); };
  pa(x + 1, false); pa(x + L - 4, true); // patas del fondo (más oscuras)
  r(x, y + 1, L, A, m); r(x + 1, y, L - 2, 1, m); r(x + 1, y, L - 2, 1, l); r(x, y + A, L, 1, d); r(x + 2, y + A - 1, L - 4, 1, d); // cuerpo
  r(x + 3, y + 2, L - 7, 1, l);
  pa(x + 3, true); pa(x + L - 2, false);
  const cu = o.cuello ?? 3, hx = x + L - 1, hy = y - cu;
  r(hx, hy + 1, 3, cu + 2, m); r(hx, hy + 1, 1, cu + 1, l); // cuello
  r(hx + 1, hy - 1, 6, 4, m); r(hx + 1, hy - 1, 5, 1, l); r(hx + 5, hy + 1, 2, 2, d); r(hx + 6, hy + 2, 1, 1, '#1a1210'); r(hx + 3, hy, 1, 1, '#120a06'); // cabeza, morro, ojo
  if (o.orejas) { r(hx + 1, hy - 4, 1, 3, m); r(hx + 2, hy - 4, 1, 3, d); }
  if (o.cuernos) { r(hx, hy - 2, 2, 1, o.cuernos); r(hx - 1, hy - 3, 1, 1, o.cuernos); r(hx + 3, hy - 2, 2, 1, o.cuernos); r(hx + 5, hy - 3, 1, 1, o.cuernos); }
  if (o.crin) { r(hx - 1, hy, 1, cu + 2, o.crin); r(hx, hy - 1, 1, 1, o.crin); }
  const cc = o.cola ?? d; r(x - 1, y + 1, 1, 2, cc); r(x - 2, y + 2, 1, 4, cc); r(x - 2, y + 6, 2, 1, cc);
}
/** fardo de lona atado */
const fardo = (r: R, x: number, y: number, w: number, h: number, m = '#c8b48a', l = '#e8d8b0', d = '#8a7650') => { caja(r, x, y, w, h, m, l, d); r(x + (w >> 1), y, 1, h, '#5a3a1a'); r(x, y + (h >> 1), w, 1, d); };
const DIB: Record<IdBagaje, (r: R, fr: number) => void> = {
  porteador: (r, fr) => { // mozo con un gran cuévano de mimbre a la espalda, bastón y sandalias
    const p = fr ? 1 : 0;
    // cuévano
    r(17, 4, 13, 15, '#6a4a22'); for (let y = 5; y < 18; y += 2) r(18, y, 11, 1, '#a07a40'); for (let x = 19; x < 29; x += 3) r(x, 5, 1, 13, '#8a6430'); r(17, 4, 13, 1, '#c89a58'); r(17, 18, 13, 1, '#4a3016');
    r(18, 1, 3, 3, '#4a8a2a'); r(19, 0, 1, 1, '#6ab040'); r(21, 2, 4, 2, '#c84a2a'); r(22, 1, 2, 1, '#e86a40'); r(25, 1, 4, 3, '#e0c070'); r(26, 0, 2, 1, '#f0e0a0'); // verduras, carne, pan
    // persona
    r(12, 5, 5, 5, '#d8a070'); r(12, 5, 5, 1, '#e8c090'); r(11, 4, 7, 2, '#5a3a1a'); r(10, 5, 9, 1, '#7a5a2a'); r(15, 7, 1, 1, '#1a1008'); // cabeza y sombrero de paja
    r(11, 10, 7, 8, '#8a4a2a'); r(11, 10, 7, 1, '#a86a3a'); r(17, 11, 1, 7, '#5a2a14'); r(11, 15, 7, 1, '#4a2a14'); r(16, 9, 2, 8, '#5a3a1a'); // túnica y correa
    r(9, 11, 2, 4, '#d8a070'); r(8, 14, 2, 2, '#d8a070'); // brazo al bastón
    r(12, 18, 2, 5 - p, '#d8a070'); r(15, 18, 2, 4 + p, '#d8a070'); r(11 + p, 23 - p, 3, 1, '#4a2a14'); r(15, 22 + p, 3, 1, '#4a2a14');
    r(7, 6, 1, 18, '#6a4a22'); r(7, 6, 1, 1, '#a07a40');
  },
  acemila: (r, fr) => { // mula parda con albarda, alforjas rojas con hebilla de latón y fardos atados
    bestia(r, 9, 11, fr, { m: '#7a5a3a', l: '#9a7a52', d: '#4a3422', largo: 22, alto: 8, cuello: 4, orejas: true, crin: '#3a2a1a', cola: '#3a2a1a' });
    r(12, 9, 16, 3, '#5a3a22'); r(12, 9, 16, 1, '#7a5a32'); // albarda
    fardo(r, 13, 3, 7, 6); fardo(r, 20, 4, 7, 5, '#a8b080', '#c8d0a0', '#6a7050');
    caja(r, 12, 12, 6, 7, '#8a2a22', '#b04a3a', '#5a1a14'); r(14, 14, 2, 2, '#e0b040'); caja(r, 22, 12, 6, 7, '#8a2a22', '#b04a3a', '#5a1a14'); r(24, 14, 2, 2, '#e0b040');
    r(30, 9, 3, 1, '#5a3a22'); r(34, 8, 1, 3, '#c8a040'); // cabezada
  },
  carro_bueyes: (r, fr) => { // carro de dos ruedas con toldo arqueado de lona y una yunta de buey
    // toldo
    r(2, 4, 18, 2, '#d8ccac'); r(1, 6, 20, 9, '#c8b898'); r(3, 3, 14, 1, '#e8dcc0'); for (let x = 4; x < 20; x += 5) r(x, 4, 1, 11, '#a89878'); r(1, 6, 20, 1, '#e8dcc0'); r(1, 14, 20, 1, '#8a7a5a');
    r(2, 8, 2, 5, '#3a2a1a'); r(3, 9, 1, 3, '#c8a060'); // boca del toldo con un saco
    caja(r, 0, 15, 22, 3, '#7a5230', '#9a7048', '#4a3018'); r(21, 16, 10, 1, '#5a3a1a'); r(29, 14, 3, 1, '#6a4a2a'); // caja y lanza al yugo
    rueda(r, 9, 20, 6, fr);
    bestia(r, 26, 12, fr, { m: '#8a6a4a', l: '#a8886a', d: '#5a4030', largo: 12, alto: 7, cuello: 1, cuernos: '#e8e0c8', cola: '#4a3020' });
    r(28, 11, 6, 2, '#5a3a1a'); r(28, 11, 6, 1, '#7a5a32'); // yugo
  },
  carreta_vapor: (r, fr) => { // locomóvil de caldera verde con flejes de latón, chimenea humeante y remolque de lona
    // remolque
    caja(r, 0, 9, 13, 9, '#8a7a5a', '#b0a07a', '#5a4a32'); r(1, 6, 11, 3, '#a89870'); r(2, 5, 9, 1, '#c8b890'); r(6, 6, 1, 11, '#5a4a32'); r(13, 15, 4, 1, '#3a3a3a');
    rueda(r, 6, 20, 4, fr, '#1e1e1e', '#6a6a6a', '#3a3a3a');
    // caldera
    r(15, 8, 17, 8, '#2e5a3a'); r(15, 8, 17, 2, '#4a8a5a'); r(15, 14, 17, 2, '#1e3a26'); for (const x of [18, 23, 28]) r(x, 8, 1, 8, '#c8a040'); r(31, 9, 2, 6, '#3a3a3a'); r(32, 11, 1, 2, '#e0b040');
    r(26, 2, 3, 6, '#2a2a2a'); r(25, 1, 5, 2, '#3a3a3a'); r(25, 1, 5, 1, '#c8a040'); // chimenea
    r(26 - fr, -1 + fr, 3, 2, '#c8c8c8a0'); r(24 + fr, -2, 2, 1, '#e8e8e8a0');
    // cabina del maquinista y asiento
    r(14, 4, 6, 4, '#5a4a3a'); r(14, 3, 7, 1, '#3a2a1a'); r(15, 5, 4, 2, '#a0c8d8'); r(15, 5, 1, 1, '#e0f0f8');
    r(33, 13, 4, 2, '#3a3a3a'); r(36, 14, 1, 1, '#f0e080'); // parachoques y farol
    rueda(r, 20, 18, 6, fr, '#1e1e1e', '#c8a040', '#3a3a2a'); rueda(r, 32, 20, 4, fr, '#1e1e1e', '#c8a040', '#3a3a2a');
  },
  camion: (r, fr) => { // camión de intendencia: caja con toldo de lona verde oliva, cabina chata, faro y cruz de intendencia
    r(0, 5, 26, 12, '#5a6a3a'); r(1, 4, 24, 1, '#7a8a52'); for (let x = 4; x < 26; x += 6) r(x, 4, 1, 13, '#4a5a2a'); r(0, 16, 26, 1, '#3a4a22'); r(1, 5, 1, 11, '#7a8a52');
    r(10, 8, 6, 6, '#e8e0c8'); r(12, 9, 2, 4, '#a83a2a'); r(11, 10, 4, 2, '#a83a2a'); // cruz de intendencia
    caja(r, 0, 17, 40, 3, '#3a3a34', '#5a5a50', '#1a1a18');
    caja(r, 27, 8, 10, 9, '#6a6a40', '#8a8a5a', '#3a3a22'); r(29, 9, 6, 4, '#a0c8d8'); r(29, 9, 2, 1, '#e0f0f8'); r(26, 9, 1, 8, '#2a2a20');
    caja(r, 37, 12, 5, 5, '#6a6a40', '#8a8a5a', '#3a3a22'); r(41, 13, 1, 2, '#f0e080'); r(38, 16, 4, 1, '#2a2a20'); r(40, 9, 1, 3, '#4a4a40'); // morro, faro y escape
    for (const cx of [6, 14, 33]) rueda(r, cx, 21, 4, fr, '#141414', '#7a7a7a', '#2a2a2a');
  },
  zepelin_repostador: (r, fr) => { // dirigible cisterna de latón: globo con costillas, timones de cola, góndola con hélice y la MANGUERA con su cesta de repostaje colgando hacia la compañía
    const o = fr ? 1 : 0;
    for (let y = 0; y < 11; y++) { const half = Math.round(Math.sqrt(1 - ((y - 5) / 5.6) ** 2) * 17); r(22 - half, y, half * 2, 1, y < 3 ? '#e0c890' : y < 7 ? '#c8a86a' : '#8a7040'); } // globo
    for (const x of [11, 17, 23, 29]) r(x, 1, 1, 9, '#8a6a3a'); r(6, 5, 32, 1, '#a07a40'); r(9, 2, 5, 1, '#f8ecc0'); // costillas y brillo
    r(2, 1, 4, 3, '#6a2a22'); r(2, 7, 4, 3, '#6a2a22'); r(1, 4, 5, 3, '#8a3a2a'); r(1, 5, 2, 1, '#c8a040'); // timones de cola
    r(30, 4, 5, 3, '#a83a2a'); r(31, 5, 3, 1, '#e8e0c8'); // escudo del reino en el morro
    r(15, 11, 1, 2, '#5a3a1a'); r(27, 11, 1, 2, '#5a3a1a'); caja(r, 14, 13, 16, 4, '#6a4a2a', '#8a6a3a', '#3a2418'); for (const x of [17, 21, 25]) r(x, 14, 2, 2, '#a0d0e8'); // cables y góndola
    r(30, 14, 1, 2, '#3a3a3a'); r(31, 13 + o, 1, 1, '#c8c8c8'); r(31, 16 - o, 1, 1, '#c8c8c8'); // hélice
    r(11, 14, 3, 2, '#c8a040'); r(11, 14, 3, 1, '#e8c860'); // carrete de la manguera
    const pts: [number, number][] = [[11, 16], [10, 17], [9, 18], [8 - o, 19], [7 - o, 20], [6 - o, 21], [5 - o, 22]];
    for (const [x, y] of pts) r(x, y, 1, 1, '#2a2a2a'); // manguera (se mece)
    r(2 - o, 22, 5, 1, '#c8a040'); r(2 - o, 23, 1, 2, '#c8a040'); r(6 - o, 23, 1, 2, '#c8a040'); r(3 - o, 23, 3, 2, '#5a4a3a'); r(3 - o, 25, 3, 1, '#c8a040'); r(4 - o, 23, 1, 1, '#e0c070'); // cesta de repostaje con víveres
  },
  trineo_perros: (r, fr) => { // trineo de patines curvos con fardos bajo piel y tres perros blancos de tiro; proa de piedra azul polar
    r(1, 11, 17, 4, '#7a5a3a'); r(1, 11, 17, 1, '#9a7a52'); r(1, 14, 17, 1, '#4a3422'); // caja
    fardo(r, 2, 5, 7, 6, '#d8d0c0', '#f0ece0', '#9a9080'); fardo(r, 9, 6, 7, 5, '#a8865a', '#c8a678', '#6a5030'); r(3, 4, 4, 1, '#8a6a4a'); // fardos y una piel
    r(0, 18, 22, 1, '#5a6a8a'); r(21, 17, 1, 1, '#5a6a8a'); r(22, 15, 1, 2, '#5a6a8a'); for (const x of [2, 8, 14]) r(x, 15, 1, 3, '#3a4a6a'); r(17, 9, 3, 6, '#3e4e78'); r(17, 9, 3, 1, '#6a7ab0'); r(0, 8, 1, 7, '#6a4a2a'); // patines, montantes, proa azul, asidero
    r(20, 13, 23, 1, '#3a2a1a');
    for (const [dx, f] of [[22, fr], [29, 1 - fr], [36, fr]] as [number, number][]) bestia(r, dx, 11, f, { m: '#e0e0e8', l: '#f8f8ff', d: '#9a9aa8', largo: 6, alto: 4, cuello: 1, orejas: true, cola: '#c8c8d0', pezuna: '#6a6a78' });
  },
  oruga_polar: (r, fr) => { // tractor de orugas de piedra azul y plata, caldera con manómetro, cabina con faro de éter y un trineo de carga detrás
    r(0, 9, 14, 6, '#8a7a5a'); r(0, 9, 14, 1, '#b0a07a'); fardo(r, 1, 4, 6, 5, '#d8d0c0', '#f0ece0', '#9a9080'); fardo(r, 7, 5, 6, 4); r(0, 15, 15, 1, '#5a6a8a'); r(14, 14, 1, 1, '#5a6a8a'); r(14, 12, 4, 1, '#3a3a4a');
    caja(r, 17, 6, 18, 9, '#3e4e78', '#6a7ab0', '#26304e'); for (const x of [20, 25, 30]) r(x, 7, 1, 7, '#c8ccd8'); r(28, 9, 3, 3, '#e8e8f0'); r(29, 10, 1, 1, '#c83a2a'); // caldera con flejes de plata y manómetro
    r(23, 0, 3, 6, '#2a2a3a'); r(22, 0, 5, 1, '#c8ccd8'); r(23 + fr, -1, 2, 1, '#e8e8f0a0');
    caja(r, 34, 4, 8, 11, '#3e4e78', '#6a7ab0', '#26304e'); r(36, 6, 4, 4, '#a0d0f0'); r(36, 6, 1, 1, '#e0f4ff'); r(41, 11, 2, 2, '#a0e0ff'); r(43, 11, 1, 2, '#a0e0ff60'); // cabina y faro de éter
    r(16, 15, 28, 8, '#1a1a22'); r(17, 16, 26, 6, '#3a3a48'); r(18, 15, 24, 1, '#4a4a58');
    for (let x = 17 + (fr ? 2 : 0); x < 43; x += 4) { r(x, 15, 2, 1, '#6a6a78'); r(x, 22, 2, 1, '#6a6a78'); }
    for (const cx of [20, 26, 32, 38]) { r(cx - 1, 17, 3, 3, '#8a8a98'); r(cx, 18, 1, 1, '#2a2a34'); }
  },
};
/** contorno oscuro de 1 px alrededor del dibujo (como el resto de sprites del juego) */
function contorno(g: CanvasRenderingContext2D) {
  const im = g.getImageData(0, 0, W, Hh), d = im.data, a = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < Hh && d[(y * W + x) * 4 + 3] > 140;
  const marca: number[] = [];
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) marca.push(x, y);
  g.fillStyle = '#1a120c'; for (let i = 0; i < marca.length; i += 2) g.fillRect(marca[i], marca[i + 1], 1, 1);
}
const cache = new Map<string, HTMLCanvasElement>();
/** Dibujo de un bagaje (fotograma 0 o 1). */
export function spriteBagaje(id: IdBagaje, fr = 0): HTMLCanvasElement {
  const k = `${id}:${fr}`; let c = cache.get(k);
  if (!c) {
    c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d')!;
    const r: R = (x, y, w, h, col) => { if (w > 0 && h > 0) { g.fillStyle = col; g.fillRect(x, y, w, h); } };
    DIB[id](r, fr); contorno(g); r(4, Hh - 2, W - 8, 2, '#0002'); cache.set(k, c);
  }
  return c;
}
const urls = new Map<IdBagaje, string>();
/** <img> pixel art del bagaje para los paneles. */
export function imgBagaje(id: IdBagaje, alto = 24): string {
  let u = urls.get(id); if (!u) { u = spriteBagaje(id, 0).toDataURL(); urls.set(id, u); }
  return `<img class="pix" src="${u}" width="${Math.round((alto * W) / Hh)}" height="${alto}" alt="">`;
}
