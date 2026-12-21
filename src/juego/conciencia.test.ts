import { describe, it, expect } from 'vitest';
import * as CNC from './conciencia';
describe('conciencia del Rey', () => {
  it('empieza neutral y se mueve con las decisiones', () => {
    const e = CNC.nuevo(); expect(CNC.titulo(e)).toBe('el Nuevo');
    expect(CNC.sumar(e, 'esclavizar')).toBe(-8); expect(CNC.banda(e.valor)).toBe('ambiguo');
    for (let i = 0; i < 30; i++) CNC.sumar(e, 'esclavizar');
    expect(e.valor).toBeGreaterThanOrEqual(-100); expect(CNC.banda(e.valor)).toBe('tirano'); expect(CNC.titulo(e)).toBe('el Cruel');
    expect(e.hechos.length).toBe(CNC.HECHOS_MAX);
  });
  it('los extremos cuestan más de alcanzar y volver es posible', () => {
    const e = CNC.nuevo(); e.valor = 80; const d = CNC.sumar(e, 'liberar'); expect(d).toBeLessThan(CNC.PESO.liberar);
    expect(CNC.sumar(e, 'saquear')).toBe(CNC.PESO.saquear);
  });
  it('ambiguo de verdad pide decisiones de los dos lados', () => {
    const e = CNC.nuevo(); expect(CNC.esCalculador(e)).toBe(false);
    for (let i = 0; i < 5; i++) { CNC.sumar(e, 'esclavizar'); CNC.sumar(e, 'liberar'); CNC.sumar(e, 'liberar_bestia'); }
    expect(CNC.esAmbiguo(e.valor)).toBe(true); expect(CNC.esCalculador(e)).toBe(true);
  });
  it('cada banda tiene voces, final y efectos', () => {
    for (const v of [-100, -40, 0, 40, 100]) { expect(CNC.voz('pueblo', v, 0.5).length).toBeGreaterThan(5); expect(CNC.finalDe(v).texto.length).toBeGreaterThan(20); }
    expect(CNC.efectos(100).animo).toBeGreaterThan(0); expect(CNC.efectos(-100).oro).toBeGreaterThan(0);
  });
  it('normaliza partidas raras', () => {
    expect(CNC.normalizar({ valor: 999 } as never).valor).toBe(100); expect(CNC.normalizar(undefined)).toEqual(CNC.nuevo());
  });
});
