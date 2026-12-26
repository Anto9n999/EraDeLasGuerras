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
/** ciudad con casas y granjas para `pob` vecinos; `comida`: cuántas granjas de cada 10 necesarias tiene */
function ciudadDe(pob: number, casas = 1, comida = 10) {
  const e = E.nuevaEconomia(), c = { ...ciudad(), nivel: pob > 300 ? 9 : pob > 100 ? 5 : 2 } as E.Ciudad; let id = 1; e.poblacion = pob; e.ninos = 0; e.porteo = true; e.rec.comida = 800;
  while (E.vivienda(e, c) < pob * casas) e.edificios.push(ed(id++, 'casa', 3)); for (let i = 0; i < Math.ceil(pob / 60); i++) e.edificios.push(ed(id++, 'plaza'));
  let n = 0; do { e.edificios.push(ed(id++, 'granja', 3)); n++; } while (E.tasas(e, c).comida < 0 && n < 300);
  for (let i = 0; i < Math.floor(n * (1 - comida / 10)); i++) e.edificios.pop(); return { e, c };
}
describe('H700: cerrar el juego no vacía la ciudad', () => {
  for (const pob of [50, 200, 600]) {
    it(`una ciudad equilibrada de ${pob} no pierde a nadie en 8 h, y en 2 h queda como jugando`, () => {
      const a = ciudadDe(pob), b = ciudadDe(pob), l = ciudadDe(pob); VU.pasar(a.e, a.c, 7200); for (let t = 0; t < 7200; t++) { b.e.porteo = false; E.simular(b.e, b.c, 1); } VU.pasar(l.e, l.c, 8 * 3600);
      expect(a.e.poblacion).toBeGreaterThanOrEqual(pob); expect(l.e.poblacion).toBeGreaterThanOrEqual(pob); expect(Math.abs(a.e.poblacion - Math.min(b.e.poblacion, Math.ceil(pob * 1.1)))).toBeLessThanOrEqual(Math.max(2, pob * 0.05));
    });
    it(`sin granjas o con la mitad de casas, ${pob} vecinos pierden como mucho el 10 %, y hay tiempo para arreglarlo`, () => {
      const h = ciudadDe(pob, 1, 0), s = ciudadDe(pob); s.e.edificios = s.e.edificios.filter((x, i) => x.tipo !== 'casa' || i % 2 === 0);
      const rh = VU.pasar(h.e, h.c, 8 * 3600), rs = VU.pasar(s.e, s.c, 8 * 3600);
      expect(rh.hambre).toBe(true); expect(rs.sinCasa).toBe(true); for (const x of [h, s]) expect(x.e.poblacion).toBeGreaterThanOrEqual(pob * 0.9);
      expect(h.e.rec.comida).toBeGreaterThanOrEqual(-E.tasas(h.e, h.c).comida * 4.9); expect(h.e.porteo).toBe(true);
    });
  }
  it('recargar muchas veces en un rato cuenta como una sola ausencia; pasado el rato, vuelve a contar', () => {
    const h = ciudadDe(200, 1, 0); let t = 1e12; for (let i = 0; i < 20; i++) { VU.pasar(h.e, h.c, 600, undefined, 30, t); h.e.rec.comida = 0; t += 660e3; }
    expect(h.e.poblacion).toBeGreaterThanOrEqual(180); expect(h.e.poblacion).toBeLessThan(200);
    VU.pasar(h.e, h.c, 3600, undefined, 30, t + VU.JUNTA * 1000); expect(h.e.poblacion).toBeLessThan(180);
  });
  it('la tarjeta explica por qué se ha ido gente', () => {
    const v = { vecinos: -5, hambre: true, sinCasa: false } as VU.Vuelta; expect(VU.porQueSeVan(v)).toContain('comida'); expect(VU.porQueSeVan({ ...v, hambre: false, sinCasa: true })).toContain('casas'); expect(VU.porQueSeVan({ ...v, vecinos: 3 })).toBe('');
  });
  it('H702: con el juego cerrado, 8 horas de oro son como 2 jugando, y la primera hora entra entera', () => {
    const gana = (h: number) => { const e = E.nuevaEconomia(), c = ciudad(); for (let i = 1; i <= 6; i++) e.edificios.push(ed(i, 'casa', 1)); e.poblacion = 24; e.rec.comida = 1e6; e.rec.oro = 0; const r = VU.pasar(e, c, h * 3600); return [e.rec.oro, !!r.oroLento] as const; };
    const [una, l1] = gana(1), [ocho, l8] = gana(8); expect(una).toBeGreaterThan(0); expect(l1).toBe(false); expect(l8).toBe(true);
    expect(ocho / una).toBeGreaterThan(1.6); expect(ocho / una).toBeLessThan(2.4);
  });
  it('H702: abrir y cerrar cada hora no da más oro que estar fuera de un tirón; jugar entre medias devuelve la hora entera', () => {
    const gana = (veces: number, horas: number, juega = 0) => { const e = E.nuevaEconomia(), c = ciudad(); for (let i = 1; i <= 6; i++) e.edificios.push(ed(i, 'casa', 1)); e.poblacion = 24; e.rec.comida = 1e6; e.rec.oro = 0; let t = 1e12; for (let i = 0; i < veces; i++) { t += (horas * 3600 + juega) * 1000; VU.pasar(e, c, horas * 3600, undefined, 30, t); } return e.rec.oro; };
    const seguido = gana(1, 8), ratos = gana(8, 1), jugando = gana(8, 1, 3600); expect(ratos / seguido).toBeGreaterThan(0.85); expect(ratos / seguido).toBeLessThan(1.15); expect(jugando).toBeGreaterThan(ratos * 3);
  });
});
