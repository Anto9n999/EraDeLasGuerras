import { describe, it, expect } from 'vitest';
import * as G from './guia';
import * as E from './economia';
import * as AS from './arbolSaber';
import * as PD from './pedidos';
import * as PB from './pueblo';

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

  it('ningún paso da recompensa (v0.45: nada sale de la nada)', () => {
    for (const p of G.PASOS) expect('recompensa' in p).toBe(false);
  });
});

describe('la guía llega hasta el final (v0.99.494, H502)', () => {
  const minuto: Record<string, number> = { era2: 44, era3: 179, era4: 394, era5: 640, boda: PB.VECINOS_BODA }; // vecinos de cada hito, que se pasan a minutos
  const min = (id: string) => { const ed = PD.EDIFICIO_DE[id], h = /^era/.test(id) || !ed ? undefined : AS.HITOS[AS.HITO_DE['ed:' + ed]], pob = minuto[id] ?? h?.pob; return pob === undefined ? undefined : E.segundosHasta(pob) / 60; };
  it('ningún objetivo se queda esperando más de 45 minutos sin otra cosa que hacer', () => {
    let antes = 0, sueltos = 0;
    for (const p of G.PASOS) { const m = min(p.id); if (m === undefined || m <= antes) { sueltos++; continue; } // sin edificio, o abierto ya: siempre se puede ir haciendo
      expect(m - antes, p.id).toBeLessThanOrEqual(45 * (sueltos + 1)); antes = m; sueltos = 0; }
  });
  it('los hitos de las eras son los del árbol', () => { for (const n of [2, 3, 4, 5]) expect(AS.HITOS.find((h) => h.era === n)!.pob).toBe(minuto['era' + n]); });
  it('el último es vencer al Rey Saurio y ninguno se da por hecho sin datos', () => {
    expect(G.PASOS.at(-1)!.id).toBe('rey_saurio');
    for (const p of G.PASOS.slice(13)) expect(p.hecho(ctx({ ciudad })), p.id).toBe(false);
  });
  it('una partida de antes sigue desde donde iba y lo hecho se pasa solo', () => {
    expect(G.PASOS[G.cargarGuia({ paso: 12, oculta: true }).paso].id).toBe('investigar'); expect(G.cargarGuia({ paso: 12, oculta: true }).oculta).toBe(true);
    const g = G.cargarGuia({ paso: 16, oculta: false }); expect(G.terminada(g)).toBe(false);
    G.comprobar(g, ctx({ ciudad: { ...ciudad, nivel: 7 }, reliquias: 2, respaldo: true, crias: 1, navegado: true })); expect(G.PASOS[g.paso].id).toBe('era3');
    expect(G.cargarGuia({ ...g, paso: 20 }).paso).toBe(20);
    const i = G.PASOS.findIndex((p) => p.id === 'mascara'); expect(G.PASOS[i + 1].id).toBe('llama'); // H023: las de la versión 2 siguen en el mismo objetivo (la Llama pasa antes por la Máscara)
    expect([i - 1, i, i + 1].map((paso) => G.PASOS[G.cargarGuia({ paso, oculta: false, v: 2 }).paso].id)).toEqual(['era4', 'mascara', 'maravilla']);
  });
  it('E054: la Máscara va antes de la Llama, no se puede dejar, y quien ya tiene la Llama o la era se la salta', () => {
    const i = G.PASOS.findIndex((p) => p.id === 'mascara'), en = (paso: number) => ({ paso, oculta: false, v: G.VERSION_GUIA }); expect(G.PASOS[i + 1].id).toBe('llama');
    expect(G.sePuedeDejar(en(i))).toBe(false); expect(G.sePuedeDejar(en(i - 1))).toBe(true); expect(G.sePuedeDejar(en(i + 1))).toBe(true); expect(G.PASOS[i].texto).not.toMatch(/recomendad|prefieres/i);
    const c = ctx({ ciudad }), con = (e: object) => ({ ...c, eco: { ...c.eco, ...e } });
    let g = en(i); G.comprobar(g, con({ era: 4 })); expect(G.PASOS[g.paso].id).toBe('mascara');
    g = en(i); G.comprobar(g, con({ era: 4, arboles: ['po_mascara'] })); expect(G.PASOS[g.paso].id).toBe('llama');
    g = en(i); G.comprobar(g, con({ era: 4, llamaLlamas: true })); expect(g.paso).toBeGreaterThan(i + 1);
    g = en(i); G.comprobar(g, con({ era: 5 })); expect(g.paso).toBeGreaterThan(i + 1);
    g = en(i + 3); G.comprobar(g, con({ era: 4 })); expect(g.paso).toBe(i + 3);
  });
});
