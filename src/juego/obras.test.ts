import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as O from './obras';
import * as TR from './transporte';

const ciudad = (): E.Ciudad => ({ nombre: 'x', x: 100, y: 100, radio: 14, nivel: 1 });
const correr = (e: E.Economia, c: E.Ciudad, seg: number) => { for (let t = 0; t < seg; t += 0.25) { O.actualizarObreros(e, c, 0.25); E.simular(e, c, 0.25); } };

describe('obras con obreros (v0.45)', () => {
  it('sin materiales llevados ni obreros en ella, la obra no avanza', () => {
    const e = E.nuevaEconomia(); e.obreros = [];
    const b: E.Edificio = { id: 7, tipo: 'casa', x: 110, y: 100, nivel: 1, obra: 10, obraTotal: 10, factor: 1, falta: { madera: 60 } };
    e.edificios.push(b);
    E.simular(e, ciudad(), 5);
    expect(b.obra).toBe(10);
    expect(E.ritmoObra(e, 7, b.falta)).toBe(0);
  });
  it('los obreros llevan los materiales en viajes y luego construyen hasta terminar', () => {
    const e = E.nuevaEconomia(); e.obreros = []; e.poblacion = 0;
    const c = ciudad();
    const b: E.Edificio = { id: 7, tipo: 'casa', x: 120, y: 100, nivel: 1, obra: 10, obraTotal: 10, factor: 1, falta: { madera: 100, piedra: 30 } };
    e.edificios.push(b);
    correr(e, c, 3);
    expect(e.obreros.length).toBe(2);
    expect(e.obreros.every((o) => o.estado === 'lleva')).toBe(true);
    expect(b.obra).toBe(10); // aún de camino
    correr(e, c, 60);
    expect(b.falta).toBeUndefined();
    expect(b.obra).toBe(0);
    expect(E.activo(b)).toBe(true);
  });
  it('si se cancela la obra, el obrero devuelve lo que llevaba', () => {
    const e = E.nuevaEconomia(); e.obreros = []; e.rec.madera = 0;
    const c = ciudad();
    e.edificios.push({ id: 7, tipo: 'casa', x: 160, y: 100, nivel: 1, obra: 10, obraTotal: 10, factor: 1, falta: { madera: 30 } });
    correr(e, c, 2);
    e.edificios = [];
    correr(e, c, 40);
    expect(e.rec.madera).toBeGreaterThanOrEqual(30);
    expect(e.obreros.every((o) => o.estado === 'libre')).toBe(true);
  });
  it('más vecinos = más obreros', () => {
    const e = E.nuevaEconomia();
    e.poblacion = 0; expect(O.numObreros(e)).toBe(2);
    e.poblacion = 30; expect(O.numObreros(e)).toBe(7);
  });
});

describe('caravanas (v0.45)', () => {
  it('tardan según la distancia y llegan con su carga', () => {
    const t = TR.nuevoTransporte();
    const v = TR.enviar(t, 'Jade', { x: 0, y: 0 }, { x: 2000, y: 0 }, { oro: 50, madera: 0 });
    expect(v.dur).toBeCloseTo(2000 / TR.VEL_CARAVANA);
    expect(v.carga).toEqual({ oro: 50 });
    expect(TR.avanzar(t, 50)).toEqual([]);
    expect(TR.posicion(v).x).toBeCloseTo(1000);
    expect(TR.avanzar(t, 60).length).toBe(1);
    expect(t.envios.length).toBe(0);
  });
  it('lo que se cobra poco a poco sale en caravana cada cierto tiempo (y lo decimal espera)', () => {
    const t = TR.nuevoTransporte();
    for (let i = 0; i < 10; i++) TR.acumular(t, 'comercio:jade', 'Jade', { x: 0, y: 0 }, { oro: 2.55 });
    expect(TR.despachar(t, 60, () => ({ x: 10, y: 0 }))).toEqual([]);
    const s = TR.despachar(t, 60, () => ({ x: 10, y: 0 }));
    expect(s.length).toBe(1);
    expect(s[0].carga.oro).toBe(25);
    expect(t.pendiente['comercio:jade'].carga.oro).toBeCloseTo(0.5);
  });
  it('llegan al almacén más cercano a su origen', () => {
    expect(TR.masCercano([{ x: 0, y: 0 }, { x: 50, y: 0 }], { x: 100, y: 0 })).toEqual({ x: 50, y: 0 });
  });
});
describe('velocidad de las caravanas por era (v0.45)', () => {
  it('cada era viajan más rápido', () => {
    for (let e = 2; e <= 5; e++) expect(TR.velCaravana(e)).toBeGreaterThan(TR.velCaravana(e - 1));
  });
});
