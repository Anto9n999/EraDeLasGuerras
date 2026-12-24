import { describe, it, expect } from 'vitest';
import * as M from '../mundo/mundo';
import * as E from './economia';

describe('cañones (v0.65)', () => {
  it('hay fondos de cañón en tierra seca con paredes a los lados, y las canteras rinden más', () => {
    let p: [number, number] | null = null;
    for (let y = 2000; y < 14000 && !p; y += 11) for (let x = 2000; x < 14000 && !p; x += 37) if (M.esCanon(x, y)) p = [x, y];
    expect(p).not.toBeNull();
    const [x, y] = p!, n = M.nivelEn(x, y);
    const pared = (xx: number, yy: number) => M.tipoEn(xx, yy) === M.T.ACANTILADO || M.nivelEn(xx, yy) >= n + 2;
    const lados = [[1, 0], [0, 1]].some(([ax, ay]) => [2, 3, 4, 5].some((d) => pared(x + ax * d, y + ay * d)) && [2, 3, 4, 5].some((d) => pared(x - ax * d, y - ay * d)));
    expect(lados).toBe(true);
    const f = E.factorTerreno('cantera', x - 1, y - 1, M.tipoEn);
    expect(f).toBeGreaterThan(0);
  }, 600000);
});
