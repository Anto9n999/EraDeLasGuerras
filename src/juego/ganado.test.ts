import { describe, it, expect } from 'vitest';
import * as GN from './ganado';
import * as B from './bestias';
import { FAUNA, rarezaFauna } from './fauna';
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
    const b: GN.Ganadera = { tipo: 'ganaderia', id: 1, nivel: 1, obra: 0 };
    expect(GN.produceGanaderia(b).comida).toBe(0); GN.meter(b, 'vaca', 2); expect(GN.produceGanaderia(b).comida).toBeGreaterThan(0);
    expect(GN.corralesDe(1, 2, ['vaca', 'oveja', 'cerdo'])).toHaveLength(3);
    expect(GN.domesticar('uro', ['vaca'])).toEqual(['buey']);
  });
  it('crían con pareja, sitio, comida y ganaderos, y lo que pasa de lo guardado se sacrifica', () => {
    const b: GN.Ganadera = { tipo: 'ganaderia', id: 1, nivel: 1, obra: 0 }; GN.meter(b, 'vaca', 1);
    GN.pasar(b, 9999, true, true); expect(b.corral![0].n).toBe(1); // uno solo no cría
    GN.meter(b, 'vaca', 1); GN.pasar(b, 9999, false, true); GN.pasar(b, 9999, true, false); expect(b.corral![0].n).toBe(2);
    GN.ponerGuarda(b, 0, 6); for (let i = 0; i < 3000; i++) GN.pasar(b, 1, true, true); expect(b.corral![0].n).toBe(GN.aforo(1));
    GN.ponerGuarda(b, 0, 3); let carne = 0; for (let i = 0; i < 125; i++) carne += GN.pasar(b, 1, true, true).carne; expect(b.corral![0].n).toBe(3); expect(carne).toBe(3 * GN.carneDe('vaca'));
    GN.ponerGuarda(b, 0, 0); for (let i = 0; i < 200; i++) GN.pasar(b, 1, true, true); expect(b.corral).toEqual([]); // y el corral queda libre
  });
  it('caben los que caben, con un corral por especie', () => {
    const b: GN.Ganadera = { tipo: 'ganaderia', id: 1, nivel: 1, obra: 0 };
    expect(GN.meter(b, 'vaca', 99)).toBe(GN.aforo(1)); GN.meter(b, 'cerdo', 2); GN.meter(b, 'oveja', 2); expect(GN.meter(b, 'cabra', 2)).toBe(0);
  });
  it('partidas de antes: la ganadería conserva sus animales; sin domesticar, sigue vacía', () => {
    const b: GN.Ganadera = { tipo: 'ganaderia', id: 3, nivel: 2, obra: 0 }; expect(GN.adoptar(b, 2, ['vaca', 'cerdo'])).toBe(true);
    expect(b.corral!.map((c) => c.id).sort()).toEqual(['cerdo', 'vaca']); expect(b.corral!.every((c) => c.n >= 4)).toBe(true); expect(GN.adoptar(b, 2, ['oveja'])).toBe(false);
    const v: GN.Ganadera = { tipo: 'ganaderia', id: 4, nivel: 1, obra: 0 }; expect(GN.adoptar(v, 1, [])).toBe(false); expect(v.corral).toEqual([]);
  });
  it('las vacas no son legendarias', () => { expect(rarezaFauna('vaca')).toBe('Común'); expect(rarezaFauna('gallina')).toBe('Común'); });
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
  it('E052: buscada a ratos sale la misma, sin pararse en cada llamada', () => {
    const g = B.guaridaLlama(tipoEn)!; B.olvidarGuarida();
    let h: typeof g | null = null, n = 0, peor = 0;
    while (!h && n < 20000) { let q = 0; h = B.guaridaLlama((x, y) => { q++; return tipoEn(x, y); }, 0); peor = Math.max(peor, q); n++; }
    expect(h).toEqual(g); expect(n).toBeGreaterThan(1); expect(peor).toBeLessThanOrEqual(52);
    const m = B.marcaGuarida(g); expect(Math.hypot(m.x - g.x, m.y - g.y)).toBeLessThan(180);
  });
});
