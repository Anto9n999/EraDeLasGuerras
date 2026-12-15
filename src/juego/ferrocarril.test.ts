import { describe, it, expect } from 'vitest';
import * as FC from './ferrocarril';

describe('ferrocarril (v0.99.57)', () => {
  it('cuantos más vagones, más lento; si se pasa de la potencia, no arranca', () => {
    const t = (n: number) => ({ loco: 'salamandra', vagones: Array(n).fill('carga') as FC.TipoVagon[] });
    expect(FC.duracion(t(0))).toBe(120);
    expect(FC.duracion(t(3))).toBeGreaterThan(FC.duracion(t(2)));
    expect(FC.duracion(t(6))).toBeGreaterThan(FC.duracion(t(5)));
    expect(FC.arranca(t(6))).toBe(true);
    expect(FC.arranca(t(7))).toBe(false);
    expect(FC.duracion(t(7))).toBe(Infinity);
  });
  it('una locomotora más fuerte arrastra lo que otra no puede', () => {
    const v = Array(8).fill('carga') as FC.TipoVagon[];
    expect(FC.arranca({ loco: 'salamandra', vagones: v })).toBe(false);
    expect(FC.arranca({ loco: 'dragon', vagones: v })).toBe(true);
  });
  it('más vagones traen más por viaje y la estación de más nivel, más', () => {
    const a = FC.cargaViaje({ loco: 'salamandra', vagones: ['carga'] }, 1).rec.oro!;
    const b = FC.cargaViaje({ loco: 'salamandra', vagones: ['carga', 'carga'] }, 1).rec.oro!;
    expect(b).toBe(2 * a);
    expect(FC.cargaViaje({ loco: 'salamandra', vagones: ['carga'] }, 3).rec.oro!).toBeGreaterThan(a);
    expect(FC.cargaViaje({ loco: 'salamandra', vagones: ['pasajeros'] }, 1).familias).toBe(1);
  });
  it('las partidas antiguas empiezan con la Salamandra y dos vagones; el blindado defiende', () => {
    const t = FC.normalizar(undefined);
    expect(t.loco).toBe('salamandra');
    expect(t.vagones).toEqual(['carga', 'carga']);
    expect(FC.defensa({ loco: 'dragon', vagones: ['blindado', 'carga'] })).toBe(25);
    expect(FC.maxVagones(1)).toBeLessThan(FC.maxVagones(3));
  });
});
