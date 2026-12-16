import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as DI from './distritos';
import * as CF from './confort';
import * as SO from './sociedad';

const ed = (id: number, tipo: E.TipoEd, x: number, y = 100): E.Edificio => ({ id, tipo, x, y, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });
const pintar = (e: E.Economia, i: number, x0: number, y0: number, w: number, h: number) => { for (let x = x0; x < x0 + w; x++) for (let y = y0; y < y0 + h; y++) DI.pintar(e, i, x, y); };

describe('distritos con normas (v0.77)', () => {
  it('se pintan casillas; una casilla solo es de un distrito', () => {
    const e = E.nuevaEconomia();
    expect(DI.nuevo(e)).toBe(0); expect(DI.nuevo(e)).toBe(1);
    pintar(e, 0, 0, 0, 3, 3);
    expect(DI.distritoEn(e, 1, 1)).toBe(0);
    DI.pintar(e, 1, 1, 1);
    expect(DI.distritoEn(e, 1, 1)).toBe(1);
    expect(e.distritos![0].casillas.length).toBe(8);
    expect(DI.borrar(e, 1, 1)).toBe(true);
    expect(DI.distritoEn(e, 1, 1)).toBe(-1);
  });
  it('como mucho 2 normas por distrito', () => {
    const e = E.nuevaEconomia(); DI.nuevo(e);
    expect(DI.alternarNorma(e, 0, 'artesanos')).toBeNull();
    expect(DI.alternarNorma(e, 0, 'brigada')).toBeNull();
    expect(DI.alternarNorma(e, 0, 'peatonal')).toMatch(/como mucho/);
    expect(DI.alternarNorma(e, 0, 'artesanos')).toBeNull(); // quitarla
    expect(e.distritos![0].normas).toEqual(['brigada']);
  });
  it('las normas cambian producción, desgaste, comodidad, impuestos y ánimo solo dentro del distrito', () => {
    const e = E.nuevaEconomia(); DI.nuevo(e);
    const g = ed(1, 'granja', 100), fuera = ed(2, 'granja', 200), casa = ed(3, 'casa', 104);
    e.edificios.push(g, fuera, casa);
    pintar(e, 0, 95, 95, 15, 15);
    DI.alternarNorma(e, 0, 'artesanos');
    expect(DI.multProd(e, g)).toBeCloseTo(1.15);
    expect(DI.multProd(e, fuera)).toBe(1);
    expect(DI.multDesgaste(e, g)).toBeCloseTo(1.3);
    const antes = CF.objetivo(e, casa);
    DI.alternarNorma(e, 0, 'artesanos'); DI.alternarNorma(e, 0, 'tranquilo'); DI.alternarNorma(e, 0, 'impuesto');
    expect(CF.objetivo(e, casa)).toBe(antes + 1);
    expect(CF.impuestosExtra(e)).toBeGreaterThanOrEqual(0.15);
    const cs = SO.causas(SO.nuevaSociedad(), e).map((c) => c.texto);
    expect(cs.some((t) => t.includes('barrio tranquilo'))).toBe(true);
    expect(cs.some((t) => t.includes('impuesto de barrio'))).toBe(true);
    E.simular(e, { nombre: 'x', x: 100, y: 100, radio: 14, nivel: 1 }, 0.1);
    expect(g.normaProd).toBeCloseTo(0.9);
  });
});
