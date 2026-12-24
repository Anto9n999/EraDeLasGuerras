import { expect, it } from 'vitest';
import * as R from './recados';
const en = { era: 1, pob: 20, horda: 900, ocupado: false };
it('sale uno cada 6-8 minutos, nunca con una horda encima ni con otra petición esperando', () => {
  const e = R.nuevo(); expect(R.tick(e, en, 300, () => 0)).toBeNull(); expect(R.tick(e, { ...en, horda: 100 }, 100, () => 0)).toBeNull(); expect(R.tick(e, { ...en, ocupado: true }, 1, () => 0)).toBeNull();
  expect(R.tick(e, en, 1, () => 0)).toBe('nuevo'); expect(e.actual!.tipo).toBe('madera'); expect(e.actual!.meta).toBe(60);
  expect(R.tick(e, en, R.PLAZO, () => 0)).toBe('caduca'); expect(e.actual).toBeNull(); expect(e.espera).toBe(360);
  R.tick(e, en, 361, () => 0); expect(e.actual!.tipo).not.toBe('madera'); // no repite
});
it('los de hacer cuentan lo que hace el Rey y pagan al acabar; los de entregar no', () => {
  const e = R.nuevo(); e.actual = { tipo: 'talar', meta: 3, hecho: 0, t: 100, quien: 'x', oro: 50 };
  expect(R.alHacer(e, 'picar')).toBeNull(); expect(R.alHacer(e, 'talar', 2)).toBeNull(); expect(R.alHacer(e, 'talar')?.oro).toBe(50); expect(e.actual).toBeNull(); expect(e.hechos).toBe(1);
  e.actual = { tipo: 'madera', meta: 60, hecho: 0, t: 100, quien: 'x', oro: 35 }; expect(R.alHacer(e, 'madera', 99)).toBeNull(); expect(R.cumplir(e)?.oro).toBe(35);
});
it('lo guardado roto no se carga y el hierro no se pide en la primera era', () => {
  expect(R.normalizar({ actual: { tipo: 'zzz' } as never }).actual).toBeNull(); expect(R.normalizar(null)).toEqual(R.nuevo());
  for (let i = 0; i < 40; i++) { const e = R.nuevo(); e.espera = 0; R.tick(e, en, 1, () => (i % 40) / 40); expect(e.actual!.tipo).not.toBe('hierro'); }
});
