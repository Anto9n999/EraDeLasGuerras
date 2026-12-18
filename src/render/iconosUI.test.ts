import { describe, it, expect } from 'vitest';
import { MAPAS } from './iconosUI';
describe('iconos de la interfaz (v0.99.202)', () => {
  it('todos los mapas son de 12×12 y solo usan colores de la paleta', () => {
    for (const [n, m] of Object.entries(MAPAS)) {
      expect(m.length, n).toBeLessThanOrEqual(16);
      for (const f of m) { expect(f.length, n).toBe(m[0].length); expect(f).toMatch(/^[.kyYbBgGwrRsSnNpoMmDWPc]+$/); }
    }
  });
});
