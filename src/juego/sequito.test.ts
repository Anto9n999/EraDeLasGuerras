import { describe, it, expect } from 'vitest';
import * as SEQ from './sequito';
import * as HRR from './herramientas';
import type { Bestia } from './bestias';
const b = (id: number, o: Partial<Bestia> = {}): Bestia => ({ id, especie: 'raptor', rareza: 0, nombre: 'B' + id, crece: 0, lugar: 'criadero', ...o });
describe('v0.99.509: el séquito del Rey', () => {
  it('van los adultos del criadero, la última montura delante; ni crías, ni ejército, ni los que se quedan en casa', () => {
    const l = [b(1), b(2, { crece: 9 }), b(3, { lugar: 'ejercito' }), b(4, { casa: 1 }), b(5), b(6, { salud: 0.1 })];
    expect(SEQ.miembros({ lista: l, ultima: 5 }, (x) => (x.salud ?? 1) > 0.3).map((x) => x.id)).toEqual([5, 1]);
  });
  it('siguen al Rey sin amontonarse, se paran cuando él se para y aparecen a su lado tras un viaje', () => {
    const q = Array.from({ length: 20 }, (_, i) => ({ id: i + 1 })), rey = { x: 50, y: 50 }; let l = SEQ.mover([], q, rey, [1, 0], 3, 0.05, () => true);
    for (let i = 0; i < 100; i++) { rey.x += 0.12; l = SEQ.mover(l, q, rey, [1, 0], 3, 0.05, () => true); }
    for (let i = 0; i < 200; i++) l = SEQ.mover(l, q, rey, [1, 0], 3, 0.05, () => true);
    expect(l).toHaveLength(20); expect(l.every((s) => !s.moviendo && s.x < rey.x && Math.hypot(s.x - rey.x, s.y - rey.y) < 14)).toBe(true);
    for (const s of l) for (const t of l) if (s !== t) expect(Math.hypot(s.x - t.x, s.y - t.y)).toBeGreaterThan(0.3);
    l = SEQ.mover(l, q, { x: 900, y: 50 }, [1, 0], 3, 0.05, () => true); expect(l.every((s) => Math.abs(s.x - 900) < 14)).toBe(true);
  });
  it('no se meten donde no se puede pisar', () => { let l: SEQ.Seguidor[] = []; for (let i = 0; i < 100; i++) l = SEQ.mover(l, [{ id: 1 }, { id: 2 }, { id: 3 }], { x: 10, y: 10 }, [1, 0], 3, 0.05, (x) => x >= 9.5); expect(l.every((s) => s.x >= 9.3)).toBe(true); });
  it('sin picos no hay nada en la mano; el hacha no se gasta', () => {
    expect(HRR.tieneEnMano({ picos: { 0: 0 } }, 'pico')).toBe(false); expect(HRR.tieneEnMano({ picos: {} }, 'pico')).toBe(false); expect(HRR.tieneEnMano({ picos: { 0: 0, 2: 5 } }, 'pico')).toBe(true); expect(HRR.tieneEnMano({ picos: {} }, 'hacha')).toBe(true); expect(HRR.tieneEnMano({ picos: {} }, 'arma')).toBe(true);
  });
});
