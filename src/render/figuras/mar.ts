// FIGURAS: la fauna que asoma en el mar abierto (peces, delfines, tortugas, focas, ballenas, tiburones, serpientes y krakens jóvenes).
import { FICHAS, type Dib } from '../criaturas';
import * as ANM from '../animar';
import { al, an, anV } from '../hd';
import { figuraAnimal } from './indice';

/** [ficha, ancho en puntos del mapa, parte del cuerpo que queda bajo el agua] */
const MAR: Record<string, [string, () => Dib, number, number]> = {
  delfin: ['delfin', () => FICHAS.delfin, 15, 0.3], tortuga: ['tortuga', () => ({ ...FICHAS.tortuga, c1: '#3f7a4a', c2: '#9ab87a', c3: '#2a5236' }), 11, 0.35], foca: ['foca', () => FICHAS.foca, 13, 0.35], ballena: ['ballena', () => FICHAS.ballena, 36, 0.42], tiburon: ['tiburon', () => FICHAS.tiburon, 17, 0.55],
  serpiente: ['serpiente_mar', () => ({ ...FICHAS.serpiente, c1: '#2a8a6a', c2: '#a8dcae', c3: '#14523f', alto: 5, r: ['aleta-alta', 'cobra'] }), 26, 0.3], kraken: ['kraken', () => ({ ...FICHAS.pulpo, c1: '#9a2e54', c2: '#d87a8a', c3: '#ffe04a' }), 15, 0.38], peces: ['pez', () => FICHAS.salmon, 5, 0.2],
};
const hechas = new Map<string, HTMLCanvasElement[]>();
const figuraMar = (e: string) => { let f = hechas.get(e); if (!f) hechas.set(e, (f = figuraAnimal(MAR[e][0], MAR[e][1]()))); return f; };
/** Pinta un animal del mar a ras de agua: lo de arriba, entero; lo sumergido, velado, con su espuma. `k` = puntos del mapa a pantalla. */
export function pintarFaunaMar(g: CanvasRenderingContext2D, especie: string, x: number, y: number, k: number, dir: number, ms: number, fase: number) {
  const m = MAR[especie]; if (!m) return; const base = figuraMar(especie), uno = (X: number, Y: number, i: number, hundido: number) => {
    const c = ANM.fotograma(base, 'andar', Math.floor(i * 2) / 2 % 4), q = (m[2] * k) / anV(c), w = Math.round(an(c) * q), h = Math.round(al(c) * q), alto = alturaVisible(base[0]) * q, corte = Math.round(alto * hundido), px = Math.round(-w / 2), f = c.height / h, seco = Math.max(1, h - corte);
    g.save(); g.translate(Math.round(X), Math.round(Y)); if (dir < 0) g.scale(-1, 1); g.drawImage(c, 0, 0, c.width, seco * f, px, -seco, w, seco); if (corte > 0) { g.globalAlpha = 0.36; g.drawImage(c, 0, seco * f, c.width, corte * f, px, 0, w, corte); g.globalAlpha = 1; } g.restore();
  };
  const espuma = (X: number, Y: number, w: number) => { g.fillStyle = 'rgba(235,248,255,0.55)'; const u = Math.max(1, Math.round(k * 0.6)), z = Math.sin(ms / 400 + fase) * u; g.fillRect(Math.round(X - w / 2 - z), Math.round(Y), Math.round(w * 0.32), u); g.fillRect(Math.round(X + w * 0.2 + z), Math.round(Y), Math.round(w * 0.3), u); g.fillRect(Math.round(X - w * 0.12), Math.round(Y + u * 1.6), Math.round(w * 0.24), u); };
  if (especie === 'peces') { for (const [n, [u, v]] of ([[-6, -3], [0, -5], [5, -1], [-3, 2], [3, 4], [-9, 0]] as const).entries()) uno(x + (u + Math.sin(ms / 700 + fase + n * 0.4)) * k, y + v * k, ms / 160 + n, 0.45); return; }
  const salto = especie === 'delfin' ? Math.max(0, Math.sin(ms / 400 + fase)) * 6 * k : 0; uno(x, y - salto, ms / (especie === 'ballena' ? 420 : 200) + fase, salto > k ? 0 : m[3]); espuma(x, y, m[2] * k * (salto > k ? 0.5 : 0.9));
}
const altos = new WeakMap<HTMLCanvasElement, number>();
function alturaVisible(c: HTMLCanvasElement) { let h = altos.get(c); if (h === undefined) { const D = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; let y0 = c.height; for (let n = 3; n < D.length; n += 4) if (D[n]) { y0 = Math.floor(n / 4 / c.width); break; } h = ((c.height - y0) * al(c)) / c.height; altos.set(c, h); } return h; }
