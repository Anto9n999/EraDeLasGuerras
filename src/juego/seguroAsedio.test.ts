import { describe, expect, it } from 'vitest';
import { ATASCO_S, dentroDeMuralla, sitioCerca, vigilar, type Atascable } from './seguroAsedio';

const ci = { x: 50.5, y: 50.5 }, cuadro = (x: number, y: number) => Math.max(Math.abs(Math.floor(x) - 50), Math.abs(Math.floor(y) - 50));
const muro = (x: number, y: number) => cuadro(x, y) === 10; // muralla cerrada de 21×21
const acantilado = (x: number) => Math.floor(x) >= 78 && Math.floor(x) <= 79;
const t = { muro, pisable: (x: number, y: number) => !muro(x, y) && !acantilado(x) };
const u = (x: number, y: number, m: Partial<Atascable> = {}): Atascable => ({ x, y, golpe: 0, cd: 0, ...m });
const pasa = (l: Atascable[], s: number, f?: () => void) => { let n = 0; for (let i = 0; i < s * 2; i++) { f?.(); n += vigilar(l, 0.5, ci, t); } return n; };

describe('seguro del asedio final', () => {
  it('a los 60 s parado detrás de un acantilado lo pasa al otro lado, más cerca y pisable', () => {
    const e = u(80.5, 50.5, { ruta: {} }); expect(pasa([e], ATASCO_S - 2)).toBe(0); expect(e.x).toBe(80.5);
    expect(pasa([e], 4)).toBe(1); expect(e.x).toBeLessThan(78); expect(t.pisable(e.x, e.y)).toBe(true); expect(e.ruta).toBeUndefined();
  });
  it('no toca al que anda ni al que pelea', () => {
    const anda = u(90, 50), pega = u(85, 50, { cd: 1 }), l = [anda, pega];
    expect(pasa(l, 200, () => { anda.x -= 0.1; })).toBe(0); expect(pega.x).toBe(85);
  });
  it('v0.99.537: el que da vueltas sin acercarse también cuenta; el que pelea, no', () => {
    const e = u(90.5, 50.5, { flanco: { x: 1, y: 1 } }), pega = u(90.5, 60.5, { cd: 1 }); let a = 0; const gira = () => { a += 0.3; e.x += Math.cos(a) * 1.5; e.y += Math.sin(a) * 1.5; };
    expect(pasa([e, pega], ATASCO_S - 2, gira)).toBe(0); expect(pasa([e, pega], 14, gira)).toBe(1); expect(Math.hypot(e.x - ci.x, e.y - ci.y)).toBeLessThan(40); expect(e.flanco).toBeNull(); expect(pega.x).toBe(90.5);
  });
  it('nunca lo mete dentro de la muralla, aunque se atasque muchas veces', () => {
    for (let a = 0; a < 6.28; a += 0.3) { const e = u(50.5 + Math.cos(a) * 25, 50.5 + Math.sin(a) * 25); pasa([e], ATASCO_S * 12); expect(cuadro(e.x, e.y)).toBeGreaterThan(10); }
  });
  it('sin muralla cerrada no hay dentro, y si no hay sitio no lo mueve', () => {
    expect(dentroDeMuralla(ci, muro, 60).size).toBe(19 * 19);
    expect(dentroDeMuralla(ci, (x, y) => muro(x, y) && Math.floor(y) !== 50, 60).size).toBe(0);
    expect(sitioCerca(u(80, 50), ci, { muro, pisable: () => false })).toBeNull();
  });
  it('v0.99.537: elige el sitio más lejano que valga, no junto al castillo, y si se le ve espera un rato más, pero acaba moviéndolo', () => {
    const s = sitioCerca(u(75.5, 50.5), ci, { muro: () => false, pisable: () => true })!; expect(Math.hypot(s.x - ci.x, s.y - ci.y)).toBeGreaterThan(17);
    const e = u(80.5, 50.5); let n = 0; const anda = (s: number) => { for (let i = 0; i < s * 2; i++) n += vigilar([e], 0.5, ci, t, undefined, () => true); };
    anda(ATASCO_S + 50); expect(n).toBe(0); anda(20); expect(n).toBe(1);
  });
});
