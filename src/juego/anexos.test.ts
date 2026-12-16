import { describe, it, expect } from 'vitest';
import { multProd, nivelArmas, tieneAnexo } from './anexos';
describe('anexos', () => {
  it('el establo sube la comida de la granja', () => { expect(multProd('granja', true)).toBe(1.25); expect(multProd('granja')).toBe(1); expect(multProd('mina', true)).toBe(1); });
  it('la fragua mejora la herrería', () => { expect(nivelArmas(2, true)).toBe(3); expect(nivelArmas(2)).toBe(2); });
  it('solo granja y herrería', () => { expect(tieneAnexo('granja', true)).toBe(true); expect(tieneAnexo('casa', true)).toBe(false); });
});
import { planAsedio, GOLPE_ARIETE } from './asedio';
describe('asedio de verdad', () => {
  it('arietes desde la oleada 5 y torres desde la 7', () => {
    expect(planAsedio(4, 2, 24).arietes).toBe(0);
    expect(planAsedio(5, 2, 24).arietes).toBe(2);
    expect(planAsedio(6, 2, 40).torres).toBe(0);
    expect(planAsedio(7, 2, 40).torres).toBe(2);
    expect(GOLPE_ARIETE).toBeGreaterThan(1);
  });
});
