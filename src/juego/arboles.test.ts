import { describe, it, expect } from 'vitest';
import * as GA from './arboles';

describe('Grandes árboles (v0.99.18)', () => {
  it('son enormes: cinco árboles, más de 80 nodos, ids únicos', () => {
    expect(GA.ARBOLES.length).toBe(5);
    expect(GA.NODOS.length).toBeGreaterThan(80);
    expect(new Set(GA.NODOS.map((n) => n.id)).size).toBe(GA.NODOS.length);
    for (const a of GA.ARBOLES) expect(GA.NODOS.filter((n) => n.arbol === a.id).length).toBeGreaterThan(10);
  });
  it('se aprende de abajo arriba y gasta renombre, saberes y materiales', () => {
    const e: GA.ConArboles = {};
    const n0 = GA.NODOS.find((n) => n.arbol === 'rey' && n.fila === 0)!, n1 = GA.NODOS.find((n) => n.arbol === 'rey' && n.rama === n0.rama && n.fila === 1)!;
    expect(GA.motivoNo(e, n1.id, 99)).toContain('Antes');
    expect(GA.aprender(e, n0.id, 0)).toBe(false);
    expect(GA.aprender(e, n0.id, 5)).toBe(true);
    expect(GA.ef(e, 'rey_ataque')).toBeGreaterThan(0);
    const m: GA.ConArboles = { saberes: { arcano: 10, antiguo: 4 } };
    expect(GA.aprender(m, 'po_velo', 99)).toBe(true);
    expect(GA.aprender(m, 'po_mascara', 99)).toBe(true);
    expect(m.saberes!.arcano).toBe(2);
  });
  it('las llaves de las Tierras Reinadas están en el árbol del Poniente y piden saberes', () => {
    const llaves = GA.NODOS.filter((n) => n.llave);
    expect(llaves.map((n) => n.id).sort()).toEqual(['po_escudo', 'po_mascara', 'po_mascara_mayor', 'po_rompesellos']);
    for (const n of llaves) { expect(n.arbol).toBe('poniente'); expect(Object.keys(n.saberes ?? {}).length).toBeGreaterThan(0); }
  });
  it('miasma, daño y sellos según las llaves', () => {
    const sin: GA.ConArboles = {}, con: GA.ConArboles = { arboles: ['po_mascara', 'po_escudo', 'po_rompesellos'] };
    expect(GA.miasma(sin, 1, false)).toBe(0);
    expect(GA.miasma(sin, 3, false)).toBeGreaterThan(0);
    expect(GA.miasma(con, 3, false)).toBe(0);
    expect(GA.miasma(con, 4, true)).toBeGreaterThan(0);
    expect(GA.miasma({ arboles: ['po_mascara_mayor'] }, 4, true)).toBe(0);
    expect(GA.multDanoConfin(sin)).toBeGreaterThan(1); expect(GA.multDanoConfin(con)).toBe(1);
    expect(GA.sellosRotos(sin)).toBe(false); expect(GA.sellosRotos(con)).toBe(true);
  });
  it('renombre', () => {
    expect(GA.renombre({ nivelRey: 1, islas: 0, capitales: 0, saqueos: 0, tecnologias: 0 })).toBe(0);
    expect(GA.renombre({ nivelRey: 6, islas: 2, capitales: 1, saqueos: 4, tecnologias: 9 })).toBe(10 + 6 + 5 + 2 + 3);
  });
});
