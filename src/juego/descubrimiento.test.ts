import { describe, it, expect } from 'vitest';
import * as D from './descubrimiento';
describe('descubrimiento', () => {
  it('rareza por peso', () => { expect(D.rarezaDe(10)).toBe('Común'); expect(D.rarezaDe(1.4)).toBe('Muy raro'); expect(D.rarezaDe(0.2)).toBe('Legendario'); });
  it('descubrir solo una vez', () => { const d: D.Descubierto = {}; expect(D.descubrir(d, 'f:x')).toBe(true); expect(D.descubrir(d, 'f:x')).toBe(false); expect(D.sabe(d, 'f:x')).toBe(true); });
  it('cartel desconocido', () => { expect(D.cartel('A', 'Raro', false, 'd').titulo).toContain('Desconocido'); });
});
