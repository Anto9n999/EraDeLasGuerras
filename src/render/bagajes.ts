// v0.99.216 — dibujos pixel art de los BAGAJES (transportes de víveres de las compañías): vista de lado, 2 fotogramas
// (patas o ruedas). Tamaño de dibujo 32×20.
import type { IdBagaje } from '../juego/bagajes';

type R = (x: number, y: number, w: number, h: number, c: string) => void;
const W = 32, Hh = 20;
const rueda = (r: R, x: number, y: number, d: number, fr: number, c = '#3a2a1a', m = '#8a6a3a') => { r(x, y, d, d, c); r(x + 1, y + 1, d - 2, d - 2, m); r(x + (d >> 1) - (fr ? 0 : 1), y + 1, 1, d - 2, c); r(x + 1, y + (d >> 1) - (fr ? 1 : 0), d - 2, 1, c); };
const patas = (r: R, x: number, y: number, fr: number, c: string, sep = 6) => { const a = fr ? 1 : 0; r(x + a, y, 1, 4, c); r(x + 2 - a, y, 1, 4, c); r(x + sep + a, y, 1, 4, c); r(x + sep + 2 - a, y, 1, 4, c); };
const DIB: Record<IdBagaje, (r: R, fr: number) => void> = {
  porteador: (r, fr) => { // mozo con cesto enorme a la espalda y bastón
    r(13, 1, 9, 9, '#6a4a22'); r(14, 2, 7, 7, '#a07a40'); r(14, 4, 7, 1, '#6a4a22'); r(14, 6, 7, 1, '#6a4a22'); r(15, 0, 2, 2, '#4a8a2a'); r(18, 0, 3, 2, '#c84a2a'); // cesto con verdura
    r(10, 3, 4, 4, '#e0b080'); r(10, 2, 4, 2, '#3a2a1a'); r(9, 7, 5, 6, '#8a5a2a'); r(9, 7, 5, 1, '#6a3a1a');
    r(10, 13, 1, 5 - fr, '#3a2a1a'); r(12, 13, 1, 4 + fr, '#3a2a1a'); r(7, 6, 1, 13, '#5a3a1a'); r(8, 9, 1, 1, '#e0b080');
  },
  acemila: (r, fr) => { // mula con alforjas y fardos
    r(6, 7, 18, 7, '#7a5a3a'); r(6, 7, 18, 1, '#9a7a52'); r(23, 4, 3, 5, '#7a5a3a'); r(25, 3, 5, 4, '#7a5a3a'); r(28, 5, 2, 2, '#4a3a2a'); r(25, 1, 1, 3, '#5a4a32'); r(27, 1, 1, 3, '#5a4a32'); r(27, 4, 1, 1, '#000');
    r(4, 8, 2, 5, '#4a3a2a'); r(9, 4, 12, 4, '#c8a060'); r(9, 4, 12, 1, '#e0c080'); r(10, 8, 4, 5, '#8a3a2a'); r(16, 8, 4, 5, '#8a3a2a'); r(11, 9, 2, 1, '#c8a040'); r(17, 9, 2, 1, '#c8a040');
    patas(r, 8, 14, fr, '#4a3a2a', 11);
  },
  carro_bueyes: (r, fr) => { // buey delante, carro de dos ruedas con toldo de tela
    r(1, 4, 14, 8, '#c8b898'); r(1, 4, 14, 1, '#e8dcc0'); r(1, 11, 14, 1, '#5a4a32'); for (let i = 2; i < 15; i += 4) r(i, 4, 1, 8, '#a89878'); r(0, 11, 16, 2, '#6a4a2a');
    rueda(r, 4, 11, 7, fr); r(15, 12, 6, 1, '#5a3a1a');
    r(19, 8, 10, 6, '#6a5040'); r(27, 6, 4, 5, '#6a5040'); r(30, 8, 1, 2, '#3a2a1a'); r(27, 4, 1, 2, '#e8e0c8'); r(30, 4, 1, 2, '#e8e0c8'); r(19, 8, 10, 1, '#8a7060');
    patas(r, 20, 14, fr, '#3a2a1a', 6);
  },
  carreta_vapor: (r, fr) => { // locomóvil de caldera verde y latón con remolque de lona
    r(0, 6, 11, 7, '#8a7a5a'); r(0, 6, 11, 1, '#b0a07a'); r(0, 12, 11, 1, '#4a3a2a'); rueda(r, 2, 12, 6, fr, '#2a2a2a', '#5a5a5a'); r(11, 11, 3, 1, '#3a3a3a');
    r(13, 6, 13, 6, '#2e5a3a'); r(13, 6, 13, 1, '#4a8a5a'); r(14, 8, 11, 1, '#c8a040'); r(14, 10, 11, 1, '#c8a040'); r(22, 1, 3, 5, '#2a2a2a'); r(21, 0, 5, 1, '#3a3a3a');
r(25, 5, 5, 7, '#5a4a3a'); r(26, 6, 3, 3, '#a0c8d8');
    rueda(r, 14, 11, 8, fr, '#2a2a2a', '#c8a040'); rueda(r, 24, 13, 6, fr, '#2a2a2a', '#c8a040');
  },
  camion: (r, fr) => { // camión con caja cubierta de lona y cabina
    r(0, 3, 20, 10, '#5a6a3a'); r(0, 3, 20, 1, '#7a8a52'); for (let i = 3; i < 20; i += 5) r(i, 3, 1, 10, '#4a5a2a'); r(0, 13, 31, 2, '#2a2a2a');
    r(20, 6, 9, 7, '#6a5a3a'); r(21, 7, 5, 3, '#a0c8d8'); r(28, 9, 3, 4, '#6a5a3a'); r(30, 10, 1, 1, '#f0e080'); r(20, 6, 9, 1, '#8a7a52');
    rueda(r, 3, 13, 6, fr, '#1a1a1a', '#4a4a4a'); rueda(r, 10, 13, 6, fr, '#1a1a1a', '#4a4a4a'); rueda(r, 23, 13, 6, fr, '#1a1a1a', '#4a4a4a');
  },
  barcaza_eter: (r, fr) => { // plataforma flotante sobre cristales de éter, con cajas y barandilla de latón
    const y = fr ? 1 : 0;
    r(3, 9 + y, 26, 4, '#5a3a2a'); r(3, 9 + y, 26, 1, '#8a6040'); r(1, 10 + y, 2, 2, '#5a3a2a'); r(29, 10 + y, 2, 2, '#5a3a2a');
    r(5, 4 + y, 6, 5, '#a07a40'); r(5, 4 + y, 6, 1, '#c8a060'); r(12, 5 + y, 5, 4, '#a07a40'); r(18, 3 + y, 7, 6, '#7a8a9a'); r(19, 4 + y, 5, 1, '#c8a040');
    r(3, 7 + y, 1, 2, '#c8a040'); r(28, 7 + y, 1, 2, '#c8a040'); r(3, 7 + y, 26, 1, '#c8a040');
    for (const cx of [6, 15, 24]) { r(cx, 13 + y, 3, 3, '#9a5ad8'); r(cx + 1, 14 + y, 1, 3, '#e0b0ff'); r(cx - 1, 17 + y, 5, 1, fr ? '#9a5ad855' : '#9a5ad833'); }
  },
  trineo_perros: (r, fr) => { // trineo de patines con fardos y dos perros de tiro (piedra azul en la proa: es de la época polar)
    r(0, 8, 15, 4, '#7a5a3a'); r(0, 8, 15, 1, '#9a7a52'); r(1, 4, 12, 4, '#c8c0a8'); r(1, 4, 12, 1, '#e8e0d0'); r(4, 4, 1, 4, '#8a8070'); r(9, 4, 1, 4, '#8a8070');
    r(0, 13, 18, 1, '#5a6a8a'); r(17, 12, 2, 1, '#5a6a8a'); r(0, 12, 1, 1, '#3a4a6a'); r(5, 12, 1, 1, '#3a4a6a'); r(11, 12, 1, 1, '#3a4a6a'); r(14, 7, 2, 5, '#4a5a7a');
    r(16, 9, 15, 1, '#3a2a1a');
    for (const dx of [17, 24]) { r(dx, 8, 6, 4, '#d8d8e0'); r(dx, 8, 6, 1, '#f0f0f8'); r(dx + 5, 6, 3, 3, '#d8d8e0'); r(dx + 7, 7, 1, 1, '#2a2a2a'); r(dx + 5, 5, 1, 1, '#a0a0b0'); r(dx - 1, 7, 1, 2, '#a0a0b0'); patas(r, dx, 12, fr, '#a0a0b0', 3); }
  },
  oruga_polar: (r, fr) => { // tractor de orugas de piedra azul y plata con caldera, arrastrando un trineo de carga
    r(0, 6, 12, 5, '#8a7a5a'); r(0, 6, 12, 1, '#b0a07a'); r(0, 11, 13, 1, '#5a6a8a'); r(12, 9, 3, 1, '#3a3a4a');
    r(14, 4, 14, 7, '#3e4e78'); r(14, 4, 14, 1, '#6a7ab0'); r(16, 6, 3, 2, '#a0d0f0'); r(21, 6, 6, 1, '#c8ccd8'); r(24, 0, 3, 4, '#2a2a3a'); r(23, 0, 5, 1, '#c8ccd8'); r(28, 7, 2, 4, '#3e4e78'); r(29, 8, 1, 1, '#a0e0ff');
    r(13, 11, 18, 6, '#2a2a34'); r(14, 12, 16, 4, '#4a4a58'); for (let i = 14 + (fr ? 1 : 0); i < 30; i += 3) r(i, 11, 1, 6, '#1a1a22'); r(15, 13, 2, 2, '#8a8a98'); r(27, 13, 2, 2, '#8a8a98');
  },
};
const cache = new Map<string, HTMLCanvasElement>();
/** Dibujo de un bagaje (fotograma 0 o 1). */
export function spriteBagaje(id: IdBagaje, fr = 0): HTMLCanvasElement {
  const k = `${id}:${fr}`; let c = cache.get(k);
  if (!c) {
    c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d')!;
    const r: R = (x, y, w, h, col) => { if (w > 0 && h > 0) { g.fillStyle = col; g.fillRect(x, y, w, h); } };
    r(3, 18, 26, 2, '#0003'); DIB[id](r, fr); cache.set(k, c);
  }
  return c;
}
const urls = new Map<IdBagaje, string>();
/** <img> pixel art del bagaje para los paneles. */
export function imgBagaje(id: IdBagaje, alto = 24): string {
  let u = urls.get(id); if (!u) { u = spriteBagaje(id, 0).toDataURL(); urls.set(id, u); }
  return `<img class="pix" src="${u}" width="${Math.round((alto * W) / Hh)}" height="${alto}" alt="">`;
}
