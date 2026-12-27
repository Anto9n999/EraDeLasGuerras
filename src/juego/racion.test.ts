import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as CO from './colonias';
import { COME, comeTropa } from './racion';

const c = { x: 0, y: 0, radio: 20, nivel: 3 } as never;
const reino = (pob: number, granjas = 0) => { const e = E.nuevaEconomia(); e.poblacion = pob;
  for (let i = 0; i < granjas; i++) e.edificios.push({ id: i + 1, tipo: 'granja', x: 3 + i * 3, y: 3, nivel: 1, obra: 0, obraTotal: 1, factor: 1 } as E.Edificio); E.repartirAuto(e); return e; };
describe('Lo que come cada uno (v0.99.518)', () => {
  it('22 vecinos son −22 de comida por minuto', () => { expect(E.tasas(reino(22), c).comida).toBeCloseTo(-22); });
  it('un soldado come menos que un vecino, y en guerra menos aún', () => {
    const e = reino(10); e.soldados = 8; expect(E.tasas(e, c).comida).toBeCloseTo(-10 - 6);
    e.enGuerra = 8; expect(E.tasas(e, c).comida).toBeCloseTo(-10 - 3.6); e.enGuerra = 2; expect(E.tasas(e, c).comida).toBeCloseTo(-10 - 4.5 - 0.9);
    expect(COME.guerra).toBeLessThan(COME.soldado); expect(COME.soldado).toBeLessThan(COME.vecino); expect(comeTropa(3, 9)).toBeCloseTo(3 * COME.guerra);
  });
  it('una granja con sus campos alimenta a unos 20: a los fundadores les sobra y a 30 vecinos les falta', () => {
    expect(E.tasas(reino(12, 1), c).comida).toBeGreaterThan(0); expect(E.tasas(reino(30, 1), c).comida).toBeLessThan(0); expect(E.tasas(reino(30, 2), c).comida).toBeGreaterThan(0);
  });
  it('el campo no se come la ciudad: con menos de un cuarto de la gente en las granjas come todo el mundo', () => {
    const e = reino(100, 5); expect(E.tasas(e, c).comida).toBeGreaterThanOrEqual(0); expect(E.asignados(e)).toBeLessThan(25);
  });
  it('en las colonias se come lo mismo que en la capital', () => { expect(CO.COME_COLONO).toBe(COME.vecino); expect(CO.COME_TROPA).toBe(COME.soldado); });
});
