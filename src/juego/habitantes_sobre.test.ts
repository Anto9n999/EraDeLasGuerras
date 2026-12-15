import { describe, it, expect } from 'vitest';
import { sobreEn } from './habitantes';
import type { Edificio } from './economia';

const ed = (tipo: string): Edificio => ({ id: 1, tipo, x: 10, y: 20, nivel: 1, obra: 0 } as Edificio);
describe('v0.99.23 trabajadores encima de su puesto', () => {
  it('los del campo trabajan DENTRO de la parcela (no a un lado)', () => {
    for (let i = 0; i < 6; i++) { const s = sobreEn(ed('granja'), i)!; expect(s.x).toBeGreaterThan(10); expect(s.x).toBeLessThan(12); expect(s.y).toBeGreaterThan(21); expect(s.y).toBeLessThan(22); expect(s.orden).toBeGreaterThan(22); }
  });
  it('guardias en lo alto de la torre y oficios de interior dentro', () => {
    expect(sobreEn(ed('torre'), 0)!.alto).toBeGreaterThan(0);
    expect(sobreEn(ed('biblioteca'), 0)).toBeNull(); // v0.99.63: todos dentro
    expect(sobreEn(ed('herreria'), 0)).toBeNull(); // el herrero, en su fragua
    expect(sobreEn(ed('granja'), 7)).not.toBeNull(); // los labradores, a la vista en el campo
    expect(sobreEn(ed('biblioteca'), 3)).toBeNull(); // el resto, dentro
  });
});
