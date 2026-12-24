import { describe, it, expect } from 'vitest';
import * as M from '../mundo/mundo';

describe('mesetas (v0.64)', () => {
  it('hay mesetas: terreno alto y llano alrededor', () => {
    let p: [number, number] | null = null, vistas = 0;
    for (let y = 3000; y < 9000 && !p; y += 13) for (let x = 3000; x < 9000 && !p; x += 29) { vistas++; if (M.esMeseta(x, y)) p = [x, y]; }
    expect(p).not.toBeNull();
    const [x, y] = p!, n = M.nivelEn(x, y);
    expect(n).toBeGreaterThanOrEqual(2);
    for (const [dx, dy] of [[5, 0], [-5, 0], [0, 5], [0, -5], [3, 0]]) expect(M.nivelEn(x + dx, y + dy)).toBe(n);
    expect(M.esMeseta(x, y)).toBe(true); // cacheado igual
  }, 600000);
  it('el agua y lo bajo no son meseta', () => {
    const [ix, iy] = M.inicio();
    if (M.nivelEn(ix, iy) < 2) expect(M.esMeseta(ix, iy)).toBe(false);
    for (let i = 0; i < 50; i++) { const x = 3000 + i * 61, y = 4000 + i * 17; if (M.esAgua(M.tipoEn(x, y))) expect(M.esMeseta(x, y)).toBe(false); }
  });
});
