import { describe, it, expect } from 'vitest';
import * as M from './mundo';

describe('rampas hechas por el jugador (v0.99.53)', () => {
  it('un acantilado recto se vuelve rampa transitable y se guarda', () => {
    const [x0, y0] = M.inicio();
    let sitio: [number, number] | null = null;
    for (let r = 0; r < 400 && !sitio; r += 2)
      for (let i = -r; i <= r && !sitio; i += 2) {
        const x = x0 + i, y = y0 + r;
        if (M.tipoEn(x, y) === M.T.ACANTILADO && typeof M.rampaPosible(x, y) !== 'string') sitio = [x, y];
      }
    expect(sitio).not.toBeNull();
    const [x, y] = sitio!;
    expect(M.VELOCIDAD[M.tipoEn(x, y)]).toBe(0);
    expect(M.hacerRampa(x, y)).toBe(true);
    expect(M.tipoEn(x, y)).toBe(M.T.ESCALERA);
    expect(M.VELOCIDAD[M.tipoEn(x, y)]).toBeGreaterThan(0);
    expect(M.escaleraEn(x, y)).toBeGreaterThan(0);
    const lista = M.rampasLista();
    M.cargarRampas([]);
    expect(M.tipoEn(x, y)).toBe(M.T.ACANTILADO);
    M.cargarRampas(lista);
    expect(M.tipoEn(x, y)).toBe(M.T.ESCALERA);
    expect(typeof M.rampaPosible(x0, y0)).toBe('string'); // en llano no
    M.cargarRampas([]);
  });
});
