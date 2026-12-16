import { describe, it, expect } from 'vitest';
import * as AN from './andar';
import * as HB from './habitantes';
import * as TP from './transportistas';
import * as E from './economia';

// un «acantilado» en x = 105 de arriba abajo, con un hueco (escalera) en y = 110
const conHueco = (x: number, y: number) => Math.floor(x) !== 105 || Math.floor(y) === 110;
const muro = (x: number) => Math.floor(x) !== 105;

describe('andar con las reglas del Rey (v0.47)', () => {
  it('rodea el acantilado por la escalera y nunca pisa la roca', () => {
    AN.reponer(10);
    const a: AN.Andante = { x: 100.5, y: 100.5 };
    expect(AN.rumbo(a, 110.5, 100.5, conHueco)).toBe('ok');
    for (let i = 0; i < 400 && !AN.avanzar(a, 0.1); i++) expect(conHueco(a.x, a.y)).toBe(true);
    expect(a.x).toBeCloseTo(110.5); expect(a.y).toBeCloseTo(100.5);
  });
  it('si no hay paso, no llega (no cruza por encima)', () => {
    AN.reponer(10);
    const a: AN.Andante = { x: 100.5, y: 100.5 };
    expect(AN.rumbo(a, 110.5, 100.5, (x) => muro(x))).toBe('no');
  });
});

describe('vecinos con oficio (v0.47)', () => {
  const ciudad: E.Ciudad = { nombre: 'x', x: 100, y: 100, radio: 14, nivel: 1 };
  const eco = () => {
    const e = E.nuevaEconomia();
    e.edificios.push({ id: 1, tipo: 'casa', x: 96, y: 100, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });
    e.edificios.push({ id: 2, tipo: 'granja', x: 104, y: 104, nivel: 1, obra: 0, obraTotal: 1, factor: 1, asig: 3 });
    return e;
  };
  it('cada trabajador tiene casa, puesto y oficio', () => {
    const h = HB.repartir(eco(), ciudad, [], 50, []);
    expect(h.length).toBe(3);
    expect(h.every((x) => x.oficio === 'campo' && x.ed === 2)).toBe(true);
    expect(h[0].casa).toEqual({ x: 97, y: 102.3 });
  });
  it('v0.91: prefiere una casa en su mismo nivel del terreno aunque quede más lejos', () => {
    const e = eco();
    e.edificios.push({ id: 3, tipo: 'casa', x: 112, y: 104, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });
    const nivel = (x: number) => (x >= 100 ? 2 : 1); // acantilado en x = 100: la casa 1 queda abajo, la granja y la casa 3 arriba
    expect(HB.repartir(e, ciudad, [], 50, [])[0].casa).toEqual({ x: 97, y: 102.3 }); // sin niveles: la más cercana, al otro lado
    const h = HB.repartir(e, ciudad, [], 50, [], nivel);
    expect(h[0].casa).toEqual({ x: 113, y: 106.3 });
  });
  it('de día va a trabajar a su puesto y de noche vuelve a casa', () => {
    const h = HB.repartir(eco(), ciudad, [], 50, []);
    for (let t = 0; t < 30; t += 0.1) { AN.reponer(); HB.actualizar(h, 'trabajo', 0.1, () => true); }
    expect(h.every((x) => x.estado === 'trabaja')).toBe(true);
    expect(h[0].x).toBeCloseTo(h[0].puesto.x);
    for (let t = 0; t < 30; t += 0.1) { AN.reponer(); HB.actualizar(h, 'sueno', 0.1, () => true); }
    expect(h.every((x) => x.estado === 'casa')).toBe(true);
  });
  it('al repartir otra vez conserva a los que ya estaban (no reaparecen en casa)', () => {
    const e = eco(), h = HB.repartir(e, ciudad, [], 50, []);
    h[0].x = 123;
    expect(HB.repartir(e, ciudad, h, 50, [])[0].x).toBe(123);
  });
});

describe('transportistas (v0.47)', () => {
  it('lo producido se queda en la puerta y lo lleva un transportista al almacén', () => {
    const c: E.Ciudad = { nombre: 'x', x: 100, y: 100, radio: 14, nivel: 1 };
    const e = E.nuevaEconomia();
    e.porteo = true; e.poblacion = 10;
    const b: E.Edificio = { id: 5, tipo: 'aserradero', x: 106, y: 100, nivel: 1, obra: 0, obraTotal: 1, factor: 1, asig: 4 };
    e.edificios.push(b);
    const antes = e.rec.madera;
    E.simular(e, c, 60);
    expect(e.rec.madera).toBeCloseTo(antes, 0); // nada ha llegado aún al almacén
    expect(b.stock ?? 0).toBeGreaterThan(5);
    const hay = b.stock!;
    for (let t = 0; t < 20; t += 0.2) { AN.reponer(); TP.actualizarTransportistas(e, c, 0.2, () => true); }
    expect(e.rec.madera).toBeGreaterThan(antes + hay * 0.9);
    expect(b.stock).toBeLessThan(1);
  });
  it('el edificio deja de acumular al llenarse', () => {
    const c: E.Ciudad = { nombre: 'x', x: 100, y: 100, radio: 14, nivel: 1 };
    const e = E.nuevaEconomia(); e.porteo = true;
    const b: E.Edificio = { id: 5, tipo: 'aserradero', x: 106, y: 100, nivel: 1, obra: 0, obraTotal: 1, factor: 1, asig: 4 };
    e.edificios.push(b);
    for (let i = 0; i < 40; i++) E.simular(e, c, 60);
    expect(b.stock).toBe(E.stockMax(b));
  });
});
