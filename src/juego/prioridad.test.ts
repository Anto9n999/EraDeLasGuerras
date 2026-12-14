import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as O from './obras';

const ciudad = (): E.Ciudad => ({ nombre: 'x', x: 100, y: 100, radio: 14, nivel: 1 });
const correr = (e: E.Economia, c: E.Ciudad, seg: number) => { for (let t = 0; t < seg; t += 0.25) { O.actualizarObreros(e, c, 0.25); E.simular(e, c, 0.25); } };
const obra = (id: number, x: number, prioridad?: number): E.Edificio => ({ id, tipo: 'casa', x, y: 100, nivel: 1, obra: 10, obraTotal: 10, factor: 1, falta: { madera: 60 }, prioridad });

describe('prioridad de obras (v0.70)', () => {
  it('los obreros van antes a la obra de prioridad alta aunque esté más lejos', () => {
    const e = E.nuevaEconomia(); e.obreros = []; e.poblacion = 0;
    e.edificios.push(obra(1, 104), obra(2, 125, 3));
    correr(e, ciudad(), 0.5);
    expect(e.obreros.every((o) => o.obj === 2)).toBe(true);
  });
  it('una obra en pausa no recibe obreros ni avanza; al quitar la pausa, sí', () => {
    const e = E.nuevaEconomia(); e.obreros = []; e.poblacion = 0;
    const b = obra(1, 104, 0);
    e.edificios.push(b);
    correr(e, ciudad(), 30);
    expect(e.obreros.every((o) => o.estado === 'libre')).toBe(true);
    expect(b.obra).toBe(10);
    b.prioridad = undefined;
    correr(e, ciudad(), 60);
    expect(b.obra).toBe(0);
  });
});
