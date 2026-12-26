import { describe, it, expect } from 'vitest';
import * as M from '../mundo/mundo';
import * as MAR from './mar';

describe('el mar (v0.22)', () => {
  it('qué se navega', () => {
    for (const t of [M.T.PROFUNDO, M.T.COSTA, M.T.LAGO, M.T.RIO]) expect(MAR.navegable(t)).toBe(true);
    for (const t of [M.T.ARENA, M.T.PRADERA, M.T.ARRECIFE, M.T.CASCADA, M.T.MONTANA]) expect(MAR.navegable(t)).toBe(false);
  });
  it('el puerto necesita agua tocando', () => {
    const tierra = () => M.T.PRADERA;
    expect(MAR.orillaPuerto(10, 10, tierra)).toBe(false);
    const costaEste = (x: number) => (x >= 12 ? M.T.COSTA : M.T.PRADERA);
    expect(MAR.orillaPuerto(10, 10, costaEste)).toBe(true);
  });
  it('v0.99.496 (H037): distancia al agua y qué se dice al fundar', () => {
    const rio = (x: number) => (x >= 30 && x < 34 ? M.T.RIO : M.T.PRADERA);
    const d = MAR.aguaCerca(0, 0, rio)!; expect(d).toBeGreaterThanOrEqual(28); expect(d).toBeLessThanOrEqual(34);
    expect(MAR.aguaCerca(0, 0, () => M.T.PRADERA, 60)).toBeNull();
    expect(MAR.textoAgua(5, 14, 40).aviso).toBe('');
    expect(MAR.textoAgua(30, 14, 40).aviso).toContain('cuando tu ciudad crezca');
    expect(MAR.textoAgua(90, 14, 40).aviso).toContain('colonia');
    expect(MAR.textoAgua(null, 14, 40).aviso).toContain('colonia');
  });
  it('v0.99.496 (H037): hasta en los sitios más secos del continente se llega al agua con una colonia', { timeout: 600000 }, () => {
    // los 4 de una rejilla de 203 que no tienen orilla a menos de 380 casillas
    for (const [x, y] of [[2700, 2700], [23700, 10200], [14700, 13200], [16200, 28200]]) { const d = MAR.aguaCerca(x, y, M.tipoEn, MAR.COLONIA_ORILLA); expect(d).not.toBeNull(); expect(d!).toBeLessThan(MAR.COLONIA_ORILLA - 20); }
  });
  it('alta mar = sin tierra alrededor', () => {
    expect(MAR.altaMar(0, 0, () => M.T.PROFUNDO)).toBe(true);
    expect(MAR.altaMar(0, 0, (x) => (x > 5 ? M.T.ARENA : M.T.PROFUNDO))).toBe(false);
  });
  it('hay tesoros en playas de islas del mundo y son deterministas', { timeout: 600000 }, () => {
    const [ix, iy] = M.inicio();
    const R = 1500;
    const l = MAR.tesorosEn(ix - R, iy - R, ix + R, iy + R, M.tipoEn);
    expect(l.length).toBeGreaterThan(0);
    for (const t of l) {
      expect(M.tipoEn(t.x, t.y)).toBe(M.T.ARENA);
      expect(t.botin.oro).toBeGreaterThan(0);
    }
    expect(MAR.tesorosEn(ix - R, iy - R, ix + R, iy + R, M.tipoEn).map((t) => t.clave)).toEqual(l.map((t) => t.clave));
  });
  it('más piratas y más botín en eras altas', () => {
    expect(MAR.numPiratas(1)).toBeLessThan(MAR.numPiratas(4));
    expect(MAR.BOTIN_PIRATAS(3).oro).toBe(360);
  });
});
