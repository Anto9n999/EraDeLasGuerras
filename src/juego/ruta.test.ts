import { describe, it, expect } from 'vitest';
import { buscarRuta, lineaLibre, rutaARatos } from './ruta';
import * as AN from './andar';

// Un muro en x = 10 de y = 0 a y = 19, con un hueco (escalera) en y = 15.
const muro = (x: number, y: number) => {
  const X = Math.floor(x), Y = Math.floor(y);
  if (X < 0 || Y < 0 || X > 40 || Y > 40) return false;
  return !(X === 10 && Y <= 19 && Y !== 15);
};

describe('rutas', () => {
  it('sin obstáculos va en línea recta', () => {
    expect(lineaLibre(1, 1, 8, 8, muro)).toBe(true);
    expect(buscarRuta(1.5, 1.5, 8.5, 8.5, muro)).toEqual([[8.5, 8.5]]);
  });
  it('rodea un muro pasando por el hueco', () => {
    expect(lineaLibre(5, 5, 15, 5, muro)).toBe(false);
    const r = buscarRuta(5.5, 5.5, 15.5, 5.5, muro)!;
    expect(r).not.toBeNull();
    expect(r.at(-1)).toEqual([15.5, 5.5]);
    // todos los tramos son caminables y pasan por la casilla del hueco
    let px = 5.5, py = 5.5;
    for (const [x, y] of r) { expect(lineaLibre(px, py, x, y, muro)).toBe(true); px = x; py = y; }
    expect(r.some(([x, y]) => Math.floor(y) >= 14 && Math.floor(y) <= 16 && Math.abs(x - 10.5) < 2)).toBe(true);
  });
  it('si no hay camino devuelve null', () => {
    const cerrado = (x: number, y: number) => Math.floor(x) !== 10 && x >= 0 && y >= 0 && x < 40 && y < 40;
    expect(buscarRuta(5.5, 5.5, 15.5, 5.5, cerrado, 3000, false)).toBeNull();
    // en modo parcial se acerca todo lo que puede
    expect(buscarRuta(5.5, 5.5, 15.5, 5.5, cerrado, 3000)!.at(-1)![0]).toBe(9.5);
  });
});
describe('rutas a ratos (equipos flojos)', () => {
  const azar = (x: number, y: number, s: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const mapa = (s: number) => (x: number, y: number) => azar(Math.floor(x), Math.floor(y), s) > 0.3, coste = (x: number, y: number) => (azar(x, y, 99) < 0.2 ? 0.35 : azar(x, y, 98) < 0.1 ? 5 : 1);
  it('partida en trozos da exactamente el mismo camino que de una vez', () => {
    let largas = 0, sin = 0;
    for (let s = 0; s < 60; s++) {
      const p = mapa(s), a = [5.3, 7.6, 20 + s, 60 - s] as const, tope = s % 3 ? 5000 : 150, sigue = rutaARatos(...a, p, tope, coste);
      let r = sigue(0), n = 1; while (r === undefined && n < 5000) { if (s % 2) buscarRuta(1, 1, 30, 30, p); r = sigue(0); n++; } // otra búsqueda por medio no la estropea
      expect(r).toEqual(buscarRuta(...a, p, tope, true, coste)); if (n > 5) largas++; if (!r) sin++;
    }
    expect(largas).toBeGreaterThan(20); expect(sin).toBeLessThan(60);
  });
  it('sin tiempo en el fotograma la gente espera, y todos acaban con su camino de siempre', () => {
    const p = mapa(3), gente = Array.from({ length: 12 }, (_, i) => ({ x: 5.5 + i, y: 7.5 } as AN.Andante)), listo = new Map<number, string>(); AN.preferencia.coste = coste; AN.presupuesto.ms = 0;
    try {
      for (let f = 0; f < 20000 && listo.size < 12; f++) { AN.reponer(8); gente.forEach((g, i) => { if (!listo.has(i)) { const r = AN.rumbo(g, 50.5, 40.5, p); if (r !== 'espera') listo.set(i, r); } }); }
      expect(listo.size).toBe(12);
      gente.forEach((g, i) => { const r = buscarRuta(5.5 + i, 7.5, 50.5, 40.5, p, 5000, true, coste); expect(g.ruta ?? null).toEqual(listo.get(i) === 'ok' ? r : null); });
    } finally { AN.presupuesto.ms = Infinity; AN.preferencia.coste = undefined; AN.olvidarRutas(); }
  });
});
