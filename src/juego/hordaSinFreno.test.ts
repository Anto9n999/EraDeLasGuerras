import { expect, it } from 'vitest';
import * as E from './economia';
import { destrozar } from './mantenimiento';
const eco = () => { const e = E.nuevaEconomia(); e.edificios = [1, 2, 3, 4].map((id) => ({ id, tipo: 'granja', x: id * 4, y: 0, nivel: 1, obra: 0, factor: 1 }) as E.Edificio); return e; };
it('D005: una horda sin freno estropea de 1 a 3 talleres, y las dos primeras ninguno', () => {
  expect(destrozar(eco(), 2)).toEqual([]); expect(destrozar(eco(), 3, () => 0.5)).toHaveLength(1);
  const e = eco(), l = destrozar(e, 30, () => 0.9); expect(new Set(l.map((b) => b.id)).size).toBe(3); expect(l.every((b) => b.desgaste === 90)).toBe(true); expect(e.edificios).toHaveLength(4);
});
it('D005: tener soldados no frena la llegada de vecinos', () => {
  const tarda = (soldados: number) => { const e = E.nuevaEconomia(); e.poblacion = 40; e.soldados = soldados; return E.esperaVecino(e); };
  expect(tarda(20)).toBeLessThan(tarda(0));
});
