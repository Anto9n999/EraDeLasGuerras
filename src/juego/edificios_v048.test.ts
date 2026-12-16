import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as B from './bestias';
import { valorEra } from './mejorasEra';

const ed = (tipo: E.TipoEd, id = 1): E.Edificio => ({ id, tipo, x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });

describe('bestias y salón del trono (v0.48)', () => {
  it('establo, corral y nido dan plazas y hacen más fuerte solo a su familia', () => {
    const e = E.nuevaEconomia();
    const antes = B.capacidadEstablo(e);
    expect(B.multFamilia(e, 'raptor')).toBe(1);
    e.edificios.push(ed('establo'), ed('corral', 2));
    expect(B.capacidadEstablo(e)).toBe(antes + 6);
    expect(B.multFamilia(e, 'raptor')).toBeCloseTo(valorEra('establo', 1));
    expect(B.multFamilia(e, 'triceratops')).toBeCloseTo(valorEra('corral', 1));
    expect(B.multFamilia(e, 'dragon_fuego')).toBe(1);
    e.edificios.push(ed('nido_dragones', 3));
    expect(B.multFamilia(e, 'fenix')).toBeCloseTo(valorEra('nido_dragones', 1));
  });
  it('la montura del Rey se beneficia de su establo', () => {
    const e = E.nuevaEconomia(), est = B.nuevoEstablo();
    const b = B.nuevaBestia(est, 'raptor', 0, 0);
    est.montura = b.id; b.lugar = 'montura';
    const sin = B.extrasRey(est, e).vida;
    e.edificios.push(ed('establo'));
    expect(B.extrasRey(est, e).vida).toBeGreaterThan(sin);
  });
  it('la casa del domador mejora la captura y hace crecer antes a las crías', () => {
    const e = E.nuevaEconomia(), est = B.nuevoEstablo();
    expect(B.bonoDomador(e)).toBe(0);
    e.edificios.push(ed('domador'));
    expect(B.probCaptura('triceratops', 0, B.bonoDomador(e))).toBeGreaterThan(B.probCaptura('triceratops', 0));
    expect(B.probCaptura('raptor', 0, 0.9)).toBeLessThan(1);
    const c = B.nuevaBestia(est, 'raptor', 0, 100);
    B.simularEstablo(est, e, 10);
    expect(c.crece).toBeCloseTo(100 - 10 * (1 + E.efectosClases(e).crias + valorEra('domador', 1)));
  });
  it('el salón del trono da vida al Rey y 2 tratados más', () => {
    const e = E.nuevaEconomia();
    const t = E.maxTratados(e);
    expect(E.vidaTrono(e)).toBe(0);
    e.edificios.push(ed('trono'));
    expect(E.maxTratados(e)).toBe(t + 2);
    expect(E.vidaTrono(e)).toBe(valorEra('trono', 1));
  });
});
