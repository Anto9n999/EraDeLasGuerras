import { it, expect } from 'vitest';
import { formaCasa, FORMAS_CASA, matCasa } from './fachadasCasas';
import { mat } from './kit';
it('v0.99.381: las casas se reparten las 6 formas, siempre la misma para cada una y rara vez igual que la de al lado', () => {
  const n = Array(FORMAS_CASA).fill(0); let iguales = 0;
  for (let i = 0; i < 600; i++) { const f = formaCasa(i); n[f]++; if (i && formaCasa(i - 1) === f) iguales++; expect(formaCasa(i)).toBe(f); }
  for (const x of n) expect(x).toBeGreaterThan(50);
  expect(iguales).toBeLessThan(120);
  for (let e = 1; e <= 5; e++) { expect(matCasa(mat(e), 0).tejado).toEqual(mat(e).tejado); expect(new Set([0, 1, 2, 3, 4, 5].map((f) => matCasa(mat(e), f).tejado[0])).size).toBeGreaterThanOrEqual(5); }
});
