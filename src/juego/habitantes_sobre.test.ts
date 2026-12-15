import { describe, it, expect } from 'vitest';
import { sobreEn } from './habitantes';
import { enParcela } from './parcelas';
import type { Edificio } from './economia';

const ed = (tipo: string): Edificio => ({ id: 1, tipo, x: 10, y: 20, nivel: 1, obra: 0 } as Edificio);
describe('v0.99.23 trabajadores encima de su puesto', () => {
  it('los del campo trabajan DENTRO de la parcela (no a un lado)', () => {
    for (let i = 0; i < 6; i++) { const s = sobreEn(ed('granja'), i)!; expect(enParcela(ed('granja'), Math.floor(s.x), Math.floor(s.y))).toBe(true); expect(s.orden).toBeGreaterThan(s.y); } // v0.99.66: en la parcela
  });
  it('guardias en lo alto de la torre y oficios de interior dentro', () => {
    expect(sobreEn(ed('torre'), 0)!.alto).toBeGreaterThan(0);
    expect(sobreEn(ed('biblioteca'), 0)).toBeNull(); // v0.99.63: todos dentro
    expect(sobreEn(ed('herreria'), 0)).toBeNull(); // el herrero, en su fragua
    expect(sobreEn(ed('granja'), 7)).not.toBeNull(); // los labradores, a la vista en el campo
    expect(sobreEn(ed('biblioteca'), 3)).toBeNull(); // el resto, dentro
  });
});
