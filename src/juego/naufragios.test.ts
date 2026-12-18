import { describe, it, expect } from 'vitest';
import * as NF from './naufragios';

describe('v0.99.261: mapas de naufragio', () => {
  it('el mapa lleva a un pecio en agua profunda del Poniente', () => {
    const e = NF.nuevo(), p = NF.nuevoMapa(e, -3000, 9000, (x) => x < -1000, Math.random)!;
    expect(p.x).toBeLessThan(-1000); expect(e.mapas).toHaveLength(1);
    for (let i = 0; i < 10; i++) NF.nuevoMapa(e, -3000, 9000, () => true, Math.random);
    expect(e.mapas).toHaveLength(NF.MAX_MAPAS);
  });
  it('sin Escuela no hay buzos; la inmersión da el tesoro y se corta con tormenta', () => {
    const e = NF.nuevo(), p = NF.nuevoMapa(e, -3000, 9000, () => true, Math.random)!;
    expect(NF.bucear(e, p.id, 0)).toContain('Escuela');
    expect(NF.bucear(e, p.id, 2)).toBeNull();
    expect(NF.tick(e, 1, true, true)).toBe('tormenta'); expect(e.mapas).toHaveLength(1);
    NF.bucear(e, p.id, 2); expect(NF.tick(e, NF.duracion(2) - 1, true, false)).toBeNull();
    expect(NF.tick(e, 1, true, false)).toBe(p); expect(e.mapas).toHaveLength(0); expect(e.hallados).toBe(1);
  });
  it('más al oeste, mejor botín', () => {
    const r = () => 0.5;
    expect(NF.botin({ id: 1, x: -15000, y: 0, nombre: 'a' }, r).oro).toBeGreaterThan(NF.botin({ id: 2, x: -1000, y: 0, nombre: 'b' }, r).oro);
  });
});
