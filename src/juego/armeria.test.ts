import { describe, it, expect } from 'vitest';
import * as AR from './armeria';
import * as H from './heroes';
import { IDS_FAUNA, FAUNA } from './fauna';

describe('v0.92 armería de trofeos', () => {
  it('36 piezas que entre todas piden cada animal del juego exactamente una vez', () => {
    expect(AR.PIEZAS.length).toBe(36);
    const todas = AR.PIEZAS.flatMap((p) => [...Object.keys(p.especies), ...p.avistar, ...p.granja]);
    expect(todas.length).toBe(IDS_FAUNA.length);
    expect(new Set(todas).size).toBe(IDS_FAUNA.length);
  });
  it('las armas y armaduras piden animales que se cazan; los amuletos, los que no', () => {
    for (const p of AR.PIEZAS) {
      for (const id of Object.keys(p.especies)) expect(FAUNA[id as keyof typeof FAUNA].caza).toBeTruthy();
      if (p.hueco === 'amuleto') expect(Object.keys(p.especies).length).toBe(0);
    }
  });
  it('cada pieza es mejor que la anterior de su hueco y pide más nivel', () => {
    for (const hu of ['arma', 'armadura', 'amuleto'] as const) {
      const l = AR.PIEZAS.filter((p) => p.hueco === hu);
      for (let i = 1; i < l.length; i++) { expect(l[i].nivel).toBeGreaterThanOrEqual(l[i - 1].nivel); expect((l[i].ataque ?? 0) + (l[i].vida ?? 0)).toBeGreaterThan((l[i - 1].ataque ?? 0) + (l[i - 1].vida ?? 0)); }
    }
    expect(H.EQUIPO['tr_arma_11'].ataque).toBeGreaterThan(H.EQUIPO['hoja_eter'].ataque!);
  });
  it('falta(): trofeos, avistados, granjas y minerales', () => {
    const p = AR.PIEZA['tr_arma_0'], c: AR.Contexto = { trofeos: {}, avistados: () => false, granjas: new Set(), minerales: () => 0 };
    expect(AR.completa(AR.falta(p, c))).toBe(false);
    for (const [id, n] of Object.entries(p.especies)) c.trofeos[id] = n!;
    c.minerales = () => 9;
    expect(AR.completa(AR.falta(p, c))).toBe(true);
    const a = AR.PIEZA['tr_amuleto_0'];
    expect(a.granja.length).toBeGreaterThan(0);
    expect(AR.completa(AR.falta(a, { ...c, granjas: new Set(a.granja) }))).toBe(true);
  });
});
