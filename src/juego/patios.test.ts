import { describe, it, expect } from 'vitest';
import * as P from './patios';
describe('patios', () => {
  it('crece solo por etapas', () => {
    const b: P.ConPatio = { obra: 0, nivel: 1 }; expect(P.hacerPatio(b)).toBe(true); expect(P.hacerPatio(b)).toBe(false);
    let cambios = 0; for (let i = 0; i < 2000; i++) if (P.crecer(b, 10)) cambios++; expect(b.patio).toBe(4); expect(cambios).toBe(3);
  });
  it('no crece en obras ni sin patio', () => { const b: P.ConPatio = { obra: 5, nivel: 1, patio: 1 }; expect(P.crecer(b, 9999)).toBe(false); expect(P.crecer({ obra: 0, nivel: 1 }, 9999)).toBe(false); });
  it('da comida y oro según la etapa', () => {
    const a = P.produccion([{ obra: 0, nivel: 1, patio: 1 }]), z = P.produccion([{ obra: 0, nivel: 1, patio: 4 }]);
    expect(z.comida).toBeGreaterThan(a.comida); expect(z.oro).toBeGreaterThan(a.oro); expect(P.produccion([{ obra: 0, nivel: 1 }]).patios).toBe(0);
  });
});
