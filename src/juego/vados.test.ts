import { describe, it, expect } from 'vitest';
import * as M from '../mundo/mundo';

describe('vados (v0.60)', () => {
  it('hay vados en los ríos y se cruzan mucho más rápido que el río', () => {
    let vados = 0, rios = 0, uno: [number, number] | null = null;
    for (let y = 4000; y < 6000 && vados < 30; y += 2) for (let x = 4000; x < 6000 && vados < 30; x += 5) {
      if (M.tipoEn(x, y) !== M.T.RIO) continue;
      rios++;
      if (M.esVado(x, y)) { vados++; uno ??= [x, y]; }
    }
    expect(rios).toBeGreaterThan(20);
    expect(vados).toBeGreaterThan(0);
    expect(vados / rios).toBeLessThan(0.3); // son pocos: pasos que vale la pena controlar
    const [x, y] = uno!;
    expect(M.velEn(x, y)).toBe(M.VEL_VADO);
    expect(M.VEL_VADO).toBeGreaterThan(M.VELOCIDAD[M.T.RIO] * 2);
  }, 180000);
  it('fuera del río no hay vados', () => {
    for (let i = 0; i < 200; i++) { const x = 3000 + i * 37, y = 5000 + i * 11; if (M.tipoEn(x, y) !== M.T.RIO) expect(M.esVado(x, y)).toBe(false); }
  });
});
