import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as M from '../mundo/mundo';

/** Busca un solar en bosque con árboles y matas. */
function solarConMaleza() {
  for (let y = 3000; y < 9000; y += 7) for (let x = 3000; x < 9000; x += 7)
    if (M.tipoEn(x, y) === M.T.BOSQUE && M.malezaDe(x, y).some(([a, b]) => M.hayArbol(M.tipoEn(a, b), a, b))) return { x, y };
  throw new Error('sin bosque');
}

describe('despejar el solar antes de construir (v0.55)', () => {
  it('los obreros despejan matas y árboles y luego empieza la obra', () => {
    const { x, y } = solarConMaleza();
    const maleza = M.malezaDe(x, y);
    expect(maleza.length).toBeGreaterThan(0);
    const e = E.nuevaEconomia(), ciudad = { x: x + 10, y, radio: 20, nivel: 1, nombre: 'x' } as E.Ciudad;
    const b: E.Edificio = { id: 1, tipo: 'casa', x, y, nivel: 1, obra: 8, obraTotal: 8, factor: 1, despejar: maleza.map((c) => [...c] as [number, number]) };
    e.edificios.push(b);
    E.simular(e, ciudad, E.LIMPIAR_T * 0.9);
    expect(b.obra).toBe(8); // aún despejando: la obra no avanza
    E.simular(e, ciudad, E.LIMPIAR_T * maleza.length);
    expect(b.despejar).toBeUndefined();
    expect(M.malezaDe(x, y)).toEqual([]);
    for (const [a, c] of maleza) { expect(M.estaDespejado(a, c)).toBe(true); expect(M.tipoEn(a, c)).not.toBe(M.T.BOSQUE); }
    expect(M.porRedibujar.length).toBeGreaterThan(0);
    E.simular(e, ciudad, 9);
    expect(b.obra).toBe(0);
  });
});
