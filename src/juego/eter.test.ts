import { describe, it, expect } from 'vitest';
import * as M from '../mundo/mundo';
import * as ET from './eter';

describe('santuarios de éter (v0.25)', () => {
  it('solo volando y de cerca', () => {
    expect(ET.puedeRecoger(5, false, 0)).toBe(false);
    expect(ET.puedeRecoger(5, true, 0)).toBe(true);
    expect(ET.puedeRecoger(5, false, 2)).toBe(true);
    expect(ET.puedeRecoger(ET.RADIO_SANTUARIO + 1, true, 3)).toBe(false);
  });
  it('están metidos en glaciares o arrecifes (inaccesibles) y son deterministas', { timeout: 120000 }, () => {
    const [ix, iy] = M.inicio();
    const R = 1500;
    const l = ET.santuariosEn(ix - R, iy - R, ix + R, iy + R, M.tipoEn);
    for (const z of l) {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const t = M.tipoEn(z.x + dx, z.y + dy);
        expect(t === M.T.GLACIAR || t === M.T.ARRECIFE).toBe(true);
        expect(M.VELOCIDAD[t]).toBe(0);
      }
      expect(z.botin.eter).toBeGreaterThan(0);
    }
    expect(ET.santuariosEn(ix - R, iy - R, ix + R, iy + R, M.tipoEn).map((z) => z.clave)).toEqual(l.map((z) => z.clave));
  });
});
