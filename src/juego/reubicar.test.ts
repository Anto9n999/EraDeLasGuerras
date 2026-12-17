import { describe, it, expect } from 'vitest';
import * as RU from './reubicar';
import { DEF, ORDEN_ED } from './economia';

describe('reubicar edificios', () => {
  it('cuesta poco oro: nunca más de una pequeña parte de lo que costó', () => {
    for (const t of ORDEN_ED) {
      const c = RU.costeMover(DEF[t].coste), total = Object.values(DEF[t].coste).reduce<number>((a, v) => a + (v ?? 0), 0);
      expect(c).toBeGreaterThanOrEqual(5);
      expect(c).toBeLessThanOrEqual(Math.max(5, total * 0.1));
    }
  });
  it('lo atado a su sitio no se mueve', () => {
    expect(RU.puedeMoverse('mina_yac')).toBe(false);
    expect(RU.puedeMoverse('casa')).toBe(true);
  });
  it('más nivel, algo más caro', () => {
    expect(RU.costeMover({ oro: 1000 }, 3)).toBeGreaterThan(RU.costeMover({ oro: 1000 }, 1));
  });
});
