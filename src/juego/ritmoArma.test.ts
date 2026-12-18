import { describe, it, expect } from 'vitest';
import { PATRONES, angulo, duracion, acierta, otroPatron, aMarca } from './ritmoArma';

describe('rueda de ritmo (v0.99.226)', () => {
  it('hay 20 patrones distintos', () => {
    expect(PATRONES.length).toBe(20);
    expect(new Set(PATRONES.map((p) => p.id)).size).toBe(20);
  });
  it('sigue el patrón: 2 a la derecha, 1 a la izquierda…', () => {
    const p = PATRONES.find((x) => x.id === 'dos_y_una')!;
    expect(angulo(p, 0)).toBeCloseTo(0);
    expect(angulo(p, 0.25)).toBeCloseTo(0.25); // a la derecha, 1 vuelta/s
    expect(angulo(p, 2 + 0.25 / 0.9)).toBeCloseTo(0.75); // ya volviendo a la izquierda
    expect(duracion(p)).toBeGreaterThan(3);
  });
  it('acierta solo cerca de la marca; las armas largas tienen dos trozos', () => {
    expect(acierta(0.02, false)).toBe(true);
    expect(acierta(0.98, false)).toBe(true);
    expect(acierta(0.5, false)).toBe(false);
    expect(acierta(0.5, true)).toBe(true);
    expect(aMarca(0.9)).toBeCloseTo(0.1);
  });
  it('el patrón siguiente siempre cambia', () => {
    for (let i = 0; i < 20; i++) expect(otroPatron(i, () => 0.999)).not.toBe(i);
    expect(otroPatron(0, () => 0)).toBe(1);
  });
});
