import { expect, it } from 'vitest';
import { azarCon, dejaCon, DIFICULTADES, dificultad, normalizarDif, ORDEN_DIFICULTAD } from './dificultad';
import { DEJA, dejaDe } from './fuerzaHorda';
it('Tranquilo es más fácil que Normal y Difícil más duro, en todo', () => {
  const [t, n, d] = ORDEN_DIFICULTAD.map((i) => DIFICULTADES[i]);
  for (const k of ['horda', 'roban', 'desgracias', 'avance', 'danoRey'] as const) { expect(t[k]).toBeLessThan(n[k]); expect(d[k]).toBeGreaterThan(n[k]); }
  expect(t.entreHordas).toBeGreaterThan(n.entreHordas); expect(d.entreHordas).toBeLessThan(n.entreHordas); expect(t.fin).toBe(false);
  for (const k of ['horda', 'entreHordas', 'desgracias', 'avance', 'danoRey'] as const) expect(n[k]).toBe(1);
});
it('en el mundo compartido siempre es Normal, y lo desconocido también', () => { expect(dificultad('dificil', false)).toBe(DIFICULTADES.normal); expect(dificultad('dificil', true)).toBe(DIFICULTADES.dificil); expect(normalizarDif('x')).toBe('normal'); expect(normalizarDif(undefined)).toBe('normal'); });
it('el robo máximo es el de la tabla, y las primeras hordas roban menos', () => {
  expect(1 - dejaCon(DEJA, DIFICULTADES.tranquilo)).toBeCloseTo(0.15); expect(dejaCon(DEJA, DIFICULTADES.normal)).toBeCloseTo(DEJA); expect(1 - dejaCon(DEJA, DIFICULTADES.dificil)).toBeCloseTo(0.45);
  expect(dejaCon(dejaDe(1), DIFICULTADES.normal)).toBeGreaterThan(DEJA);
});
it('las desgracias pasan la mitad de veces en Tranquilo', () => { let n = 0; for (let i = 0; i < 1000; i++) if (azarCon(DIFICULTADES.tranquilo, () => i / 1000)() < 0.2) n++; expect(n).toBe(100); });
