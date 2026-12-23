import { describe, expect, it } from 'vitest';
import * as LH from './lugaresHistoria';
import * as H from './historias';
import * as MAR from './mar';
import * as M from '../mundo/mundo';
const terreno = (x: number, y: number) => { const t = M.tipoEn(Math.floor(x), Math.floor(y)); return MAR.navegable(t) ? 'agua' as const : M.VELOCIDAD[t] > 0 ? 'tierra' as const : 'roca' as const; };
describe('lugares de las historias en el mapa de verdad', () => {
  it('todas las estancias de incógnito tienen taberna (sin ella el capítulo no se puede hacer)', () => {
    const sin: string[] = []; let n = 0;
    for (const id of H.IDS) H.HISTORIAS[id].caps.forEach((c, i) => { if (c.obj.t !== 'estancia') return; n++; if (!LH.piezaDe(H.HISTORIAS[id].imperio, c.obj.donde, ['taberna'], terreno)) sin.push(`${id} ${i + 1}`); });
    expect(n).toBeGreaterThan(5); expect(sin).toEqual([]);
  });
  it('ninguna historia pasa en un puesto', () => { for (const id of H.IDS) for (const d of ['capital', 'aldea'] as const) expect(LH.ciudadDe(H.HISTORIAS[id].imperio, d).rango, `${id} ${d}`).not.toBe('puesto'); });
});
