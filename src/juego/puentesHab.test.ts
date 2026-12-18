import { describe, it, expect } from 'vitest';
import * as PH from './puentesHab';
describe('puentes habitados', () => {
  it('casa, luego tienda, y sus efectos', () => {
    const l: PH.PuenteHab[] = [];
    expect(PH.motivo(l, 5, false, 1)).toMatch(/puente/);
    expect(PH.motivo(l, 5, true, 0)).toMatch(/corto/);
    expect(PH.construir(l, 5)).toBe('casa');
    expect(PH.vivienda(l)).toBe(4);
    expect(PH.construir(l, 5)).toBe('tienda');
    expect(PH.bonoOro(l)).toBeCloseTo(0.02);
    expect(PH.motivo(l, 5, true, 2)).toMatch(/tienda/);
  });
});
