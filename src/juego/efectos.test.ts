// @ts-ignore: solo en las pruebas (Node)
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ESCALA, FUERZA, RECETAS, TINTINEOS, ajuste, notaTrazo, subir } from './efectos';
describe('efectos de sonido', () => {
  const R = Object.entries(RECETAS);
  it('cada receta suena a algo y sus archivos existen y están medidos', () => { for (const [e, r] of R) { expect(!!r.de || !!r.notas, e).toBe(true); for (const n of r.de ?? []) { expect(existsSync(`public/audio/${n}.ogg`), n).toBe(true); expect(existsSync(`public/audio/wav/${n}.wav`), `copia sin ogg de ${n}`).toBe(true); expect(FUERZA[n], n).toBeDefined(); } } });
  it('todas las notas son de la misma escala', () => { for (const n of [...R.flatMap(([, r]) => r.notas ?? []), ...Object.values(TINTINEOS).flatMap((t) => t.notas)]) expect(ESCALA).toContain(n); });
  it('las variaciones de un mismo efecto quedan igual de fuertes (menos de 3 dB) y ninguna satura', () => { for (const [e, r] of R) { const q = (r.de ?? []).map((n) => FUERZA[n][0] + 20 * Math.log10(ajuste(n, r.a!))); if (q.length) expect(Math.max(...q) - Math.min(...q), e).toBeLessThan(3); for (const n of r.de ?? []) expect(FUERZA[n][1] + 20 * Math.log10(ajuste(n, r.a!)), n).toBeLessThanOrEqual(1.001); } });
  it('subir se queda en la escala', () => { expect(subir(72, 2)).toBe(76); expect(subir(96, 5)).toBe(96); expect(subir(55, -3)).toBe(55); });
  it('al pintar de seguido, la nota sube y baja sin saltos', () => { const n = [60, 62, 64]; expect([0, 1, 2, 3, 4, 5].map((i) => notaTrazo(i, n))).toEqual([60, 62, 64, 62, 60, 62]); });
});
