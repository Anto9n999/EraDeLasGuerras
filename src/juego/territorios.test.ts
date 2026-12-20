import { describe, it, expect } from 'vitest';
import * as T from './territorios';

describe('territorios (v0.99.333)', () => {
  const tierra = () => true;
  it('una provincia sola ocupa su cuadrado entero', () => {
    expect(T.casillasProvincia({ x: 0, y: 0 }, [], tierra)).toBe((T.MEDIO * 2) ** 2);
  });
  it('un vecino cerca se lleva la mitad (Voronoi)', () => {
    const n = T.casillasProvincia({ x: 0, y: 0 }, [{ x: 200, y: 0 }], tierra);
    expect(n).toBeLessThan((T.MEDIO * 2) ** 2 * 0.8);
    expect(n).toBeGreaterThan((T.MEDIO * 2) ** 2 * 0.5);
  });
  it('el agua no cuenta', () => {
    expect(T.casillasProvincia({ x: 0, y: 0 }, [], (x) => x < 0)).toBe((T.MEDIO * 2) ** 2 / 2);
  });
  it('más casillas, más oro', () => {
    expect(T.oroPorMin(4000)).toBeGreaterThan(T.oroPorMin(1000));
    expect(T.casillasColonia(10)).toBe(314);
  });
  it('ganar, perder y recuperar', () => {
    const e = T.nuevoTerr();
    T.ganar(e, { clave: 'a', nombre: 'A', x: 1, y: 2 }, 2000, 0);
    expect(T.ingresoNpc(e)).toBeCloseTo(T.oroPorMin(2000));
    expect(T.perder(e, 'a', 'Pepe')?.nombre).toBe('A');
    expect(T.ingresoNpc(e)).toBe(0);
    expect(e.perdidos.a.por).toBe('Pepe');
    expect(T.claveDeGuarnicion(T.claveGuarnicion('a'))).toBe('a');
    T.ganar(e, { clave: 'a', nombre: 'A', x: 1, y: 2 }, 2000, 1);
    expect(e.perdidos.a).toBeUndefined();
    expect(T.normalizarTerr(JSON.parse(JSON.stringify(e))).mios.a.casillas).toBe(2000);
  });
  it('dueño de una casilla: el más cercano', () => {
    const s = [{ clave: 'a', x: 0, y: 0, nombre: 'A' }, { clave: 'b', x: 100, y: 0, nombre: 'B' }];
    expect(T.duenoCasilla(70, 0, s)?.clave).toBe('b');
    expect(T.duenoCasilla(5000, 0, s)).toBeNull();
  });
});
