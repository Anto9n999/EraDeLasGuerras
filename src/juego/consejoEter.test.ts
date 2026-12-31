import { describe, it, expect } from 'vitest';
import * as CE from './consejoEter';
const e = (x: Partial<CE.Entrada> = {}): CE.Entrada => ({ era: 5, sePuede: true, hay: false, enObras: false, sabe: false, tropas: Array(100).fill('mosquetero'), cola: [], ...x });
describe('avisar de las tropas de éter (H114)', () => {
  it('va por pasos: levantar el Colegio, aprender, entrenar', () => {
    expect(CE.paso(e())).toBe('construir'); expect(CE.paso(e({ enObras: true }))).toBeNull();
    expect(CE.paso(e({ hay: true, sePuede: false }))).toBe('aprender'); expect(CE.paso(e({ hay: true, sabe: true }))).toBe('entrenar');
  });
  it('calla antes de su era, si aún no se puede levantar y cuando ya tiene unas cuantas', () => {
    expect(CE.paso(e({ era: 4 }))).toBeNull(); expect(CE.paso(e({ sePuede: false }))).toBeNull();
    expect(CE.paso(e({ hay: true, sabe: true, tropas: Array(8).fill('fusilero_eter'), cola: Array(4).fill('guardia_rayo') }))).toBeNull();
  });
  it('dice qué tropa de antes se sigue entrenando y no exagera', () => {
    expect(CE.vieja(['fusilero_eter', 'mosquetero'])).toBe('mosquetero'); expect(CE.vieja(['fusilero_eter', 'tanque'])).toBeNull(); expect(CE.veces('mosquetero')).toBeGreaterThan(2);
    expect(CE.texto('entrenar', 'mosquetero')).toMatch(/^Sigues entrenando mosqueteros\. .*doble/); for (const p of ['construir', 'aprender', 'entrenar'] as const) expect(CE.texto(p, null, 'x').length).toBeLessThan(200);
  });
});
