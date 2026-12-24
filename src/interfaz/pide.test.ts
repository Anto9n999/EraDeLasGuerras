import { describe, expect, it } from 'vitest';
import * as PDE from './pide';
const T = (id: string, prisa = false): PDE.Tarjeta => ({ id, ico: 'x', nombre: id, cuerpo: 'CUERPO' + id, pie: '', prisa });
describe('Tu ciudad pide', () => {
  it('solo una tarjeta abierta: la elegida, si no la que tiene prisa, si no la primera', () => {
    expect(PDE.abiertaDe([], null)).toBeNull();
    expect(PDE.abiertaDe([T('a'), T('b')], null)).toBe('a');
    expect(PDE.abiertaDe([T('a'), T('b', true)], null)).toBe('b');
    expect(PDE.abiertaDe([T('a'), T('b', true)], 'a')).toBe('a');
    expect(PDE.abiertaDe([T('a'), T('b')], 'ya no está')).toBe('a');
    const h = PDE.tarjetas([T('a'), T('b'), T('c')], 'b'); expect(h.match(/CUERPO/g)?.length).toBe(1); expect(h.match(/data-pet=/g)?.length).toBe(3);
  });
  it('la cifra sale del principio del texto y solo en los problemas', () => {
    expect(PDE.cifra('28 vecinos sin casa')).toBe('28'); expect(PDE.cifra('Almacén lleno')).toBeUndefined();
    expect(PDE.casillaBal({ id: 'a', icono: 'x', nivel: 'mal', texto: '28 vecinos' }, false)).toContain('<b>28</b>');
    expect(PDE.casillaBal({ id: 'a', icono: 'x', nivel: 'bien', texto: '28 vecinos' }, false)).not.toContain('<b>');
  });
});
