import { describe, it, expect } from 'vitest';
import * as OF from './ofrendas';
import * as MI from './minerales';
import * as CU from './cuevas';

describe('v0.92 ofrendas del castillo', () => {
  it('entre todas piden cada uno de los 100 minerales exactamente una vez', () => {
    const mins = Object.values(OF.OFRENDAS).flatMap((o) => o.minerales.map(([m]) => m));
    const comp = MI.IDS_MINERALES.filter((i) => !MI.MINERALES[i].zona).length;
    expect(mins.length).toBe(comp);
    expect(new Set(mins).size).toBe(comp);
  });
  it('lo común primero, lo de las cuevas al final, y nunca un mineral sin el pico ya fabricable', () => {
    expect(OF.OFRENDAS[2].minerales.every(([m]) => MI.MINERALES[m].tier === 0)).toBe(true);
    expect(OF.OFRENDAS[15].minerales.every(([m]) => MI.MINERALES[m].tier === 9)).toBe(true);
    for (let n = 3; n <= 15; n++) for (const [m] of OF.OFRENDAS[n].minerales)
      for (const r of MI.PICOS[MI.MINERALES[m].tier].receta) expect(OF.nivelQuePideMineral(r.mineral!, 1)!).toBeLessThanOrEqual(n);
  });
  it('dice dónde buscar lo que falta', () => {
    const eq = MI.nuevoEquipo(); expect(OF.dondeBuscar(OF.falta(2, eq))).toContain('cerca'); expect(OF.dondeBuscar(OF.falta(4, eq))).toContain('cuevas');
    expect(OF.dondeBuscar(OF.falta(15, eq))).toContain('profundidad'); expect(OF.dondeBuscar({ minerales: [] })).toBe('');
  });
  it('falta() y entregar(): los minerales se gastan', () => {
    const eq = MI.nuevoEquipo();
    expect(OF.completa(OF.falta(2, eq))).toBe(false);
    for (const [m, n] of OF.OFRENDAS[2].minerales) MI.dar(eq, m, n + 1);
    expect(OF.completa(OF.falta(2, eq))).toBe(true);
    OF.entregar(2, eq);
    expect(OF.OFRENDAS[2].minerales.every(([m]) => MI.tiene(eq, m) === 1)).toBe(true);
  });
  it('v0.99.523: los primeros castillos piden pocos tipos y solo se compran algunos, los que no hay cerca', () => {
    for (const n of [2, 3, 4]) expect(OF.OFRENDAS[n].minerales.length).toBeLessThanOrEqual(5);
    expect(OF.OFRENDAS[15].minerales.length).toBeGreaterThan(7);
    const eq = MI.nuevoEquipo(), nada = new Set<string>(), c = (n: number, cerca = nada) => OF.compra(OF.falta(n, eq), OF.vendibles(n, cerca)), a = c(3), b = c(6); expect(a.oro).toBeGreaterThan(100); expect(a.oro).toBeLessThan(2500); expect(b.oro).toBeGreaterThan(a.oro);
    for (let n = 2; n <= 15; n++) expect(OF.vendibles(n, nada).length, String(n)).toBeLessThanOrEqual(OF.OFRENDAS[n].minerales.length / 2);
    const todos = new Set(OF.OFRENDAS[3].minerales.map(([m]) => m)); expect(c(3, todos).ids).toEqual([]); todos.delete(OF.OFRENDAS[3].minerales[0][0]); expect(c(3, todos).ids.map((q) => q[0])).toEqual([OF.OFRENDAS[3].minerales[0][0]]);
    for (const [id, n] of a.ids) MI.dar(eq, id, n); expect(OF.completa(OF.falta(3, eq))).toBe(false); expect(c(3).ids).toEqual([]); expect(c(15).ids).toEqual([]); // comprados esos, el resto hay que buscarlo
  });
  it('v0.99.462: la cueva de al lado siempre lleva lo que pide el castillo 3', () => {
    const pide = OF.OFRENDAS[3].minerales.map(([m]) => m);
    for (let k = 1; k < 5; k++) { const m = CU.generar({ clave: 'q' + k, x: 8000, y: 8000, prof: 1, semilla: k * 991 }, pide), v = Object.values(m.mena); for (const id of pide) expect(v.filter((x) => x === id).length).toBeGreaterThanOrEqual(3); expect(Object.keys(m.mena).length).toBe(Object.keys(CU.generar({ clave: 'q' + k, x: 8000, y: 8000, prof: 1, semilla: k * 991 }).mena).length); }
  });
});
describe('v0.99.500: dónde está lo que falta', () => {
  it('una veta por mineral, primero la ya vista, ordenadas por distancia', () => {
    const f = { minerales: [['a', 0, 5], ['b', 0, 5], ['z', 0, 5]] as [string, number, number][] }, v = [{ kind: 'a', x: 10, y: 0 }, { kind: 'a', x: 50, y: 0 }, { kind: 'b', x: 30, y: 0 }];
    const r = OF.vetasQueFaltan(f, v, { x: 0, y: 0 }, (x) => x === 50); expect(r.map((q) => [q.id, q.d, q.visto])).toEqual([['b', 30, false], ['a', 50, true]]);
  });
});

describe('el pico que hace falta para la ofrenda (v0.99.501, H067)', () => {
  const eq = (minerales: Record<string, number>, picos: Record<number, number>) => ({ ...MI.normalizarEquipo(undefined), minerales, picos }) as MI.Equipo;
  it('el castillo 6 pide pico de bronce, y el 5 avisa de guardar el cobre y el estaño', () => {
    expect(OF.picoQueFalta(6, eq({}, { 1: 50 }))?.id).toBe('pico_bronce'); expect(OF.picoQueFalta(6, eq({}, { 2: 50 }))).toBeNull(); expect(OF.picoQueFalta(6, eq({}, { 0: 5 }))?.id).toBe('pico_piedra');
    const todo = Object.fromEntries(OF.OFRENDAS[5].minerales); expect(OF.guardaPico(5, eq({ ...todo }, { 1: 50 }))?.id).toBe('pico_bronce');
    expect(OF.guardaPico(5, eq({ ...todo }, { 2: 50 }))).toBeNull(); expect(OF.guardaPico(5, eq({ ...todo, cobre_nativo: 9, estano: 7 }, { 1: 50 }))).toBeNull();
  });
  it('con la ofrenda reunida no pide pico, y todos los picos se pueden ir haciendo en orden', () => {
    for (let n = 2; n <= 15; n++) { expect(OF.picoQueFalta(n, eq(Object.fromEntries(OF.OFRENDAS[n].minerales), {})), String(n)).toBeNull(); OF.guardaPico(n, eq({}, {})); }
    for (const p of MI.PICOS) for (const r of p.receta) expect(MI.MINERALES[r.mineral!].tier, p.id).toBeLessThan(p.nivel);
  });
});
