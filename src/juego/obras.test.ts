import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as O from './obras';
import * as AN from './andar';
import * as CA from './calles';
import { clave } from './caminos';
import * as TR from './transporte';

const ciudad = (): E.Ciudad => ({ nombre: 'x', x: 100, y: 100, radio: 14, nivel: 1 });
const correr = (e: E.Economia, c: E.Ciudad, seg: number) => { for (let t = 0; t < seg; t += 0.25) { O.actualizarObreros(e, c, 0.25); E.simular(e, c, 0.25); } };

describe('obras con obreros (v0.45)', () => {
  it('sin materiales llevados ni obreros en ella, la obra no avanza', () => {
    const e = E.nuevaEconomia(); e.obreros = [];
    const b: E.Edificio = { id: 7, tipo: 'casa', x: 110, y: 100, nivel: 1, obra: 10, obraTotal: 10, factor: 1, falta: { madera: 60 } };
    e.edificios.push(b);
    E.simular(e, ciudad(), 5);
    expect(b.obra).toBe(10);
    expect(E.ritmoObra(e, 7, b.falta)).toBe(0);
  });
  it('los obreros llevan los materiales en viajes y luego construyen hasta terminar', () => {
    const e = E.nuevaEconomia(); e.obreros = []; e.poblacion = 0;
    const c = ciudad();
    const b: E.Edificio = { id: 7, tipo: 'casa', x: 120, y: 100, nivel: 1, obra: 10, obraTotal: 10, factor: 1, falta: { madera: 100, piedra: 30 } };
    e.edificios.push(b);
    correr(e, c, 3);
    expect(e.obreros.length).toBe(2);
    expect(e.obreros.every((o) => o.estado === 'lleva')).toBe(true);
    expect(b.obra).toBe(10); // aún de camino
    correr(e, c, 60);
    expect(b.falta).toBeUndefined();
    expect(b.obra).toBe(0);
    expect(E.activo(b)).toBe(true);
  });
  it('si se cancela la obra, el obrero devuelve lo que llevaba', () => {
    const e = E.nuevaEconomia(); e.obreros = []; e.rec.madera = 0;
    const c = ciudad();
    e.edificios.push({ id: 7, tipo: 'casa', x: 160, y: 100, nivel: 1, obra: 10, obraTotal: 10, factor: 1, falta: { madera: 30 } });
    correr(e, c, 2);
    e.edificios = [];
    correr(e, c, 40);
    expect(e.rec.madera).toBeGreaterThanOrEqual(30);
    expect(e.obreros.every((o) => o.estado === 'libre')).toBe(true);
  });
  it('más vecinos = más obreros', () => {
    const e = E.nuevaEconomia();
    e.poblacion = 0; expect(O.numObreros(e)).toBe(2);
    e.poblacion = 30; expect(O.numObreros(e)).toBe(7);
  });
});

describe('obras a las que no se puede llegar', () => {
  it('lo dice y, si se abre paso, los obreros vuelven a intentarlo y la acaban', () => {
    const e = E.nuevaEconomia(), c = ciudad(); e.obreros = []; let muro = true;
    const lejos = (x: number, y: number) => Math.max(Math.abs(x - 114), Math.abs(y - 103)), pisable = (x: number, y: number) => !muro || lejos(x, y) < 2 || lejos(x, y) > 4; // la obra, rodeada
    const b: E.Edificio = { id: 7, tipo: 'casa', x: 113, y: 101, nivel: 1, obra: 10, obraTotal: 10, factor: 1, falta: { madera: 20 } }; e.edificios.push(b);
    const anda = (seg: number) => { for (let t = 0; t < seg; t += 0.25) { e.poblacion = 5; AN.reponer(); O.actualizarObreros(e, c, 0.25, O.VEL_OBRERO, pisable); E.simular(e, c, 0.25); } }; // sin vecinos nuevos: los mismos obreros
    anda(60); expect(b.obra).toBe(10);
    { const m = e.rec.madera, p = e.rec.piedra; e.poblacion = 0; for (let t = 0; t < 400; t += 0.25) { AN.reponer(); O.actualizarObreros(e, c, 0.25, O.VEL_OBRERO, pisable); } expect(e.rec.madera).toBe(m); expect(e.rec.piedra).toBe(p); expect(b.falta).toEqual({ madera: 20 }); } // E122: intentarlo no crea madera
    for (const o of e.obreros!) { o.estado = 'libre'; o.obj = undefined; o.noLlega = [7]; }
    expect(O.sinCamino(e, 7)).toBe(true);
    muro = false; AN.olvidarRutas(); anda(600); expect(b.obra).toBeLessThanOrEqual(0); expect(O.sinCamino(e, 7)).toBe(false);
  });
});
describe('caravanas (v0.45)', () => {
  it('tardan según la distancia y llegan con su carga', () => {
    const t = TR.nuevoTransporte();
    const v = TR.enviar(t, 'Jade', { x: 0, y: 0 }, { x: 2000, y: 0 }, { oro: 50, madera: 0 });
    expect(v.dur).toBeCloseTo(2000 / TR.VEL_CARAVANA);
    expect(v.carga).toEqual({ oro: 50 });
    expect(TR.avanzar(t, 50)).toEqual([]);
    expect(TR.posicion(v).x).toBeCloseTo(1000);
    expect(TR.avanzar(t, 60).length).toBe(1);
    expect(t.envios.length).toBe(0);
  });
  it('lo que se cobra poco a poco sale en caravana cada cierto tiempo (y lo decimal espera)', () => {
    const t = TR.nuevoTransporte();
    for (let i = 0; i < 10; i++) TR.acumular(t, 'comercio:jade', 'Jade', { x: 0, y: 0 }, { oro: 2.55 });
    expect(TR.despachar(t, 60, () => ({ x: 10, y: 0 }))).toEqual([]);
    const s = TR.despachar(t, 60, () => ({ x: 10, y: 0 }));
    expect(s.length).toBe(1);
    expect(s[0].carga.oro).toBe(25);
    expect(t.pendiente['comercio:jade'].carga.oro).toBeCloseTo(0.5);
  });
  it('llegan al almacén más cercano a su origen', () => {
    expect(TR.masCercano([{ x: 0, y: 0 }, { x: 50, y: 0 }], { x: 100, y: 0 })).toEqual({ x: 50, y: 0 });
  });
});
describe('velocidad de las caravanas por era (v0.45)', () => {
  it('cada era viajan más rápido', () => {
    for (let e = 2; e <= 5; e++) expect(TR.velCaravana(e)).toBeGreaterThan(TR.velCaravana(e - 1));
  });
});

describe('v0.99.498 (H706): las obras de una colonia lejana se acaban', () => {
  const pisable = (x: number) => x < 150 || x > 200; // la colonia, al otro lado del mar
  const con = (l: E.Edificio[]) => { const e = E.nuevaEconomia(), c = ciudad(); e.obreros = []; e.edificios.push(...l); return { e, anda: (seg: number) => { for (let t = 0; t < seg; t += 0.25) { e.poblacion = 5; AN.reponer(); O.actualizarObreros(e, c, 0.25, O.VEL_OBRERO, pisable); E.simular(e, c, 0.25); } } }; };
  const ed = (id: number, tipo: E.TipoEd, x: number, obra: number): E.Edificio => ({ id, tipo, x, y: 100, nivel: 1, obra, obraTotal: 10, factor: 1, falta: obra ? { madera: 60 } : undefined });
  it('el núcleo lo levantan los que vinieron con el Rey', () => { const { e, anda } = con([ed(7, 'colonia', 400, 10)]); anda(60); expect(e.edificios.find((b) => b.id === 7)!.obra).toBe(0); });
  it('y si está cerca pero no hay paso por tierra, también: el núcleo y lo de dentro', () => {
    const { e, anda } = con([ed(7, 'colonia', 210, 10)]); anda(120); expect(e.edificios.find((b) => b.id === 7)!.obra).toBe(0);
    e.edificios.push({ ...ed(8, 'casa', 214, 10), colonia: 7 }); anda(200); expect(e.edificios.find((b) => b.id === 8)!.obra).toBe(0);
  });
  it('a 90 casillas y con paso, tarda lo mismo que lejos (no van y vienen de la ciudad)', () => {
    const e = E.nuevaEconomia(), c = ciudad(); e.obreros = []; e.edificios.push({ ...ed(7, 'colonia', 190, 10), falta: { madera: 1500, piedra: 2000, hierro: 400 } });
    for (let t = 0; t < 180; t += 0.25) { e.poblacion = 5; AN.reponer(); O.actualizarObreros(e, c, 0.25, O.VEL_OBRERO, () => true); E.simular(e, c, 0.25); } expect(e.edificios.find((b) => b.id === 7)!.obra).toBe(0);
  });
  it('lo demás, los colonos desde el núcleo, sin dejar de atender la ciudad', () => {
    const { e, anda } = con([ed(7, 'colonia', 400, 0), ed(8, 'puerto', 415, 10), ed(9, 'casa', 112, 10)]); anda(200); for (const id of [8, 9]) expect(e.edificios.find((b) => b.id === id)!.obra).toBe(0); expect(O.sinCamino(e, 8)).toBe(false);
  });
});

describe('v0.99.530: obreros metidos en un hueco cerrado', () => {
  it('salen desde el castillo y acaban la obra, sin decir que no hay paso', () => {
    const e = E.nuevaEconomia(), c = ciudad(), pisable = (x: number, y: number) => Math.max(Math.abs(x - 90), Math.abs(y - 90)) !== 2; // un patio de 3 × 3 rodeado
    e.obreros = [1, 2, 3].map((id) => ({ id, x: 90.5, y: 90.5, estado: 'libre' as const }));
    expect(O.encerrado({ x: 90.5, y: 90.5 }, { x: 100, y: 100 }, pisable)).toBe(true); expect(O.encerrado({ x: 80, y: 80 }, { x: 100, y: 100 }, pisable)).toBe(false);
    const b: E.Edificio = { id: 7, tipo: 'casa', x: 113, y: 101, nivel: 1, obra: 10, obraTotal: 10, factor: 1, falta: { madera: 20 } }; e.edificios.push(b);
    let dicho = false; for (let t = 0; t < 90; t += 0.25) { e.poblacion = 5; AN.reponer(); O.actualizarObreros(e, c, 0.25, O.VEL_OBRERO, pisable); E.simular(e, c, 0.25); dicho ||= O.sinCamino(e, 7); }
    expect(b.obra).toBe(0); expect(dicho).toBe(false);
  });
});

describe('v0.99.535: el parque con un edificio delante', () => {
  const con = (tipo: E.TipoEd) => {
    const e = E.nuevaEconomia(), c = ciudad(); e.obreros = []; const b: E.Edificio = { id: 7, tipo, x: 100, y: 80, nivel: 1, obra: 10, obraTotal: 10, factor: 1, falta: { madera: 20 } };
    const h: E.Edificio = { id: 8, tipo: 'hangar', x: 98, y: 82, nivel: 1, obra: 0, obraTotal: 0, factor: 1 }, antes = AN.preferencia.coste; AN.preferencia.coste = () => 1; // como en el juego: con costes, el camino acababa a 1,53 casillas de la puerta tapada (vale hasta 1,5)
    e.edificios.push(b, h); const s = CA.solidos(e.edificios), pisable = (x: number, y: number) => !s.has(clave(Math.floor(x), Math.floor(y)));
    for (let t = 0; t < 90; t += 0.25) { e.poblacion = 5; AN.reponer(); O.actualizarObreros(e, c, 0.25, O.VEL_OBRERO, pisable); E.simular(e, c, 0.25); } AN.preferencia.coste = antes; return { b, e };
  };
  it('se acaba: se trabaja en medio, no en una puerta que no tiene', () => { const { b } = con('parque'); expect(b.obra).toBe(0); });
  it('lo que sí tiene puerta sigue parado si se la tapan', () => { const { b, e } = con('casa'); expect(b.obra).toBe(10); expect((e.obreros ?? []).some((o) => o.noLlega?.includes(7))).toBe(true); });
});
