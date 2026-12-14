import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as TC from './tecnologia';
import * as GR from './gremios';

describe('gremios y capital de alianza (v0.86)', () => {
  it('cada gremio da su bono a los miembros', () => {
    const e = E.nuevaEconomia();
    const base = { venta: TC.ventaMercado(e), obras: TC.ritmoObras(e), ataque: TC.bonoAtaqueTec(e), comida: TC.bonoRecurso(e, 'comida'), rey: TC.velocidadRey(e) };
    e.gremio = 'mercaderes'; expect(TC.ventaMercado(e)).toBeCloseTo(base.venta + 0.1);
    e.gremio = 'constructores'; expect(TC.ritmoObras(e)).toBeCloseTo(base.obras * 1.15);
    e.gremio = 'herreros'; expect(TC.bonoAtaqueTec(e)).toBeCloseTo(base.ataque + 0.08);
    e.gremio = 'granjeros'; expect(TC.bonoRecurso(e, 'comida')).toBeCloseTo(base.comida + 0.12);
    e.gremio = 'exploradores'; expect(TC.velocidadRey(e)).toBeCloseTo(base.rey * 1.1);
    expect(GR.esGremio('piratas')).toBe(false);
  });
  it('la capital defiende más cuantos más miembros (con tope)', () => {
    expect(GR.defensaCapital(3)).toBe(36);
    expect(GR.defensaCapital(50)).toBe(150);
  });
});
