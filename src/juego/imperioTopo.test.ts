import { describe, it, expect } from 'vitest';
import * as T from './imperioTopo';
import { EJ, EJERCITOS } from './ejercitos';
import { DEFU } from './combate';
const imp = { capital: { x: 800.5, y: 640.5 }, pueblos: [1, 1, 2, 2, 3, 3].map((a, i) => ({ x: 600 + i * 30, y: 640, anillo: a })) };
describe('Gran Imperio Topo (v0.99.327)', () => {
  it('v0.99.329: incursiones más fuertes cerca y con el imperio entero', () => {
    expect(T.multIncursion(100, 16, 16)).toBeGreaterThan(T.multIncursion(800, 16, 16));
    expect(T.multIncursion(500, 16, 16)).toBeGreaterThan(T.multIncursion(500, 4, 16));
    expect(T.multIncursion(2000, 1, 16)).toBeGreaterThan(0);
  });
  it('v0.99.328: tributo, tregua y patrullas', () => {
    const c0 = T.costeTributo({}, 16), c1 = T.costeTributo({ 'topo:5': 1, 'topo:6': 1, 'topo:7': 1, 'topo:8': 1 }, 16);
    expect(c1.oro).toBeLessThan(c0.oro); expect(c1.oro).toBeGreaterThan(0);
    expect(T.enTregua(1000, 999)).toBe(true); expect(T.enTregua(1000, 1001)).toBe(false); expect(T.enTregua(undefined, 1)).toBe(false);
    expect(T.vivo({})).toBe(true); expect(T.vivo({ 'topo:0': 1 })).toBe(false);
    const g = T.guardiaPatrulla(7); expect(g.length).toBeGreaterThanOrEqual(4); expect(T.guardiaPatrulla(7)).toEqual(g);
    expect(T.rumboPatrulla(3)).toEqual(T.rumboPatrulla(3)); expect(T.ranuraPatrulla(T.PATRULLA_MS * 5 + 1)).toBe(5);
  });
  const pl = T.plazas(imp, 1000);
  it('capital y pueblos con nombre y clave', () => {
    expect(pl[0].capital).toBe(true); expect(pl[0].y).toBeCloseTo(1640.5);
    expect(new Set(pl.map((p) => p.clave)).size).toBe(pl.length);
    expect(T.NOMBRES_PUEBLOS.length).toBeGreaterThanOrEqual(15);
  });
  it('sus soldados existen y la capital tiene al Emperador', () => {
    for (const t of [...EJERCITOS.topo.inf, ...EJERCITOS.topo.tir, ...EJERCITOS.topo.elite, 'emperador_topo']) { expect(DEFU[t as keyof typeof DEFU]).toBeTruthy(); expect(EJ[t as keyof typeof EJ].aspecto.topo).toBe(true); }
    expect(T.guarnicion(pl[0])).toContain('emperador_topo');
    expect(T.guarnicion(pl[1]).length).toBeGreaterThan(T.guarnicion(pl[5]).length);
  });
  it('los de dentro dan más botín', () => {
    expect(T.premio(pl[0]).oro).toBeGreaterThan(T.premio(pl[1]).oro);
    expect(T.premio(pl[1]).oro).toBeGreaterThan(T.premio(pl[5]).oro);
  });
});
