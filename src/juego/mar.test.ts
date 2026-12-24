import { describe, it, expect } from 'vitest';
import * as M from '../mundo/mundo';
import * as MAR from './mar';

describe('el mar (v0.22)', () => {
  it('qué se navega', () => {
    for (const t of [M.T.PROFUNDO, M.T.COSTA, M.T.LAGO, M.T.RIO]) expect(MAR.navegable(t)).toBe(true);
    for (const t of [M.T.ARENA, M.T.PRADERA, M.T.ARRECIFE, M.T.CASCADA, M.T.MONTANA]) expect(MAR.navegable(t)).toBe(false);
  });
  it('el puerto necesita agua tocando', () => {
    const tierra = () => M.T.PRADERA;
    expect(MAR.orillaPuerto(10, 10, tierra)).toBe(false);
    const costaEste = (x: number) => (x >= 12 ? M.T.COSTA : M.T.PRADERA);
    expect(MAR.orillaPuerto(10, 10, costaEste)).toBe(true);
  });
  it('alta mar = sin tierra alrededor', () => {
    expect(MAR.altaMar(0, 0, () => M.T.PROFUNDO)).toBe(true);
    expect(MAR.altaMar(0, 0, (x) => (x > 5 ? M.T.ARENA : M.T.PROFUNDO))).toBe(false);
  });
  it('hay tesoros en playas de islas del mundo y son deterministas', { timeout: 600000 }, () => {
    const [ix, iy] = M.inicio();
    const R = 1500;
    const l = MAR.tesorosEn(ix - R, iy - R, ix + R, iy + R, M.tipoEn);
    expect(l.length).toBeGreaterThan(0);
    for (const t of l) {
      expect(M.tipoEn(t.x, t.y)).toBe(M.T.ARENA);
      expect(t.botin.oro).toBeGreaterThan(0);
    }
    expect(MAR.tesorosEn(ix - R, iy - R, ix + R, iy + R, M.tipoEn).map((t) => t.clave)).toEqual(l.map((t) => t.clave));
  });
  it('más piratas y más botín en eras altas', () => {
    expect(MAR.numPiratas(1)).toBeLessThan(MAR.numPiratas(4));
    expect(MAR.BOTIN_PIRATAS(3).oro).toBe(360);
  });
});
