import { describe, it, expect } from 'vitest';
import * as M from '../mundo/mundo';
import { ARBOLES, IDS_ARBOLES, candidatas, especieEn } from './arboles';

describe('50 árboles por bioma (v1.9.7)', () => {
  it('hay 50 especies: 35 reales y 15 de fantasía, con nombres distintos', () => {
    expect(IDS_ARBOLES).toHaveLength(50);
    expect(IDS_ARBOLES.filter((i) => ARBOLES[i].fantasia)).toHaveLength(15);
    expect(new Set(IDS_ARBOLES.map((i) => ARBOLES[i].nombre)).size).toBe(50);
  });
  it('todo bioma con árboles tiene especies a cualquier altura', () => {
    for (const t of Object.keys(M.FRAC_ARBOL).map(Number))
      for (let n = 0; n <= 6; n++) expect(candidatas(t, n).length, `bioma ${t} nivel ${n}`).toBeGreaterThan(0);
  });
  it('cada especie crece en algún sitio y los datos son sensatos', () => {
    for (const id of IDS_ARBOLES) {
      const d = ARBOLES[id];
      expect(d.biomas.length, id).toBeGreaterThan(0);
      expect(d.nivel[0], id).toBeLessThanOrEqual(d.nivel[1]);
      expect(d.alto, id).toBeGreaterThan(1.2);
      expect(d.madera, id).toBeGreaterThan(0);
      expect(d.c1).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
  it('la especie de una casilla es fija y respeta el bioma', () => {
    for (let i = 0; i < 200; i++) {
      const x = 7000 + i * 3, y = 9000 + i * 5, e = especieEn(M.T.BOSQUE, 1, x, y)!;
      expect(especieEn(M.T.BOSQUE, 1, x, y)).toBe(e);
      expect(ARBOLES[e].biomas).toContain(M.T.BOSQUE);
    }
  });
  it('en un mismo bioma salen varias especies, con rodales', () => {
    const vistos = new Set<string>();
    for (let i = 0; i < 3000; i++) vistos.add(especieEn(M.T.BOSQUE, 1, 5000 + (i % 60) * 7, 5000 + Math.floor(i / 60) * 7)!);
    expect(vistos.size).toBeGreaterThan(5);
  });
  it('las especies raras son más difíciles de ver que las comunes', () => {
    let roble = 0, ent = 0;
    for (let i = 0; i < 6000; i++) { const e = especieEn(M.T.BOSQUE, 1, 3000 + (i % 80) * 53, 3000 + Math.floor(i / 80) * 47); if (e === 'roble') roble++; if (e === 'ent') ent++; }
    expect(roble).toBeGreaterThan(ent * 5);
  });
  it('un tocón no es un árbol', () => {
    let x = 7000; while (!M.hayArbol(M.tipoEn(x, 9500), x, 9500)) x++;
    expect(M.talar(x, 9500, 5)).toBe(true);
    expect(M.hayArbol(M.tipoEn(x, 9500), x, 9500)).toBe(false);
  });
});
