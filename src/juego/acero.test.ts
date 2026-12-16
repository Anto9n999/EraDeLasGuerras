import { describe, it, expect } from 'vitest';
import * as E from './economia';

const ciudad = { x: 0, y: 0, radio: 20, nivel: 1, nombre: 'x' } as E.Ciudad;
describe('acero (v0.59)', () => {
  it('la acería convierte hierro y carbón en acero', () => {
    const e = E.nuevaEconomia();
    e.era = 4; e.rec.hierro = 500; e.rec.carbon = 500;
    e.edificios.push({ id: 1, tipo: 'aceria', x: 4, y: 4, nivel: 2, obra: 0, obraTotal: 1, factor: 1, asig: 5 });
    const t = E.tasas(e, ciudad);
    expect(t.acero).toBeGreaterThan(0);
    expect(t.hierro).toBeLessThan(0);
  });
  it('sin carbón no hay acero', () => {
    const e = E.nuevaEconomia();
    e.rec.hierro = 500; e.rec.carbon = 0;
    e.edificios.push({ id: 1, tipo: 'aceria', x: 4, y: 4, nivel: 1, obra: 0, obraTotal: 1, factor: 1, asig: 5 });
    expect(E.tasas(e, ciudad).acero).toBe(0);
  });
  it('la Era del Éter pide acero', () => {
    expect(E.ERAS[4].coste.acero).toBeGreaterThan(0);
    expect(E.RECURSOS).toContain('acero');
  });
});
