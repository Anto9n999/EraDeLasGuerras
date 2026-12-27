import { describe, it, expect } from 'vitest';
import * as K from './caminos';
import type { Edificio, TipoEd } from './economia';

const castillo = { x: 0, y: 0, w: 3, h: 3 };
let id = 1;
const ed = (tipo: TipoEd, x: number, y: number, nivel = 1): Edificio => ({ id: id++, tipo, x, y, nivel, obra: 0, obraTotal: 1, factor: 1 });
const linea = (s: Set<number>, x0: number, x1: number, y: number) => { for (let x = x0; x <= x1; x++) s.add(K.clave(x, y)); };

describe('gestión de carreteras (v0.73)', () => {
  it('una calzada principal aguanta el tráfico que atasca un camino', () => {
    const s = new Set<number>(); linea(s, 3, 30, 1);
    const eds = [ed('mina', 10, 2, 3), ed('mina', 14, 2, 3), ed('cantera', 18, 2, 3), ed('aserradero', 22, 2, 3)].map((b) => ({ ...b, asig: 20 }));
    const sin = K.analizar(s, castillo, eds, 1);
    const con = K.analizar(s, castillo, eds, 1, new Set(s));
    expect(sin.atascos.size).toBeGreaterThan(0);
    expect(con.atascos.size).toBeLessThan(sin.atascos.size);
    expect(K.resumen(con, eds).media).toBeGreaterThan(K.resumen(sin, eds).media);
  });
  it('las rutas muy largas rinden menos; la calzada las acorta', () => {
    const s = new Set<number>(); linea(s, 3, 60, 1);
    const g = ed('granja', 61, 0);
    const v = K.analizar(s, castillo, [g], 1).vial.get(g.id)!;
    expect(v).toBeLessThan(K.BONO_CONECTADO);
    expect(v).toBeGreaterThanOrEqual(K.BONO_CONECTADO * K.MIN_DIST);
    expect(K.analizar(s, castillo, [g], 1, new Set(s)).vial.get(g.id)!).toBeGreaterThan(v);
  });
  it('los que van en transporte público no llenan el camino', () => {
    const s = new Set<number>(); linea(s, 3, 30, 1);
    const m = ed('mina', 10, 2, 3);
    const a = K.analizar(s, castillo, [m], 1), b = K.analizar(s, castillo, [m], 1, new Set(), new Map([[m.id, 99]]));
    expect(b.carga.get(K.clave(5, 1)) ?? 0).toBeLessThan(a.carga.get(K.clave(5, 1))!);
  });
});
