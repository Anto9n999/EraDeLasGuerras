import { describe, it, expect } from 'vitest';
import * as CU from './cuevas';
import * as MI from './minerales';
const llano = () => 8;
describe('cuevas', () => {
  it('hay 50 criaturas únicas de las 3 clases', () => {
    expect(CU.IDS_CRIATURAS.length).toBe(50); expect(new Set(CU.IDS_CRIATURAS).size).toBe(50);
    for (const c of ['animal', 'monstruo', 'fantasia']) expect(CU.IDS_CRIATURAS.filter((i) => CU.CRIATURAS[i].clase === c).length).toBeGreaterThan(8);
    for (const i of CU.IDS_CRIATURAS) { const c = CU.CRIATURAS[i]; expect(c.vida).toBeGreaterThan(0); expect(c.minProf).toBeGreaterThanOrEqual(1); }
  });
  it('las entradas son deterministas y profundidad 1-5', () => {
    const a = CU.cuevasEn(0, 0, 3000, 3000, llano), b = CU.cuevasEn(0, 0, 3000, 3000, llano);
    expect(a.length).toBeGreaterThan(50); expect(a).toEqual(b);
    for (const c of a) { expect(c.prof).toBeGreaterThanOrEqual(1); expect(c.prof).toBeLessThanOrEqual(5); }
    expect(CU.cuevaPorClave(a[0].clave, llano)).toEqual(a[0]);
  });
  it('la cueva generada es conexa desde la entrada, con vetas, peligros y criaturas', () => {
    for (const prof of [1, 3, 5]) {
      const m = CU.generar({ clave: 'c:1:1', x: 0, y: 0, prof, semilla: 1234 + prof });
      expect(m.bichos.length).toBeGreaterThan(5); expect(Object.keys(m.mena).length).toBeGreaterThan(10);
      expect(m.t.includes(CU.Lava)).toBe(true);
      for (const k of Object.keys(m.mena)) expect(MI.MINERALES[m.mena[+k]]).toBeTruthy();
      for (const b of m.bichos) expect(CU.solido(m, b.x, b.y)).toBe(false);
      expect(CU.generar({ clave: 'c:1:1', x: 0, y: 0, prof, semilla: 1234 + prof }).t).toEqual(m.t);
    }
  });
  it('ninguna cueva sale diminuta', () => {
    for (let sem = 1; sem < 40; sem++) { const m = CU.generar({ clave: 'c', x: 0, y: 0, prof: 1 + (sem % 5), semilla: sem * 31 }); expect(m.t.filter((v) => v === CU.Suelo).length).toBeGreaterThan(m.w * m.h * 0.2); expect(m.bichos.length).toBeGreaterThan(5); }
  });
  it('los minerales 7-9 solo salen en cuevas hondas', () => {
    expect(CU.mineralesDeCueva(1).some((i) => MI.MINERALES[i].tier >= 7)).toBe(false);
    expect(CU.mineralesDeCueva(5, 3).some((i) => MI.MINERALES[i].tier === 9 && !MI.MINERALES[i].zona)).toBe(true);
    expect(CU.mineralesDeCueva(5, 1).some((i) => MI.MINERALES[i].tier >= 8)).toBe(false);
  });
  it('mejoras reducen choques; guardias resuelven amenazas', () => {
    expect(CU.probChoque(3, 3, 3)).toBeLessThan(CU.probChoque(3, 3, 0));
    const a = CU.amenazaDe(2, () => 0.5);
    expect(CU.resolverAuto(30, 3, a, () => 0.5).gana).toBe(true);
    expect(CU.resolverAuto(0, 0, a, () => 0.5).gana).toBe(false);
  });
});
