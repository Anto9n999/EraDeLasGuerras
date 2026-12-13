import { describe, it, expect } from 'vitest';
import * as O from './ofertas';
import * as IM from './imperios';
import * as FL from './flora';
describe('contactos encubiertos', () => {
  const d = IM.IMPERIOS.find((x) => x.id === 'jade')!;
  it('solo con confianza y no hostiles', () => {
    const est = IM.nuevosImperios();
    expect(O.hayContacto(d, { ...est.jade, rel: 10, pacto: 'ninguno' })).toBe(false);
    expect(O.hayContacto(d, { ...est.jade, rel: 40 })).toBe(true);
    expect(O.hayContacto(IM.IMPERIOS.find((x) => x.actitud === 'hostil')!, { ...est.jade, rel: 90 })).toBe(false);
  });
  it('ofertas deterministas y válidas', () => {
    const a = O.ofertasDe(d), b = O.ofertasDe(d);
    expect(a).toEqual(b); expect(a.length).toBe(4);
    for (const o of a) if (o.item) expect(FL.ITEMS[o.item]).toBeTruthy();
  });
  it('compra, encargo y mapa', () => {
    const [compra, encargo, , mapa] = O.ofertasDe(d);
    const m: FL.Mochila = {}, rec = { oro: 500 }, hechas: O.Hechas = {}, r = { ...IM.nuevosImperios().jade, rel: 50 };
    expect(O.motivoNo(encargo, hechas, 1, m, rec.oro, true)).toContain('faltan');
    O.aceptar(compra, hechas, 1, m, rec, r, () => null);
    expect(rec.oro).toBe(410); expect(FL.cuantos(m, compra.item!)).toBe(3);
    expect(O.motivoNo(compra, hechas, 2, m, rec.oro, true)).toContain('Vuelve');
    FL.dar(m, encargo.item!, 4);
    O.aceptar(encargo, hechas, 1, m, rec, r, () => null);
    expect(rec.oro).toBe(570); expect(r.rel).toBe(56);
    expect(O.motivoNo(mapa, hechas, 1, m, rec.oro, false)).toContain('todos');
    O.aceptar(mapa, hechas, 1, m, rec, r, () => 'Descubres X');
    expect(O.motivoNo(mapa, hechas, 99, m, rec.oro, true)).toContain('Ya');
  });
});
