import { describe, expect, it } from 'vitest';
import * as Z from './z4';
import * as M from '../mundo/mundo';

describe('Z4: arqueología, rompehielos y frío (v0.99.149)', () => {
  it('hay yacimientos de los Antiguos en las Tierras Reinadas y no en el mundo viejo', () => {
    const r = Z.yacimientosEn(M.ANCHO_VIEJO, 0, M.ANCHO, M.ALTO, M.tipoEn);
    expect(r.length).toBeGreaterThan(30);
    expect(r.every((y) => y.x >= M.ANCHO_VIEJO && M.VELOCIDAD[M.tipoEn(y.x, y.y)] > 0)).toBe(true);
    expect(Z.yacimientosEn(0, 0, M.ANCHO_VIEJO - 1, M.ALTO, M.tipoEn).length).toBe(0);
    for (const s of Z.SABERES) expect(r.filter((y) => y.saber === s).length).toBeGreaterThan(Z.FRAG_NEC);
  }, 600000);
  it('excavar da fragmentos; con 3 se tiene el plano y se puede construir', () => {
    const z = Z.nuevoZ4(), l = Z.yacimientosEn(M.ANCHO_VIEJO, 0, M.ANCHO, M.ALTO, M.tipoEn);
    expect(Z.motivoConstruir(z, 'rompehielos', true)).toMatch(/fragmentos/);
    let n = 0;
    for (const y of l) {
      if (Z.empezar(z, y)) continue;
      expect(Z.empezar(z, l.find((o) => o !== y && z.exc[o.clave] === undefined)!)).toMatch(/otro yacimiento/);
      expect(Z.avanzar(z, y, false, 999).termina).toBe(false); // sin el Rey cerca, no se avanza
      const r = Z.avanzar(z, y, true, Z.DURA_EXCAVAR);
      expect(r.termina).toBe(true); n++;
      if (n >= Z.FRAG_NEC * 2) break;
    }
    expect(Z.tienePlano(z, 'rompehielos') && Z.tienePlano(z, 'climatizada')).toBe(true); // el fragmento sobrante va al otro plano
    expect(Z.motivoConstruir(z, 'rompehielos', false)).toMatch(/Puerto/);
    expect(Z.motivoConstruir(z, 'rompehielos', true)).toBeNull();
  }, 600000);
  it('se guarda y se carga', () => {
    const z = Z.nuevoZ4(); z.exc['yac:1,2'] = 50; z.frag.rompehielos = 2; z.hecho.climatizada = true;
    expect(Z.normalizarZ4(JSON.parse(JSON.stringify(z)))).toEqual({ ...z, vuelo: false, forja: false, escarcha: false, puestos: [], domadas: [], trenPolar: { loco: false, vagones: [], prox: 0 }, avisos: [], hecho: { rompehielos: false, climatizada: true } });
    expect(Z.normalizarZ4(null)).toEqual(Z.nuevoZ4());
  });
  it('siempre hace falta un rompehielos: sin él no se pasa del hielo roto de la orilla', () => {
    expect(Z.barcoPuedeEstar(-100, false, M.DESHIELO)).toBe(true);
    expect(Z.barcoPuedeEstar(-M.DESHIELO - 1, false, M.DESHIELO)).toBe(false);
    expect(Z.barcoPuedeEstar(-5000, true, M.DESHIELO)).toBe(true);
    expect(Z.REHIELO).toBeGreaterThanOrEqual(45); expect(Z.VEL_HIELO).toBeGreaterThan(1);
  });
});
it('v0.99.496 (H038): lo que aguanta el frío', () => { expect(Z.aguantaFrio(100, 100)).toBeCloseTo(1 / Z.FRIO_POR_SEG, 3); expect(Z.aguantaFrio(0, 100)).toBe(0); expect(Z.aguantaFrio(50, 100, 2)).toBeLessThan(Z.aguantaFrio(50, 100)); });
