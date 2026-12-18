// v0.99.212: pixel art de los 30 escudos (6 formas × 5 materiales). El blasón lleva el color del estandarte del Rey.
import { ESCUDO, MATS_ESCUDO, type FormaEscudo } from '../juego/equipoRey';

const O = '#241a10';
const cache = new Map<string, HTMLCanvasElement>();
/** ¿El píxel (x,y) de 16×16 está dentro de la forma? */
function dentro(f: FormaEscudo, x: number, y: number): boolean {
  const cx = 7.5;
  switch (f) {
    case 'broquel': return (x - cx) ** 2 + (y - 7.5) ** 2 <= 4.6 ** 2;
    case 'rodela': return (x - cx) ** 2 + (y - 7.5) ** 2 <= 6.6 ** 2;
    case 'cometa': { if (y < 1 || y > 15) return false; const w = y < 5 ? 5.5 + (y - 1) * 0.3 : 6.7 * Math.max(0, (15 - y) / 10); return Math.abs(x - cx) <= w; }
    case 'heraldico': { if (y < 1 || y > 14) return false; const w = y < 7 ? 6.5 : 6.5 * Math.sqrt(Math.max(0, 1 - ((y - 7) / 7.4) ** 2)); return Math.abs(x - cx) <= w; }
    case 'paves': return y >= 0 && y <= 15 && Math.abs(x - cx) <= (y < 2 ? 4.5 + y : 6);
    case 'torre': return y >= 0 && y <= 15 && Math.abs(x - cx) <= 7;
  }
}
export function spriteEscudo(id: string, emblema = '#b8322e'): HTMLCanvasElement {
  const k = id + emblema; let c = cache.get(k); if (c) return c;
  const e = ESCUDO[id]; c = document.createElement('canvas'); c.width = c.height = 16;
  if (!e) return c;
  const g = c.getContext('2d')!, M = MATS_ESCUDO[e.material], f = e.forma;
  const R = (col: string, x: number, y: number, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const borde = (x: number, y: number) => dentro(f, x, y) && (!dentro(f, x - 1, y) || !dentro(f, x + 1, y) || !dentro(f, x, y - 1) || !dentro(f, x, y + 1));
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (!dentro(f, x, y)) continue;
    const b = borde(x, y), b2 = !b && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => borde(x + dx, y + dy));
    R(b ? O : b2 ? M.borde : x < 7 ? M.luz : M.color, x, y);
  }
  // tablones en los de madera, blasón en los heráldicos y de cometa, umbo en los redondos, remaches en los grandes
  if (e.material === 'madera') for (let x = 4; x < 13; x += 3) for (let y = 0; y < 16; y++) if (dentro(f, x, y) && !borde(x, y) && dentro(f, x, y - 1) && dentro(f, x, y + 1)) R('#6a4020', x, y);
  if (f === 'heraldico' || f === 'cometa') { for (let y = 3; y < 12; y++) for (let x = 3; x < 13; x++) if (dentro(f, x, y) && !borde(x, y) && (x === 7 || x === 8 || y === 6)) R(emblema, x, y); }
  if (f === 'rodela' || f === 'broquel') { R(O, 6, 6, 4, 4); R(M.borde, 6, 6, 3, 3); R('#ffffff', 6, 6, 1, 1); }
  if (f === 'paves') { for (let y = 2; y < 14; y++) R(M.borde, 7, y, 2, 1); R(emblema, 4, 5, 2, 5); R(emblema, 10, 5, 2, 5); }
  if (f === 'torre') { for (const [x, y] of [[3, 2], [12, 2], [3, 13], [12, 13], [7, 7]]) { R(O, x, y, 2, 2); R('#e8e8f0', x, y, 1, 1); } R(emblema, 6, 3, 4, 3); }
  R('rgba(255,255,255,.55)', 4, 3, 1, 2);
  cache.set(k, c);
  return c;
}
const urls = new Map<string, string>();
export function imgEscudo(id: string, emblema?: string, tam = 32): string {
  const k = id + (emblema ?? ''); let u = urls.get(k);
  if (!u) { u = spriteEscudo(id, emblema).toDataURL(); urls.set(k, u); }
  return `<img src="${u}" alt="" style="width:${tam}px;height:${tam}px;image-rendering:pixelated">`;
}
