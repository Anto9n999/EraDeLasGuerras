import { describe, it, expect } from 'vitest';
import * as RR from './recetario';
import { IDS_PLANTAS, ITEMS } from './flora';

describe('v0.93 recetario del reino', () => {
  it('30 recetas que entre todas piden cada planta exactamente una vez', () => {
    expect(RR.RECETAS_REINO.length).toBe(30);
    const ps = RR.RECETAS_REINO.flatMap((r) => Object.keys(r.plantas));
    expect(ps.length).toBe(IDS_PLANTAS.length);
    expect(new Set(ps).size).toBe(IDS_PLANTAS.length);
    for (const r of RR.RECETAS_REINO) expect(ITEMS[r.extra[0]]).toBeTruthy();
  });
  it('falta() y bono(): las mejoras se suman con las recetas hechas', () => {
    const r = RR.RECETAS_REINO[0], muestras: Record<string, number> = {};
    expect(RR.completa(RR.falta(r, muestras, {}, 0))).toBe(false);
    for (const [p, n] of Object.entries(r.plantas)) muestras[p] = n;
    expect(RR.completa(RR.falta(r, muestras, { [r.extra[0]]: r.extra[1] }, r.oro))).toBe(true);
    const vidas = RR.RECETAS_REINO.filter((x) => x.mejora === 'vida');
    expect(RR.bono(vidas.map((x) => x.id), 'vida')).toBe(vidas.reduce((s, x) => s + x.valor, 0));
    expect(RR.bono([], 'comida')).toBe(0);
  });
});
