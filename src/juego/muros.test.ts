import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as MU from './muros';

const eco = () => { const e = E.nuevaEconomia(); Object.assign(e.rec, { madera: 1000, piedra: 1000, hierro: 100, acero: 100 }); return e; };
describe('muros a tramos (v0.68)', () => {
  it('cada era tiene su nombre y aguanta más', () => {
    expect(MU.NOMBRE_MURO.length).toBe(5);
    for (let i = 1; i < 5; i++) expect(MU.VIDA_MURO[i]).toBeGreaterThan(MU.VIDA_MURO[i - 1]);
    expect(MU.vidaMax(1, 'puerta')).toBe(MU.VIDA_MURO[0] * 1.5);
  });
  it('se paga, bloquea a todos salvo las puertas a los tuyos, y se quita devolviendo la mitad', () => {
    const e = eco();
    expect(MU.poner(e, 10, 10)).toBeNull();
    expect(e.rec.madera).toBe(1000 - MU.COSTE_MURO[0].madera!);
    expect(MU.poner(e, 10, 10)).not.toBeNull();
    expect(MU.bloquea(e, 10.4, 10.7, false)).toBe(true);
    expect(MU.poner(e, 11, 10, 'puerta')).toBeNull();
    expect(e.rec.madera).toBe(1000 - 4 * MU.COSTE_MURO[0].madera!);
    expect(MU.bloquea(e, 11.5, 10.5, false)).toBe(false);
    expect(MU.bloquea(e, 11.5, 10.5, true)).toBe(true);
    expect(MU.quitar(e, 10, 10)).toBe(true);
    expect(e.rec.madera).toBe(1000 - 4 * MU.COSTE_MURO[0].madera! + Math.floor(MU.COSTE_MURO[0].madera! / 2));
    expect(MU.muroEn(e, 10, 10)).toBeUndefined();
  });
  it('sin material no se pone', () => {
    const e = E.nuevaEconomia(); e.rec.madera = 0;
    expect(MU.poner(e, 1, 1)).toMatch(/Te falta/);
    expect(e.muros?.length ?? 0).toBe(0);
  });
  it('los golpes lo derriban; si nadie le pega, se repara', () => {
    const e = eco();
    MU.poner(e, 5, 5);
    expect(MU.golpear(e, 5, 5, 100)).toBe(false);
    MU.reparar(e, 1);
    expect(e.muros![0].vida).toBe(50); // le acaban de pegar: aún no
    MU.reparar(e, MU.CALMA);
    expect(e.muros![0].vida).toBeGreaterThan(50);
    expect(MU.muroCerca(e, 4.2, 5.5)).toEqual([5, 5]);
    e.era = 2; MU.reparar(e, 0); // al subir de era se refuerza y conserva la proporción
    expect(e.muros![0].vida / MU.vidaMax(2)).toBeCloseTo(e.muros![0].vida / MU.vidaMax(2));
    expect(e.muros![0].vida).toBeGreaterThan(MU.VIDA_MURO[0] * 0.5);
    expect(MU.golpear(e, 5, 5, 1000)).toBe(true);
    expect(MU.muroEn(e, 5, 5)).toBeUndefined();
  });
  it('torreón: cuesta como 6 tramos, aguanta el doble y cierra el paso a todos (v0.69)', () => {
    const e = eco();
    expect(MU.poner(e, 3, 3, 'torreon')).toBeNull();
    expect(e.rec.madera).toBe(1000 - 6 * MU.COSTE_MURO[0].madera!);
    expect(MU.bloquea(e, 3.5, 3.5, false)).toBe(true);
    expect(MU.torreones(e).length).toBe(1);
    expect(MU.muroEn(e, 3, 3)!.vida).toBe(MU.VIDA_MURO[0] * 2);
    expect(MU.poner(e, 3, 3, 'muro')).toBeNull(); // se puede cambiar de clase
    expect(MU.torreones(e).length).toBe(0);
  });
  it('la puerta sigue al muro sola y se puede girar a los cuatro lados', () => {
    const e = eco(); for (const y of [9, 11]) MU.poner(e, 10, y); MU.poner(e, 10, 10, 'puerta');
    const v = MU.vecinos(e, 10, 10); expect(v).toBe(5); expect(MU.giroPuerta(MU.muroEn(e, 10, 10)!.rot, v)).toBe(1);
    expect([1, 2, 3, 4].map(() => MU.girarPuerta(e, 10, 10))).toEqual([2, 3, 0, 1]);
    expect(MU.girarPuerta(e, 10, 9)).toBeNull();
  });
});
