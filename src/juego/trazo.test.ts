import { describe, expect, it } from 'vitest';
import { clave } from './caminos';
import { empezar, marcar, mover } from './trazo';
const c = (...l: [number, number][]) => l.map(([x, y]) => clave(x, y));
/** un clic mantenido que pasa por esos puntos */
const arrastre = (m: number[], p: [number, number][], area = false) => { const t = empezar(m, ...p[0], false); for (const q of p.slice(1)) mover(t, ...q, area ? undefined : m); return marcar(m, t, area); };
const ord = (l: number[]) => [...l].sort((a, b) => a - b);

describe('pintar casilla a casilla', () => {
  it('el primer clic marca y el segundo en la misma casilla la borra', () => {
    const a = arrastre([], [[3, 3]]); expect(a).toEqual(c([3, 3]));
    expect(arrastre(a, [[3, 3]])).toEqual([]);
    expect(arrastre(arrastre(a, [[3, 3]]), [[3, 3]])).toEqual(a);
  });
  it('con el mismo clic, volver a pasar por encima no borra', () => {
    expect(arrastre([], [[0, 0], [1, 0], [2, 0], [1, 0], [2, 0]])).toEqual(c([0, 0], [1, 0], [2, 0]));
    expect(arrastre([], [[0, 0], [2, 0], [0, 0]])).toEqual(c([0, 0]));
  });
  it('un arrastre que empieza en libre y cruza lo marcado no lo borra', () => {
    const a = c([2, 0], [2, 1]); expect(ord(arrastre(a, [[0, 0], [4, 0]]))).toEqual(ord(c([2, 0], [2, 1], [0, 0], [1, 0], [3, 0], [4, 0])));
  });
  it('un arrastre que empieza en marcada borra todo lo que toca, sin marcar nada', () => {
    const a = c([0, 0], [1, 0], [2, 0], [3, 0], [4, 0]);
    expect(arrastre(a, [[1, 0], [3, 0]])).toEqual(c([0, 0], [4, 0])); // ratón rápido: también la del medio
    expect(arrastre(a, [[1, 0], [2, 0], [2, 3], [1, 0]])).toEqual(c([0, 0], [3, 0], [4, 0]));
  });
  it('desde el final de una línea, arrastrar hacia lo libre la alarga o dobla la esquina', () => {
    const a = c([0, 0], [1, 0], [2, 0]);
    expect(ord(arrastre(a, [[2, 0], [2, 1], [2, 3]]))).toEqual(ord([...a, ...c([2, 1], [2, 2], [2, 3])]));
    expect(arrastre(a, [[2, 0], [2, 1], [1, 0], [0, 0]])).toEqual([]); // un temblor de una casilla no decide
    expect(ord(arrastre(a, [[2, 0], [2, 3], [2, 0]]))).toEqual(ord(a)); // y volver con el mismo clic no borra
  });
  it('borra siguiendo la mano, no en línea recta', () => {
    const a = c([0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 1]);
    expect(arrastre(a, [[0, 0], [2, 0], [2, 2]])).toEqual(c([1, 1]));
  });
  it('los rectángulos marcan y borran por área', () => {
    const a = arrastre([], [[0, 0], [2, 2]], true); expect(a).toHaveLength(9);
    expect(arrastre(a, [[0, 0], [1, 1]], true)).toHaveLength(5);
    expect(arrastre(a, [[0, 0], [2, 2], [0, 0]], true)).toHaveLength(8); // al encoger el rectángulo, lo que sale se recupera
  });
  it('no cambia la lista que recibe', () => { const a = c([1, 1]); arrastre(a, [[1, 1]]); expect(a).toEqual(c([1, 1])); });
});
