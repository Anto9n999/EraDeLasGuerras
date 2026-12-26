import { describe, it, expect } from 'vitest';
import * as FH from './fuerzaHorda';
describe('v0.99.500: la horda crece un poco ante un ejército que le saca ventaja', () => {
  it('nunca en las dos primeras ni sin heredero', () => { expect(FH.refuerzo(1, 2, 40, true)).toBe(1); expect(FH.refuerzo(2, 5, 40, true)).toBe(1); expect(FH.refuerzo(5, 8, 40, false)).toBe(1); });
  it('desde la tercera, poco a poco y con tope', () => { expect(FH.refuerzo(3, 8, 8, true)).toBe(1); expect(FH.refuerzo(3, 8, 4, true)).toBe(1); expect(FH.refuerzo(3, 8, 12, true)).toBeCloseTo(1.175); expect(FH.refuerzo(9, 8, 200, true)).toBe(1.35); });
  it('la invasión de temporada no llega hasta haber visto dos hordas', () => { expect([0, 1, 2].map(FH.hayInvasion)).toEqual([false, false, true]); });
});
