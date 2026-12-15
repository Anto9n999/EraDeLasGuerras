import { describe, it, expect } from 'vitest';
import * as ED from './edictos';
describe('edictos del Rey', () => {
  it('cada edicto tiene ventaja y desventaja', () => {
    for (const id of ED.ORDEN_EDICTOS) {
      const ef = ED.EDICTOS[id].ef as ED.EfEdicto;
      const buenos = [ef.oro, ef.comida, ef.prod, ef.ataque, ef.premioHorda, ef.animo].filter((v) => (v ?? 0) > 0).length + [ef.consumo, ef.noche].filter((v) => (v ?? 0) < 0).length;
      const malos = [ef.oro, ef.comida, ef.prod, ef.ataque, ef.animo].filter((v) => (v ?? 0) < 0).length + [ef.consumo].filter((v) => (v ?? 0) > 0).length;
      expect(buenos, id).toBeGreaterThan(0); expect(malos, id).toBeGreaterThan(0);
    }
  });
  it('límite por era, espera y coste', () => {
    const e = ED.nuevo();
    expect(ED.motivoNo(e, 'fiestas', 1, 1000, 1e9)).toBeNull();
    ED.proclamar(e, 'fiestas', 1e9);
    expect(ED.motivoNo(e, 'diezmo', 1, 1000, 1e9 + ED.ESPERA_MS)).toMatch(/Máximo/);
    expect(ED.motivoNo(e, 'diezmo', 2, 1000, 1e9 + 1000)).toMatch(/Espera/);
    expect(ED.motivoNo(e, 'diezmo', 2, 10, 1e9 + ED.ESPERA_MS)).toMatch(/oro/);
    expect(ED.motivoNo(e, 'leva', 1, 1000, 2e9)).toMatch(/era/);
    ED.derogar(e, 'fiestas'); expect(e.activos).toEqual([]);
  });
  it('efectos suman y la noche se reduce', () => {
    const e = ED.nuevo(); ED.proclamar(e, 'toque_queda', 0); ED.proclamar(e, 'vigilia', 0);
    const f = ED.efectos(e); expect(f.noche).toBeCloseTo(-0.65); expect(f.animo).toBe(-6);
    expect(ED.ajustarNoche({ a: 10, b: 1 }, 1 + f.noche)).toEqual({ a: 4 });
    expect(ED.normalizar({ activos: ['nada' as ED.IdEdicto, 'fiestas'] }).activos).toEqual(['fiestas']);
  });
});
