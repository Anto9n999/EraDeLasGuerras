import { describe, expect, it } from 'vitest';
import * as M from './terreno';
import { ALTO_MAR, CALMA, ENTERO, GLSL_OLAS, OLAS, RAMPAS, distancias, fuerza, furia, olaEn } from './oleaje';

describe('oleaje del mar en 3D', () => {
  it('nunca pasa de su altura máxima, y con el mar en calma está plano', () => {
    for (let i = 0; i < 400; i++) { const o = olaEn(i * 37.3, i * 91.7, 1, i * 0.7); expect(Math.abs(o.z)).toBeLessThanOrEqual(ALTO_MAR); expect(Math.hypot(o.px, o.py)).toBeLessThan(2); }
    expect(olaEn(500, 900, 0, 3)).toEqual({ z: 0, px: 0, py: 0 });
  });
  it('sube y baja de verdad, y la pendiente que inclina los barcos es la del agua', () => {
    let min = 9, max = -9; for (let t = 0; t < 40; t += 0.25) { const z = olaEn(1000, 700, 1, t).z; min = Math.min(min, z); max = Math.max(max, z); } expect(max - min).toBeGreaterThan(25);
    let mal = 0; for (let i = 0; i < 60; i++) { const x = i * 53, y = i * 29, t = i, h = 0.5, o = olaEn(x, y, 0.4, t), d = (olaEn(x + h, y, 0.4, t).z - olaEn(x - h, y, 0.4, t).z) / (2 * h); if (Math.abs(d - o.px) > 0.12) mal++; } expect(mal).toBeLessThan(6);
  });
  it('se calma junto a tierra y en el agua dulce', () => {
    expect(fuerza(CALMA, 7)).toBe(0); expect(fuerza(ENTERO, 7)).toBe(1); expect(fuerza(ENTERO, 5)).toBeLessThan(1); expect(fuerza(31, furia(M.T.RIO))).toBe(0); expect(fuerza(31, furia(M.T.LAGO))).toBe(0); expect(furia(M.T.MAR_BRAVO)).toBe(7);
    let antes = 0; for (let d = 0; d < 32; d++) { const f = fuerza(d, 5); expect(f).toBeGreaterThanOrEqual(antes); antes = f; }
  });
  it('mide la distancia a tierra', () => {
    const n = 41, mar = new Uint8Array(n * n).fill(1); mar[20 * n + 20] = 0; const d = distancias(mar, n);
    expect(d[20 * n + 20]).toBe(0); expect(d[20 * n + 21]).toBe(2); expect(d[20 * n + 25]).toBe(10); expect(d[0]).toBe(31); expect(distancias(new Uint8Array(9), 3).every((v) => v === 0)).toBe(true);
  });
  it('cada mar tiene sus siete tonos, de oscuro a espuma, y la tarjeta usa todas las olas', () => {
    for (const r of Object.values(RAMPAS)) { expect(r).toHaveLength(7); const l = r.map((c) => { expect(c).toMatch(/^#[0-9a-f]{6}$/i); return [1, 3, 5].reduce((a, i) => a + parseInt(c.slice(i, i + 2), 16), 0); }); for (let i = 1; i < 7; i++) expect(l[i]).toBeGreaterThan(l[i - 1]); }
    expect(GLSL_OLAS.match(/r\+=/g)).toHaveLength(OLAS.length);
  });
});
