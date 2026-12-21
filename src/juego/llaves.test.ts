import { describe, it, expect } from 'vitest';
import * as LL from './llaves';

describe('mazmorras selladas (v0.99.357)', () => {
  it('una de cada cuatro, nunca las errantes', () => {
    let n = 0; for (let s = 0; s < 4000; s++) if (LL.sellada({ semilla: s * 7919 })) n++;
    expect(n / 4000).toBeGreaterThan(0.18); expect(n / 4000).toBeLessThan(0.32);
    const s = [...Array(200).keys()].find((i) => LL.sellada({ semilla: i }))!;
    expect(LL.sellada({ semilla: s, errante: { zona: 1 } })).toBe(false);
  });
  it('la llave de cada zona sale en otra, y abre gastándose', () => {
    for (const z of [1, 2, 3, 4] as LL.ZonaLl[]) expect(LL.LLAVES[z].donde).not.toBe(z);
    const l = LL.nuevo();
    expect(LL.abrir(l, 'z:1:1', 1)).toBe(false);
    expect(LL.tirar(l, 2, 0.35, 0.9)).toBeNull();
    expect(LL.tirar(l, 2, 0.35, 0.1)).toBe(1); // en el Poniente sale la llave del Continente
    expect(LL.abrir(l, 'z:1:1', 1)).toBe(true);
    expect(LL.cuantas(l, 1)).toBe(0);
    const m = { semilla: [...Array(200).keys()].find((i) => LL.sellada({ semilla: i }))! };
    expect(LL.abierta(l, 'z:1:1', m)).toBe(true);
    expect(LL.abierta(l, 'z:9:9', m)).toBe(false);
    expect(LL.tirar(l, 5, 1, 0)).toBeNull();
  });
});
