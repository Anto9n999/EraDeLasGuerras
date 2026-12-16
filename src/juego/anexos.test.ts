import { describe, it, expect } from 'vitest';
import { multProd, nivelArmas, tieneAnexo } from './anexos';
describe('anexos', () => {
  it('el establo sube la comida de la granja', () => { expect(multProd('granja', true)).toBe(1.25); expect(multProd('granja')).toBe(1); expect(multProd('mina', true)).toBe(1); });
  it('la fragua mejora la herrería', () => { expect(nivelArmas(2, true)).toBe(3); expect(nivelArmas(2)).toBe(2); });
  it('solo granja y herrería', () => { expect(tieneAnexo('granja', true)).toBe(true); expect(tieneAnexo('casa', true)).toBe(false); });
});
