import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as PE from './pasoEra';
import * as AH from './ahora';

const ed = (id: number, tipo: E.TipoEd): E.Edificio => ({ id, tipo, x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 } as E.Edificio);
const eco = (era: number, eds: E.TipoEd[], rec: E.Coste = {}) => { const e = E.nuevaEconomia(); e.era = era; e.edificios = [...eds.map((t, i) => ed(i + 1, t)), ...E.SERVICIOS_ERA.flat().map((t, i) => ed(100 + i, t))]; for (const r of E.RECURSOS) e.rec[r] = rec[r] ?? 0; return e; };
const cd = (nivel: number) => ({ nivel, x: 0, y: 0, radio: 20 } as E.Ciudad);

describe('v0.99.502 (H081): el paso de era', () => {
  it('en todas las eras: falta algo, solo recursos y lista, igual que motivoNoEra', () => {
    for (let n = 1; n < E.ERAS.length; n++) {
      const s = E.ERAS[n], eds: E.TipoEd[] = ['plaza', 'biblioteca', ...(s.requiere && s.requiere !== 'plaza' ? [s.requiere] : [])];
      expect(PE.pasoEra(eco(n, eds, s.coste), cd(s.castillo))).toMatchObject({ estado: 'lista', era: n + 1, rec: [] });
      const pobre = PE.pasoEra(eco(n, eds, { ...s.coste, oro: 10 }), cd(s.castillo))!; expect(pobre.estado).toBe('recursos'); expect(pobre.rec).toEqual([['oro', s.coste.oro! - 10]]);
      expect(PE.pasoEra(eco(n, eds, s.coste), cd(s.castillo - 1))!.estado).toBe('falta');
      for (const p of PE.pasoEra(eco(n, eds, s.coste), cd(s.castillo))!.pide) expect(p.ok).toBe(true);
    }
    expect(PE.pasoEra(eco(E.ERAS.length, []), cd(15))).toBeNull();
  });
  it('lleva a la Plaza en la Tribal y a la Biblioteca después', () => {
    expect(PE.sitioEra(eco(1, ['biblioteca', 'plaza']))).toEqual({ sitio: 2, lugar: 'plaza' }); expect(PE.sitioEra(eco(1, ['biblioteca']))).toEqual({ sitio: 1, lugar: 'biblioteca' });
    expect(PE.sitioEra(eco(3, ['plaza', 'biblioteca']))).toEqual({ sitio: 2, lugar: 'biblioteca' }); expect(PE.sitioEra(eco(3, ['plaza']))).toEqual({ sitio: null, lugar: 'biblioteca' });
  });
  it('la Llama de llamas se dice cuando falta', () => {
    const e = eco(4, ['biblioteca', 'fabrica'], E.ERAS[4].coste); e.llamaLlamas = false; const p = PE.pasoEra(e, cd(12))!; expect(p.estado).toBe('falta'); expect(p.pide.find((x) => !x.ok)!.texto).toContain('Llama');
  });
  it('se anuncia una sola vez por era, y solo cuando está todo (H081)', () => {
    const pide = E.ERAS[3], e = eco(3, ['biblioteca', ...(pide.requiere ? [pide.requiere] : [])], pide.coste), c = cd(pide.castillo), ya = () => PE.porAnunciar(e, PE.pasoEra(e, c));
    const oro = e.rec.oro; e.rec.oro = 0; expect(ya()).toBe(false); e.rec.oro = oro; expect(ya()).toBe(true); expect(ya()).toBe(false);
    e.rec.oro = 0; ya(); e.rec.oro = oro; expect(ya()).toBe(false); // gastar y volver a juntar no lo repite
    expect(PE.porAnunciar(JSON.parse(JSON.stringify(e)), PE.pasoEra(e, c))).toBe(false); expect(PE.porAnunciar({ ...e, era: 4 }, { era: 5, estado: 'lista' } as PE.PasoEra)).toBe(true); expect(PE.porAnunciar(e, null)).toBe(false);
  });
  it('en «Qué hago ahora» va delante de todo menos del hambre', () => {
    expect(AH.PESO.eraLista).toBeLessThan(AH.PESO.prisa); expect(AH.PESO.eraLista).toBeGreaterThan(AH.PESO.hambre); expect(AH.PESO.eraRecursos).toBeLessThan(AH.PESO.prisa); expect(AH.PESO.reloj).toBeLessThan(AH.PESO.eraRecursos); // lo que tiene cuenta atrás pasa delante de juntar recursos
  });
});
