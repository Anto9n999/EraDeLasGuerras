import { describe, it, expect } from 'vitest';
import * as IC from './interiorCastillo';
import * as M3 from './mazmorra3d';

describe('v0.99.415: el interior de tu castillo', () => {
  it('crece con el castillo y cambia con la era', () => {
    const chico = IC.interior(1, 1, 0, 'B'), grande = IC.interior(1, 5, 40, 'B'); expect(chico.salas.length).toBe(1); expect(grande.salas.length).toBe(6);
    expect(grande.capa.w * grande.capa.h).toBeGreaterThan(chico.capa.w * chico.capa.h);
    expect(new Set([1, 2, 3, 4, 5, 6].map((e) => { const l = IC.interior(e, 3, 0, 'B'); return [l.capa.casa!.yeso, l.capa.casa!.suelo, l.tinte.join()].join(); })).size).toBe(6);
  });
  it('se llega andando a la puerta, a todas las salas y a todo lo que se puede usar', () => {
    for (let era = 1; era <= 6; era++) for (let n = 1; n <= 6; n++) for (const mod of [0, 20, 60]) {
      const l = IC.interior(era, n, mod, 'B'), w = l.capa.w, tapa = new Set(l.tapas), v = M3.alcanza(l.capa.t, w, l.ini, tapa), cerca = (x: number, y: number, r: number) => { for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const a = Math.floor(x) + i, b = Math.floor(y) + j; if (v[b * w + a] && Math.hypot(a + 0.5 - x, b + 0.5 - y) < r) return true; } return false; };
      expect(tapa.has(Math.floor(l.ini.y) * w + Math.floor(l.ini.x))).toBe(false); expect(cerca(l.salida.x, l.salida.y, 2.4), 'puerta').toBe(true);
      for (const p of l.puntos) expect(cerca(p.x, p.y, p.r - 0.2), `era ${era} nivel ${n} ${p.id}`).toBe(true);
      for (const s of l.salas) { let k = 0; for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) k += v[y * w + x]; expect(k, s.id).toBeGreaterThan(8); }
      for (const p of l.pasos) for (const d of [-1, 0, 1]) expect(tapa.has(Math.floor(p.y) * w + Math.floor(p.x) + d), 'arco libre').toBe(false);
      // luz: ventanas en el salón y en todas las salas, cada una con su haz; y ninguna tapada por un mueble alto
      const dan = (x: number, y: number, a: number, b: number) => l.muebles.filter((m) => m.m === 'ventana' && m.x >= x && m.x <= x + a && m.y >= y && m.y <= y + b).length; for (const s of l.salas) expect(dan(s.x, s.y, s.w, s.h), `ventanas ${s.id}`).toBeGreaterThan(0); expect(l.muebles.filter((m) => m.m === 'haz').length).toBe(l.muebles.filter((m) => m.m === 'ventana').length);
      for (const q of ['trono', 'cama', 'porton']) expect(l.muebles.some((m) => m.m === q), q).toBe(true);
    }
  });
  it('la luz entra de día y no de noche, y cambia con la hora', () => {
    const l = [IC.luzDeCasa(1, 9), IC.luzDeCasa(1, 12), IC.luzDeCasa(1, 17), IC.luzDeCasa(0.5, 20), IC.luzDeCasa(0, 23)]; expect(l.map((q) => q.haz)).toEqual(['0', '1', '2', '2', null]); expect(new Set(l.map((q) => q.fase)).size).toBe(5); expect(l[4].dia).toBeLessThan(l[0].dia); expect(IC.lamparas(l[4])).toBeGreaterThan(IC.lamparas(l[0]));
  });
});
