import { describe, it, expect } from 'vitest';
import * as FU from './funeraria';
import * as AN from './andar';
import * as E from './economia';

const ed = (id: number, tipo: string, x: number, y: number, nivel = 1) => ({ id, tipo, x, y, nivel, obra: 0, obraTotal: 0, factor: 1, asig: 9 }) as E.Edificio;
const ciudad = (...l: E.Edificio[]) => { const e = E.nuevaEconomia(); e.poblacion = 100; e.edificios.push(ed(1, 'casa', 30, 20), ...l); return e; };
const libre = () => true;
const pasa = (f: FU.Funeraria, e: E.Economia, s: number, pisable = libre) => { const r = { hartos: 0, llenos: [] as number[] }; for (let i = 0; i < s * 5; i++) { AN.presupuesto.n = 50; AN.presupuesto.gastado = 0; const q = FU.tick(f, e, 0.2, pisable, 2); r.hartos += q.hartos; r.llenos.push(...q.llenos); } return r; };

describe('lo funerario', () => {
  it('un pueblo pequeño no tiene muertes naturales y uno grande, pocas', () => { expect(FU.porMinuto(20)).toBe(0); expect(FU.porMinuto(100)).toBeLessThan(0.2); expect(FU.porMinuto(100, 0.5)).toBeGreaterThan(FU.porMinuto(100)); });
  it('el carro va a por el fallecido y lo entierra: hasta que no vuelve, no hay tumba', () => {
    const e = ciudad(ed(2, 'cementerio', 10, 18)), f = FU.nueva(); FU.muere(f, e, () => 0); FU.tick(f, e, 0.1, libre, 2); FU.tick(f, e, 0.1, libre, 2);
    expect(f.coches.some((c) => c.estado === 'va')).toBe(true); expect(f.tumbas[2] ?? 0).toBe(0);
    pasa(f, e, 40); expect(f.esperan.length).toBe(0); expect(f.tumbas[2]).toBe(1); expect(f.enterrados).toBe(1); expect(f.coches.every((c) => c.estado === 'libre' && !c.carga)).toBe(true);
  });
  it('sin cementerio esperan, baja el ánimo y al final la familia se harta', () => {
    const e = ciudad(), f = FU.nueva(); for (let i = 0; i < 4; i++) FU.muere(f, e, () => 0);
    expect(FU.animo(f, 100)).toBe(0); pasa(f, e, FU.TARDA_S + 5); expect(FU.animo(f, 100)).toBeLessThan(0); expect(FU.animo(f, 100)).toBeGreaterThanOrEqual(-8);
    expect(pasa(f, e, FU.HARTOS_S).hartos).toBe(4); expect(FU.animo(f, 100)).toBe(0);
  });
  it('un cementerio lleno no recoge a nadie más y avisa una vez', () => {
    const c = ed(2, 'cementerio', 10, 18), e = ciudad(c), f = FU.nueva(); f.tumbas[2] = FU.cabenTumbas(c, 2) - 1; FU.muere(f, e, () => 0);
    expect(pasa(f, e, 40).llenos).toEqual([2]); FU.muere(f, e, () => 0); pasa(f, e, 40); expect(f.esperan.length).toBe(1);
  });
  it('se vacía en el crematorio sin perder a nadie', () => {
    const e = ciudad(ed(2, 'cementerio', 10, 18), ed(3, 'crematorio', 20, 18, 3)), f = FU.nueva(); f.tumbas[2] = 10; f.vacia[2] = true;
    pasa(f, e, 400); expect(f.tumbas[2]).toBe(0); expect(f.vacia[2]).toBeUndefined(); expect(f.incinerados).toBe(10);
  });
  it('si no hay camino, espera y los carros no se atascan', () => { const e = ciudad(ed(2, 'cementerio', 10, 18)), f = FU.nueva(); FU.muere(f, e, () => 0); pasa(f, e, 30, () => false); expect(f.esperan.length).toBe(1); expect(f.coches.every((c) => c.estado === 'libre')).toBe(true); });
  it('al quitar el edificio se olvidan sus carros, y una partida vieja se lee bien', () => { const e = ciudad(ed(2, 'cementerio', 10, 18)), f = FU.nueva(); pasa(f, e, 1); e.edificios.pop(); f.tumbas[2] = 3; pasa(f, e, 1); expect(f.coches).toEqual([]); expect(f.tumbas).toEqual({}); expect(FU.normalizar(undefined)).toEqual(FU.nueva()); });
  it('B4: si se queda sin crematorio, el cementerio que se vaciaba vuelve a abrir y lo dice', () => {
    const e = ciudad(ed(2, 'cementerio', 10, 18), ed(3, 'crematorio', 20, 18)), f = FU.nueva(); f.tumbas[2] = 20; f.vacia[2] = true; pasa(f, e, 2); expect(f.vacia[2]).toBe(true);
    e.edificios = e.edificios.filter((b) => b.id !== 3); for (let i = 0; i < 4; i++) FU.muere(f, e, () => 0);
    expect(FU.tick(f, e, 0.2, libre, 2).reabre).toEqual([2]); pasa(f, e, 200); expect(f.sinRecoger).toBe(0); expect(f.esperan).toEqual([]); expect(f.tumbas[2]).toBe(24);
  });
  it('B7: los que van en los carros no se pierden al mejorar el cementerio ni al recargar', () => {
    const c = ed(2, 'cementerio', 10, 18), e = ciudad(c), f = FU.nueva(); for (let i = 0; i < 3; i++) FU.muere(f, e, () => 0);
    for (let i = 0; i < 400 && !f.coches.some((q) => q.carga); i++) pasa(f, e, 0.2); expect(f.coches.some((q) => q.carga > 0)).toBe(true);
    c.obra = 10; pasa(f, e, 1); expect(f.esperan.length).toBe(3); c.obra = 0; c.nivel = 2; pasa(f, e, 120); expect(f.enterrados).toBe(3); expect(f.tumbas[2]).toBe(3);
    const e2 = ciudad(ed(2, 'cementerio', 10, 18), ed(3, 'crematorio', 40, 18, 3)), g = FU.nueva(); g.tumbas[2] = 40; g.vacia[2] = true; pasa(g, e2, 1);
    expect(g.tumbas[2]).toBeLessThan(40); const h = FU.normalizar(JSON.parse(JSON.stringify(g))); expect(h.tumbas[2]).toBe(40); expect(h.coches).toEqual([]);
  });
});
