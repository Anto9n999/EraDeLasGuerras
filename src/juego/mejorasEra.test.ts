import { describe, it, expect } from 'vitest';
import * as M from './mejorasEra';

describe('mejoras por era', () => {
  it('cada era mejora a la anterior', () => {
    for (const a of [M.GRANJA_ERA, M.TORRE_DANO, M.TORRE_ALCANCE]) for (let i = 1; i < 5; i++) expect(a[i]).toBeGreaterThan(a[i - 1]);
    for (let i = 1; i < 5; i++) expect(M.CUARTEL_TIEMPO[i]).toBeLessThan(M.CUARTEL_TIEMPO[i - 1]);
  });
  it('la era 1 no cambia nada y se acota fuera de rango', () => {
    expect(M.multGranja(1)).toBe(1); expect(M.danoTorre(1)).toBe(1); expect(M.alcanceTorre(1)).toBe(0);
    expect(M.velEntreno(1)).toBe(1); expect(M.defensaTorreEra(1)).toBe(0);
    expect(M.multGranja(9)).toBe(1.6); expect(M.multGranja(0)).toBe(1);
  });
  it('los textos salen para los tres edificios', () => {
    expect(M.textoMejoraEra('granja', 3)).toMatch(/×1.25/);
    expect(M.textoMejoraEra('torre', 5)).toMatch(/×4/);
    expect(M.textoMejoraEra('cuartel', 2)).toMatch(/11 %/);
    expect(M.textoMejoraEra('casa', 2)).toBeNull();
  });
});
