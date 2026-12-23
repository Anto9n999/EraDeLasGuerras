import t from '../main.ts?raw';
import { describe, expect, it } from 'vitest';
import { MODELO3D, ORDEN_MODULOS } from '../juego/modulos';
import { modelos } from './modelos';

describe('modelos de lo que va de pie', () => {
  const hay = new Set(modelos().map((m) => m.n));
  it('cada módulo tiene su modelo en todas las eras', () => {
    for (const id of ORDEN_MODULOS) for (const p of ['', 'v_', 'i_', 'e_', 'n_']) expect(hay.has(`${p}mod_${MODELO3D[id]}`), p + id).toBe(true);
  });
  it('todos los modelos que pide sitiosDePie existen', () => {
    const a = t.indexOf('function sitiosDePie('), b = t.indexOf('\n}\n', a), cuerpo = t.slice(a, b), faltan: string[] = [];
    for (const [, n] of cuerpo.matchAll(/'((?:w|s|r|z)_[a-z_0-9]+)'/g)) if (!hay.has(n) && ![['a', 'b', 'c'], ['0', '1']].some((l) => l.every((e) => hay.has(n + e)))) faltan.push(n); // variantes: letra (a, b, c) o número de casa (0, 1)
    expect(faltan).toEqual([]);
  });
});
