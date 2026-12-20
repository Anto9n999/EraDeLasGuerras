import { describe, it, expect } from 'vitest';
import * as F from './fauna';
import { T } from '../mundo/mundo';

describe('fauna', () => {
  it('hay mucha variedad: animales de granja, salvajes de cada bioma y de mar', () => {
    expect(F.IDS_FAUNA.length).toBeGreaterThanOrEqual(60);
    expect(F.ANIMALES_GRANJA.length).toBe(12);
    for (const t of [T.PRADERA, T.BOSQUE, T.SELVA, T.SABANA, T.DESIERTO, T.COLINA, T.MONTANA, T.TUNDRA, T.CIENAGA, T.VOLCAN, T.ARENA, T.LAGO, T.RIO, T.COSTA, T.PROFUNDO]) {
      const hay = F.SALVAJES.filter((id) => F.FAUNA[id].terreno.includes(t));
      expect(hay.length, 'terreno ' + t).toBeGreaterThanOrEqual(2);
    }
  });
  it('todo animal de granja produce algo o defiende', () => {
    for (const id of F.ANIMALES_GRANJA) expect(F.PRODUCE_GRANJA[id], id).toBeTruthy();
  });
  it('el número de animales sube con el nivel y la era, con tope', () => {
    expect(F.numAnimales(1, 1)).toBe(2);
    expect(F.numAnimales(3, 3)).toBe(8);
    expect(F.numAnimales(9, 5)).toBe(F.MAX_ANIMALES_GRANJA);
    const a = F.animalesDe(7, 3, 2);
    expect(a).toHaveLength(F.numAnimales(3, 2));
    expect(new Set(a).size).toBe(a.length);
    expect(F.animalesDe(7, 3, 2)).toEqual(a); // estable
  });
  it('la ganadería suma comida, oro y defensa', () => {
    const g0 = F.ganaderia([], 1);
    expect(g0).toEqual({ comida: 0, oro: 0, defensa: 0, animales: 0 });
    const g = F.ganaderia([{ id: 1, nivel: 3 }, { id: 2, nivel: 3 }], 3);
    expect(g.animales).toBe(16);
    expect(g.comida).toBeGreaterThan(5);
    expect(g.comida).toBeLessThan(40);
  });
  it('el paseo es continuo y se queda cerca de casa', () => {
    let ant = F.paseo(10, 10, 5, 0, 2);
    for (let s = 1; s < 300; s++) {
      const p = F.paseo(10, 10, 5, s * 1000, 2);
      expect(Math.hypot(p.x - 10, p.y - 10)).toBeLessThanOrEqual(2 * 1.26);
      expect(Math.hypot(p.x - ant.x, p.y - ant.y)).toBeLessThan(1.5);
      ant = p;
    }
  });
  it('la fauna salvaje es determinista, respeta el terreno y se puede cazar y reaparece', () => {
    const tipoEn = () => T.SABANA;
    const a = F.salvajesEn(0, 0, 200, 200, tipoEn);
    expect(a.length).toBeGreaterThan(50);
    expect(F.salvajesEn(0, 0, 200, 200, tipoEn)).toEqual(a);
    for (const s of a) expect(F.FAUNA[s.id].terreno).toContain(T.SABANA);
    expect(new Set(a.map((s) => s.id)).size).toBeGreaterThanOrEqual(5); // variedad en un mismo bioma
    const cazados = new Map([[a[0].clave, 1000]]);
    expect(F.salvajesEn(0, 0, 200, 200, tipoEn, cazados, 500).find((s) => s.clave === a[0].clave)).toBeUndefined();
    expect(F.salvajesEn(0, 0, 200, 200, tipoEn, cazados, 2000).find((s) => s.clave === a[0].clave)).toBeDefined();
  });
  it('los animales asustadizos se apartan del Rey y los demás no', () => {
    const h = F.huida(10, 10, 8, 10, true);
    expect(h.dx).toBeGreaterThan(0);
    expect(h.dy).toBeCloseTo(0);
    expect(F.huida(10, 10, 30, 10, true)).toEqual({ dx: 0, dy: 0 });
    expect(F.huida(10, 10, 8, 10, false)).toEqual({ dx: 0, dy: 0 });
  });
});

import { intencion, FIERAS, esPresa, IDS_FAUNA, type IdFauna } from './fauna';
describe('ecología', () => {
  const fiera = [...FIERAS][0] as IdFauna, presa = IDS_FAUNA.find((i) => esPresa(i)) as IdFauna;
  it('el herbívoro huye de la fiera cercana y la fiera acecha a la presa', () => {
    const p = { id: presa, x: 0, y: 0, dom: false }, f = { id: fiera, x: 3, y: 0, dom: false };
    expect(intencion(p, [p, f])?.tipo).toBe('huir');
    expect(intencion(f, [p, f])?.tipo).toBe('acechar');
  });
  it('lejos o domados no pasa nada', () => {
    const p = { id: presa, x: 0, y: 0, dom: false };
    expect(intencion(p, [p, { id: fiera, x: 30, y: 0, dom: false }])).toBeNull();
    expect(intencion(p, [p, { id: fiera, x: 2, y: 0, dom: true }])).toBeNull();
    expect(intencion({ ...p, dom: true }, [{ id: fiera, x: 2, y: 0, dom: false }])).toBeNull();
  });
});

import { danoMordisco, FAUNA, vidaFauna } from './fauna';
describe('mordisco', () => {
  it('las fieras grandes matan a una presa pequeña en pocos bocados', () => {
    const fiera = [...FIERAS].sort((a, b) => FAUNA[b].tam - FAUNA[a].tam)[0] as IdFauna;
    const presa = IDS_FAUNA.filter((i) => esPresa(i)).sort((a, b) => FAUNA[a].tam - FAUNA[b].tam)[0] as IdFauna;
    expect(Math.ceil(vidaFauna(presa) / danoMordisco(fiera))).toBeLessThanOrEqual(3);
  });
});
