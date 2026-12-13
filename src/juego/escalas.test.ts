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
