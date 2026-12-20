import { describe, it, expect } from 'vitest';
import { gesto } from './animar';
import { FICHAS_ZONA } from '../juego/bestiasZona';

describe('animaciones de las criaturas de zona', () => {
  it('todas las aves y dragones nuevos atacan con embestida (son bestias, no llevan arma)', () => {
    for (const f of FICHAS_ZONA) expect(gesto(f.id), f.id).toBe('embestida');
  });
});
