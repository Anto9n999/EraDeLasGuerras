import { describe, it, expect } from 'vitest';
import * as IF from './infiltrados';
import * as NC from './nocturnos';
import * as C from './combate';

describe('v0.99.68 infiltrados', () => {
  it('cinco infiltrados en el bestiario, cada uno con su remedio y su unidad', () => {
    expect(IF.ORDEN_INF.length).toBe(5);
    for (const t of IF.ORDEN_INF) { expect(NC.NOCTURNOS[t].contra).toContain(IF.INFILTRADOS[t].remedio.nombre); expect(C.DEFU[t].vida).toBeGreaterThan(0); }
    expect(new Set(IF.ORDEN_INF.map((t) => IF.INFILTRADOS[t].remedio.nombre)).size).toBe(5);
  });
  it('solo entran por donde pueden y desde su día', () => {
    const n = NC.nuevaNoche(), siempre = () => 0;
    const r = IF.nocheInfiltrados(n, 4, { mercado: true, aserradero: true, guardias: 0 }, siempre);
    expect(r.llegan).toEqual([]);
    const r2 = IF.nocheInfiltrados(NC.nuevaNoche(), 30, { mercado: false, aserradero: false, guardias: 0 }, () => 0.01);
    expect(r2.llegan).toEqual(['ahogapozos', 'usurpador']);
  });
  it('con su remedio se descubren; sin él hacen su daño', () => {
    const n = NC.nuevaNoche(); n.inf = { mimocofre: 2 }; n.rem = { mimocofre: 1 };
    const r = IF.nocheInfiltrados(n, 1, { mercado: false, aserradero: false, guardias: 0 }, () => 0.5);
    expect(r.fuera).toEqual(['mimocofre', 'mimocofre']); expect(n.rem.mimocofre).toBe(0);
    const d = IF.dano({ mimocofre: 1, sosias: 1, carcoma: 1, ahogapozos: 1, usurpador: 1 }, { oro: 1000, madera: 1000, comida: 1000 });
    expect(d).toMatchObject({ oro: 130, madera: 120, comida: 100, vecinos: 3, guardias: 1, extra: { lamesombras: 4, trepatejados: 1 } });
  });
});
