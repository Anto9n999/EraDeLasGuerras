import { describe, it, expect } from 'vitest';
import { nuevasFacciones, tick, resolver, efectos, CADA_S, VALIDA_S, coste } from './facciones';
describe('facciones y audiencias', () => {
  it('no hay audiencias con ciudad pequeña; con ciudad grande llega una', () => {
    const s = nuevasFacciones(); tick(s, 5, 1, CADA_S + 1); expect(s.actual).toBeNull();
    const r = tick(s, 30, 1, CADA_S + 1, () => 0.9); expect(r.nueva).toBeTruthy(); expect(s.actual).toBeTruthy();
  });
  it('conceder cuesta y sube el favor; rechazar lo baja; faltar recursos no concede', () => {
    const s = nuevasFacciones(); tick(s, 30, 1, CADA_S + 1, () => 0.9); const f = s.actual!.fac;
    expect(resolver(s, true, {}).ok).toBe(false);
    const rico = { madera: 9999, hierro: 9999, oro: 9999, comida: 9999, piedra: 9999 };
    const r = resolver(s, true, rico); expect(r.ok).toBe(true); expect(s.favor[f]).toBe(65); expect(Object.keys(r.gasto!).length).toBeGreaterThan(0);
    tick(s, 30, 1, CADA_S + 1, () => 0.9); const g = s.actual!.fac; const antes = s.favor[g]; resolver(s, false, rico); expect(s.favor[g]).toBe(antes - 10);
  });
  it('ignorar una audiencia baja el favor y el favor alto/bajo da efectos', () => {
    const s = nuevasFacciones(); tick(s, 30, 1, CADA_S + 1, () => 0.9); const a = s.actual!; const antes = s.favor[a.fac];
    const r = tick(s, 30, 1, VALIDA_S + 1); expect(r.caduca).toBeTruthy(); expect(s.favor[a.fac]).toBeLessThan(antes);
    s.favor.clero = 90; s.favor.militares = 10; const e = efectos(s); expect(e.animo).toBe(4); expect(e.ataque).toBeLessThan(0);
    expect(coste({ fac: 'gremios', i: 0, era: 2, queda: 1 }).madera).toBe(160);
  });
});
