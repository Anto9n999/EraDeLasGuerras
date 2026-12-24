import { describe, it, expect, afterEach } from 'vitest';
import * as FO from './fortalezas';
import * as HO from './hordas';
afterEach(() => HO.ponerCaidos([]));
describe('fortalezas de clanes', () => {
  it('una por clan, en tierra, con guarnición fuerte de su clan', () => {
    const fs = FO.todas(() => true);
    expect(fs).toHaveLength(HO.CLANES.length);
    for (const f of fs) {
      const g = FO.guarnicion(f); expect(g.tipos).toHaveLength(19); expect(g.vars.every((v) => HO.VARIANTES[v].clan.id === f.clan)).toBe(true);
      expect(Math.hypot(f.x - 8192, f.y - 8192)).toBeGreaterThan(900);
    }
    expect(FO.fortalezaDe(0, () => false)).toBeNull();
    expect(FO.rumbo({ x: 0, y: 0 }, { x: 100, y: 0 })).toBe('al este, a 100 casillas');
    expect(FO.rumbo({ x: 0, y: 0 }, { x: 0, y: -50 })).toBe('al norte, a 50 casillas');
  });
  it('un clan caído ya no manda hordas', () => {
    HO.ponerCaidos(['barro']);
    for (let i = 0; i < 50; i++) expect(HO.siguienteClan(1, Math.random)).toBe('colmillo');
    expect(HO.planHorda(1, 1, 5, Math.random, 'barro').clan.id).toBe('colmillo');
    HO.ponerCaidos(['barro', 'colmillo']);
    const sig = HO.siguienteClan(1, Math.random); expect(HO.CLANES.find((c) => c.id === sig)!.era).toBe(2);
  });
  it('la guarnición de las primeras eras no es más dura que la de las últimas (C021)', () => {
    const m = [1, 2, 3, 4, 5].map((era) => FO.guarnicion({ ci: 0, era } as never).mult);
    for (let i = 1; i < 5; i++) expect(m[i]).toBeGreaterThan(m[i - 1]);
    expect(m[0]).toBeLessThan(1); expect(m[4] / m[0]).toBeGreaterThan(4);
  });
});
