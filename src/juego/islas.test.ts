import { describe, it, expect } from 'vitest';
import * as IS from './islas';
import * as M from '../mundo/mundo';
import { DEFU } from './combate';

describe('Islas del Poniente (v0.99.17)', () => {
  const todas = M.islas();
  const de = (t: M.TipoIsla) => todas.find((l) => l.tipo === t)!;
  it('cada tipo de isla tiene sus defensores (las vírgenes, ninguno)', () => {
    expect(IS.gruposDe(de('virgen')).every((g) => g.pueblo)).toBe(true); // v0.99.250: en las vírgenes solo defienden los pueblos
    expect(IS.gruposDe(de('mazmorra')).length).toBe(4);
    for (const t of ['fortaleza', 'mazmorra', 'pirata', 'salvaje', 'santuario'] as M.TipoIsla[]) for (const g of IS.gruposDe(de(t))) for (const u of g.guardia) expect(DEFU[u], u).toBeDefined();
  });
  it('más al oeste, más dura', () => {
    const ord = [...todas].sort((a, b) => b.x - a.x);
    expect(IS.tierIsla(ord[0])).toBeLessThan(IS.tierIsla(ord[ord.length - 1]));
  });
  it('vencer todos los grupos da el saber (triple la primera vez)', () => {
    const e = IS.nuevo(), l = de('fortaleza'), gs = IS.gruposDe(l);
    for (const g of gs.slice(0, -1)) expect(IS.vencer(e, g.clave, 0)!.completa).toBe(false);
    const r = IS.vencer(e, gs[gs.length - 1].clave, 0)!;
    expect(r.completa).toBe(true); expect(r.primera).toBe(true); expect(r.saber).toBe('tactica');
    expect(r.n).toBe(3 * IS.tierIsla(l));
    expect(IS.hostilesCerca(e, { x: l.x, y: l.y }, 200, 1000)).toEqual([]);
    expect(IS.hostilesCerca(e, { x: l.x, y: l.y }, 200, 99 * 60 * 1000).length).toBe(gs.length);
    for (const g of gs) IS.vencer(e, g.clave, 99 * 60 * 1000);
    expect(e.conquistadas).toEqual([l.clave]);
  });
  it('saberes: dar y gastar', () => {
    const e: IS.ConSaberes = {};
    IS.darSaber(e, 'arcano', 4);
    expect(IS.gastarSaberes(e, { arcano: 5 })).toBe(false);
    expect(IS.gastarSaberes(e, { arcano: 3 })).toBe(true);
    expect(IS.saberes(e, 'arcano')).toBe(1);
  });
  it('pisar una isla avisa una sola vez; la flota corsaria crece hacia el oeste', () => {
    const e = IS.nuevo(), l = de('pirata');
    expect(IS.pisar(e, l.x, l.y)).toContain('corsarios');
    expect(IS.pisar(e, l.x, l.y)).toBeNull();
    expect(IS.flotaCorsaria(-15000).length).toBeGreaterThan(IS.flotaCorsaria(-1000).length);
  });
});

describe('v0.99.250: pueblos de las islas del Poniente', () => {
  it('cerca de la mitad de las islas está habitada (pueblos + guaridas) y los pueblos dan oro', async () => {
    const { islaDeCelda } = await import('../mundo/mundo');
    let n = 0, hab = 0, nidos = 0;
    for (let i = -40; i < 0; i++) for (let j = 0; j < 40; j++) { const l = islaDeCelda(i, j); if (!l) continue; n++; if (l.pueblo || l.tipo === 'pirata') hab++; if (l.pueblo === 'nido') nidos++;
      if (l.pueblo) { const g = IS.gruposDe(l).filter((x) => x.pueblo); expect(g.length).toBeGreaterThan(0); expect(g.every((x) => (x.botin ?? 0) > 0)).toBe(true); } }
    expect(n).toBeGreaterThan(50);
    expect(hab / n).toBeGreaterThan(0.4); expect(hab / n).toBeLessThan(0.62);
    expect(nidos).toBeGreaterThan(0);
  });
  it('vencer un pueblo da su botín', async () => {
    const { islaDeCelda } = await import('../mundo/mundo');
    let l = null; for (let i = -40; i < 0 && !l; i++) for (let j = 0; j < 40 && !l; j++) { const x = islaDeCelda(i, j); if (x?.pueblo === 'nido') l = x; }
    const g = IS.gruposDe(l!).find((x) => x.pueblo)!;
    const r = IS.vencer(IS.nuevo(), g.clave, Date.now());
    expect(r?.oro).toBe(g.botin);
  });
});
