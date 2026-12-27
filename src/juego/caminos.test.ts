import { describe, it, expect } from 'vitest';
import * as K from './caminos';
import type { Edificio, TipoEd } from './economia';

const castillo = { x: 0, y: 0, w: 3, h: 3 };
let id = 1;
const ed = (tipo: TipoEd, x: number, y: number, nivel = 1): Edificio => ({ id: id++, tipo, x, y, nivel, obra: 0, obraTotal: 1, factor: 1 });
/** Camino recto de (x0,y) a (x1,y). */
const linea = (s: Set<number>, x0: number, x1: number, y: number) => { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) s.add(K.clave(x, y)); };
/** cuatro talleres con 40 personas cada uno: eso sí es mucha gente para una calle */
const llenos = () => [ed('mina', 10, 2, 3), ed('mina', 14, 2, 3), ed('cantera', 18, 2, 3), ed('aserradero', 22, 2, 3)].map((b) => ({ ...b, asig: 40 }));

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
    const eds = llenos();
    const a = K.analizar(s, castillo, eds, 1);
    expect(a.atascos.size).toBeGreaterThan(0);
    expect(Math.min(...eds.map((e) => a.vial.get(e.id)!))).toBeLessThan(K.BONO_CONECTADO);
  });
  it('H076: dice qué casilla frena, si es la puerta del castillo y cómo se arregla', () => {
    const s = new Set<number>(); linea(s, 3, 30, 1); const eds = llenos(), a = K.analizar(s, castillo, eds, 1);
    expect(a.tapon?.puerta).toBe(true); expect(a.atascos.has(a.tapon!.clave)).toBe(true); for (const e of eds) expect(a.peor!.has(e.id)).toBe(true);
    expect(K.remedio(true, false, 1)).not.toContain('calzada'); expect(K.remedio(true, false, 2)).toContain('pon calzada ahí o abre otra entrada'); expect(K.remedio(true, true, 3)).not.toContain('calzada'); expect(K.analizar(s, castillo, [], 1).tapon).toBeUndefined();
  });
  it('H076: en las dos primeras eras el atasco se come la ventaja de la calle, no media producción; luego pesa cada vez más', () => {
    const s = new Set<number>(); linea(s, 3, 60, 1); const eds = Array.from({ length: 12 }, (_, i) => ed('mina', 6 + i * 4, 2, 5)), peor = (era: number) => { const a = K.analizar(s, castillo, eds, era), c = eds[0]; return a.vial.get(c.id)!; };
    expect(peor(1)).toBeGreaterThanOrEqual(1); expect(peor(2)).toBeGreaterThan(0.89); expect(peor(2)).toBeLessThan(K.BONO_CONECTADO); for (let e = 2; e <= 5; e++) expect(K.sueloAtasco(e)).toBeLessThan(K.sueloAtasco(e - 1)); expect(K.sueloAtasco(5)).toBe(0.45);
    const a = K.analizar(s, castillo, eds, 3); for (const b of eds) b.vial = a.vial.get(b.id); expect(K.ciudadAtascada(a, eds)).toBe(true); expect(K.ciudadAtascada(K.analizar(s, castillo, eds.slice(0, 1), 5), eds.slice(0, 1))).toBe(false);
  });
  it('un camino alternativo reparte el tráfico', () => {
    const s = new Set<number>();
    linea(s, 3, 30, 1);
    const eds = llenos();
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
  it('v0.99.520: sin gente no hay atasco, por muchos puestos que haya', () => {
    const s = new Set<number>(); linea(s, 3, 90, 1);
    const eds = Array.from({ length: 20 }, (_, i) => ({ ...ed('mina', 6 + i * 4, 2, 5), asig: 0 })), a = K.analizar(s, castillo, [...eds, ...Array.from({ length: 20 }, (_, i) => ed('casa', 6 + i * 4, -1, 3))], 1);
    expect(a.atascos.size).toBe(0); expect(a.carga.size).toBe(0); expect(a.tapon).toBeUndefined();
  });
  it('v0.99.520: una ciudad pequeña no se atasca ni con todos por la misma calle', () => {
    const s = new Set<number>(); linea(s, 3, 60, 1);
    for (const gente of [5, 20, 40]) for (const era of [1, 2, 5]) expect(K.analizar(s, castillo, [{ ...ed('mina', 10, 2, 5), asig: gente }], era).atascos.size, gente + ' en era ' + era).toBe(0);
    expect(K.holgura(0)).toBe(4); expect(K.holgura(K.GENTE_HOLGADA)).toBe(1); expect(K.holgura(900)).toBe(1);
  });
  it('v0.99.520: cada uno va de su casa al trabajo, no al castillo', () => {
    const s = new Set<number>(); linea(s, 3, 60, 1);
    const casa = ed('casa', 40, 2), torre = { ...ed('biblioteca', 50, 2), asig: 8 }, a = K.analizar(s, castillo, [casa, torre], 1);
    expect(a.carga.get(K.clave(46, 1))).toBe(8); expect(a.carga.get(K.clave(10, 1)) ?? 0).toBe(0); // junto al castillo no pasa nadie
  });
  it('v0.99.520: estar lejos no es estar atascado, y la gente de las colonias no llena las calles', () => {
    const s = new Set<number>(); linea(s, 3, 60, 1);
    const g = { ...ed('granja', 61, 0), asig: 2 }, a = K.analizar(s, castillo, [g], 1);
    expect(a.vial.get(g.id)!).toBeLessThan(K.BONO_CONECTADO); expect(a.peor!.has(g.id)).toBe(false); expect(K.resumen(a, [g])).toMatchObject({ atascos: 0, frenados: 0 });
    expect(K.viajeros({ ...g, colonia: 1, asig: 50 })).toBe(0);
  });
});
