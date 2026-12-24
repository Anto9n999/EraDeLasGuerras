import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import * as M from '../mundo/mundo';
import * as MP from '../render/mapa';
import { crearDeco } from '../render/sprites';
import { arbolVisto } from './arbolSuelto';

/** lienzo que no pinta nada: aquí solo importa qué dibujo toca en cada casilla */
const nada: unknown = new Proxy(function () { /* nada */ }, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'data' ? new Uint8ClampedArray(4) : nada), apply: () => nada, set: () => true });
beforeAll(() => { vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => nada }) }); crearDeco(); });
afterAll(() => { vi.unstubAllGlobals(); });

it('todo árbol que se ve se puede talar, también los sueltos de la pradera, la tundra o la sabana (U007)', () => {
  let vistos = 0, sueltos = 0; const tierras = new Set<number>(), fallan: string[] = [];
  for (let k = 0; k < 70 * 32 * 32; k++) { // 70 trozos enteros repartidos por el mapa (casillas al azar por todas partes tardarían veinte veces más)
    const q = k >> 10, x = (Math.floor(M.azar(q, 1, 5) * (M.ANCHO / 32 - 2)) + 1) * 32 + (k & 31), y = (Math.floor(M.azar(q, 2, 5) * (M.ALTO / 32 - 2)) + 1) * 32 + ((k >> 5) & 31);
    if (!MP.esArbol(x, y)) continue; vistos++; const t = M.tipoEn(x, y), a = arbolVisto(x, y);
    if (!a) { fallan.push(t + ' ' + x + ',' + y); continue; }
    if (a.suelto) { sueltos++; tierras.add(t); if (tierras.size < 9 && sueltos < 40) { expect(M.talar(x, y, 0, true)).toBe(true); expect(M.esTocon(x, y)).toBe(true); expect(MP.esArbol(x, y)).toBe(false); expect(arbolVisto(x, y)).toBe(null); } }
  }
  expect(vistos).toBeGreaterThan(100); expect(sueltos).toBeGreaterThan(8); expect(tierras.size).toBeGreaterThan(2); expect(fallan.slice(0, 5)).toEqual([]);
}, 60000);
