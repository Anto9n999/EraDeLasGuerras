import { describe, expect, it } from 'vitest';
import { IDS_ITEMS, ITEMS } from '../juego/flora';
import { IDS_DIBUJADOS, LADO, pixeles } from './ingredientes';

describe('dibujos de los ingredientes', () => {
  it('todo ingrediente tiene el suyo, y no hay dibujos de más', () => {
    expect(IDS_ITEMS.filter((id) => ITEMS[id].tipo === 'ingrediente' && !IDS_DIBUJADOS.includes(id))).toEqual([]);
    expect(IDS_DIBUJADOS.filter((id) => !(id in ITEMS))).toEqual([]);
  });
  it('llenan la casilla, no se salen y no hay dos iguales', () => {
    const vistos = new Set<string>();
    for (const id of IDS_DIBUJADOS) {
      const p = pixeles(id)!; expect(p.length).toBe(LADO * LADO);
      const ys = p.flatMap((c, i) => (c ? [(i / LADO) | 0] : [])), xs = p.flatMap((c, i) => (c ? [i % LADO] : []));
      expect(Math.max(Math.max(...ys) - Math.min(...ys), Math.max(...xs) - Math.min(...xs)), id).toBeGreaterThan(23);
      expect(ys.length, id).toBeGreaterThan(180); vistos.add(JSON.stringify(p));
    }
    expect(vistos.size).toBe(IDS_DIBUJADOS.length);
  });
});
