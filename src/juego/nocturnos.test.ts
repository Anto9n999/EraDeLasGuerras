import { describe, it, expect } from 'vitest';
import * as NC from './nocturnos';
import * as C from './combate';
import { DIA_MS } from './clima';

describe('v0.99.12 bestiario nocturno', () => {
  it('cada noche vienen más, según los días desde la fundación', () => {
    expect(NC.diaDe(1000, 1000)).toBe(1);
    expect(NC.diaDe(1000, 1000 + 3 * DIA_MS + 5)).toBe(4);
    expect(NC.incursion(1)).toEqual({});
    expect(NC.incursion(2).lamesombras).toBe(3);
    expect(NC.incursion(10).lamesombras!).toBeGreaterThan(NC.incursion(3).lamesombras!);
    expect(NC.incursion(5).trepatejados).toBeUndefined();
    expect(NC.incursion(12).acechador).toBe(1);
    expect(NC.incursion(13).acechador).toBeUndefined();
  });
  it('impostores: sin guardias se llevan vecinos; con guardias y elixir se cazan', () => {
    const n = NC.nuevaNoche(); n.impostores = 3;
    const sin = NC.nocheImpostores(n, 0, () => 0.1);
    expect(sin).toMatchObject({ desenmascarados: 0, victimas: 3 });
    n.elixir = 1;
    const con = NC.nocheImpostores(n, 4, () => 0.1);
    expect(con.desenmascarados).toBe(3);
    expect(n.impostores).toBe(0);
    expect(n.elixir).toBe(0);
    expect(NC.llegaImpostor(2, 10, () => 0)).toBe(0); // antes del día 4, no
    expect(NC.llegaImpostor(8, 10, () => 0)).toBe(10);
  });
  it('los que temen la luz huyen al entrar en ella de noche', () => {
    const mk = (tipo: C.TipoU) => ({ id: 1, tipo, bando: 'horda', horda: true, nocturno: true, x: 5000, y: 5000, vida: 100, cd: 0, flip: false, paso: 0, golpe: 0 } as C.Unidad);
    const env = (luz: boolean) => ({ rey: { x: 0, y: 0 }, ciudad: { x: 5010, y: 5000, radio: 5, nivel: 1 }, torres: [], cuartel: null, transitable: () => true, ahora: 0, noche: true, iluminado: () => luz } as unknown as C.Entorno);
    const c = C.nuevoCombate(); c.unidades.push(mk('lamesombras'));
    const s = C.actualizarCombate(c, env(true), 0.1);
    expect(s.some((x) => x.tipo === 'espantado')).toBe(true);
    const c2 = C.nuevoCombate(); c2.unidades.push(mk('acechador'));
    expect(C.actualizarCombate(c2, env(true), 0.1).some((x) => x.tipo === 'espantado')).toBe(false);
    const c3 = C.nuevoCombate(); c3.unidades.push(mk('lamesombras'));
    expect(C.actualizarCombate(c3, env(false), 0.1).some((x) => x.tipo === 'espantado')).toBe(false);
  });
  it('el guardia es fuerte contra todos los monstruos de la noche', () => {
    for (const t of NC.ORDEN_NOC) expect(C.DEFU.guardia.fuerte).toContain(t);
  });
});

describe('v0.99.19 polillas, bruma y pócimas', () => {
  it('las polillas vienen las noches pares desde el día 8 y la bruma desde el 10', () => {
    expect(NC.incursion(7).polilla).toBeUndefined();
    expect(NC.incursion(8).polilla).toBe(3);
    expect(NC.incursion(9).polilla).toBeUndefined();
    expect(NC.incursion(10).bruma).toBe(1);
    expect(NC.incursion(11).bruma).toBeUndefined();
  });
  it('las pócimas se beben solo si viene su monstruo y hay guardias', () => {
    const n = NC.nuevaNoche(); n.pocimas = { lechuza: 2, toro: 1, sabueso: 1 };
    expect(NC.beberPocimas(n, { bruma: 1 }, 0)).toEqual([]);
    expect(NC.beberPocimas(n, { bruma: 1, acechador: 1 }, 3)).toEqual(['lechuza', 'toro']);
    expect(n.pocimas).toMatchObject({ lechuza: 1, toro: 0, sabueso: 1 });
    n.impostores = 2;
    expect(NC.beberPocimas(n, {}, 3)).toEqual(['sabueso']);
    expect(NC.normalizar({ elixir: 2 } as never).pocimas).toEqual({});
  });
  it('con olfato se cazan cambiapieles incluso sin elixir', () => {
    const n = NC.nuevaNoche(); n.impostores = 2;
    expect(NC.nocheImpostores(n, 2, () => 0.2, true).desenmascarados).toBe(2);
    expect(NC.probCaza(2, true)).toBeGreaterThan(NC.probCaza(2));
  });
  it('la polilla vuela a la farola y la quema', () => {
    const c = C.nuevoCombate();
    c.unidades.push({ id: 1, tipo: 'polilla', bando: 'horda', horda: true, nocturno: true, x: 5010, y: 5000, vida: 18, cd: 0, flip: false, paso: 0, golpe: 0 } as C.Unidad);
    const env = { rey: { x: 0, y: 0 }, ciudad: { x: 5000, y: 5000, radio: 5, nivel: 1 }, torres: [], cuartel: null, transitable: () => true, ahora: 0, noche: true, farolas: [{ id: 77, x: 5010.5, y: 5000.5 }] } as unknown as C.Entorno;
    const suc = C.actualizarCombate(c, env, 0.1);
    expect(suc.some((s) => s.tipo === 'farola-quemada' && s.clave === '77')).toBe(true);
  });
});
describe('luna roja (v0.99.26)', () => {
  it('sale cada 10 días con una incursión mucho mayor y premio según lo abatido', async () => {
    const NC = await import('./nocturnos');
    expect(NC.esLunaRoja(10)).toBe(true); expect(NC.esLunaRoja(20)).toBe(true); expect(NC.esLunaRoja(15)).toBe(false); expect(NC.esLunaRoja(0)).toBe(false);
    expect(NC.diasHastaLuna(7)).toBe(3); expect(NC.diasHastaLuna(10)).toBe(0); expect(NC.diasHastaLuna(13)).toBe(7);
    const tot = (o: Record<string, number | undefined>) => Object.values(o).reduce((a: number, b) => a + (b ?? 0), 0);
    expect(tot(NC.incursionLuna(20))).toBeGreaterThan(tot(NC.incursion(20)) * 2);
    expect(NC.premioLuna(20, 2, 0.2).oro).toBe(0);
    expect(NC.premioLuna(20, 2, 0.9).oro).toBeGreaterThan(NC.premioLuna(20, 2, 0.5).oro);
    expect(NC.premioLuna(40, 2, 1).esquirlas).toBe(2);
  });
  it('H095: con los días el premio llega a un tope por era, y aun así paga bastante más que una horda', async () => {
    const NC = await import('./nocturnos'), HO = await import('./hordas'), E = await import('./economia');
    expect(NC.premioLuna(280, 3, 1)).toEqual({ oro: 2000, esquirlas: 3 }); expect(NC.premioLuna(10, 1, 1).oro).toBe(230); // las primeras, igual que antes
    for (let era = 1; era <= 5; era++) { const p = NC.premioLuna(900, era, 1), horda = HO.finHorda({ racha: 0 } as never, false, 4 + era * 5, era); expect(p.oro, `era ${era}`).toBeGreaterThan(horda * 3); expect(p.esquirlas).toBe(era); if (era < 5) expect(p.oro).toBeLessThanOrEqual(E.ERAS[era].coste.oro! * 0.6); if (era > 1) expect(p.oro).toBeGreaterThan(NC.TOPE_LUNA[era - 2]); }
  });
});

describe('v0.99.295: los monstruos llegan con los habitantes y tienen mecánicas nuevas', () => {
  it('cuantos más habitantes, más nivel de noche (y nunca baja)', () => {
    let ant = 0;
    for (let p = 0; p <= 1000; p += 5) { const n = NC.nivelNoche(p); expect(n).toBeGreaterThanOrEqual(ant); ant = n; }
    expect(NC.nivelNoche(0)).toBe(1);
    expect(NC.nivelNoche(1000)).toBeGreaterThan(30);
    for (const t of NC.ORDEN_NOC) expect(NC.nivelNoche(NC.pobDe(t))).toBeGreaterThanOrEqual(NC.NOCTURNOS[t].dia);
  });
  it('un pueblo pequeño no recibe a los monstruos grandes; uno grande, sí', () => {
    const peq = NC.incursion(NC.nivelNoche(40), 7);
    expect(peq.lamesombras).toBeGreaterThan(0);
    expect(peq.madre_camada ?? 0).toBe(0); expect(peq.animero ?? 0).toBe(0); expect(peq.rata_sombra ?? 0).toBe(0);
    const tipos = new Set<string>();
    for (let cal = 1; cal <= 12; cal++) for (const t of Object.keys(NC.incursion(NC.nivelNoche(500), cal))) tipos.add(t);
    for (const t of ['rata_sombra', 'tizon', 'madre_camada', 'aullador', 'animero']) expect(tipos.has(t)).toBe(true);
    expect(NC.pobDe('animero')).toBeGreaterThan(NC.pobDe('rata_sombra'));
    expect(NC.pobDe('rata_sombra')).toBeGreaterThan(NC.pobDe('lamesombras'));
  });
  it('mecánicas: aullido, cera, cura del ánima y pócimas nuevas', () => {
    expect(NC.aturde(3, false)).toBe(true);
    expect(NC.aturde(3, true)).toBe(false);
    expect(NC.aturde(NC.AULLIDO_R + 1, false)).toBe(false);
    expect(NC.curaAnima(10, 50, 2, 1)).toBe(10 + NC.ANIMA_CURA);
    expect(NC.curaAnima(49, 50, 2, 1)).toBe(50);
    expect(NC.curaAnima(10, 50, NC.ANIMA_R + 1, 1)).toBe(10);
    const n = NC.nuevaNoche(); n.pocimas.azufre = 1; n.pocimas.cera = 1;
    expect(NC.beberPocimas(n, { rata_sombra: 5, aullador: 1 }, 2).sort()).toEqual(['azufre', 'cera']);
  });
});

describe('desenterrador, corrupto de la sed y tejedor (v0.99.319)', () => {
  it('llegan en su día y las murallas frenan al desenterrador', () => {
    expect(NC.incursion(12, 12).desenterrador ?? 0).toBe(0);
    const tipos = new Set<string>();
    for (let cal = 0; cal < 6; cal++) for (const t of Object.keys(NC.incursion(20, cal))) tipos.add(t);
    for (const t of ['desenterrador', 'corrupto_sed', 'tejedor']) expect(tipos.has(t)).toBe(true);
    expect(NC.cuantosDesenterradores(4, 0)).toBe(4);
    expect(NC.cuantosDesenterradores(4, 60)).toBe(2);
  });
  it('el tejedor no duerme las casas con farola o templo cerca', () => {
    const casas = [{ x: 10, y: 10 }, { x: 12, y: 10 }, { x: 30, y: 30 }];
    expect(NC.casasDormidas(casas, { x: 11, y: 10 }, [], [])).toBe(2);
    expect(NC.casasDormidas(casas, { x: 11, y: 10 }, [{ x: 10, y: 12 }], [])).toBe(0);
    expect(NC.casasDormidas(casas, { x: 11, y: 10 }, [], [{ x: 20, y: 10 }])).toBe(0);
  });
  it('cada uno tiene su pocima y su ficha', () => {
    for (const [p, t] of [['sismo', 'desenterrador'], ['pozo', 'corrupto_sed'], ['vigilia', 'tejedor']] as const) expect(NC.POCIMAS[p].contra).toBe(t);
    for (const t of ['desenterrador', 'corrupto_sed', 'tejedor'] as const) { expect(NC.NOCTURNOS[t].contra.length).toBeGreaterThan(10); expect(NC.pobDe(t)).toBeGreaterThan(0); }
  });
});

describe('ladron de campanas, golem de escarcha y hechicera (v0.99.320)', () => {
  it('el golem solo viene en invierno y la hechicera solo con luna roja', () => {
    expect(NC.incursion(25, 25, false).golem_escarcha ?? 0).toBe(0);
    expect(NC.incursion(25, 25, true).golem_escarcha ?? 0).toBeGreaterThan(0);
    expect(NC.incursion(30, 30).hechicera_luna ?? 0).toBe(0);
    expect(NC.incursionLuna(30, 30).hechicera_luna ?? 0).toBeGreaterThan(0);
    expect(NC.incursionLuna(18, 18).hechicera_luna ?? 0).toBe(0);
  });
  it('el ladron roba solo servicios y tiene su fecha', () => {
    expect(NC.SERVICIOS_LADRON).toEqual(['taberna', 'templo', 'plaza']);
    expect(NC.NOCTURNOS.ladron_campanas.dia).toBe(17);
    expect(NC.POCIMAS.sal.contra).toBe('golem_escarcha');
  });
});

describe('coloso de la marea y rey de la noche (v0.99.321)', () => {
  it('el rey viene cada 10 dias con escolta y sus fases salen de la vida', () => {
    const r = NC.incursion(35, 40);
    expect(r.rey_noche).toBe(1); expect(r.lamesombras).toBeGreaterThan(0);
    expect(NC.incursion(35, 41).rey_noche ?? 0).toBe(0);
    expect(NC.incursion(25, 40).rey_noche ?? 0).toBe(0);
    expect(NC.faseRey(1)).toBe(1); expect(NC.faseRey(0.5)).toBe(2); expect(NC.faseRey(0.2)).toBe(3);
    expect(NC.botinRey(40, 3).oro).toBeGreaterThan(NC.botinRey(30, 3).oro);
    for (let e = 1; e <= 5; e++) { const o = NC.botinRey(900, e).oro; expect(o).toBe(NC.TOPE_REY[e - 1]); expect(o, `era ${e}`).toBeGreaterThanOrEqual(NC.premioLuna(900, e, 1).oro); if (e > 1) expect(o).toBeGreaterThan(NC.TOPE_REY[e - 2]); } // v0.99.529: con techo, y nunca menos que la luna roja
  });
  it('el coloso llega desde el dia 24', () => {
    expect(NC.incursion(23, 3).coloso_marea ?? 0).toBe(0);
    expect(NC.incursion(30, 3).coloso_marea ?? 0).toBeGreaterThan(0);
  });
  it('la Sangre de toro sube el ataque aunque el oficial lo recalcule en cada fotograma (C009)', () => {
    const u: { toro?: boolean; fa?: number } = { toro: true };
    for (let i = 0; i < 3; i++) { delete u.fa; u.fa = 1.1; NC.conToro(u); } // lo que hace main.ts en cada paso
    expect(u.fa).toBeCloseTo(1.1 * NC.ATAQUE_TORO); delete u.toro; delete u.fa; NC.conToro(u); expect(u.fa).toBeUndefined();
  });
});
describe('v0.99.503 (H083): la noche con tregua de la historia', () => {
  it('solo unas pocas criaturas y de la clase más corriente', () => {
    for (let d = 1; d < 60; d++) { const t = NC.nocheDeTregua(NC.incursion(d, d, false)), l = Object.values(t); expect(l.length).toBeLessThanOrEqual(1); expect(l.reduce((a, b) => a + b!, 0)).toBeLessThanOrEqual(NC.MAX_TREGUA); }
    expect(NC.nocheDeTregua({ lamesombras: 12, bruma: 2 })).toEqual({ lamesombras: 3 }); expect(NC.nocheDeTregua({})).toEqual({});
    expect(NC.restoDeTregua({ lamesombras: 12, bruma: 2 })).toEqual({ lamesombras: 9, bruma: 2 }); expect(NC.restoDeTregua({ lamesombras: 2 })).toBeUndefined();
  });
  it('la luna roja no se esquiva: sale la primera noche sin tregua, y una sola vez', () => {
    const n: { lunaDebe?: boolean } = {}; expect(NC.saleLuna(n, true, true)).toBe(false); expect(NC.saleLuna(n, false, true)).toBe(false); expect(NC.saleLuna(n, false, false)).toBe(true); expect(NC.saleLuna(n, false, false)).toBe(false); expect(NC.saleLuna(n, true, false)).toBe(true);
  });
});
