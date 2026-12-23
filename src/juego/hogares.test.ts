import { describe, expect, it } from 'vitest';
import * as H from './hogares';
import * as E from './economia';
const casa = (id: number, nivel = 1) => ({ id, tipo: 'casa', x: id * 3, y: 5, nivel, obra: 0, obraTotal: 1, factor: 1 }) as E.Edificio;
const ciudad = { nombre: 'P', x: 0, y: 0, radio: 14, nivel: 1 } as E.Ciudad;
describe('hogares', () => {
  it('la casa inicial es para 2 adultos y 2 niños, y las mejores siguen la regla con más plazas', () => {
    expect(H.plazas(E.DEF.casa.vivienda!)).toEqual({ adultos: 2, ninos: 2 });
    const e = E.nuevaEconomia(), v0 = E.vivienda(e, ciudad); e.edificios = [casa(1)]; expect(E.vivienda(e, ciudad) - v0).toBe(4);
    e.edificios = [casa(1, 3)]; expect(E.vivienda(e, ciudad) - v0).toBe(12); expect(H.plazas(E.DEF.bloque_pisos.vivienda!)).toEqual({ adultos: 10, ninos: 10 });
  });
  it('los niños no trabajan', () => { const e = E.nuevaEconomia(); e.poblacion = 10; e.ninos = 4; expect(E.trabajadoresTotales(e)).toBe(6); });
  it('nacen niños hasta llenar sus plazas y el resto son adultos de fuera', () => {
    const e: H.ConHogares = { poblacion: 4, ninos: 0 }; while (e.poblacion < 40) { if (H.naceNino(e, 40)) e.ninos!++; e.poblacion++; }
    expect(H.adultos(e)).toBe(20); expect(H.ninos(e)).toBe(20);
  });
  it('al hacerse mayores piden casa propia, y con una casa nueva dejan de pedirla', () => {
    const e: H.ConHogares = { poblacion: 40, ninos: 20 }; expect(H.sinCasaPropia(e, 40)).toBe(0);
    let av = 0; for (let s = 0; s < 200; s++) av += H.crecer(e, 40, 1).filter((x) => x === 'mayor').length;
    expect(av).toBe(2); expect(H.sinCasaPropia(e, 40)).toBe(2); expect(e.poblacion).toBe(40); expect(H.sinCasaPropia(e, 44)).toBe(0);
  });
  it('una ciudad que crece hasta 1000 vecinos con casas de sobra justas no se llena de jóvenes sin casa', () => {
    const e: H.ConHogares = { poblacion: 4, ninos: 0 }; let peor = 0;
    while (e.poblacion < 1000) { const viv = Math.ceil(e.poblacion * 1.3 / 4) * 4 + 4, r = E.ritmoLlegada(e.poblacion); H.crecer(e, viv, r, r); if (H.naceNino(e, viv)) e.ninos!++; e.poblacion++; peor = Math.max(peor, H.sinCasaPropia(e, viv)); }
    expect(peor).toBeLessThanOrEqual(1); expect(H.ninos(e) / e.poblacion).toBeGreaterThan(0.33);
  });
  it('si son demasiados sin casa, se van de uno en uno', () => { const e: H.ConHogares = { poblacion: 40, ninos: 10 }; H.crecer(e, 40, 1); const r = H.crecer(e, 40, H.SE_VA_S); expect(r).toContain('se-va'); expect(e.poblacion).toBe(39); });
  it('partidas de antes: nadie se queda en la calle al cargar y las plazas de más bajan poco a poco', () => {
    const e = E.nuevaEconomia(); delete e.ninos; e.poblacion = 40; e.edificios = [casa(1), casa(2), casa(3), casa(4), { ...casa(5), tipo: 'granja', asig: 4 }]; // antes: 8 + 4 × 8 = 40
    expect(E.adoptarHogares(e)).toBe(true); expect(E.vivienda(e, ciudad)).toBe(40); expect(H.sinCasaPropia(e, 40)).toBe(0);
    expect(e.edificios[4].asig).toBe(E.puestos(e.edificios[4])); expect(E.eficiencia(e)).toBe(1); expect(E.adoptarHogares(e)).toBe(false);
    H.crecer(e, 40, H.ADAPTA_S / 2); expect(E.vivienda(e, ciudad)).toBe(40); H.crecer(e, 40, H.ADAPTA_S / 4); expect(E.vivienda(e, ciudad)).toBe(32); H.crecer(e, 40, H.ADAPTA_S); expect(E.vivienda(e, ciudad)).toBe(24);
  });
});
