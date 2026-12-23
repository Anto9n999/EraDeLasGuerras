import { describe, expect, it } from 'vitest';
import * as E from './economia';
import * as FDO from './fardo';
import * as TP from './transportistas';
const ciudad = () => ({ x: 0, y: 0, nivel: 1, radio: 14, nombre: 'P' }) as unknown as E.Ciudad;
const pon = (e: E.Economia, tipo: E.TipoEd, x = 5) => { const b = { id: e.sigId++, tipo, x, y: 0, obra: 0, nivel: 1, factor: 1 } as unknown as E.Edificio; e.edificios.push(b); return b; };
describe('v0.99.415: nada cuenta hasta que se entrega', () => {
  it('el castillo guarda poco y cada almacén suma', () => {
    const e = E.nuevaEconomia(), c = ciudad(); expect(E.capacidad(e, c)).toBe(500); pon(e, 'almacen'); expect(E.capacidad(e, c)).toBe(900);
  });
  it('el Rey lleva la madera a cuestas, con tope, y entrega solo lo que cabe', () => {
    const e = E.nuevaEconomia(); e.rec.madera = 490;
    expect(FDO.echar(e, 'madera', 50)).toBe(50); expect(FDO.echar(e, 'madera', 50)).toBe(FDO.TOPE_FARDO - 50); expect(e.rec.madera).toBe(490);
    expect(FDO.descargar(e, 500).madera).toBe(10); expect(e.rec.madera).toBe(500); expect(e.fardo!.madera).toBe(FDO.TOPE_FARDO - 10);
  });
  it('con el Rey lejos la entrega va al ritmo de los transportistas', () => {
    const e = E.nuevaEconomia(), c = ciudad(), b = pon(e, 'aserradero'); b.stock = 50; e.rec.madera = 0;
    TP.entregarLejos(e, c, 1); expect(e.rec.madera).toBeGreaterThan(0); expect(e.rec.madera).toBeLessThan(10); expect(e.rec.madera + b.stock!).toBeCloseTo(50);
  });
  it('el ahumadero mejora la comida del mar, no el oro de las ostras', () => {
    const e = E.nuevaEconomia(), c = ciudad(); e.poblacion = 50; const a = pon(e, 'mejillonera'), o = pon(e, 'ostreria');
    const antes = E.produccionPorEdificio(e, c), v = antes.get(a.id)!.v, w = antes.get(o.id)!.v; pon(e, 'ahumadero');
    const d = E.produccionPorEdificio(e, c); expect(d.get(a.id)!.v).toBeGreaterThan(v); expect(d.get(o.id)!.v).toBeCloseTo(w); expect(d.get(o.id)!.r).toBe('oro');
  });
});
