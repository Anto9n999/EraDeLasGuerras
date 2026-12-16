import { describe, it, expect } from 'vitest';
import * as MV from './maravillas';

describe('maravillas del mundo', () => {
  it('un solar por región, determinista, en suelo firme', () => {
    const llano = () => true, sin = () => 0;
    const a = MV.sitiosEn(0, 0, MV.REGION * 2, MV.REGION * 2, llano, sin);
    const b = MV.sitiosEn(0, 0, MV.REGION * 2, MV.REGION * 2, llano, sin);
    expect(a.length).toBeGreaterThanOrEqual(4);
    expect(a).toEqual(b);
    expect(MV.tipoDe(a[0].clave)).toBe(a[0].tipo);
    expect(a[0].nombre).toContain(MV.TIPOS[a[0].tipo].nombre);
  });
  it('aportar cuesta recursos y los bonos se suman por maravilla', () => {
    expect(MV.costeAporte()).toEqual({ oro: 250, piedra: 125, hierro: 50 });
    expect(MV.motivoNoAportar({ oro: 250, piedra: 125, hierro: 49 })).toMatch(/hierro/);
    expect(MV.motivoNoAportar({ oro: 250, piedra: 125, hierro: 50 })).toBeNull();
    const e = { maravillas: ['biblioteca', 'puerta', 'puerta'] };
    expect(MV.investigacionExtra(e)).toBeCloseTo(1.15);
    expect(MV.defensaExtra(e)).toBe(120);
    expect(MV.comidaExtra(e)).toBe(0);
  });
});
