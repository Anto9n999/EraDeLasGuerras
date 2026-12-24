import { expect, it } from 'vitest';
import * as F from './fuerzaCiudad';
import * as RN from './reinos';
it('la recomendada crece con la dureza y la capital, y baja al avanzar de era', () => {
  for (const r of RN.REINOS) { const g = r.guardia; const f = (k: 'puesto' | 'ciudad' | 'capital', m: number, e: number) => F.recomendada(g[k], m, e);
    expect(f('capital', 2, 5)).toBeGreaterThan(f('ciudad', 2, 5)); expect(f('ciudad', 2, 4)).toBeGreaterThanOrEqual(f('ciudad', 1, 4)); expect(f('ciudad', 2, 5)).toBeLessThanOrEqual(f('ciudad', 2, 3)); }
});
it('cuadra con los duelos medidos (D016): 34 tropas de la Era 5 ganan una capital suelta, pero no la Corona ni las selladas', () => {
  const g = Object.fromEntries(RN.REINOS.map((r) => [r.id, r.guardia]));
  expect(F.recomendada(g.laton.capital, 1, 5)).toBeLessThanOrEqual(35); expect(F.recomendada(g.corona.capital, 1, 5)).toBeGreaterThan(34);
  for (const r of RN.REINOS) { expect(F.recomendada(r.guardia.capital, 3.7, 5)).toBeGreaterThan(34); expect(F.recomendada(r.guardia.capital, 1, 3)).toBeGreaterThan(30); }
});
