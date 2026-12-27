import { describe, it, expect } from 'vitest';
import * as RG from './rondasCalle';
import { clave } from './caminos';

const calles = new Set<number>(); for (let i = 0; i < 24; i++) { calles.add(clave(100 + i, 100)); calles.add(clave(110, 90 + i)); calles.add(clave(100 + i, 108)); }
describe('rondas de la tropa (v0.99.525)', () => {
  const v = RG.vuelta(calles, { x: 100, y: 101 });
  it('la vuelta va siempre por la calle, de casilla en casilla, y se cierra', () => {
    expect(v.length).toBeGreaterThan(40);
    v.forEach((p, i) => { const q = v[(i + 1) % v.length]; expect(calles.has(clave(Math.floor(p.x), Math.floor(p.y)))).toBe(true); expect(Math.abs(p.x - q.x) + Math.abs(p.y - q.y)).toBe(1); });
    expect(v.some((p) => p.x > 122 && p.y < 101)).toBe(true); expect(v.some((p) => p.y > 112)).toBe(true); // llega a las puntas
  });
  it('sin calles, o con cuatro casillas, no hay ronda', () => { expect(RG.vuelta(new Set(), { x: 0, y: 0 })).toEqual([]); expect(RG.vuelta(new Set([clave(1, 1), clave(2, 1)]), { x: 1, y: 1 })).toEqual([]); });
  it('sale la parte pedida; primero se cubren las puertas; el desfile los lleva a todos', () => {
    const ids = Array.from({ length: 12 }, (_, i) => i), pu = [{ x: 1, y: 1 }, { x: 2, y: 1 }];
    expect(RG.repartir(ids, RG.nueva(), v, pu, 5000).size).toBe(0);
    expect(RG.repartir(ids, { ronda: 0.5, puertas: false }, v, pu, 5000).size).toBe(6);
    const m = RG.repartir(ids, { ronda: 1, puertas: true }, v, pu, 5000); expect(m.size).toBe(12); expect(m.get(0)).toEqual(pu[0]);
    expect(RG.repartir(ids, { ronda: 0, puertas: false, desfile: 1000 }, v, pu, 5000).size).toBe(12); expect(RG.repartir(ids, { ronda: 1, puertas: false }, [], pu, 5000).size).toBe(0);
  });
  it('avanzan despacio y sin saltos', () => { const g = { ronda: 1, puertas: false }, f = (t: number) => RG.repartir([7], g, v, [], t).get(7)!; for (let t = 0; t < 200000; t += 1000) { const a = f(t), b = f(t + 1000); expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThanOrEqual(RG.VEL + 1e-6); } });
  it('el desfile alegra después, y hay que esperar para el siguiente', () => {
    const g = { ronda: 0, puertas: false, desfile: 0 }; expect(RG.desfila(g, 1000)).toBe(true); expect(RG.alegra(g, 1000)).toBe(false); expect(RG.alegra(g, 100000)).toBe(true); expect(RG.esperaDesfile(g, 600000)).toBe(600); expect(RG.alegra(g, 1e7)).toBe(false);
    expect(RG.normalizar({ ronda: 7, puertas: 1 })).toEqual(RG.nueva()); expect(RG.normalizar({ ronda: 0.5, puertas: true, desfile: 3 })).toEqual({ ronda: 0.5, puertas: true, desfile: 3 });
  });
});
