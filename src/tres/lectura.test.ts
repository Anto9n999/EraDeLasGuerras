import { describe, expect, it } from 'vitest';
import * as M from './terreno';
import { BLOQUE, alisa, bloqueLejos, borde, lee } from './lectura';
describe('lectura del mundo para la vista de lejos', () => {
  it('un bloque leído en otro hilo es igual que leer el mundo casilla a casilla y suavizarlo', () => {
    const p = 32, x = Math.floor(M.ANCHO / 2), y = Math.floor(M.Y_SUP / 2), b = bloqueLejos(p, x, y), una = new Uint8Array(4);
    for (const [i, j] of [[0, 0], [31, 31], [7, 20], [16, 3]]) { lee(una, 0, x + i * p + p / 2, y + j * p + p / 2, p); const o = (j * BLOQUE + i) * 4; expect(b.d[o + 1]).toBe(una[1]); expect(b.d[o + 3]).toBe(1); expect(b.s[o + 3]).toBe(255); }
  });
  it('no deja costuras: el suavizado del borde ya cuenta con el bloque de al lado', () => {
    const p = 16, x = Math.floor(M.ANCHO / 2), y = Math.floor(M.Y_SUP / 2), a = borde(p), w = BLOQUE * 2, D = new Uint8Array(w * w * 4), S = new Uint8Array(w * w * 4); for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) lee(D, (j * w + i) * 4, x + i * p + p / 2, y + j * p + p / 2, p); alisa(D, S, w, w, 0, 0, w, w, a, p < 8);
    const b = bloqueLejos(p, x, y), i = BLOQUE - 1; for (const j of [5, 12, 25]) expect(b.s[(j * BLOQUE + i) * 4]).toBe(S[(j * w + i) * 4]);
  });
  it('fuera del mundo hay mar', () => { const u = new Uint8Array(4); lee(u, 0, M.X_MIN - 50, 0, 8); expect(u[1]).toBe(128); });
});
