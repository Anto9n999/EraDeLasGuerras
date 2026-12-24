import { describe, it, expect } from 'vitest';
import * as M from '../mundo/mundo';
import * as E from './economia';

describe('deltas (v0.63)', () => {
  it('hay tierra de delta donde los ríos llegan al mar, y las granjas rinden más', () => {
    let p: [number, number] | null = null;
    for (let y = 3000; y < 9000 && !p; y += 3) for (let x = 3000; x < 9000 && !p; x += 23) if (M.tipoEn(x, y) === M.T.RIO && M.esDelta(x + 2, y)) p = [x + 2, y];
    expect(p).not.toBeNull();
    const [x, y] = p!;
    expect(M.esAgua(M.tipoEn(x, y))).toBe(false);
    const conDelta = E.factorTerreno('granja', x - 1, y - 1, M.tipoEn);
    expect(conDelta).toBeGreaterThanOrEqual(0.4 * 1.3); // el mínimo de una granja, con el bono del delta
    expect(conDelta / 1.3).toBeLessThanOrEqual(1.2 + 1e-9); // y sin el bono no pasaría del máximo normal
  }, 600000);
  it('lejos del mar no hay delta', () => {
    expect(M.esDelta(...M.inicio())).toBe(false);
  });
});
