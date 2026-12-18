import { describe, it, expect } from 'vitest';
import * as F from './frascos';
describe('frascos del Rey', () => {
  it('más cargas con la era; se gastan y se rellenan', () => {
    expect(F.maxCargas('cura', 1)).toBe(3);
    expect(F.maxCargas('cura', 6)).toBe(6);
    expect(F.maxCargas('vigor', 6)).toBe(4);
    const f = F.nuevos(1);
    expect(F.beber(f, 'vigor')).toBe(true); expect(F.beber(f, 'vigor')).toBe(true); expect(F.beber(f, 'vigor')).toBe(false);
    expect(F.rellenar(f, 1)).toBe(true); expect(f.vigor).toBe(2); expect(F.rellenar(f, 1)).toBe(false);
  });
  it('sin cargas, la mejor poción de la mochila', () => {
    expect(F.mejorCura({ pocion_vida: 0.6, pocion_vida_mayor: 1, pan: 0.1 }, (id) => (id === 'pocion_vida_mayor' ? 0 : 1))).toBe('pocion_vida');
    expect(F.mejorCura({ a: 0.5 }, () => 0)).toBe(null);
  });
});
