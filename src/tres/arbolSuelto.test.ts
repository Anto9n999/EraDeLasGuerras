import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import * as M from '../mundo/mundo';
import * as MP from '../render/mapa';
import { crearDeco } from '../render/sprites';
import { golpesDe, PIEDRAS } from '../juego/piedras';
import { arbolVisto, mataVista, piedraVista } from './arbolSuelto';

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
}, 900000);

it('hay piedras repartidas por casi todas las tierras, se pican, dejan el sitio limpio y vuelven a los dos días (U006)', () => {
  let n = 0; const tierras = new Set<number>(), quitadas: [number, number][] = []; let casillas = 0;
  for (let k = 0; k < 50 * 32 * 32; k++) {
    const q = k >> 10, x = (Math.floor(M.azar(q, 1, 6) * (M.ANCHO / 32 - 2)) + 1) * 32 + (k & 31), y = (Math.floor(M.azar(q, 2, 6) * (M.ALTO / 32 - 2)) + 1) * 32 + ((k >> 5) & 31);
    if (M.esAgua(M.tipoEn(x, y)) || y >= M.Y_SUP) continue; casillas++; if (!piedraVista(x, y)) continue; n++; tierras.add(M.tipoEn(x, y)); expect(MP.esArbol(x, y)).toBe(false);
    if (quitadas.length < 20) { expect(M.picar(x, y, 1000)).toBe(true); expect(M.picar(x, y, 1000)).toBe(false); expect(piedraVista(x, y)).toBeNull(); expect(arbolVisto(x, y)).toBeNull(); quitadas.push([x, y]); }
  }
  expect(n / casillas).toBeGreaterThan(0.003); expect(tierras.size).toBeGreaterThan(4);
  const l = M.picadasLista(); M.cargarPicadas(undefined); expect(piedraVista(...quitadas[0])).not.toBeNull(); M.cargarPicadas(l); expect(M.repiedra(1000 + M.REPIEDRA)).toEqual([]);
  expect(M.repiedra(1001 + M.REPIEDRA).length).toBe(quitadas.length); for (const [x, y] of quitadas) expect(piedraVista(x, y)).not.toBeNull();
}, 900000);
it('un pico mejor rompe la piedra en menos golpes', () => { for (const p of Object.values(PIEDRAS)) { expect(golpesDe(p, 0)).toBe(p.golpes); expect(golpesDe(p, 9)).toBe(1); expect(golpesDe(p, 5)).toBeLessThan(p.golpes); } });
it('P003: matas, cactus y troncos quemados se cortan de un golpe y desaparecen; nunca son árbol ni piedra a la vez', () => {
  M.cargarPicadas(undefined); const vistas = new Set<string>(); let n = 0;
  for (const [cx, cy] of [[8000, 8080], [28176, 11875], [11016, 8470]]) for (let x = cx - 40; x < cx + 40; x++) for (let y = cy - 40; y < cy + 40; y++) {
    const q = mataVista(x, y); if (!q) continue; n++; vistas.add(q.nombre); expect(arbolVisto(x, y)).toBeNull(); expect(piedraVista(x, y)).toBeNull();
    if (n % 50 === 0) { M.picar(x, y, 1000); expect(mataVista(x, y)).toBeNull(); expect(MP.decoEn(x, y)).toBeNull(); }
  }
  expect(n).toBeGreaterThan(200); expect(vistas.has('Matorral')).toBe(true); M.cargarPicadas(undefined);
}, 900000);
