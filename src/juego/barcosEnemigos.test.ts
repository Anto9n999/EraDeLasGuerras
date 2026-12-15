import { describe, it, expect } from 'vitest';
import * as BE from './barcosEnemigos';
import { DEFU } from './combate';

describe('barcos enemigos por zonas', () => {
  it('hay 50 piratas en la Z2 y 10 navíos en la Z3, todos con nombre distinto y en DEFU', () => {
    expect(BE.TIPOS_Z2.length).toBe(50);
    expect(BE.TIPOS_Z3.length).toBe(10);
    const nombres = new Set([...BE.TIPOS_Z2, ...BE.TIPOS_Z3].map((t) => DEFU[t].nombre));
    expect(nombres.size).toBe(60);
    for (const t of [...BE.TIPOS_Z2, ...BE.TIPOS_Z3]) { expect(DEFU[t].vida).toBeGreaterThan(0); expect(DEFU[t].vuela).toBe(true); expect(BE.esBarcoEnemigo(t)).toBe(true); }
  });
  it('los de la Z3 son más duros que cualquier pirata de la Z2', () => {
    const maxZ2 = Math.max(...BE.TIPOS_Z2.map((t) => DEFU[t].vida)), minZ3 = Math.min(...BE.TIPOS_Z3.map((t) => DEFU[t].vida));
    expect(minZ3).toBeGreaterThan(maxZ2);
    expect(DEFU.z3_corona_insignia.vida).toBeGreaterThan(DEFU.z3_laton_escolta.vida);
  });
  it('las flotas de la Z2 suben de peligro hacia el oeste y la Z3 lleva insignia desde el tier 2', () => {
    let s = 1; const azar = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const f1 = BE.flotaZ2(1, azar), f4 = BE.flotaZ2(4, azar);
    expect(f1.every((t) => BE.tierZ2(t) === 1)).toBe(true);
    expect(BE.tierZ2(f4[0])).toBe(4);
    expect(f4.length).toBeGreaterThan(f1.length);
    expect(BE.flotaZ3('brea', 1)).not.toContain('z3_brea_insignia');
    expect(BE.flotaZ3('brea', 2)[0]).toBe('z3_brea_insignia');
    expect(BE.tierPoniente(-100)).toBe(1); expect(BE.tierPoniente(-15000)).toBe(4);
  });
});
describe('jefes de mar', () => {
  it('5 piratas legendarios y 5 almirantes, más duros que su flota y con pieza única', async () => {
    const AR = await import('./arsenalRey');
    expect(BE.TIPOS_JEFE_MAR.filter((t) => BE.JEFES_MAR[t].zona === 2).length).toBe(5);
    expect(BE.TIPOS_JEFE_MAR.filter((t) => BE.JEFES_MAR[t].zona === 3).length).toBe(5);
    expect(DEFU.jefe_z2_kraken.vida).toBeGreaterThan(DEFU.z2_navio_kraken.vida * 2);
    expect(DEFU.jefe_z3_corona.vida).toBeGreaterThan(DEFU.z3_corona_insignia.vida * 2);
    for (const t of BE.TIPOS_JEFE_MAR) expect(AR.unicaDe(BE.JEFES_MAR[t].clave)).not.toBeNull();
  });
  it('solo salen si el peligro de la zona llega y no se hundieron hace poco', () => {
    const si = () => 0;
    expect(BE.jefeParaZ2(1, {}, 0, si)).toBe('jefe_z2_sal');
    expect(BE.jefeParaZ2(1, { jefe_z2_sal: 10 }, 0, si)).toBeNull();
    expect(BE.jefeParaZ3('corona', 3, {}, 0, si)).toBeNull();
    expect(BE.jefeParaZ3('corona', 4, {}, 0, si)).toBe('jefe_z3_corona');
    expect(BE.jefeParaZ2(4, {}, 0, () => 0.99)).toBeNull();
  });
});
