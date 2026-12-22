import { describe, expect, it } from 'vitest';
import { ARBOLES, FICHAS, arbolDe, escalon, ficha, fichaDe, sigue, simplifica } from './maqueta';
describe('maqueta de la vista de lejos', () => {
  it('los árboles y las fichas son simples y miran hacia fuera', () => {
    for (const d of Object.values(ARBOLES)) { expect(d.length / 21).toBeLessThan(80); let fuera = 0; for (let i = 0; i < d.length; i += 21) { const c = [0, 1, 2].map((k) => (d[i + k] + d[i + 7 + k] + d[i + 14 + k]) / 3); if (d[i + 3] * c[0] + d[i + 4] * c[1] + d[i + 5] * (c[2] - 1) > -0.05) fuera++; } expect(fuera / (d.length / 21)).toBeGreaterThan(0.6); expect(d.every(Number.isFinite)).toBe(true); }
    for (const n of Object.keys(FICHAS)) { const f = ficha(n, ['#aa8844', '#223344', '#ff0000']); expect(f.t).toBeGreaterThan(5); expect(f.t).toBeLessThan(260); expect(f.p.length).toBe(f.t * 9); expect(f.c.length).toBe(f.t * 3); }
  });
  it('cada sitio tiene su ficha', () => { for (const m of ['s_campamento1', 's_campamento3', 's_nido', 's_veta0', 's_gema1', 'z_cristalito0', 's_cueva', 's_mazmorra', 's_grieta', 's_cubil', 's_santuario', 's_tesoro', 's_torre', 's_atalaya', 's_faro', 's_estatuarey', 's_arbolgigante', 's_ruina', 's_fortaleza', 's_banda', 's_tienda']) expect(fichaDe(m), m).toBeTruthy(); });
  it('al cambiar de escalón no hay saltos: el que sigue mide el doble y es el mismo árbol del escalón siguiente', () => {
    const a = escalon(2.501, 10), b = escalon(2.499, 10); expect(b.m).toBe(a.m + 1); expect(a.f).toBeCloseTo(1, 1); expect(b.f).toBeCloseTo(0, 1);
    for (let i = -20; i < 20; i++) for (let j = -20; j < 20; j++) { let n = 0; for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (sigue(2, i * 2 + x, j * 2 + y)) { n++; expect(arbolDe(2, i * 2 + x, j * 2 + y)).toEqual(arbolDe(3, i, j)); } expect(n).toBe(1); }
  });
  it('al simplificar se quedan las caras grandes, de un color cada una', () => { const cara = (l: number) => ({ o: [0, 0, 0], u: [l, 0, 0], v: [0, l, 0], n: [0, 0, 1] }), q = simplifica({ caras: [...Array(6)].map(() => cara(40)).concat([...Array(30)].map(() => cara(2))), bolas: [] as { c: number[]; r: number }[], color: () => [10, 20, 30] }, 4); expect(q.t).toBe(12); expect([...q.c.slice(0, 3)]).toEqual([10, 20, 30]); });
});
