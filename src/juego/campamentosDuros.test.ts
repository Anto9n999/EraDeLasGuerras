import { expect, it } from 'vitest';
import { durezaCampamento } from './combate';
it('U040: cuanto mayor es el campamento, más aguanta y más pega', () => {
  const [a, b, c] = [1, 2, 3].map((n) => durezaCampamento(n, false));
  expect(a.vida).toBeGreaterThan(1); expect(b.vida).toBeGreaterThan(a.vida); expect(c.vida).toBeGreaterThan(b.vida);
  expect(b.ataque).toBeGreaterThan(a.ataque); expect(c.ataque).toBeGreaterThan(b.ataque);
});
