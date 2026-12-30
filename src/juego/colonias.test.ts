import { describe, it, expect } from 'vitest';
import * as E from './economia';
import * as CO from './colonias';

const ed = (id: number, tipo: E.TipoEd, x: number, y = 100): E.Edificio => ({ id, tipo, x, y, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });
const ciudad: E.Ciudad = { nombre: 'x', x: 0, y: 100, radio: 14, nivel: 1 };

describe('colonias como miniciudades (v0.78)', () => {
  it('reserva justa: lo que se come hasta el siguiente convoy, con margen', () => {
    const c = CO.nueva(10); c.tropas = 2;
    // 10·1 + 2·0,75 = 11,5 de comida/min; viaje de 60 s → 1,5 min de reserva
    expect(CO.reserva(c, 1.2, 60)).toEqual({ comida: Math.ceil(11.5 * 1.5), madera: Math.ceil(1.2 * 1.5) });
  });
  it('el convoy lleva lo que falta y trae a la capital lo que sobra (primero lo más valioso)', () => {
    const c = CO.nueva(10); c.alm = { comida: 2, hierro: 50, piedra: 300 };
    const x = CO.intercambio(c, { comida: 9, madera: 2 }, { comida: 100, madera: 0 }, 100, { hierro: 3, piedra: 1.5 });
    expect(x.aColonia).toEqual({ comida: 7 }); // no hay madera en la capital
    expect(x.aCiudad).toEqual({ hierro: 50, piedra: 50 }); // el convoy se llena: hierro primero
  });
  it('los edificios del territorio de la colonia trabajan con sus colonos y guardan en su almacén', () => {
    const e = E.nuevaEconomia(); e.poblacion = 30;
    e.edificios.push(ed(1, 'colonia', 100), ed(2, 'granja', 103), ed(3, 'casa', 100, 103), ed(4, 'granja', 2));
    E.marcarColonias(e, ciudad);
    expect(e.edificios.find((b) => b.id === 2)!.colonia).toBe(1);
    expect(e.edificios.find((b) => b.id === 4)!.colonia).toBeUndefined();
    // partida antigua: la colonia ya existente recibe colonos para sus puestos
    expect(e.colonias![1].colonos).toBe(Math.min(E.plazasColonia(e, 1), E.puestosColonia(e, 1)));
    e.colonias![1].colonos = 0; E.marcarColonias(e, ciudad);
    expect(E.efEd(e, e.edificios[1])).toBe(0); // sin colonos no se trabaja
    const antes = E.tasas(e, ciudad).comida;
    const q = E.moverColonos(e, 1, 99);
    expect(q).toBe(Math.min(E.plazasColonia(e, 1), 29));
    expect(E.tasas(e, ciudad).comida).toBeCloseTo(antes + q * CO.COME_COLONO); // la granja de la colonia no suma a la capital; sus colonos ya no comen aquí
    const pc = E.produccionColonias(e, ciudad).get(1)!;
    expect(pc.prod.comida).toBeGreaterThan(0);
    E.simularColonias(e, ciudad, 10, () => 1);
    expect(e.colonias![1].alm.comida).toBeGreaterThan(0);
  });
  it('sin comida los colonos vuelven a la capital; sin escolta los bandidos roban', () => {
    const c = CO.nueva(2), cap = { ...E.nuevaEconomia().rec, comida: 0 };
    const r = CO.paso(c, 'x', {}, 0, 11, 999, 60, cap, 9999, {}, () => 1);
    expect(r.vuelven).toBe(1); expect(c.colonos).toBe(1);
    const d = CO.nueva(0); d.alm = { hierro: 40 };
    const cap2 = { ...E.nuevaEconomia().rec, hierro: 0 };
    CO.paso(d, 'x', {}, 0, 10, 10, 100, cap2, 9999, {}, () => 0);
    expect(cap2.hierro).toBe(20); expect(d.ult!.asalto).toBe(true);
    const f = CO.nueva(0); f.tropas = CO.ESCOLTA; f.alm = { hierro: 40 };
    const cap3 = { ...E.nuevaEconomia().rec, hierro: 0 };
    CO.paso(f, 'x', {}, 0, 5, 5, 100, cap3, 9999, {}, () => 0);
    expect(cap3.hierro).toBe(40); // con escolta llega todo
  });
  it('el convoy de cada era carga más y va más rápido; por camino tarda menos', () => {
    expect(CO.convoyDe(5).carga).toBeGreaterThan(CO.convoyDe(1).carga);
    expect(CO.duracion(100, 1, true)).toBeLessThan(CO.duracion(100, 1));
  });
});

describe('dirigibles de carga (v0.79)', () => {
  it('el convoy aéreo carga más, tarda menos, no lo asaltan y quema carbón', () => {
    expect(CO.cargaConvoy(4, true)).toBeGreaterThan(CO.cargaConvoy(4));
    expect(CO.duracion(100, 4, true, true)).toBeLessThan(CO.duracion(100, 4, true));
    const d = CO.nueva(0); d.alm = { hierro: 40 };
    const cap = { ...E.nuevaEconomia().rec, hierro: 0, carbon: 10 };
    CO.paso(d, 'x', {}, 0, 10, 10, 100, cap, 9999, {}, () => 0, true);
    expect(cap.hierro).toBe(40); expect(d.ult!.asalto).toBe(false); expect(cap.carbon).toBe(10 - CO.DIRIGIBLE.carbon);
  });
  it('hace falta la tecnología y carbón', () => {
    const e = E.nuevaEconomia(); e.rec.carbon = 50;
    expect(E.convoyAereo(e)).toBe(false);
    e.tec = { hechas: ['dirigibles'] } as unknown as E.Economia['tec'];
    expect(E.convoyAereo(e)).toBe(true); expect(E.multCaravanaAerea(e)).toBe(2);
    e.rec.carbon = 0; expect(E.convoyAereo(e)).toBe(false);
  });
});

describe('v0.89 bandidos contra la colonia', () => {
  it('avisa antes y, si la defensa no basta, roban parte del almacén', () => {
    const c = CO.nueva(3); c.alm = { hierro: 900, comida: 50 }; // v0.99.59: la fortaleza ya defiende algo: hace falta una colonia más rica
    c.bandidos = CO.AVISO_BANDIDOS + 1;
    const a1 = CO.bandidos(c, 'la colonia 1', 0, 2, () => 0.5);
    expect(a1[0]).toMatch(/Se ven bandidos/);
    const a2 = CO.bandidos(c, 'la colonia 1', 0, CO.AVISO_BANDIDOS, () => 0.5);
    expect(a2[0]).toMatch(/saquean/);
    expect(c.alm.hierro).toBe(900 - Math.floor(900 * CO.ROBO_COLONIA));
    expect(c.fortaleza).toBeLessThan(CO.VIDA_FORTALEZA);
    expect(c.ultAtaque?.rechazado).toBe(false);
    expect(c.bandidos).toBeGreaterThan(CO.AVISO_BANDIDOS);
  });
  it('con tropas y torres la colonia los rechaza', () => {
    const c = CO.nueva(3); c.alm = { hierro: 300 }; c.tropas = 2; c.bandidos = 1;
    const f = CO.fuerzaBandidos(c);
    const a = CO.bandidos(c, 'la colonia 1', 1, 2, () => 0.99);
    expect(CO.defensaColonia(c, 1)).toBeGreaterThanOrEqual(f);
    expect(a[0]).toMatch(/rechaza/);
    expect(c.alm.hierro).toBe(300);
    expect(c.tropas).toBe(2);
  });
});

describe('v0.90 colonias hermanas', () => {
  it('la hermana es la colonia más cercana a menos de DIST_HERMANA', () => {
    const n = [{ id: 1, x: 0, y: 0 }, { id: 2, x: 50, y: 0 }, { id: 3, x: 30, y: 0 }, { id: 4, x: 500, y: 0 }];
    expect(CO.hermanaDe(n, 1)).toEqual({ id: 3, dist: 30 });
    expect(CO.hermanaDe(n, 4)).toBeNull();
  });
  it('presta lo que sobra por encima de la reserva, hasta cubrir lo que falta', () => {
    const rica = CO.nueva(2), pobre = CO.nueva(2);
    rica.alm = { comida: 100, madera: 5, hierro: 80 }; pobre.alm = { comida: 2 };
    const env = CO.prestamo(rica, { comida: 30, madera: 10 }, pobre, { comida: 20, madera: 10 }, 60);
    expect(env).toEqual({ comida: 18 });
    expect(rica.alm.comida).toBe(82);
    expect(pobre.alm.comida).toBe(20);
    expect(rica.alm.hierro).toBe(80); // el mineral no se presta
  });
});

describe('v0.99.59 fortaleza colonial', () => {
  it('cae tras varios saqueos sin defensa y marca la colonia como perdida', () => {
    const c = CO.nueva(2); c.alm = { hierro: 3000 };
    for (let i = 0; i < 20 && !c.caida; i++) { c.bandidos = 0.5; c.alm.hierro = 3000; CO.bandidos(c, 'la colonia 1', 0, 1, () => 0.5); }
    expect(c.caida).toBe(true);
    expect(c.fortaleza).toBe(0);
  });
  it('se repara poco a poco', () => {
    const c = CO.nueva(0); c.fortaleza = 50; c.bandidos = 1e6;
    CO.bandidos(c, 'x', 0, 60, () => 0.5);
    expect(c.fortaleza).toBeCloseTo(50 + CO.REPARA_MIN);
  });
});
import * as CT from './colonias';
describe('v0.99.329: incursiones topo contra colonias bajo tierra', () => {
  const col = () => ({ colonos: 5, tropas: 0, alm: { oro: 400, hierro: 200 } } as unknown as CT.Colonia);
  it('sin imperio (mult 0) no vienen', () => { const c = col(); for (let i = 0; i < 100; i++) CT.incursionTopos(c, 'la colonia 1', 0, 0, 30, () => 0.5); expect(c.alm.oro).toBe(400); expect(c.topos).toBeUndefined(); });
  it('avisan antes y saquean si la defensa no llega', () => {
    const c = col(); const av: string[] = []; for (let t = 0; t < CT.TOPOS_T * 1.4; t += 10) av.push(...CT.incursionTopos(c, 'la colonia 1', 0, 1, 10, () => 0.5));
    expect(av.some((a) => a.includes('tambores'))).toBe(true); expect(c.alm.oro).toBeLessThan(400); expect(c.fortaleza).toBeLessThan(CT.VIDA_FORTALEZA);
  });
  it('con muchas torres los rechaza', () => { const c = col(); let av: string[] = []; for (let t = 0; t < CT.TOPOS_T * 1.4; t += 10) av = av.concat(CT.incursionTopos(c, 'la colonia 1', 10, 1, 10, () => 0.5)); expect(av.some((a) => a.includes('rechaza'))).toBe(true); expect(c.alm.oro).toBe(400); });
});
describe('v0.99.496: una colonia se paga sola en un rato razonable', () => {
  it('básica y con sus colonos: entre 25 y 70 min según la era', () => {
    const valor = (o: Partial<Record<E.Recurso, number>>) => (Object.entries(o) as [E.Recurso, number][]).reduce((s, [r, v]) => s + E.PRECIO[r] * v, 0), tipos: E.TipoEd[] = ['casa', 'granja', 'aserradero', 'cantera', 'almacen'];
    for (const era of [1, 2, 3, 4, 5]) {
      const e = E.nuevaEconomia(); e.era = era; e.poblacion = 60; e.edificios = [ed(1, 'colonia', 100), ...tipos.map((t, i) => ed(i + 2, t, 103 + (i % 3) * 2, 100 + Math.floor(i / 3) * 3))];
      E.marcarColonias(e, ciudad); const c = e.colonias![1]; c.colonos = E.plazasColonia(e, 1); E.marcarColonias(e, ciudad);
      const neto = valor(E.produccionColonias(e, ciudad).get(1)!.prod) - c.colonos * CO.COME_COLONO, coste = valor(E.DEF.colonia.coste) + tipos.reduce((s, t) => s + valor(E.DEF[t].coste), 0), min = coste / neto;
      expect(min).toBeGreaterThan(25); expect(min).toBeLessThan(70);
    }
  });
});
