import { describe, expect, it } from 'vitest';
import * as CA from './calles';
import { clave } from './caminos';

const castillo = { x: 10, y: 10, w: 4, h: 3 };
const set = (l: [number, number][]) => new Set(l.map(([x, y]) => clave(x, y)));

describe('calles (v0.99.7)', () => {
  it('una línea queda unida por los lados y llega a los dos extremos', () => {
    for (const [a, b, c, d] of [[0, 0, 7, 3], [5, 5, -3, 9], [2, 2, 2, -6], [0, 0, 4, 4], [3, 1, 3, 1]]) {
      const l = CA.linea(a, b, c, d);
      expect(l[0]).toEqual([a, b]);
      expect(l.at(-1)).toEqual([c, d]);
      for (let i = 1; i < l.length; i++) expect(Math.abs(l[i][0] - l[i - 1][0]) + Math.abs(l[i][1] - l[i - 1][1])).toBe(1);
    }
  });
  it('trazar casi en horizontal queda recto', () => {
    const l = CA.lineaRecta(0, 0, 10, 1);
    expect(l.every(([, y]) => y === 0)).toBe(true);
    expect(l.length).toBe(11);
  });
  it('rectángulo con tope', () => {
    expect(CA.rectangulo(0, 0, 2, 1).length).toBe(6);
    expect(CA.rectangulo(0, 0, 99, 99, 50).length).toBe(50);
  });
  it('solo cuentan las calles unidas al castillo', () => {
    // calle que baja desde el castillo (fila 13) y otra suelta lejos
    const calles = set([[11, 13], [11, 14], [11, 15], [30, 30], [30, 31]]);
    const u = CA.conectadas(calles, castillo);
    expect(u.has(clave(11, 15))).toBe(true);
    expect(u.has(clave(30, 30))).toBe(false);
    // edificio pegado a la calle unida: vale
    expect(CA.motivoSinCalle('casa', { x: 12, y: 14, w: 2, h: 2 }, u, castillo, calles)).toBeNull();
    // pegado a la calle suelta: avisa de que no llega al castillo
    expect(CA.motivoSinCalle('casa', { x: 31, y: 30, w: 2, h: 2 }, u, castillo, calles)).toMatch(/no llega/);
    // sin calle
    expect(CA.motivoSinCalle('casa', { x: 50, y: 50, w: 2, h: 2 }, u, castillo, calles)).toMatch(/calle/);
    // solo en la esquina (diagonal) no vale
    expect(CA.motivoSinCalle('casa', { x: 12, y: 16, w: 2, h: 2 }, u, castillo, calles)).not.toBeNull();
    // pegado al castillo, o una colonia: vale sin calle
    expect(CA.motivoSinCalle('casa', { x: 14, y: 10, w: 2, h: 2 }, u, castillo, calles)).toBeNull();
    expect(CA.motivoSinCalle('colonia', { x: 50, y: 50, w: 2, h: 2 }, u, castillo, calles)).toBeNull();
  });
  it('la primera calle se alarga hasta el castillo si empieza cerca, y si no se avisa de que no llega', () => {
    const cerca = [clave(11, 15), clave(11, 16), clave(11, 17)], mas = CA.hastaCastillo(cerca, castillo);
    expect(mas.length).toBeGreaterThan(0); expect(mas.length).toBeLessThanOrEqual(4);
    expect(CA.llegaria(cerca, new Set(), castillo)).toBe(false);
    expect(CA.llegaria([...cerca, ...mas], new Set(), castillo)).toBe(true);
    expect(CA.hastaCastillo([clave(40, 40)], castillo)).toEqual([]); // lejos: no se inventa una calle
    expect(CA.hastaCastillo([clave(11, 13)], castillo)).toEqual([]); // ya lo toca
  });
  it('los edificios son sólidos (menos plazas y parques) y el castillo deja libre el patio de la puerta', () => {
    const s = CA.solidos([{ tipo: 'casa', x: 0, y: 0 }, { tipo: 'plaza', x: 5, y: 5 }], castillo);
    expect(s.has(clave(1, 1))).toBe(true);
    expect(s.has(clave(2, 1))).toBe(false);
    expect(s.has(clave(5, 5))).toBe(false);
    expect(s.has(clave(11, 10))).toBe(true);
    expect(s.has(clave(11, 12))).toBe(false); // fila de abajo del castillo
  });
});
