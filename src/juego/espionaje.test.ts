import { describe, it, expect } from 'vitest';
import * as S from './espionaje';
import type { CiudadPublica } from './vecinos';

const c: CiudadPublica = { uid: 'u1', jugador: 'Ana', nombre: 'Roca', x: 0, y: 0, nivel: 3, radio: 10, defensa: 240, era: 2,
  riqueza: { oro: 500 }, edificios: [{ t: 'casa', x: 0, y: 0, n: 1 }, { t: 'casa', x: 1, y: 0, n: 2 }, { t: 'granja', x: 2, y: 0, n: 1 }] };

describe('espionaje', () => {
  it('con buena suerte devuelve el informe exacto', () => {
    const i = S.espiar(c, false, 1000, 0.1)!;
    expect(i.defensa).toBe(240);
    expect(i.edificios).toEqual({ casa: 2, granja: 1 });
    expect(i.riqueza.oro).toBe(500);
    expect(i.hasta).toBe(1000 + S.VIGENCIA_INFORME_MS);
  });
  it('con mala suerte el espía es descubierto', () => {
    expect(S.espiar(c, false, 0, 0.8)).toBeNull();
  });
  it('la embajada mejora la probabilidad', () => {
    expect(S.espiar(c, true, 0, 0.8)).not.toBeNull();
    expect(S.espiar(c, true, 0, 0.95)).toBeNull();
  });
  it('espera y vigencia', () => {
    expect(S.esperaRestante(undefined, 0)).toBe(0);
    expect(S.esperaRestante(0, 60_000)).toBe(240);
    expect(S.esperaRestante(0, S.ESPERA_ESPIA_MS)).toBe(0);
    const i = S.espiar(c, true, 0, 0)!;
    expect(S.informeVigente(i, 1)).toBe(true);
    expect(S.informeVigente(i, S.VIGENCIA_INFORME_MS)).toBe(false);
    expect(S.informeVigente(undefined, 0)).toBe(false);
  });
});
