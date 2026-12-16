import { describe, it, expect } from 'vitest';
import * as F from './familias';
const anos = (f: F.Familias, n: number, pob = 40, castillo = true, azar = Math.random) => { const av: string[] = []; for (let i = 0; i < n; i++) av.push(...F.tick(f, F.AÑO_S, pob, 70, castillo, azar).avisos); return av; };
describe('familias', () => {
  it('con poca gente no hay familias', () => { const f = F.nuevasFamilias(); anos(f, 5, 3); expect(f.gente).toHaveLength(0); });
  it('se casan, tienen hijos y llegan los herederos', () => {
    const f = F.nuevasFamilias(); const av = anos(f, 40);
    expect(av.some((a) => /Boda/.test(a))).toBe(true); expect(av.some((a) => /Nace/.test(a))).toBe(true);
    expect(f.bodasReales).toBe(1); expect(F.arbol(f).length).toBeGreaterThan(0);
  });
  it('la gente mayor muere y los vivos no pasan del tope', () => {
    const f = F.nuevasFamilias(); anos(f, 120, 200, false); expect(f.gente.some((p) => !p.vivo)).toBe(true); expect(F.vivos(f).length).toBeLessThanOrEqual(F.MAX_VECINOS + 10);
  });
  it('los famosos dan bono con tope', () => { const f = F.nuevasFamilias(); for (let i = 0; i < 20; i++) f.gente.push({ id: i, nombre: 'x', familia: 'y', sexo: 'm', edad: 30, oficio: 'o', vivo: true, fama: 50 }); expect(F.bonoFamosos(f)).toBe(0.15); });
  it('las profesiones raras dan un bono pequeño con tope', () => {
    const f = F.nuevasFamilias(); for (let i = 0; i < 30; i++) f.gente.push({ id: i, nombre: 'x', familia: 'y', sexo: 'm', edad: 30, oficio: 'alquimista', vivo: true, fama: 0 });
    expect(F.bonoOficios(f).oro).toBe(0.05); expect(F.bonoOficios(F.nuevasFamilias()).prod).toBe(0);
  });
});
