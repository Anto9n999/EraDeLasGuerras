import { expect, it } from 'vitest';
import * as R from './reloj';
it('pausa, acelera y reparte los pasos', () => {
  R.ponerDesfase(0); R.correr(10, 0); expect(R.verDesfase()).toBe(-10000); R.correr(10, 4); expect(R.verDesfase()).toBe(20000); R.ponerDesfase(NaN); expect(R.verDesfase()).toBe(0);
  expect(R.pasosDe(0.016, 1)).toBe(1); expect(R.pasosDe(0.016, 4)).toBe(2); expect(R.pasosDe(0.05, 4)).toBe(4); expect(R.pasosDe(0.05, 0)).toBe(1);
});
