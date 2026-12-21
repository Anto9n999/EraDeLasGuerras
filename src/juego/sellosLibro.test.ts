import { describe, it, expect } from 'vitest';
import * as SL from './sellosLibro';

describe('sellos del Libro (v0.99.356)', () => {
  it('umbrales 10/25/50/75/100 %', () => {
    expect(SL.sellosDe(0, 100)).toBe(0);
    expect(SL.sellosDe(10, 100)).toBe(1);
    expect(SL.sellosDe(49, 100)).toBe(2);
    expect(SL.sellosDe(100, 100)).toBe(5);
    expect(SL.sellosDe(1, 3)).toBe(2); // 10 % y 25 % de 3 → 1 entrada
  });
  it('ganar devuelve solo los nuevos y suma experiencia', () => {
    const s: SL.Sellos = {};
    expect(SL.ganar(s, 'fauna', 30, 100)).toEqual([0, 1]);
    expect(SL.ganar(s, 'fauna', 30, 100)).toEqual([]);
    expect(SL.ganar(s, 'flora', 100, 100)).toEqual([0, 1, 2, 3, 4]);
    expect(SL.total(s)).toBe(7);
    expect(SL.multXp(s)).toBeCloseTo(1.07);
    expect(SL.premioSello(4, 2).oro).toBe(6000);
    expect(SL.esExplorar('tropas')).toBe(false);
  });
});
