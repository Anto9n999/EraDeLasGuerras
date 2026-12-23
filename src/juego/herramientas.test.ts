import { describe, it, expect } from 'vitest';
import * as H from './herramientas';
describe('herramientas del Rey', () => {
  it('cada hacha mejora a la anterior', () => {
    H.HACHAS.forEach((h, i) => { expect(h.nivel).toBe(i); if (!i) return; const a = H.HACHAS[i - 1]; expect(h.golpes).toBeLessThanOrEqual(a.golpes); expect(h.madera).toBeGreaterThan(a.madera); expect(h.semilla).toBeGreaterThan(a.semilla); });
    expect(H.hachaDe(undefined).nivel).toBe(0); expect(H.hachaDe(99)).toBe(H.HACHAS.at(-1));
  });
  it('se fabrican en orden y pagando', () => {
    expect(H.motivoNoHacha(0, H.HACHAS[1], () => true)).toBeNull();
    expect(H.motivoNoHacha(0, H.HACHAS[1], () => false)).toMatch(/recursos/);
    expect(H.motivoNoHacha(0, H.HACHAS[2], () => true)).toMatch(/hierro/);
    expect(H.motivoNoHacha(2, H.HACHAS[1], () => true)).toMatch(/tienes/);
  });
  it('las semillas salen a veces', () => {
    const n = Array.from({ length: 1000 }, (_, i) => H.semillasDe(H.HACHAS[0], i / 1000)), con = n.filter((x) => x > 0).length;
    expect(con).toBe(500); expect(Math.max(...n)).toBe(2);
  });
  it('elige el árbol de delante y, si no hay, el más cercano; nunca uno lejano', () => {
    const en = (l: string[]) => (x: number, y: number) => l.includes(x + ',' + y);
    expect(H.arbolAMano(10.5, 10.5, 1, 0, en(['11,10', '9,10']))).toEqual([11, 10]);
    expect(H.arbolAMano(10.5, 10.5, 1, 0, en(['9,10']))).toEqual([9, 10]);
    expect(H.arbolAMano(10.5, 10.5, 1, 0, en(['14,10']))).toBeNull();
  });
  it('la mano da la vuelta', () => { expect(H.siguienteMano('arma')).toBe('hacha'); expect(H.siguienteMano('pico')).toBe('arma'); });
});
