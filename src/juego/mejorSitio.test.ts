import { describe, expect, it } from 'vitest';
import { consejoSitio, mejorSitio, rindePoco, rocasDe, soloFalta, textoSitio } from './mejorSitio';
import { motivoSinCalle } from './calles';
import * as E from './economia';

describe('mejor sitio para la cantera (v0.99.528)', () => {
  const rocas = (px: number, py: number, f = 1.3) => (x: number, y: number) => Math.max(0.1, f - Math.hypot(x - px, y - py) * 0.1);
  it('va a las rocas, no a lo primero que pilla junto al castillo', () => {
    const s = mejorSitio(100, 100, 21, rocas(112, 108), () => true)!; expect(Math.hypot(s.x - 112, s.y - 108)).toBeLessThan(3); expect(s.f).toBeGreaterThan(1);
  });
  it('entre dos montes parecidos, el de más cerca', () => {
    const a = rocas(108, 100), b = rocas(82, 100), s = mejorSitio(100, 100, 21, (x, y) => Math.max(a(x, y), b(x, y)), () => true)!; expect(s.x).toBeGreaterThan(100);
  });
  it('salta los sitios donde no se puede construir', () => {
    const s = mejorSitio(100, 100, 21, rocas(112, 100), (x) => x < 110)!; expect(s.x).toBeLessThan(110); expect(s.f).toBeGreaterThan(0.8);
  });
  it('si no hay rocas no se inventa ninguno, y se dice', () => {
    expect(mejorSitio(100, 100, 21, () => 0.1, () => true)).toBeNull(); expect(mejorSitio(100, 100, 21, rocas(140, 100), () => true)).toBeNull();
    expect(consejoSitio('Cantera', 'las rocas', null)).toContain('casi no hay rocas'); expect(consejoSitio('Cantera', 'las rocas', { x: 1, y: 1, f: 1.29 })).toContain('129 %');
  });
  it('lo que rinde se dice también sin calle; con otro estorbo manda el motivo', () => {
    const r = { x: 50, y: 50, w: 2, h: 2 }, no = motivoSinCalle('cantera', r, new Set(), { x: 0, y: 0, w: 4, h: 4 }, new Set())!; expect(textoSitio('Rendimiento 129%', no)).toBe('Rendimiento 129% · falta llevar la calle'); expect(soloFalta(no)).toBe(true); expect(soloFalta(null)).toBe(true);
    expect(textoSitio('Rendimiento 129%', 'Ya hay un edificio ahí.')).toBe('Ya hay un edificio ahí.'); expect(soloFalta('Ya hay un edificio ahí.')).toBe(false); expect(textoSitio('R', null)).toBe('R');
  });
  it('se marca para canteras, minas y pesca; no para casas, granjas ni aserraderos', () => {
    for (const t of ['cantera', 'mina', 'mina_carbon', 'mina_cobre', 'pesqueria'] as E.TipoEd[]) expect(rocasDe(t), t).not.toBeNull(); for (const t of ['casa', 'granja', 'aserradero', 'fabrica'] as E.TipoEd[]) expect(rocasDe(t), t).toBeNull();
  });
  it('avisa de lo que rinde poco', () => { expect(rindePoco(0.1)).toBe(true); expect(rindePoco(0.85)).toBe(false); });
});
