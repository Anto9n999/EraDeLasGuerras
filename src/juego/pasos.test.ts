import { describe, it, expect } from 'vitest';
import * as M from '../mundo/mundo';
import * as P from './pasos';

const transitable = (x: number, y: number) => M.VELOCIDAD[M.tipoEn(x, y)] > 0;

describe('pasos estratégicos (v0.20c)', () => {
  const [ix, iy] = M.inicio();
  const R = 1500;
  const lista = P.pasosEn(ix - R, iy - R, ix + R, iy + R, M.escaleraEn, transitable);

  it('hay fortalezas de paso cerca del inicio y son deterministas', () => {
    expect(lista.length).toBeGreaterThan(3);
    const otra = P.pasosEn(ix - R, iy - R, ix + R, iy + R, M.escaleraEn, transitable);
    expect(otra.map((p) => p.clave)).toEqual(lista.map((p) => p.clave));
  });
  it('cada fortaleza está junto a una rampa, en suelo firme', () => {
    for (const p of lista.filter((q) => !q.clave.endsWith('istmo') && !q.clave.endsWith('isla'))) {
      expect(M.escaleraEn(p.rampa.x, p.rampa.y)).toBeGreaterThan(0);
      expect(Math.hypot(p.x - p.rampa.x, p.y - p.rampa.y)).toBeLessThan(6);
      expect(transitable(p.x, p.y)).toBe(true);
      expect(M.escaleraEn(p.x, p.y)).toBe(0);
      expect(p.nombre).toMatch(/^Paso de /);
    }
  });
  it('istmos (v0.61): fortalezas en franjas de tierra entre dos aguas', () => {
    // dos orillas del golfo (trozos pequeños: calcular el mundo es lento)
    const istmos = [[9900, 6300, 10600, 6900], [9900, 10350, 10600, 10950]].flatMap(([a, b, c, d]) => P.pasosEn(a, b, c, d, M.escaleraEn, transitable)).filter((q) => q.clave.endsWith('istmo'));
    expect(istmos.length).toBeGreaterThan(0);
    for (const q of istmos) { expect(P.esIstmo(Math.floor(q.x), Math.floor(q.y), transitable)).toBe(true); expect(q.nombre).toMatch(/^Istmo de /); }
  });
  it('islas fortaleza (v0.62): en islas pequeñas, guarnición más dura y doble renta', () => {
    const islas = P.pasosEn(10400, 8500, 11300, 9400, M.escaleraEn, transitable).filter((q) => q.clave.endsWith(',isla'));
    expect(islas.length).toBeGreaterThan(0);
    for (const q of islas) { expect(P.esIslaFortaleza(Math.floor(q.x), Math.floor(q.y), transitable)).toBe(true); expect(q.nivel).toBe(P.NIVEL_ISLA); expect(q.nombre).toMatch(/^Isla fortaleza de /); }
    expect(P.rentaDe(islas[0].clave)).toBe(2 * P.RENTA_ORO_MIN);
    expect(P.rentaDe('paso:1,2')).toBe(P.RENTA_ORO_MIN);
  });
  it('peaje: solo a pasos ajenos, de cerca y no exentos', () => {
    const p = { x: 100, y: 100 };
    const cerca = { x: 103, y: 102 }, lejos = { x: 130, y: 100 };
    expect(P.debePeaje(p, cerca, 'otro', 'yo', () => false)).toBe(true);
    expect(P.debePeaje(p, lejos, 'otro', 'yo', () => false)).toBe(false);
    expect(P.debePeaje(p, cerca, 'yo', 'yo', () => false)).toBe(false);
    expect(P.debePeaje(p, cerca, null, 'yo', () => false)).toBe(false);
    expect(P.debePeaje(p, cerca, 'otro', 'yo', () => true)).toBe(false);
  });
});
