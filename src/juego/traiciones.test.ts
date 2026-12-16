import { describe, it, expect } from 'vitest';
import * as T from './traiciones';

const f = (o: Partial<T.Foto> = {}): T.Foto => ({ animo: 60, dia: 10, tropas: 10, ...o });

describe('traiciones', () => {
  it('con buen ánimo nadie conspira', () => {
    const e = T.nuevo();
    for (let i = 0; i < 200; i++) expect(T.tick(e, f({ animo: 80 }), 10)).toBeNull();
    expect(e.leal.escama).toBe(100);
  });
  it('con el pueblo triste el conde acaba conspirando y luego se alza', () => {
    const e = T.nuevo();
    let r = null;
    for (let i = 0; i < 500 && !r; i++) r = T.tick(e, f({ animo: 20 }), 5);
    expect(r).toEqual({ suceso: 'conjura', quien: 'escama' });
    let r2 = null;
    for (let i = 0; i < 100 && !r2; i++) r2 = T.tick(e, f({ animo: 20 }), 5);
    expect(r2).toEqual({ suceso: 'alzamiento', quien: 'escama' });
    expect(e.rebelion).toBe('escama');
    expect(T.tick(e, f({ animo: 20 }), 5)).toBeNull(); // durante la rebelión no hay más conjuras
    expect(T.sofocar(e)).toBe('escama');
    expect(e.leal.ceniza).toBeGreaterThan(T.UMBRAL);
    expect(e.sofocadas).toBe(1);
  });
  it('al principio o sin ejército no hay traiciones', () => {
    const e = T.nuevo(); e.leal.colmillo = 0;
    expect(T.tick(e, f({ dia: 2 }), 1)).toBeNull();
    expect(T.tick(e, f({ tropas: 2 }), 1)).toBeNull();
    expect(T.tick(e, f(), 1)?.quien).toBe('colmillo');
  });
  it('comprar o desterrar acaba la conjura', () => {
    const e = T.nuevo(); e.leal.ceniza = 10; T.tick(e, f(), 1);
    expect(e.conjura?.quien).toBe('ceniza');
    expect(T.resolver(e, 'comprar')).toBe(true);
    expect(e.conjura).toBeNull(); expect(e.leal.ceniza).toBe(55);
    expect(T.resolver(e, 'desterrar')).toBe(false);
    e.leal.colmillo = 5; T.tick(e, f(), 1); T.resolver(e, 'encarcelar');
    expect(e.leal.colmillo).toBe(T.LEAL_INICIAL + 6); expect(e.desterrados).toBe(1); expect(T.animo(e)).toBe(0);
    e.leal.escama = 5; T.tick(e, f(), 1); T.resolver(e, 'desterrar'); expect(T.animo(e)).toBe(-T.ANIMO_DESTIERRO);
  });
  it('rebeldes: un 30 % del ejército, entre 1 y 8', () => {
    expect(T.rebeldes(0)).toBe(0); expect(T.rebeldes(2)).toBe(1); expect(T.rebeldes(10)).toBe(3); expect(T.rebeldes(100)).toBe(8);
  });
  it('normalizar repara datos viejos', () => {
    const e = T.normalizar({ leal: { escama: 500 } as never, conjura: { quien: 'nadie' as never, queda: 3 } });
    expect(e.leal.escama).toBe(100); expect(e.leal.ceniza).toBe(T.LEAL_INICIAL); expect(e.conjura).toBeNull();
  });
});
