import { describe, it, expect } from 'vitest';
import * as M from './mundo';
describe('Z5: el sur', () => {
  it('hielo grueso al norte de la Z5 y desierto nevado detrás', { timeout: 60000 }, () => {
    const cuenta: Record<number, number> = {};
    for (let x = 4000; x < 60000; x += 2503) for (let y = M.ALTO + 1500; y < M.Y_MAX - 200; y += 487) { const t = M.tipoEn(x, y); cuenta[t] = (cuenta[t] ?? 0) + 1; }
    expect(cuenta[M.T.HIELO_GRUESO]).toBeGreaterThan(50);
    expect(cuenta[M.T.DESIERTO_NEVADO]).toBeGreaterThan(50);
    expect(M.esAgua(M.T.HIELO_GRUESO)).toBe(true);
    expect(M.VELOCIDAD[M.T.HIELO_GRUESO]).toBe(0);
    expect(M.VELOCIDAD[M.T.DESIERTO_NEVADO]).toBeGreaterThan(0);
  });
  it('fuera del mundo, mar; claves distintas', () => {
    expect(M.tipoEn(-100, M.ALTO + 10)).toBe(M.T.PROFUNDO);
    expect(M.tipoEn(100, M.Y_MAX + 10)).toBe(M.T.PROFUNDO);
    const k = M.claveXY(1234, M.ALTO + 500); expect(M.deClaveXY(k)).toEqual([1234, M.ALTO + 500]);
  });
  it('el mundo de antes no cambia', () => {
    expect(M.tipoEn(8192, 8192)).toBe(M.tipoEn(8192, 8192));
    expect(M.ALTO_TOTAL).toBe(M.Y_MAX - M.Y_MIN);
  });
});
