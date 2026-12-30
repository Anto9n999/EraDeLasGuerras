import { describe, it, expect } from 'vitest';
import * as DG from './desglose';
import * as E from './economia';

const ciudad = { nombre: 'P', x: 0, y: 0, radio: 20, nivel: 2 } as E.Ciudad;
const reino = () => { const e = E.nuevaEconomia(); e.era = 4; e.poblacion = 60; e.soldados = 5; e.fieras = 2; for (const r of E.RECURSOS) e.rec[r] = 500;
  (['casa', 'casa', 'granja', 'granja', 'aserradero', 'aceria', 'latoneria', 'fabrica', 'fundicion', 'banco', 'bloque_pisos', 'mansion', 'despensa'] as E.TipoEd[]).forEach((tipo, i) => e.edificios.push({ id: i + 1, tipo, x: i * 4, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 } as E.Edificio)); return e; };
describe('de dónde sale cada recurso', () => {
  it('las partes suman justo lo que dice el ritmo, en todos los recursos', () => {
    for (const cambia of [(_: E.Economia) => {}, (e: E.Economia) => { e.rec.comida = 10; e.prodMult = 1.3; }, (e: E.Economia) => { e.rec.carbon = 0; e.comidaMult = 0.2; }]) {
      const e = reino(); cambia(e); const t = E.tasas(e, ciudad), suma = Object.fromEntries(E.RECURSOS.map((r) => [r, 0])) as Record<E.Recurso, number>;
      E.tasas(e, ciudad, (r, _c, v) => { suma[r] += v; });
      for (const r of E.RECURSOS) expect(suma[r], r).toBeCloseTo(t[r], 6);
    }
  });
  it('H097: los impuestos de la ficha del castillo son los mismos que los de la ficha del Oro', () => {
    const e = reino(), l = DG.desglose(e, ciudad).oro.filter((p) => p.causa === 'impuestos' || p.causa === 'castillo'); expect(E.impuestos(e, ciudad)).toBeCloseTo(l.reduce((s, p) => s + p.v, 0), 6); expect(E.impuestos(e, ciudad)).toBeGreaterThan(20);
  });
  it('dice lo que entra y lo que se va, con su nombre', () => {
    const d = DG.desglose(reino(), ciudad), c = d.comida.map((p) => p.causa);
    expect(c[0]).toBe('ed:granja'); expect(d.comida[0].n).toBe(2); expect(c).toContain('vecinos'); expect(c).toContain('tropa'); expect(d.comida.at(-1)!.v).toBeLessThan(0);
    expect(d.oro.map((p) => p.causa)).toContain('impuestos'); expect(d.carbon.every((p) => p.v < 0)).toBe(true);
    for (const l of Object.values(d)) for (const p of l) expect(p.nombre, p.causa).not.toBe(p.causa);
    expect(DG.enTexto([{ causa: 'ed:granja', nombre: 'Granja', v: 20, n: 2 }, { causa: 'vecinos', nombre: 'Vecinos', v: -10 }])).toBe('+20  Granja (2)\n-10  Vecinos');
  });
});
