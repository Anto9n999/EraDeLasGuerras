import { describe, expect, it, afterEach } from 'vitest';
import * as AN from './andar';
// E039: el puesto avanzado va por obligación lejos del territorio; la búsqueda se rendía antes de llegar y nadie iba a la obra.
describe('rumbo a una obra lejana', () => {
  afterEach(() => { AN.preferencia.coste = undefined; AN.olvidarRutas(); AN.presupuesto.ms = Infinity; });
  // como en el juego: calles de ciudad a 0,35, árboles a 5 y campo a 1; la obra queda fuera, tras un bosque
  const azar = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const calle = (x: number, y: number) => (Math.hypot(x - 15, y - 125) < 18 && (x % 4 === 0 || y % 4 === 0) ? 0.35 : azar(x, y) < 0.45 ? 5 : 1);
  const paso = (x: number, y: number) => { const s = Math.floor(x + y) - 140; return !(s >= 31 && s <= 33 && Math.abs(x - y + 110) < 40); }; // un barranco largo que hay que rodear
  for (const ms of [Infinity, 2]) it(`llega a la puerta a más de 30 casillas rodeando un barranco (${ms === Infinity ? 'de una vez' : 'a ratos'})`, () => {
    AN.preferencia.coste = calle; AN.presupuesto.ms = ms;
    const o: AN.Andante = { x: 15.5, y: 125.5 }; let r = 'espera';
    for (let f = 0; f < 5000 && r === 'espera'; f++) { AN.reponer(8); r = AN.rumbo(o, 36.5, 146.5, paso); }
    expect(r).toBe('ok'); expect(o.ruta!.at(-1)).toEqual([36.5, 146.5]);
  });
  it('cerca no se busca más que antes', () => { expect(AN.topeDe(0, 0, 10, 10)).toBe(5000); expect(AN.topeDe(0, 0, 90, 90)).toBe(24000); });
});
