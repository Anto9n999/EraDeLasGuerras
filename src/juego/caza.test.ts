import { describe, it, expect } from 'vitest';
import * as FA from './fauna';

describe('v0.97 caza a espadazos', () => {
  it('los animales pequeños caen de un golpe y los grandes aguantan varios', () => {
    expect(FA.vidaFauna('rana')).toBeLessThanOrEqual(10);
    expect(FA.vidaFauna('elefante')).toBeGreaterThan(50);
  });
  it('ningún animal huye más rápido que el Rey a pie', () => {
    for (const id of Object.keys(FA.FAUNA) as FA.IdFauna[]) expect(FA.velHuida(id)).toBeLessThan(6);
  });
  it('leones y osos son fieras; los conejos no', () => {
    expect(FA.FIERAS.has('leon')).toBe(true);
    expect(FA.FIERAS.has('oso')).toBe(true);
    expect(FA.FIERAS.has('mono')).toBe(false);
  });
  it('acercar nunca se pasa del paso máximo', () => {
    const [x, y] = FA.acercar(0, 0, 10, 0, 0.5);
    expect(x).toBeCloseTo(0.5); expect(y).toBe(0);
    expect(FA.acercar(0, 0, 0.2, 0, 1)).toEqual([0.2, 0]);
  });
});
