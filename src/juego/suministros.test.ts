import { describe, it, expect } from 'vitest';
import * as S from './suministros';

describe('suministros del ejército (v0.56b)', () => {
  const ciudad = { x: 0, y: 0, radio: 10 };
  it('dentro del territorio o junto a un puesto se abastece', () => {
    expect(S.abastecido({ x: 5, y: 0 }, ciudad, [])).toBe(true);
    expect(S.abastecido({ x: 50, y: 0 }, ciudad, [])).toBe(false);
    expect(S.abastecido({ x: 50, y: 0 }, ciudad, [{ x: 53, y: 0 }])).toBe(true);
  });
  it('fuera se gastan; sin provisiones pegan menos', () => {
    let r = S.actualizar(1, S.DURA / 2, false, 5, 0);
    expect(r.s).toBeCloseTo(0.5); expect(r.gasto).toBe(0);
    r = S.actualizar(r.s, S.DURA, false, 5, 0);
    expect(r.s).toBe(0);
    expect(S.factorSuministro(0)).toBeCloseTo(0.6);
    expect(S.factorSuministro(0.5)).toBe(1);
  });
  it('en casa se reponen pagando comida, y sin comida no', () => {
    let r = S.actualizar(0, S.REPONE, true, 10, 1000);
    expect(r.s).toBeCloseTo(1); expect(r.gasto).toBeCloseTo(10 * S.COMIDA_SOLDADO);
    r = S.actualizar(0, S.REPONE, true, 10, 5);
    expect(r.s).toBeCloseTo(5 / (10 * S.COMIDA_SOLDADO)); expect(r.gasto).toBeCloseTo(5);
    expect(S.actualizar(0.2, 1, false, 0, 0).s).toBe(1); // sin tropas
  });
});
