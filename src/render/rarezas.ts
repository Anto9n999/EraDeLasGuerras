// v0.99.363 — sprites de las rarezas del momento (12×10): una plantilla por forma, pintada con los colores de cada una.
import { RAREZAS, type IdRareza, type Forma } from '../juego/rarezas';

const ARTE: Record<Forma, string[]> = {
  polilla: ['            ', ' oo      oo ', 'oaao    oaao', 'oabaooooabao', 'oaaaobboaaao', ' oaaobboaao ', ' obao  oabo ', '  oo    oo  ', '            ', '            '],
  zorro: ['            ', '        o o ', '        oaao', 'oo     oaoao', 'aao oooaaaao', 'oaaoaaaaabo ', ' oaaaaaaao  ', ' oa oo oao  ', ' ob o  o bo ', ' oo    o oo '],
  sapo: ['            ', '            ', '   oo  oo   ', '  oaoooaoo  ', ' oaaaaaaaao ', 'oaabbbbbbaao', 'oaaaaaaaaaao', ' oaooooooao ', 'oao      oao', 'oo        oo'],
  ave: ['            ', 'oo      oo  ', 'oaoo  ooaaoo', ' oaao oaaobo', '  oaaoaaaoo ', '   oaaaaao  ', '    oaaao   ', '     obbo   ', '     o  o   ', '            '],
  lagartija: ['            ', '            ', '            ', '         oo ', 'ooo  oooaaoo', 'oaaooaabaaao', ' ooaaaaaaao ', '  oabababo  ', '  oo o oo   ', '            '],
  flor: ['   oo  oo   ', '  oaaooaao  ', '  oaabbaao  ', '   oabbao   ', '  oaaooaao  ', '   oo cc o  ', '  cc  c cc  ', '   cc c c   ', '     cc     ', '     cc     '],
};
const cache = new Map<string, HTMLCanvasElement>();
export function spriteRareza(id: IdRareza, esc = 1): HTMLCanvasElement {
  const k = id + esc; let c = cache.get(k); if (c) return c;
  const d = RAREZAS[id], pal: Record<string, string> = { o: '#1a1410', a: d.c1, b: d.c2, c: d.forma === 'flor' ? '#3a7a2a' : d.c2 };
  c = document.createElement('canvas'); c.width = 12 * esc; c.height = 10 * esc;
  const x = c.getContext('2d')!;
  ARTE[d.forma].forEach((f, j) => [...f].forEach((ch, i) => { const col = pal[ch]; if (col) { x.fillStyle = col; x.fillRect(i * esc, j * esc, esc, esc); } }));
  cache.set(k, c); return c;
}
