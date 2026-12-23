import { afterEach, describe, expect, it } from 'vitest';
import { FALTA, PC, conPresupuesto, mirarCelda } from './presupuestoCelda';
import * as P from './pasos';
import * as ET from './eter';
import * as M from '../mundo/mundo';
afterEach(() => { FALTA.oscuro = false; });
describe('búsquedas del mapa sin calcular terreno en el hilo del juego', () => {
  it('si falta el terreno, la celda no se guarda y la búsqueda queda a medias; luego se completa', () => {
    const c = new Map<string, number>(); let hay = false; const mira = () => conPresupuesto(50, () => mirarCelda(c, 'a', () => { if (!hay) throw FALTA; return 7; }));
    const r = mira(); expect(r.v).toBe(false); expect(r.completo).toBe(false); expect(c.size).toBe(0); expect(PC.enCelda).toBe(false); hay = true; expect(mira().v).toBe(true); expect(c.get('a')).toBe(7);
  });
  it('lo que está en la niebla se deja sin insistir', () => { const c = new Map<string, number>(); FALTA.oscuro = true; const r = conPresupuesto(50, () => mirarCelda(c, 'a', () => { throw FALTA; })); expect(r.completo).toBe(true); expect(c.size).toBe(0); });
  it('un fallo de verdad no se tapa', () => { expect(() => mirarCelda(new Map(), 'a', () => { throw new Error('x'); })).toThrow('x'); expect(PC.enCelda).toBe(false); });
  it('interrumpir la búsqueda no cambia lo que se encuentra', () => {
    let n = 0; const tipo = (x: number, y: number) => { if (PC.hasta !== Infinity && n++ < 40) throw FALTA; return M.tipoEn(x, y); }, caja = [8000, 8000, 9000, 9000] as const;
    conPresupuesto(5000, () => ET.santuariosEn(...caja, tipo)); const a = ET.santuariosEn(...caja, tipo).map((z) => z.clave).sort(); expect(a).toEqual([...new Set(a)]); expect(ET.santuariosEn(...caja, M.tipoEn).map((z) => z.clave).sort()).toEqual(a); expect(typeof P.pasosEn).toBe('function');
  });
});
