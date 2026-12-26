import { describe, it, expect } from 'vitest';
import { HITOS } from './arbolSaber';
import { TEC } from './tecnologia';
import * as E from './economia';
import * as C from './combate';
import * as B from './bestias';

const ciudad = (nivel = 15): E.Ciudad => ({ nombre: 'X', x: 0, y: 0, radio: 23, nivel });
const servicios = (e: E.Economia) => { for (const t of new Set(E.SERVICIOS_ERA.flat())) poner(e, t); };
const rica = (serv = true) => { const e = E.nuevaEconomia(); if (serv) servicios(e); Object.assign(e.rec, { comida: 1e5, madera: 1e5, piedra: 1e5, hierro: 1e5, acero: 1e5, oro: 1e5 }); return e; };
const poner = (e: E.Economia, t: E.TipoEd, nivel = 1) => e.edificios.push({ id: e.sigId++, tipo: t, x: 0, y: 0, nivel, obra: 0, obraTotal: 1, factor: 1 });

describe('eras', () => {
  it('v0.99.44: para la Era del Éter hace falta una Llama de llamas en el establo', () => {
    const e = rica(); for (const t of ['biblioteca', 'herreria', 'forja', 'fabrica'] as E.TipoEd[]) poner(e, t);
    e.era = 4; e.llamaLlamas = false;
    expect(E.motivoNoEra(e, ciudad())).toMatch(/Llama de llamas/);
    e.llamaLlamas = true;
    expect(E.motivoNoEra(e, ciudad())).toBeNull();
    e.era = 3; e.llamaLlamas = false;
    expect(E.motivoNoEra(e, ciudad()) ?? '').not.toMatch(/Llama/);
  });
  it('se empieza en la era 1 y hace falta la plaza para salir de ella (sin hierro)', () => {
    const e = rica();
    expect(E.eraDe(e)).toBe(1);
    expect(E.motivoNoEra(e, ciudad())).toMatch(/Plaza/); expect(E.ERAS[1].coste.hierro).toBeUndefined();
    poner(e, 'plaza');
    expect(E.avanzarEra(e, ciudad())).toBe(true);
    expect(E.eraDe(e)).toBe(2);
  });
  it('cada era pide el edificio clave de la anterior y castillo suficiente', () => {
    const e = rica();
    poner(e, 'biblioteca');
    E.avanzarEra(e, ciudad());
    expect(E.motivoNoEra(e, ciudad())).toMatch(/herrería/);
    poner(e, 'herreria');
    expect(E.motivoNoEra(e, ciudad(1))).toMatch(/castillo/);
    expect(E.avanzarEra(e, ciudad())).toBe(true);
    poner(e, 'forja'); E.avanzarEra(e, ciudad());
    poner(e, 'fabrica'); E.avanzarEra(e, ciudad());
    expect(E.eraDe(e)).toBe(5);
    expect(E.motivoNoEra(e, ciudad())).toMatch(/última/);
  });
  it('cada era pide terminar los 3 niveles de castillo de la anterior', () => {
    const e = rica(); poner(e, 'biblioteca'); e.era = 4; poner(e, 'fabrica');
    expect(E.motivoNoEra(e, ciudad(11))).toMatch(/nivel 12/);
    expect(E.motivoNoEra(e, ciudad(12))).toBeNull();
  });
  it('v0.99.514: cada era pide sus servicios; en obras no valen y el grande vale por el pequeño', () => {
    const e = rica(false); poner(e, 'biblioteca'); poner(e, 'herreria'); e.era = 2;
    expect(E.motivoNoEra(e, ciudad())).toMatch(/faltan: parque de bomberos, comisaría, hospital, escuela, cementerio/);
    for (const x of ['central_bomberos', 'comisaria', 'hospital', 'escuela', 'cementerio'] as E.TipoEd[]) poner(e, x);
    expect(E.motivoNoEra(e, ciudad())).toBeNull();
    const c = e.edificios.find((x) => x.tipo === 'comisaria')!; c.obra = 5; expect(E.motivoNoEra(e, ciudad())).toMatch(/falta: comisaría/);
  });
  it('v0.99.514: ningún servicio (ni lo que pide él) llega en una era posterior a la que lo exige', () => {
    for (let n = 1; n < E.ERAS.length; n++) { expect(E.SERVICIOS_ERA[n].length).toBeGreaterThan(3); const ve = (x: E.TipoEd) => {
      expect(E.DEF[x].era ?? 1, x).toBeLessThanOrEqual(n); const h = HITOS.find((k) => k.eds.includes('ed:' + x)); expect(h?.era ?? 1, 'hito de ' + x).toBeLessThanOrEqual(n);
      const r = E.REQUISITO[x]; for (let k = r?.tec; k; k = TEC[k].requiere) expect(TEC[k].era, k).toBeLessThanOrEqual(n); r?.ed?.forEach(ve); }; E.SERVICIOS_ERA[n].forEach(ve); }
  });
  it('avanzar cuesta (es un sumidero de oro) y sin recursos no se puede', () => {
    const e = E.nuevaEconomia(); servicios(e);
    poner(e, 'biblioteca');
    expect(E.motivoNoEra(e, ciudad())).toMatch(/recursos/);
    const r = rica(); poner(r, 'biblioteca');
    const oro = r.rec.oro;
    E.avanzarEra(r, ciudad());
    expect(r.rec.oro).toBe(oro - E.ERAS[1].coste.oro!);
  });
  it('los edificios se desbloquean por era y las maravillas son únicas', () => {
    const e = rica(false);
    expect(E.motivoNoEdificio(e, 'herreria')).toMatch(/Hierro/); expect(E.motivoNoEdificio(e, 'biblioteca')).toMatch(/Hierro/); e.era = 2;
    expect(E.motivoNoEdificio(e, 'biblioteca')).toMatch(/mercado/);
    poner(e, 'mercado');
    expect(E.motivoNoEdificio(e, 'biblioteca')).toBeNull();
    poner(e, 'biblioteca');
    expect(E.motivoNoEdificio(e, 'biblioteca')).toMatch(/Solo/);
    e.era = 5;
    expect(E.motivoNoEdificio(e, 'reloj')).toBeNull();
  });
  it('forja, banco y herrería mejoran la ciudad', () => {
    const e = rica(), c = ciudad();
    poner(e, 'granja');
    e.poblacion = 40;
    e.rec.carbon = 500; // v0.23: la forja quema carbón
    const antes = E.tasas(e, c);
    poner(e, 'forja', 2); poner(e, 'banco', 1);
    const despues = E.tasas(e, c);
    expect(despues.comida).toBeGreaterThan(antes.comida);
    expect(despues.oro).toBeGreaterThan(antes.oro);
    expect(E.bonoAtaque(e)).toBe(1);
    poner(e, 'herreria', 3);
    expect(E.bonoAtaque(e)).toBeCloseTo(1.36);
  });
  it('la fábrica produce hierro en cualquier terreno', () => {
    expect(E.factorTerreno('fabrica', 0, 0, () => 0)).toBe(1);
  });
});

describe('desbloqueos', () => {
  it('al principio solo casa, granja y aserradero; luego se van abriendo', () => {
    const e = E.nuevaEconomia();
    const abiertos = () => E.ORDEN_ED.filter((t) => E.desbloqueado(e, t, 1));
    expect(abiertos()).toEqual(['casa', 'granja', 'aserradero']);
    poner(e, 'casa'); poner(e, 'granja');
    expect(E.desbloqueado(e, 'cuartel')).toBe(false);
    poner(e, 'aserradero');
    expect(abiertos()).toEqual(expect.arrayContaining(['cuartel', 'cantera']));
    expect(E.desbloqueado(e, 'torre')).toBe(false);
    poner(e, 'cuartel');
    expect(E.desbloqueado(e, 'torre')).toBe(true);
  });
  it('el castillo pide casas para crecer', () => {
    const e = E.nuevaEconomia();
    expect(E.faltaRequisito(e, E.REQUISITO_CASTILLO[2])).toMatch(/3 casas/);
    for (let i = 0; i < 3; i++) poner(e, 'casa');
    expect(E.faltaRequisito(e, E.REQUISITO_CASTILLO[2])).toBeNull();
  });
});

describe('castillo de 15 niveles', () => {
  it('hay 3 niveles por era, con coste y territorio crecientes', () => {
    expect(E.CASTILLO.length).toBe(15);
    E.CASTILLO.forEach((n, i) => { expect(n.era).toBe(Math.floor(i / 3) + 1); if (i) { expect(n.radio).toBeGreaterThan(E.CASTILLO[i - 1].radio); expect(n.vivienda).toBeGreaterThan(E.CASTILLO[i - 1].vivienda); } });
  });
  it('cada era nueva pide materiales distintos (varias cadenas de producción)', () => {
    const tipos = (i: number) => Object.keys(E.CASTILLO[i].coste);
    expect(tipos(3)).toContain('hierro'); expect(tipos(6)).toContain('carbon'); expect(tipos(6)).toContain('cobre');
    expect(tipos(7)).toContain('laton'); expect(tipos(12)).toContain('eter');
    for (let i = 1; i < 15; i++) expect(Object.keys(E.CASTILLO[i].coste).length, 'nivel ' + (i + 1)).toBeGreaterThanOrEqual(3);
  });
  it('no se sube sin la era ni sin los edificios pedidos', () => {
    const e = rica(false), c = ciudad(3);
    expect(E.motivoNoCastillo(e, c)).toMatch(/Era del Hierro/);
    e.era = 2;
    expect(E.motivoNoCastillo(e, c)).toMatch(/casas/);
    for (let i = 0; i < 7; i++) poner(e, 'casa');
    for (const t of ['mercado', 'almacen', 'biblioteca'] as E.TipoEd[]) poner(e, t);
    expect(E.motivoNoCastillo(e, c)).toBeNull();
  });
  it('todos los edificios pedidos existen y se pueden tener en la era del nivel', () => {
    for (const n of E.CASTILLO) for (const t of n.req?.ed ?? []) { expect(E.DEF[t], t).toBeDefined(); expect(E.DEF[t].era ?? 1, t).toBeLessThanOrEqual(n.era); }
  });
  it('la escala de 3 tramos cubre los 15 niveles', () => { expect(E.tierCastillo(1)).toBe(1); expect(E.tierCastillo(6)).toBe(2); expect(E.tierCastillo(15)).toBe(3); });
});

describe('hordas por era', () => {
  it('cada era añade un enemigo nuevo y más saurios', () => {
    expect(C.tiposHorda(1)).not.toContain('bruto');
    expect(C.tiposHorda(2)).toContain('bruto');
    expect(C.tiposHorda(5)).toEqual(expect.arrayContaining(['bruto', 'chaman', 'varano', 'wyvern']));
    expect(C.tamHorda(3, 2, 5)).toBeGreaterThan(C.tamHorda(3, 2, 1));
  });
  it('todas las tropas entrenables tienen coste y era', () => {
    for (const t of C.ENTRENABLES) expect(C.DEFU[t].coste, t).toBeTruthy();
  });
});

describe('era del Vapor (v0.23)', () => {
  it('sin carbón la forja no da bono y la fábrica se para', () => {
    const e = rica(), c = ciudad();
    poner(e, 'granja'); poner(e, 'forja', 2); poner(e, 'fabrica', 1);
    e.poblacion = 60;
    e.rec.carbon = 100;
    const con = E.tasas(e, c);
    e.rec.carbon = 0;
    const sin = E.tasas(e, c);
    expect(sin.comida).toBeLessThan(con.comida);
    expect(sin.hierro).toBeLessThan(con.hierro);
    expect(con.carbon).toBeLessThan(0); // la queman
  });
  it('la latonería convierte cobre y carbón en latón', () => {
    const e = rica(), c = ciudad();
    poner(e, 'latoneria', 1);
    e.poblacion = 60;
    e.rec.cobre = 100; e.rec.carbon = 100;
    const t = E.tasas(e, c);
    expect(t.laton).toBeGreaterThan(0);
    expect(t.cobre).toBeLessThan(0);
    e.rec.cobre = 0;
    expect(E.tasas(e, c).laton).toBe(0);
  });
  it('la granja produce más comida con la era', () => {
    const e = E.nuevaEconomia();
    poner(e, 'granja');
    const g = e.edificios[0];
    expect(E.produccionEd(g, 1)).toBeCloseTo(E.produccionEd(g));
    expect(E.produccionEd(g, 5) / E.produccionEd(g, 1)).toBeCloseTo(1.6);
  });
  it('almacén, mercado, criadero y minas mejoran con la era', () => {
    const e = rica(false);
    poner(e, 'almacen'); poner(e, 'cantera'); poner(e, 'criadero');
    const c = ciudad(1);
    const cap1 = E.capacidad(e, c);
    e.era = 5;
    expect(E.capacidad(e, c) - cap1).toBe(400 * 2); // el almacén pasa de 400 a 1200
    e.era = 1;
    const v1 = E.precioMercado(e, 'hierro', 100, false);
    e.era = 5;
    expect(E.precioMercado(e, 'hierro', 100, false)).toBeGreaterThan(v1); // vendes mejor (+15 %)
    const cant = e.edificios.find((b) => b.tipo === 'cantera')!;
    expect(E.produccionEd(cant, 5) / E.produccionEd(cant, 1)).toBeCloseTo(1.6);
  });
  it('el criadero da más plazas por nivel con la era', () => {
    const e = rica();
    poner(e, 'criadero', 2);
    const p1 = B.capacidadEstablo(e);
    e.era = 5;
    expect(B.capacidadEstablo(e) - p1).toBe(3 * 2);
  });
  it('la taberna alegra a la ciudad (+8 por nivel) y la trampa pide cuartel', () => {
    const e = E.nuevaEconomia();
    const base = E.felicidad(e);
    poner(e, 'taberna', 2);
    expect(E.felicidad(e)).toBe(Math.min(100, base + 16));
    const f = E.nuevaEconomia();
    expect(E.desbloqueado(f, 'trampa')).toBe(false);
    poner(f, 'cuartel');
    expect(E.desbloqueado(f, 'trampa')).toBe(true);
  });
  it('la contaminación baja la felicidad y los impuestos; el taller la filtra', () => {
    const e = rica(false), c = ciudad();
    e.poblacion = 60;
    const oro0 = E.tasas(e, c).oro;
    expect(E.felicidad(e)).toBe(80);
    poner(e, 'fabrica', 3); poner(e, 'latoneria', 3);
    expect(E.contaminacion(e)).toBe(33);
    expect(E.felicidad(e)).toBe(14);
    expect(E.tasas(e, c).oro).toBeLessThan(oro0 + 1);
    poner(e, 'taller', 2);
    expect(E.contaminacion(e)).toBe(20);
    expect(E.felicidad(e)).toBe(40);
    poner(e, 'templo', 2); poner(e, 'plaza', 1);
    expect(E.felicidad(e)).toBe(66);
  });
  it('partidas antiguas sin recursos nuevos no se rompen', () => {
    const e = rica(), c = ciudad();
    delete (e.rec as Partial<typeof e.rec>).carbon;
    E.simular(e, c, 1);
    expect(e.rec.carbon).toBe(0);
    expect(Number.isFinite(e.rec.laton)).toBe(true);
  });
});
