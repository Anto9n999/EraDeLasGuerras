import { describe, it, expect } from 'vitest';
import { HUELLA, tam, rectDe, puertaRect, casillas, contiene } from './huella';
import { DEF } from './economia';
describe('huella de los edificios', () => {
  it('por defecto 2×2 y al girar se intercambian ancho y alto', () => {
    expect(tam({ tipo: 'casa' })).toEqual([2, 2]);
    expect(tam({ tipo: 'cuartel' })).toEqual([4, 3]); expect(tam({ tipo: 'cuartel', rot: 1 })).toEqual([3, 4]); expect(tam({ tipo: 'cuartel', rot: 2 })).toEqual([4, 3]); expect(tam({ tipo: 'cuartel', rot: 3 })).toEqual([3, 4]);
  });
  it('todos los tipos de la tabla existen y los importantes son más grandes que una casa', () => {
    for (const t of Object.keys(HUELLA)) expect(DEF[t as keyof typeof DEF], t).toBeTruthy();
    for (const t of ['cuartel', 'central_bomberos', 'jefatura', 'hospital_general', 'arsenal']) { const [w, h] = tam({ tipo: t }); expect(w * h).toBeGreaterThan(4); }
  });
  it('rectángulo, casillas, puerta y contiene concuerdan', () => {
    const b = { tipo: 'jefatura', x: 10, y: 20, rot: 1 };
    expect(rectDe(b)).toEqual({ x: 10, y: 20, w: 3, h: 4 }); expect(casillas(b).length).toBe(12);
    expect(puertaRect(b)).toEqual({ x: 10, y: 24, w: 2, h: 1 }); expect(contiene(b, 12, 23)).toBe(true); expect(contiene(b, 13, 20)).toBe(false);
    expect(puertaRect({ tipo: 'casa', x: 5, y: 5 })).toEqual({ x: 5, y: 7, w: 2, h: 1 });
  });
});
