import { describe, it, expect } from 'vitest';
import { esVeterano, etiqueta, cicatrices, animoMonumento, nombreVeterano } from './veteranos';
describe('veteranía', () => {
  it('nombre solo desde 6 bajas y cicatrices crecen con tope', () => {
    expect(etiqueta({ id: 1, xp: 2 })).toBe(''); expect(esVeterano({ xp: 6 })).toBe(true);
    expect(etiqueta({ id: 3, xp: 12 })).toContain(nombreVeterano(3)); expect(cicatrices(99)).toBe(5);
  });
  it('el monumento da más ánimo con más caídos, con tope', () => {
    expect(animoMonumento(0, 50)).toBe(0); expect(animoMonumento(1, 60)).toBeGreaterThan(animoMonumento(1, 0)); expect(animoMonumento(5, 999)).toBeLessThanOrEqual(8);
  });
});
