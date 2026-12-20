import { describe, it, expect } from 'vitest';
import { PLANTAS_ZONAS } from './vegetacionZonas';
import { PLANTAS, ITEMS, plantaEn } from './flora';
import { ESPECIES, especieEn } from '../mundo/arboles';
import { T, hayArbol } from '../mundo/mundo';
import { RECETAS_REINO } from './recetario';

describe('v0.99.347: árboles y plantas del Poniente y las Reinadas', () => {
  it('30 plantas por zona, en la flora y en el recetario, que dan ingredientes que existen', () => {
    const ids = Object.keys(PLANTAS_ZONAS);
    expect(ids.filter((i) => i.startsWith('z2p_'))).toHaveLength(30);
    expect(ids.filter((i) => i.startsWith('z3p_'))).toHaveLength(30);
    for (const id of ids) { expect(/^[a-z0-9_]+$/.test(id), id).toBe(true); expect(PLANTAS[id]).toBe(PLANTAS_ZONAS[id]); expect(ITEMS[PLANTAS[id].da[0]], id).toBeTruthy(); }
    const enRecetas = new Set(RECETAS_REINO.flatMap((r) => Object.keys(r.plantas)));
    for (const id of ids) expect(enRecetas.has(id), id).toBe(true);
  });
  it('salen en sus biomas', () => {
    for (const t of [T.ISLA_ACANTILADO, T.BOSQUE_SUMERGIDO, T.ISLA_VOLCANICA, T.BOSQUE_ARCANO, T.CRISTALES, T.CENIZA, T.BREA, T.CHATARRAL, T.CANON]) {
      const vistos = new Set<string>(); for (let r = 0; r < 1; r += 0.005) { const p = plantaEn(t, r); if (p) vistos.add(p); }
      expect([...vistos].some((p) => p.startsWith('z2p_') || p.startsWith('z3p_')), String(t)).toBe(true);
    }
  });
  it('50 árboles por zona, que se talan en sus biomas y dejan algo que existe', () => {
    expect(ESPECIES.filter((e) => e.zonaMundo === 2)).toHaveLength(50);
    expect(ESPECIES.filter((e) => e.zonaMundo === 3)).toHaveLength(50);
    expect(new Set(ESPECIES.map((e) => e.nombre)).size).toBe(ESPECIES.length);
    for (const e of ESPECIES.filter((x) => x.zonaMundo)) expect(ITEMS[e.da as keyof typeof ITEMS], e.nombre).toBeTruthy();
    for (const [t, zm] of [[T.BOSQUE_SUMERGIDO, 2], [T.ISLA_ACANTILADO, 2], [T.BOSQUE_ARCANO, 3], [T.CHATARRAL, 3]] as const) {
      let n = 0; const vistas = new Set<number>();
      for (let x = 0; x < 400; x++) for (let y = 0; y < 40; y++) if (hayArbol(t, x, y)) { n++; const e = especieEn(t, x, y); expect(ESPECIES[e].zonaMundo).toBe(zm); vistas.add(e); }
      expect(n).toBeGreaterThan(0); expect(vistas.size).toBeGreaterThan(2);
    }
  });
});
