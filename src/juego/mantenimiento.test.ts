import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as MT from './mantenimiento';
import * as OB from './obras';

const ciudad = { x: 100, y: 100, radio: 10, nivel: 1, nombre: 'x' } as E.Ciudad;
const granja = (): E.Edificio => ({ id: 7, tipo: 'granja', x: 104, y: 100, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });

describe('mantenimiento (v0.53)', () => {
  it('los edificios que producen se gastan y, muy gastados, producen menos', () => {
    const e = E.nuevaEconomia(), b = granja();
    e.edificios.push(b, { id: 8, tipo: 'casa', x: 90, y: 90, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });
    e.rec.madera = 0; e.rec.piedra = 0; // sin materiales: no se repara
    MT.mantener(e, 60 * 30);
    expect(b.desgaste).toBeCloseTo(30);
    expect(e.edificios[1].desgaste).toBeUndefined(); // las casas no se gastan
    expect(MT.factorDesgaste(b)).toBe(1);
    MT.mantener(e, 60 * 70);
    expect(b.desgaste).toBe(100);
    expect(MT.factorDesgaste(b)).toBeCloseTo(0.6);
    expect(b.repara).toBeUndefined();
  });
  it('la reparación paga materiales del almacén, los obreros los llevan y lo dejan nuevo', () => {
    const e = E.nuevaEconomia(), b = granja();
    e.edificios.push(b);
    e.rec.madera = 500; e.poblacion = 0;
    b.desgaste = MT.UMBRAL_REPARAR;
    MT.mantener(e, 1);
    const coste = MT.costeReparar(b);
    expect(b.repara).toBeTruthy();
    expect(e.rec.madera).toBe(500 - coste.madera!);
    for (let i = 0; i < 400 && b.repara; i++) { OB.actualizarObreros(e, ciudad, 0.5); MT.mantener(e, 0.5); }
    expect(b.repara).toBeUndefined();
    expect(b.desgaste).toBe(0);
  });
});
