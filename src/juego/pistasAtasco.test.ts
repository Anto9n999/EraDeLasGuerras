import { describe, expect, it } from 'vitest';
import { IDS, HISTORIAS } from './historias';
import * as P from './pistasAtasco';
describe('ayuda si te atascas (v0.99.148)', () => {
  it('hay pista para todos los capítulos de las 14 historias', () => {
    for (const id of IDS) HISTORIAS[id].caps.forEach((_, i) => expect(P.pistaAtasco(id, i), `${id}:${i}`).toBeTruthy());
  });
  it('salta a los 7 min, repite a los 10 y se reinicia al cambiar de capítulo', () => {
    const a = P.nuevoAtasco(); expect(P.tickAtasco(a, 'x:0', 1)).toBe(false);
    expect(P.tickAtasco(a, 'x:0', P.ESPERA_ATASCO - 1)).toBe(false); expect(P.tickAtasco(a, 'x:0', 2)).toBe(true);
    expect(P.tickAtasco(a, 'x:0', 100)).toBe(false); expect(P.tickAtasco(a, 'x:0', P.REPETIR_ATASCO)).toBe(true);
    expect(P.tickAtasco(a, 'x:1', 1)).toBe(false); expect(a.t).toBe(0);
  });
});
