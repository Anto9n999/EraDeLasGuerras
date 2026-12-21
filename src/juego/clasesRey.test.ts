import { describe, it, expect } from 'vitest';
import * as CLR from './clasesRey';
import * as CNC from './conciencia';
describe('clases del Rey', () => {
  it('las ocultas dependen de la conciencia', () => {
    const c = CNC.nuevo();
    for (const id of CLR.VISIBLES) expect(CLR.abierta(id, c)).toBe(true);
    expect(CLR.abierta('paladin', c)).toBe(false); expect(CLR.abierta('sombrio', c)).toBe(false); expect(CLR.abierta('embaucador', c)).toBe(false);
    c.valor = 70; expect(CLR.abierta('paladin', c)).toBe(true); c.valor = -70; expect(CLR.abierta('sombrio', c)).toBe(true);
    const e = CLR.nuevo(); expect(CLR.elegir(e, 'sombrio', c)).toBe(true); c.valor = 0; expect(CLR.revisar(e, c)).toBe('sombrio'); expect(e.actual).toBe('guerrero');
  });
  it('el especial se carga golpeando y sube la maestría', () => {
    const e = CLR.nuevo(); expect(CLR.cargar(e, 3)).toBe(false);
    CLR.elegir(e, 'guerrero', CNC.nuevo());
    let lleno = false; for (let i = 0; i < 10 && !lleno; i++) lleno = CLR.cargar(e, 5);
    expect(lleno).toBe(true); expect(CLR.listo(e)).toBe(true);
    for (let i = 0; i < 9; i++) { CLR.gastar(e); }
    expect(CLR.gastar(e)).toBe(true); expect(CLR.nivelMaestria(e.maestria.guerrero!)).toBe(2);
    expect(CLR.bono(e, 'vida')).toBeCloseTo(88); expect(CLR.bono(e, 'vida', 1.5)).toBeCloseTo(132);
  });
  it('cambiar cuesta más cada vez y todas tienen especial', () => {
    expect(CLR.costeCambio(0, 3)).toBe(0); expect(CLR.costeCambio(2, 1)).toBeGreaterThan(CLR.costeCambio(1, 1));
    for (const id of CLR.IDS_CLASE) { expect(CLR.CLASES[id].especial.golpe.mult).toBeGreaterThan(1); expect(CLR.textoBonos(id).length).toBeGreaterThan(5); }
    expect(CLR.normalizar({ actual: 'nada' as never, carga: 99 }).carga).toBe(CLR.CARGA_MAX);
  });
});
