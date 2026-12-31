import { describe, it, expect, vi, afterEach } from 'vitest';
import * as M from '../mundo/mundo';
import { T } from '../mundo/mundo';
import * as C from './combate';
import * as Z from './bestiasZona';
import * as B from './bestias';
import * as E from './economia';

const llano = () => true;
const env = (extra: Partial<C.Entorno> = {}): C.Entorno => ({
  rey: { x: 5000, y: 5000 }, ciudad: null, torres: [], cuartel: null, transitable: llano, ahora: 0, ...extra,
});
const poner = (c: C.Combate, tipo: C.TipoU, bando: C.Bando, x: number, y: number, extra: Partial<C.Unidad> = {}) => {
  const u: C.Unidad = { id: c.sigId++, tipo, bando, x, y, vida: C.DEFU[tipo].vida * (extra.mult ?? 1), cd: 0, flip: false, paso: 0, golpe: 0, ...extra };
  c.unidades.push(u);
  return u;
};
const correr = (c: C.Combate, e: C.Entorno, seg: number) => {
  const s: C.Suceso[] = [];
  for (let t = 0; t < seg; t += 0.1) s.push(...C.actualizarCombate(c, e, 0.1));
  return s;
};
const economia = (edificios: E.TipoEd[] = []) => {
  const eco = E.nuevaEconomia();
  for (const t of edificios) eco.edificios.push({ id: eco.sigId++, tipo: t, x: 0, y: 0, nivel: 1, obra: 0, obraTotal: 1, factor: 1 });
  return eco;
};
afterEach(() => vi.restoreAllMocks());

import { ESPECIES_ZONA } from './bestiasZona';
const ZONA: string[] = ESPECIES_ZONA;
describe('nidos', () => {
  it('cada especie anida en su bioma y hay nidos de todas en el mundo', () => {
    const transitable = (x: number, y: number) => M.VELOCIDAD[M.tipoEn(x, y)] > 0;
    const [ix, iy] = M.inicio(), R = 2600;
    // v0.99.412: el clima ya no se repite: las especies de calor anidan más al sur
    const nidos = [...B.nidosEn(ix - R, iy - R, ix + R, iy + R, M.tipoEn, transitable), ...B.nidosEn(6892, 12500, 9492, 15100, M.tipoEn, transitable)];
    for (const n of nidos) expect(B.DEFE[n.especie].terreno).toContain(M.tipoEn(Math.floor(n.x), Math.floor(n.y)));
    const por = new Map<string, number>();
    for (const n of nidos) por.set(n.especie, (por.get(n.especie) ?? 0) + 1);
    // todas las especies tienen nidos en el mundo; las comunes muchísimos y los dragones y míticos pocos
    for (const e of B.ESPECIES) if (e !== 'llama_llamas' && !ZONA.includes(e)) expect(por.get(e) ?? 0, e).toBeGreaterThanOrEqual(1);
    expect(por.get('llama_llamas') ?? 0).toBe(0); // v0.99.44: solo en las Tierras Reinadas
    for (const e of B.ESPECIES_BASE) expect(por.get(e) ?? 0, e).toBeGreaterThan(30);
    expect(por.get('estegosaurio')).toBeGreaterThan(por.get('dragon_fuego') ?? 0);
  }, 600000);
  it('v0.99.64: la Llama de llamas ya NO anida (solo sale en su claro de las Tierras Reinadas)', () => {
    const transitable = (x: number, y: number) => M.VELOCIDAD[M.tipoEn(x, y)] > 0;
    const x0 = M.ANCHO_VIEJO + 200, y0 = M.ALTO / 2 - 2500;
    const nidos = B.nidosEn(x0, y0, x0 + 5000, y0 + 5000, M.tipoEn, transitable);
    const llamas = nidos.filter((n) => n.especie === 'llama_llamas');
    expect(nidos.length).toBeGreaterThan(0);
    expect(llamas.length).toBe(0);
  }, 600000);
  it('la especie según el terreno', () => {
    // con un 0 se elige la primera de la lista: siempre la común del bioma
    expect(B.especieDe(T.PRADERA, 0)).toBe('raptor');
    expect(B.especieDe(T.DESIERTO, 0)).toBe('basilisco');
    expect(B.especieDe(T.SELVA, 0)).toBe('iguana');
    expect(B.especieDe(T.SABANA, 0)).toBe('triceratops');
    expect(B.especieDe(T.MONTANA, 0)).toBe('pterodactilo');
    expect(B.especieDe(T.ARRECIFE, 0)).toBeNull();
    // y varias especies por bioma según el azar
    const pradera = new Set([0, 0.5, 0.72, 0.9, 0.999].map((r) => B.especieDe(T.PRADERA, r)));
    expect(pradera.size).toBeGreaterThanOrEqual(2);
    // los terrenos con solo bestias raras tienen pocos nidos
    expect(B.pesoTerreno(T.PRADERA)).toBeGreaterThan(B.pesoTerreno(T.ARENA));
  });
});

describe('bestias salvajes', () => {
  it('no mueren: quedan agotadas y no se las sigue atacando', () => {
    const c = C.nuevoCombate();
    for (let i = 0; i < 6; i++) poner(c, 'lancero', 'rey', 5000 + i * 0.4, 5001);
    const b = poner(c, 'triceratops', 'salvaje', 5001, 5000, { rareza: 0, mult: 1 });
    const s = correr(c, env(), 40);
    expect(c.unidades).toContain(b);
    expect(s.some((x) => x.tipo === 'agotada')).toBe(true);
    expect(b.vida).toBeGreaterThan(0);
  });
  it('se recuperan si nadie las captura', () => {
    const c = C.nuevoCombate();
    const b = poner(c, 'raptor', 'salvaje', 100, 100, { agotada: 1, vida: 7.5 });
    correr(c, env({ rey: { x: 0, y: 0 } }), 2);
    expect(b.agotada).toBe(0);
    expect(b.vida).toBeGreaterThan(14);
  });
  it('las salvajes y los saurios se ignoran', () => {
    const c = C.nuevoCombate();
    const b = poner(c, 'iguana', 'salvaje', 100, 100);
    const s = poner(c, 'saqueador', 'horda', 100.8, 100);
    correr(c, env({ rey: { x: 0, y: 0 } }), 5);
    expect(b.vida).toBe(C.DEFU.iguana.vida);
    expect(s.vida).toBe(C.DEFU.saqueador.vida);
  });
  it('capturar con el Rey (si sale bien) da la bestia', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    const c = C.nuevoCombate();
    const rey = { x: 100, y: 100 };
    poner(c, 'basilisco', 'salvaje', 101, 100, { agotada: 10, nido: 'n1,1', rareza: 1, mult: 1.3 });
    expect(C.empezarCaptura(c, rey)).toBeTruthy();
    const s = correr(c, env({ rey }), C.CAPTURA_S + 0.3);
    const cap = s.find((x) => x.tipo === 'captura');
    expect(cap?.especie).toBe('basilisco');
    expect(cap?.rareza).toBe(1);
    expect(c.unidades).toHaveLength(0);
    expect(c.arrasados['n1,1']).toBeGreaterThan(0);
  });
  it('el miasma quita vida pero no frena la captura', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const c = C.nuevoCombate(), rey = { x: 100, y: 100 };
    poner(c, 'basilisco', 'salvaje', 101, 100, { agotada: 10, nido: 'n1,1' });
    C.empezarCaptura(c, rey); const vida = c.rey.vida;
    const s = correr(c, env({ rey, miasma: 6 }), C.CAPTURA_S + 0.3);
    expect(s.some((x) => x.tipo === 'captura')).toBe(true);
    expect(c.rey.vida).toBeLessThan(vida);
  });
  it('los avisos hablan de ella o de él', () => {
    expect((['llama_llamas', 'hidra', 'iguana', 'quimera'] as C.TipoU[]).filter((t) => C.DEFU[t]).every(C.esHembra)).toBe(true);
    expect((['raptor', 'fenix', 'triceratops'] as C.TipoU[]).some(C.esHembra)).toBe(false);
  });
  it('la captura se interrumpe si el Rey se aleja', () => {
    const c = C.nuevoCombate();
    const rey = { x: 100, y: 100 };
    poner(c, 'raptor', 'salvaje', 101, 100, { agotada: 10 });
    C.empezarCaptura(c, rey);
    rey.x = 90;
    const s = correr(c, env({ rey }), 1);
    expect(c.captura).toBeNull();
    expect(s.some((x) => x.tipo === 'captura')).toBe(false);
  });
  it('coger huevos: el guardián lo impide hasta que está agotado', () => {
    const c = C.nuevoCombate();
    const n: B.Nido = { clave: 'n2,2', x: 100.5, y: 100.5, especie: 'raptor', nivel: 2 };
    const g = poner(c, 'raptor', 'salvaje', 102, 100, { nido: n.clave });
    expect(C.cogerHuevo(c, n, { x: 100, y: 101 }, 0)).toMatch(/guarda/);
    g.agotada = 5;
    expect(C.cogerHuevo(c, n, { x: 100, y: 101 }, 0)).toBeNull();
    expect(C.cogerHuevo(c, n, { x: 100, y: 101 }, 0)).toBeNull();
    expect(C.cogerHuevo(c, n, { x: 100, y: 101 }, 0)).toMatch(/no tiene huevos/);
    expect(C.huevosEn(c, n, B.REPONER_HUEVO + 1)).toBe(2);
  });
  it('los triceratops de carga traen más botín', () => {
    const c = C.nuevoCombate();
    const k = C.campamentosEn(0, 0, 1500, 1500, llano)[0];
    const e = env({ rey: { x: k.x, y: k.y + 6 } });
    C.actualizarCombate(c, e, 0.01);
    for (let i = 0; i < 2; i++) C.alistarBestia(c, { id: 50 + i, especie: 'triceratops', rareza: 0 }, k.x + i, k.y + 7);
    for (const u of c.unidades) if (u.campamento) u.vida = 0;
    const s = C.actualizarCombate(c, e, 0.01).find((x) => x.tipo === 'botin')!;
    const nivel = k.nivel;
    expect(s.botin!.oro).toBe(Math.round(C.BOTIN[nivel - 1].oro! * 1.6));
  });
  it('una bestia domada que muere avisa para quitarla del establo', () => {
    const c = C.nuevoCombate();
    const u = C.alistarBestia(c, { id: 7, especie: 'iguana', rareza: 6 }, 100, 100);
    expect(u.vida).toBeCloseTo(C.DEFU.iguana.vida * 1.7);
    u.vida = 0;
    const s = C.actualizarCombate(c, env({ rey: { x: 100, y: 101 } }), 0.01);
    expect(s.find((x) => x.tipo === 'bestia-muere')?.bestia).toBe(7);
  });
});

describe('establo, incubadora y crías', () => {
  it('incubar necesita incubadora y deja una cría que crece', () => {
    const est = B.nuevoEstablo();
    est.huevos.push('triceratops');
    expect(B.incubar(est, economia(), 'triceratops')).toMatch(/llena/);
    const eco = economia(['incubadora']);
    expect(B.incubar(est, eco, 'triceratops')).toBeNull();
    const av: B.AvisoEstablo[] = [];
    for (let t = 0; t < B.INCUBAR + 1; t++) av.push(...B.simularEstablo(est, eco, 1));
    expect(av.some((a) => a.tipo === 'eclosion')).toBe(true);
    expect(est.lista[0].crece).toBeGreaterThan(0);
    for (let t = 0; t < B.CRECER + 1; t++) av.push(...B.simularEstablo(est, eco, 1));
    expect(est.lista[0].crece).toBe(0);
    expect(av.some((a) => a.tipo === 'adulta')).toBe(true);
  });
  it('sin sitio en el criadero no se puede incubar', () => {
    const est = B.nuevoEstablo();
    B.nuevaBestia(est, 'raptor', 0); B.nuevaBestia(est, 'raptor', 0);
    est.huevos.push('raptor');
    expect(B.incubar(est, economia(['incubadora']), 'raptor')).toMatch(/sitio/);
    expect(B.incubar(est, economia(['incubadora', 'criadero']), 'raptor')).toBeNull();
  });
  it('una pareja en el criadero pone huevos', () => {
    const est = B.nuevoEstablo(), eco = economia(['criadero']);
    B.nuevaBestia(est, 'iguana', 0); B.nuevaBestia(est, 'iguana', 1);
    let av: B.AvisoEstablo[] = [];
    for (let t = 0; t < B.CRIAR + 1; t++) av = av.concat(B.simularEstablo(est, eco, 1));
    expect(est.huevos).toEqual(['iguana']);
    expect(av.some((a) => a.tipo === 'huevo')).toBe(true);
  });
  it('v0.99.509: diez rarezas, cada una más fuerte y mucho menos frecuente que la anterior', () => {
    for (const l of [B.RAREZAS, B.MULT_RAREZA, B.COLOR_RAREZA]) expect(new Set(l as unknown[]).size).toBe(10);
    for (let i = 1; i < 10; i++) expect(B.MULT_RAREZA[i]).toBeGreaterThan(B.MULT_RAREZA[i - 1]); for (let i = 1; i < 9; i++) expect(B.PROB_RAREZA[i]).toBeLessThan(B.PROB_RAREZA[i - 1] / 2);
    const N = 100000, n = Array(10).fill(0); for (let i = 0; i < N; i++) n[B.rarezaSalvaje((i + 0.5) / N)]++;
    expect(n[0] / N).toBeCloseTo(0.689, 2); expect(n.slice(B.LEGENDARIA).reduce((a, b) => a + b, 0) / N).toBeLessThan(0.0025); // 1 de cada 480; antes, 1 de cada 25
    expect([0, 1, 2].map(B.rarezaVieja).map((r) => B.MULT_RAREZA[r])).toEqual([1, 1.3, 1.7]); expect(B.rarezaBuena(99)).toBe(9); expect(B.rarezaBuena(undefined)).toBe(0);
  });
  it('v0.99.509: una partida vieja pasa a diez rarezas una sola vez; una nueva no se toca', () => {
    const l = [{ rareza: 0 }, { rareza: 1 }, { rareza: 2 }], u: { rareza?: number }[] = [{ rareza: 2 }, {}]; B.pasarADiez({}, l, u); expect(l.map((b) => b.rareza)).toEqual([0, 3, 6]); expect(u).toEqual([{ rareza: 6 }, {}]);
    B.pasarADiez({ diez: 1 }, l, u); expect(l.map((b) => b.rareza)).toEqual([0, 3, 6]); expect(B.nuevoEstablo().diez).toBe(1);
  });
  it('mejor incubadora, más rarezas', () => {
    for (let i = 1; i < 10; i++) expect(B.probRareza(3)[i]).toBeGreaterThan(B.probRareza(1)[i]);
    for (const n of [0, 1, 3, 9]) { const p = B.probRareza(n); expect(p).toHaveLength(10); expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 6); expect(Math.min(...p)).toBeGreaterThan(0); }
    expect(B.tirarRareza(1, 0)).toBe(9);
    expect(B.tirarRareza(1, 0.99)).toBe(0);
  });
  it('la montura da velocidad, vida y ataque (más si es rara)', () => {
    const est = B.nuevoEstablo();
    const t = B.nuevaBestia(est, 'triceratops', 0);
    expect(B.extrasRey(est).vida).toBe(0);
    est.montura = t.id;
    const comun = B.extrasRey(est);
    expect(comun.vida).toBeGreaterThan(30);
    t.rareza = 2;
    expect(B.extrasRey(est).vida).toBeGreaterThan(comun.vida);
    t.crece = 10;
    expect(B.montura(est)).toBeNull();
  });
  it('las bestias comen', () => {
    const eco = economia();
    const ciudad: E.Ciudad = { nombre: 'x', x: 0, y: 0, radio: 14, nivel: 1 };
    const antes = E.tasas(eco, ciudad).comida;
    eco.fieras = 5;
    expect(E.tasas(eco, ciudad).comida).toBeCloseTo(antes - 5 * B.COMEN);
  });
});

describe('bestias nuevas (v1.1)', () => {
  it('todas las especies tienen ficha de combate, montura, voz y familia', () => {
    expect(B.ESPECIES.length).toBe(22 + 36); // v0.99.297: + 20 aves de los pilares + 16 dragones de la grieta
    for (const e of B.ESPECIES) {
      const d = B.DEFE[e], u = C.DEFU[e];
      expect(u, e).toBeTruthy();
      expect(d.voz, e).toBeTruthy();
      expect(d.terreno.length, e).toBeGreaterThan(0);
      expect(d.montura.vel, e).toBeGreaterThan(0.9);
      expect(['lagarto', 'dinosaurio', 'dragon', 'mitico']).toContain(d.familia);
      expect(C.esBestia(e as C.TipoU)).toBe(true);
    }
  });
  it('las cuatro familias están representadas y los dragones vuelan o escupen a distancia', () => {
    for (const f of ['lagarto', 'dinosaurio', 'dragon', 'mitico']) expect(B.ESPECIES.filter((e) => B.DEFE[e].familia === f).length).toBeGreaterThanOrEqual(2);
    for (const e of ['dragon_fuego', 'dragon_hielo', 'dragon_marino', 'dragon_tormenta'] as const) expect(C.DEFU[e].distancia).toBe(true);
    expect(B.DEFE.dragon_fuego.montura.vuela).toBe(true);
  });
  it('los dragones y míticos son más difíciles de capturar y de encontrar que los comunes', () => {
    for (const e of ['dragon_fuego', 'dragon_hielo', 'fenix', 'hidra', 'quimera'] as const) expect(B.DEFE[e].captura).toBeLessThan(B.DEFE.raptor.captura);
    for (const e of ['dragon_fuego', 'dragon_tormenta'] as const) expect(B.DEFE[e].guardianes).toBe(1);
  });
  it('un nido de dragón tiene un único guardián aunque el nido sea de nivel alto', () => {
    const c = C.nuevoCombate();
    const nido = B.nidosEn(0, 0, 5000, 5000, () => T.VOLCAN, () => true)[0];
    expect(nido).toBeTruthy();
    C.actualizarCombate(c, env({ rey: { x: nido.x, y: nido.y + 8 }, tipoEn: () => T.VOLCAN }), 0.01);
    expect(c.unidades.filter((u) => u.nido === nido.clave).length).toBeLessThanOrEqual(1);
  });
});

describe('zonas de aparición (bestias errantes sin nido)', () => {
  it('hay zonas por todo el mapa, fijas y con especie posible', () => {
    const a = B.zonasEn(7000, 9000, 8200, 10200, M.tipoEn, llano), b = B.zonasEn(7000, 9000, 8200, 10200, M.tipoEn, llano);
    expect(a.length).toBeGreaterThan(10);
    expect(a).toEqual(b);
    for (const z of a) expect(B.especieDe(z.tipo, 0.5)).toBeTruthy();
  });
  it('las zonas hacen aparecer bestias sueltas al azar, sin nido, y con el tiempo salen más', () => {
    const c = C.nuevoCombate();
    const rey = { x: 7700, y: 9400 };
    const e = (ahora: number) => ({ rey, ciudad: null, torres: [], cuartel: null, transitable: llano, ahora, tipoEn: () => T.PRADERA }) as C.Entorno;
    C.actualizarCombate(c, e(1000), 0.01);
    const primeras = c.unidades.filter((u) => u.zona);
    expect(primeras.length).toBeGreaterThan(0);
    for (const u of primeras) { expect(u.nido).toBeUndefined(); expect(u.bando).toBe('salvaje'); }
    C.actualizarCombate(c, e(1000 + 200_000), 0.01);
    expect(c.unidades.filter((u) => u.zona).length).toBeGreaterThan(primeras.length);
    const maxPorZona = new Map<string, number>();
    for (const u of c.unidades) if (u.zona) maxPorZona.set(u.zona, (maxPorZona.get(u.zona) ?? 0) + 1);
    for (const n of maxPorZona.values()) expect(n).toBeLessThanOrEqual(3);
  });
});

describe('v0.99.297: bestias de zona (aves de los pilares y dragones de la grieta)', () => {
  const transitable = (x: number, y: number) => M.VELOCIDAD[M.tipoEn(x, y)] > 0;
  it('hay 20 aves exclusivas de los pilares y 16 dragones nuevos', () => {
    expect(Z.AVES_PILARES.length).toBe(20); expect(Z.DRAGONES_GRIETA.length).toBe(16);
    for (const id of Z.AVES_PILARES) expect(B.DEFE[id as B.Especie].terreno, id).toEqual([M.T.PILAR]); // solo anidan en pilares
    for (const e of B.ESPECIES) if (!Z.AVES_PILARES.includes(e)) expect(B.DEFE[e].terreno, e).not.toContain(M.T.PILAR);
  });
  it('hay aves gigantes y legendarias que se montan y vuelan; las pequeñas no se montan', () => {
    for (const id of ['roc_pilar', 'aguila_gigante', 'condor_titan', 'albatros_colosal', 'ave_trueno'] as const) { expect(B.DEFE[id].montura.vuela, id).toBe(true); expect(B.DEFE[id].noMontable, id).toBeFalsy(); expect(C.DEFU[id].vida).toBeGreaterThan(800); }
    for (const id of ['gorrion_roca', 'colibri_bruma', 'frailecillo_pilar'] as const) expect(B.DEFE[id].noMontable, id).toBe(true);
  });
  it('los dragones de la grieta tienen formas y tamaños distintos y nidos en la grieta', () => {
    const f = Z.FICHAS_DRAGONES; expect(new Set(f.map((d) => d.f)).size).toBeGreaterThanOrEqual(3); expect(Math.max(...f.map((d) => d.vida)) / Math.min(...f.map((d) => d.vida))).toBeGreaterThan(30);
    const g = M.centrosGrietas()[0], nidos = B.nidosEn(g.x - 300, g.y - 300, g.x + 300, g.y + 300, M.tipoEn, transitable);
    expect(nidos.length).toBeGreaterThan(0);
    expect(nidos.filter((n) => Z.DRAGONES_GRIETA.includes(n.especie)).length).toBeGreaterThan(0);
  }, 600000);
  it('cada pilar alto tiene un nido de aves arriba', () => {
    let hallados = 0;
    for (let y = 3000; y < 30000 && hallados < 3; y += 400) for (let x = M.X_MIN + 2000; x < -1300 && hallados < 3; x += 400) {
      const l = B.nidosEn(x, y, x + 400, y + 400, M.tipoEn, transitable).filter((n) => n.clave.startsWith('p'));
      for (const n of l) { hallados++; expect(Z.AVES_PILARES).toContain(n.especie); expect(M.tipoEn(Math.floor(n.x), Math.floor(n.y))).toBe(M.T.PILAR); }
    }
    expect(hallados).toBeGreaterThan(0);
  }, 600000);
});
describe('lista de especies por terreno', () => {
  it('recordarla no cambia nada: sale lo mismo que mirando todas las fichas', () => {
    for (let t = 0; t < 90; t++) { const l = B.ESPECIES.filter((e) => !B.DEFE[e].sinNido && B.DEFE[e].terreno.includes(t)); expect(B.especiesDe(t)).toEqual(l); expect(B.pesoTerreno(t)).toBe(l.reduce((a, e) => a + B.DEFE[e].peso, 0)); expect(B.especiesDe(t)).toEqual(l); }
  });
  it('H023: la Llama se consigue en 2 o 3 intentos, y cada fallo ayuda', () => {
    let fallar = 1, media = 0; for (let n = 0; n < 10; n++) { const p = B.probCaptura('llama_llamas', 6, 0, n); media += fallar; fallar *= 1 - p; if (n === 0) expect(p).toBeLessThan(0.4); }
    expect(media).toBeGreaterThan(1.9); expect(media).toBeLessThan(2.6); expect(B.probCaptura('llama_llamas', 6, 0, 9)).toBe(0.97);
  });
});
describe('v0.99.501 (H077): el huevo con el criadero lleno', () => {
  it('sin plaza, E coge el huevo; con plaza, captura; sin huevo, intenta capturar y dice por qué no', () => {
    expect(B.queHaceE(true, false, true)).toBe('huevo'); expect(B.queHaceE(true, true, true)).toBe('capturar'); expect(B.queHaceE(true, false, false)).toBe('capturar'); expect(B.queHaceE(false, false, true)).toBe('huevo'); expect(B.queHaceE(false, false, false)).toBe('nada');
    expect(B.rotuloAgotada(true, true)).toBe('E: capturar'); expect(B.rotuloAgotada(false, true)).toBe('Criadero lleno'); expect(B.rotuloAgotada(true, false, false)).toBe('Falta la Máscara'); expect(B.rotuloAgotada(true, false)).toBe('Aún no se puede domar');
  });
});
describe('v0.99.525: la bestia agotada lejos del Rey', () => {
  it('H122: con el Rey al lado también la rematan, si él aún no puede domarla', () => {
    const c = C.nuevoCombate(); poner(c, 'lancero', 'rey', 101, 100); const b = poner(c, 'raptor', 'salvaje', 100, 100, { agotada: 1, vida: 7.5 });
    correr(c, env({ rey: { x: 104, y: 100 }, noDomable: () => 'Te falta el criadero.' }), 1.2); expect(c.unidades.includes(b)).toBe(false);
  });
  it('la remata la tropa que tiene al lado; con el Rey cerca, se recupera', () => {
    for (const lejos of [true, false]) {
      const c = C.nuevoCombate(); poner(c, 'lancero', 'rey', 101, 100); const b = poner(c, 'raptor', 'salvaje', 100, 100, { agotada: 1, vida: 7.5 });
      correr(c, env({ rey: lejos ? { x: 0, y: 0 } : { x: 104, y: 100 } }), 1.2); expect(c.unidades.includes(b)).toBe(!lejos);
    }
  });
});
