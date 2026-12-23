import { describe, expect, it } from 'vitest';
import * as EC from './escenasCastillo';
import * as PE from './pasoEscena';

const LUGARES: EC.Lugar[] = ['castillo', 'taberna', 'tienda', 'almacen', 'templo'];
const solidoDe = (pl: EC.Planta): PE.Solido => (x, y) => { const tx = Math.floor(x), ty = Math.floor(y); return tx < 0 || ty < 0 || tx >= pl.w || ty >= pl.h || EC.SOLIDOS.has(pl.t[ty * pl.w + tx]); };

describe('andar por los interiores', () => {
  it('cabe en la puerta de cada interior y desde allí se mueve', () => {
    for (const l of LUGARES) { const s = solidoDe(EC.planta(l)), p = EC.puntos(l).puerta; expect(PE.cabe(s, p.x, p.y), l).toBe(true); expect(PE.pasoRey(s, p.x, p.y, 0, -1, 0.07).y, l).toBeLessThan(p.y); }
  });
  it('nunca se queda encajado: esté donde esté, puede volver a la puerta siguiendo casillas', () => {
    for (const l of LUGARES) {
      const pl = EC.planta(l), s = solidoDe(pl), p = EC.puntos(l).puerta, ini = Math.floor(p.y) * pl.w + Math.floor(p.x), sig = new Map<number, number>([[ini, ini]]), cola = [ini];
      while (cola.length) { const k = cola.shift()!, x = k % pl.w, y = Math.floor(k / pl.w); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + b) * pl.w + x + a; if (s(x + a + 0.5, y + b + 0.5) || sig.has(j)) continue; sig.set(j, k); cola.push(j); } }
      for (const k0 of sig.keys()) for (const [ox, oy] of [[0.31, 0.02], [0.69, 0.02], [0.31, 0.74], [0.69, 0.74]]) {
        let x = k0 % pl.w + ox, y = Math.floor(k0 / pl.w) + oy; if (!PE.cabe(s, x, y)) continue;
        // solo con las cuatro flechas, como en el teclado: tecla hacia la casilla siguiente
        let n = 0; for (; n < 4000; n++) { const k = Math.floor(y) * pl.w + Math.floor(x); if (k === ini) break; const q = sig.get(k)!, dx = q % pl.w - k % pl.w, dy = Math.floor(q / pl.w) - Math.floor(k / pl.w); const r = PE.pasoRey(s, x, y, dx, dy, 0.07); if (r.x === x && r.y === y) { n = 9999; break; } x = r.x; y = r.y; }
        expect(n, `${l} desde ${k0 % pl.w},${Math.floor(k0 / pl.w)} (${ox},${oy}) parado en ${x.toFixed(2)},${y.toFixed(2)}`).toBeLessThan(4000);
      }
    }
  });
  it('resbala hacia el hueco al empujar contra una esquina, pero no atraviesa paredes', () => {
    const s: PE.Solido = (x, y) => Math.floor(y) === 1 && Math.floor(x) !== 2; // pared con un hueco en x=2
    let x = 1.8, y = 2.4; for (let i = 0; i < 80; i++) ({ x, y } = PE.pasoRey(s, x, y, 0, -1, 0.07)); expect(y).toBeLessThan(1);
    x = 5.5; y = 2.4; for (let i = 0; i < 80; i++) ({ x, y } = PE.pasoRey(s, x, y, 0, -1, 0.07)); expect(y).toBeGreaterThan(1.9); expect(x).toBe(5.5);
  });
});
