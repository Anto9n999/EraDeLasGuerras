import { describe, expect, it } from 'vitest';
import { ESPECIES, esCaduco, especieEn, especiesDeZona, type Zona } from './arboles';
import { T, hayArbol } from './mundo';

describe('Árboles', () => {
  it('hay 150 especies (100 + 50 variedades) con nombres distintos y colores válidos', () => {
    expect(ESPECIES.length).toBe(250); // v0.99.347: + 50 del Poniente y 50 de las Reinadas
    expect(new Set(ESPECIES.map((e) => e.nombre)).size).toBe(250);
    for (const e of ESPECIES) for (const c of [e.hoja, e.tronco, e.acento ?? '#000000']) expect(c).toMatch(/^#[0-9a-f]{6}$/);
  });
  it('las caducas pierden la hoja; los pinos no', () => {
    expect(esCaduco(ESPECIES.find((e) => e.nombre === 'Roble común')!)).toBe(true);
    expect(esCaduco(ESPECIES.find((e) => e.nombre === 'Pino silvestre')!)).toBe(false);
    expect(esCaduco(ESPECIES.find((e) => e.nombre === 'Encina')!)).toBe(false);
  });
  it('cada zona tiene especies', () => {
    for (const z of ['frio', 'templado', 'selva', 'sabana', 'desierto', 'pantano', 'costa', 'volcan', 'montana', 'magico'] as Zona[])
      expect(especiesDeZona(z).length).toBeGreaterThan(3);
  });
  it('es determinista, respeta el bioma y forma arboledas variadas', () => {
    const vistas = new Set<number>();
    for (let y = 8000; y < 8200; y++)
      for (let x = 8000; x < 8200; x++) {
        const e = especieEn(T.SELVA, x, y);
        expect(e).toBe(especieEn(T.SELVA, x, y));
        if (e >= 0) { vistas.add(e); expect(['selva', 'magico']).toContain(ESPECIES[e].zona); }
      }
    expect(vistas.size).toBeGreaterThan(10);
    expect(especieEn(T.PROFUNDO, 5, 5)).toBe(-1);
    // En el bosque hay árbol justo donde se puede talar
    for (let x = 100; x < 400; x++) expect(especieEn(T.BOSQUE, x, 77) >= 0).toBe(hayArbol(T.BOSQUE, x, 77));
  });
});
