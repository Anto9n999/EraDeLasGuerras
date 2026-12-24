import { describe, expect, it } from 'vitest';
import * as E from './economia';
import * as BL from './balance';
import * as C from './combate';
import { DEJA, saquear, topeOleada } from './fuerzaHorda';
import * as G from './guia';
const ed = (id: number, tipo: E.TipoEd, asig: number) => ({ id, tipo, x: id * 4, y: 9, nivel: 1, obra: 0, obraTotal: 1, factor: 1, asig }) as E.Edificio;
const ciudad = { nombre: 'P', x: 0, y: 0, radio: 14, nivel: 1 } as E.Ciudad;
describe('segunda ronda', () => {
  it('con puestos limitados a mano hay un solo aviso de trabajo, dice la causa y se arregla de golpe', () => {
    const e = E.nuevaEconomia(); e.poblacion = 5; e.edificios = [ed(1, 'granja', 1), ed(2, 'cantera', 1), ed(3, 'mina', 0)]; e.edificios[0].tope = 1; e.edificios[1].tope = 1; e.edificios[2].tope = 0;
    const d = BL.diagnostico(e, ciudad).filter((x) => x.id === 'trabajo'); expect(d.length).toBe(1); expect(d[0].arregla).toBe('limites'); expect(d[0].texto).toContain('3 sin trabajo');
    E.quitarLimites(e); expect(E.libres(e)).toBe(0); expect(BL.diagnostico(e, ciudad).find((x) => x.id === 'trabajo')!.arregla).toBeUndefined();
  });
  it('la horda no pasa de lo que ha crecido la ciudad, y afloja si la ciudad mengua', () => {
    expect(topeOleada(20)).toBeGreaterThanOrEqual(1); // la primera, a su hora y con su tamaño
    for (const p of [30, 60, 150, 400, 1200]) { const ritmo = (E.segundosHasta(p) - C.PRIMERA_HORDA) / C.ENTRE_HORDAS; expect(topeOleada(p)).toBeGreaterThan(0.85 * ritmo); expect(topeOleada(p)).toBeLessThan(4 + ritmo); } // quien va al ritmo previsto apenas lo nota
    expect(topeOleada(25)).toBeLessThan(5); expect(topeOleada(78)).toBeLessThan(topeOleada(139)); expect(topeOleada(90)).toBeLessThan(11);
  });
  it('una horda nunca vacía los almacenes', () => { let q = 1, r = 1000; for (let i = 0; i < 60; i++) { const s = saquear(q, 0.06); q = s.queda; r *= s.mult; } expect(r).toBeCloseTo(1000 * DEJA); });
  it('contratar cuesta más cuantos más soldados hay', () => { expect(C.precioContrato('lancero', 10)).toBeGreaterThan(C.precioContrato('lancero', 0)); });
  it('sin campamento al alcance, el objetivo pasa al siguiente', () => {
    const g = { paso: G.PASOS.findIndex((p) => p.id === 'campamento'), oculta: false }, c = { ciudad, eco: E.nuevaEconomia(), soldados: 0, hordasSuperadas: 1, campamentos: 0 };
    expect(G.comprobar(g, { ...c, hayCampamento: true })).toEqual([]); expect(G.sePuedeDejar(g)).toBe(true); expect(G.comprobar(g, { ...c, hayCampamento: false }).length).toBe(1);
  });
});
