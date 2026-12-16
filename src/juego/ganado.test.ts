import { describe, it, expect } from 'vitest';
import * as GN from './ganado';
import * as B from './bestias';
import { FAUNA } from './fauna';
import { tipoEn, T } from '../mundo/mundo';

describe('v0.99.64 granjas ganaderas y domesticación', () => {
  it('cada ganado tiene un antepasado salvaje que vive en el mapa', () => {
    for (const g of GN.GANADO_DOMESTICABLE) {
      const s = GN.ANTEPASADO[g]!;
      expect(FAUNA[s].terreno.length).toBeGreaterThan(0);
      expect(FAUNA[g].cat).toBe('granja');
    }
    expect(GN.ganadoDe('uro').sort()).toEqual(['buey', 'vaca']);
  });
  it('sin domesticar no hay corrales ni producción; con ganado, sí', () => {
    expect(GN.corralesDe(1, 1, [])).toEqual([]);
    expect(GN.produceGanaderia(1, 1, 1, []).comida).toBe(0);
    const g = GN.produceGanaderia(1, 2, 3, ['vaca', 'oveja', 'cerdo']);
    expect(g.comida).toBeGreaterThan(0);
    expect(GN.corralesDe(1, 2, ['vaca', 'oveja', 'cerdo'])).toHaveLength(3);
    expect(GN.domesticar('uro', ['vaca'])).toEqual(['buey']);
  });
  it('los grandes cuestan más de domesticar', () => {
    expect(GN.probDomar('gallo_bankiva')).toBeGreaterThan(GN.probDomar('uro'));
  });
});
describe('v0.99.64 Llama de llamas: sin nidos y en un solo claro', () => {
  it('no anida ni sale en zonas de aparición', () => {
    expect(B.especiesDe(T.CRISTALES)).not.toContain('llama_llamas');
    expect(B.especiesDe(T.BOSQUE_ARCANO)).not.toContain('llama_llamas');
  });
  it('su guarida está en las Tierras Reinadas, en cristales', () => {
    const g = B.guaridaLlama(tipoEn)!;
    expect(g).not.toBeNull();
    expect(g.x).toBeGreaterThan(32768);
    expect(tipoEn(Math.floor(g.x), Math.floor(g.y))).toBe(T.CRISTALES);
  });
});
