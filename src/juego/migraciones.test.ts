import { describe, it, expect } from 'vitest';
import * as MG from './migraciones';
import { alTramo, CAMINO } from './primerosPasos';
describe('migraciones de bestias', () => {
  it('solo en temporada, y cruza de un lado al otro', () => {
    expect(MG.migracionEn(1e9, false)).toBeNull();
    const m = MG.migracionEn(1e9, true)!;
    expect(m.fin - m.ini).toBe(MG.CRUCE);
    const a = MG.posicion(m, 0, 0, m.ini, false, 10), b = MG.posicion(m, 0, 0, m.fin, false, 10), c = MG.posicion(m, 0, 0, (m.ini + m.fin) / 2, false, 10);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(2 * MG.DIST, 3);
    expect(MG.pisando(c, 0, 0, 10)).toBe(true);
  });
  it('v0.99.537: las bestias grandes de la primera era pasan lejos del castillo y de las vetas', () => {
    const c = { x: 500, y: 500 }; let con = 0;
    for (let i = 0; i < 60; i++) {
      const m = MG.migracionEn(i * MG.CADA, true)!, vetas = [{ x: 500 + Math.cos(i) * 90, y: 500 + Math.sin(i) * 90 }, { x: 440, y: 530 }], casa = c;
      const d = MG.desvio(m, c, (x, y) => vetas.every((v) => alTramo({ x, y }, casa, v) >= MG.LEJOS_VETA)); if (d === null) continue; con++;
      for (let t = m.ini; t <= m.fin; t += 4000) { const p = MG.posicion(m, c.x, c.y, t, false, 20, d); expect(Math.hypot(p.x - c.x, p.y - c.y)).toBeGreaterThanOrEqual(MG.LEJOS - 0.01); for (const v of vetas) expect(alTramo(p, casa, v)).toBeGreaterThan(CAMINO); }
    }
    expect(con).toBeGreaterThan(50); expect(MG.desvio(MG.migracionEn(1e9, true)!, c, () => false)).toBeNull();
  });
  it('con muralla rodea la ciudad', () => {
    const m = MG.migracionEn(1e9, true)!;
    for (let t = m.ini; t <= m.fin; t += 5000) expect(MG.pisando(MG.posicion(m, 0, 0, t, true, 10), 0, 0, 10)).toBe(false);
  });
});
