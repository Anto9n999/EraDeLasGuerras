import { expect, test } from 'vitest';
import { bloquesDe, piezasRedil } from './parcelas';
const b = { x: 100, y: 100 };
test('cada corral queda cerrado, con un solo portillo y sin cercas dobles', () => {
  const L = piezasRedil(b, () => true), D = [[0, -1], [1, 0], [0, 1], [-1, 0]], lados = new Set<string>();
  expect(L).toHaveLength(20);
  for (let n = 0; n < bloquesDe(b).length; n++) expect(L.filter((q) => q.corral === n && q.puerta >= 0)).toHaveLength(1);
  for (const q of L) for (const l of [...q.lados, ...(q.puerta >= 0 ? [q.puerta] : [])]) { const [a, c] = D[l], k = [2 * q.x + a, 2 * q.y + c].join(); expect(lados.has(k)).toBe(false); lados.add(k); }
  for (const q of L) D.forEach(([a, c]) => { const v = L.find((w) => w.x === q.x + a && w.y === q.y + c); if (v?.corral !== q.corral) expect(lados.has([2 * q.x + a, 2 * q.y + c].join())).toBe(true); });
});
test('donde hay un camino no hay corral, y la cerca lo rodea', () => { const L = piezasRedil(b, (x, y) => !(x === 98 && y === 98)); expect(L).toHaveLength(19); expect(L.find((q) => q.x === 99 && q.y === 98)!.lados.concat(L.find((q) => q.x === 99 && q.y === 98)!.puerta)).toContain(3); });
