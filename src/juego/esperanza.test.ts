import { describe, it, expect } from 'vitest';
import * as S from './esperanza';
const ent = (o: Partial<S.Ent> = {}): S.Ent => ({ felicidad: 70, comida: 100, crimen: 5, enfermos: 0, investigando: true, casas: 12, poblacion: 40, domesticados: 3, establos: 1, niv: { templo: 1 }, sinHogar: 0, era: 2, ...o });
describe('esperanza y descontento', () => {
  it('una ciudad próspera gana esperanza', () => { const e = S.nuevaEsperanza(); for (let i = 0; i < 20; i++) S.tick(e, ent(), 60, () => 0.99); expect(e.esperanza).toBeGreaterThan(70); expect(e.descontento).toBe(0); });
  it('el hambre y la miseria dan descontento y desertores', () => {
    const e = S.nuevaEsperanza(); let av = 0; for (let i = 0; i < 60; i++) av += S.tick(e, ent({ felicidad: 10, comida: 0, crimen: 60, enfermos: 0.3, investigando: false, niv: {} }), 60, () => 0.01).length;
    expect(e.descontento).toBe(100); expect(e.esperanza).toBe(0); expect(av).toBeGreaterThan(0); expect(S.efectos(e).animo).toBeLessThan(-5);
  });
  it('bestias de trabajo: necesitan establo y comen', () => { expect(S.trabajoAnimal(ent({ establos: 0 })).prod).toBe(1); const t = S.trabajoAnimal(ent()); expect(t.prod).toBeGreaterThan(1); expect(t.comidaPorMin).toBeGreaterThan(0); });
  it('mascotas según casas', () => { expect(S.mascotas(ent({ casas: 30 }))).toEqual({ gatos: 5, perros: 3 }); expect(S.protPlagaMascotas(ent({ casas: 300 }))).toBe(0.25); });
});
