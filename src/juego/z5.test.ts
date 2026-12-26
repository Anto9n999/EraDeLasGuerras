import { describe, it, expect } from 'vitest';
import * as Z from './z5';
describe('z5', () => {
  it('20 biomas, 100 minerales únicos, 5 por bioma', () => {
    expect(Z.BIOMAS_Z5.length).toBe(20);
    expect(Z.MINERALES.length).toBe(100);
    expect(new Set(Z.MINERALES.map((m) => m.id)).size).toBe(100);
    for (const b of Z.BIOMAS_Z5) { expect(b.minerales.length).toBe(5); expect(b.animales.length).toBeGreaterThanOrEqual(3); expect(b.monstruos.length).toBeGreaterThanOrEqual(2); expect(b.vegetacion.length).toBeGreaterThanOrEqual(2); }
  });
  it('la llave de la Z5 se consigue en la Z4: un reino rendido y materiales de sus colonias', () => {
    const z = Z.nuevoZ5(), hay = (h: number, p: number) => (m: string) => (m === 'petroleo' ? p : h);
    expect(Z.motivoPesado(z, false, true, 4, hay(99, 99))).toMatch(/rompehielos normal/);
    expect(Z.motivoPesado(z, true, true, 0, hay(99, 99))).toMatch(/reino del hielo/);
    expect(Z.motivoPesado(z, true, true, 1, hay(3, 99))).toMatch(/tienes 3/);
    expect(Z.motivoPesado(z, true, false, 1, hay(12, 10))).toMatch(/Puerto/);
    expect(Z.motivoPesado(z, true, true, 1, hay(12, 10))).toBeNull();
  });
  it('rompehielos pesado y bombas', () => {
    expect(Z.puedeCruzarHieloGrueso(1)).toBe(false); expect(Z.puedeCruzarHieloGrueso(2)).toBe(true);
    const z = Z.nuevoZ5();
    expect(Z.abrirCueva(z, 'a')).not.toBeNull();
    expect(Z.avanzarFabrica(z, 100, 0, 1)).toBe(0);
    expect(Z.avanzarFabrica(z, Z.SEG_BOMBA, 1, 1)).toBe(1);
    expect(Z.avanzarFabrica(z, Z.SEG_BOMBA, 2, 0.5)).toBe(1);
    z.bombas = 1;
    expect(Z.abrirCueva(z, 'a')).toBeNull(); expect(z.abiertas.a).toBe(true); expect(z.bombas).toBe(0);
    expect(Z.abrirCueva(z, 'a')).toBeNull(); expect(z.bombas).toBe(0);
    z.bombas = Z.MAX_BOMBAS; expect(Z.avanzarFabrica(z, 9999, 3, 1)).toBe(0);
  });
  it('ventisca', () => {
    expect(Z.faseVentisca(0)).toBe('calma');
    expect(Z.faseVentisca(Z.PERIODO_VENTISCA - 10)).toBe('ventisca');
    expect(Z.faseVentisca(Z.PERIODO_VENTISCA - 50)).toBe('aviso');
    expect(Z.empiezaVentisca(Z.PERIODO_VENTISCA - 31, Z.PERIODO_VENTISCA - 29)).toBe(true);
  });
  it('amuletos y estatuas', () => {
    const z = Z.nuevoZ5(); const m = Z.MINERALES[4];
    expect(Z.fabricarAmuleto(z, m.id, 99999)).not.toBeNull();
    z.minerales[m.id] = 300;
    expect(Z.fabricarAmuleto(z, m.id, 99999)).toBeNull();
    expect(Z.bonoAmuletos(z)[m.stat]).toBeCloseTo(0.16);
    const e = Z.ESTATUAS.find((s) => s.mineral === m.id)!;
    expect(Z.levantarEstatua(z, e.id)).toBeNull();
    expect(Z.bonoEstatuas(z)[m.stat]).toBeCloseTo(0.08);
    expect(Z.normalizarZ5(JSON.parse(JSON.stringify(z))).amuletos).toEqual([m.id]);
  });
});
import * as M from '../mundo/mundo';
describe('z5 bocas', () => {
  it('solo hay bocas en el sur, deterministas, sobre nieve', { timeout: 60000 }, () => {
    expect(Z.bocasEn(5000, 5000, 9000, 9000, M.tipoEn).length).toBe(0);
    const a = Z.bocasEn(6000, M.ALTO + 6500, 9000, M.ALTO + 9000, M.tipoEn), b = Z.bocasEn(6000, M.ALTO + 6500, 9000, M.ALTO + 9000, M.tipoEn);
    expect(a.length).toBeGreaterThan(5); expect(a).toEqual(b);
    for (const c of a) expect(c.y).toBeGreaterThanOrEqual(M.ALTO);
    expect(Z.bocaCercana(a, a[0].x + 1, a[0].y)).toBe(a[0]);
  });
});

import { codificarExplorado, decodificarExplorado } from './z5';
describe('memoria de las cuevas recorridas (v0.99.311)', () => {
  it('se guarda y se recupera igual', () => {
    const m = new Uint8Array(1000); m.fill(1, 10, 40); m.fill(1, 500, 999); m[0] = 1;
    const t = codificarExplorado(m);
    expect(Array.from(decodificarExplorado(t, 1000))).toEqual(Array.from(m));
    expect(decodificarExplorado(undefined, 5).length).toBe(5);
    expect(decodificarExplorado(codificarExplorado(new Uint8Array(50)), 50).some((v) => v)).toBe(false);
  });
});

import { filonesEn, picarFilon, filonAgotado, nuevoZ5, MS_REBROTE } from './z5';
import { tipoEn, Y_SUP } from '../mundo/mundo';
describe('filones (v0.99.312)', () => {
  it('hay filones de su bioma y se pican y rebrotan', () => {
    const fs = filonesEn(0, Y_SUP, 300, Y_SUP + 300, tipoEn);
    expect(fs.length).toBeGreaterThan(10);
    const z = nuevoZ5(), f = fs[0], t = 1_000_000;
    const r = picarFilon(z, f, t);
    expect('error' in r).toBe(false);
    expect(z.minerales[f.mineral]).toBeGreaterThanOrEqual(1);
    expect('error' in picarFilon(z, f, t + 5)).toBe(true);
    expect(filonAgotado(z, f.clave, t + MS_REBROTE + 1)).toBe(false);
  });
});

import { bonosZ5, fabricarAmuleto, quitarAmuleto, MAX_AMULETOS, levantarEstatua, ESTATUAS, MINERALES } from './z5';
describe('amuletos y estatuas suman bonos (v0.99.313)', () => {
  it('con los seis huecos llenos se puede quitar uno para poner otro (E096)', () => {
    const z = nuevoZ5(); for (const m of MINERALES) z.minerales[m.id] = 50;
    for (const m of MINERALES.slice(0, MAX_AMULETOS)) expect(fabricarAmuleto(z, m.id, 99999)).toBeNull();
    const otro = MINERALES[MAX_AMULETOS].id; expect(fabricarAmuleto(z, otro, 99999)).not.toBeNull();
    expect(quitarAmuleto(z, MINERALES[0].id)).toBe(true); expect(quitarAmuleto(z, MINERALES[0].id)).toBe(false);
    expect(fabricarAmuleto(z, otro, 99999)).toBeNull(); expect(z.amuletos).not.toContain(MINERALES[0].id);
  });
  it('un amuleto y una estatua suben su estadistica', () => {
    const z = nuevoZ5(), m = MINERALES[4], e = ESTATUAS[0];
    z.minerales[m.id] = 20; z.minerales[e.mineral] = (z.minerales[e.mineral] ?? 0) + 400;
    expect(fabricarAmuleto(z, m.id, 99999)).toBeNull();
    expect(levantarEstatua(z, e.id)).toBeNull();
    const b = bonosZ5(z);
    expect(Object.values(b).reduce((a, n) => a + n, 0)).toBeGreaterThan(0.1);
  });
});
describe('v0.99.330: lo explorado de otro mapa de cuevas se olvida', () => {
  it('solo se conserva con la misma versión del mapa', async () => {
    const Z = await import('./z5');
    expect(Z.normalizarZ5({ explorado: 'abc', mapa: Z.MAPA_SUBT }).explorado).toBe('abc');
    expect(Z.normalizarZ5({ explorado: 'abc' }).explorado).toBeUndefined();
    expect(Z.normalizarZ5({ explorado: 'abc', mapa: 1 }).explorado).toBeUndefined();
  });
});
describe('v0.99.496 (H039): la tropa baja con el Rey', () => {
  const u = (x: number, o = {}) => ({ x, y: 0, bando: 'rey', vida: 10, ...o });
  it('van los que le siguen y están cerca; los de atrás se cuentan y los que tienen orden se quedan', () => {
    const g = Z.grupoBoca([u(2), u(10), u(40), u(3, { orden: { x: 0, y: 0 } }), u(1, { bando: 'horda' }), u(400)], { x: 0, y: 0 });
    expect(g.van.length).toBe(2); expect(g.total).toBe(3); expect(Z.textoGrupo(2, 3, 'Baja')).toBe('Bajan 2 de 3: el otro está lejos'); expect(Z.textoGrupo(35, 35, 'Sube')).toContain('contigo tus 35');
  });
  it('salen en suelo unido con el Rey, uno por casilla, y si no hay sitio salen menos', () => {
    const sala = (x: number, y: number) => x >= 0 && x < 5 && y >= 0 && y < 4;
    const l = Z.sitiosGrupo(2.5, 1.5, 40, sala, () => 0); expect(l.length).toBe(19); expect(new Set(l.map((q) => q.x + ',' + q.y)).size).toBe(19); expect(l.every((q) => sala(Math.floor(q.x), Math.floor(q.y)))).toBe(true);
  });
  it('desde las 20 escaleras se sale andando: el rellano no es un hoyo', async () => {
    const M = await import('../mundo/mundo'), SB = await import('../mundo/subterraneo'), pisa = (x: number, y: number) => M.VELOCIDAD[M.tipoEn(x, y)] > 0;
    for (const e of SB.subterraneo(M.SEMILLA).entradas) {
      expect(M.tipoEn(e.x, M.Y_SUP + e.y - 1)).toBe(M.T.SALIDA_SUBT); expect(Z.sitiosGrupo(e.x, M.Y_SUP + e.y, 40, pisa, M.nivelEn).length).toBe(40);
      const v = new Set<string>(), c: [number, number][] = [[Math.floor(e.x), M.Y_SUP + Math.floor(e.y)]]; v.add(c[0].join());
      for (let i = 0; i < c.length && c.length < 3000; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = c[i][0] + a, y = c[i][1] + b, k = x + ',' + y; if (!v.has(k) && pisa(x, y)) { v.add(k); c.push([x, y]); } }
      expect(c.length).toBeGreaterThanOrEqual(3000);
    }
  }, 60000);
});
