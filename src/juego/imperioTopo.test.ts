import { describe, it, expect } from 'vitest';
import * as T from './imperioTopo';
import { EJ, EJERCITOS } from './ejercitos';
import { DEFU } from './combate';
const imp = { capital: { x: 800.5, y: 640.5 }, pueblos: [1, 1, 2, 2, 3, 3].map((a, i) => ({ x: 600 + i * 30, y: 640, anillo: a })) };
describe('Gran Imperio Topo (v0.99.327)', () => {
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
