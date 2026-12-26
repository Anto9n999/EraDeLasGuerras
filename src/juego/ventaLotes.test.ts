import { describe, it, expect } from 'vitest';
import * as OD from './ofertaDemanda';
import * as TR from './transporte';
import * as E from './economia';

describe('v0.99.502: vender en lotes', () => {
  it('un lote paga lo mismo que de 50 en 50', () => {
    const s: OD.Saturacion = { hierro: 120 }, q = { ...s }; let suma = 0;
    for (let i = 0; i < 20; i++) { suma += OD.factor(q, 'hierro') * 50; OD.anotar(q, 'hierro', 50, false); }
    expect(OD.factorLote(s, 'hierro', 1000, false) * 1000).toBeCloseTo(suma, 6); expect(s).toEqual({ hierro: 120 });
  });
  it('vender poco casi no baja; vaciar los almacenes de golpe paga mucho menos y no llega a pagar la era', () => {
    const e = E.nuevaEconomia(); e.era = 3;
    const paga = (r: E.Recurso, n: number) => E.precioMercado(e, r, n, false, OD.factorLote({}, r, n, false));
    expect(OD.factorLote({}, 'piedra', 100, false)).toBeGreaterThan(0.95); expect(OD.factorLote({}, 'piedra', 1900, false)).toBeLessThan(0.65);
    const todo = paga('piedra', 1900) + paga('hierro', 1350) + paga('laton', 650); // lo que vendió el jugador (H081): unas 78 caravanas de 50
    expect(todo).toBeLessThan(E.ERAS[3].coste.oro! * 0.6); expect(todo).toBeGreaterThan(E.ERAS[3].coste.oro! * 0.2);
  });
  it('comprar para revender no da dinero', () => {
    const e = E.nuevaEconomia(); e.era = 5;
    for (const n of [50, 200, 1000, 3000]) { const c = E.precioMercado(e, 'hierro', n, true, OD.factorLote({}, 'hierro', n, true)), s: OD.Saturacion = {}; OD.anotar(s, 'hierro', n, true); expect(E.precioMercado(e, 'hierro', n, false, OD.factorLote(s, 'hierro', n, false))).toBeLessThan(c);
      const v = E.precioMercado(e, 'hierro', n, false, OD.factorLote({}, 'hierro', n, false)), t: OD.Saturacion = {}; OD.anotar(t, 'hierro', n, false); expect(E.precioMercado(e, 'hierro', n, true, OD.factorLote(t, 'hierro', n, true))).toBeGreaterThan(v); }
  });
  it('los tratos seguidos van en la misma caravana', () => {
    const t = TR.nuevoTransporte(), a = { x: 0, y: 0 }, b = { x: 4000, y: 0 };
    for (let i = 0; i < 78; i++) { TR.enviarJunto(t, 'M', a, b, { oro: 80 }); TR.avanzar(t, 0.2); }
    expect(t.envios.length).toBe(1); expect(t.envios[0].carga.oro).toBe(78 * 80);
    TR.avanzar(t, 60); expect(TR.enviarJunto(t, 'M', a, b, { oro: 5 }).nueva).toBe(true);
  });
});
