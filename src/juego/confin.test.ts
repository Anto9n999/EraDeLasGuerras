import { describe, it, expect } from 'vitest';
import * as IG from './confin';

describe('Materiales e Ingenios del Confín (v0.99.15)', () => {
  it('el saqueo da materiales del reino; las capitales, el sello', () => {
    expect(IG.botinCiudad('laton', 'puesto', 1).laton).toBeGreaterThan(0);
    expect(IG.botinCiudad('laton', 'puesto', 1).sello).toBeUndefined();
    expect(IG.botinCiudad('ceniza', 'capital', 3).sello).toBe(1);
    expect(IG.botinCiudad('eter', 'ciudad', 4).eter!).toBeGreaterThan(IG.botinCiudad('eter', 'puesto', 1).eter!);
    expect(IG.botinFauna('cieno_brea', 2)).toEqual({ brea: 2 });
    expect(IG.botinFauna('saqueador', 2)).toEqual({});
  });
  it('los niveles 13-15 del castillo piden materiales; los de antes no', () => {
    expect(IG.pideCastillo(12)).toEqual({});
    for (const n of [13, 14, 15]) expect(Object.keys(IG.pideCastillo(n)).length).toBeGreaterThan(0);
    expect(IG.pideCastillo(15).sello).toBe(1);
  });
  it('construir un ingenio: pide los de arriba y gasta materiales', () => {
    const e: IG.ConConfin = {};
    expect(IG.motivoNo(e, 'golems_obreros')).toContain('Antes');
    expect(IG.construir(e, 'engranajes')).toBe(false);
    IG.dar(e, { laton: 30, brea: 10, pasta_coral: 20 }); // v0.99.254: también pasta de coral
    expect(IG.construir(e, 'engranajes')).toBe(true);
    expect(IG.cuantos(e, 'laton')).toBe(24);
    expect(IG.obras(e)).toBeCloseTo(1.15);
    expect(IG.construir(e, 'golems_obreros')).toBe(true);
    expect(IG.recurso(e, 'madera')).toBeCloseTo(0.08);
    expect(IG.recurso(e, 'oro')).toBe(0);
    expect(IG.construir(e, 'golems_obreros')).toBe(false);
  });
  it('la Corona pide la cima de todas las ramas', () => {
    expect(IG.ING.corona.requiere!.length).toBe(5);
    const e: IG.ConConfin = {};
    IG.dar(e, { sello: 9, cristal: 99, eter: 99 });
    expect(IG.construir(e, 'corona')).toBe(false);
  });
  it('todos los ingenios tienen coste y su rama existe', () => {
    for (const k of IG.ORDEN_ING) {
      expect(Object.keys(IG.ING[k].coste).length).toBeGreaterThan(0);
      expect(IG.RAMAS_ING.some((r) => r.id === IG.ING[k].rama)).toBe(true);
      for (const r of IG.ING[k].requiere ?? []) expect(IG.ING[r]).toBeDefined();
    }
  });
});
