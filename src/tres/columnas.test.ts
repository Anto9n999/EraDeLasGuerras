import { describe, expect, it } from 'vitest';
import { enFilas } from './columnas';

const aColumnas = (d: Uint8Array, paso: number) => { const s = new Uint8Array(d.length), m = d.length / paso; for (let i = 0; i < m; i++) for (let k = 0; k < paso; k++) s[k * m + i] = d[i * paso + k]; return s; };
describe('archivo 3D por columnas', () => {
  it('cada byte vuelve a su sitio, también con varios trozos y el último a medias', () => {
    for (const paso of [2, 16, 36]) { const n = 20 * paso, d = Uint8Array.from({ length: n * 2 + paso * 5 }, (_, i) => (i * 37 + (i >> 8)) & 255), c = new Uint8Array(d.length); for (let o = 0; o < d.length; o += n) c.set(aColumnas(d.subarray(o, o + n), paso), o); enFilas(c, paso, 20); expect(c).toEqual(d); }
  });
});
