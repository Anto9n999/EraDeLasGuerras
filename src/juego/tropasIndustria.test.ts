import { describe, it, expect } from 'vitest';
import * as TI from './tropasIndustria';
import * as C from './combate';
import * as E from './economia';
import * as SAB from './arbolSaber';

describe('edificios y tropas de la Era Industrial (v0.99.292)', () => {
  it('las 6 tropas industriales se entrenan en el Fuerte de ladrillo y son de la Era Industrial en el árbol', () => {
    expect(TI.ORDEN_INDUSTRIA.length).toBe(6);
    for (const t of TI.ORDEN_INDUSTRIA) { expect(C.ENTRENABLES).toContain(t); expect(C.DEFU[t].en).toBe('fuerte_ladrillo'); expect(SAB.NODO_S['tr:' + t].era).toBe(4); }
  });
  it('los tres edificios nuevos son de la Era Industrial y cada uno hace lo suyo', () => {
    for (const t of ['fuerte_ladrillo', 'hilanderia', 'galeria_comercial'] as E.TipoEd[]) { expect(SAB.NODO_S['ed:' + t].era).toBe(4); expect(E.REQUISITO[t]?.hallazgo).toBeUndefined(); }
    expect(E.DEF.hilanderia.produce).toMatchObject({ r: 'oro', modo: 'fijo' });
    expect(E.CARBON_MIN.hilanderia).toBe(1);
    expect(E.ALEGRIA.galeria_comercial).toBe(10);
  });
});
