// v0.99.372: detalle según lo lejos (normal: se simplifica al alejar; alta fidelidad: capas finas hasta más lejos)
import { describe, it, expect } from 'vitest';
import { nivelPara, ponerFidelidad, NIVEL, UMBRALES } from './mapa';

describe('alta fidelidad al alejar', () => {
  it('por defecto el mapa se simplifica al alejar, capa a capa', () => {
    ponerFidelidad(false);
    expect([16, 7, 3, 1, 0.1].map(nivelPara)).toEqual([NIVEL.DETALLE, NIVEL.COMARCA, NIVEL.REGION, NIVEL.CONTINENTE, NIVEL.MUNDO]);
  });
  it('con alta fidelidad cada capa fina llega más lejos (nunca menos detalle que la normal)', () => {
    for (let s = 0.05; s < 20; s *= 1.1) {
      ponerFidelidad(false); const n = nivelPara(s);
      ponerFidelidad(true); const f = nivelPara(s);
      expect(f).toBeGreaterThanOrEqual(n);
    }
    ponerFidelidad(true);
    expect(nivelPara(6)).toBe(NIVEL.DETALLE);
    expect(nivelPara(3)).toBe(NIVEL.COMARCA);
    ponerFidelidad(false);
  });
  it('los umbrales van de menos a más', () => {
    for (const u of [UMBRALES.normal, UMBRALES.fiel]) for (let i = 1; i < u.length; i++) expect(u[i]).toBeGreaterThan(u[i - 1]);
  });
});
