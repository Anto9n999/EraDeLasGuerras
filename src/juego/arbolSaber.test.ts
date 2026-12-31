import * as SAB from './arbolSaber';
import { describe, it, expect } from 'vitest';
import { segundosHasta } from './economia';
import { DEFU } from './combate';
import * as AS from './arbolSaber';
import { DEF, ORDEN_ED, REQUISITO, motivoNoEdificio, type Economia } from './economia';
import { ENTRENABLES } from './combate';
import { ORDEN_TEC } from './tecnologia';
import { ORDEN_HAB } from './habilidades';
import { NODOS } from './arboles';

describe('Árbol del Saber', () => {
  it('es un único árbol con más de mil puntos, todos colgando del centro', () => {
    expect(AS.total()).toBeGreaterThan(1000);
    for (const n of AS.NODOS_S) { expect(AS.antepasados(n.id).at(-1)).toBe('raiz'); for (const r of n.req) expect(AS.NODO_S[r], `${n.id} pide ${r}`).toBeTruthy(); }
  });
  it('lo tiene todo: edificios, tropas, tecnologías, habilidades y grandes árboles', () => {
    for (const t of ORDEN_ED) expect(AS.NODO_S['ed:' + t], t).toBeTruthy();
    for (const t of ENTRENABLES) expect(AS.NODO_S['tr:' + t], t).toBeTruthy();
    for (const t of ORDEN_TEC) expect(AS.NODO_S['tec:' + t], t).toBeTruthy();
    for (const t of ORDEN_HAB) expect(AS.NODO_S['hab:' + t], t).toBeTruthy();
    for (const n of NODOS) expect(AS.NODO_S['arb:' + n.id], n.id).toBeTruthy();
  });
  it('al empezar solo se saben la casa, el campo y las armas básicas', () => {
    const s = AS.nuevo();
    const eds = s.ap.filter((x) => x.startsWith('ed:'));
    expect(eds.sort()).toEqual(['ed:casa', 'ed:granja']);
    expect(s.ap).toContain('pz:ra_espada_bronce');
    expect(s.ap.filter((x) => x.startsWith('tr:'))).toEqual([]);
  });
  it('los edificios llegan con la población (hitos) y dan puntos; lo demás se compra con puntos de nivel', () => {
    const s = AS.nuevo(), c = { era: 5 };
    expect(AS.motivoNo(s, 'ed:aserradero', c)).toMatch(/habitantes/);
    const h = AS.HITO_DE['ed:aserradero']; expect(h).toBeGreaterThanOrEqual(0);
    const pd0 = s.pd!;
    AS.alcanzarHitos(s, AS.HITOS[h].pob, AS.HITOS[h].era);
    expect(AS.sabido(s, 'ed:aserradero')).toBe(true);
    expect(s.pd!).toBeGreaterThan(pd0);
    // las armas de fuego piden la herrería, que también llega con la población
    expect(AS.NODO_S['fam:fuego'].req).toContain('ed:herreria');
    expect(AS.motivoNo(AS.nuevo(), 'fam:fuego', c)).toMatch(/Herrer/);
  });
  it('la experiencia sube el nivel y cada nivel da puntos', () => {
    const s = AS.nuevo(), pd = s.pd!;
    expect(AS.ganar(s, 'ciudad', AS.xpPara(5))).toBe(4);
    expect(s.nivel).toBe(5); expect(s.pd).toBe(pd + [2, 3, 4, 5].reduce((a, l) => a + AS.puntosNivel(l), 0));
  });
  it('los hitos van de era en era y los edificios clave llegan los primeros de su era', () => {
    for (let i = 1; i < AS.HITOS.length; i++) { expect(AS.HITOS[i].pob).toBeGreaterThan(AS.HITOS[i - 1].pob); expect(AS.HITOS[i].era).toBeGreaterThanOrEqual(AS.HITOS[i - 1].era); }
    for (const t of ['aserradero', 'mina', 'forja', 'fabrica']) { const h = AS.HITOS[AS.HITO_DE['ed:' + t]]; expect(h, t).toBeTruthy(); expect(AS.HITOS.findIndex((x) => x.era === h.era)).toBe(AS.HITO_DE['ed:' + t]); }
    const s = AS.nuevo(); AS.alcanzarHitos(s, 100000, 1); expect(AS.HITOS[s.hitos!].era).toBe(2);
  });
  it('v0.99.380: llegan de pocos en pocos, y nunca antes que los edificios que piden', () => {
    for (const h of AS.HITOS) { expect(h.eds.length, h.nombre).toBeLessThanOrEqual(6); expect(h.eds.length, h.nombre).toBeGreaterThan(0); expect(h.nombre).not.toMatch(/^Hito/); }
    expect(new Set(AS.HITOS.map((h) => h.nombre)).size).toBe(AS.HITOS.length);
    const mal: string[] = [];
    for (const [id, k] of Object.entries(AS.HITO_DE)) for (const e of REQUISITO[id.slice(3) as 'casa']?.ed ?? []) if ((AS.HITO_DE['ed:' + e] ?? -1) > k) mal.push(`${id} (${k}) pide ${e} (${AS.HITO_DE['ed:' + e]})`);
    expect(mal).toEqual([]);
    expect(segundosHasta(AS.HITOS[AS.HITO_DE['ed:cuartel']].pob)).toBeLessThan(13 * 60); // antes de la primera horda (v0.99.494: en minutos, que es lo que importa)
  });
  it('v0.99.380: una partida con los hitos viejos conserva sus edificios y sus puntos', () => {
    const s = AS.nuevo(); delete s.vh; s.hitos = 3; s.pd = 7; s.ap.push('ed:plataforma_secuoya');
    expect(AS.alcanzarHitos(s, 26, 1)).toEqual([]); expect(s.pd).toBe(7);
    expect(s.ap).toContain('ed:plataforma_secuoya'); expect(s.ap).toContain('ed:cuartel');
    expect(AS.HITOS[s.hitos!].pob).toBeGreaterThan(26);
    expect(AS.alcanzarHitos(s, AS.HITOS[s.hitos!].pob, 1).length).toBe(1);
  });
  it('los hitos atrasados se pueden dar de uno en uno y al final están todos', () => {
    const s = AS.nuevo(); let n = 0; while (AS.alcanzarHitos(s, 200, 2, 1).length === 1) n++; const t = AS.nuevo(); expect(n).toBe(AS.alcanzarHitos(t, 200, 2).length); expect(s.pd).toBe(t.pd); expect([...s.ap].sort()).toEqual([...t.ap].sort());
  });
  it('una partida Tribal guardada antes de alargar el principio conserva todos sus edificios y no cobra puntos dos veces', () => {
    const V: [number, string][] = [[8, 'aserradero cantera'], [11, 'cuartel pesqueria'], [14, 'torre plaza'], [17, 'farola almacen'], [20, 'mercado almejero'], [24, 'criadero despensa trampa'], [28, 'establo corral foso'], [32, 'puesto ganaderia'], [36, 'oratorio herbolario campo_tiro'], [41, 'cementerio domador']];
    for (let k = 1; k <= V.length; k++) {
      const s = AS.nuevo(), pd = s.pd ?? 0; s.ap.push(...V.slice(0, k).flatMap((h) => h[1].split(' ')).map((t) => 'ed:' + t)); s.hitos = k; s.vh = 4; const tenia = [...s.ap];
      AS.alcanzarHitos(s, V[k - 1][0], 1); expect(s.pd, 'hito ' + k).toBe(pd); for (const x of tenia) expect(s.ap, x).toContain(x);
      AS.alcanzarHitos(s, 60, 1); expect((s.pd ?? 0) - pd).toBeLessThanOrEqual(14);
    }
  });
  it('la Tribal reparte 18 de sus 26 edificios (los otros 8 llegan en la del Hierro) y nada de lo suyo pide hierro ni cosas de después', () => {
    const LEJOS = ['aeropuerto', 'santuario_norte', 'pabellon_princesas', 'forja_ascenso'], T = Object.keys(DEF).filter((t) => (DEF[t as 'casa'].era ?? 1) === 1 && !LEJOS.includes(t));
    expect(T.length).toBe(26);
    for (const t of T) { expect(DEF[t as 'casa'].coste.hierro, t).toBeUndefined(); for (const r of REQUISITO[t as 'casa']?.ed ?? []) expect(T, `${t} pide ${r}`).toContain(r); }
    for (const [u, d] of Object.entries(DEFU)) if ((d.era ?? 1) === 1) expect(d.coste?.hierro, u).toBeUndefined();
    const s = AS.nuevo(); AS.alcanzarHitos(s, 1000, 1); const luego = T.filter((t) => !s.ap.includes('ed:' + t));
    expect(luego.sort()).toEqual(['almejero', 'campo_tiro', 'cementerio', 'domador', 'ganaderia', 'herbolario', 'oratorio', 'puesto']); // principio alargado (usuario, 23-12-2026)
    AS.alcanzarHitos(s, 1000, 2); for (const t of T) expect(s.ap, t).toContain('ed:' + t);
  });
  it('los edificios se pagan con fama de ciudad y las tropas con la de ejército', () => { expect(AS.NODO_S['ed:puerto'].pool).toBe('ciudad'); expect(AS.NODO_S['tr:arquero'].pool).toBe('ejercito'); expect(AS.NODO_S['tec:formacion'].pool).toBe('ejercito'); });
  it('al empezar se puede aprender algo ya (una pieza del Rey con los puntos iniciales)', () => { const s = AS.nuevo(), c = { era: 1 }; const n = AS.NODOS_S.find((x) => x.tipo !== 'ed' && AS.motivoNo(s, x.id, c) === null); expect(n).toBeTruthy(); expect(AS.aprender(s, n!.id, c)).toBe(true); });
  it('los edificios no aprendidos no se pueden construir', () => {
    const e = { edificios: [], rec: {}, poblacion: 0, saber: AS.nuevo() } as unknown as Economia;
    expect(motivoNoEdificio(e, 'aserradero')).toMatch(/habitantes \(te faltan \d+\)/);
    expect(motivoNoEdificio({ ...e, saber: undefined } as Economia, 'aserradero')).toBeNull();
    expect(DEF.casa).toBeTruthy();
  });
  it('las partidas viejas saben lo que ya tenían', () => {
    const s = AS.migrar(['ed:herreria', 'tr:arquero'], 2);
    expect(AS.sabido(s, 'ed:herreria')).toBe(true);
    for (const a of AS.antepasados('tr:arquero')) expect(AS.sabido(s, a)).toBe(true);
  });
  it('el Rey entrena su cuerpo en el árbol, de la Era Tribal a la Polar', () => {
    for (const st of AS.STATS_REY) { expect(AS.NODO_S[`rs:${st.id}:1`].era).toBe(1); expect(AS.NODO_S[`rs:${st.id}:${AS.NIV_STAT}`].era).toBe(AS.ERA_POLAR); }
    const s = AS.nuevo(); s.pd = 100; const c = { era: 5, polar: false };
    expect(AS.aprender(s, 'grp:rey:cuerpo', c) || AS.sabido(s, 'grp:rey:cuerpo')).toBe(true);
    expect(AS.aprender(s, 'rs:vida:1', c)).toBe(true); expect(AS.aprender(s, 'rs:vida:2', c)).toBe(true);
    expect(AS.bonoRey(s).vida).toBe(12);
    s.ap.push(...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((n) => `rs:vida:${n}`));
    expect(AS.motivoNo(s, 'rs:vida:16', c)).toMatch(/Era Polar/);
    expect(AS.motivoNo(s, 'rs:vida:16', { era: 5, polar: true })).toBeNull();
  });
  it('v0.99.413: las ramas no cuestan y los sectores se abren cuando sirven', () => {
    const s = AS.nuevo(), c = { era: 1 }; s.pd = 50;
    for (const n of AS.NODOS_S) if (n.tipo === 'grupo') expect(n.coste, n.id).toBe(0);
    expect(AS.motivoNo(s, 'tr:lancero', c)).toMatch(/14 habitantes/); expect(AS.sabido(s, 'sec:ejercito')).toBe(false); expect(AS.sabido(s, 'sec:rey')).toBe(true);
    AS.alcanzarHitos(s, 14, 1); expect(AS.motivoNo(s, 'tr:lancero', c)).toBeNull(); expect(AS.aprender(s, 'tr:lancero', c)).toBe(true);
    expect(AS.motivoNo(s, 'tec:doma', c)).toMatch(/36 habitantes/); expect(AS.sabido(s, 'sec:mar')).toBe(false);
    for (const k of Object.values(AS.LLAVE_SECTOR)) expect(AS.HITO_DE[k!], k).toBeGreaterThanOrEqual(0);
  });
  it('todas las eras tienen bastante que aprender (sin contar piezas sueltas del Rey)', () => {
    for (let e = 1; e <= 6; e++) expect(AS.NODOS_S.filter((n) => n.era === e && n.tipo !== 'pieza').length, `era ${e}`).toBeGreaterThanOrEqual(30);
  });
  it('los decimales van con coma', () => {
    for (const n of AS.NODOS_S) expect(n.desc ?? '', n.id).not.toMatch(/\d\.\d/);
  });
  it('el próximo hito no anuncia un edificio que el tutorial ya ha abierto', () => {
    const s = AS.nuevo(); AS.alcanzarHitos(s, 9, 1); expect(AS.siguienteHito(s)!.eds).toContain('ed:cuartel');
    s.ap.push('ed:cuartel'); expect(AS.siguienteHito(s)!.eds).toContain('ed:almacen');
    AS.alcanzarHitos(s, 14, 1); expect(AS.siguienteHito(s)!.eds).toContain('ed:almacen'); // el hito se sigue cobrando igual
  });
  it('lo que baja no lleva un «+» delante', () => {
    expect(AS.NODO_S['rs:defensa:2'].desc).toBe('Recibe menos daño (1,2 % menos de daño con este nivel; 2,4 % menos de daño en total).');
    expect(AS.NODO_S['rs:ataque:1'].desc).toContain('(+0,5 de daño con este nivel');
  });
  it('H004: un hito con todo ya construido regala materiales; con algo nuevo, no', () => {
    const h = SAB.HITOS[0], t = h.eds.map((id) => SAB.NODO_S[id].ref!); const r = SAB.regaloHito(h, new Set(t))!; expect(r.madera).toBeGreaterThan(30); expect(r.piedra).toBeGreaterThan(10); expect(SAB.regaloHito(h, new Set())).toBeNull();
    const m = SAB.HITOS.at(-1)!; expect(SAB.regaloHito(m, new Set(m.eds.map((id) => SAB.NODO_S[id].ref!)))!.madera).toBeLessThanOrEqual(400);
  });
});
describe('v0.99.496 (H014): la pantalla de la era dice qué llega', () => {
  it('con poca gente dice lo primero y con cuántos vecinos; con mucha, lo que llega ya y lo siguiente', () => {
    const s = AS.nuevo(); const h2 = AS.HITOS.filter((h) => h.era === 2); AS.alcanzarHitos(s, 9999, 1);
    const poca = AS.textoEra(s, h2[0].pob - 1, 2, 3); expect(poca).toContain('Lo primero: '); expect(poca).toContain(`con ${h2[0].pob} vecinos`); expect(poca).toContain('Mejoran 3 clases');
    const mucha = AS.textoEra(s, h2[0].pob, 2); expect(mucha).toMatch(/^Ahora llegan: /); expect(mucha).toContain('Lo siguiente: '); expect(mucha).not.toContain('Mejora'); expect(AS.textoEra(s, 1e6, 2)).not.toContain('Lo siguiente');
  });
});
describe('los primeros hitos llegan también por tiempo (v0.99.501)', () => {
  it('con 20 vecinos el mercado se abre en el minuto 31; con muy poca gente, no; y sin tiempo, como siempre', () => {
    const h = AS.HITOS.findIndex((x) => x.eds.includes('ed:mercado')), con = (pob: number, min: number) => { const s = AS.nuevo(); AS.alcanzarHitos(s, pob, 1, Infinity, min); return s.ap.includes('ed:mercado'); };
    expect(AS.HITOS[h].pob).toBe(25); expect(con(20, 30)).toBe(false); expect(con(20, 31)).toBe(true); expect(con(12, 60)).toBe(false); expect(con(24, 0)).toBe(false); expect(con(25, 0)).toBe(true);
    const l = AS.HITOS.filter((x) => x.min).map((x) => x.min!); expect(l).toEqual([...l].sort((a, b) => a - b)); expect(l.length).toBe(5);
  });
  it('H102: a una partida de antes le llegan los edificios que se añadieron a sus hitos ya hechos, sin cobrar puntos otra vez', () => {
    const vieja = AS.nuevo(); AS.alcanzarHitos(vieja, 200, 3); const nuevos = ['ed:hospital_militar', 'ed:puesto_socorro', 'ed:crematorio'];
    for (const id of nuevos) expect(vieja.ap).toContain(id);
    const s = JSON.parse(JSON.stringify({ ...vieja, ap: vieja.ap.filter((id) => !nuevos.includes(id)) })) as typeof vieja, { pd, hitos } = s;
    expect(AS.alcanzarHitos(s, 200, 3)).toEqual([]); for (const id of nuevos) expect(s.ap).toContain(id); expect([s.pd, s.hitos]).toEqual([pd, hitos]);
  });
  it('H102: vale para cualquier edificio de cualquier hito, y no adelanta los que faltan', () => {
    for (let k = 1; k <= AS.HITOS.length; k++) { const s = { ...AS.nuevo(), hitos: k }; AS.repasarHitos(s); for (let i = 0; i < AS.HITOS.length; i++) for (const id of AS.HITOS[i].eds) if (i < k) expect(s.ap).toContain(id); else if (id === AS.HITOS[i].eds[0] && i > k + 20) expect(s.ap.includes(id), id).toBe(false); }
  });
});
