import { describe, it, expect } from 'vitest';
import * as G from './guia';
import * as E from './economia';

const ctx = (over: Partial<G.Contexto> = {}): G.Contexto => ({ ciudad: null, eco: E.nuevaEconomia(), soldados: 0, hordasSuperadas: 0, campamentos: 0, ...over });
const ciudad: E.Ciudad = { nombre: 'P', x: 0, y: 0, radio: 14, nivel: 1 };

describe('guía de primeros pasos', () => {
  it('avanza en orden y no se salta pasos', () => {
    const g = G.nuevaGuia();
    expect(G.comprobar(g, ctx())).toEqual([]);
    const c = ctx({ ciudad, soldados: 5 });
    // fundada pero sin casa: solo se completa «fundar», aunque ya haya soldados
    expect(G.comprobar(g, c).map((p) => p.id)).toEqual(['fundar']);
    c.eco.edificios.push({ id: 1, tipo: 'casa', x: 0, y: 0, nivel: 1, obra: 3, obraTotal: 8, factor: 1 });
    expect(G.comprobar(g, c)).toEqual([]); // en obras todavía no cuenta
    c.eco.edificios[0].obra = 0;
    expect(G.comprobar(g, c).map((p) => p.id)).toEqual(['casa']);
  });

  it('cada paso da una recompensa', () => {
    for (const p of G.PASOS) expect(Object.values(p.recompensa).reduce((a, b) => a + (b ?? 0), 0)).toBeGreaterThan(0);
    const eco = E.nuevaEconomia(), antes = eco.rec.madera;
    G.cobrar(eco, G.PASOS[0].recompensa);
    expect(eco.rec.madera).toBe(antes + 100);
  });
});
