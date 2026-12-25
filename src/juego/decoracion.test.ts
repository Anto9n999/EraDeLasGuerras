import { describe, it, expect } from 'vitest';
import * as D from './decoracion';
import { planta, puntos, SUELO } from './escenasCastillo';

const ctx = (o: Partial<D.CtxDeco> = {}): D.CtxDeco => ({ era: 1, jefes: 0, capturas: 0, tesoros: 0, ruinas: 0, reinas: 0, dragones: 0, reinosHielo: 0, barcos: 0, historias: 0, hordas: 0, ...o });
const pl = planta('castillo');
const libreSuelo = () => { const r = D.reservadas(pl); for (let k = 0; k < pl.t.length; k++) if (pl.t[k] === SUELO && !r.has(k)) return { x: k % pl.w, y: Math.floor(k / pl.w) }; throw new Error('sin sitio'); };

describe('decoración del salón del trono', () => {
  it('los muebles se ganan jugando', () => {
    expect(D.libres(D.nuevaDeco(), ctx()).estatua).toBe(0);
    expect(D.libres(D.nuevaDeco(), ctx({ era: 3 })).estatua).toBe(1);
    expect(D.libres(D.nuevaDeco(), ctx({ capturas: 12 })).trofeo_bestia).toBe(2);
    expect(D.libres(D.nuevaDeco(), ctx()).maceta).toBe(3);
  });
  it('los puntos de las escenas y sus vecinas quedan reservados', () => {
    const r = D.reservadas(pl);
    for (const p of Object.values(puntos('castillo'))) expect(r.has(Math.floor(p.y) * pl.w + Math.floor(p.x))).toBe(true);
    expect(D.conectado(pl, new Set())).toBe(true);
  });
  it('poner y quitar', () => {
    const e = D.nuevaDeco(), { x, y } = libreSuelo();
    expect(D.poner(e, ctx(), pl, 'estatua', x, y)).toMatch(/No te quedan/);
    expect(D.poner(e, ctx(), pl, 'maceta', x, y)).toBeNull();
    expect(D.poner(e, ctx(), pl, 'maceta', x, y)).toMatch(/Ya hay/);
    expect(D.libres(e, ctx()).maceta).toBe(2);
    const pt = puntos('castillo').trono;
    expect(D.poner(e, ctx(), pl, 'maceta', Math.floor(pt.x), Math.floor(pt.y) + 1)).not.toBeNull();
    expect(D.quitar(e, x, y)).toBe('maceta');
    expect(e.piezas.length).toBe(0);
  });
  it('nunca tapa el paso: llenar todo deja camino', () => {
    const e = D.nuevaDeco(), c = ctx({ era: 5, capturas: 99, jefes: 99, reinas: 9, historias: 9, hordas: 99, tesoros: 9, dragones: 1, reinosHielo: 2, barcos: 1 });
    for (let k = 0; k < pl.t.length; k++) for (const id of D.IDS_MUEBLE) if (D.poner(e, c, pl, id, k % pl.w, Math.floor(k / pl.w)) === null) break;
    expect(e.piezas.length).toBeGreaterThan(5);
    expect(D.conectado(pl, new Set(e.piezas.map((p) => p.y * pl.w + p.x)))).toBe(true);
  });
  it('normaliza partidas viejas', () => {
    expect(D.normalizarDeco(undefined).piezas).toEqual([]);
    expect(D.normalizarDeco({ piezas: [{ id: 'nada' as never, x: 1, y: 1 }, { id: 'maceta', x: 2, y: 2 }] }).piezas.length).toBe(1);
  });
});
it('un mueble puesto se puede girar y sigue girado al leerlo', () => {
  const e = D.normalizarDeco({ piezas: [{ id: 'alfombra', x: 3, y: 3 }, { id: 'maceta', x: 3, y: 3 }] });
  expect(D.girar(e, 9, 9)).toBe(false); expect(D.girar(e, 3, 3)).toBe(true); expect(e.piezas.map((p) => p.e)).toEqual([undefined, 1]);
  expect(D.normalizarDeco(JSON.parse(JSON.stringify(e))).piezas[1].e).toBe(1); D.girar(e, 3, 3); expect(e.piezas[1].e).toBeUndefined();
});
