import { describe, it, expect } from 'vitest';
import * as MD2 from './medallas';
const foto = (o: Partial<MD2.Foto> = {}): MD2.Foto => ({ pob: 0, mansiones: 0, sinTecho: 0, animo: 50, sinComida: false, luz: 0, casas: 0, distritos: 0, lineas: 0, edificios: 0, torres: 0, tiene: () => false, ...o });
describe('medallas de ciudad', () => {
  it('se ganan y suman su mejora solo mientras se cumplen', () => {
    const e = MD2.nuevo();
    expect(MD2.tick(e, foto({ pob: 120 }), 1).nuevas).toEqual(['aldea', 'villa']);
    expect(MD2.tick(e, foto({ pob: 120 }), 1).nuevas).toEqual([]);
    expect(MD2.bonos(e).oro).toBeCloseTo(0.05);
    // baja a 50 vecinos: «villa» aguanta el margen y luego se pierde
    expect(MD2.tick(e, foto({ pob: 50 }), 10).perdidas).toEqual([]);
    expect(MD2.tick(e, foto({ pob: 50 }), MD2.MARGEN_S).perdidas).toEqual(['villa']);
    expect(MD2.bonos(e).oro).toBeCloseTo(0.02);
    expect(MD2.tick(e, foto({ pob: 120 }), 1).recuperadas).toEqual(['villa']);
    expect(e.ganadas).toEqual(['aldea', 'villa']);
    expect(MD2.tick(e, foto({ tiene: () => true, pob: 120 }), 1).nuevas).toEqual(expect.arrayContaining(['ocio', 'monumentos', 'comercio', 'industria', 'saber', 'servicios']));
  });
  it('las de un día necesitan la racha entera y se pierden al romperla', () => {
    const e = MD2.nuevo(), f = foto({ pob: 30, animo: 90 });
    MD2.tick(e, f, MD2.DIA_S - 10); expect(e.tiene).not.toContain('feliz');
    MD2.tick(e, foto({ pob: 30, animo: 40 }), 1); expect(e.rachas.feliz).toBe(0);
    MD2.tick(e, f, MD2.DIA_S); expect(e.tiene).toContain('feliz'); expect(e.tiene).toContain('techo');
    expect(e.tiene).not.toContain('despensa'); MD2.tick(e, f, MD2.DIA_S * 2); expect(e.tiene).toContain('despensa');
    expect(MD2.tick(e, foto({ pob: 30, animo: 40 }), 1).perdidas).toEqual(['feliz']);
    expect(MD2.normalizar({ tiene: ['aldea'] }).ganadas).toEqual(['aldea']);
  });
});
