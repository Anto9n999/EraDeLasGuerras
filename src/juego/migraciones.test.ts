import { describe, it, expect } from 'vitest';
import * as MG from './migraciones';
describe('migraciones de bestias', () => {
  it('solo en temporada, y cruza de un lado al otro', () => {
    expect(MG.migracionEn(1e9, false)).toBeNull();
    const m = MG.migracionEn(1e9, true)!;
    expect(m.fin - m.ini).toBe(MG.CRUCE);
    const a = MG.posicion(m, 0, 0, m.ini, false, 10), b = MG.posicion(m, 0, 0, m.fin, false, 10), c = MG.posicion(m, 0, 0, (m.ini + m.fin) / 2, false, 10);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(2 * MG.DIST, 3);
    expect(MG.pisando(c, 0, 0, 10)).toBe(true);
  });
  it('con muralla rodea la ciudad', () => {
    const m = MG.migracionEn(1e9, true)!;
    for (let t = m.ini; t <= m.fin; t += 5000) expect(MG.pisando(MG.posicion(m, 0, 0, t, true, 10), 0, 0, 10)).toBe(false);
  });
});
