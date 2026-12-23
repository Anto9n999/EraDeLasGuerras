import { afterEach, expect, it } from 'vitest';
import * as D from './despejado';
import { campamentosEn } from '../juego/combate';
afterEach(() => D.ponerReino());
it('dentro del reino no quedan campamentos y fuera sí', () => {
  const todos = campamentosEn(7000, 7000, 9000, 9000, () => true), c = todos[0]; expect(c).toBeTruthy();
  D.ponerReino(c.x, c.y, 14); const quedan = campamentosEn(7000, 7000, 9000, 9000, () => true);
  expect(quedan.length).toBeLessThan(todos.length); expect(quedan.every((q) => Math.hypot(q.x - c.x, q.y - c.y) >= 24)).toBe(true);
  D.ponerReino(); expect(campamentosEn(7000, 7000, 9000, 9000, () => true).length).toBe(todos.length);
});
