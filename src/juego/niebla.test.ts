import { describe, it, expect } from 'vitest';
import * as N from './niebla';

describe('niebla de guerra (v0.43)', () => {
  it('se descubren las zonas cercanas, no las lejanas, y solo una vez', () => {
    const v = new Set<number>();
    const nuevas = N.descubrir(v, 5000, 5000, N.VISTA.rey);
    expect(nuevas.length).toBeGreaterThan(3);
    expect(N.descubierta(v, 5000, 5000)).toBe(true);
    expect(N.descubierta(v, 5000 + 200, 5000)).toBe(false);
    expect(N.descubrir(v, 5000, 5000, N.VISTA.rey)).toEqual([]);
  });
  it('el explorador ve más que una tropa normal', () => {
    const a = new Set<number>(), b = new Set<number>();
    N.descubrir(a, 8016, 8016, N.VISTA.tropa); N.descubrir(b, 8016, 8016, N.VISTA.explorador);
    expect(b.size).toBeGreaterThan(a.size);
  });
  it('en los bordes del mundo no se sale', () => {
    const v = new Set<number>();
    N.descubrir(v, 0, 0, 100);
    for (const k of v) expect(k).toBeGreaterThanOrEqual(0);
  });
  it('se guarda comprimido y se recupera igual', () => {
    const v = new Set<number>();
    for (let i = 0; i < 50; i++) N.descubrir(v, 3000 + i * 40, 7000 + (i % 7) * 30, 30);
    const txt = N.codificar(v);
    expect(txt.length).toBeLessThan(v.size * 4);
    expect([...N.decodificar(txt)].sort()).toEqual([...v].sort());
    expect(N.decodificar('').size).toBe(0);
    expect(N.decodificar('zz,%%,-3').size).toBe(1);
  });
});
