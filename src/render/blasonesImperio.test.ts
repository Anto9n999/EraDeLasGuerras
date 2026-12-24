import { expect, it } from 'vitest';
import { FIGURAS, enBlason } from './blasonesImperio';
import { IMPERIOS } from '../juego/imperios';
it('cada imperio tiene su figura de 16×16, distinta y dentro del blasón', () => {
  for (const d of IMPERIOS) {
    const f = FIGURAS[d.id]; expect(f, d.id).toBeTruthy(); expect(f.length).toBe(16); for (const l of f) expect(l.length, d.id + ' ' + l).toBe(16);
    let fuera = 0; f.forEach((l, y) => [...l].forEach((c, x) => { if (c !== '.' && !enBlason(x + 8, y + 7, 4)) fuera++; })); expect(fuera, d.id).toBeLessThan(4); // que no salga cortada
  }
  expect(new Set(Object.values(FIGURAS).map((f) => f.join(''))).size).toBe(IMPERIOS.length + 1);
});
