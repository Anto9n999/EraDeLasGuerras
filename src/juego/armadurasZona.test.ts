import { describe, it, expect } from 'vitest';
import { ARMADURAS_ZONA } from './armadurasZona';
import { PIEZA_REY } from './arsenalRey';
import { PIEZAS_Z5 } from './armasZ5';
import * as MI from './minerales';

describe('v0.99.345: armaduras de zona, armas de la Z5 y minerales exclusivos', () => {
  it('150 armaduras, 30 por zona, todas forjables en el arsenal del Rey', () => {
    expect(ARMADURAS_ZONA).toHaveLength(150);
    for (const z of [1, 2, 3, 4, 5]) expect(ARMADURAS_ZONA.filter((p) => p.id.startsWith(`rz_${z}_`))).toHaveLength(30);
    expect(new Set(ARMADURAS_ZONA.map((p) => p.nombre)).size).toBe(150);
    for (const p of ARMADURAS_ZONA) { expect(PIEZA_REY[p.id]).toBe(p); expect(p.hueco).toBe('armadura'); expect(p.vida).toBeGreaterThan(30); expect(Object.keys(p.resist ?? {}).length).toBeGreaterThan(0); expect(!!p.mins !== !!p.z5).toBe(true); }
  });
  it('las de zonas más lejanas son mejores', () => {
    const media = (z: number) => ARMADURAS_ZONA.filter((p) => p.id.startsWith(`rz_${z}_`)).reduce((a, p) => a + p.vida!, 0) / 30;
    for (let z = 1; z < 5; z++) expect(media(z)).toBeLessThan(media(z + 1));
  });
  it('cada mineral exclusivo de zona sirve para alguna armadura de su zona', () => {
    const usados = new Set(ARMADURAS_ZONA.flatMap((p) => Object.keys(p.mins ?? {})));
    for (const z of [1, 2, 3, 4]) for (const id of MI.exclusivosDe(z)) expect(usados.has(id), id).toBe(true);
    for (const p of ARMADURAS_ZONA) for (const id of Object.keys(p.mins ?? {})) { expect(MI.MINERALES[id], id).toBeTruthy(); const z = Number(p.id.split('_')[1]); expect(MI.deZona(MI.MINERALES[id], z)).toBe(true); }
  });
  it('la Z5 tiene 51 armas propias', () => {
    expect(PIEZAS_Z5.filter((p) => p.hueco === 'arma')).toHaveLength(51);
  });
  it('los exclusivos solo salen en su zona', () => {
    const id = MI.exclusivosDe(3)[0];
    expect(MI.deZona(MI.MINERALES[id], 3)).toBe(true);
    expect(MI.deZona(MI.MINERALES[id], 1)).toBe(false);
    expect(MI.zonaMin(-5, 100)).toBe(2); expect(MI.zonaMin(40000, 100)).toBe(3); expect(MI.zonaMin(100, -5)).toBe(4);
  });
});
