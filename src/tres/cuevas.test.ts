import { describe, expect, it } from 'vitest';
import * as M0 from '../mundo/mundo';
import { subterraneo } from '../mundo/subterraneo';
import { BIOMAS_Z5 } from '../juego/z5';
import { FORMACIONES, FORMAS3D, MENUDO } from './campo';
import { ARTE, adorno } from './cuevas';
import { CUEVAS } from './cuevasModelos';
import * as M from './terreno';

const s = subterraneo(M0.SEMILLA), sitios = BIOMAS_Z5.map((_, b) => s.camaras.find((c) => c.bioma === b)!);
describe('cuevas en 3D', () => {
  it('cada bioma tiene su arte y todos sus modelos existen', () => {
    expect(ARTE.length).toBe(BIOMAS_Z5.length);
    for (const A of ARTE) for (const [m, p, t] of [...A.corro, ...A.pie, ...A.claro, ...(A.cuelga ? [A.cuelga] : []), ...(A.agua ? [A.agua] : [])]) {
      expect(p).toBeGreaterThan(0); for (const c of t) expect(c).toMatch(/^#[0-9a-f]{6}$/);
      const [pre, n] = m[0] === '!' ? [m[1], m.slice(3)] : ['z', m]; expect(({ z: CUEVAS, a: FORMAS3D, p: MENUDO, f: FORMACIONES } as Record<string, object>)[pre], m).toHaveProperty(n);
    }
  });
  it('la roca se levanta siempre sobre el suelo que toca y la superficie no cambia', () => {
    for (const c of sitios) for (let j = -30; j <= 30; j++) for (let i = -30; i <= 30; i++) { const x = Math.floor(c.x) + i, y = Math.floor(c.y) + j + M0.Y_SUP; if (y < M0.Y_SUP + 2 || !M.esPared(x, y)) continue; expect(M.hondoEn(x, y)).toBeGreaterThan(0); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!M.esPared(x + a, y + b)) expect(M.nivelEn(x, y)).toBeGreaterThan(M.nivelEn(x + a, y + b)); }
    for (let k = 0; k < 400; k++) { const x = (k * 7919) % 32000, y = (k * 104729) % 32000; expect(M.nivelEn(x, y)).toBe(M0.nivelEn(x, y)); }
  });
  it('los adornos son siempre los mismos, dejan claros y no caen en la lava', () => {
    for (const c of sitios) { let n = 0, t = 0; for (let j = -20; j <= 20; j++) for (let i = -20; i <= 20; i++) { const x = Math.floor(c.x) + i, y = Math.floor(c.y) + j + M0.Y_SUP; if (y < M0.Y_SUP) continue; t++; const q = adorno(x, y); if (!q) continue; n++; expect(M0.tipoEn(x, y)).not.toBe(M0.T.LAVA_SUBT); } expect(n / t).toBeLessThan(0.6); }
  });
});
