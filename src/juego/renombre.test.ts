import { describe, it, expect } from 'vitest';
import * as RN from './renombre';

describe('fama por comarca (v0.99.355)', () => {
  it('niveles, subida y descuento', () => {
    const r = RN.nuevo(), k = RN.comarcaDe(1500, 100);
    expect(k).toBe('1,0');
    expect(RN.nombreNivel(0)).toBe('Desconocido');
    expect(RN.sumar(r, k, 5)).toBeNull();
    expect(RN.sumar(r, k, 6)).toBe(1);
    expect(RN.nombreNivel(RN.puntos(r, k))).toBe('Conocido');
    expect(RN.descuento(RN.puntos(r, k))).toBeCloseTo(0.05);
    expect(RN.siguiente(11)?.nombre).toBe('Respetado');
    expect(RN.siguiente(400)).toBeNull();
    expect(RN.multPremio(150)).toBeCloseTo(1.24);
  });
  it('encargos solo desde Respetado; cazar y visitar se cumplen', () => {
    const r = RN.nuevo(), k = '0,0';
    expect(RN.nuevoEncargo(r, k, 1, () => 0.9, () => null)).toBeNull();
    RN.sumar(r, k, 30);
    const c = RN.nuevoEncargo(r, k, 2, () => 0.9, () => null)!;
    expect(c.tipo).toBe('cazar'); expect(c.n).toBe(8);
    expect(RN.nuevoEncargo(r, k, 2, () => 0.9, () => null)).toBeNull(); // ya hay uno
    for (let i = 0; i < 7; i++) expect(RN.baja(r, k)).toBeNull();
    expect(RN.baja(r, k)?.oro).toBe(180);
    const v = RN.nuevoEncargo(r, k, 1, () => 0.1, () => [50, 60])!;
    expect(v.tipo).toBe('visitar');
    expect(RN.pasar(r, k, 0, 0)).toBeNull();
    expect(RN.pasar(r, k, 51, 61)).not.toBeNull();
    expect(r.enc[k]).toBeUndefined();
  });
  it('normalizar partidas viejas', () => {
    expect(RN.normalizar(undefined)).toEqual({ c: {}, enc: {}, ultima: undefined });
  });
});
