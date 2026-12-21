import { describe, it, expect } from 'vitest';
import * as RZ from './rarezas';
import * as CO from './colecciones';
import { T } from '../mundo/mundo';
describe('rarezas del momento', () => {
  it('salen solo con su condición y en su bioma', () => {
    const noche = { noche: true, tiempo: 'despejado', estacion: 'verano' }, dia = { ...noche, noche: false };
    expect(RZ.posibles(T.PRADERA, noche)).toContain('polilla_luna');
    expect(RZ.posibles(T.PRADERA, dia)).not.toContain('polilla_luna');
    expect(RZ.posibles(T.CIENAGA, { ...dia, tiempo: 'tormenta' })).toContain('sapo_tormenta');
    expect(RZ.posibles(T.PROFUNDO, noche)).toEqual([]);
    expect(RZ.elegir([], 0.5)).toBeNull(); expect(RZ.elegir(['flor_luna'], 0.99)).toBe('flor_luna');
  });
});
describe('colecciones por zona', () => {
  it('reparte, cobra al 50 % y al 90 %, y da el bono al completar', () => {
    expect(CO.zonaTerreno(T.CENIZA)).toBe(3); expect(CO.zonaTerreno(T.PRADERA)).toBe(1); expect(CO.zonaTerreno(T.GEISERES)).toBe(4);
    const L = CO.repartir(Array.from({ length: 10 }, (_, i) => ({ cat: 'fauna' as const, clave: 'f' + i, zonas: [1] })));
    const sabe5 = (k: string) => +k.slice(1) < 5, cob: Record<string, 1> = {};
    expect(CO.nuevos(L, sabe5, cob).map((h) => h.u)).toEqual([0]);
    cob[CO.claveHito(1, 'fauna', 0)] = 1;
    expect(CO.nuevos(L, (k) => +k.slice(1) < 9, cob).map((h) => h.u)).toEqual([1]);
    expect(CO.bonoZona(cob, 1, 'fauna')).toBe(0); cob[CO.claveHito(1, 'fauna', 1)] = 1; expect(CO.bonoZona(cob, 1, 'fauna')).toBe(CO.BONO.fauna);
  });
});
