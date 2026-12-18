import { describe, it, expect } from 'vitest';
import * as D from './destacamentos';
import type { Compania } from './mando';
const comp = (ac = 0): Compania => ({ id: 1, nombre: 'X', rango: 'sargento', oficial: 'Y', miembros: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], formacion: 'linea', ang: 0, acemilas: ac, mision: { tipo: 'guardia', x: 0, y: 0 } });
describe('destacamentos: víveres', () => {
  it('a más soldados, más acémilas; como mucho 6 h', () => {
    expect(D.capacidad(10, 0)).toBe(0);
    expect(D.capacidad(10, 20)).toBe(2 * 3600);
    expect(D.capacidad(10, 600)).toBe(D.MAX_VIV);
    expect(D.acemilasParaMax(10)).toBe(3);
    expect(D.acemilasParaMax(40)).toBeGreaterThan(D.acemilasParaMax(10));
  });
  it('sin víveres aguantan 1 h y luego mueren; con alforjas llenas duran más', () => {
    const c = comp(0); c.viv = 0;
    expect(D.actualizar(c, 3500, false, false, 10).muertos).toBe(0);
    const r = D.actualizar(c, 100 + D.MUERE_CADA * 2, false, false, 10); expect(r.muertos).toBe(2);
    const b = comp(3); b.viv = 0;
    const g = D.actualizar(b, D.REPONE, true, false, 10); expect(b.viv).toBe(D.MAX_VIV); expect(g.gasto).toBeCloseTo(60);
    D.actualizar(b, 5 * 3600, false, false, 10); expect(b.viv).toBe(3600); expect(b.hambre).toBe(0);
  });
  it('convoy: deja reserva en el puesto', () => {
    const c = comp(0); c.viv = 0;
    expect(D.mandarConvoy(c, 60)).toBe(true); expect(D.mandarConvoy(c, 60)).toBe(false);
    const r = D.actualizar(c, D.viajeConvoy(60), false, true, 10); expect(r.llega).toBe(true);
    D.actualizar(c, 100, false, true, 10); expect(c.hambre).toBe(0); expect(c.reserva).toBeLessThan(D.SEG_CONVOY);
    expect(D.costeConvoy(10)).toBe(20);
  });
});

import * as B from './bagajes';
describe('bagajes', () => {
  it('cada era abre el suyo y los viejos siguen; la polar aparte', () => {
    expect(B.abierto('camion', 3, false)).toBe(false);
    expect(B.abierto('camion', 4, false)).toBe(true);
    expect(B.abierto('porteador', 5, false)).toBe(true);
    expect(B.abierto('trineo_perros', 5, false)).toBe(false);
    expect(B.abierto('trineo_perros', 1, true)).toBe(true);
    expect(B.epocaPolar({ hallazgos: ['vuelo_polar'] })).toBe(true);
  });
  it('carga: más soldados piden más transporte; en la nieve solo los de nieve cargan entero', () => {
    const c = comp(1);
    expect(B.cargaDe(c)).toBe(20);
    B.cambiar(c, 'camion', 1);
    expect(B.cargaDe(c)).toBe(240);
    expect(B.cargaDe(c, true)).toBe(120);
    B.cambiar(c, 'trineo_perros', 1);
    expect(B.cargaDe(c, true)).toBe(190);
    expect(c.acemilas).toBe(0);
    expect(B.cambiar(c, 'oruga_polar', -1)).toBe(false);
  });
});
import * as FL from './flora';
import { motivoNoEscudoArma } from './equipoRey';
describe('consumibles del Rey y escudo', () => {
  it('elige el mejor objeto para curar o para la resistencia', () => {
    const m: FL.Mochila = { venda: 2, pocion_vida: 1, infusion: 1, cecina: 1 };
    expect(FL.mejorPara(m, 'cura')).toBe('pocion_vida');
    expect(FL.mejorPara(m, 'vigor')).toBe('cecina');
    expect(FL.cuantosPara(m, 'vigor')).toBe(2);
    expect(FL.mejorPara({}, 'cura')).toBe(null);
    expect(FL.ED_LUGAR.campo).toBe(null);
    expect(FL.RECETAS.find((r) => r.id === 'venda')!.lugar).toBe('campo');
  });
  it('el escudo solo con arma corta o cuchillo', () => {
    expect(motivoNoEscudoArma('larga', true, true)).not.toBe(null);
    expect(motivoNoEscudoArma('corta', false, false)).toBe(null);
    expect(motivoNoEscudoArma(null, false, true)).toBe(null);
    expect(motivoNoEscudoArma(null, false, false)).not.toBe(null);
  });
});
