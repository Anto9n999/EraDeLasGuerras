import { describe, it, expect } from 'vitest';
import * as M from './mundo';
const { T } = M;

/** Muestrea una zona y cuenta los tipos de suelo (casillas llanas sin acantilado). */
function censo(x0: number, y0: number, x1: number, y1: number, paso: number) {
  const c = new Map<number, number>();
  for (let y = y0; y < y1; y += paso) for (let x = x0; x < x1; x += paso) { const t = M.muestra(x, y).tipo; c.set(t, (c.get(t) ?? 0) + 1); }
  return c;
}
describe('v0.99.296: biomas exclusivos por zona', () => {
  it('tablas con todos los tipos', () => {
    expect(M.NOMBRE_TIPO.length).toBe(M.NUM_TIPOS); expect(M.VELOCIDAD.length).toBe(M.NUM_TIPOS);
  });
  it('Z2: pilares altos con explanada arriba, y nada del mundo viejo', () => {
    let hallado = 0, maxNivel = 0, llanos = 0;
    for (let y = 3000; y < 30000 && hallado < 3; y += 97) for (let x = M.X_MIN + 2000; x < -1300; x += 97) {
      const p = M.pilarPoniente(x, y);
      if (p && p.d < 0.2) { hallado++; const n = M.muestra(x, y).nivel; maxNivel = Math.max(maxNivel, n); if (M.muestra(x, y).tipo === T.PILAR) llanos++; }
    }
    expect(hallado).toBeGreaterThan(0); expect(maxNivel).toBeGreaterThanOrEqual(3); expect(llanos).toBeGreaterThan(0);
  });
  it('Z2 no usa pradera, bosque ni selva', () => {
    const c = censo(M.X_MIN + 1500, 1500, -1500, M.ALTO - 1500, 61);
    for (const t of [T.PRADERA, T.BOSQUE, T.SELVA, T.COLINA, T.DESIERTO, T.TAIGA, T.BOSQUE_ARCANO, T.CENIZA]) expect(c.get(t) ?? 0).toBe(0);
    expect((c.get(T.PRADO_MARINO) ?? 0) + (c.get(T.PILAR) ?? 0) + (c.get(T.ISLA_ACANTILADO) ?? 0)).toBeGreaterThan(0);
  });
  it('Z3 solo tiene sus biomas', () => {
    const c = censo(M.ANCHO_VIEJO + 1500, 1500, M.ANCHO - 1500, M.ALTO - 1500, 83);
    for (const t of [T.PRADERA, T.BOSQUE, T.SELVA, T.COLINA, T.DESIERTO, T.TAIGA, T.ESTEPA, T.TIERRAS_ROJAS, T.VOLCAN, T.ALTA_MONTANA, T.GLACIAR]) expect(c.get(t) ?? 0).toBe(0);
  });
  it('Z3 tiene cañones y grietas de dragones', () => {
    expect(M.centrosGrietas().length).toBeGreaterThan(3);
    const dentro = M.centrosGrietas().filter((g) => ([T.GRIETA_DRAGONES, T.ABISMO, T.LAGO] as number[]).includes(M.muestra(g.x, g.y).tipo));
    expect(dentro.length).toBeGreaterThanOrEqual(M.centrosGrietas().length * 0.8);
    const c = censo(M.ANCHO_VIEJO + 1500, 1500, M.ANCHO - 1500, M.ALTO - 1500, 61);
    expect(c.get(T.CANON) ?? 0).toBeGreaterThan(0); expect(c.get(T.BOSQUE_PILARES) ?? 0).toBeGreaterThan(0);
  });
  it('Z4: icebergs y montañas de hielo, sin taiga ni tundra', () => {
    const c = censo(0, -M.NORTE + 100, M.ANCHO, -50, 97);
    expect(c.get(T.ICEBERG) ?? 0).toBeGreaterThan(0);
    for (const t of [T.TAIGA, T.TUNDRA, T.COLINA, T.PRADERA]) expect(c.get(t) ?? 0).toBe(0);
  });
  it('Z1: secuoyas lejos del inicio y no cerca', () => {
    let lejos = 0;
    for (let y = 0; y < M.ALTO; y += 53) for (let x = 0; x < M.ANCHO_VIEJO; x += 53) if (M.muestra(x, y).tipo === T.SECUOYAS) { lejos++; expect(Math.hypot(x - M.BASE / 2, y - M.BASE / 2)).toBeGreaterThan(5200); }
    expect(lejos).toBeGreaterThan(0);
  });
});
