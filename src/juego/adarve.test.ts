import { describe, expect, it } from 'vitest';
import * as A from './adarve';
import * as MU from './muros';
import { nuevaEconomia } from './economia';
const eco = (era = 2) => { const e = nuevaEconomia(); e.era = era; for (const r of ['madera', 'piedra', 'hierro'] as const) e.rec[r] = 9999; return e; };
const llano = () => 0;
/** muro de x=10 a 14 en y=10, con escalera en (12, 11) que sube hacia el norte */
const ciudad = () => { const e = eco(); for (let x = 10; x <= 14; x++) expect(MU.poner(e, x, 10)).toBeNull(); expect(MU.poner(e, 12, 11, 'escalera')).toBeNull(); return e; };
describe('U037: la muralla', () => {
  it('otro piso: encima de un muro, dos como mucho, y suma vida; al gastarla cae solo el de arriba', () => {
    const e = eco(); expect(MU.poner(e, 5, 5, 'piso')).toMatch(/encima/); MU.poner(e, 5, 5); expect(MU.poner(e, 5, 5, 'piso')).toBeNull(); const m = MU.muroEn(e, 5, 5)!;
    expect(m.alto).toBe(2); expect(m.vida).toBe(800); expect(MU.poner(e, 5, 5, 'piso')).toMatch(/dos pisos/);
    expect(MU.golpear(e, 5, 5, 450)).toBe(false); expect(m.alto ?? 1).toBe(1); expect(MU.golpear(e, 5, 5, 400)).toBe(true);
  });
  it('quitar solo el piso de arriba', () => { const e = eco(); MU.poner(e, 5, 5); MU.poner(e, 5, 5, 'piso'); expect(MU.quitarPiso(e, 5, 5)).toBe(true); expect(MU.muroEn(e, 5, 5)!.vida).toBe(400); expect(MU.quitarPiso(e, 5, 5)).toBe(false); });
  it('la escalera pide segunda era y un muro al lado; mira hacia él y no cuenta como tramo de la muralla', () => {
    const e1 = eco(1); MU.poner(e1, 5, 5); expect(MU.poner(e1, 5, 6, 'escalera')).toMatch(/segunda era/);
    const e = eco(); expect(MU.poner(e, 5, 6, 'escalera')).toMatch(/pegada/); const c = ciudad(); expect(MU.muroEn(c, 12, 11)!.rot).toBe(2); expect(MU.vecinos(c, 12, 10) & 1).toBe(0);
  });
  it('se sube por el pie de la escalera, se anda por arriba y no se cae por el borde', () => {
    const e = ciudad();
    expect(A.paso(e, 0, 12.5, 12.5, 12.5, 11.9, llano)).toBe(true); expect(A.paso(e, 0, 11.5, 11.5, 12.1, 11.5, llano)).toBe(false); expect(A.paso(e, 0, 13.5, 11.5, 13.5, 10.9, llano)).toBe(false);
    expect(A.paso(e, 2, 12.5, 11.1, 12.5, 10.9, llano)).toBe(true); expect(A.paso(e, 1, 12.9, 10.5, 13.1, 10.5, llano)).toBe(true);
    expect(A.paso(e, 1, 13.5, 10.9, 13.5, 11.1, llano)).toBe(false); expect(A.paso(e, 2, 12.5, 11.9, 12.5, 12.1, llano)).toBeNull();
    const p = { x: 13.5, y: 10.95 }; A.centrar(e, 1, p); expect(p.y).toBeLessThan(10.7);
  });
  it('la altura sube con la escalera y no da saltos', () => {
    const e = ciudad(); expect(A.altura(e, 12.5, 11.99, llano)).toBeLessThan(2); expect(A.altura(e, 12.5, 11.01, llano)).toBeGreaterThan(38); expect(A.altura(e, 13.5, 10.5, llano)).toBe(40); expect(A.altura(e, 13.5, 12.5, llano)).toBeNull();
    MU.poner(e, 13, 10, 'piso'); let z = A.altura(e, 12.5, 10.5, llano)!; for (let x = 12.5; x < 13.5; x += 0.02) { const q = A.altura(e, x, 10.5, llano)!; expect(Math.abs(q - z)).toBeLessThan(6); z = q; }
  });
  it('un soldado encuentra la escalera, llega al sitio pedido y vuelve a bajar', () => {
    const e = ciudad(), u: A.Andante = { id: 1, x: 12.5, y: 15.5 };
    const anda = (meta: { x: number; y: number; arriba: boolean }) => { for (let i = 0; i < 900; i++) { const s = A.siguiente(e, u, meta, () => false, llano, 0.05); if (!s) break; const d = Math.hypot(s.x - u.x, s.y - u.y), k = Math.min(1, 0.1 / Math.max(d, 1e-6)), nx = u.x + (s.x - u.x) * k, ny = u.y + (s.y - u.y) * k, p = A.paso(e, u.capa ?? 0, u.x, u.y, nx, ny, llano); expect(p).not.toBe(false); u.capa = A.capaEn(e, u.capa || (p ? 2 : 0), nx, ny); u.x = nx; u.y = ny; if (!meta.arriba && !u.capa) break; } };
    anda({ x: 14.5, y: 10.5, arriba: true }); expect(u.capa).toBe(1); expect(u.x).toBeCloseTo(14.5, 0); expect(u.y).toBeCloseTo(10.5, 0);
    anda({ x: 12.5, y: 20, arriba: false }); expect(u.capa).toBe(0); expect(u.y).toBeGreaterThan(12);
  });
  it('sin escalera que llegue, nadie sube', () => { const e = eco(); MU.poner(e, 5, 5); expect(A.siguiente(e, { id: 1, x: 5, y: 9 }, { x: 5, y: 5, arriba: true }, () => false, llano, 0.1)).toBeNull(); });
});
