import { describe, it, expect, afterEach, vi } from 'vitest';
import * as C from './combate';
import * as ACS from './asaltoCasa';
import * as IA from './ia';

const O = 5000, DT = 1 / 20;
afterEach(() => { vi.restoreAllMocks(); });
/** Una horda normal de 9 ya pegada al castillo, con el Rey lejos. Devuelve cuánto ha sufrido el castillo (1 = cae). */
function pelea(poner: (c: C.Combate) => void) {
  let s = 7; vi.spyOn(Math, 'random').mockImplementation(() => (s = (s * 16807) % 2147483647) / 2147483647);
  const c = C.nuevoCombate(); c.horda.proxima = 1e9; const ciudad = { x: O, y: O, radio: 30, nivel: 6, tam: 3, golpes: 0 } as Parameters<typeof ACS.golpear>[1]; poner(c);
  const T: C.TipoU[] = ['saqueador', 'bruto', 'lanzador']; for (let i = 0; i < 9; i++) C.crearUnidad(c, T[i % 3], 'horda', O + (i % 5) - 2, O + 5 + (i % 3) * 0.7, { horda: true });
  const env = { rey: { x: O + 3000, y: O }, ciudad, torres: [], cuartel: null, transitable: () => true, ahora: 0, casa: { blanco: (x: number, y: number) => ACS.blanco({ edificios: [] }, ciudad, x, y, false), golpear: (_: unknown, d: number) => { ACS.golpear({ edificios: [] }, ciudad, 'castillo', d); } } } as unknown as C.Entorno;
  for (let t = 0; t < 130 && (ciudad.golpes ?? 0) < 1 && c.unidades.some((u) => u.horda); t += DT) C.actualizarCombate(c, env, DT);
  return { c, golpes: ciudad.golpes ?? 0, anda: (seg: number) => { for (let t = 0; t < seg; t += DT) C.actualizarCombate(c, env, DT); } };
}
const pon = (c: C.Combate, n: number, r: number, vida = 1) => { const T: C.TipoU[] = ['lancero', 'rodelero', 'arquero']; for (let i = 0; i < n; i++) { const u = C.crearUnidad(c, T[i % 3], 'rey', O + Math.cos(i * 2.4) * r, O + Math.sin(i * 2.4) * r); u.vida = C.vidaMax(u) * vida; } };

describe('v0.99.529: si golpean el castillo, los que están cerca pelean por él', () => {
  it('los apostados al lado acuden y, al acabar, vuelven a su puesto', () => {
    const q = pelea((c) => { pon(c, 9, 12); for (const u of c.unidades) u.orden = { x: u.x, y: u.y }; });
    expect(q.golpes).toBeLessThan(0.3); q.anda(25);
    const m = q.c.unidades.filter((u) => u.bando === 'rey'); expect(m.length).toBeGreaterThan(0); for (const u of m) expect(Math.hypot(u.x - u.orden!.x, u.y - u.orden!.y)).toBeLessThan(2.5);
  });
  it('el Cuerpo de guardia acude desde su edificio', () => {
    expect(pelea((c) => { for (let i = 0; i < 8; i++) { const u = C.crearUnidad(c, 'guardia', 'rey', O - 17 + (i % 4), O + 17 + (i >> 2), { guardiaDe: 5 }); u.orden = { x: u.x, y: u.y }; } }).golpes).toBeLessThan(0.3);
  });
  it('los heridos, con el Rey lejos, no se van a buscarlo: defienden', () => { expect(pelea((c) => pon(c, 9, 8, 0.22)).golpes).toBeLessThan(0.5); });
  it('un defensor malherido, con el Rey fuera, se cura en su puesto en vez de irse a buscarlo', () => {
    const c = C.nuevoCombate(); c.horda.proxima = 1e9; c.orden = 'defender'; const u = C.crearUnidad(c, 'lancero', 'rey', O + 6, O), v = C.crearUnidad(c, 'lancero', 'rey', O, O + 6); u.orden = { x: u.x, y: u.y };
    for (const w of [u, v]) { w.vida = C.vidaMax(w) * 0.2; w.retira = true; }
    const env = { rey: { x: O + 3000, y: O }, ciudad: { x: O, y: O, radio: 30, nivel: 6 }, torres: [], cuartel: null, transitable: () => true, ahora: 0 } as unknown as C.Entorno;
    for (let t = 0; t < 40; t += DT) C.actualizarCombate(c, env, DT);
    expect(Math.hypot(u.x - u.orden.x, u.y - u.orden.y)).toBeLessThan(3); expect(Math.hypot(v.x - O, v.y - O)).toBeLessThan(14); for (const w of [u, v]) { expect(w.retira).toBeFalsy(); expect(w.vida).toBeGreaterThan(C.vidaMax(w) * 0.55); }
  });
  it('un puesto lejos del castillo no se abandona', () => {
    const q = pelea((c) => { pon(c, 3, 0); for (const u of c.unidades) { u.x = O + 45; u.orden = { x: u.x, y: u.y }; } });
    for (const u of q.c.unidades) if (u.bando === 'rey') expect(Math.hypot(u.x - u.orden!.x, u.y - u.orden!.y)).toBeLessThan(6);
  });
});

/** Un barrio con dos casas a `lejos` casillas al este de los puestos, `n` enemigos que las tiran, y el Rey fuera. */
function barrio(n: number, guardias: number, lejos: number, extra: (c: C.Combate) => void = () => {}, guardia = true) {
  let s = 11; vi.spyOn(Math, 'random').mockImplementation(() => (s = (s * 16807) % 2147483647) / 2147483647);
  const c = C.nuevoCombate(); c.horda.proxima = 1e9; const ciudad = { x: O, y: O, radio: 60, nivel: 6, tam: 3 } as Parameters<typeof ACS.golpear>[1], X = O + 25, Y = O - 25;
  const eds = [0, 1].map((i) => ({ id: i + 1, tipo: 'casa', x: X + lejos, y: Y + i * 4, nivel: 9, obra: 0 })) as unknown as Parameters<typeof ACS.golpear>[0]['edificios'], eco = { edificios: eds };
  for (let i = 0; i < guardias; i++) { const u = C.crearUnidad(c, 'guardia', 'rey', X - (i % 3), Y + Math.floor(i / 3), guardia ? { guardiaDe: 5 } : {}); u.orden = { x: u.x, y: u.y }; }
  for (let i = 0; i < n; i++) C.crearUnidad(c, 'saqueador', 'horda', X + lejos - 1, Y + i * 0.8, { horda: true, id: 1000 + i * 2, aguante: 6 });
  extra(c); let fuera = 0, max = 0, golpesC = 0;
  const env = { rey: { x: O + 3000, y: O }, ciudad, torres: [], cuartel: null, transitable: () => true, ahora: 0, casa: { blanco: (x: number, y: number, a: boolean) => ACS.blanco(eco, ciudad, x, y, a), golpear: (id: number | 'castillo', d: number) => { if (id === 'castillo') golpesC += d; else { const q = ACS.golpear(eco, ciudad, id, d); if (q) eco.edificios = eco.edificios.filter((b) => b !== q); } } } } as unknown as C.Entorno;
  const suyos = () => c.unidades.filter((u) => u.bando === 'rey' && u.vida > 0), aleja = (u: C.Unidad) => Math.hypot(u.x - u.orden!.x, u.y - u.orden!.y);
  const anda = (seg: number) => { for (let t = 0; t < seg; t += DT) { C.actualizarCombate(c, env, DT); fuera = suyos().filter((u) => aleja(u) > 6).length; max = Math.max(max, fuera); } };
  return { c, eco, anda, suyos, aleja, max: () => max, golpesC: () => golpesC };
}
describe('v0.99.532: si tiran edificios cerca de su puesto, acude un grupo', () => {
  it('van, los paran y vuelven a su puesto', () => {
    const q = barrio(3, 9, 15); q.anda(60); expect(q.c.unidades.some((u) => u.horda)).toBe(false); expect(q.max()).toBeGreaterThan(1);
    q.anda(25); expect(q.suyos().length).toBeGreaterThan(5); for (const u of q.suyos()) expect(q.aleja(u)).toBeLessThan(2.5);
  });
  it('por un solo enemigo no se vacía el puesto', () => { const q = barrio(1, 9, 15); q.anda(30); expect(q.max()).toBeGreaterThan(0); expect(q.max()).toBeLessThan(6); });
  it('a más de 20 casillas no van', () => { const q = barrio(3, 9, 30); q.anda(20); expect(q.max()).toBe(0); });
  it('no se les saca con un señuelo: con enemigos junto al puesto se quedan', () => {
    const q = barrio(2, 6, 15, (c) => { for (let i = 0; i < 3; i++) C.crearUnidad(c, 'bruto', 'horda', O + 18.6, O - 25 + i, { horda: true, aguante: 30, aturde: 60 } as Partial<C.Unidad>); }); q.anda(10); expect(q.max()).toBe(0);
  });
  it('no persiguen a los que se retiran', () => {
    const q = barrio(3, 9, 15); q.anda(6); expect(q.max()).toBeGreaterThan(0); for (const u of q.c.unidades) if (u.horda) { u.huye = true; u.vida = C.vidaMax(u); }
    let lejos = 0; for (let i = 0; i < 60; i++) { q.anda(0.5); lejos = Math.max(lejos, ...q.suyos().map((u) => q.aleja(u))); } expect(lejos).toBeLessThan(IA.BARRIO + IA.CORREA_BARRIO); for (const u of q.suyos()) expect(q.aleja(u)).toBeLessThan(2.5);
  });
  it('si golpean el castillo, va antes que el barrio', () => {
    const q = barrio(2, 6, 15, (c) => { for (let i = 0; i < 4; i++) C.crearUnidad(c, 'bruto', 'horda', O + i - 2, O + 5, { horda: true, aguante: 8 }); });
    q.anda(14); expect(q.golpesC()).toBeGreaterThan(0); const m = q.suyos().reduce((a, u) => a + Math.hypot(u.x - O, u.y - O), 0) / q.suyos().length; expect(m).toBeLessThan(25);
  });
  it('los que ha apostado el jugador no van a una pelea perdida; el Cuerpo de guardia sí', () => { const a = barrio(14, 3, 15, undefined, false); a.anda(8); expect(a.max()).toBe(0); vi.restoreAllMocks(); const b = barrio(14, 3, 15); b.anda(8); expect(b.max()).toBeGreaterThan(0); });
  it('el reparto: los justos y los más cercanos, y quien ya iba sigue', () => {
    const p = Array.from({ length: 8 }, (_, i) => ({ id: i, x: i, y: 0, f: 10 })), m = IA.quienAcude([{ x: -5, y: 0, f: 20 }], p);
    expect([...m.keys()].sort()).toEqual([0, 1, 2]); expect(IA.quienAcude([{ x: -5, y: 0, f: 1 }], p).size).toBe(IA.MIN_BARRIO); expect([...IA.quienAcude([{ x: -5, y: 0, f: 1 }], p.map((q) => ({ ...q, ya: q.id > 5 }))).keys()].sort()).toEqual([6, 7]);
    expect(IA.quienAcude([{ x: 100, y: 0, f: 5 }], p).size).toBe(0);
  });
});
