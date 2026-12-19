import { describe, it, expect } from 'vitest';
import * as INS from './instruccion';
import * as EDU from './educacion';
import { MODULOS, modulosDeEd } from './modulos';

describe('instrucción de soldados (v0.99.288)', () => {
  it('sin Campo de maniobras no se instruye nadie', () => {
    const t = [{ ins: 0 }];
    INS.tick(t, new Set(), 3, 600);
    expect(t[0].ins).toBe(0);
  });
  it('el grado máximo depende de las escuelas', () => {
    expect(INS.tope(new Set(['maniobras']))).toBe(1);
    expect(INS.tope(new Set(['maniobras', 'tacticas']))).toBe(2);
    expect(INS.tope(new Set(['maniobras', 'tacticas', 'estado_mayor']))).toBe(3);
  });
  it('se instruyen poco a poco y solo tantas como plazas, las más bisoñas primero', () => {
    const h = new Set(['maniobras', 'tacticas']);
    const t = Array.from({ length: 10 }, () => ({ ins: 0 }));
    t[0].ins = 1.5;
    const sube = INS.tick(t, h, 1, 240); // 6 plazas, 4 min = 1 grado
    expect(sube.length).toBe(6);
    expect(t[0].ins).toBe(1.5);
    expect(t.filter((u) => INS.grado(u) === 1).length).toBe(7);
    for (let i = 0; i < 50; i++) INS.tick(t, h, 1, 60);
    expect(t.every((u) => u.ins === 2)).toBe(true);
  });
  it('cada grado da más vida y ataque, y la esgrima o el tiro algo más según la tropa', () => {
    const u = { ins: 2 }, h = new Set(['maniobras', 'esgrima']);
    expect(INS.bono(u, false, h).ataque).toBeCloseTo(1.24);
    expect(INS.bono(u, true, h).ataque).toBeCloseTo(1.14);
    expect(INS.bono(u, true, h).vida).toBeCloseTo(1.14);
    expect(INS.bono({ ins: 0.9 }, false, h)).toEqual({ ataque: 1, vida: 1 });
  });
  it('cada facultad y escuela es un módulo de su edificio', () => {
    expect(modulosDeEd('universidad').sort()).toEqual([...EDU.IDS_FACULTAD].sort());
    expect(modulosDeEd('academia').length).toBe(5);
    for (const id of modulosDeEd('academia')) expect(MODULOS[id].era).toBeGreaterThanOrEqual(2);
  });
});

describe('facultades (v0.99.288)', () => {
  it('forman especialistas sin pasar de su parte de titulados superiores', () => {
    const c: EDU.Campus = { esp: {} };
    EDU.tickCampus(c, ['ingenieria', 'medicina'], 20, 2, 6000);
    expect(c.esp.ingenieria).toBe(10);
    expect(c.esp.medicina).toBe(10);
    expect(c.esp.leyes ?? 0).toBe(0);
    expect(EDU.efectoFacultad(c, 'ingenieria')).toBeCloseTo(0.1 * 10 / EDU.ESP_LLENO);
  });
  it('llenas dan su efecto máximo y se guardan al normalizar', () => {
    const c: EDU.Campus = { esp: {} };
    EDU.tickCampus(c, ['leyes'], 500, 3, 6000);
    expect(EDU.efectoFacultad(c, 'leyes')).toBeCloseTo(EDU.FACULTADES.leyes.max);
    const e = EDU.normalizarEducacion({ campus: c });
    expect(e.campus?.esp.leyes).toBe(c.esp.leyes);
  });
});
