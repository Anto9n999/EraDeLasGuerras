import { describe, expect, it } from 'vitest';
import { ablandar, ALCANCE, borde, huecoCerca, huellaSitio, recorte, valorar, zonas } from './zonaCastillo';
import { casillaCastillo, deFrente, frenteCastillo, pasoCastillo, rectDeCastillo, reservaCastillo } from './escalas';
import { cabida, plantasMax } from './alcazar';
import { solidos } from './calles';
import { nucleo } from './alcazar';
import { clave, deClave } from './caminos';

const ROT = [0, 1, 2, 3], FUERA = [[0, 1], [-1, 0], [0, -1], [1, 0]];
const en = (r: { x: number; y: number; w: number; h: number }, x: number, y: number) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
describe('el castillo girado', () => {
  it('la puerta queda siempre a la misma distancia del centro, por su lado, y crece hacia el otro', () => {
    for (const rot of ROT) for (let tam = 1; tam <= 15; tam++) {
      const c = { x: 100.5, y: 50.5, rot }, r = rectDeCastillo(c.x, c.y, tam, rot), [a, b] = FUERA[rot];
      const dentro = frenteCastillo(c, 1.4), fuera = frenteCastillo(c, 1.6);
      expect(en(r, dentro.x, dentro.y)).toBe(true); expect(en(r, fuera.x, fuera.y)).toBe(false);
      expect([Math.sign(Math.round(fuera.x - c.x)), Math.sign(Math.round(fuera.y - c.y))]).toEqual([a, b]);
      expect(en(pasoCastillo(r, 1), fuera.x, fuera.y)).toBe(true); expect(r.w * r.h).toBe(rectDeCastillo(c.x, c.y, tam).w * rectDeCastillo(c.x, c.y, tam).h);
    }
  });
  it('v0.99.513: la reserva guarda todo lo que crecerá el castillo, mire donde mire, y caben todas las estancias', () => {
    for (const rot of ROT) for (let tam = 1; tam <= 15; tam++) { const z = reservaCastillo(100.5, 50.5, tam, rot), r = rectDeCastillo(100.5, 50.5, Math.max(4, tam), rot), p = pasoCastillo(r, 2);
      for (const q of [r, p, rectDeCastillo(100.5, 50.5, 1, rot)]) { expect(q.x).toBeGreaterThanOrEqual(z.x); expect(q.y).toBeGreaterThanOrEqual(z.y); expect(q.x + q.w).toBeLessThanOrEqual(z.x + z.w); expect(q.y + q.h).toBeLessThanOrEqual(z.y + z.h); } }
    const z = reservaCastillo(100.5, 50.5, 4), r = rectDeCastillo(100.5, 50.5, 4); for (let n = 3; n <= 15; n++) expect((z.w * z.h - r.w * r.h - 6) * plantasMax(n)).toBeGreaterThan(cabida(n) * 1.5);
  });
  it('sin girar es exactamente como siempre', () => { expect(rectDeCastillo(100.5, 50.5, 1)).toEqual({ x: 98, y: 48, w: 5, h: 4 }); expect(huellaSitio(100, 51)).toEqual({ x: 98, y: 48, w: 5, h: 6 }); });
  it('las paredes tapan todo menos la fila de la puerta', () => {
    for (const rot of ROT) for (const tam of [1, 3, 4, 9]) {
      const r = rectDeCastillo(100.5, 50.5, tam, rot), s = solidos([], r), { w, h } = deFrente(r); expect(s.size).toBe(w * (h - 1));
      for (const k of s) expect(en(r, ...deClave(k))).toBe(true);
      for (let i = 0; i < w; i++) expect(s.has(clave(...casillaCastillo(r, i, h - 1)))).toBe(false);
      const p = frenteCastillo({ x: 100.5, y: 50.5, rot }, 1); expect(s.has(clave(Math.floor(p.x), Math.floor(p.y)))).toBe(false);
    }
  });
  it('el castillo grande es el mismo, girado', () => {
    for (const tam of [4, 9]) { const base = rectDeCastillo(100.5, 50.5, tam), m0 = nucleo(base, tam);
      for (const rot of ROT) { const r = rectDeCastillo(100.5, 50.5, tam, rot), m = nucleo(r, tam), { w, h } = deFrente(r); expect(m.size).toBe(m0.size);
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) expect(m.get(clave(...casillaCastillo(r, i, j)))).toBe(m0.get(clave(base.x + i, base.y + j))); } }
  });
});
describe('dónde se puede fundar', () => {
  it('coincide con mirar la huella casilla a casilla, en los cuatro lados', () => {
    const suelo = (x: number, y: number) => (x * 7 + y * 13) % 41 !== 0 && x < 60;
    for (const rot of ROT) { const v = zonas(30, 30, 40, 40, 1, suelo, [], rot);
      for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) { const q = huellaSitio(30 + i, 30 + j, rot); let ok = true; for (let b = 0; b < q.h; b++) for (let a = 0; a < q.w; a++) if (!suelo(q.x + a, q.y + b)) ok = false; expect(v[j * 40 + i]).toBe(ok ? 0 : 1); } }
  });
  it('cerca de otra ciudad no se puede', () => { const v = zonas(0, 0, 50, 10, 1, () => true, [{ x: 0, y: 5, r: 20 }]); expect(v[5 * 50 + 5]).toBe(2); expect(v[5 * 50 + 30]).toBe(0); });
  it('de muy lejos, los riscos sueltos no ensucian el mapa y el mar sigue prohibido', () => { const v = zonas(0, 0, 40, 20, 5, (x) => x < 150 && x % 37 !== 0, []); let malas = 0; for (let j = 2; j < 18; j++) for (let i = 2; i < 28; i++) if (v[j * 40 + i]) malas++; expect(malas).toBe(0); expect(v[10 * 40 + 35]).toBe(1); });
  it('el borde rodea la zona buena', () => { const v = new Uint8Array(25).fill(1); v[12] = 0; expect(borde(v, 5, 5)).toHaveLength(4); v[13] = 0; expect(borde(v, 5, 5).map(([a, b, c, d]) => c - a + d - b).reduce((a, b) => a + b)).toBe(6); });
});
describe('el hueco más cercano', () => {
  it('si vale donde se toca, no se mueve; si no, al más cercano; y si no hay, nada', () => {
    expect(huecoCerca(5, 5, () => true)).toEqual({ tx: 5, ty: 5 });
    expect(huecoCerca(5, 5, (x) => x >= 8)).toEqual({ tx: 8, ty: 5 });
    expect(huecoCerca(5, 5, (x) => x > 5 + ALCANCE)).toBeNull();
  });
});
describe('v0.99.521: solo se marca en rojo donde de verdad no se puede', () => {
  const W = 90, H = 60, sueloR = (x: number) => x < 30 || (x > 33 && x < 60); // un risco de 4 casillas y un mar desde x = 60
  it('un risco no se pinta (al tocarlo, el castillo se pone al lado) y el mar de lejos sí', () => {
    const v = zonas(0, 0, W, H, 1, sueloR, []), o = ablandar(v, W, H, ALCANCE - 1), f = 30 * W;
    expect(v[f + 31]).toBe(1); for (let x = 0; x < 55; x++) expect(o[f + x], 'x ' + x).toBe(0); expect(o[f + 85]).toBe(1);
  });
  it('lo que sale sin marcar tiene siempre un hueco al alcance', () => {
    const v = zonas(0, 0, W, H, 1, sueloR, []), o = ablandar(v, W, H, ALCANCE - 1);
    for (let j = 20; j < 40; j++) for (let i = 0; i < W; i++) if (!o[j * W + i]) expect(huecoCerca(i, j, (x, y) => x >= 0 && y >= 0 && x < W && y < H && !v[y * W + x])).not.toBeNull();
  });
  it('recorta y valora', () => { expect([...recorte(Uint8Array.from([1, 1, 1, 1, 7, 1, 1, 1, 1]), 3, 3, 1)]).toEqual([7]); expect(valorar(true, 0.5, 0.9).nota).toBe(3); expect(valorar(false, 0, 0.2).nota).toBe(0); expect(valorar(false, 0.5, 0.9).nota).toBe(1); });
});
