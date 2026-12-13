import { describe, it, expect } from 'vitest';
import * as K from './castillo';
describe('castillo y rangos', () => {
  it('15 nombres, 3 por era', () => { expect(K.NOMBRES_CASTILLO.length).toBe(15); expect(K.eraCastillo(1)).toBe(1); expect(K.eraCastillo(3)).toBe(1); expect(K.eraCastillo(4)).toBe(2); expect(K.eraCastillo(15)).toBe(5); expect(K.subnivelCastillo(5)).toBe(1); });
  it('empieza de hidalgo y asciende hasta Rey', () => {
    expect(K.rangoDe(1, 1, 0).titulo).toBe('Hidalgo');
    expect(['Caballero', 'Barón', 'Conde', 'Duque']).toEqual([2, 3, 4, 5].map((n) => K.rangoDe(n, 1, 0).titulo));
    expect(K.rangoDe(6, 2, 0).titulo).toBe('Rey');
  });
  it('el aspecto de Rey cambia con la era', () => {
    const s = [2, 3, 4, 5].map((e) => K.rangoDe(8, e, 0).skin);
    expect(new Set(s).size).toBe(4);
    expect(s.every((x) => x >= 5 && x <= 8)).toBe(true);
  });
  it('Emperador exige castillo y dominio', () => {
    expect(K.rangoDe(12, 4, K.CONTROL_EMPERADOR - 1).titulo).toBe('Rey');
    expect(K.rangoDe(9, 4, 99).titulo).toBe('Rey');
    expect(K.rangoDe(10, 4, K.CONTROL_EMPERADOR).titulo).toBe('Emperador');
    expect(K.proximoRango(15, 99)).toBeNull();
    expect(K.proximoRango(7, 0)).toMatch(/Emperador/);
  });
  it('dominio: poblados + alianzas×2 + colonias', () => { expect(K.controlTerritorio({ poblados: 2, alianzas: 2, colonias: 1 })).toBe(7); });
});
