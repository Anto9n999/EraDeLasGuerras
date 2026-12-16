// v0.99.67 — ARMAS DE FUSIÓN (idea del usuario): cada tipo de arma de guerra tiene 8 variantes FORJADAS FUNDIENDO
// varias cosas a la vez:
// · una ALEACIÓN de dos minerales concretos (de los 100 que se pican en el mapa): su tier marca el daño y cada uno
//   puede dar un efecto (el azufre y el cinabrio queman, el cristal de hielo congela, la plata bendice, la piedra de
//   tormenta electrocuta, la piedra de sangre roba vida…);
// · MADERA DE UN ÁRBOL CONCRETO (de las 100 especies del mapa) para el mango o el asta: la de pino o abeto es ligera
//   (golpea más rápido), la de baobab o acacia es pesada (pega más y empuja), la de sauce o palmera es flexible (llega
//   más lejos), la de los árboles de engranajes es un mecanismo, la de cristal congela, la de los hongos envenena…;
// · una PIEZA DE UN ANIMAL concreto cazado (colmillo, pluma, escama o ala): el colmillo hace sangrar, la pluma aligera,
//   la escama empuja y el ala de insecto envenena.
// Entre las 240 piden los 100 minerales, las 100 maderas y todos los animales de caza. Lógica pura.
import { TIPOS_GUERRA, NOMBRE_EFECTO, type IdTipoGuerra, type Golpe, type EfectoArma } from './armasGuerra';
import { MINERALES, minerales } from './minerales';
import { ESPECIES, N_ESPECIES_BASE, type Forma } from '../mundo/arboles';
import { FAUNA, IDS_FAUNA, ANIMALES_GRANJA, type IdFauna, type Categoria } from './fauna';
import { trofeosDe } from './armeria';
import type { Coste } from './economia';
import type { Materiales } from './confin';

export const VARIANTES = 8;

/** Lo que pide una pieza de fusión además de los recursos: minerales, madera de una especie y trofeos de un animal. */
export interface Receta { minerales: [string, number][]; madera: [number, number]; fauna: [IdFauna, number] }

/** Efecto que da cada mineral (por su nombre), si da alguno. */
const ELEMENTO: [RegExp, EfectoArma][] = [
  [/azufre|cinabrio|fuego|solar|draconita|volcan|rubi|granate|ambar|hematita/, 'quemadura'],
  [/hielo|aguamarina|zafiro|lunar|sirena|leviatan|turquesa|cuarzo/, 'congelar'],
  [/tormenta|cobre|magnetita|electr|estrella|estelar|meteorito|eter|vena/, 'rayo'],
  [/plomo|antimonio|uranio|malaquita|abisal|vacio|sombra|turba|cobalto/, 'veneno'],
  [/sangre|titan|corazon|alma|jaspe/, 'robo'],
  [/plata|luz|dios|platino|paladio|rodio|filosofal|perla|yeso|sal_gema/, 'bendito'],
  [/diamante|obsidiana|silex|tungsteno|adamant|cristal|esmeralda|iridio/, 'critico'],
  [/granito|montana|golem|hierro|niquel|cromo|titanio|pizarra|caliza|grafito/, 'aturdir'],
  [/mithril|orichalco|vanadio|manganeso|zinc|estano|bauxita|mica|arcilla|arena|lignito|carbon|calcopirita|amatista|topacio|oro|jade|lapis|coral|opalo|electro|onice|hueso|escama|temporal|raiz|semilla|eternium|primigenio|ambar_viviente|fragmento|piedra_del_alma|gema/, 'perforar'],
];
export const efectoMineral = (id: string): EfectoArma | undefined => ELEMENTO.find(([r]) => r.test(id))?.[1];

/** Cómo cambia el golpe la madera de cada forma de árbol. */
interface Madera { rasgo: string; mult?: number; cd?: number; alcance?: number; empuje?: number; vel?: number; efecto?: EfectoArma }
export const MADERA: Record<Forma, Madera> = {
  pino: { rasgo: 'ligera: golpea más rápido', cd: 0.9, vel: 0.02 },
  abeto: { rasgo: 'ligera: golpea más rápido', cd: 0.9, vel: 0.02 },
  cipres: { rasgo: 'recta y ligera', cd: 0.92, alcance: 1.05 },
  alamo: { rasgo: 'recta y larga: más alcance', alcance: 1.08 },
  redondo: { rasgo: 'equilibrada: algo más de daño', mult: 1.06 },
  frutal: { rasgo: 'dura y equilibrada', mult: 1.06 },
  paraguas: { rasgo: 'firme', mult: 1.04, empuje: 0.1 },
  baobab: { rasgo: 'PESADA: pega más fuerte y empuja, pero más lenta', mult: 1.18, cd: 1.12, empuje: 0.25 },
  acacia: { rasgo: 'pesada y espinosa: hace sangrar', mult: 1.1, cd: 1.06, efecto: 'sangrado' },
  sauce: { rasgo: 'FLEXIBLE: llega más lejos', alcance: 1.14 },
  palmera: { rasgo: 'flexible: más alcance', alcance: 1.1 },
  mangle: { rasgo: 'flexible y resistente al agua', alcance: 1.08, empuje: 0.1 },
  seco: { rasgo: 'reseca y dura: críticos', efecto: 'critico' },
  helecho: { rasgo: 'liviana: rapidísima', cd: 0.84 },
  hongo: { rasgo: 'de hongo: envenena', efecto: 'veneno' },
  cristal: { rasgo: 'de cristal: congela y pega más', mult: 1.1, efecto: 'congelar' },
  engranaje: { rasgo: 'con MECANISMO de engranajes: golpea mucho más rápido', cd: 0.8 },
};

/** Qué pieza da cada clase de animal y qué hace. */
const PARTE: Partial<Record<Categoria, { nombre: string; rasgo: string; efecto?: EfectoArma; vel?: number; alcance?: number }>> = {
  mamifero: { nombre: 'colmillo', rasgo: 'el colmillo hace sangrar', efecto: 'sangrado' },
  ave: { nombre: 'pluma', rasgo: 'las plumas la aligeran', vel: 0.03, alcance: 1.04 },
  reptil: { nombre: 'escama', rasgo: 'la escama la hace contundente: empuja', efecto: 'retroceso' },
  marino: { nombre: 'escama', rasgo: 'la escama marina la hace contundente: empuja', efecto: 'retroceso' },
  insecto: { nombre: 'ala', rasgo: 'el ala de insecto envenena', efecto: 'veneno' },
};
export const parteDe = (f: IdFauna) => PARTE[FAUNA[f].cat];
export const CAZABLES = IDS_FAUNA.filter((id) => !ANIMALES_GRANJA.includes(id) && FAUNA[id].caza && PARTE[FAUNA[id].cat]).sort((a, b) => FAUNA[b].peso - FAUNA[a].peso);

export interface PiezaFusion {
  id: string; hueco: 'arma'; nombre: string; desc: string; nivel: number; coste: Coste; mat?: Materiales; ataque: number; vel?: number;
  rareza: number; tier: number; material: string; tipo: IdTipoGuerra; golpe: Golpe; efectos: EfectoArma[]; soloBotin: false; receta: Receta; madera: number; era?: number;
}
const r2 = (v: number) => Math.round(v * 100) / 100;
const RAREZA = [0, 1, 1, 2, 2, 3, 4, 4];
const T1 = [0, 1, 3, 4, 5, 6, 8, 9], T2 = [0, 0, 2, 3, 4, 5, 7, 8];
const CONFIN: (Materiales | undefined)[] = [undefined, undefined, undefined, undefined, { brea: 2 }, { ascua: 3 }, { ascua: 3, cristal: 2 }, { sello: 1, cristal: 3, eter: 2 }];

function generar(): PiezaFusion[] {
  const out: PiezaFusion[] = [], tipos = Object.keys(TIPOS_GUERRA) as IdTipoGuerra[], banda = Math.ceil(CAZABLES.length / VARIANTES);
  tipos.forEach((t, ti) => {
    const d = TIPOS_GUERRA[t];
    for (let k = 0; k < VARIANTES; k++) {
      const l1 = minerales(T1[k]), l2 = minerales(T2[k]);
      let m1 = l1[(ti + k * 3) % l1.length], m2 = l2[(ti * 7 + k + 5) % l2.length];
      if (m1 === m2) m2 = l2[(ti * 7 + k + 6) % l2.length];
      const madera = (ti * VARIANTES + k * 37) % N_ESPECIES_BASE, E = ESPECIES[madera], W = MADERA[E.forma];
      const f = CAZABLES[Math.min(CAZABLES.length - 1, k * banda + (ti % banda))], P = parteDe(f)!;
      const tm = (MINERALES[m1].tier + MINERALES[m2].tier) / 2, mult = (1.1 + tm * 0.42) * (W.mult ?? 1);
      const ataque = Math.round(d.base * mult);
      const golpe: Golpe = { ...d.g, cd: r2(d.g.cd * (W.cd ?? 1)), alcance: r2(d.g.alcance * (W.alcance ?? 1) * (P.alcance ?? 1)), empuje: r2(d.g.empuje + (W.empuje ?? 0)) };
      const efectos = [...new Set([d.g.efecto, efectoMineral(m1), efectoMineral(m2), W.efecto, P.efecto].filter(Boolean) as EfectoArma[])].slice(0, 4);
      const vel = r2((d.vel ?? 0) + (W.vel ?? 0) + (P.vel ?? 0)) || undefined;
      const n = 1 + Math.floor(k / 2);
      const receta: Receta = { minerales: [[m1, n], [m2, n]], madera: [madera, 2 + k], fauna: [f, trofeosDe(f)] };
      const coste: Coste = { oro: 80 + k * 140, madera: 20 + k * 15, ...(k >= 2 ? { hierro: 20 + k * 15 } : {}), ...(k >= 4 ? { laton: 15 + k * 12 } : {}), ...(k >= 6 ? { eter: 30 + k * 10 } : {}) };
      const asta = d.g.forma === 'lanza' || d.g.forma === 'guadana' || t === 'pica' || t === 'alabarda' || t === 'tridente' ? 'asta' : d.g.forma === 'disparo' ? 'culata' : 'mango';
      const n1 = MINERALES[m1].nombre.toLowerCase(), n2 = MINERALES[m2].nombre.toLowerCase();
      out.push({
        id: `fx_${t}_${k}`, hueco: 'arma', nombre: `${d.nombre} de ${n1} y ${n2}`, nivel: 2 + Math.round((k * 18) / (VARIANTES - 1)), coste, mat: CONFIN[k],
        ataque, vel, rareza: RAREZA[k], tier: Math.round(tm), material: m1, tipo: t, golpe, efectos, soloBotin: false, receta, madera, era: d.era,
        desc: `FUSIÓN · +${ataque} de ataque · aleación de ${n1} y ${n2} · ${asta} de ${E.nombre.toLowerCase()} (${W.rasgo}) · ${P.nombre} de ${FAUNA[f].nombre.toLowerCase()} (${P.rasgo}) · ${d.desc}${efectos.length ? ` · ${efectos.map((e) => NOMBRE_EFECTO[e]).join(', ')}` : ''}`,
      });
    }
  });
  return out;
}
export const PIEZAS_FUSION: PiezaFusion[] = generar();

/** Lo que tiene el jugador para fundir. */
export interface Almacen { mineral: (id: string) => number; madera: (especie: number) => number; trofeos: (f: IdFauna) => number }
/** Lo que falta de la receta (vacío = se puede fundir). */
export function faltaReceta(r: Receta, a: Almacen): string[] {
  const out: string[] = [];
  for (const [m, n] of r.minerales) if (a.mineral(m) < n) out.push(`${MINERALES[m].nombre} ${a.mineral(m)}/${n}`);
  if (a.madera(r.madera[0]) < r.madera[1]) out.push(`madera de ${ESPECIES[r.madera[0]].nombre.toLowerCase()} ${a.madera(r.madera[0])}/${r.madera[1]}`);
  const [f, n] = r.fauna;
  if (a.trofeos(f) < n) out.push(`${parteDe(f)!.nombre} de ${FAUNA[f].nombre.toLowerCase()} ${a.trofeos(f)}/${n}`);
  return out;
}
/** Texto de la receta completa. */
export const textoReceta = (r: Receta) => `${r.minerales.map(([m, n]) => `${n} ${MINERALES[m].nombre.toLowerCase()}`).join(' + ')} + ${r.madera[1]} madera de ${ESPECIES[r.madera[0]].nombre.toLowerCase()} + ${r.fauna[1]} ${parteDe(r.fauna[0])!.nombre} de ${FAUNA[r.fauna[0]].nombre.toLowerCase()}`;
