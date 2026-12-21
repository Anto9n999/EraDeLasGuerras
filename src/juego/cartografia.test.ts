import { describe, it, expect } from 'vitest';
import * as CG from './cartografia';
describe('cartografía', () => {
  it('paga más por más zonas, más era y mejor edificio', () => {
    expect(CG.precioMapas(0, 1, 1)).toBe(0);
    expect(CG.precioMapas(100, 1, 1)).toBe(80);
    expect(CG.precioMapas(100, 3, 1)).toBeGreaterThan(CG.precioMapas(100, 1, 1));
    expect(CG.precioMapas(100, 1, 2.2)).toBeGreaterThan(CG.precioMapas(100, 1, 1));
  });
  it('las pistas suben con la era y busca la más cercana válida', () => {
    expect(CG.precioPista('sellada', 2)).toBe(300);
    const l = [{ x: 0, y: 0, ok: false }, { x: 10, y: 0, ok: true }, { x: 50, y: 0, ok: true }];
    expect(CG.masCercana(l, 0, 0, (t) => t.ok)?.x).toBe(10);
    expect(CG.masCercana(l, 0, 0, () => false)).toBeNull();
    expect(CG.alcance(1.5)).toBe(600);
  });
});
