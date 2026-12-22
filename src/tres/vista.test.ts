import { expect, test } from 'vitest';
import { modelos } from './modelos';
import { CASTILLO, MODELOS } from './vista';

test('cada edificio con vista 3D usa modelos que existen, y caben en las paletas', () => {
  const L = modelos(), hay = new Set(L.map((m) => m.n));
  expect(hay.size).toBe(L.length);
  for (const f of Object.values(MODELOS)) for (let era = 1; era <= 5; era++) for (let id = 0; id < 12; id++) for (const [m] of f(era, id) ?? []) expect(hay.has(m), m).toBe(true);
  for (const l of Object.values(CASTILLO)) for (const [m] of l) expect(hay.has(m), m).toBe(true);
  for (const m of ['banco', 'flores', 'lena', 'tendedero', 'barriles', 'arbusto', 'macetas', 'secuoya2', 'arbol3', 'pino3', 'mata3', 'roca1', 'cascada', 'paredv12', 'paredr02', 'obra22', 'obra32', 'obra54', 'obra64']) expect(hay.has(m), m).toBe(true);
});
