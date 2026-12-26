import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as VU from './vuelta';
const ciudad = () => ({ x: 0, y: 0, nivel: 1, radio: 20, nombre: 'Prueba' }) as unknown as E.Ciudad;
const ed = (id: number, tipo: E.TipoEd, nivel = 1, obra = 0) => ({ id, tipo, x: 0, y: 0, nivel, obra, obraTotal: 10, factor: 1 });
describe('H507: la tarjeta de vuelta', () => {
  it('cuenta recursos, obras, avances, vecinos y lo que se llenó', () => {
    const e = E.nuevaEconomia(), c = ciudad(); e.edificios.push(ed(1, 'casa', 1, 5), ed(2, 'casa', 1, 5), ed(3, 'granja', 2, 5), ed(4, 'cuartel')); e.poblacion = 10; e.rec.madera = 10; e.rec.oro = 50; e.rec.comida = 90; e.rec.piedra = 5;
    const a = VU.foto(e, c);
    for (const b of e.edificios) b.obra = 0; e.poblacion = 12.4; e.rec.madera = E.capacidad(e, c); e.rec.oro = 99999; e.rec.comida = 40; e.tec = { hechas: ['formacion'], actual: null }; c.nivel = 2;
    const v = VU.comparar(a, e, c, 7200); e.rec.piedra = 5;
    expect(v.obras).toEqual(['Castillo, nivel 2', `${E.DEF.casa.nombre} ×2`, `${E.DEF.granja.nombre}, nivel 2`]); expect(v.avances).toEqual(['Formación cerrada']); expect(v.vecinos).toBe(2);
    expect(v.perdido).toEqual([['comida', -50]]); expect(v.ganado.map(([r]) => r)).toEqual(expect.arrayContaining(['madera', 'oro'])); expect(v.ganado.some(([r]) => r === 'piedra')).toBe(false);
    expect(v.llenos).not.toContain('oro');
  });
  it('dice que se llenó un almacén solo si ha llegado al tope mientras tanto', () => {
    const e = E.nuevaEconomia(), c = ciudad(); e.rec.madera = 1; e.rec.piedra = E.capacidad(e, c); const a = VU.foto(e, c); e.rec.madera = E.capacidad(e, c);
    const v = VU.comparar(a, e, c, 900); expect(v.llenos).toEqual(['madera']); expect(VU.textoLlenos(v.llenos)).toContain('madera');
  });
  it('escribe el tiempo con palabras cortas', () => { expect([VU.tiempo(720), VU.tiempo(7200), VU.tiempo(8100)]).toEqual(['12 min', '2 h', '2 h 15 min']); });
});
