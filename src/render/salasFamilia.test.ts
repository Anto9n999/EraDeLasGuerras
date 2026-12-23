import { describe, expect, it } from 'vitest';
import { ALTO, ANCHO, anchoSala, claveHijo, colocar, etapa, grupo, POR_SALA, tenir, tenirRopa } from './salasFamilia';
import { BEBE_S } from '../juego/hijos';
const h = (o: object) => ({ id: 3, nombre: 'X', mujer: false, madre: 'h:jade', madreNombre: 'Y', nivel: 3, ...o });
describe('salas del palacio con su gente', () => {
  it('todas caben sin taparse la cara, y la primera va en el centro', () => {
    for (let n = 1; n <= POR_SALA; n++) { const L = colocar(n), X = L.map((s) => s.x).sort((a, b) => a - b); expect(L).toHaveLength(n); for (const s of L) { expect(s.x).toBeGreaterThanOrEqual(40); expect(s.x).toBeLessThanOrEqual(ANCHO - 40); }
      X.slice(1).forEach((x, i) => expect(x - X[i]).toBeGreaterThanOrEqual(120)); expect(Math.abs(L[0].x - ANCHO / 2)).toBeLessThanOrEqual(110); }
  });
  it('si hay muchas salen por grupos, con el Rey y la Reina siempre, y no falta nadie', () => {
    const g = Array.from({ length: 24 }, (_, i) => ({ id: 'p' + i, clave: 'x', reina: i < 2 })), v = new Set<string>(), n = grupo(g, 0).total;
    for (let k = 0; k < n; k++) { const q = grupo(g, k).gente; expect(q.length).toBeLessThanOrEqual(POR_SALA); expect(q.slice(0, 2).map((p) => p.id)).toEqual(['p0', 'p1']); q.forEach((p) => v.add(p.id)); }
    expect(v.size).toBe(24); expect(grupo(g, -1).pag).toBe(n - 1); expect(grupo(g.slice(0, 5), 3).gente).toHaveLength(5);
  });
  it('la ropa verde del Rey toma el color elegido; la piel y el pelo azul no', () => {
    const d = new Uint8ClampedArray([0, 236, 0, 255, 240, 200, 170, 255, 0, 80, 220, 255]); tenirRopa(d, '#b8322e'); expect([...d.slice(0, 3)]).toEqual([184, 50, 46]); expect([...d.slice(4)]).toEqual([240, 200, 170, 255, 0, 80, 220, 255]);
  });
  it('la sala se enseña siempre a píxeles enteros, sin salirse de alto', () => {
    for (const [W, H, d] of [[1440, 800, 1], [1366, 768, 1], [1440, 800, 2], [390, 844, 3], [412, 915, 2.625], [1536, 864, 1.25]]) { const a = anchoSala(W, H, d), k = (a * d) / ANCHO, alto = (a * ALTO) / ANCHO; expect(Math.abs(k - Math.round(k))).toBeLessThan(1e-9); expect(alto).toBeGreaterThan(200); expect(alto).toBeLessThanOrEqual(H * 0.8); }
  });
  it('los hijos crecen: bebé, niño y mayor', () => {
    expect(etapa(h({ bebe: BEBE_S }))).toBe('bebe'); expect(etapa(h({ bebe: BEBE_S / 2 }))).toBe('nino'); expect(etapa(h({}))).toBe('mayor'); expect(claveHijo(h({ mujer: true, bebe: 60 }))).toBe('hijo:nina2'); expect(claveHijo(h({}))).toBe('hijo:joven1');
  });
  it('tiñe solo el pelo azul: la piel, el blanco y el rojo se quedan', () => {
    const d = new Uint8ClampedArray([40, 80, 220, 255, 240, 200, 170, 255, 250, 250, 255, 255, 200, 30, 40, 255]); tenir(d, '#7a4a22'); expect(d[0]).toBeGreaterThan(d[2]); expect([...d.slice(4)]).toEqual([240, 200, 170, 255, 250, 250, 255, 255, 200, 30, 40, 255]);
  });
  it('los brillos celestes del pelo también se tiñen; un gris azulado de la ropa, no', () => {
    const d = new Uint8ClampedArray([0, 240, 255, 255, 60, 190, 250, 255, 184, 190, 224, 255]); tenir(d, '#6a3a1c'); for (const i of [0, 4]) expect(d[i]).toBeGreaterThan(d[i + 2]); expect([...d.slice(8)]).toEqual([184, 190, 224, 255]);
  });
});
