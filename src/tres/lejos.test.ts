import { describe, expect, it } from 'vitest';
import { pasoPara, pixeles } from './lejos';
describe('vista 3D de lejos', () => {
  it('al alejarse, los píxeles por casilla bajan siempre y sin saltos', () => { let a = pixeles(20); for (let s = 20; s > 0.05; s *= 0.97) { const b = pixeles(s); expect(b).toBeLessThanOrEqual(a); expect(b).toBeGreaterThan(a * 0.9); a = b; } expect(pixeles(0.5)).toBe(0.5); });
  it('la cuadrícula elegida siempre abarca la pantalla y no más de lo necesario', () => { for (const [W, H] of [[1920, 1080], [1300, 860], [800, 1700]]) for (const s of [19, 9, 3, 1, 0.3, 0.1]) { const k = pixeles(s), p = pasoPara(W, H, k, 0.6, 768), l = Math.hypot(W, H / Math.sin(0.6)) / k; expect(768 * p).toBeGreaterThan(l); if (p > 1) expect(768 * p * 0.37).toBeLessThan(l + 24); } });
});
