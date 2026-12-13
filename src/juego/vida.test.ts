import { describe, it, expect } from 'vitest';
import { faseDe, oroFiesta } from './vida';
describe('vida ciudadana', () => {
  it('fases del día', () => { expect(faseDe(12)).toBe('trabajo'); expect(faseDe(20)).toBe('fiesta'); expect(faseDe(23)).toBe('sueno'); expect(faseDe(3)).toBe('sueno'); expect(faseDe(6)).toBe('trabajo'); });
  it('la fiesta necesita un sitio', () => { expect(oroFiesta(20, 0, 0, 0)).toBe(0); expect(oroFiesta(20, 1, 0, 0)).toBeGreaterThan(0); });
});
