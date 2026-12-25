import { expect, it } from 'vitest';
import { DEF } from '../juego/economia';
import { CORTAS, fraseCorta } from './frasesCortas';
it('las frases cortas caben y ninguna descripción de edificio se queda cortada con puntos suspensivos (I039)', () => {
  for (const c of Object.values(CORTAS)) { expect(c.length, c).toBeLessThan(90); expect(c).toMatch(/\.$/); }
  const cortadas = Object.entries(DEF).filter(([, d]) => d.desc.length >= 135 && fraseCorta(d.desc).endsWith('…')).map(([k]) => k);
  expect(cortadas).toEqual([]);
});
