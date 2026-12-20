import { describe, it, expect } from 'vitest';
import { FAUNA } from './fauna';
import { LARGO_M, pxObjetivo, PX_POR_METRO, ESCALA_DECO, CASTILLO_K } from './escalas';

describe('escalas reales (v1.9.4)', () => {
  it('todos los animales tienen su medida real', () => {
    for (const id of Object.keys(FAUNA)) expect(LARGO_M[id], id).toBeGreaterThan(0);
    for (const id of Object.keys(LARGO_M)) expect(FAUNA[id as keyof typeof FAUNA], id).toBeDefined();
  });
  it('el tamaño sale proporcional al Rey (1,75 m = 16 px)', () => {
    expect(PX_POR_METRO * 1.75).toBeCloseTo(16, 5);
    expect(pxObjetivo(3.5)).toBeCloseTo(32, 0);
  });
  it('lo grande es más grande que el Rey y lo pequeño no se desmadra', () => {
    expect(pxObjetivo(LARGO_M.elefante)).toBeGreaterThan(pxObjetivo(LARGO_M.caballo));
    expect(pxObjetivo(LARGO_M.caballo)).toBeGreaterThan(pxObjetivo(LARGO_M.perro));
    expect(pxObjetivo(LARGO_M.gallina)).toBeLessThan(10);
    expect(pxObjetivo(LARGO_M.abeja)).toBeGreaterThanOrEqual(5.5);
    expect(pxObjetivo(LARGO_M.ballena)).toBeGreaterThan(100);
  });
  it('los árboles miden varias veces el Rey y el castillo es mayor que un edificio', () => {
    for (const k of Object.values(ESCALA_DECO)) expect(k).toBeGreaterThan(1.5);
    expect(64 * CASTILLO_K).toBeGreaterThan(32 * 2);
  });
});

import { ESCALA_BESTIA, escalaMontura } from './escalas';
describe('escalas de bestias (v1.9.4b)', () => {
  it('los gigantes crecen y la montura se limita', () => {
    expect(ESCALA_BESTIA.braquiosaurio).toBeGreaterThan(ESCALA_BESTIA.trex);
    expect(escalaMontura('braquiosaurio')).toBe(1.5);
    expect(escalaMontura('raptor')).toBe(1);
  });
});

import { ESCALA_FLORA } from './escalas';
import { PLANTAS } from './flora';
describe('escalas de plantas (v1.9.4b)', () => {
  it('toda forma de planta tiene escala y las pequeñas son menores que las árboles', () => {
    for (const d of Object.values(PLANTAS)) expect(ESCALA_FLORA[d.forma], d.forma).toBeGreaterThan(0);
    expect(ESCALA_FLORA.flor).toBeLessThan(ESCALA_FLORA.arbusto);
    expect(ESCALA_FLORA.arbol).toBeGreaterThan(1);
  });
});

import * as M from '../mundo/mundo';
describe('densidad de árboles (v1.9.6)', () => {
  it('en un bosque solo parte de las casillas tienen árbol (hay claros)', () => {
    let tot = 0, con = 0;
    for (let y = 8000; y < 10500 && tot < 3000; y += 3) for (let x = 6000; x < 9000 && tot < 3000; x += 3)
      if (M.tipoEn(x, y) === M.T.BOSQUE) { tot++; if (M.hayArbol(M.T.BOSQUE, x, y)) con++; }
    expect(tot).toBeGreaterThan(300);
    expect(con / tot).toBeGreaterThan(0.1);
    expect(con / tot).toBeLessThan(0.25);
  }, 30000); // genera muchos trozos de mapa: solo, sin la caché de otros tests, tarda más de 5 s
  it('solo se tala donde hay árbol', () => {
    let n = 0;
    for (let x = 7000; x < 7400 && n < 1; x++) if (M.tipoEn(x, 9500) === M.T.BOSQUE && !M.hayArbol(M.T.BOSQUE, x, 9500)) { expect(M.talar(x, 9500)).toBe(false); n++; }
  });
});

import { tamCastillo, rectDeCastillo } from './escalas';
describe('v0.99.22 castillo que crece en cada nivel', () => {
  it('nunca encoge y llega a 11×8', () => {
    let prev = { w: 0, h: 0 };
    for (let n = 1; n <= 15; n++) { const t = tamCastillo(n); expect(t.w).toBeGreaterThanOrEqual(prev.w); expect(t.h).toBeGreaterThanOrEqual(prev.h); prev = t; }
    expect(tamCastillo(1)).toEqual({ w: 5, h: 4 });
    expect(tamCastillo(15)).toEqual({ w: 11, h: 8 });
    expect(rectDeCastillo(100.5, 50.5, 1)).toEqual({ x: 98, y: 48, w: 5, h: 4 });
    expect(rectDeCastillo(100.5, 50.5, 15).y + rectDeCastillo(100.5, 50.5, 15).h).toBe(52); // la puerta no se mueve
  });
});
