import { describe, it, expect } from 'vitest';
import * as M from '../mundo/mundo';
import * as LY from './leyendas';
import * as E from './economia';

describe('leyendas: jefes, ruinas y reliquias (v0.26b)', () => {
  it('hay ruinas en tierra firme cerca del inicio', { timeout: 120000 }, () => {
    const [ix, iy] = M.inicio();
    const l = LY.ruinasEn(ix - 800, iy - 800, ix + 800, iy + 800, M.tipoEn);
    expect(l.length).toBeGreaterThan(3);
    for (const r of l) expect(M.VELOCIDAD[M.tipoEn(r.x, r.y)]).toBeGreaterThan(0);
  });
  it('las guaridas de jefe están en volcán/cumbre (dragón) o en mar profundo (kraken, leviatán)', { timeout: 120000 }, () => {
    const [ix, iy] = M.inicio();
    const l = LY.guaridasEn(ix - 2500, iy - 2500, ix + 2500, iy + 2500, M.tipoEn);
    expect(l.length).toBeGreaterThan(0);
    for (const g of l) {
      const t = M.tipoEn(g.x, g.y);
      if (g.jefe === 'dragon_ancestral') expect([M.T.VOLCAN, M.T.CUMBRE]).toContain(t);
      else expect(t).toBe(M.T.PROFUNDO);
    }
  });
  it('las ruinas dan reliquias distintas y, cuando no quedan, planos', () => {
    const tengo: string[] = [];
    for (let i = 0; i < 60; i++) { const p = LY.premioRuina('ruina:' + i, tengo); if ('reliquia' in p) { expect(tengo).not.toContain(p.reliquia); tengo.push(p.reliquia); } }
    expect(tengo.length).toBe(LY.RELIQUIAS_RUINA.length);
    expect('plano' in LY.premioRuina('ruina:x', tengo)).toBe(true);
  });
  it('las reliquias hacen efecto', () => {
    const e = E.nuevaEconomia(), c = { nombre: 'P', x: 0, y: 0, radio: 14, nivel: 1 };
    e.poblacion = 20;
    const a0 = E.bonoAtaque(e), o0 = E.tasas(e, c).oro;
    e.reliquias = ['corona_saurio', 'perla_kraken', 'escama_dragon'];
    expect(E.bonoAtaque(e)).toBeCloseTo(a0 + 0.1);
    expect(E.tasas(e, c).oro).toBeCloseTo(o0 + 20);
    expect(E.defensaMaravillas(e)).toBe(100);
  });
});
