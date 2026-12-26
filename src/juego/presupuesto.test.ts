import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as EM from './emergencias';
import * as OD from './ofertaDemanda';
describe('presupuesto por servicio', () => {
  it('sube o baja la cobertura, cuesta oro y mueve el ánimo', () => {
    const e = E.nuevaEconomia();
    e.edificios.push({ id: 1, tipo: 'comisaria', x: 10, y: 10, nivel: 1, obra: 0 } as E.Edificio);
    const base = EM.cobertura(e, 'comisaria', 12, 12);
    EM.fijarPresu(e, 'comisaria', 1.5); expect(EM.cobertura(e, 'comisaria', 12, 12)).toBeCloseTo(base * 1.5);
    expect(EM.costePresu(e)).toBeGreaterThan(0); expect(EM.animoPresu(e)).toBeGreaterThan(0);
    EM.fijarPresu(e, 'comisaria', 0.1); expect(EM.presu(e, 'comisaria')).toBe(0.5); expect(EM.costePresu(e)).toBeLessThan(0); expect(EM.animoPresu(e)).toBeLessThan(0);
  });
});
describe('oferta y demanda', () => {
  it('vender mucho baja el precio y comprar lo sube; con el tiempo se olvida', () => {
    const s: OD.Saturacion = {};
    OD.anotar(s, 'hierro', 400, false); expect(OD.factor(s, 'hierro')).toBeCloseTo(0.8); // v0.99.502: eran 800
    OD.anotar(s, 'madera', 400, true); expect(OD.factor(s, 'madera')).toBeCloseTo(1.1);
    OD.anotar(s, 'piedra', 1e5, false); expect(OD.factor(s, 'piedra')).toBe(OD.MIN);
    OD.recuperar(s, 600); expect(OD.factor(s, 'hierro')).toBeGreaterThan(0.85);
    expect(OD.normalizar({ hierro: NaN, oro: 3 } as never)).toEqual({ oro: 3 });
  });
});
