// v0.99.281: EL ÁRBOL DEL SABER. Un único árbol para aprenderlo todo, como el tablero del destino de Albion:
// parte del centro (la Corona) y salen nueve sectores en todas direcciones. Cada cosa del juego es un punto del árbol:
// casi todos los edificios, cada arma y armadura del Rey, cada tropa, el arsenal del ejército, las tecnologías,
// las habilidades del Rey y los nodos de los grandes árboles. Más de 2.000 puntos.
// Se aprende con FAMA, que se gana HACIENDO cosas de ese sector (como en Albion): construir da fama de ciudad, pelear con
// espadas da fama de espadas, entrenar tropas da fama de ejército, navegar da fama de mar... Aprender un punto gasta la
// fama de su rama. Las ramas de un arma o armadura concreta solo crecen usándola; para abrir una nueva sirve la fama de combate.
// Al empezar solo se sabe: el castillo, la casa, el campo y las armas básicas.
import { DEF, ORDEN_ED, REQUISITO, type TipoEd, type Saber, type Coste } from './economia';
import { APARTADOS } from './menuConstruir';
import { DEFU, ENTRENABLES, type TipoU } from './combate';
import { EQUIPO } from './heroes';
import { ARMAS, ARMADURAS, ORDEN_ARMAS, ORDEN_ARMADURAS } from './arsenal';
import { TEC, RAMAS, ORDEN_TEC } from './tecnologia';
import { HAB, ORDEN_HAB, RAMAS_HAB } from './habilidades';
import { NODOS as NODOS_ARB, previo as previoArb, ARBOLES } from './arboles';
import type { IdSaber } from './islas';
import type { IdMat } from './confin';

export type IdSector = 'ciudad' | 'oficios' | 'saber' | 'ejercito' | 'bestias' | 'mar' | 'armas' | 'armaduras' | 'rey';
export const SECTORES: { id: IdSector; nombre: string; color: string; fama: string; pista: string }[] = [
  { id: 'ciudad', nombre: 'Ciudad', color: '#e2a04f', fama: 'ciudad', pista: 'Gobierno, ocio, fe, servicios y defensas. Fama: construir y que crezca tu pueblo.' },
  { id: 'oficios', nombre: 'Oficios', color: '#c8b04a', fama: 'ciudad', pista: 'Comida, madera, minas, talleres, comercio y transporte. Fama: construir y que crezca tu pueblo.' },
  { id: 'saber', nombre: 'Saber', color: '#7fb0e8', fama: 'saber', pista: 'Bibliotecas y tecnologías. Los edificios se pagan con fama de ciudad; las tecnologías, con fama de saber (una parte de toda la fama que ganas, y más con bibliotecas y sabios).' },
  { id: 'ejercito', nombre: 'Ejército', color: '#d85a4a', fama: 'ejercito', pista: 'Cuarteles, cada tropa y el arsenal del ejército. Fama: entrenar tropas y que tu ejército venza.' },
  { id: 'bestias', nombre: 'Bestias', color: '#6ac07a', fama: 'bestias', pista: 'Criar, domar y montar. Los edificios se pagan con fama de ciudad; el saber de las bestias, con fama de bestias (cazar, domar y cabalgar).' },
  { id: 'mar', nombre: 'Mar', color: '#4a9ad8', fama: 'mar', pista: 'Puertos, barcos y el Poniente. Los puertos se pagan con fama de ciudad y las tropas de mar con la de ejército; las mejoras del mar, con fama de mar (navegar).' },
  { id: 'armas', nombre: 'Armas del Rey', color: '#e8e0d0', fama: 'combate', pista: 'Cada arma del Rey. Abrir un tipo de arma: fama de combate. Sus piezas: fama de ese tipo, que se gana golpeando con él.' },
  { id: 'armaduras', nombre: 'Armaduras', color: '#a8a8b8', fama: 'combate', pista: 'Cada armadura del Rey. Abrir un tipo: fama de combate. Sus piezas: fama de ese tipo, que se gana recibiendo golpes con ella puesta.' },
  { id: 'rey', nombre: 'Rey', color: '#c070ff', fama: 'rey', pista: 'Habilidades, amuletos y el árbol del Rey. Fama: lo que gana tu Rey (experiencia y caminar).' },
];
export const SECTOR: Record<IdSector, (typeof SECTORES)[number]> = Object.fromEntries(SECTORES.map((s) => [s.id, s])) as never;

export type TipoNodo = 'raiz' | 'sector' | 'grupo' | 'ed' | 'pieza' | 'tropa' | 'ax' | 'tec' | 'hab' | 'arb';
export interface NodoS {
  id: string; nombre: string; tipo: TipoNodo; sector: IdSector | null; padre: string | null;
  /** otros puntos que hay que saber antes (además del padre) */ req: string[];
  /** rama de fama con la que se paga */ pool: string; coste: number; prof: number; era: number;
  /** lo que se desbloquea (tipo de edificio, id de pieza, tropa, tecnología...) */ ref: string;
  recursos?: Coste; saberes?: Partial<Record<IdSaber, number>>; mat?: Partial<Record<IdMat, number>>; desc: string;
}

/** Lo que se sabe desde el principio (además de sus antepasados). */
export const INICIALES = ['ed:casa', 'ed:granja', 'pz:espada_hierro', 'pz:cota', 'pz:ra_espada_bronce', 'pz:ra_lanza_bronce', 'pz:ra_arco_bronce', 'pz:ra_hacha_bronce', 'pz:ra_gambeson_bronce'];
const INI = new Set(INICIALES);

/** Fama que cuesta un punto: crece con lo lejos que está del centro de su sector y con la era. */
export const costeDe = (prof: number, era: number, grupo = false) => Math.round(20 * Math.pow(1 + prof * 0.9, 1.5) * (1 + 0.6 * (Math.max(1, era) - 1)) * (grupo ? 0.6 : 1));

/** Familias de armas del Rey (por el nombre del tipo). */
const FAMILIAS: [string, string, RegExp][] = [
  ['dagas', 'Dagas y cuchillas', /daga|cuchill|puñal|punal|estilete|garra/],
  ['espadas', 'Espadas y sables', /espada|sable|florete|ropera|mandoble|katana|alfanje|cimitarra|hoja|estoque|gladio|filo/],
  ['hachas', 'Hachas', /hacha|segur|bipenne/],
  ['mazas', 'Mazas y martillos', /maza|martillo|mangual|lucero|garrote|porra|cachiporra/],
  ['astas', 'Lanzas y astas', /lanza|pica|alabarda|tridente|guja|archa|bisarma|venablo|jabalina|partesana|arpon|guadaña|guadana|hoz/],
  ['arcos', 'Arcos y ballestas', /arco|ballesta|honda/],
  ['fuego', 'Armas de fuego', /mosquete|pistola|trabuco|fusil|canon|cañon|rifle|arcabuz|lanzallamas|granada|bombarda|escopeta/],
  ['arcanas', 'Armas arcanas', /baston|bastón|vara|cetro|orbe|tomo|grimorio|eter|éter|runa|cristal|tesla|rayo/],
];
const familiaDe = (tipo: string, nombre: string) => FAMILIAS.find(([, , re]) => re.test(tipo) || re.test(nombre.toLowerCase())) ?? ['otras', 'Otras armas', /./];
/** Tipo de las piezas viejas (sin tipo propio), por su nombre */
function tipoPieza(id: string, d: { hueco: string; nombre: string; tipo?: string }): string {
  if (d.tipo) return d.tipo;
  const n = (id + ' ' + d.nombre).toLowerCase();
  if (d.hueco === 'amuleto') return 'amuleto';
  if (d.hueco === 'arma') return /lanza/.test(n) ? 'lanza' : /hacha/.test(n) ? 'hacha' : /maza|martillo/.test(n) ? 'maza' : /arco/.test(n) ? 'arco' : 'espada';
  return /cota|malla/.test(n) ? 'cota' : /escama/.test(n) ? 'escamas' : /coraza|fosil|fósil/.test(n) ? 'coraza' : /cuero|gambes/.test(n) ? 'gambeson' : 'placas';
}

function construir(): NodoS[] {
  const L: NodoS[] = [], M = new Map<string, NodoS>();
  const pon = (n: Omit<NodoS, 'req' | 'prof' | 'coste' | 'pool' | 'era'> & Partial<Pick<NodoS, 'req' | 'pool' | 'era'>>, grupo = false) => {
    if (M.has(n.id)) return M.get(n.id)!;
    const pa = n.padre ? M.get(n.padre) : null, prof = pa ? pa.prof + 1 : 0, era = n.era ?? pa?.era ?? 1;
    const x: NodoS = { req: [], pool: n.sector ? SECTOR[n.sector].fama : 'ciudad', ...n, era, prof, coste: n.tipo === 'raiz' || n.tipo === 'sector' ? 0 : costeDe(n.sector && pa?.tipo === 'sector' ? 0 : prof - 1, era, grupo) };
    L.push(x); M.set(x.id, x); return x;
  };
  pon({ id: 'raiz', nombre: 'La Corona', tipo: 'raiz', sector: null, padre: null, ref: '', desc: 'El centro del saber de tu reino: todo parte de aquí.' });
  for (const s of SECTORES) pon({ id: 'sec:' + s.id, nombre: s.nombre, tipo: 'sector', sector: s.id, padre: 'raiz', ref: s.id, desc: s.pista });

  // ---- edificios: cada apartado del menú de construir es una rama; dentro, de era en era ----
  const SECTOR_AP: Record<string, IdSector> = { ciudad: 'ciudad', servicios: 'ciudad', defensa: 'ciudad', recursos: 'oficios', industria: 'oficios', comercio: 'oficios', ciencia: 'saber', ejercito: 'ejercito', bestias: 'bestias' };
  const AL_MAR = new Set<string>(['puerto', 'astillero', 'escuela_naval', 'faro_costa', 'pesqueria', 'molino_coral', 'faro']);
  const visto = new Set<string>(), subs: { sector: IdSector; id: string; nombre: string; eds: TipoEd[] }[] = [];
  for (const a of APARTADOS) for (const sb of a.subs) {
    const eds = sb.eds.filter((t) => t in DEF && !visto.has(t)); eds.forEach((t) => visto.add(t)); if (!eds.length) continue;
    const base = SECTOR_AP[a.id] ?? 'ciudad', mar = eds.filter((t) => AL_MAR.has(t)), resto = eds.filter((t) => !AL_MAR.has(t));
    if (resto.length) subs.push({ sector: base, id: sb.id, nombre: sb.nombre, eds: resto });
    if (mar.length) subs.push({ sector: 'mar', id: sb.id + '_mar', nombre: sb.nombre + ' del mar', eds: mar });
  }
  const sueltos = ORDEN_ED.filter((t) => !visto.has(t));
  if (sueltos.length) subs.push({ sector: 'ciudad', id: 'otros', nombre: 'Otras obras', eds: sueltos });
  for (const sb of subs) {
    const g = pon({ id: `grp:${sb.sector}:${sb.id}`, nombre: sb.nombre, tipo: 'grupo', sector: sb.sector, padre: 'sec:' + sb.sector, ref: sb.id, desc: `Rama de ${sb.nombre.toLowerCase()}.` }, true);
    const orden = [...sb.eds].sort((a, b) => (DEF[a].era ?? 1) - (DEF[b].era ?? 1) || +INI.has('ed:' + b) - +INI.has('ed:' + a));
    const hechos: TipoEd[] = [];
    for (const t of orden) {
      const e = DEF[t].era ?? 1, ant = [...hechos].reverse().find((x) => (DEF[x].era ?? 1) < e) ?? (hechos.length >= 3 ? hechos[hechos.length - 3] : undefined);
      pon({ id: 'ed:' + t, nombre: DEF[t].nombre, tipo: 'ed', sector: sb.sector, padre: ant ? 'ed:' + ant : g.id, ref: t, era: e, desc: DEF[t].desc });
      hechos.push(t);
    }
  }
  for (const t of ORDEN_ED) { const n = M.get('ed:' + t); if (n) n.req = (REQUISITO[t]?.ed ?? []).map((x) => 'ed:' + x).filter((x) => x !== n.padre && M.has(x)); }

  // ---- armas y armaduras del Rey: tipo a tipo, pieza a pieza (de la más sencilla a la mejor) ----
  const porTipo = new Map<string, { hueco: string; ids: string[] }>();
  for (const [id, d] of Object.entries(EQUIPO)) {
    if ((d as { soloBotin?: boolean }).soloBotin) continue;
    const t = d.hueco === 'amuleto' ? 'amuleto' : d.hueco + ':' + tipoPieza(id, d as never);
    const q = porTipo.get(t) ?? { hueco: d.hueco, ids: [] }; q.ids.push(id); porTipo.set(t, q);
  }
  const nombreTipo = (t: string) => t.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
  for (const [clave, q] of porTipo) {
    const ordenP = q.ids.sort((a, b) => +INI.has('pz:' + b) - +INI.has('pz:' + a) || EQUIPO[a].nivel - EQUIPO[b].nivel || ((EQUIPO[a] as { rareza?: number }).rareza ?? 0) - ((EQUIPO[b] as { rareza?: number }).rareza ?? 0) || a.localeCompare(b));
    let padre: string, sector: IdSector, pool: string;
    if (q.hueco === 'amuleto') {
      sector = 'rey'; pool = 'rey';
      padre = pon({ id: 'grp:rey:amuletos', nombre: 'Amuletos', tipo: 'grupo', sector, padre: 'sec:rey', ref: 'amuleto', desc: 'Amuletos del Rey.' }, true).id;
    } else {
      const tipo = clave.split(':')[1], arma = q.hueco === 'arma';
      sector = arma ? 'armas' : 'armaduras';
      let raiz = 'sec:' + sector;
      if (arma) { const [fid, fnom] = familiaDe(tipo, EQUIPO[ordenP[0]].nombre); raiz = pon({ id: 'fam:' + fid, nombre: fnom, tipo: 'grupo', sector, padre: 'sec:armas', ref: fid, req: ['ed:herreria'], desc: `${fnom}: abre la forja de este tipo de armas (hace falta la Herrería).` }, true).id; }
      padre = pon({ id: 'tipo:' + clave, nombre: nombreTipo(tipo), tipo: 'grupo', sector, padre: raiz, ref: tipo, req: arma ? [] : ['ed:herreria'], desc: arma ? `Abre las armas de tipo ${nombreTipo(tipo).toLowerCase()}. Cuanto más golpees con ellas, más fama para las siguientes.` : `Abre las armaduras de tipo ${nombreTipo(tipo).toLowerCase()}. Cuantos más golpes recibas con ellas, más fama para las siguientes.` }, true).id;
      pool = (arma ? 'arma:' : 'armadura:') + tipo;
    }
    for (const id of ordenP) {
      const d = EQUIPO[id];
      padre = pon({ id: 'pz:' + id, nombre: d.nombre, tipo: 'pieza', sector, padre, ref: id, pool, era: Math.max(1, Math.min(5, (d as { era?: number }).era ?? Math.ceil(d.nivel / 4))), desc: d.desc }).id;
    }
  }

  // ---- ejército: las tropas de cada edificio, de era en era; el arsenal del ejército ----
  const porEd = new Map<string, TipoU[]>();
  for (const t of ENTRENABLES) { const en = DEFU[t].en ?? 'cuartel'; porEd.set(en, [...(porEd.get(en) ?? []), t]); }
  for (const [en, ts] of porEd) {
    const nom = (DEF as Record<string, { nombre: string }>)[en]?.nombre ?? en;
    const sector: IdSector = en === 'puerto' || en === 'astillero' ? 'mar' : 'ejercito';
    const g = pon({ id: 'cuar:' + en, nombre: `Tropas: ${nom}`, tipo: 'grupo', sector, padre: 'sec:' + sector, ref: en, req: en in DEF ? ['ed:' + en] : [], desc: `Las tropas que se entrenan en ${nom}.` }, true);
    const hechas: TipoU[] = [];
    for (const t of [...ts].sort((a, b) => (DEFU[a].era ?? 1) - (DEFU[b].era ?? 1))) {
      const e = DEFU[t].era ?? 1, ant = [...hechas].reverse().find((x) => (DEFU[x].era ?? 1) < e) ?? (hechas.length >= 2 ? hechas[hechas.length - 2] : undefined);
      pon({ id: 'tr:' + t, nombre: DEFU[t].nombre, tipo: 'tropa', sector, padre: ant ? 'tr:' + ant : g.id, ref: t, era: e, desc: DEFU[t].desc ?? '' });
      hechas.push(t);
    }
  }
  for (const [lista, def, nom] of [[ORDEN_ARMAS, ARMAS, 'Armas del ejército'], [ORDEN_ARMADURAS, ARMADURAS, 'Armaduras del ejército']] as const) {
    let p = pon({ id: 'grp:ejercito:' + nom, nombre: nom, tipo: 'grupo', sector: 'ejercito', padre: 'sec:ejercito', ref: nom, req: ['ed:arsenal'], desc: `${nom}: se forjan en el Arsenal y equipan a todas tus tropas.` }, true).id;
    for (const id of [...lista].sort((a, b) => (def as Record<string, { era: number }>)[a].era - (def as Record<string, { era: number }>)[b].era)) {
      const d = (def as Record<string, { nombre: string; desc: string; era: number }>)[id];
      p = pon({ id: 'ax:' + id, nombre: d.nombre, tipo: 'ax', sector: 'ejercito', padre: p, ref: id, era: d.era, desc: d.desc }).id;
    }
  }

  // ---- tecnologías (antes en la Biblioteca) ----
  const SECTOR_RAMA: Record<string, IdSector> = { militar: 'ejercito', bestias: 'bestias', navegacion: 'mar' };
  for (const r of RAMAS) { const sector = SECTOR_RAMA[r.id] ?? 'saber'; pon({ id: 'rama:' + r.id, nombre: r.nombre, tipo: 'grupo', sector, padre: 'sec:' + sector, ref: r.id, desc: `Tecnologías: ${r.nombre.toLowerCase()}.` }, true); }
  const tecs = [...ORDEN_TEC]; let vuelta = 0;
  while (tecs.length && vuelta++ < 50) for (const id of [...tecs]) {
    const d = TEC[id], pa = d.requiere ? 'tec:' + d.requiere : 'rama:' + d.rama; if (!M.has(pa)) continue;
    pon({ id: 'tec:' + id, nombre: d.nombre, tipo: 'tec', sector: SECTOR_RAMA[d.rama] ?? 'saber', padre: pa, ref: id, era: d.era, recursos: d.coste, desc: d.desc });
    tecs.splice(tecs.indexOf(id), 1);
  }

  // ---- habilidades del Rey ----
  for (const r of RAMAS_HAB) pon({ id: 'hrama:' + r.id, nombre: r.nombre, tipo: 'grupo', sector: 'rey', padre: 'sec:rey', ref: r.id, desc: r.pista }, true);
  for (const id of [...ORDEN_HAB].sort((a, b) => HAB[a].fila - HAB[b].fila)) {
    const d = HAB[id], req = d.requiere ?? [], ant = req.length ? 'hab:' + req[0] : ORDEN_HAB.filter((x) => HAB[x].rama === d.rama && HAB[x].fila === d.fila - 1).map((x) => 'hab:' + x)[0];
    pon({ id: 'hab:' + id, nombre: d.nombre, tipo: 'hab', sector: 'rey', padre: ant && M.has(ant) ? ant : 'hrama:' + d.rama, ref: id, req: req.slice(1).map((x) => 'hab:' + x), era: 1, desc: d.desc });
  }

  // ---- los grandes árboles (Rey, Ejército, Ciudad, Mar y Poniente) ----
  const SECTOR_ARB: Record<string, IdSector> = { rey: 'rey', ejercito: 'ejercito', ciudad: 'ciudad', mar: 'mar', poniente: 'mar' };
  for (const n of [...NODOS_ARB].sort((a, b) => a.fila - b.fila)) {
    const sector = SECTOR_ARB[n.arbol] ?? 'rey', gid = `agr:${n.arbol}:${n.rama}`;
    if (!M.has(gid)) pon({ id: gid, nombre: n.rama.replace(/^./, (c) => c.toUpperCase()), tipo: 'grupo', sector, padre: 'sec:' + sector, ref: n.arbol, desc: `${ARBOLES.find((a) => a.id === n.arbol)?.nombre ?? ''}: rama ${n.rama}.` }, true);
    const pv = previoArb(n);
    pon({ id: 'arb:' + n.id, nombre: n.nombre, tipo: 'arb', sector, padre: pv && M.has('arb:' + pv.id) ? 'arb:' + pv.id : gid, ref: n.id, era: 1 + Math.floor(n.fila / 2), saberes: n.saberes, mat: n.mat, desc: n.desc ?? '' });
  }
  // con qué fama se paga cada cosa (para que nada pida fama que solo se gana teniéndolo ya):
  // edificios, con fama de ciudad (construir); tropas, con la de ejército; tecnologías, con la de saber (las de bestias, con la de bestias)
  for (const n of L) {
    if (n.tipo === 'ed' || (n.id.startsWith('grp:') && n.tipo === 'grupo' && !n.id.startsWith('grp:ejercito:Arm') && n.id !== 'grp:rey:amuletos')) n.pool = 'ciudad';
    else if (n.tipo === 'tropa' || n.id.startsWith('cuar:')) n.pool = 'ejercito';
    else if (n.tipo === 'tec' || n.id.startsWith('rama:')) { const r = n.tipo === 'tec' ? TEC[n.ref as keyof typeof TEC].rama : n.ref; n.pool = r === 'bestias' ? 'bestias' : r === 'militar' ? 'ejercito' : 'saber'; }
  }
  return L;
}

export const NODOS_S: NodoS[] = construir();
export const NODO_S: Record<string, NodoS> = Object.fromEntries(NODOS_S.map((n) => [n.id, n]));
export const HIJOS: Record<string, string[]> = {};
for (const n of NODOS_S) if (n.padre) (HIJOS[n.padre] ??= []).push(n.id);

/** El nodo y todos los que tiene por encima hasta el centro. */
export function antepasados(id: string): string[] {
  const r: string[] = []; let n = NODO_S[id];
  while (n) { r.push(n.id); n = n.padre ? NODO_S[n.padre] : (undefined as never); }
  return r;
}
/** Lo que se sabe al empezar una partida. */
export function nuevo(): Saber {
  const ap = new Set<string>(['raiz', ...SECTORES.map((s) => 'sec:' + s.id)]);
  for (const id of INICIALES) if (NODO_S[id]) for (const a of antepasados(id)) ap.add(a);
  return { ap: [...ap], fama: { ciudad: 250, combate: 80, ejercito: 120, saber: 40 } }; // un empujón para los primeros pasos
}
export const sabido = (s: Saber, id: string) => s.ap.includes(id);

/** Suma fama a una rama. Una décima parte va también al Saber (todo lo que haces enseña algo). */
export function ganar(s: Saber, pool: string, n: number) {
  if (!(n > 0)) return;
  s.fama[pool] = (s.fama[pool] ?? 0) + n;
  if (pool !== 'saber') s.fama.saber = (s.fama.saber ?? 0) + n * 0.1;
}
export const famaDe = (s: Saber, pool: string) => s.fama[pool] ?? 0;

/** Nombre legible de una rama de fama. */
export function nombrePool(pool: string): string {
  if (pool.startsWith('arma:')) return `fama con ${pool.slice(5).replace(/_/g, ' ')}`;
  if (pool.startsWith('armadura:')) return `fama con ${pool.slice(9).replace(/_/g, ' ')} puesta`;
  return { ciudad: 'fama de ciudad', saber: 'fama de saber', ejercito: 'fama de ejército', bestias: 'fama de bestias', mar: 'fama de mar', combate: 'fama de combate', rey: 'fama del Rey' }[pool] ?? 'fama';
}

export interface Ctx { era: number; puedePagar?: (c: Coste) => boolean; tieneSaberes?: (s: Partial<Record<IdSaber, number>>) => boolean; tieneMat?: (m: Partial<Record<IdMat, number>>) => boolean }
/** Por qué no se puede aprender (o null si se puede). */
export function motivoNo(s: Saber, id: string, c: Ctx): string | null {
  const n = NODO_S[id]; if (!n) return 'No existe.';
  if (sabido(s, id)) return 'Ya lo sabes.';
  if (n.padre && !sabido(s, n.padre)) return `Antes aprende «${NODO_S[n.padre].nombre}».`;
  const falta = n.req.filter((r) => NODO_S[r] && !sabido(s, r));
  if (falta.length) return `Antes aprende ${falta.map((r) => `«${NODO_S[r].nombre}»`).join(' y ')}.`;
  if (n.era > c.era) return `Llega en la era ${n.era}.`;
  if (famaDe(s, n.pool) < n.coste) return `Te falta ${nombrePool(n.pool)}: ${Math.floor(famaDe(s, n.pool))} de ${n.coste}.`;
  if (n.recursos && c.puedePagar && !c.puedePagar(n.recursos)) return 'Faltan recursos.';
  if (n.saberes && c.tieneSaberes && !c.tieneSaberes(n.saberes)) return 'Faltan saberes de las islas del Poniente.';
  if (n.mat && c.tieneMat && !c.tieneMat(n.mat)) return 'Faltan materiales del Confín.';
  return null;
}
/** Aprende el punto (gasta la fama; los recursos los cobra quien llama). */
export function aprender(s: Saber, id: string, c: Ctx): boolean {
  if (motivoNo(s, id, c)) return false;
  const n = NODO_S[id]; s.fama[n.pool] = famaDe(s, n.pool) - n.coste; s.ap.push(id); return true;
}

/** Partidas de antes del árbol: se sabe todo lo que ya se tenía (y lo que hay por encima), y algo de fama para seguir. */
export function migrar(ya: string[], era: number): Saber {
  const s = nuevo(), ap = new Set(s.ap);
  for (const id of ya) if (NODO_S[id]) for (const a of antepasados(id)) ap.add(a);
  s.ap = [...ap];
  for (const sc of SECTORES) s.fama[sc.fama] = (s.fama[sc.fama] ?? 0) + 150 * era * era;
  return s;
}
/** Cuántos puntos tiene el árbol y cuántos se saben. */
export const total = () => NODOS_S.length;
