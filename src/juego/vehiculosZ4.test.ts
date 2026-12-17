import { describe, it, expect } from 'vitest';
import * as VZ from './vehiculosZ4';
import * as ARD from './armada';
import * as NV from './nieve';
import { DEFU, ENTRENABLES } from './combate';
import { MATERIALES } from './confin';

describe('v0.99.153: vehículos y barcos de la Z4', () => {
  it('se entrenan en el garaje y el astillero, cuestan petróleo de dinosaurio y se abren con su premio', () => {
    for (const t of VZ.ORDEN_Z4) {
      expect(ENTRENABLES).toContain(t);
      expect(DEFU[t].coste, t).toBeTruthy();
      expect(VZ.MAT_Z4[t].petroleo, t).toBeGreaterThan(0);
      for (const m of Object.keys(VZ.MAT_Z4[t])) expect(MATERIALES[m as keyof typeof MATERIALES], m).toBeTruthy();
      expect(VZ.motivoZ4(t, VZ.PREMIO[t] - 1)).toMatch(/premio/);
      expect(VZ.motivoZ4(t, VZ.PREMIO[t])).toBeNull();
    }
    for (const t of VZ.ORDEN_VEH_Z4) { expect(DEFU[t].en).toBe('garaje'); expect(VZ.PREMIO[t]).toBe(1); }
    for (const t of VZ.ORDEN_BARCO_Z4) { expect(DEFU[t].en).toBe('astillero'); expect(VZ.PREMIO[t]).toBe(3); expect(ARD.esBarco(t)).toBe(true); expect(ARD.BARCOS[t].tier).toBe(4); }
  });
  it('los vehículos de vapor no se hunden en la nieve', () => {
    for (const t of VZ.ORDEN_VEH_Z4) expect(NV.pesoTropa(DEFU[t], NV.LOCALES.has(t))).toBe('local');
  });
  it('los barcos de la Z4 son mejores que los de antes', () => {
    const mejor = Math.max(DEFU.acorazado.vida, DEFU.leviatan_eter.vida);
    // el nuevo tier máximo: cualquier barco de guerra de la Z4 supera en vida y ataque a todo lo anterior
    const antes = ARD.ORDEN_BARCOS.filter((t) => !VZ.esBarcoZ4(t));
    for (const t of ['corbeta_polar', 'destructor_polar', 'crucero_rapido'] as const) for (const v of antes) { expect(DEFU[t].vida, `${t} vs ${v}`).toBeGreaterThan(DEFU[v].vida); expect(DEFU[t].ataque, `${t} vs ${v}`).toBeGreaterThan(DEFU[v].ataque); }
    for (const v of antes) expect(DEFU.carguero_polar.vida).toBeGreaterThan(DEFU[v].vida);
    expect(DEFU.destructor_polar.vida).toBeGreaterThan(mejor);
    expect(DEFU.destructor_polar.alcance).toBeGreaterThan(DEFU.leviatan_eter.alcance);
    expect(DEFU.crucero_rapido.vel).toBeGreaterThan(DEFU.destructor_polar.vel);
    expect(DEFU.crucero_rapido.ataque).toBeLessThan(DEFU.destructor_polar.ataque); // algo peor armado, pero rapidísimo
    expect(ARD.BARCOS.carguero_polar.carga).toBeGreaterThan(ARD.BARCOS.leviatan_eter.carga);
  });
  it('el astillero pide el 3.er reino rendido y los materiales del norte', () => {
    const base = { astillero: true, amarresLibres: 3, saberes: {}, mat: {}, era: 5, eraBarco: 5 };
    expect(ARD.motivoNo('destructor_polar', { ...base, rendidos: 2 })).toMatch(/3\.º reino/);
    expect(ARD.motivoNo('destructor_polar', { ...base, rendidos: 3 })).toMatch(/materiales del norte/);
    expect(ARD.motivoNo('destructor_polar', { ...base, rendidos: 3, mat: VZ.MAT_Z4.destructor_polar })).toBeNull();
  });
  it('el crucero rápido acelera la flota y los barcos de la Z4 rompen un canal más ancho', () => {
    expect(VZ.velFlota(['corbeta'], false)).toBe(1);
    expect(VZ.velFlota(['crucero_rapido'], false)).toBeGreaterThan(1);
    expect(VZ.velFlota(['corbeta_polar'], true)).toBeGreaterThan(VZ.velFlota(['corbeta_polar'], false));
    expect(VZ.radioCanal(['acorazado'])).toBe(1);
    expect(VZ.radioCanal(['carguero_polar'])).toBe(2);
  });
});
