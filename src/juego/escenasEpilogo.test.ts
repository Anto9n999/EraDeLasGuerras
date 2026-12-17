import { describe, expect, it } from 'vitest';
import { IDS, HISTORIAS } from './historias';
import type { IdFinal } from './historias';
import { epilogoDe, tipoEpilogo, visitaDe } from './escenasEpilogo';

describe('epílogos (v0.99.147)', () => {
  it('cada final de cada historia tiene su epílogo con guion y pistas', () => {
    for (const id of IDS) for (const fin of Object.keys(HISTORIAS[id].finales) as IdFinal[]) {
      const e = epilogoDe(id, fin, 'Villa'), t = tipoEpilogo(id, fin);
      expect(e.guion.length, id + fin).toBeGreaterThan(4); expect(e.pistas.length).toBe(3); expect(e.guion[e.guion.length - 1].t).toBe('cumple');
      expect(!!e.sinDama).toBe(t === 'tragico'); expect(e.enCasa).toBe(true);
      const quien = new Set(['narr', 'rey', 'dama', ...e.actores.map((a) => a.id)]);
      for (const p of e.guion) if ('q' in p) expect(quien.has(p.q), `${id}${fin} ${p.q}`).toBe(true);
    }
  });
  it('con boda → tipo boda; sin boda → legado; trágico → trágico', () => {
    expect(tipoEpilogo('marfil', 'tragico')).toBe('tragico');
    const f = HISTORIAS.marfil.finales; const a = (Object.keys(f) as IdFinal[]).filter((k) => k !== 'tragico');
    for (const k of a) expect(tipoEpilogo('marfil', k)).toBe(f[k].esposa ? 'boda' : 'legado');
  });
  it('la visita a tu esposa existe para las 14 (Reina y consorte)', () => {
    for (const id of IDS) for (const rn of [true, false]) { const e = visitaDe(id, rn, 'Hola', 0.5); expect(e.guion[e.guion.length - 1].t).toBe('cumple'); expect(e.pistas.length).toBe(3); expect(e.sinDama).toBeFalsy(); }
  });
});
