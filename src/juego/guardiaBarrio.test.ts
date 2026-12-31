import { describe, it, expect } from 'vitest';
import * as GB from './guardiaBarrio';
import * as MSI from './mejorSitio';
import type { Edificio, TipoEd } from './economia';

const ed = (tipo: TipoEd, x: number, y: number): Edificio => ({ id: x * 1000 + y, tipo, x, y, nivel: 1, obra: 0, obraTotal: 1, factor: 1 } as Edificio);
const barrio = (x: number, y: number, n: number) => Array.from({ length: n }, (_, i) => ed('casa', x + (i % 4) * 3, y + Math.floor(i / 4) * 3));
describe('v0.99.532: barrios sin guardia cerca', () => {
  const norte = barrio(0, -30, 12), sur = barrio(0, 30, 12), cg = ed('cuerpo_guardia', 4, -20);
  it('encuentra el barrio al que no llega ningún puesto, y poner la guardia donde se dice lo cubre', () => {
    const l = GB.sinCubrir([...norte, ...sur, cg], []), g = GB.grupo(l)!; expect(g.n).toBe(12); expect(g.y).toBeGreaterThan(20);
    const s = MSI.mejorSitio(0, 0, 45, GB.factor(l, g), () => 0, (x, y) => Math.hypot(x - 4, y - 34) > 6)!; expect(s.f).toBe(1); // dentro del barrio no cabe
    expect(GB.sinCubrir([...norte, ...sur, cg, ed('cuerpo_guardia', s.x, s.y)], [])).toEqual([]);
  });
  it('unas pocas casas sueltas no lo piden; los soldados apostados cuentan; ni fosos ni colonias', () => {
    expect(GB.grupo(GB.sinCubrir([...norte, ...barrio(0, 30, 5), cg], []))).toBeNull(); expect(GB.sinCubrir([...norte, ...sur, cg], [{ x: 4, y: 40 }])).toEqual([]);
    expect(GB.sinCubrir([ed('foso', 50, 50), { ...ed('casa', 90, 90), colonia: 1 } as Edificio], [])).toEqual([]);
  });
  it('no se repite: al dejarlo calla hasta que el barrio crece la mitad; y no sale en las primeras hordas', () => {
    expect(GB.toca(2, 5, { n: 12 }, undefined)).toBe(true); expect(GB.toca(1, 9, { n: 12 }, undefined)).toBe(false); expect(GB.toca(3, 4, { n: 12 }, undefined)).toBe(false); expect(GB.toca(3, 9, null, undefined)).toBe(false);
    expect(GB.toca(3, 9, { n: 14 }, 12)).toBe(false); expect(GB.toca(3, 9, { n: 18 }, 12)).toBe(true);
    expect(GB.vuelve(2, 1)).toBe(true); expect(GB.vuelve(2, 2)).toBe(false); expect(GB.vuelve(0, undefined)).toBe(false); // tras dos negativas, ni con derribos
  });
});
