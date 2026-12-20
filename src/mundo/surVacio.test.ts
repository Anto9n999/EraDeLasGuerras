import { describe, it, expect } from 'vitest';
import * as M from './mundo';
import * as CU from '../juego/cuevas'; import * as MZ from '../juego/mazmorras'; import * as MI from '../juego/minas'; import * as PA from '../juego/pasos';
import * as ET from '../juego/eter'; import * as MR from '../juego/mar'; import * as BE from '../juego/bestias'; import * as C from '../juego/combate';
import * as FP from '../juego/faunaPolar'; import * as RE from '../juego/reinos';
/** v0.99.306: el desierto nevado del sur (Z5) no hereda campamentos, cuevas, mazmorras, nidos... del mundo de arriba. */
describe('Z5: sin cosas del mundo viejo', () => {
  const [x0, y0, x1, y1] = [6000, M.ALTO + 6500, 9000, M.ALTO + 9000];
  const tr = (x: number, y: number) => M.VELOCIDAD[M.tipoEn(x, y)] > 0;
  it('nada generado', { timeout: 120000 }, () => {
    const r: Record<string, number> = {
      cuevas: CU.cuevasEn(x0, y0, x1, y1, M.tipoEn).length, maz: MZ.mazmorrasEn(x0, y0, x1, y1, M.tipoEn).length,
      minas: MI.yacimientosEn(x0, y0, x1, y1, M.tipoEn).length, pasos: PA.pasosEn(x0, y0, x1, y1, (x, y) => M.tipoEn(x, y) === M.T.ESCALERA ? 1 : 0, tr).length,
      santuarios: ET.santuariosEn(x0, y0, x1, y1, M.tipoEn).length, tesoros: MR.tesorosEn(x0, y0, x1, y1, M.tipoEn).length,
      nidos: BE.nidosEn(x0, y0, x1, y1, M.tipoEn, tr).length, zonas: BE.zonasEn(x0, y0, x1, y1, M.tipoEn, tr).length,
      camps: C.campamentosEn(x0, y0, x1, y1, tr).length, nidosC: C.nidosEn(x0, y0, x1, y1, M.tipoEn, tr).length,
      polar: FP.faunaPolarEn(x0, y0, x1, y1, M.tipoEn, tr).length, jefes: FP.jefesEn(x0, y0, x1, y1, tr).length,
      ciudades: RE.ciudadesEn(x0, y0, x1, y1).length,
    };
    console.log('SURVACIO', JSON.stringify(r));
    expect(Object.values(r).reduce((a, b) => a + b, 0)).toBe(0);
  });
});
