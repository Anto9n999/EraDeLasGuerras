import { describe, expect, it } from 'vitest';
import { repartir, type Obra } from './alrededores';
const casa = (id: number, x: number, y: number): Obra => ({ id, casa: true, r: { x, y, w: 2, h: 2 }, puerta: { x, y: y + 2, w: 2, h: 1 } });
describe('alrededores (v0.99.383)', () => {
  const obras = Array.from({ length: 12 }, (_, i) => casa(i, i * 4, 10)), calle = (_x: number, y: number) => y === 14;
  const libre = (x: number, y: number) => !obras.some((o) => x >= o.r.x && x < o.r.x + 2 && y >= o.r.y && y < o.r.y + 2) && !calle(x, y);
  const l = repartir(obras, calle, libre);
  it('cada puerta llega a la calle', () => { for (const o of obras) for (const y of [12, 13]) expect(l.some((c) => c.tramos && c.y === y && (c.x === o.r.x || c.x === o.r.x + 1))).toBe(true); });
  it('nada encima de casas ni de calles, una cosa por casilla, y siempre igual', () => {
    for (const c of l) if (c.clase) expect(libre(c.x, c.y)).toBe(true); else expect(calle(c.x, c.y)).toBe(false);
    expect(new Set(l.map((c) => c.x + ',' + c.y)).size).toBe(l.length);
    expect(repartir(obras, calle, libre)).toEqual(l); expect(l.some((c) => c.clase)).toBe(true);
  });
  it('sin calle cerca no hay sendero', () => expect(repartir([casa(1, 0, 0)], () => false, () => true).some((c) => !!c.tramos)).toBe(false));
});
