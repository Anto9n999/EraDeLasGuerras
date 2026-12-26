import { describe, expect, it } from 'vitest';
import * as S from './sigilo';
let n = 5; const r = () => ((n = (n * 16807) % 2147483647) / 2147483647);
const suelo = Array.from({ length: 900 }, (_, i) => ({ x: (i % 30) - 14.5, y: Math.floor(i / 30) - 14.5 }));
const no = { corriendo: false, atacando: false, vistas: [] as number[], mult: 1 };
describe('sigilo', () => {
  it('reparte guardias y marcas dentro de la plaza', () => { const s = S.crear('a', 0, 0, 15, 6, 3, suelo, [], r)!; expect(s.guardias).toHaveLength(6); expect(s.marcas).toHaveLength(3); for (const m of s.marcas) expect(Math.hypot(m.x, m.y)).toBeLessThan(15); expect(S.crear('a', 0, 0, 15, 6, 3, [], [], r)).toBeNull(); });
  it('ven delante, no detrás ni a través de una casa', () => {
    const g = { x: 0, y: 0, ang: 0, ruta: [{ x: 0, y: 0 }], i: 0, espera: 1 };
    expect(S.ve(g, { x: 4, y: 0 }, [])).toBeGreaterThan(0.4); expect(S.ve(g, { x: -4, y: 0 }, [])).toBe(0); expect(S.ve(g, { x: 9, y: 0 }, [])).toBe(0); expect(S.ve(g, { x: 4, y: 0 }, [{ x: 2, y: 0, r: 1 }])).toBe(0);
  });
  it('la sospecha sube si te ven, baja si no, y atacar da la alarma', () => {
    const s = S.crear('a', 0, 0, 15, 1, 1, suelo, [], r)!; Object.assign(s.guardias[0], { x: 0, y: 0, ang: 0 }); s.marcas[0] = { x: 12, y: 12 };
    let t = 0; while (!S.tick(s, { x: 3, y: 0 }, 0.1, no, r).alarma && t < 20) t += 0.1; expect(t).toBeGreaterThan(1); expect(t).toBeLessThan(6);
    s.sospecha = 0.5; S.tick(s, { x: 200, y: 0 }, 1, no, r); expect(s.sospecha).toBeLessThan(0.5); expect(S.tick(s, { x: 200, y: 0 }, 0.1, { ...no, atacando: true }, r).alarma).toBe(true);
  });
  it('H044: la salida es un punto pisable, fuera de la muralla y por el lado del Rey', () => {
    const s = S.crear('a', 0, 0, 15, 1, 1, suelo, [], r)!, q = S.salida(s, { x: 6, y: 0 }, () => true); expect(q.y).toBeCloseTo(0); expect(q.x).toBeGreaterThan(15 + S.MARGEN_SALIDA);
    expect(S.tick(s, q, 0.1, { ...no, vistas: [0] }, r).fuera).toBe(true); const o = S.salida(s, { x: 6, y: 0 }, (x, y) => Math.abs(y) > 5); expect(Math.abs(o.y)).toBeGreaterThan(5); expect(o.x).toBeGreaterThan(0);
  });
  it('fisgar pide estar quieto un rato y salir con todo visto', () => {
    const s = S.crear('a', 0, 0, 15, 1, 1, suelo, [], r)!; s.guardias = []; let m: number | undefined; for (let t = 0; t < 40 && m === undefined; t++) m = S.tick(s, s.marcas[0], 0.1, no, r).marca; expect(m).toBe(0);
    expect(S.tick(s, { x: 0, y: 0 }, 0.1, { ...no, vistas: [0] }, r).fuera).toBeUndefined(); expect(S.tick(s, { x: 40, y: 0 }, 0.1, { ...no, vistas: [0] }, r).fuera).toBe(true);
  });
});
