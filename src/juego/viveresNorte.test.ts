import { describe, it, expect } from 'vitest';
import * as VV from './viveresNorte';

describe('v0.99.251: víveres en el norte', () => {
  it('los colonos comen y, sin víveres, mueren de hambre', () => {
    const v = VV.nuevos(); v.viv = 10;
    let muertos = 0;
    for (let i = 0; i < 400; i++) muertos += VV.paso(v, 20, 1, 1, false, () => 0.99).muertosHambre;
    expect(v.viv).toBe(0); expect(muertos).toBeGreaterThan(0);
  });
  it('sin agua (sin pozo ni caldera) también mueren; con pozo no', () => {
    const v = VV.nuevos();
    let m = 0; for (let i = 0; i < 200; i++) m += VV.paso(v, 5, 0, 1, false).muertosHambre;
    expect(m).toBe(1);
    const w = { ...VV.nuevos(), pozo: true }; let m2 = 0; for (let i = 0; i < 200; i++) m2 += VV.paso(w, 5, 0, 1, false).muertosHambre;
    expect(m2).toBe(0);
  });
  it('8 bueyes alimentan a 20 colonos', () => {
    expect(VV.saldo({ ...VV.nuevos(), bueyes: 8 }, 20)).toBeGreaterThanOrEqual(0);
  });
  it('sin buenas armas los cazadores mueren a menudo; con arpones casi nunca', () => {
    const caza = (arma: number) => { let muertos = 0; for (let k = 0; k < 400; k++) { const v = { ...VV.nuevos(), caza: true, cazadores: 4, arma, tCaza: VV.CICLO_CAZA }; muertos += VV.paso(v, 20, 1, 0.01, false).muertosCaza; } return muertos / 1600; };
    expect(caza(0)).toBeGreaterThan(0.15); expect(caza(3)).toBeLessThan(0.06);
    expect(VV.ARMAS_CAZA.every((a, i) => i === 0 || a.muere < VV.ARMAS_CAZA[i - 1].muere)).toBe(true);
  });
  it('las medicinales solo crecen en lo más al norte y salvan cazadores', () => {
    expect(VV.zonaMedicinal(3)).toBe(false); expect(VV.zonaMedicinal(4)).toBe(true);
    const v = { ...VV.nuevos(), invernadero: true, tMed: VV.CICLO_MEDICINA };
    expect(VV.paso(v, 5, 1, 0.01, false).medicina).toBe(0);
    expect(VV.paso(v, 5, 1, 0.01, true).medicina).toBe(1);
    const c = { ...VV.nuevos(), caza: true, cazadores: 1, tCaza: VV.CICLO_CAZA, medicinas: 1 };
    const r = VV.paso(c, 5, 1, 0.01, false, () => 0); // muere seguro… salvo por la medicina
    expect(r.salvados).toBe(1); expect(r.muertosCaza).toBe(0);
  });
  it('el envío sin tren polar cuesta flete', () => {
    expect(VV.costeEnvio(false).oro).toBe(VV.FLETE); expect(VV.costeEnvio(true).oro).toBeUndefined();
  });
});
