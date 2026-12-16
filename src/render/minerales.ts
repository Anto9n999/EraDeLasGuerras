// v0.99.23: aspecto propio de cada mineral (pixel art por código). Según su dureza (tier) cambia la forma:
//  0-1 rocas y carbones (estratos y trozos), 2-3 metales (vetas brillantes en la roca), 4-5 gemas (cristales facetados
//  que asoman de la roca), 6-9 minerales mágicos (racimos de cristal que brillan con halo). Cada uno con su color.
import { MINERALES } from '../juego/minerales';

const cache = new Map<string, HTMLCanvasElement>(), urls = new Map<string, string>();
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const tono = (h: string, f: number) => { const [r, g, b] = rgb(h); const m = (v: number) => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f))); return `rgb(${m(r)},${m(g)},${m(b)})`; };

/** Sprite de 16×16 del mineral (en el mapa, en la mochila y en los paneles). */
export function spriteMineral(id: string): HTMLCanvasElement {
  let c = cache.get(id);
  if (c) return c;
  const m = MINERALES[id], col = m?.color ?? '#8f8579', tier = m?.tier ?? 0, h = hash(id);
  c = document.createElement('canvas'); c.width = c.height = 16;
  const g = c.getContext('2d')!;
  const R = (cc: string, x: number, y: number, w = 1, hh = 1) => { g.fillStyle = cc; g.fillRect(x, y, w, hh); };
  const O = '#241d18';
  const roca = (base: string) => { // roca redondeada con luz arriba a la izquierda
    R(O, 2, 5, 12, 10); R(O, 1, 7, 14, 7); R(O, 4, 4, 8, 1);
    R(base, 2, 6, 12, 8); R(base, 4, 5, 8, 1); R(base, 1, 8, 1, 5); R(base, 14, 8, 1, 5); R(tono(base, 1.25), 3, 6, 5, 2); R(tono(base, 1.12), 2, 8, 3, 2); R(tono(base, 0.72), 10, 10, 4, 3); R(tono(base, 0.68), 2, 13, 12, 1);
  };
  if (tier <= 1) {
    const esCarbon = m?.rec === 'carbon';
    roca(esCarbon ? '#3a3432' : col);
    if (esCarbon) for (let i = 0; i < 5; i++) { const x = 3 + ((h >>> (i * 3)) % 9), y = 6 + ((h >>> (i * 5)) % 6); R('#16141a', x, y, 2, 2); R('#6a6a78', x, y, 1, 1); }
    else for (let y = 8; y < 14; y += 2) R(tono(col, 0.82), 2, y, 12, 1); // estratos
    if (!esCarbon && m?.rec !== 'piedra') for (let i = 0; i < 3; i++) R(tono(col, 1.4), 4 + ((h >>> (i * 4)) % 8), 7 + ((h >>> (i * 2)) % 5), 1, 1);
  } else if (tier <= 3) {
    roca('#7d746a');
    // vetas del metal que cruzan la roca, con brillo
    const y0 = 8 + (h % 3);
    for (let x = 3; x < 13; x++) { const y = y0 + Math.round(Math.sin((x + h) * 0.9) * 1.5); R(col, x, y, 1, 2); if (x % 3 === 0) R(tono(col, 1.5), x, y, 1, 1); }
    R(col, 5 + (h % 4), 11, 3, 2); R(tono(col, 1.6), 5 + (h % 4), 11, 1, 1);
    R('#ffffff', 6 + (h % 5), y0 - 1, 1, 1);
  } else if (tier <= 5) {
    roca('#6e665c');
    // 2-3 cristales facetados que asoman (cara clara a la izquierda, oscura a la derecha)
    const cristal = (x: number, base: number, alto: number) => {
      for (let i = 0; i < alto; i++) { const w = i < 2 ? 1 + i : 3; R(O, x - 1, base - i - 1, w + 2, 1); }
      for (let i = 0; i < alto; i++) { const w = i < 2 ? 1 + i : 3, yy = base - i; R(tono(col, 1.3), x, yy, 1, 1); if (w > 1) R(col, x + 1, yy, 1, 1); if (w > 2) R(tono(col, 0.65), x + 2, yy, 1, 1); }
      R('#ffffff', x, base - alto + 2, 1, 1);
    };
    cristal(4, 11, 5 + (h % 2)); cristal(8, 10, 7 + (h % 3)); if (h % 2) cristal(11, 12, 4);
  } else {
    // racimo mágico: cristales largos sobre roca oscura, con halo del color del mineral
    g.globalAlpha = 0.22; g.fillStyle = col; g.beginPath(); g.arc(8, 8, 7.5, 0, Math.PI * 2); g.fill(); g.globalAlpha = 0.35; g.beginPath(); g.arc(8, 8, 5, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    R(O, 3, 12, 10, 3); R('#3a3440', 4, 12, 8, 2);
    const aguja = (x: number, base: number, alto: number, dx: number) => { for (let i = 0; i < alto; i++) { const xx = x + Math.round(i * dx); R(O, xx - 1, base - i, 4, 1); } for (let i = 0; i < alto; i++) { const xx = x + Math.round(i * dx); R(tono(col, 1.35), xx, base - i, 1, 1); R(tono(col, 0.75), xx + 1, base - i, 1, 1); } R('#ffffff', x + Math.round((alto - 1) * dx), base - alto + 1, 1, 1); };
    aguja(7, 12, 10 + (h % 2), 0); aguja(4, 12, 6, -0.25); aguja(10, 12, 7, 0.3);
    if (tier >= 8) for (let i = 0; i < 3; i++) R('#ffffff', 2 + ((h >>> (i * 4)) % 12), 1 + ((h >>> (i * 3)) % 6), 1, 1); // destellos
  }
  cache.set(id, c);
  return c;
}
/** <img> del mineral para los paneles (en vez del emoji). */
export function imgMineral(id: string, tam = 16) {
  let u = urls.get(id);
  if (!u) { u = spriteMineral(id).toDataURL(); urls.set(id, u); }
  return `<img src="${u}" alt="" width="${tam}" height="${tam}" style="image-rendering:pixelated;vertical-align:middle">`;
}
