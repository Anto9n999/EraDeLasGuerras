import { describe, it, expect } from 'vitest';
import { superficieDe, fondoDe, ritmoPaso, esperaFondo } from './sonidoRey';
import { T, NUM_TIPOS } from '../mundo/mundo';

describe('sonido del modo rey', () => {
  it('cada bioma tiene superficie y fondo conocidos', () => {
    const sup = new Set(['hierba', 'tierra', 'arena', 'nieve', 'roca', 'agua', 'madera', 'ceniza', 'cristal', 'barro']);
    for (let t = 0; t < NUM_TIPOS; t++) { expect(sup.has(superficieDe(t))).toBe(true); expect(fondoDe(t, true)).toBeTruthy(); }
  });
  it('suena distinto según el suelo y la hora', () => {
    expect(superficieDe(T.TUNDRA)).toBe('nieve'); expect(superficieDe(T.DESIERTO)).toBe('arena'); expect(superficieDe(T.PRADERA, true)).toBe('madera');
    expect(fondoDe(T.BOSQUE, false)).toBe('pajaros'); expect(fondoDe(T.BOSQUE, true)).toBe('grillos'); expect(fondoDe(T.COSTA, false)).toBe('olas');
  });
  it('correr da pasos más rápidos; de noche el fondo suena más seguido', () => {
    expect(ritmoPaso(true)).toBeLessThan(ritmoPaso(false)); expect(esperaFondo(true, 0.5)).toBeLessThan(esperaFondo(false, 0.5));
  });
});
