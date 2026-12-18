import { describe, it, expect } from 'vitest';
import * as D from './destacamentos';
import type { Compania } from './mando';
const comp = (): Compania => ({ id: 1, nombre: 'X', rango: 'sargento', oficial: 'Y', miembros: [1, 2, 3], formacion: 'linea', ang: 0, mision: { tipo: 'guardia', x: 0, y: 0 } });
describe('destacamentos', () => {
  it('lejos de casa gastan víveres y luego mueren de hambre', () => {
    const c = comp();
    D.actualizar(c, D.DURA / 2, false, true, 3); expect(c.prov).toBeCloseTo(0.5);
    D.actualizar(c, D.DURA / 2, false, true, 3); expect(c.prov).toBe(0);
    const r = D.actualizar(c, D.MUERE_CADA * 2 + 1, false, true, 3); expect(r.muertos).toBe(2);
  });
  it('en casa se reponen; el convoy deja reserva en su puesto', () => {
    const c = comp(); c.prov = 0.2;
    D.actualizar(c, D.REPONE, true, false, 3); expect(c.prov).toBe(1);
    expect(D.mandarConvoy(c, 60)).toBe(true); expect(D.mandarConvoy(c, 60)).toBe(false);
    const r = D.actualizar(c, D.viajeConvoy(60), false, true, 3); expect(r.llega).toBe(true); expect(c.reserva).toBeGreaterThan(0);
    c.prov = 0.5; D.actualizar(c, 10, false, true, 3); expect(c.prov).toBeGreaterThan(0.5);
    c.prov = 0.5; D.actualizar(c, 10, false, false, 3); expect(c.prov).toBeLessThan(0.5); // fuera de su puesto no come de la reserva
    expect(D.costeConvoy(10)).toBe(25);
  });
});
