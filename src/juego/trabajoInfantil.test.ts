import { describe, it, expect } from 'vitest';
import * as TI from './trabajoInfantil';
describe('trabajo infantil', () => {
  it('más brazos hoy, menos estudios y peor fama', () => {
    expect(TI.extra(100, false)).toBe(0);
    expect(TI.extra(100, true)).toBe(13);
    expect(TI.factorEstudios(true)).toBeLessThan(TI.factorEstudios(false));
    expect(TI.fama(10, 60, true)).toBeCloseTo(9.5);
    expect(TI.fama(-30, 600, true)).toBe(-30);
    expect(TI.fama(10, 60, false)).toBe(10);
  });
});
