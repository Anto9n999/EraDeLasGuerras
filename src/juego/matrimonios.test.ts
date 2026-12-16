import { describe, it, expect } from 'vitest';
import * as M from './matrimonios';
describe('matrimonios diplomáticos', () => {
  it('pide tratado, aprecio y oro; los hostiles no casan', () => {
    const m = M.nuevosMatrimonios();
    expect(M.motivoNo(m, 'a', true, 90, 'paz', 999)).toMatch(/hostiles/);
    expect(M.motivoNo(m, 'a', false, 90, 'ninguno', 999)).toMatch(/tratado/);
    expect(M.motivoNo(m, 'a', false, 10, 'paz', 999)).toMatch(/aprecio/);
    expect(M.motivoNo(m, 'a', false, 60, 'paz', 10)).toMatch(/cuesta/);
    expect(M.motivoNo(m, 'a', false, 60, 'paz', 999)).toBeNull();
  });
  it('nace heredero con el tiempo y romper el tratado anula la boda', () => {
    const m = M.nuevosMatrimonios(); expect(M.casar(m, 'a', 'comercial').oro).toBe(450);
    const r = M.tick(m, M.NACE_T, () => ({ pacto: 'paz' }), (i) => i); expect(r.avisos[0].tipo).toBe('bien'); expect(M.herederos(m)).toBe(1); expect(M.efectos(m).animo).toBe(1);
    const q = M.tick(m, 1, () => ({ pacto: 'ninguno' }), (i) => i); expect(q.avisos[0].tipo).toBe('mal'); expect(m.bodas.length).toBe(0);
  });
  it('máximo de bodas', () => { const m = M.nuevosMatrimonios(); for (const i of ['a', 'b', 'c']) M.casar(m, i, 'militar'); expect(M.motivoNo(m, 'd', false, 90, 'paz', 999)).toMatch(/Máximo/); });
});
