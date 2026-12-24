import { expect, it } from 'vitest';
import * as AS from './asedio';
import { hordaGrande, topeTam, vidaHorda, VIDA_GRANDE } from './combate';
it('D012: una de cada cuatro es grande, desde la era 3, y es más dura', () => {
  expect([1, 2, 3, 4, 5, 6, 7, 8].filter((o) => hordaGrande(o, 3))).toEqual([4, 8]); expect(hordaGrande(4, 2)).toBe(false);
  expect(vidaHorda(4, 1)).toBe(1); expect(vidaHorda(4, 3)).toBeCloseTo(1.24); expect(vidaHorda(4, 3, true) / vidaHorda(4, 3)).toBeCloseTo(VIDA_GRANDE);
});
it('D013: cuentan los que van dentro de los globos, y una horda no crece más de un 35 %', () => {
  const p = AS.planAsedio(20, 5, 40), van = p.transportes.reduce((a, t) => a + t.carga, 0);
  expect(van).toBeGreaterThan(0); expect(AS.deMas(p)).toBeGreaterThanOrEqual(van + p.transportes.length);
  expect(topeTam(undefined)).toBe(Infinity); expect(topeTam(40)).toBe(54); expect(topeTam(2)).toBe(5);
});
