import { describe, it, expect } from 'vitest';
import { nuevaHigiene, tickHigiene, objetivo, molestas, amortiguacion, etiquetaHigiene } from './ambiente';
const base = { poblacion: 100, lavaderos: 0, banos: 0, fuentes: 0, vertederos: 0, hospicios: 0 };
describe('higiene', () => {
  it('sin lavaderos baja y trae enfermos; con servicios sube', () => {
    const h = nuevaHigiene(); let r = { animo: 0, enfermos: 0 }; for (let i = 0; i < 200; i++) r = tickHigiene(h, base, 10); expect(h.valor).toBeLessThan(35); expect(r.enfermos).toBeGreaterThan(0); expect(r.animo).toBeLessThan(0);
    const g = nuevaHigiene(); for (let i = 0; i < 200; i++) r = tickHigiene(g, { ...base, lavaderos: 4, banos: 2, vertederos: 1 }, 10); expect(g.valor).toBeGreaterThan(70); expect(r.enfermos).toBe(0); expect(etiquetaHigiene(g.valor)).toBe('impecable');
  });
  it('objetivo con tope', () => { expect(objetivo({ ...base, lavaderos: 50 })).toBe(100); expect(objetivo({ ...base, poblacion: 9999 })).toBe(0); });
});
describe('ruido', () => {
  const casas = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 40, y: 40 }];
  it('molesta a las casas cercanas, no a las lejanas', () => {
    const r = molestas({ casas, fuentes: [{ x: 1, y: 1, ruido: 3 }], amortiguan: 0 }); expect(r.frac).toBeCloseTo(2 / 3); expect(r.animo).toBeLessThan(0);
  });
  it('los parques lo amortiguan y sin fuentes no hay ruido', () => {
    const f = [{ x: 1, y: 1, ruido: 3 }]; expect(molestas({ casas, fuentes: f, amortiguan: amortiguacion(5, 0, 0) }).frac).toBeLessThan(2 / 3);
    expect(molestas({ casas, fuentes: [], amortiguan: 0 }).animo).toBe(0); expect(amortiguacion(99, 99, 99)).toBe(0.6);
  });
});
