import { describe, it, expect } from 'vitest';
import { buscarRuta } from './ruta';

describe('v0.99.4 la gente prefiere los caminos', () => {
  it('da un pequeño rodeo para ir por el camino en vez de cruzar el campo', () => {
    // de (0,5) a (20,5); hay un camino recto en la fila y=0 con bajadas en x=0 y x=20
    const camino = (x: number, y: number) => y === 0 || ((x === 0 || x === 20) && y >= 0 && y <= 5);
    const pisable = () => true;
    const sin = buscarRuta(0.5, 5.5, 20.5, 5.5, pisable)!;
    expect(sin.every(([, y]) => y > 4)).toBe(true); // sin preferencia: recto por el campo
    const con = buscarRuta(0.5, 5.5, 20.5, 5.5, pisable, 6000, true, (x, y) => (camino(x, y) ? 0.35 : 1))!;
    expect(con.some(([, y]) => y < 1)).toBe(true); // con preferencia: sube al camino
  });
});
