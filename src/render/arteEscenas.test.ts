import { describe, expect, it } from 'vitest';
import { escalaCine } from './arteEscenas';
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
