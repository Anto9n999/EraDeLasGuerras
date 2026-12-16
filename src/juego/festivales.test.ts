import { describe, it, expect } from 'vitest';
import { nuevoFes, celebrar, efectos, enCurso, coste, DURACION } from './festivales';
const rico = { comida: 9999, oro: 9999 };
describe('festivales', () => {
  it('se celebra una vez por estación y da efectos mientras dura', () => {
    const s = nuevoFes(); const r = celebrar(s, 'verano', 5, 1000, rico, 50); expect(r.ok).toBe(true);
    expect(efectos(s, 2000).animo).toBeGreaterThan(0); expect(enCurso(s, 1000 + DURACION * 1000 + 1)).toBe(false); expect(efectos(s, 1000 + DURACION * 1000 + 1).animo).toBe(0);
    expect(celebrar(s, 'verano', 5, 400000, rico, 50).ok).toBe(false);
    expect(celebrar(s, 'otono', 6, 400000, rico, 50).ok).toBe(true);
  });
  it('cuesta más cuanta más gente y exige poder pagarlo', () => {
    expect(coste(200).oro).toBeGreaterThan(coste(20).oro);
    expect(celebrar(nuevoFes(), 'invierno', 1, 0, { comida: 1, oro: 1 }, 100).ok).toBe(false);
  });
  it('no se solapan', () => { const s = nuevoFes(); celebrar(s, 'primavera', 1, 0, rico, 10); expect(celebrar(s, 'verano', 2, 1000, rico, 10).ok).toBe(false); });
});
