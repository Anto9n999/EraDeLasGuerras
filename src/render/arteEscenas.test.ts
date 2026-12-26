import { describe, expect, it } from 'vitest';
import { escalaCine, TONOS_MADRE, tenirMadre } from './arteEscenas';
describe('escenas a pantalla completa (v0.99.435)', () => {
  it('llenan el ancho y casi todo el alto, a tamaños exactos de píxel, sin perder más de un 40 % de los lados', () => {
    for (const [W, H, dpr] of [[1920, 1080, 1], [1440, 800, 1], [1366, 768, 1], [1280, 720, 1], [2560, 1440, 1], [3840, 2160, 1], [390, 844, 3], [844, 390, 3], [1600, 900, 1.25]]) {
      const caja = Math.min(300, Math.max(176, H * 0.27)), k = escalaCine(W, H - caja, 576, 228, dpr);
      expect(576 * k, `${W}x${H}`).toBeGreaterThanOrEqual(W - 0.01); expect(Math.abs(k * Math.round(dpr) - Math.round(k * Math.round(dpr)))).toBeLessThan(1e-6);
      if (W > H && k > Math.ceil(W / 576)) expect(W / (576 * k)).toBeGreaterThanOrEqual(0.6 - 1e-6);
      if (W > 1000) expect(228 * k).toBeGreaterThan((H - caja) * 0.9);
    }
  });
});
describe('la madre del nacimiento, con su pelo y su piel (v0.99.501, H065)', () => {
  const pinta = (x: number, y: number, c: number[], pelo: string, piel: string) => { const w = 576, h = 228, d = new Uint8ClampedArray(w * h * 4), i = (y * w + x) * 4; d.set([...c, 255], i); tenirMadre(d, w, h, pelo, piel); return [...d.slice(i, i + 3)]; };
  it('tiñe la melena y la cara, y no toca la corona, el vestido ni al Rey', () => {
    const [pelo, piel] = TONOS_MADRE['corte:pueblo_b'];
    expect(Math.max(...pinta(150, 30, [240, 185, 70], pelo, piel))).toBeLessThan(80);
    const cara = pinta(175, 75, [255, 205, 175], pelo, piel); expect(cara).toEqual([0x94, 0x58, 0x3a]);
    for (const [x, y, c] of [[205, 45, [240, 185, 70]], [150, 150, [60, 130, 190]], [450, 60, [240, 200, 170]], [60, 40, [200, 150, 60]]] as [number, number, number[]][]) expect(pinta(x, y, c, pelo, piel), `${x},${y}`).toEqual(c);
  });
});
