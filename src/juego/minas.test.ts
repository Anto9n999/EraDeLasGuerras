import { describe, it, expect } from 'vitest';
import * as M from '../mundo/mundo';
import * as MN from './minas';
import * as E from './economia';
describe('yacimientos procedimentales', () => {
  it('siempre los mismos y sobre terreno válido', () => {
    const a = MN.yacimientosEn(7000, 7000, 8400, 8400, M.tipoEn), b = MN.yacimientosEn(7000, 7000, 8400, 8400, M.tipoEn);
    expect(a).toEqual(b); expect(a.length).toBeGreaterThan(10);
    for (const y of a) { expect(MN.INFO[y.kind].terreno).toContain(M.tipoEn(y.x, y.y)); expect(M.VELOCIDAD[M.tipoEn(y.x, y.y)]).toBeGreaterThan(0); expect(y.reserva).toBe(1500 * y.riq); }
  });
  it('hay de todos los minerales por el mundo y los raros escasean', () => {
    const cuenta: Record<string, number> = {};
    for (const y of MN.yacimientosEn(7000, 7000, 10200, 10200, M.tipoEn)) cuenta[y.kind] = (cuenta[y.kind] ?? 0) + 1;
    expect(Object.keys(cuenta).length).toBeGreaterThanOrEqual(4);
    expect(cuenta.hierro ?? 0).toBeGreaterThan(cuenta.eter ?? 0);
  }, 180000);
  it('se pueden recuperar por clave', () => {
    const y = MN.yacimientosEn(7000, 7000, 8400, 8400, M.tipoEn)[0];
    expect(MN.yacimientoPorClave(y.clave, M.tipoEn)).toEqual(y);
  });
});
describe('minas', () => {
  const ciudad: E.Ciudad = { nombre: 'x', x: 0, y: 0, radio: 14, nivel: 1 };
  const nueva = (kind: string, riq = 2, nivel = 1) => {
    const e = E.nuevaEconomia(); e.poblacion = 30; e.rec.madera = 200;
    const b: E.Edificio = { id: 1, tipo: 'mina_yac', x: 5, y: 5, nivel, obra: 0, obraTotal: 1, factor: 1, asig: 5, yac: { clave: 'y:1:1', kind, riq, x: 6, y: 6 } };
    e.edificios.push(b); return { e, b };
  };
  it('produce el mineral de su veta y gasta madera en puntales', () => {
    const { e } = nueva('hierro'), sin = E.tasas({ ...E.nuevaEconomia(), poblacion: 30 }, ciudad);
    const t = E.tasas(e, ciudad);
    expect(t.hierro).toBeGreaterThan(sin.hierro + 8);
    expect(t.madera).toBeLessThan(sin.madera);
  });
  it('sin mineros no extrae; más riqueza y más nivel, más producción', () => {
    const a = nueva('plata', 1), b = nueva('plata', 3, 3);
    a.b.asig = 0;
    expect(E.tasas(a.e, ciudad).oro).toBeLessThan(E.tasas(b.e, ciudad).oro);
    expect(MN.produccionMina(3, b.b.yac as never, 1)).toBeGreaterThan(MN.produccionMina(1, b.b.yac as never, 1));
  });
  it('la era mejora la extracción', () => { const { b } = nueva('carbon'); expect(MN.produccionMina(1, b.yac as never, 4)).toBeGreaterThan(MN.produccionMina(1, b.yac as never, 1)); });
  it('se agota la reserva y deja de producir', () => {
    const { e, b } = nueva('cobre_nativo', 1), m = MN.nuevasMinas(); const av: string[] = [];
    for (let t = 0; t < 400; t++) av.push(...MN.tick(m, e.edificios as never, 200, 10, () => 5, () => 0.999));
    expect(MN.quedan(m, b.yac!)).toBe(0); expect(av.join()).toContain('agotado');
    expect(MN.inactivas(m, e.edificios as never)).toEqual([1]);
    e.fuegos = [1];
    expect(E.tasas(e, ciudad).cobre).toBeLessThanOrEqual(E.tasas({ ...E.nuevaEconomia(), poblacion: 30 }, ciudad).cobre);
  });
  it('derrumbes cierran la galería un rato', () => {
    const { e, b } = nueva('granito'), m = MN.nuevasMinas();
    const av = MN.tick(m, e.edificios as never, 0, 60, () => 1, () => 0);
    expect(av.join()).toContain('Derrumbe'); expect(m.cerradas[b.id]).toBe(MN.CIERRE);
    for (let t = 0; t < 10; t++) MN.tick(m, e.edificios as never, 100, 10, () => 1, () => 0.999);
    expect(m.cerradas[b.id]).toBeUndefined();
  });
  it('lejos del almacén rinde menos (cochera ayuda)', () => {
    const { e, b } = nueva('hierro'); b.x = 120; b.y = 0;
    const lejos = E.logistica(e, ciudad, b); expect(lejos).toBeLessThan(1);
    e.edificios.push({ id: 9, tipo: 'cochera', x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });
    expect(E.logistica(e, ciudad, b)).toBeGreaterThan(lejos);
  });
  it('choques con cuevas: tiran dados, dejan alerta y vencen', () => {
    const { e, b } = nueva('hierro'), m = MN.nuevasMinas();
    expect(MN.tirarChoques(m, e.edificios as never, 60, 0, () => 0)).toEqual([1]);
    expect(MN.tirarChoques(m, e.edificios as never, 60, 0, () => 0.99)).toEqual([]);
    m.alertas[b.id] = { prof: 2, amenaza: [], t: 10 };
    expect(MN.tirarChoques(m, e.edificios as never, 60, 0, () => 0)).toEqual([]);
    expect(MN.tickAlertas(m, 4)).toEqual([]); expect(MN.tickAlertas(m, 7)).toEqual([1]); expect(m.alertas[b.id]).toBeUndefined();
  });
  it('cada minero necesita un pico de nivel suficiente', () => {
    const { e, b } = nueva('hierro', 2, 1); // hierro = nivel 2
    const base = E.tasas(e, ciudad).hierro;
    e.picosMin = { [b.id]: 0 }; expect(E.tasas(e, ciudad).hierro).toBeLessThan(base - 5);
    e.picosMin = { [b.id]: 5 }; expect(E.tasas(e, ciudad).hierro).toBeCloseTo(base, 5);
    e.picosMin = { [b.id]: 2 }; const medio = E.tasas(e, ciudad).hierro; expect(medio).toBeLessThan(base); expect(medio).toBeGreaterThan(E.tasas({ ...e, picosMin: { [b.id]: 0 } }, ciudad).hierro);
  });
  it('el reparto de picos respeta el nivel mínimo', () => {
    const r = MN.repartirPicos({ 1: 3, 3: 4 }, [{ id: 1, tier: 3, asig: 5 }, { id: 2, tier: 1, asig: 5 }]);
    expect(r[1]).toBe(4); expect(r[2]).toBe(3);
    expect(MN.fraccionPicos(undefined, 1, 5)).toBe(1); expect(MN.fraccionPicos({ 1: 2 }, 1, 4)).toBe(0.5); expect(MN.fraccionPicos({}, 1, 4)).toBe(0);
  });
  it('una colonia solo es pueblo con 3 casas dentro', () => {
    const col = { tipo: 'colonia', x: 100, y: 100, obra: 0 }, casa = (x: number) => ({ tipo: 'casa', x, y: 100, obra: 0 });
    expect(MN.coloniaAsentada([col, casa(101), casa(102)], col, 9)).toBe(false);
    expect(MN.coloniaAsentada([col, casa(101), casa(102), casa(103)], col, 9)).toBe(true);
    expect(MN.coloniaAsentada([col, casa(101), casa(102), casa(140)], col, 9)).toBe(false);
  });
});
