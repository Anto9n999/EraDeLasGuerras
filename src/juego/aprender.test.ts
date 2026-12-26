import { describe, expect, it } from 'vitest';
import * as AP from './aprender';
import * as E from './economia';
import * as IG from './confin';
import * as SAB from './arbolSaber';

/** una economía con lo JUSTO para pagar el nodo una vez, y con todo lo que pide antes ya sabido */
function justa(n: SAB.NodoS) {
  const e = E.nuevaEconomia(), s = SAB.nuevo(), antes = new Set(s.ap);
  for (const m of SAB.NODOS_S) if (m.id !== n.id && !m.id.startsWith('rs:') && (m.tipo === 'raiz' || m.tipo === 'sector' || m.tipo === 'grupo' || m.tipo === 'ed')) antes.add(m.id);
  const mete = (id: string) => { for (const a of SAB.antepasados(id)) if (a !== n.id && !antes.has(a)) antes.add(a); };
  mete(n.id); for (const r of n.req) if (r !== n.id) mete(r);
  antes.delete(n.id); s.ap = [...antes]; SAB.normalizar(s); s.pd = n.coste; e.saber = s; e.era = 5;
  for (const r of E.RECURSOS) e.rec[r] = (n.recursos as Record<string, number> | undefined)?.[r] ?? 0;
  e.saberes = { ...n.saberes } as never; if (n.mat) IG.dar(e, n.mat as IG.Materiales);
  return e;
}
describe('aprender en el Árbol del Saber (H068)', () => {
  it('con los recursos justos se aprende TODO y se cobra una vez', () => {
    let n = 0, conRec = 0;
    for (const d of SAB.NODOS_S) {
      if (!SAB.esReal(d) || d.tipo === 'ed') continue;
      const e = justa(d), c = AP.contexto(e, true);
      if (d.mat && !c.tieneMat!(d.mat)) throw new Error('la prueba no pone los materiales: ' + d.id);
      expect(AP.aprender(e, d.id, c), d.id).toBeNull();
      expect(SAB.sabido(e.saber!, d.id), d.id).toBe(true); expect(e.saber!.pd, d.id).toBe(0);
      for (const r of E.RECURSOS) expect(e.rec[r], `${d.id} ${r}`).toBe(0);
      for (const q of Object.values(e.saberes ?? {})) expect(q, d.id).toBe(0);
      n++; if (d.recursos) conRec++;
    }
    expect(n).toBeGreaterThan(500); expect(conRec).toBeGreaterThan(20);
  });
  it('si no llega, no cobra nada', () => {
    const d = SAB.NODO_S['tec:medicina'], e = justa(d); e.rec.madera -= 1; const antes = { ...e.rec };
    expect(AP.aprender(e, d.id, AP.contexto(e, true))).toBe('Faltan 1 de madera.'); expect(e.rec).toEqual(antes); expect(e.saber!.pd).toBe(d.coste); expect(SAB.sabido(e.saber!, d.id)).toBe(false);
  });
  it('repara las partidas que pagaron sin aprender, sin gastar puntos y una sola vez', () => {
    const e = justa(SAB.NODO_S['tec:medicina']); e.tec = { hechas: ['medicina'], actual: null } as never; const pd = e.saber!.pd;
    expect(AP.ponerAlDia(e)).toEqual(['tec:medicina']); expect(SAB.sabido(e.saber!, 'tec:medicina')).toBe(true); expect(e.saber!.pd).toBe(pd); expect(AP.ponerAlDia(e)).toEqual([]);
  });
});
