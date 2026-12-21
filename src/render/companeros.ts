// v0.99.360 — sprites pixel art de los compañeros del Rey (12×10, dos pasos). Letras = colores de la paleta de cada uno.
import type { IdComp } from '../juego/companero';

type Arte = { pal: Record<string, string>; f: [string[], string[]] };
const O = '#1a1410';
const ARTE: Record<IdComp, Arte> = {
  lobo: { pal: { o: O, a: '#7a7a80', b: '#b0b0b8', c: '#e8e8ea', e: '#e8c050' }, f: [
    ['            ', '         oo ', '        oaao', 'o      oabeo', 'ao ooooaaaao', ' oaaaaaabbo ', ' obbaaaaao  ', ' oa oo oao  ', ' oa o  o ao ', ' oo    o oo '],
    ['            ', '         oo ', '        oaao', 'o      oabeo', 'ao ooooaaaao', ' oaaaaaabbo ', ' obbaaaaao  ', '  oaooooa o ', '  o ao oa o ', '  o oo oo   ']] },
  zorro: { pal: { o: O, a: '#e8eef4', b: '#b8c8d8', e: '#3a3a4a' }, f: [
    ['            ', '        o o ', '        oaao', 'oo     oaeao', 'aao oooaaaao', 'oaaoaaaaabo ', ' oaaaaaaao  ', ' oa oo oao  ', ' ob o  o bo ', ' oo    o oo '],
    ['            ', '        o o ', '        oaao', 'oo     oaeao', 'aao oooaaaao', 'oaaoaaaaabo ', ' oaaaaaaao  ', '  oaooooa o ', '  o bo ob o ', '  o oo oo   ']] },
  halcon: { pal: { o: O, a: '#8a5a32', b: '#c8a070', c: '#f0e0c0', e: '#e8c050' }, f: [
    ['            ', 'oo      oo  ', 'oaoo  ooaaoo', ' oaao oaaeeo', '  oaaoabco o', '   oaaaacco ', '    oaaaco  ', '     oaao   ', '     oeeo   ', '     o  o   '],
    ['            ', '            ', '        oo  ', 'ooooo  oaaoo', 'oaaaaooaaeeo', ' ooaaaabco o', '    oaaacco ', '     oaao   ', '     oeeo   ', '     o  o   ']] },
  lagarto: { pal: { o: O, a: '#c8a048', b: '#8a6a2a', c: '#e8d080', e: '#1a1410' }, f: [
    ['            ', '            ', '            ', '         oo ', 'ooo  oooaaeo', 'oaaooaabaaao', ' ooaaaaaaao ', '  oabcbcbo  ', '  oo o oo   ', '            '],
    ['            ', '            ', '            ', '         oo ', 'ooo  oooaaeo', 'oaaooaabaaao', ' ooaaaaaaao ', '  obcbcbao  ', '   o oo oo  ', '            ']] },
  nutria: { pal: { o: O, a: '#6a4a2a', b: '#a87a4a', c: '#e8d0a8' }, f: [
    ['            ', '            ', '         oo ', '        oaao', 'oo     oaocb', 'aaooooooaccb', ' oaaaaaaaaco', '  oaaaaaao  ', '  oo o oo   ', '            '],
    ['            ', '            ', '         oo ', '        oaao', 'oo     oaocb', 'aaooooooaccb', ' oaaaaaaaaco', '  oaaaaaao  ', '   o oo oo  ', '            ']] },
  salamandra: { pal: { o: O, a: '#d84a1a', b: '#f0a030', c: '#1a1410', e: '#ffe070' }, f: [
    ['            ', '            ', '            ', '         oo ', 'oo   ooooaeo', 'boooaabaaaao', ' obaacaacaao', '  oaaaaaao  ', '  oo o  oo  ', '            '],
    ['            ', '            ', '            ', '         oo ', 'oo   ooooaeo', 'boooaabaaaao', ' obaacaacaao', '  oaaaaaao  ', '   o oo o   ', '            ']] },
  dragon: { pal: { o: O, a: '#3a8a5a', b: '#6ac88a', c: '#e8d070', e: '#ffe070', r: '#c8322e' }, f: [
    ['    o       ', '   oao   oo ', '  oaaao oaao', 'o oaabaooaeo', 'ao oaaaoaaao', ' oaaaaaaaarr', ' occaaaaao  ', ' oa oo oao  ', ' oa o  o ao ', ' oo    o oo '],
    ['            ', '  oooo   oo ', ' oaaaao oaao', 'o oaabaooaeo', 'ao oaaaoaaao', ' oaaaaaaaao ', ' occaaaaao  ', '  oaooooa o ', '  o ao oa o ', '  o oo oo   ']] },
  automata: { pal: { o: O, a: '#d8b040', b: '#8a6a20', c: '#f4e0a0', e: '#7fe0ff' }, f: [
    ['     o      ', '     o      ', '   ooooo    ', '   oeaeo    ', '   oaaao    ', '  oooooo o  ', '  obcacbo   ', '  oaaaaao   ', '   oo oo    ', '   oo oo    '],
    ['     o      ', '     o      ', '   ooooo    ', '   oaeao    ', '   oaaao    ', ' o oooooo   ', '  obcacbo   ', '  oaaaaao   ', '   oo  oo   ', '  oo    oo  ']] },
};
const cache = new Map<string, HTMLCanvasElement>();
/** Sprite del compañero (frame 0 o 1), mirando a la derecha. */
export function spriteComp(id: IdComp, frame: number): HTMLCanvasElement {
  const k = id + frame; let c = cache.get(k); if (c) return c;
  c = document.createElement('canvas'); c.width = 12; c.height = 10;
  const x = c.getContext('2d')!, a = ARTE[id];
  a.f[frame & 1].forEach((fila, j) => [...fila].forEach((ch, i) => { const col = a.pal[ch]; if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); } }));
  cache.set(k, c); return c;
}
