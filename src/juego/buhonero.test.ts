import { describe, expect, it } from 'vitest';
import * as B from './buhonero';
import * as E from './economia';

const c: E.Ciudad = { nombre: 'P', x: 0, y: 0, radio: 18, nivel: 1 };
const eco = (min: number, madera: number, comida: number, piedra: number) => { const e = E.nuevaEconomia(), t = E.capacidad(e, c); e.poblacion = 20; e.tActivo = min * 60; e.rec.madera = t * madera; e.rec.comida = t * comida; e.rec.piedra = t * piedra; return e; };
describe('el buhonero (v0.99.501)', () => {
  it('entre el minuto 18 y tener Mercado cambia lo que sobra por piedra, sin dejar a nadie sin nada', () => {
    expect(B.oferta(eco(10, 1, 1, 0.1), c)).toBeNull(); expect(B.oferta(eco(24, 0.3, 0.3, 0.1), c)).toBeNull(); expect(B.oferta(eco(24, 1, 1, 0.8), c)).toBeNull();
    const e = eco(24, 0.9, 0.9, 0.1), o = B.oferta(e, c)!, antes = { ...e.rec }; expect(o.recibe.piedra).toBeGreaterThan(50);
    expect(B.responder(e, c, true)).toBe(true); expect(e.rec.madera).toBe(antes.madera - o.da.madera!); expect(e.rec.piedra).toBe(antes.piedra + o.recibe.piedra!); expect(e.rec.comida).toBeGreaterThan(antes.comida / 2);
    e.edificios.push({ id: 1, tipo: 'mercado', x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 }); e.tActivo = 40 * 60; e.rec.madera = antes.madera; expect(B.oferta(e, c)).toBeNull();
  });
  it('no insiste: espera entre trato y trato, y no pasa de cuatro', () => {
    const e = eco(20, 1, 1, 0); let n = 0;
    for (let s = 0; s < 3600; s += 30) { e.tActivo! += 30; e.rec.madera = E.capacidad(e, c); e.rec.piedra = 0; if (B.oferta(e, c)) { B.responder(e, c, n % 2 === 0); expect(B.oferta(e, c)).toBeNull(); n++; } }
    expect(n).toBe(B.VECES);
  });
});
