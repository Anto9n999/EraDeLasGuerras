import { describe, it, expect } from 'vitest';
import * as BQ from './bosques';
import * as M from '../mundo/mundo';

describe('bosques que se recuperan o se pierden', () => {
  it('rebrote según lo talado alrededor', () => {
    expect(BQ.tiempoRebrote(0.2, false)).toBe(BQ.REBROTE_BASE);
    expect(BQ.tiempoRebrote(0.6, false)).toBeGreaterThan(BQ.REBROTE_BASE);
    expect(BQ.tiempoRebrote(0.9, false)).toBe(Infinity);
    expect(BQ.tiempoRebrote(0.9, true)).toBeLessThan(BQ.REBROTE_BASE);
    expect(BQ.estadoBosque(0.9, false)).toBe('perdido');
    expect(BQ.densidad(0, 0)).toBe(0);
  });
  it('un bosque arrasado no rebrota; con vivero sí', { timeout: 30000 }, () => {
    let cx = 0, cy = 0, n = 0;
    const [ix, iy] = M.inicio();
    for (let r = 0; r < 300 && !n; r += 2) for (let i = -r; i <= r && !n; i += 2) { const x = ix + i, y = iy + r; if (M.hayArbol(M.tipoEn(x, y), x, y)) { const a = M.talaAlrededor(x, y, BQ.RADIO_TALA); if (a.vivos >= 6) { cx = x; cy = y; n = a.vivos; } } }
    expect(n).toBeGreaterThan(0);
    const r = BQ.RADIO_TALA;
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) M.talar(x, y, 1000);
    const a = M.talaAlrededor(cx, cy, r); expect(BQ.densidad(a.tocones, a.vivos)).toBeGreaterThanOrEqual(BQ.PIERDE);
    const t = (x: number, y: number, perdido: boolean) => { if (perdido) return Infinity; const q = M.talaAlrededor(x, y, r); return BQ.tiempoRebrote(BQ.densidad(q.tocones, q.vivos), false); };
    M.rebrotar(1000 + BQ.REBROTE_BASE * 0.6, t); // a los 10 min se decide: el centro arrasado se pierde
    for (let i = 1; i <= 6; i++) M.rebrotar(1000 + BQ.REBROTE_BASE * 3 * i, t);
    expect(M.esTocon(cx, cy)).toBe(true); // el centro se ha perdido, aunque los bordes rebroten
    const ahora = 1000 + BQ.REBROTE_BASE * 20;
    M.rebrotar(ahora, () => BQ.tiempoRebrote(1, true)); // llega un vivero: se replanta
    expect(M.rebrotar(ahora + BQ.REBROTE_BASE, () => BQ.tiempoRebrote(1, true)).some(([x, y]) => x === cx && y === cy)).toBe(true);
  });
});
