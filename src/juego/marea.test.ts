import { describe, it, expect } from 'vitest';
import * as MRA from './marea';

describe('v0.99.259: mareas, tormentas y corrientes', () => {
  it('la marea sube y baja: hay bajamar una vez por ciclo', () => {
    let bajas = 0; for (let t = 0; t < MRA.PERIODO_MAREA; t++) if (MRA.esBajamar(t)) bajas++;
    expect(bajas).toBeGreaterThan(30); expect(bajas).toBeLessThan(MRA.PERIODO_MAREA / 3);
    expect(MRA.esBajamar(MRA.hastaBajamar(10) + 10)).toBe(true);
  });
  it('la corriente ayuda a favor y frena en contra', () => {
    const c = MRA.corriente(-5000, 9000), m = Math.hypot(c.dx, c.dy);
    expect(MRA.aFavor(c, c.dx / m, c.dy / m)).toBeGreaterThan(1); expect(MRA.aFavor(c, -c.dx / m, -c.dy / m)).toBeLessThan(1);
  });
  it('las tormentas cruzan el Poniente y hieren solo sin casco reforzado', () => {
    const ts = MRA.tormentas(1000); expect(ts).toHaveLength(MRA.N_TORMENTAS);
    for (const s of ts) { expect(s.x).toBeLessThanOrEqual(0); expect(s.x).toBeGreaterThan(-16384); }
    const s = ts[0]; expect(MRA.tormentaEn(s.x + 1, s.y, 1000)).not.toBeNull(); expect(MRA.tormentaEn(100, s.y, 1000)).toBeNull();
    expect(MRA.efectoTormenta(s, s.x + 5, s.y, false, 1000).dano).toBeGreaterThan(0);
    expect(MRA.efectoTormenta(s, s.x + 5, s.y, true, 1000).dano).toBe(0);
    expect(MRA.tormentas(1100)[0].x).toBeLessThan(s.x); // avanzan hacia el oeste
  });
});
describe('v0.99.265: viento', () => {
  it('a favor ayuda y en contra frena; cambia con el tiempo', () => {
    const t = 1000, v = MRA.viento(t);
    expect(MRA.vientoFavor(t, v.dx, v.dy)).toBeGreaterThanOrEqual(1); expect(MRA.vientoFavor(t, -v.dx, -v.dy)).toBeLessThanOrEqual(1);
    expect(MRA.viento(t + 600).dx).not.toBeCloseTo(v.dx, 3); expect(MRA.textoViento(t)).toContain('Viento hacia');
  });
});
