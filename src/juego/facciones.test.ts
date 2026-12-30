import { describe, it, expect } from 'vitest';
import { nuevasFacciones, tick, resolver, efectos, CADA_S, VALIDA_S, coste, consecuencias, textoEfecto, FACS, FAVOR, DEF } from './facciones';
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
  it('los avisos concuerdan: «el clero lo mira», «los gremios lo miran»', () => {
    const di = (fac: 'gremios' | 'clero' | 'militares', si: boolean) => { const s = nuevasFacciones(); s.actual = { fac, i: 0, era: 1, queda: 9 }; return resolver(s, si, { madera: 1e4, hierro: 1e4, comida: 1e4, oro: 1e4 }).aviso; };
    expect(di('gremios', true)).toContain('la petición de los gremios: están encantados (el clero lo mira con recelo)');
    expect(di('clero', true)).toContain('la petición del clero: está encantado (los gremios lo miran con recelo)');
    expect(di('militares', false)).toContain('Rechazas a los militares: se marchan ofendidos'); expect(di('clero', false)).toContain('Rechazas al clero: se marcha ofendido');
  });
});
describe('COM-04: las consecuencias que se enseñan son las que pasan', () => {
  const RICO = { madera: 1e6, hierro: 1e6, oro: 1e6, comida: 1e6, piedra: 1e6 };
  it('lo anunciado es lo aplicado, para cada facción, respuesta y favor de partida', () => {
    for (const fac of FACS) for (let f = 0; f <= 100; f += 5) for (const r of ['conceder', 'rechazar', 'caduca'] as const) {
      const s = nuevasFacciones(); for (const x of FACS) s.favor[x] = 100 - f; s.favor[fac] = f; s.actual = { fac, i: 0, era: 2, queda: 0.001 };
      const antes = { ...s.favor }, dicho = consecuencias(s, r); expect(s.favor).toEqual(antes); expect(s.actual).toBeTruthy(); // mirar no cambia nada
      if (r === 'caduca') { const a = s.actual!; s.actual = null; tick(s, 0, 1, 0.002); s.actual = a; expect(tick(s, 0, 1, 0).caduca).toBeUndefined(); expect(tick(s, 0, 1, 0.002).caduca).toBeTruthy(); } else expect(resolver(s, r === 'conceder', RICO).ok).toBe(true);
      expect(dicho[0].fac).toBe(fac);
      for (const x of FACS) {
        const c = dicho.find((q) => q.fac === x); if (!c) { expect(Math.round(s.favor[x])).toBe(antes[x]); continue; }
        expect(c.antes).toBe(antes[x]); expect(c.despues).toBe(Math.round(s.favor[x])); if (textoEfecto(s, x)) expect(c.efecto).toContain(textoEfecto(s, x)); else expect(c.efecto).not.toMatch(/content|siguen? enfadad/);
      }
    }
  });
  it('el ejemplo de la tarjeta: campesinos con 28', () => {
    const s = nuevasFacciones(); s.favor.campesinos = 28; s.actual = { fac: 'campesinos', i: 1, era: 1, queda: 9 };
    expect(consecuencias(s, 'conceder').map((c) => [c.fac, c.antes, c.despues, c.cruza])).toEqual([['campesinos', 28, 43, false], ['militares', 50, 46, false]]);
    expect(consecuencias(s, 'rechazar')).toEqual([{ fac: 'campesinos', antes: 28, despues: 18, efecto: 'enfadados: comida −8 %', cruza: true, tono: 'mal' }]);
    s.favor.campesinos = 20; expect(consecuencias(s, 'conceder')[0]).toMatchObject({ efecto: 'ya no están enfadados: se acaba lo de comida −8 %', tono: 'bien' });
    expect(FAVOR.conceder).toBeGreaterThan(-FAVOR.rival);
  });
  it('los textos de cada facción dicen el mismo número que se aplica', () => {
    for (const f of FACS) for (const v of [80, 10]) { const s = nuevasFacciones(); s.favor[f] = v; expect(v > 50 ? DEF[f].bueno : DEF[f].malo).toContain(textoEfecto(s, f)); }
  });
});
