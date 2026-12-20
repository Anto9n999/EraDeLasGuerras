import { describe, it, expect } from 'vitest';
import * as Z from './z5';
describe('z5', () => {
  it('20 biomas, 100 minerales únicos, 5 por bioma', () => {
    expect(Z.BIOMAS_Z5.length).toBe(20);
    expect(Z.MINERALES.length).toBe(100);
    expect(new Set(Z.MINERALES.map((m) => m.id)).size).toBe(100);
    for (const b of Z.BIOMAS_Z5) { expect(b.minerales.length).toBe(5); expect(b.animales.length).toBeGreaterThanOrEqual(3); expect(b.monstruos.length).toBeGreaterThanOrEqual(2); expect(b.vegetacion.length).toBeGreaterThanOrEqual(2); }
  });
  it('rompehielos pesado y bombas', () => {
    expect(Z.puedeCruzarHieloGrueso(1)).toBe(false); expect(Z.puedeCruzarHieloGrueso(2)).toBe(true);
    const z = Z.nuevoZ5();
    expect(Z.abrirCueva(z, 'a')).not.toBeNull();
    expect(Z.avanzarFabrica(z, 100, 0, 1)).toBe(0);
    expect(Z.avanzarFabrica(z, Z.SEG_BOMBA, 1, 1)).toBe(1);
    expect(Z.avanzarFabrica(z, Z.SEG_BOMBA, 2, 0.5)).toBe(1);
    z.bombas = 1;
    expect(Z.abrirCueva(z, 'a')).toBeNull(); expect(z.abiertas.a).toBe(true); expect(z.bombas).toBe(0);
    expect(Z.abrirCueva(z, 'a')).toBeNull(); expect(z.bombas).toBe(0);
    z.bombas = Z.MAX_BOMBAS; expect(Z.avanzarFabrica(z, 9999, 3, 1)).toBe(0);
  });
  it('ventisca', () => {
    expect(Z.faseVentisca(0)).toBe('calma');
    expect(Z.faseVentisca(Z.PERIODO_VENTISCA - 10)).toBe('ventisca');
    expect(Z.faseVentisca(Z.PERIODO_VENTISCA - 50)).toBe('aviso');
    expect(Z.empiezaVentisca(Z.PERIODO_VENTISCA - 31, Z.PERIODO_VENTISCA - 29)).toBe(true);
  });
  it('amuletos y estatuas', () => {
    const z = Z.nuevoZ5(); const m = Z.MINERALES[4];
    expect(Z.fabricarAmuleto(z, m.id, 99999)).not.toBeNull();
    z.minerales[m.id] = 300;
    expect(Z.fabricarAmuleto(z, m.id, 99999)).toBeNull();
    expect(Z.bonoAmuletos(z)[m.stat]).toBeCloseTo(0.16);
    const e = Z.ESTATUAS.find((s) => s.mineral === m.id)!;
    expect(Z.levantarEstatua(z, e.id)).toBeNull();
    expect(Z.bonoEstatuas(z)[m.stat]).toBeCloseTo(0.08);
    expect(Z.normalizarZ5(JSON.parse(JSON.stringify(z))).amuletos).toEqual([m.id]);
  });
});
import * as M from '../mundo/mundo';
describe('z5 bocas', () => {
  it('solo hay bocas en el sur, deterministas, sobre nieve', { timeout: 60000 }, () => {
    expect(Z.bocasEn(5000, 5000, 9000, 9000, M.tipoEn).length).toBe(0);
    const a = Z.bocasEn(6000, M.ALTO + 6500, 9000, M.ALTO + 9000, M.tipoEn), b = Z.bocasEn(6000, M.ALTO + 6500, 9000, M.ALTO + 9000, M.tipoEn);
    expect(a.length).toBeGreaterThan(5); expect(a).toEqual(b);
    for (const c of a) expect(c.y).toBeGreaterThanOrEqual(M.ALTO);
    expect(Z.bocaCercana(a, a[0].x + 1, a[0].y)).toBe(a[0]);
  });
});

import { codificarExplorado, decodificarExplorado } from './z5';
describe('memoria de las cuevas recorridas (v0.99.311)', () => {
  it('se guarda y se recupera igual', () => {
    const m = new Uint8Array(1000); m.fill(1, 10, 40); m.fill(1, 500, 999); m[0] = 1;
    const t = codificarExplorado(m);
    expect(Array.from(decodificarExplorado(t, 1000))).toEqual(Array.from(m));
    expect(decodificarExplorado(undefined, 5).length).toBe(5);
    expect(decodificarExplorado(codificarExplorado(new Uint8Array(50)), 50).some((v) => v)).toBe(false);
  });
});
