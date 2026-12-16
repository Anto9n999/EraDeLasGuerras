import { describe, it, expect } from 'vitest';
import { nuevosEscombros, crear, despejar, reciclarTodo, animo, resumen } from './escombros';
describe('escombros', () => {
  it('guardan el 40 % de piedra, madera y hierro (no del oro)', () => {
    const l = nuevosEscombros(); const e = crear(l, 'cuartel', { x: 5, y: 5, w: 4, h: 3 }, { madera: 100, piedra: 50, oro: 80, hierro: 10 });
    expect(e.rec).toEqual({ madera: 40, piedra: 20, hierro: 4 });
  });
  it('construir encima los limpia y devuelve el material; solo los que se pisan', () => {
    const l = nuevosEscombros(); crear(l, 'casa', { x: 0, y: 0, w: 2, h: 2 }, { madera: 50 }); crear(l, 'casa', { x: 10, y: 10, w: 2, h: 2 }, { madera: 50 });
    expect(despejar(l, { x: 1, y: 1, w: 2, h: 2 })).toEqual({ madera: 20 }); expect(l.length).toBe(1);
    expect(resumen(l)).toEqual({ madera: 20 }); expect(reciclarTodo(l)).toEqual({ madera: 20 }); expect(l.length).toBe(0);
  });
  it('el ánimo baja con los escombros hasta un tope', () => { expect(animo(0)).toBe(0); expect(animo(3)).toBe(-3); expect(animo(50)).toBe(-6); });
});
