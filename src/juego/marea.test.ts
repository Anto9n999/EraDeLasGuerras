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
describe('v0.99.266: islas de marea y ríos', () => {
  it('hay islas de marea y el tesoro se renueva con cada bajamar', () => {
    let n = 0; for (let i = 0; i < 200; i++) if (MRA.esIslaDeMarea({ i: -i, j: i % 20, tipo: 'virgen' })) n++;
    expect(n).toBeGreaterThan(20); expect(n).toBeLessThan(110);
    expect(MRA.esIslaDeMarea({ i: 1, j: 1, tipo: 'pirata' })).toBe(false);
    expect(MRA.cicloMarea(MRA.PERIODO_MAREA * 2)).toBe(MRA.cicloMarea(MRA.PERIODO_MAREA * 2 + 10));
    expect(MRA.tesoroBajamar(-15000)).toBeGreaterThan(MRA.tesoroBajamar(-100));
  });
  it('el río baja hacia la casilla más baja', () => {
    const b = MRA.bajadaRio(10, 10, (x, y) => y === 10, (x) => x)!; expect(b.dx).toBeLessThan(-0.9);
    expect(MRA.bajadaRio(10, 10, () => true, () => 5)).toBeNull();
  });
});
describe('v0.99.267: corrientes de éter', () => {
  it('hay corrientes que empujan a favor y frenan en contra', () => {
    const y = MRA.yCorrienteEter(3, 5000), c = MRA.corrienteEter(5000, y)!;
    expect(c).not.toBeNull(); expect(c.dx).toBeLessThan(0); expect(MRA.eterFavor(c, c.dx, c.dy)).toBeCloseTo(1.6); expect(MRA.eterFavor(c, -c.dx, -c.dy)).toBeCloseTo(0.7);
    expect(MRA.corrienteEter(5000, y + MRA.ANCHO_ETER + 5)).toBeNull();
    expect(MRA.corrienteEter(5000, MRA.yCorrienteEter(4, 5000))!.dx).toBeGreaterThan(0); // la siguiente va al revés (k=3 va al oeste)
  });
});
