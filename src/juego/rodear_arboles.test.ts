import { test, expect } from 'vitest';
import * as AN from './andar';
test('rodea los árboles', () => {
  const arbol = (x: number, y: number) => (x * 7 + y * 13) % 11 === 0; let con = 0, sin = 0;
  const anda = (coste: (x: number, y: number) => number) => { let n = 0; for (let i = 0; i < 40; i++) { const a: AN.Andante = { x: 100.5 + i, y: 100.5 }; AN.reponer(9); AN.rumbo(a, 120.5 + i, 111.5, () => true, coste); while (!AN.avanzar(a, 0.1)) if (arbol(Math.floor(a.x), Math.floor(a.y))) n++; } return n; };
  sin = anda(() => 1); con = anda((x, y) => (arbol(x, y) ? 5 : 1)); console.log('pasos dentro de un arbol: antes', sin, 'ahora', con); expect(con).toBeLessThan(sin * 0.2);
});
