import { describe, expect, it } from 'vitest';
// @ts-ignore: solo en las pruebas (Node)
import { existsSync } from 'node:fs';
import INDICE from './arteIndice.json';
import { DAMAS, PRINCESAS_NORTE } from './retratos';
describe('arte dibujado aparte (v0.99.423)', () => {
  const r = new Set(INDICE.retratos);
  it('todas las princesas tienen retrato', () => { for (const k of Object.keys(DAMAS)) expect(r.has('dama:' + k), k).toBe(true); for (const k of Object.keys(PRINCESAS_NORTE)) expect(r.has('norte:' + k), k).toBe(true); expect(r.has('arcana')).toBe(true); });
  it('no hay claves repetidas y los archivos existen', () => { expect(r.size).toBe(INDICE.retratos.length); expect(existsSync('public/arte/retratos.webp')).toBe(true); for (const l of INDICE.laminas) expect(existsSync(`public/arte/${l}.webp`), l).toBe(true); });
});
