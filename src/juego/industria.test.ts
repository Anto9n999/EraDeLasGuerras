import { describe, it, expect } from 'vitest';
import * as I from './industria';

const ed = (tipo: string, nivel = 1) => ({ tipo, nivel, obra: 0 } as I.EdI);
describe('industria: cadenas automáticas', () => {
  it('la tablonera convierte madera en tablones y la ebanistería los convierte en muebles, sin intervención', () => {
    const a: I.Almacen = { rec: { madera: 500, hierro: 50, oro: 0 } };
    const e = [ed('tablonera'), ed('ebanisteria')];
    for (let i = 0; i < 120; i++) I.simular(a, e, 50, 1);
    expect(a.merc!.muebles).toBeGreaterThan(5);
    expect(a.rec.madera).toBeLessThan(500);
  });
  it('sin materia prima la planta para y lo dice', () => {
    const a: I.Almacen = { rec: { madera: 0 } }, e = [ed('tablonera')];
    I.simular(a, e, 10, 5);
    expect(e[0].ind).toBe('para:madera');
    expect(I.textoPlanta(e[0])).toContain('PARADA');
  });
  it('una planta de nivel 2 produce el doble', () => {
    const a1: I.Almacen = { rec: { madera: 1000 } }, a2: I.Almacen = { rec: { madera: 1000 } };
    I.simular(a1, [ed('tablonera', 1)], 0, 60); I.simular(a2, [ed('tablonera', 2)], 0, 60);
    expect(a2.merc!.tablones).toBeCloseTo(a1.merc!.tablones! * 2);
  });
  it('las obras no producen', () => {
    const a: I.Almacen = { rec: { madera: 100 } }, e = [{ tipo: 'tablonera', nivel: 1, obra: 5 } as I.EdI];
    I.simular(a, e, 0, 60); expect(a.merc?.tablones ?? 0).toBe(0);
  });
  it('la terminal vende solo lo que pasa de la reserva y da oro', () => {
    const a: I.Almacen = { rec: { oro: 0 }, merc: { tablones: 100, muebles: 10 } };
    const inf = I.simular(a, [ed('terminal_carga')], 0, 60);
    expect(a.merc!.muebles).toBe(10); // dentro de la reserva
    expect(a.merc!.tablones).toBeLessThan(100);
    expect(a.rec.oro).toBeCloseTo(inf.oro); expect(inf.oro).toBeGreaterThan(0);
  });
  it('sin terminal no se vende nada, y el almacén de mercancías tiene tope', () => {
    const a: I.Almacen = { rec: { madera: 100000 } };
    for (let i = 0; i < 600; i++) I.simular(a, [ed('tablonera', 5)], 0, 1);
    expect(a.merc!.tablones!).toBeLessThanOrEqual(I.capMerc(0, 0) + 1e-6);
  });
  it('conservas dan comida solo si escasea; muebles dan ánimo; maquinaria sube la producción', () => {
    const a: I.Almacen = { rec: { comida: 10 }, merc: { conservas: 50, muebles: 100, maquinaria: 3 } };
    expect(I.comerConservas(a, 100, 1000, 60)).toBeGreaterThan(0);
    expect(I.comerConservas({ rec: { comida: 900 }, merc: { conservas: 50 } }, 100, 1000, 60)).toBe(0);
    expect(I.animoMuebles(a, 100)).toBe(8); expect(I.animoMuebles({ rec: {} }, 100)).toBe(0);
    expect(I.multProd(a)).toBe(1.1); expect(I.multProd({ rec: {} })).toBe(1);
  });
  it('cada cadena tiene sus dos etapas y la etapa 2 usa lo de la 1', () => {
    for (const c of ['forestal', 'agricola', 'metal'] as const) {
      const p = Object.values(I.PLANTAS).filter((r) => r.cadena === c);
      expect(p.map((r) => r.etapa).sort()).toEqual([1, 2]);
      const m1 = Object.keys(p.find((r) => r.etapa === 1)!.sale)[0];
      expect(Object.keys(p.find((r) => r.etapa === 2)!.entra)).toContain(m1);
    }
  });
});
