import { describe, it, expect } from 'vitest';
import * as K from './caminos';
import type { Edificio, TipoEd } from './economia';

const castillo = { x: 0, y: 0, w: 3, h: 3 };
let id = 1;
const ed = (tipo: TipoEd, x: number, y: number, nivel = 1): Edificio => ({ id: id++, tipo, x, y, nivel, obra: 0, obraTotal: 1, factor: 1 });
/** Camino recto de (x0,y) a (x1,y). */
const linea = (s: Set<number>, x0: number, x1: number, y: number) => { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) s.add(K.clave(x, y)); };

describe('caminos', () => {
  it('sin camino el edificio queda aislado; con camino, conectado y con bono', () => {
    const g = ed('granja', 10, 0);
    expect(K.analizar(new Set(), castillo, [g], 1).vial.get(g.id)).toBe(K.CASTIGO_AISLADO);
    const s = new Set<number>();
    linea(s, 3, 9, 1);
    const a = K.analizar(s, castillo, [g], 1);
    expect(a.vial.get(g.id)).toBe(K.BONO_CONECTADO);
    expect(a.rutas.get(g.id)!.length).toBe(7);
  });
  it('pegado al castillo cuenta como conectado', () => {
    const g = ed('granja', 3, 0);
    expect(K.analizar(new Set(), castillo, [g], 1).vial.get(g.id)).toBe(K.BONO_CONECTADO);
  });
  it('mucho tráfico por un solo camino lo atasca y baja la producción', () => {
    const s = new Set<number>();
    linea(s, 3, 30, 1);
    const eds = [ed('mina', 10, 2, 3), ed('mina', 14, 2, 3), ed('cantera', 18, 2, 3), ed('aserradero', 22, 2, 3)];
    const a = K.analizar(s, castillo, eds, 1);
    expect(a.atascos.size).toBeGreaterThan(0);
    expect(Math.min(...eds.map((e) => a.vial.get(e.id)!))).toBeLessThan(K.BONO_CONECTADO);
  });
  it('un camino alternativo reparte el tráfico', () => {
    const s = new Set<number>();
    linea(s, 3, 30, 1);
    const eds = [ed('mina', 10, 2, 3), ed('mina', 14, 2, 3), ed('cantera', 18, 2, 3), ed('aserradero', 22, 2, 3)];
    const pico = (a: K.Analisis) => Math.max(...a.carga.values());
    const antes = pico(K.analizar(s, castillo, eds, 1));
    // segunda vía por arriba (y = -1), unida a la primera en varios puntos
    linea(s, 1, 30, -1);
    for (const x of [8, 13, 17, 21, 25]) s.add(K.clave(x, 0));
    const despues = pico(K.analizar(s, castillo, eds, 1));
    expect(despues).toBeLessThan(antes);
  });
  it('los caminos de piedra (era 2) aguantan el doble', () => {
    expect(K.capacidadCamino(2)).toBe(2 * K.capacidadCamino(1));
  });
});
