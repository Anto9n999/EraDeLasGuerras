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
    for (const m of Z.MATS_Z4) z.mats[m] = 10;
    expect(Z.fabricarBomba(z)).toBeNull(); expect(z.bombas).toBe(1);
    expect(Z.abrirCueva(z, 'a')).toBeNull(); expect(z.abiertas.a).toBe(true); expect(z.bombas).toBe(0);
    expect(Z.abrirCueva(z, 'a')).toBeNull();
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
