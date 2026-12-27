import { describe, expect, it } from 'vitest';
import * as PA from './parcelas';
import { clave } from './caminos';
describe('campos de la granja (de uno en uno)', () => {
  const g = (campos?: number[]) => ({ tipo: 'granja', x: 100, y: 100, nivel: 1, campos });
  it('una granja vieja conserva sus 20 campos y su cosecha', () => { expect(PA.camposDe(g()).length).toBe(20); expect(PA.bonoCampos(g())).toBeCloseTo(PA.BONO_PARCELA); });
  it('se añaden seguidos, y cada uno da más', () => {
    const b = g([]); expect(PA.bonoCampos(b)).toBeLessThan(0.5);
    expect(PA.ponCampo(b, 105, 100, true)).toBe(false); expect(PA.ponCampo(b, 99, 99, true)).toBe(false); // lejos y en esquina no
    expect(PA.ponCampo(b, 102, 100, true)).toBe(true); expect(PA.ponCampo(b, 103, 100, true)).toBe(true); expect(PA.enParcela(b, 103, 100)).toBe(true); expect(PA.enParcela(b, 98, 100)).toBe(false);
  });
  it('al quitar uno, los que quedan sueltos también se van', () => { const b = g([clave(102, 100), clave(103, 100), clave(99, 100)]); PA.ponCampo(b, 102, 100, false); expect(b.campos).toEqual([clave(99, 100)]); });
  it('llenar pone los que caben y no pasa del máximo', () => { const b = g([]); PA.rellenar(b, (x) => x !== 99); expect(b.campos!.length).toBe(PA.CAMPOS_LLENA); expect(new Set(b.campos).size).toBe(PA.CAMPOS_LLENA); expect(b.campos!.some((k) => k === clave(99, 100))).toBe(false); });
  it('la cosecha a tope sube con el nivel', () => { const b = { ...g([]), nivel: 5 }; PA.rellenar(b, () => true); expect(b.campos!.length).toBe(PA.maxCampos(5)); expect(PA.bonoCampos(b)).toBeGreaterThan(1.5); });
});
