import { describe, it, expect } from 'vitest';
import * as CJ from './consejeros';

describe('consejeros', () => {
  it('proponen por turnos, caducan y no salen al principio', () => {
    const e = CJ.nuevo();
    expect(CJ.tick(e, 5, 5, 1, CJ.CADA_S)).toBeNull();
    const p = CJ.tick(e, 20, 3, 2, CJ.CADA_S, () => 0)!;
    expect(p.quien).toBe('tesorero');
    expect(CJ.plan(p).coste.oro).toBe(200);
    CJ.tick(e, 20, 3, 2, CJ.VALIDA_S + 1);
    expect(e.actual).toBeNull();
    expect(CJ.tick(e, 20, 3, 2, CJ.CADA_S, () => 0)!.quien).toBe('mariscal');
  });
  it('el tesorero exagera y la sabia se queda corta; el historial lo muestra', () => {
    expect(CJ.CONSEJEROS.tesorero.dice).toBeGreaterThan(CJ.CONSEJEROS.tesorero.real);
    expect(CJ.CONSEJEROS.sabia.dice).toBeLessThan(CJ.CONSEJEROS.sabia.real);
    const e = CJ.nuevo();
    e.actual = { quien: 'tesorero', plan: 0, era: 1, queda: 10 };
    const r = CJ.resolver(e, () => 0.7)!; // 0.7 > real 0.55: sale mal
    expect(r.bien).toBe(false);
    expect(CJ.fiabilidad(e.hist.tesorero)).toBe(0);
    e.actual = { quien: 'mariscal', plan: 0, era: 1, queda: 10 };
    const m = CJ.resolver(e, () => 0.9)!;
    expect(m.castigo.comida).toBe(40);
    expect(CJ.normalizar({ actual: { quien: 'x' as CJ.IdConsejero, plan: 0, era: 1, queda: 1 } }).actual).toBeNull();
  });
});
