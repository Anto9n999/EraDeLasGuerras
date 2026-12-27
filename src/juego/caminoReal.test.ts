import { describe, expect, it } from 'vitest';
import * as CR from './caminoReal';
import * as TR from './transporte';
const fin = <T>(g: Generator<void, T>): T => { for (;;) { const r = g.next(); if (r.done) return r.value; } };
const seguido = (l: [number, number][]) => l.every((q, i) => !i || Math.abs(q[0] - l[i - 1][0]) + Math.abs(q[1] - l[i - 1][1]) === 1);
const meta = { x: 600, y: 200, r: 23 };
describe('camino real', () => {
  it('en llano llega a la frontera, casilla a casilla y sin rodeos', () => {
    const l = fin(CR.trazar({ coste: () => 1, salidas: [[0, 0]], meta }))!;
    expect(seguido(l)).toBe(true); expect(Math.hypot(l.at(-1)![0] - 600, l.at(-1)![1] - 200)).toBeLessThanOrEqual(23); expect(l.length).toBeLessThan(801);
  });
  it('pasa por el único vado en vez de hacer puente si el rodeo es corto', () => {
    const coste = (x: number, y: number) => (x >= 300 && x < 306 ? (Math.abs(y - 130) < 7 ? 1 : CR.OBRA) : 1);
    const l = fin(CR.trazar({ coste, salidas: [[0, 0]], meta }))!; expect(CR.presupuesto(l, coste).obras).toBe(0);
  });
  it('cruza el río con puente y lo cuenta; y si no hay paso, lo dice', () => {
    const rio = (v: number) => (x: number) => (x >= 300 && x < 304 ? v : 1), l = fin(CR.trazar({ coste: rio(CR.OBRA), salidas: [[0, 0]], meta }))!, p = CR.presupuesto(l, rio(CR.OBRA));
    expect(p.obras).toBe(4); expect(p.madera).toBe(40); expect(p.piedra).toBe((l.length - 4) * 2 + 32);
  });
  it('una isla rodeada de mar no tiene camino', () => {
    expect(fin(CR.trazar({ coste: (x, y) => (Math.hypot(x, y) < 60 ? 1 : Infinity), salidas: [[0, 0]], meta }))).toBeNull();
  });
  it('se guarda, se lee y se manda; lo falso se rechaza', () => {
    const l = fin(CR.trazar({ coste: () => 1, salidas: [[21, 0]], meta }))!, e: CR.Enlace = { clave: 'j:a', nombre: 'Folla', ini: l[0], pasos: CR.aPasos(l), hechas: l.length };
    expect(CR.casillas(CR.normalizar(JSON.parse(JSON.stringify([e])))[0])).toEqual(l); expect(CR.hecho(e)).toBe(true);
    const suya = { x: 0, y: 0, radio: 21 }, mia = { x: 600, y: 200, radio: 21 };
    expect(CR.recibido({ ini: e.ini, pasos: e.pasos }, 'j:b', 'Ana', suya, mia)?.ajeno).toBe(1);
    expect(CR.recibido({ ini: e.ini, pasos: e.pasos }, 'j:b', 'Ana', suya, { ...mia, x: 5000 })).toBeNull();
    for (const m of [null, {}, { ini: [0, 0], pasos: 'xyz' }, { ini: ['a', 0], pasos: 'n' }, { ini: [0, 0], pasos: 'n'.repeat(CR.PASOS_MAX + 1) }]) expect(CR.recibido(m, 'j', 'x', suya, mia)).toBeNull();
    expect(CR.normalizar([{ clave: 1 }, null, 'a'])).toEqual([]);
  });
  it('la caravana va por el camino, sale de quien la manda, llega antes y no se la salta', () => {
    const l = fin(CR.trazar({ coste: () => 1, salidas: [[21, 0]], meta }))!, e: CR.Enlace = { clave: 'j:a', nombre: 'F', ini: l[0], pasos: CR.aPasos(l), hechas: l.length }, desde = { x: 600, y: 200 }, hasta = { x: 0, y: 0 };
    const t = TR.nuevoTransporte(), a = TR.enviar(t, 'F', desde, hasta, { oro: 5 }), b = TR.enviar(t, 'F', desde, hasta, { oro: 5 }, TR.VEL_CARAVANA, CR.via(e, desde, hasta));
    expect(b.dur).toBeLessThan(a.dur * 0.65); expect(TR.posicion(b)).toMatchObject(desde); b.t = b.dur; expect(TR.posicion(b)).toMatchObject(hasta);
    b.t = b.dur / 2; const p = TR.posicion(b); expect(Math.min(...l.map(([x, y]) => Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y)))).toBeLessThan(3);
  });
  it('condiciones', () => {
    const b = { era: 2, dist: 500, enlaces: [] as CR.Enlace[], clave: 'j:a' }, e: CR.Enlace = { clave: 'j:b', nombre: '', ini: [0, 0], pasos: 'nn', hechas: 0 };
    expect(CR.motivoNo(b)).toBeNull(); expect(CR.motivoNo({ ...b, era: 1 })).toMatch('era 2'); expect(CR.motivoNo({ ...b, dist: 9000 })).toMatch('lejos'); expect(CR.motivoNo({ ...b, enlaces: [e] })).toMatch('otro camino'); expect(CR.motivoNo({ ...b, enlaces: [{ ...e, hechas: 3 }] })).toBeNull(); expect(CR.motivoNo({ ...b, clave: 'j:b', enlaces: [e] })).toMatch('Ya tenéis');
  });
});
