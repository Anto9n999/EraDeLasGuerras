import { describe, it, expect } from 'vitest';
import * as C from './combate';
import { valorEra } from './mejorasEra';

describe('puesto avanzado (v0.50)', () => {
  it('el Rey se cura mucho más deprisa al lado de un puesto avanzado', () => {
    const cura = (refugios?: { x: number; y: number }[]) => {
      const c = C.nuevoCombate();
      c.horda.proxima = 9999;
      c.rey.vida = 10;
      C.actualizarCombate(c, { rey: { x: 5000, y: 5000 }, ciudad: null, torres: [], cuartel: null, transitable: () => true, ahora: 0, refugios }, 1);
      return c.rey.vida - 10;
    };
    expect(cura([{ x: 5001, y: 5000 }])).toBeGreaterThan(cura() * 4);
    expect(cura([{ x: 5100, y: 5000 }])).toBeCloseTo(cura());
  });
  it('ve más lejos en cada era', () => {
    for (let e = 2; e <= 5; e++) expect(valorEra('puesto', e)).toBeGreaterThan(valorEra('puesto', e - 1));
  });
});
