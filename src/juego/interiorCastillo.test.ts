import { describe, it, expect } from 'vitest';
import * as IC from './interiorCastillo';
import * as M3 from './mazmorra3d';

describe('v0.99.415: el interior de tu castillo', () => {
  it('crece con el castillo y cambia con la era', () => {
    const chico = IC.interior(1, 1, 0, 'B'), grande = IC.interior(1, 5, 40, 'B'); expect(chico.salas.length).toBe(1); expect(grande.salas.length).toBe(6);
    expect(grande.capa.w * grande.capa.h).toBeGreaterThan(chico.capa.w * chico.capa.h);
    expect(new Set([1, 2, 3, 4, 5, 6].map((e) => { const l = IC.interior(e, 3, 0, 'B'); return [l.capa.bioma, l.capa.piso, l.tinte.join()].join(); })).size).toBe(6);
  });
  it('se llega andando a la puerta, a todas las salas y a todo lo que se puede usar', () => {
    for (let era = 1; era <= 6; era++) for (let n = 1; n <= 6; n++) for (const mod of [0, 20, 60]) {
      const l = IC.interior(era, n, mod, 'B'), w = l.capa.w, tapa = new Set(l.muebles.flatMap((q) => M3.casillasDe(q).map(([x, y]) => y * w + x))), v = M3.alcanza(l.capa.t, w, l.ini, tapa), cerca = (x: number, y: number, r: number) => { for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const a = Math.floor(x) + i, b = Math.floor(y) + j; if (v[b * w + a] && Math.hypot(a + 0.5 - x, b + 0.5 - y) < r) return true; } return false; };
      expect(tapa.has(Math.floor(l.ini.y) * w + Math.floor(l.ini.x))).toBe(false); expect(cerca(l.salida.x, l.salida.y, 2.4), 'puerta').toBe(true);
      for (const p of l.puntos) expect(cerca(p.x, p.y, p.r - 0.2), `era ${era} nivel ${n} ${p.id}`).toBe(true);
      for (const s of l.salas) { let k = 0; for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) k += v[y * w + x]; expect(k, s.id).toBeGreaterThan(18); }
      for (const q of ['trono', 'cama', 'porton']) expect(l.muebles.some((m) => m.m === q), q).toBe(true);
    }
  });
});
