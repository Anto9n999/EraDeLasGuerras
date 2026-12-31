// v0.99.281: EL ÁRBOL DEL SABER. Un único árbol para aprenderlo todo, como el tablero del destino de Albion:
// parte del centro (la Corona) y salen nueve sectores en todas direcciones. Cada cosa del juego es un punto del árbol:
// casi todos los edificios, cada arma y armadura del Rey, cada tropa, el arsenal del ejército, las tecnologías,
// las habilidades del Rey y los nodos de los grandes árboles. Más de 2.000 puntos.
// Se aprende con FAMA, que se gana HACIENDO cosas de ese sector (como en Albion): construir da fama de ciudad, pelear con
// espadas da fama de espadas, entrenar tropas da fama de ejército, navegar da fama de mar... Aprender un punto gasta la
// fama de su rama. Las ramas de un arma o armadura concreta solo crecen usándola; para abrir una nueva sirve la fama de combate.
// Al empezar solo se sabe: el castillo, la casa, el campo y las armas básicas.
import { conFalta, hitos } from './faltaGente';
import { coma } from './numeros';
import { NOMBRE_RECURSO, DEF, ORDEN_ED, REQUISITO, type TipoEd, type Saber, type Coste } from './economia';
import { APARTADOS } from './menuConstruir';
import { DEFU, ENTRENABLES, type TipoU } from './combate';
import { EQUIPO } from './heroes';
import { ARMAS, ARMADURAS, ORDEN_ARMAS, ORDEN_ARMADURAS } from './arsenal';
import { TEC, RAMAS, ORDEN_TEC } from './tecnologia';
import { HAB, ORDEN_HAB, RAMAS_HAB } from './habilidades';
import { NODOS as NODOS_ARB, previo as previoArb, textoNodo, ARBOLES } from './arboles';
import type { IdSaber } from './islas';
import { esPolar } from './ascenso';
import { esHielo } from './tropasHielo';
import { PIEZA_REY } from './arsenalRey';
import type { IdMat } from './confin';

export type IdSector = 'ciudad' | 'oficios' | 'saber' | 'ejercito' | 'bestias' | 'mar' | 'armas' | 'armaduras' | 'rey';
export const SECTORES: { id: IdSector; nombre: string; color: string; fama: string; pista: string }[] = [
  { id: 'ciudad', nombre: 'Ciudad', color: '#e6a55a', fama: 'ciudad', pista: 'Gobierno, ocio, fe, servicios y defensas. Fama: construir y que crezca tu pueblo.' },
  { id: 'oficios', nombre: 'Oficios', color: '#bcc25e', fama: 'ciudad', pista: 'Comida, madera, minas, talleres, comercio y transporte. Fama: construir y que crezca tu pueblo.' },
  { id: 'saber', nombre: 'Saber', color: '#82b4ec', fama: 'saber', pista: 'Bibliotecas y tecnologías. Los edificios se pagan con fama de ciudad; las tecnologías, con fama de saber (una parte de toda la fama que ganas, y más con bibliotecas y sabios).' },
  { id: 'ejercito', nombre: 'Ejército', color: '#e8735e', fama: 'ejercito', pista: 'Cuarteles, cada tropa y el arsenal del ejército. Fama: entrenar tropas y que tu ejército venza.' },
  { id: 'bestias', nombre: 'Bestias', color: '#6cc48c', fama: 'bestias', pista: 'Criar, domar y montar. Los edificios se pagan con fama de ciudad; el saber de las bestias, con fama de bestias (cazar, domar y cabalgar).' },
  { id: 'mar', nombre: 'Mar', color: '#4fc0c8', fama: 'mar', pista: 'Puertos, barcos y el Poniente. Los puertos se pagan con fama de ciudad y las tropas de mar con la de ejército; las mejoras del mar, con fama de mar (navegar).' },
  { id: 'armas', nombre: 'Armas del Rey', color: '#ece3cf', fama: 'combate', pista: 'Cada arma del Rey. Abrir un tipo de arma: fama de combate. Sus piezas: fama de ese tipo, que se gana golpeando con él.' },
  { id: 'armaduras', nombre: 'Armaduras', color: '#a7aed0', fama: 'combate', pista: 'Cada armadura del Rey. Abrir un tipo: fama de combate. Sus piezas: fama de ese tipo, que se gana recibiendo golpes con ella puesta.' },
  { id: 'rey', nombre: 'Rey', color: '#bb8fe8', fama: 'rey', pista: 'Habilidades, amuletos y el árbol del Rey. Fama: lo que gana tu Rey (experiencia y caminar).' },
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

/** v0.99.287: las estadísticas del Rey que se entrenan en el árbol (cuánto da cada nivel). */
export type StatRey = 'vida' | 'ataque' | 'vel' | 'defensa' | 'aguante' | 'ritmo' | 'regen';
export const STATS_REY: { id: StatRey; nombre: string; desc: string; paso: number; texto: (v: number) => string }[] = [
  { id: 'vida', nombre: 'Vigor', desc: 'Más vida máxima', paso: 6, texto: (v) => `${Math.round(v)} de vida` },
  { id: 'ataque', nombre: 'Fuerza', desc: 'Más daño con cada golpe', paso: 0.5, texto: (v) => `${coma(v, 1)} de daño` },
  { id: 'vel', nombre: 'Zancada', desc: 'Anda y corre más deprisa', paso: 0.015, texto: (v) => `${coma(v * 100, 1)} % de velocidad` },
  { id: 'defensa', nombre: 'Piel de hierro', desc: 'Recibe menos daño', paso: 0.012, texto: (v) => `${coma(v * 100, 1)} % menos de daño` },
  { id: 'aguante', nombre: 'Fuelle', desc: 'Recupera antes el aguante (correr, esquivar, parar)', paso: 0.04, texto: (v) => `${Math.round(v * 100)} % más rápido` },
  { id: 'ritmo', nombre: 'Destreza', desc: 'Golpea más seguido', paso: 0.012, texto: (v) => `${coma(v * 100, 1)} % menos de espera entre golpes` },
  { id: 'regen', nombre: 'Sangre real', desc: 'Recupera vida poco a poco, también en combate', paso: 0.0004, texto: (v) => `${coma(v * 100, 2)} % de la vida por segundo` },
];
export const NIV_STAT = 18;
const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII'];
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
  const AL_MAR = new Set<string>(['puerto', 'astillero', 'escuela_naval', 'faro_costa', 'pesqueria', 'almejero', 'mejillonera', 'ahumadero', 'langostera', 'ostreria', 'algario', 'molino_coral', 'faro']);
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
    pon({ id: 'hab:' + id, nombre: d.nombre, tipo: 'hab', sector: 'rey', padre: ant && M.has(ant) ? ant : 'hrama:' + d.rama, ref: id, req: req.slice(1).map((x) => 'hab:' + x), era: 1 + d.fila * 2, desc: d.desc }); // v0.99.287: las habilidades, de era en era
  }

  // ---- los grandes árboles (Rey, Ejército, Ciudad, Mar y Poniente) ----
  const SECTOR_ARB: Record<string, IdSector> = { rey: 'rey', ejercito: 'ejercito', ciudad: 'ciudad', mar: 'mar', poniente: 'mar' };
  for (const n of [...NODOS_ARB].sort((a, b) => a.fila - b.fila)) {
    const sector = SECTOR_ARB[n.arbol] ?? 'rey', gid = `agr:${n.arbol}:${n.rama}`;
    if (!M.has(gid)) pon({ id: gid, nombre: n.rama.replace(/^./, (c) => c.toUpperCase()), tipo: 'grupo', sector, padre: 'sec:' + sector, ref: n.arbol, desc: `${ARBOLES.find((a) => a.id === n.arbol)?.nombre ?? ''}: rama ${n.rama}.` }, true);
    const pv = previoArb(n);
    pon({ id: 'arb:' + n.id, nombre: n.nombre, tipo: 'arb', sector, padre: pv && M.has('arb:' + pv.id) ? 'arb:' + pv.id : gid, ref: n.id, era: Math.min(5, 1 + n.fila), saberes: n.saberes, mat: n.mat, desc: textoNodo(n).replace(/^./, (c) => c.toUpperCase()) });
  }
  // ---- v0.99.287: EL CUERPO DEL REY: cada estadística sube por niveles, tres por era, de la Era Tribal a la Polar ----
  pon({ id: 'grp:rey:cuerpo', nombre: 'Cuerpo del Rey', tipo: 'grupo', sector: 'rey', padre: 'sec:rey', ref: 'cuerpo', desc: 'Entrenamiento del Rey: vida, fuerza, velocidad, defensa, aguante, destreza y recuperación. Tres niveles por era; los últimos, en la Era Polar.' }, true);
  for (const st of STATS_REY) {
    let pa = 'grp:rey:cuerpo';
    for (let nv = 1; nv <= NIV_STAT; nv++) {
      const era = 1 + Math.floor((nv - 1) / 3);
      pa = pon({ id: `rs:${st.id}:${nv}`, nombre: `${st.nombre} ${ROMANOS[nv - 1]}`, tipo: 'hab', sector: 'rey', padre: pa, ref: st.id, era, desc: `${st.desc} (${/ menos /.test(st.texto(1)) ? '' : '+'}${st.texto(st.paso)} con este nivel; ${st.texto(st.paso * nv)} en total).` }).id;
    }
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
/** v0.99.286: la ERA POLAR (era 6) es la del continente helado: no se llega desde la Biblioteca sino con los hallazgos del norte.
 *  Son suyos los edificios que abre un hallazgo, las tropas polares y las piezas del Rey del Norte helado (zona 4). */
export const ERA_POLAR = 6;
for (const n of NODOS_S) if (n.id.startsWith('rs:') ? n.era > 5 : (n.tipo === 'ed' && REQUISITO[n.ref as TipoEd]?.hallazgo) || (n.tipo === 'tropa' && (esPolar(n.ref) || esHielo(n.ref))) || (n.tipo === 'pieza' && PIEZA_REY[n.ref]?.zona === 4)
  // v0.99.289: tecnologías, arsenal y escalones altos de los grandes árboles del continente helado
  || (n.tipo === 'tec' && !!TEC[n.ref as keyof typeof TEC]?.polar) || (n.tipo === 'ax' && !!((ARMAS as Record<string, { polar?: boolean }>)[n.ref] ?? (ARMADURAS as Record<string, { polar?: boolean }>)[n.ref])?.polar)
  || (n.tipo === 'arb' && (NODOS_ARB.find((x) => x.id === n.ref)?.fila ?? 0) >= 7)) n.era = ERA_POLAR;
// lo que colgaba de un punto polar sin serlo pasa a colgar del abuelo (si no, abrir la Escuela abriría el Santuario del Norte)
{ const P = new Map(NODOS_S.map((n) => [n.id, n]));
  for (const n of NODOS_S) { let pa = n.padre ? P.get(n.padre) : undefined; while (pa && pa.era === ERA_POLAR && n.era !== ERA_POLAR) { n.padre = pa.padre; pa = n.padre ? P.get(n.padre) : undefined; } }
  for (const n of NODOS_S) n.prof = n.padre ? P.get(n.padre)!.prof + 1 : 0; } // en orden: el padre siempre va antes
export const nombreEra = (e: number) => (e === ERA_POLAR ? 'Era Polar' : ['', 'Era Tribal', 'Era del Hierro', 'Era del Vapor', 'Era Industrial', 'Era del Éter'][e] ?? `Era ${e}`);
/** ¿Está abierta esa era para este reino? (la Polar va aparte: llega con el continente helado) */
export const eraAbierta = (e: number, c: { era: number; polar?: boolean }) => (e === ERA_POLAR ? !!c.polar : e <= c.era);
export const NODO_S: Record<string, NodoS> = Object.fromEntries(NODOS_S.map((n) => [n.id, n]));
export const HIJOS: Record<string, string[]> = {};
for (const n of NODOS_S) if (n.padre) (HIJOS[n.padre] ??= []).push(n.id);

/** El nodo y todos los que tiene por encima hasta el centro. */
export function antepasados(id: string): string[] {
  const r: string[] = []; let n = NODO_S[id];
  while (n) { r.push(n.id); n = n.padre ? NODO_S[n.padre] : (undefined as never); }
  return r;
}
/* ---------- v0.99.284: CÓMO SE GANA EL SABER (como Cities: Skylines) ----------
   - Los EDIFICIOS no se compran: se abren solos al llegar a cierta POBLACIÓN (hitos: Aldea, Villa, Burgo...), cada uno en su era.
   - Lo demás (tropas, armas y armaduras del Rey, arsenal, tecnologías, habilidades, mejoras) se compra con PUNTOS, que se ganan
     al SUBIR DE NIVEL: todo lo que haces (construir, crecer, pelear, entrenar, cazar, navegar) da experiencia al reino.
   - Cada hito de población da además unos puntos. El árbol se dibuja en anillos, uno por era. */
export interface Hito { /** v0.99.501: minuto de juego en que se abre aunque falten vecinos (con al menos `SUELO_MIN` de los que pide) */ min?: number; pob: number; nombre: string; era: number; eds: string[] }
/* v0.99.380: antes eran 26 hitos de hasta 9 edificios de golpe; ahora son más del doble, de 3 o 4 edificios que van JUNTOS (madera y
   piedra, fuego y saneamiento, fe, espectáculos...), para que cada poco llegue algo y dé tiempo a probarlo. */
/** LOS HITOS, de era en era: habitantes, nombre y qué edificios llegan (van juntos los que tienen que ver). Un edificio nuevo se apunta aquí;
 *  si se olvida, entra solo en el hito con menos edificios de su era.
 *  v0.99.425: la Era del Hierro tenía 86 edificios (5 de golpe en cada hito) y las de después cada vez menos: al revés de lo que se quiere (primero
 *  poco y luego algo más, sin pasarse). Por eso un edificio puede apuntarse en una era POSTERIOR a la suya, y llega entonces; antes, nunca.
 *  Nada llega antes que lo que pide, ni que el edificio del que cuelga en el árbol, ni después del suceso que previene (`antes` en ritmo.ts).
 *  Los habitantes de cada hito están puestos para que cada media hora de reloj (con `ritmoLlegada`) traiga pocas cosas al principio y algo más después.
 *  La forma se mira con `forma()` de lineaTiempo.ts, y su test avisa si un rato trae demasiado o demasiado poco. */
const LISTA_HITOS: [number, string, string, number?][][] = [
  [ // principio alargado: en la primera media hora, casi solo lo que pide el tutorial; almejas, ganado, fe y domador pasan al Hierro
    [5, 'Primeras chozas', 'aserradero'], [9, 'Campamento', 'cantera'], [14, 'Campamento en guardia', 'cuartel plaza_armas'], [22, 'Caserío', 'almacen', 23],
    [25, 'Caserío con mercado', 'mercado', 31] /* v0.99.500: antes 30; así el oro, la madera y la comida que sobran sirven ya para comprar piedra */, [29, 'Campamento cercado', 'torre farola', 33], [30, 'Caserío con plaza', 'plaza', 36], [32, 'Caserío de pescadores', 'pesqueria', 42],
    [34, 'Aldea', 'despensa'], [36, 'Aldea de criadores', 'criadero'], [38, 'Aldea grande', 'establo corral'], [41, 'Aldea bien guardada', 'foso trampa'],
  ],
  [
    [48, 'Pueblo', 'mina fuente'], [51, 'Pueblo de los sabios', 'biblioteca bomberos herreria'], [56, 'Pueblo devoto', 'oratorio herbolario'], [59, 'Pueblo alegre', 'taberna cuerpo_guardia'],
    [62, 'Pueblo de ganaderos', 'ganaderia molino campo_tiro'], [69, 'Pueblo de artesanos', 'lavadero escuela puesto'], [71, 'Villa', 'comisaria hospital templo'], [80, 'Villa con historia', 'cementerio parque posada'],
    [86, 'Villa amurallada', 'muralla ballesta dique puesto_socorro'], [91, 'Villa de los pescadores', 'almejero mejillonera ahumadero'], [95, 'Villa de los domadores', 'domador refugio'], [99, 'Villa caritativa', 'vertedero hospicio orfanato crematorio'],
    [106, 'Villa próspera', 'fundicion telar bodega'], [111, 'Villa mercante', 'cochera laboratorio ayuntamiento'], [118, 'Burgo', 'embajada puerta_ciudad calabozo'], [125, 'Burgo devoto', 'capilla ermita monasterio'],
    [132, 'Burgo de las armas', 'sala_armas arsenal incubadora hospital_militar'], [136, 'Ciudad', 'puerto leproseria campanario'], [143, 'Ciudad de las abadías', 'santuario abadia relicario'], [154, 'Ciudad de los ingenios', 'taller academia censo'],
    [163, 'Ciudad colonial', 'oficina_colonial colonia mina_yac'], [171, 'Ciudad marinera', 'astillero nido_dragones'],
  ],
  [
    [179, 'Capital', 'forja mina_carbon mina_cobre'], [197, 'Capital de los artesanos', 'latoneria gremio'], [203, 'Capital de los palacios', 'mansion bloque_pisos'], [210, 'Capital real', 'trono aduana'],
    [214, 'Capital de las fiestas', 'teatro hipodromo casa_fieras'], [225, 'Capital de los mercaderes', 'joyeria camara_comercio estatua monumento'], [237, 'Capital de vapor', 'caldera tuberias canon'], [248, 'Capital de los sabios', 'gabinete universidad cartografo banos'],
    [264, 'Capital segura', 'central_bomberos jefatura hospital_general'], [276, 'Capital marinera', 'faro_costa langostera molino_coral escuela_naval'], [293, 'Capital del rayo', 'tesla estacion'], [302, 'Capital de los clérigos', 'escuela_sacerdotes enfermeria_monastica biblioteca_sagrada scriptorium'],
    [324, 'Gran capital', 'taller_zepelines fabrica_automatas'], [338, 'Capital de los héroes', 'capilla_militar templo_guerra estandarte_sagrado cripta_heroes'], [363, 'Capital de las aguas', 'altar_piedra banos_rituales hospital_orden'], [373, 'Capital de los augures', 'altar_eter pozo_profecias templo_escamas templo_engranajes'],
  ],
  [
    [394, 'Urbe', 'fabrica tablonera'], [438, 'Urbe industrial', 'molino_vapor conservera'], [456, 'Urbe del sol y la luna', 'templo_sol templo_luna'], [467, 'Urbe bien servida', 'ostreria hilanderia'],
    [473, 'Metrópolis', 'ebanisteria aceria laminadora sastreria'], [498, 'Metrópolis de los peregrinos', 'comedor_fe casa_peregrinos nido_sagrado'], [516, 'Metrópolis de los raíles', 'fabrica_maquinaria terminal_carga pozo_mina'], [535, 'Metrópolis de los banqueros', 'banco galeria_comercial observatorio plataforma_secuoya'],
    [561, 'Gran metrópolis', 'garaje fabrica_bombas fosil'], [580, 'Metrópolis de acero', 'fuerte_ladrillo orden_caballeros fortaleza_templaria'], [607, 'Corte de los astros', 'observatorio_sagrado circulo_piedras coloso'], [627, 'Corte real', 'oraculo templo_eclipse'],
  ],
  [
    [640, 'Ciudad del éter', 'pozo_eter destileria_eter'], [667, 'Ciudad de las chimeneas', 'taller_real fabrica_locomotoras'], [681, 'Ciudad de los dirigibles', 'hangar conserveria_imperial'], [701, 'Ciudad celeste', 'colegio_eter jardin_flotante'],
    [729, 'Ciudad de las catedrales', 'catedral basilica'], [742, 'Ciudad de los faros', 'faro algario reloj'], [763, 'Joya del reino', 'laberinto fuente_bendita sanatorio jardin_sanacion'], [784, 'Corona del reino', 'torre_vigilia altar_sacrificio panteon_caidos'],
    [805, 'Maravilla del mundo', 'torre_estrellas monolito sala_reliquias'], [826, 'Centro del mundo', 'templo_dragon taller_amuletos'],
  ],
];
/** la era en que de verdad se puede levantar: la suya o la del edificio que pide (la aduana pide muralla) */
const llega = (n: NodoS) => Math.max(n.era, ...(REQUISITO[n.ref as TipoEd]?.ed ?? []).map((t) => DEF[t].era ?? 1));
export const HITOS: Hito[] = (() => {
  const L: Hito[] = LISTA_HITOS.flatMap((l, i) => l.map(([pob, nombre, eds, min]) => ({ ...(min ? { min } : {}), pob, nombre, era: i + 1, eds: eds.split(' ').map((t) => 'ed:' + t) })));
  const puestos = new Set(L.flatMap((h) => h.eds)), N = new Map(NODOS_S.map((n) => [n.id, n]));
  for (const id of puestos) { const n = N.get(id), h = L.find((x) => x.eds.includes(id))!; if (!n || h.era < llega(n)) throw new Error(`Hito «${h.nombre}»: ${id} no existe o es de una era posterior`); }
  for (const n of NODOS_S) if (n.tipo === 'ed' && !INI.has(n.id) && !puestos.has(n.id) && llega(n) <= LISTA_HITOS.length) L.filter((h) => h.era === llega(n)).reduce((a, b) => (b.eds.length <= a.eds.length ? b : a)).eds.push(n.id);
  return L;
})();
/** en qué hito se abre cada edificio */
export const HITO_DE: Record<string, number> = {};
HITOS.forEach((h, i) => { for (const id of h.eds) HITO_DE[id] = i; });
/** Puntos que cuesta un punto del árbol (los edificios no cuestan: van por hitos). */
export function puntosDe(n: NodoS): number {
  if (n.tipo === 'raiz' || n.tipo === 'sector' || n.tipo === 'ed' || n.tipo === 'grupo') return 0; // v0.99.413: las ramas no dan nada por sí solas, así que ya no cuestan: se abren solas
  if (n.tipo === 'pieza') return 1;
  return 1 + Math.floor((n.era - 1) / 2);
}
for (const n of NODOS_S) n.coste = puntosDe(n);
/** Experiencia para llegar a un nivel, y puntos que da cada nivel. */
export const xpPara = (nivel: number) => Math.round(30 * Math.pow(Math.max(0, nivel - 1), 2.6));
export const puntosNivel = (nivel: number) => 3 + Math.floor(nivel / 4);
/** puntos de cada hito: en total, por era, los mismos que cuando eran la mitad de hitos */
/** v0.99.495 (H004): si el tutorial ya te hizo levantar todo lo que abre el hito, el premio son materiales. */
export const regaloHito = (h: Hito, tipos: ReadonlySet<string>): { madera: number; piedra: number } | null => (h.eds.length && h.eds.every((id) => tipos.has(NODO_S[id].ref!)) ? { madera: Math.min(400, 30 + 6 * h.pob), piedra: Math.min(200, 10 + 4 * h.pob) } : null);
export const puntosHito = (h: Hito) => { const L = HITOS.filter((x) => x.era === h.era), k = L.indexOf(h), T = [14, 30, 25, 24, 28][h.era - 1]; return Math.floor(((k + 1) * T) / L.length) - Math.floor((k * T) / L.length); };
/** v0.99.380: las partidas con la lista vieja de hitos siguen por donde iban: no pierden ningún edificio ni cobran dos veces los puntos.
 *  Se cuentan como hechos los hitos nuevos que ya tenían cumplidos por gente (o por edificios sabidos). */
export const VERSION_HITOS = 7; // 7: el mercado, antes que la torre (v0.99.500); 6: vecinos más lentos, hitos con menos gente (v0.99.458); 3: la Tribal con 24 edificios (v0.99.388); 4: reparto en triángulo suave (v0.99.425); 5: principio alargado, triángulo también por reloj
function ponerAlDia(s: Saber, pob: number, era: number) {
  if (s.vh === VERSION_HITOS) return;
  s.vh = VERSION_HITOS; if (!s.hitos) return; // sin ninguno hecho no hay nada que traducir
  const ap = new Set(s.ap); let k = 0;
  while (k < HITOS.length && ((pob >= HITOS[k].pob && era >= HITOS[k].era) || HITOS[k].eds.every((id) => ap.has(id)))) { for (const id of HITOS[k].eds) for (const a of antepasados(id)) ap.add(a); k++; }
  s.ap = [...ap]; s.hitos = k;
}
/** v0.99.530 (H102): al cargar, los edificios de los hitos YA hechos se saben siempre. Si una versión añade uno a un hito pasado (el hospital militar, el puesto de socorro
 *  y el crematorio, en la 0.99.512), a las partidas empezadas antes no les llegaba nunca, y sin hospital militar no se pasa a la Era del Éter. Una vez por partida cargada. Devuelve los que faltaban. */
const repasados = new WeakSet<Saber>();
export function repasarHitos(s: Saber): string[] {
  if (repasados.has(s) || s.vh !== VERSION_HITOS) return []; repasados.add(s); // con una lista vieja, primero la traduce ponerAlDia
  const ap = new Set(s.ap), faltan = HITOS.slice(0, s.hitos ?? 0).flatMap((h) => h.eds).filter((id) => !ap.has(id));
  if (faltan.length) { for (const id of faltan) for (const a of antepasados(id)) ap.add(a); s.ap = [...ap]; }
  return faltan;
}
export const NIVEL_MAX = 150;
export function nivelDe(xp: number) { let n = 1; while (n < NIVEL_MAX && xp >= xpPara(n + 1)) n++; return n; }

/** Lo que se sabe al empezar una partida. */
export function nuevo(): Saber {
  const ap = new Set<string>(['raiz']); // los sectores se abren solos (LLAVE_SECTOR)
  for (const id of INICIALES) if (NODO_S[id]) for (const a of antepasados(id)) ap.add(a);
  return { ap: [...ap], fama: {}, xp: 0, nivel: 1, pd: 4, hitos: 0, vh: VERSION_HITOS }; // un empujón para los primeros pasos
}
/** Saberes de las versiones con fama (v0.99.281-283): la fama ganada pasa a ser experiencia. */
export function normalizar(s: Saber) {
  if (s.xp !== undefined) return;
  s.xp = Object.entries(s.fama ?? {}).reduce((a, [k, v]) => a + (k.includes(':') ? 0 : v), 0);
  s.nivel = nivelDe(s.xp); s.hitos = 0;
  let pd = 4; for (let l = 2; l <= s.nivel; l++) pd += puntosNivel(l); s.pd = pd;
}
/** v0.99.413: cada sector del árbol se abre cuando empieza a servir para algo (con un edificio que llega con la población). */
export const LLAVE_SECTOR: Partial<Record<IdSector, string>> = { ejercito: 'ed:cuartel', saber: 'ed:mercado', bestias: 'ed:criadero', mar: 'ed:puerto' };
const cacheAp = new WeakMap<string[], { n: number; s: Set<string>; sec: Set<string> }>();
function conjunto(s: Saber) {
  let c = cacheAp.get(s.ap);
  if (!c || c.n !== s.ap.length) {
    c = { n: s.ap.length, s: new Set(s.ap), sec: new Set() };
    for (const id of s.ap) { const n = NODO_S[id]; if (n?.sector && n.tipo !== 'sector' && n.tipo !== 'grupo' && n.tipo !== 'ed') c.sec.add(n.sector); } // si ya sabe algo de un sector, lo tiene abierto
    cacheAp.set(s.ap, c);
  }
  return c;
}
export function sectorAbierto(s: Saber, id: IdSector): boolean { const k = LLAVE_SECTOR[id], c = conjunto(s); return !k || c.s.has(k) || c.sec.has(id); }
/** Qué falta para que se abra un sector (texto corto). */
export function faltaSector(id: IdSector): string { const k = LLAVE_SECTOR[id]; if (!k) return ''; const h = HITOS[HITO_DE[k]]; return `Se abre con ${h.pob} habitantes${h.era > 1 ? ` en la ${nombreEra(h.era)}` : ''} (${NODO_S[k].nombre}).`; }
/** Los sectores y las ramas no se compran: se abren solos cuando se cumple lo que piden. */
export function sabido(s: Saber, id: string): boolean {
  const c = conjunto(s), n = NODO_S[id]; if (!n) return c.s.has(id);
  if (n.tipo === 'sector') return sectorAbierto(s, n.sector!);
  if (n.tipo === 'grupo') return c.s.has(id) || (sabido(s, n.padre!) && n.req.every((r) => !NODO_S[r] || sabido(s, r)));
  return c.s.has(id);
}

/** Suma experiencia al reino (la rama da igual; las de cada arma o armadura cuentan la mitad, porque repiten la de combate).
 *  Devuelve cuántos niveles se han subido (cada uno da puntos). */
export function ganar(s: Saber, pool: string, n: number): number {
  if (!(n > 0)) return 0;
  normalizar(s);
  s.xp = (s.xp ?? 0) + (pool.includes(':') ? n * 0.5 : n);
  const antes = s.nivel ?? 1, ahora = nivelDe(s.xp);
  if (ahora > antes) { for (let l = antes + 1; l <= ahora; l++) s.pd = (s.pd ?? 0) + puntosNivel(l); s.nivel = ahora; }
  return ahora - antes;
}
/** Abre los hitos de población alcanzados (en la era que toca): sus edificios se saben solos y dan puntos. */
/** Segundos entre dos hitos atrasados (al cambiar de era con mucha gente): llegan de uno en uno, no todos de golpe. */
export const ESPERA_HITO_S = 120;
/** v0.99.501: una ciudad que crece despacio no se queda media hora sin nada nuevo: los primeros hitos llegan también por tiempo de juego. */
export const SUELO_MIN = 0.7;
export const cumple = (h: Hito, pob: number, minutos = 0) => pob >= h.pob || (!!h.min && minutos >= h.min && pob >= h.pob * SUELO_MIN);
export function alcanzarHitos(s: Saber, pob: number, era: number, max = Infinity, minutos = 0): Hito[] {
  normalizar(s); ponerAlDia(s, pob, era); repasarHitos(s); if (s.ap.includes('ed:cuartel') && !s.ap.includes('ed:plaza_armas')) s.ap = [...s.ap, 'ed:plaza_armas']; // v0.99.525: llega con el cuartel, también a quien ya lo tenía
  const nuevos: Hito[] = [], ap = new Set(s.ap);
  while ((s.hitos ?? 0) < HITOS.length && nuevos.length < max) {
    const h = HITOS[s.hitos ?? 0]; if (!cumple(h, pob, minutos) || era < h.era) break;
    for (const id of h.eds) for (const a of antepasados(id)) ap.add(a);
    s.pd = (s.pd ?? 0) + puntosHito(h); s.hitos = (s.hitos ?? 0) + 1; nuevos.push(h);
  }
  if (nuevos.length) s.ap = [...ap];
  return nuevos;
}
/** v0.99.286: los edificios de la Era Polar se saben al hacer su hallazgo en el continente helado. Devuelve sus nombres. */
export function alcanzarHallazgos(s: Saber, hallazgos: readonly string[]): string[] {
  const nuevos: string[] = [], ap = new Set(s.ap);
  for (const n of NODOS_S) if (n.tipo === 'ed' && n.era === ERA_POLAR && !ap.has(n.id) && hallazgos.includes(REQUISITO[n.ref as TipoEd]?.hallazgo ?? '')) { for (const a of antepasados(n.id)) ap.add(a); nuevos.push(n.nombre); }
  if (nuevos.length) s.ap = [...ap];
  return nuevos;
}
/** v0.99.287: lo que el Rey ha ganado entrenando su cuerpo en el árbol. */
export function bonoRey(s: Saber | undefined): Record<StatRey, number> {
  const r = { vida: 0, ataque: 0, vel: 0, defensa: 0, aguante: 0, ritmo: 0, regen: 0 } as Record<StatRey, number>;
  if (!s) return r;
  const paso = Object.fromEntries(STATS_REY.map((x) => [x.id, x.paso])) as Record<StatRey, number>;
  for (const id of s.ap) if (id.startsWith('rs:')) { const st = id.split(':')[1] as StatRey; if (st in r) r[st] += paso[st]; }
  return r;
}
/** El siguiente hito que trae algo nuevo (o null): el tutorial abre antes de tiempo algunos edificios, y anunciarlos de premio no tiene sentido. */
export function siguienteHito(s: Saber): Hito | null {
  const ap = new Set(s.ap); if (ap.has('ed:cuartel')) ap.add('ed:plaza_armas'); // llega con el cuartel
  return HITOS.slice(s.hitos ?? 0).find((h) => h.eds.some((id) => !ap.has(id))) ?? null;
}
/** v0.99.496 (H014): al entrar en una era, qué llega ya, qué es lo siguiente y con cuántos vecinos. `mejoran`: clases de edificio que ya tienes y mejoran con la era. */
export function textoEra(s: Saber, pob: number, era: number, mejoran = 0): string {
  const ap = new Set(s.ap), pend = HITOS.slice(s.hitos ?? 0).map((h) => ({ ...h, eds: h.eds.filter((id) => !ap.has(id)) })).filter((h) => h.eds.length && h.era <= era);
  const y = (l: string[]) => { const m = l.map((id) => NODO_S[id].nombre.toLowerCase()); return m.length > 1 ? `${m.slice(0, -1).join(', ')} y ${m[m.length - 1]}` : m[0]; };
  const ya = pend.filter((h) => h.pob <= pob).flatMap((h) => h.eds).slice(0, 3), sig = pend.find((h) => h.pob > pob);
  return [ya.length ? `Ahora llegan: ${y(ya)}.` : '', mejoran ? `Mejora${mejoran > 1 ? `n ${mejoran} clases de edificios` : ' una clase de edificio'} que ya tienes.` : '', sig ? `${ya.length ? 'Lo siguiente' : 'Lo primero'}: ${y(sig.eds.slice(0, 3))}, con ${sig.pob} vecinos.` : ''].filter(Boolean).join(' ');
}
export const famaDe = (s: Saber, pool: string) => s.fama?.[pool] ?? 0;

/** Nombre legible de una rama de fama. */
export function nombrePool(pool: string): string {
  if (pool.startsWith('arma:')) return `fama con ${pool.slice(5).replace(/_/g, ' ')}`;
  if (pool.startsWith('armadura:')) return `fama con ${pool.slice(9).replace(/_/g, ' ')} puesta`;
  return { ciudad: 'fama de ciudad', saber: 'fama de saber', ejercito: 'fama de ejército', bestias: 'fama de bestias', mar: 'fama de mar', combate: 'fama de combate', rey: 'fama del Rey' }[pool] ?? 'fama';
}

export interface Ctx { era: number; /** v0.99.286: ya ha llegado a la Era Polar */ polar?: boolean; /** U010: habitantes, para decir cuántos faltan */ pob?: number; puedePagar?: (c: Coste) => boolean; /** v0.99.501 (H069): lo que hay de cada recurso, para decir cuánto falta */ tengo?: (r: string) => number; tieneSaberes?: (s: Partial<Record<IdSaber, number>>) => boolean; tieneMat?: (m: Partial<Record<IdMat, number>>) => boolean }
/** «Faltan 150 de madera y 40 de hierro.» */
export function faltaDe(coste: Coste, tengo?: (r: string) => number): string {
  const l = tengo ? Object.entries(coste).map(([r, v]) => [r, Math.ceil((v as number) - tengo(r))] as const).filter(([, v]) => v > 0).map(([r, v]) => `${v} de ${NOMBRE_RECURSO[r as keyof typeof NOMBRE_RECURSO].toLowerCase()}`) : [];
  return l.length ? `Faltan ${l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0]}.` : 'Faltan recursos.';
}
/** Por qué no se puede aprender (o null si se puede). */
export function motivoNo(s: Saber, id: string, c: Ctx): string | null {
  const n = NODO_S[id]; if (!n) return 'No existe.';
  if (sabido(s, id)) return 'Ya lo sabes.';
  if (n.tipo === 'ed' && n.era === ERA_POLAR) return `Llega en la Era Polar: ${REQUISITO[n.ref as TipoEd]?.hallazgo === 'era_polar' ? 'se abre en cuanto tu pueblo entre en la Era Polar (al llegar al continente helado)' : REQUISITO[n.ref as TipoEd]?.hallazgo === 'forja' ? 'descubre la forja de los Antiguos en las ruinas del continente helado' : 'se abre con lo que logres en el continente helado (reinos del hielo, vuelo polar, princesas del norte)'}.`;
  if (n.tipo === 'ed') { const h = HITOS[HITO_DE[id]]; return h ? `Se abre solo al llegar a ${conFalta(h.pob, c.pob)}, el hito «${h.nombre}»${h.era > 1 ? `, en la ${['', 'Era Tribal', 'Era del Hierro', 'Era del Vapor', 'Era Industrial', 'Era del Éter'][h.era]}` : ''}.` : 'Se abre con la población.'; }
  if (n.sector && !sectorAbierto(s, n.sector)) return `${SECTOR[n.sector].nombre}: ${faltaSector(n.sector).replace(/^S/, 's')}`;
  if (n.padre && NODO_S[n.padre].tipo === 'grupo' && !sabido(s, n.padre)) return motivoNo(s, n.padre, c);
  if (n.padre && !sabido(s, n.padre)) return `Antes aprende «${NODO_S[n.padre].nombre}».`;
  const falta = n.req.filter((r) => NODO_S[r] && !sabido(s, r));
  if (falta.length) return `Antes ${falta.map((r) => NODO_S[r].tipo === 'ed' ? `ten «${NODO_S[r].nombre}» (llega con ${HITOS[HITO_DE[r]] ? conFalta(HITOS[HITO_DE[r]].pob, c.pob).replace(' (', ': ').replace(')', '') : 'la población'})` : `aprende «${NODO_S[r].nombre}»`).join(' y ')}.`;
  if (!eraAbierta(n.era, c)) return `Llega en la ${nombreEra(n.era)}${n.era === ERA_POLAR ? ' (en el continente helado)' : ''}.`;
  normalizar(s);
  if ((s.pd ?? 0) < n.coste) return `Te faltan puntos: tienes ${s.pd ?? 0} de ${n.coste}. Se ganan al subir de nivel.`;
  if (n.recursos && c.puedePagar && !c.puedePagar(n.recursos)) return faltaDe(n.recursos, c.tengo);
  if (n.saberes && c.tieneSaberes && !c.tieneSaberes(n.saberes)) return 'Faltan saberes de las islas del Poniente.';
  if (n.mat && c.tieneMat && !c.tieneMat(n.mat)) return 'Faltan materiales del Confín.';
  return null;
}
/** v0.99.503: lo que falta aprender para llegar a estos puntos, contando los de camino y en orden; `espera`: un edificio o una era que aún no ha llegado. */
export function camino(s: Saber, ids: readonly string[], c: Pick<Ctx, 'era' | 'polar'>): { faltan: string[]; puntos: number; espera: boolean } {
  const v = new Set<string>(), l: string[] = []; let espera = false;
  const mete = (id: string) => { const n = NODO_S[id]; if (!n || v.has(id) || sabido(s, id)) return; v.add(id); if (n.padre) mete(n.padre); n.req.forEach(mete); if (n.tipo === 'ed' || n.tipo === 'sector' || !eraAbierta(n.era, c)) espera = true; if (n.tipo !== 'grupo') l.push(id); };
  ids.forEach(mete); return { faltan: l, puntos: l.reduce((a, id) => a + puntosDe(NODO_S[id]), 0), espera };
}
/** Aprende el punto (gasta los puntos; los recursos los cobra quien llama). */
export function aprender(s: Saber, id: string, c: Ctx): boolean {
  if (motivoNo(s, id, c)) return false;
  const n = NODO_S[id]; s.pd = (s.pd ?? 0) - n.coste; s.ap.push(id); return true;
}

/** Partidas de antes del árbol: se sabe todo lo que ya se tenía (y lo que hay por encima), y un nivel según la era. */
export function migrar(ya: string[], era: number): Saber {
  const s = nuevo(), ap = new Set(s.ap);
  for (const id of ya) if (NODO_S[id]) for (const a of antepasados(id)) ap.add(a);
  s.ap = [...ap];
  ganar(s, 'ciudad', xpPara(1 + era * 6));
  return s;
}
/** Cuántos puntos tiene el árbol y cuántos se saben. */
export const total = () => NODOS_S.length;
/** los que se aprenden de verdad (sin el centro, los sectores ni las ramas) */
export const esReal = (n: NodoS) => n.tipo !== 'raiz' && n.tipo !== 'sector' && n.tipo !== 'grupo';
export const TOTAL_REAL = NODOS_S.filter(esReal).length;
hitos.de = (t) => HITOS[HITO_DE['ed:' + t]];
