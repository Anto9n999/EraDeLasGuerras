import { describe, it, expect } from 'vitest';
import * as BD from './bardas';

describe('bardas para monturas', () => {
  it('cada era abre una barda nueva y todas tienen coste y efecto', () => {
    expect(BD.ORDEN_BARDAS.map((b) => BD.BARDAS[b].era)).toEqual([1, 2, 3, 4, 5]);
    for (const b of BD.ORDEN_BARDAS) { const d = BD.BARDAS[b]; expect(Object.keys(d.coste).length).toBeGreaterThan(0); expect(d.vida).toBeGreaterThan(0); expect(d.col).toHaveLength(4); }
  });
  it('las placas aguantan más pero frenan; el éter acelera', () => {
    expect(BD.efectos('placas').vida).toBeGreaterThan(BD.efectos('malla').vida);
    expect(BD.efectos('placas').vel).toBeLessThan(1);
    expect(BD.efectos('eter').vel).toBeGreaterThan(1);
    expect(BD.efectos(null)).toEqual({ vida: 0, ataque: 0, vel: 1 });
    expect(BD.multUnidad('vapor')).toBeCloseTo(1.3);
  });
  it('no se puede poner a una cría, antes de su era ni sin recursos', () => {
    expect(BD.motivoNo('cuero', 1, false, true)).toMatch(/cría/);
    expect(BD.motivoNo('placas', 2, true, true)).toMatch(/era 3/);
    expect(BD.motivoNo('cuero', 1, true, false)).toMatch(/recursos/);
    expect(BD.motivoNo('cuero', 1, true, true)).toBeNull();
  });
});
