import { describe, it, expect } from 'vitest';
import * as J from './justicia';
const ent = (o: Partial<J.Ent> = {}, niv: Record<string, number> = {}): J.Ent => ({ niv, detenidos: 0, crimen: 50, felicidad: 60, policia: 0, oro: 100, era: 2, poblacion: 50, ...o });
describe('justicia', () => {
  it('los detenidos nuevos van a la cárcel y se juzgan con ayuntamiento', () => {
    const j = J.nuevaJusticia(); J.tick(j, ent({ detenidos: 4 }, { ayuntamiento: 1, cuerpo_guardia: 2 }), 1, () => 0.1); expect(j.presos).toBe(4);
    const r = J.tick(j, ent({ detenidos: 4 }, { ayuntamiento: 1, cuerpo_guardia: 2 }), 100, () => 0.1);
    expect(j.condenados).toBeGreaterThan(0); expect(r.oro).toBeGreaterThan(0);
  });
  it('sin sitio hay fugas', () => {
    const j = J.nuevaJusticia(); j.presos = 30; j.vistos = 30; const r = J.tick(j, ent({ detenidos: 30 }), 60, () => 0.01);
    expect(j.fugas).toBeGreaterThan(0); expect(r.crimen).toBeGreaterThan(0);
  });
  it('vigilancia caza espías y contrabandistas', () => {
    expect(J.vigilancia(ent({ policia: 2 }, { jefatura: 1 }))).toBeGreaterThan(J.vigilancia(ent()));
    const j = J.nuevaJusticia(); j.espias = 2; J.tick(j, ent({ policia: 3 }, { jefatura: 2 }), 60, () => 0.0001); expect(j.espias).toBeLessThan(2);
  });
  it('el contrabando cuesta oro', () => {
    const j = J.nuevaJusticia(); j.contrabando = 3; expect(J.tick(j, ent(), 60, () => 0.99).oro).toBeLessThan(0);
  });
  it('amor llena arcas y miedo sin amor es tiranía', () => {
    const j = J.nuevaJusticia(); expect(J.efectos(j, ent({ felicidad: 95 })).oro).toBeGreaterThan(0);
    j.condenados = 40; expect(J.efectos(j, ent({ felicidad: 20, policia: 3 }, { cuerpo_guardia: 3 })).animo).toBeLessThan(0);
  });
  it('el peaje da oro pero molesta y atrae contrabando', () => {
    const j = J.nuevaJusticia(); j.peaje = 3; const f = J.efectos(j, ent({ felicidad: 60 })); expect(f.oro).toBeGreaterThan(J.efectos(J.nuevaJusticia(), ent({ felicidad: 60 })).oro); expect(f.animo).toBeLessThan(0);
  });
});
