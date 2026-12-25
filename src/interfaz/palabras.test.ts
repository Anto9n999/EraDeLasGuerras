import { describe, expect, it } from 'vitest';
import { palabrasClaras as p } from './palabras';
describe('palabras de taller', () => {
  it('las zonas salen por su nombre', () => {
    expect(p('En la Z4, bajo cero los colonos se mueren de frío.')).toBe('En el Norte helado, bajo cero los colonos se mueren de frío.');
    expect(p('El frío de la Z4 ya no os hace daño')).toBe('El frío del Norte helado ya no os hace daño');
    expect(p('esenciales para la Z5')).toBe('esenciales para las Cuevas del sur');
    expect(p('el Norte helado (Z4), pero')).toBe('el Norte helado, pero');
    expect(p('Z1, tu continente: piratas. Z2, el Mar del Poniente')).toBe('Tu continente: piratas. El Mar del Poniente');
    expect(p('Z2 · Piratas del Poniente')).toBe('Piratas del Poniente');
  });
  it('«tier» es categoría y «XP», experiencia', () => {
    expect(p('el tier 3 pega casi 5 veces más que el tier 1')).toBe('la categoría 3 pega casi 5 veces más que la categoría 1');
    expect(p('Tier 1 → toma islas')).toBe('Categoría 1 → toma islas'); expect(p('XP ×1,25')).toBe('experiencia ×1,25');
  });
  it('lo demás no se toca', () => { for (const t of ['Zorro y tierra', 'Expediciones', 'tecla Z', '']) expect(p(t)).toBe(t); });
});
