import { describe, it, expect } from 'vitest';
import * as TE from './tropasEter';
import * as C from './combate';
import * as E from './economia';
import * as SAB from './arbolSaber';

describe('edificios y tropas de la Era del Éter (v0.99.291)', () => {
  it('las 6 tropas de éter se entrenan en el Colegio del Éter y son de la Era del Éter en el árbol', () => {
    expect(TE.ORDEN_ETER.length).toBe(6);
    for (const t of TE.ORDEN_ETER) { expect(C.ENTRENABLES).toContain(t); expect(C.DEFU[t].en).toBe('colegio_eter'); expect(SAB.NODO_S['tr:' + t].era).toBe(5); }
  });
  it('los tres edificios nuevos son de la Era del Éter (no de la Polar) y cada uno hace lo suyo', () => {
    for (const t of ['colegio_eter', 'destileria_eter', 'jardin_flotante'] as E.TipoEd[]) { expect(SAB.NODO_S['ed:' + t].era).toBe(5); expect(E.REQUISITO[t]?.hallazgo).toBeUndefined(); }
    expect(E.DEF.destileria_eter.produce).toMatchObject({ r: 'eter', modo: 'fijo' });
    expect(E.CARBON_MIN.destileria_eter).toBe(2);
    expect(E.ALEGRIA.jardin_flotante).toBe(16);
  });
  it('el jinete de grifo vuela', () => {
    expect(C.DEFU.jinete_grifo.vuela).toBe(true);
  });
});
