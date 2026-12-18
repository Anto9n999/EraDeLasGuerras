import { describe, it, expect } from 'vitest';
import * as R from './rpg';
import { T, VELOCIDAD } from '../mundo/mundo';
describe('rpg del Rey', () => {
  it('velocidades de tierra parecidas; agua y ciénaga siguen lentas', () => {
    const tierra = [T.PRADERA, T.BOSQUE, T.SELVA, T.COLINA, T.MONTANA, T.DESIERTO, T.TUNDRA, T.ARENA].map((t) => R.velBioma(t, VELOCIDAD[t]));
    expect(Math.max(...tierra) - Math.min(...tierra)).toBeLessThan(0.13);
    expect(R.velBioma(T.CIENAGA, VELOCIDAD[T.CIENAGA])).toBe(VELOCIDAD[T.CIENAGA]);
    expect(R.velBioma(T.RIO, VELOCIDAD[T.RIO])).toBe(VELOCIDAD[T.RIO]);
    expect(R.nadando(T.RIO, false)).toBe(true);
    expect(R.nadando(T.RIO, true)).toBe(false);
  });
  it('resistencia: se gasta, espera y se recupera', () => {
    const r = R.nuevaRes();
    expect(R.gastar(r, R.RES.dash)).toBe(true);
    expect(r.v).toBe(R.RES.max - R.RES.dash);
    R.recuperar(r, 0.5); expect(r.v).toBe(R.RES.max - R.RES.dash);
    R.recuperar(r, 0.3); R.recuperar(r, 5); expect(r.v).toBe(R.RES.max);
    r.v = 10; expect(R.gastar(r, R.RES.dash)).toBe(false);
  });
  it('bloqueo: de frente para casi todo; sin resistencia rompe la guardia', () => {
    const r = R.nuevaRes();
    expect(R.danoBloqueado(100, true, true, r).dano).toBeCloseTo(20);
    expect(R.danoBloqueado(100, true, false, r).dano).toBe(100);
    r.v = 5; const x = R.danoBloqueado(100, true, true, r); expect(x.roto).toBe(true);
    expect(R.deFrente(0, 0, 1, 0, 2, 0.5)).toBe(true);
    expect(R.deFrente(0, 0, 1, 0, -2, 0)).toBe(false);
  });
});
