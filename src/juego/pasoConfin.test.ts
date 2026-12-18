import { describe, it, expect } from 'vitest';
import * as P from './pasoConfin';

describe('v0.99.252: Estrecho de las Olas', () => {
  it('sin escuela ni carta, el oleaje echa atrás', () => {
    const e = P.nuevo();
    expect(P.motivoNo(e, false)).toContain('Escuela');
    expect(P.empuje(e, false, P.TOPE_X + 50)).toBe(P.TOPE_X);
    expect(P.empuje(e, false, P.TOPE_X - 50)).toBeNull();
  });
  it('hacen falta las dos cosas: escuela y la carta entera', () => {
    const e = P.nuevo();
    for (let i = 0; i < P.FRAGMENTOS; i++) expect(P.darFragmento(e)).toBe(true);
    expect(P.darFragmento(e)).toBe(false);
    expect(P.motivoNo(e, false)).not.toBeNull();
    expect(P.motivoNo(e, true)).toBeNull();
    expect(P.empuje(e, true, P.TOPE_X + 50)).toBeNull();
  });
  it('quien ya cruzó no vuelve a quedar bloqueado', () => {
    expect(P.motivoNo(P.normalizar({ cruzado: true }), false)).toBeNull();
  });
});
