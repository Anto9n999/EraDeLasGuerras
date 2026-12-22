import { expect, test } from 'vitest';
import * as M from '../mundo/mundo';
import { AGUA, LADO, enCasilla, relieve } from './relieve';
import { FORMACIONES, FORMAS3D, MENUDO } from './campo';
import { ESPECIES } from '../mundo/arboles';
import { ARBOLES } from '../juego/variedades';

const SITIOS = [[526, 92], [2381 >> 4, 28765 >> 4], [7226 >> 4, 10060 >> 4], [25932 >> 4, 4106 >> 4]];
test('los trozos casan: la misma esquina tiene la misma altura y el mismo desvío en los dos lados', () => {
  for (const [a, b] of SITIOS) { const r = relieve(a * LADO, b * LADO, () => true), q = relieve((a + 1) * LADO, b * LADO, () => true);
    for (let j = 0; j < LADO; j++) { const x = (a + 1) * LADO, y = b * LADO + j; for (const k of [0, 1]) expect(r.d[(j * (LADO + 1) + LADO) * 2 + k]).toBe(q.d[j * (LADO + 1) * 2 + k]); if (M.nivelEn(x - 1, y) === M.nivelEn(x, y)) { expect(r.z[(j * LADO + LADO - 1) * 4 + 1]).toBe(q.z[j * LADO * 4]); expect(r.z[(j * LADO + LADO - 1) * 4 + 3]).toBe(q.z[j * LADO * 4 + 2]); } } }
});
test('hay lomas de verdad, el agua queda hundida y donde se construye el suelo es liso', () => {
  let alto = 0; for (const [a, b] of SITIOS) { const x0 = a * LADO, y0 = b * LADO, r = relieve(x0, y0, () => true), l = relieve(x0, y0, () => false); expect(Math.max(...l.z, ...l.d)).toBe(0); expect(l.liso.every((v) => v === 1)).toBe(true);
    for (let k = 0; k < LADO * LADO; k++) { alto = Math.max(alto, enCasilla(r, k, 0.5, 0.5)); if (M.esAgua(M.tipoEn(x0 + (k % LADO), y0 + Math.floor(k / LADO)))) expect(Math.max(...r.z.subarray(k * 4, k * 4 + 4))).toBeLessThanOrEqual(0); expect(Math.min(...r.z.subarray(k * 4, k * 4 + 4))).toBeGreaterThanOrEqual(AGUA); } }
  expect(alto).toBeGreaterThan(20);
});
test('cada especie de árbol tiene la forma de su modelo', () => {
  const V: Record<string, string> = { copa: 'redondo', ovalo: 'alamo', sombrilla: 'paraguas', retorcido: 'acacia', manglar: 'mangle' };
  for (const e of ESPECIES) expect(FORMAS3D[e.pintor ? V[ARBOLES[e.pintor].forma] ?? ARBOLES[e.pintor].forma : e.forma], e.nombre).toBeTruthy();
  expect(Object.keys(MENUDO).length + Object.keys(FORMACIONES).length).toBeGreaterThan(20);
});
