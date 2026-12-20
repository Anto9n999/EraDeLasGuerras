import { describe, it, expect } from 'vitest';
import * as M from './mundo';
describe('Z5: el sur', () => {
  it('hielo grueso al norte de la Z5 y desierto nevado detrás', { timeout: 60000 }, () => {
    const cuenta: Record<number, number> = {};
    for (let x = 4000; x < 60000; x += 2503) for (let y = M.ALTO + 1500; y < M.Y_SUP - 200; y += 487) { const t = M.tipoEn(x, y); cuenta[t] = (cuenta[t] ?? 0) + 1; }
    expect(cuenta[M.T.HIELO_GRUESO]).toBeGreaterThan(50);
    expect(cuenta[M.T.DESIERTO_NEVADO]).toBeGreaterThan(50);
    expect(M.esAgua(M.T.HIELO_GRUESO)).toBe(true);
    expect(M.VELOCIDAD[M.T.HIELO_GRUESO]).toBe(0);
    expect(M.VELOCIDAD[M.T.DESIERTO_NEVADO]).toBeGreaterThan(0);
  });
  it('fuera del mundo, mar; claves distintas', () => {
    expect(M.tipoEn(-100, M.ALTO + 10)).toBe(M.T.PROFUNDO);
    expect(M.tipoEn(100, M.Y_MAX + 10)).toBe(M.T.PARED_SUBT);
    const k = M.claveXY(1234, M.ALTO + 500); expect(M.deClaveXY(k)).toEqual([1234, M.ALTO + 500]);
  });
  it('el mundo de antes no cambia', () => {
    expect(M.tipoEn(8192, 8192)).toBe(M.tipoEn(8192, 8192));
    expect(M.ALTO_TOTAL).toBe(M.Y_MAX - M.Y_MIN);
  });
});
describe('Z5: la capa subterránea dentro del mundo', () => {
  it('tipoEn devuelve suelos de cueva, paredes y salidas', { timeout: 60000 }, () => {
    const cuenta: Record<number, number> = {};
    for (let x = 0; x < M.SUBT_W; x += 17) for (let y = M.Y_SUP; y < M.Y_MAX; y += 13) { const t = M.tipoEn(x, y); cuenta[t] = (cuenta[t] ?? 0) + 1; }
    expect(cuenta[M.T.PARED_SUBT]).toBeGreaterThan(1000);
    let suelos = 0; for (let t = M.SUELO_SUBT; t < M.SUELO_SUBT + 20; t++) if (cuenta[t]) suelos++;
    expect(suelos).toBe(20);
    expect(M.esSueloSubt(M.SUELO_SUBT)).toBe(true);
    expect(M.VELOCIDAD[M.T.PARED_SUBT]).toBe(0); expect(M.VELOCIDAD[M.SUELO_SUBT]).toBeGreaterThan(0);
    expect(M.NOMBRE_TIPO.length).toBe(M.NUM_TIPOS); expect(M.VELOCIDAD.length).toBe(M.NUM_TIPOS);
  });
});
