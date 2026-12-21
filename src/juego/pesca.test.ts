import { describe, it, expect } from 'vitest';
import * as PS from './pesca';

describe('pesca del Rey (v0.99.358)', () => {
  it('36 peces y cada zona y agua tiene los suyos con la caña básica', () => {
    expect(PS.IDS_PECES.length).toBe(36);
    for (const z of [1, 2, 3, 4]) for (const a of ['rio', 'costa'] as PS.Agua[]) expect(PS.posibles(a, z, 1).length).toBeGreaterThan(0);
    expect(PS.posibles('hondo', 1, 1).length).toBeGreaterThan(0);
  });
  it('los legendarios necesitan buena caña y salen más con ella', () => {
    expect(PS.posibles('hondo', 2, 3)).not.toContain('pez_sirena');
    expect(PS.posibles('hondo', 2, 4)).toContain('pez_sirena');
    const cuenta = (n: number) => { let k = 0; for (let i = 0; i < 2000; i++) { const p = PS.elegir('hondo', 2, n, i / 2000); if (p && PS.PECES[p].rareza >= 3) k++; } return k; };
    expect(cuenta(4)).toBeGreaterThan(cuenta(3));
  });
  it('lance: espera, pica y se escapa si no tiras', () => {
    const l: PS.Lance = { x: 0, y: 0, agua: 'rio', fase: 'espera', t: PS.espera(1, 0), pez: null };
    expect(l.t).toBeCloseTo(2.5);
    expect(PS.avanzar(l, 1, 1, 1, () => 0.1)).toBeNull();
    expect(PS.avanzar(l, 2, 1, 1, () => 0.1)).toBe('pica');
    expect(l.pez).not.toBeNull();
    expect(PS.avanzar(l, 5, 1, 1, () => 0.1)).toBe('escapa');
  });
  it('mejor caña: antes y con más margen; extras solo fuera del río', () => {
    expect(PS.espera(4, 0.5)).toBeLessThan(PS.espera(1, 0.5));
    expect(PS.margen('trucha', 4)).toBeGreaterThan(PS.margen('trucha', 1));
    expect(PS.extra('rio', 0)).toBeNull();
    expect(PS.extra('costa', 0.01)).toBe('botella');
    expect(PS.extra('costa', 0.05)).toBe('perla');
  });
});
