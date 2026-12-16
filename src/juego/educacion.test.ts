import { describe, it, expect } from 'vitest';
import { nuevaEducacion, tick, demanda, cobertura, efectos, PIDEN } from './educacion';
import { DEF } from './economia';
const e = (x: Partial<Parameters<typeof tick>[1]> = {}) => ({ poblacion: 100, escuelas: 0, academias: 0, universidades: 0, puestos: {}, ...x });
describe('educación por niveles', () => {
  it('los edificios que piden estudios existen', () => { for (const t of Object.keys(PIDEN)) expect(DEF[t as keyof typeof DEF], t).toBeTruthy(); });
  it('sin centros no se titula nadie; con escuela, básicos; el siguiente nivel necesita el anterior', () => {
    const s = nuevaEducacion(); tick(s, e(), 600); expect(s.titulados.basico).toBe(0);
    tick(s, e({ escuelas: 2, universidades: 3 }), 600); expect(s.titulados.basico).toBeGreaterThan(5); expect(s.titulados.superior).toBe(0);
    for (let i = 0; i < 100; i++) tick(s, e({ escuelas: 5, academias: 5, universidades: 5 }), 60);
    expect(s.titulados.superior).toBeGreaterThan(0); expect(s.titulados.superior).toBeLessThanOrEqual(s.titulados.medio); expect(s.titulados.basico).toBeLessThanOrEqual(62);
  });
  it('los puestos con estudios sin gente formada bajan el rendimiento', () => {
    const ent = e({ puestos: { banco: 4, laboratorio: 3, fabrica: 6 } }); const s = nuevaEducacion();
    expect(demanda(ent).basico).toBe(13); expect(demanda(ent).superior).toBe(3); expect(cobertura(s, ent)).toBe(0); expect(efectos(s, ent).prod).toBeCloseTo(-0.14);
    s.titulados = { basico: 20, medio: 10, superior: 5 }; expect(cobertura(s, ent)).toBe(1); expect(efectos(s, ent).prod).toBeCloseTo(0);
    expect(efectos(nuevaEducacion(), e()).prod).toBe(0);
  });
});
