import { describe, expect, it } from 'vitest';
import * as E from './economia';
import * as BL from './balance';
import * as C from './combate';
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
    expect(C.topeOleada(20, 2, 1)).toBeGreaterThanOrEqual(2); // la primera, a su hora y con su tamaño
    expect(C.topeOleada(64, 3, 2)).toBeGreaterThanOrEqual(5); // quien va al ritmo previsto no lo nota
    expect(C.topeOleada(25, 2, 1)).toBeLessThan(8); expect(C.topeOleada(78, 4, 2)).toBeLessThan(C.topeOleada(139, 4, 2));
  });
  it('contratar cuesta más cuantos más soldados hay', () => { expect(C.precioContrato('lancero', 10)).toBeGreaterThan(C.precioContrato('lancero', 0)); });
  it('sin campamento al alcance, el objetivo pasa al siguiente', () => {
    const g = { paso: G.PASOS.findIndex((p) => p.id === 'campamento'), oculta: false }, c = { ciudad, eco: E.nuevaEconomia(), soldados: 0, hordasSuperadas: 1, campamentos: 0 };
    expect(G.comprobar(g, { ...c, hayCampamento: true })).toEqual([]); expect(G.sePuedeDejar(g)).toBe(true); expect(G.comprobar(g, { ...c, hayCampamento: false }).length).toBe(1);
  });
});
