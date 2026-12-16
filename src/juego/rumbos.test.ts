import { describe, it, expect } from 'vitest';
import * as CM from './rumbos';

describe('rumbos de era (caminos)', () => {
  it('cada era tiene 3 caminos con ventaja, pega y regalo', () => {
    for (let era = 1; era <= 5; era++) for (const c of CM.ORDEN_CAMINOS) {
      const d = CM.camino(era, c);
      expect(d.nombre.length).toBeGreaterThan(3);
      expect(Object.values(d.ef).some((v) => v > 0)).toBe(true);
      expect(Object.values(d.ef).some((v) => v < 0)).toBe(true);
      expect(Object.keys(d.regalo).length).toBeGreaterThan(0);
    }
  });
  it('se elige una vez por era, solo eras alcanzadas, y los efectos se suman', () => {
    const e = CM.nuevo();
    expect(CM.pendientes(e, 2)).toEqual([1, 2]);
    expect(CM.elegir(e, 1, 2, 'ciudad')).toBeNull();
    expect(CM.elegir(e, 2, 1, 'comercio')).toEqual({ oro: 200 });
    expect(CM.elegir(e, 2, 1, 'ciudad')).toBeNull();
    CM.elegir(e, 2, 2, 'comercio');
    const ef = CM.efectos(e);
    expect(ef.oro).toBeCloseTo(0.08 + 0.1);
    expect(ef.comida).toBeCloseTo(-0.06);
    expect(CM.titulo(e)).toBe('Reino mercader');
    expect(CM.normalizar({ 1: 'comercio', 7: 'ciudad', 2: 'x' })).toEqual({ 1: 'comercio' });
  });
});
