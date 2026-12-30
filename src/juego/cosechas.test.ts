import { describe, it, expect, afterEach } from 'vitest';
import * as COS from './cosechas';
import * as E from './economia';
import { faltaInvierno, llegaran } from './balance';
import { avance } from './avanceReino';
import { ESTACIONES, ESTACION_MS } from './clima';

const c = { nombre: 'P', x: 0, y: 0, radio: 21, nivel: 1 } as E.Ciudad;
const pon = (e: E.Economia, tipo: E.TipoEd, n = 1) => { for (let i = 0; i < n; i++) e.edificios.push({ id: e.sigId++, tipo, x: 3 + e.sigId * 3, y: 3, nivel: 1, obra: 0, obraTotal: 1, factor: 1 } as E.Edificio); E.repartirAuto(e); };
afterEach(() => COS.ponerTemporada(null));
describe('La comida va por temporadas', () => {
  it('cada alimento tiene una estación sin nada, y nunca fallan todos a la vez', () => {
    for (const [t, q] of Object.entries(COS.COSECHA)) { expect(ESTACIONES.some((e) => q[e] === 0), t).toBe(true); const m = ESTACIONES.reduce((a, e) => a + q[e], 0) / 4; expect(m, t).toBeGreaterThan(0.85); expect(m, t).toBeLessThan(1.1); expect(E.DEF[t as E.TipoEd].desc).toContain('no da nada'); }
    for (const e of ESTACIONES) expect(Object.values(COS.COSECHA).some((q) => q[e] > 0), e).toBe(true);
  });
  it('en invierno la granja no da nada y el pesquero sí', () => {
    const e = E.nuevaEconomia(); e.poblacion = 20; pon(e, 'granja'); pon(e, 'pesqueria'); COS.ponerTemporada('invierno', 10);
    const m = E.produccionPorEdificio(e, c); expect(m.get(1)?.v ?? 0).toBe(0); expect(m.get(2)!.v).toBeGreaterThan(5);
  });
  it('un invierno se puede pasar: el almacén aguanta lo que comen los vecinos de esa ciudad', () => {
    // 40 vecinos, media hora: 1200; castillo de nivel 3 y un almacén: 1300
    expect(40 * (ESTACION_MS / 60000)).toBeLessThanOrEqual(E.cabeCastillo(3) + E.DEF.almacen.almacen!);
  });
  it('una ciudad con granjas de sobra y almacén pasa dos años sin hambre; con las justas para el verano, no', () => {
    const anios = (granjas: number) => { const e = E.nuevaEconomia(); e.poblacion = 40; e.rec.comida = 400; pon(e, 'granja', granjas); pon(e, 'almacen', 3); let hambre = 0;
      for (let s = 0; s < 4 * 3600; s += 5) { const ms = s * 1000; COS.ponerTemporada(ESTACIONES[Math.floor(ms / ESTACION_MS) % 4], 0); const t = E.tasas(e, c); e.rec.comida = Math.max(0, Math.min(E.capacidad(e, c), e.rec.comida + (t.comida * 5) / 60)); if (!e.rec.comida) hambre++; } return hambre; };
    expect(anios(4)).toBe(0); expect(anios(2)).toBeGreaterThan(0);
  });
  it('en otoño avisa de lo que falta para el invierno', () => {
    const e = E.nuevaEconomia(); e.poblacion = 30; e.rec.comida = 100; COS.ponerTemporada('otono', 5); expect(faltaInvierno(e, c)).toBeGreaterThan(500);
    COS.ponerTemporada('verano', 5); expect(faltaInvierno(e, c)).toBe(0);
  });
});
describe('Primer aviso del invierno (v0.99.528)', () => {
  it('cuenta a los vecinos que van a llegar: lo que dice al empezar el otoño es, más o menos, lo que se gasta', () => {
    const e = E.nuevaEconomia(); e.poblacion = 40; e.rec.comida = 800; pon(e, 'granja', 2); pon(e, 'almacen', 3);
    COS.ponerTemporada('otono', 30); const dice = faltaInvierno(e, c); expect(llegaran(e, 45)).toBeGreaterThan(20);
    let falta = 0; for (let s = 0; s < 3600; s += 5) { const ot = s < 1800; COS.ponerTemporada(ot ? 'otono' : 'invierno', 30 - (s % 1800) / 60); const p = 40 + llegaran({ ...e, poblacion: 40 }, s / 60), t = E.tasas({ ...e, poblacion: p }, c).comida * 5 / 60;
      const v = e.rec.comida + t; if (ot) e.rec.comida = Math.min(E.capacidad(e, c), v); else { falta += Math.max(0, -v); e.rec.comida = Math.max(0, v); } }
    expect(falta).toBeGreaterThan(200); expect(dice).toBeGreaterThan(falta * 0.8); expect(dice).toBeLessThan(falta * 1.3);
  });
  it('si no puede llegar nadie, no los cuenta', () => { const e = E.nuevaEconomia(); e.poblacion = 40; e.sinCrecer = true; expect(llegaran(e, 45)).toBe(0); });
});
describe('La esfera del avance', () => {
  it('se llena con lo que pide el castillo y llega a 100 justo cuando se puede mejorar', () => {
    const e = E.nuevaEconomia(); for (const r of E.RECURSOS) e.rec[r] = 0; const a = avance(e, c)!; expect(a.meta).toBe('Castillo de nivel 2'); expect(a.parte).toBe(0);
    pon(e, 'casa', 3); const b = avance(e, c)!; expect(b.parte).toBeGreaterThan(a.parte); expect(b.parte).toBeLessThan(1);
    for (const r of E.RECURSOS) e.rec[r] = 1e5; expect(avance(e, c)!.parte).toBe(1); expect(E.motivoNoCastillo(e, c)).toBeNull();
  });
  it('si el castillo pide otra era, la meta es la era; arriba del todo no hay meta', () => {
    const e = E.nuevaEconomia(); expect(avance(e, { ...c, nivel: 3 })!.meta).toBe('Era del Hierro'); expect(avance(e, { ...c, nivel: 3 })!.parte).toBeLessThan(1);
    e.era = 5; expect(avance(e, { ...c, nivel: 15 })).toBeNull();
  });
});
