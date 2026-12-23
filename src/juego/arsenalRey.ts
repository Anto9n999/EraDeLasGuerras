// v0.99.64 — ARSENAL DEL REY (idea del usuario): más de 100 armas y armaduras para el Rey, de distintas RAREZAS y
// MATERIALES. 8 tipos de arma × 7 materiales (56) + 6 tipos de armadura × 7 materiales (42) + 10 piezas únicas míticas
// que solo sueltan los jefes de mar (5 piratas legendarios y 5 almirantes) = 108.
// · Común, poco común y rara: se forjan en el panel del Rey (nivel + recursos).
// · Épica y legendaria: solo salen en cofres (más cuanto mejor es el cofre).
// · Mítica: la pieza única de cada jefe de mar.
// Usa los huecos de siempre (heroes.ts EQUIPO): arma y armadura. Lógica pura.
import type { Coste } from './economia';
import { acortar, PIEZAS_GUERRA, MATS_GUERRA, TIPOS_GUERRA, TIPOS_ARM, type Golpe, type EfectoArma, type TipoDano } from './armasGuerra';
import type { Materiales } from './confin';
import { PIEZAS_FUSION, type Receta } from './fusiones';
import { MINERALES } from './minerales';
import { ARMADURAS_ZONA } from './armadurasZona';
import { PIEZAS_Z5 } from './armasZ5';
import { ARMAS_JEFE } from './jefesBioma';

export type IdTipoArma = 'espada' | 'hacha' | 'maza' | 'lanza' | 'sable' | 'martillo' | 'arco' | 'mosquete';
export type IdTipoArmadura = 'gambeson' | 'cota' | 'escamas' | 'brigantina' | 'coraza' | 'placas';
export type IdMaterial = 'bronce' | 'hierro' | 'acero' | 'laton' | 'hueso' | 'cristal' | 'eter';
export const RAREZAS_ARS = ['Común', 'Poco común', 'Rara', 'Épica', 'Legendaria', 'Mítica'] as const;
export const COLOR_RAREZA_ARS = ['#d8d0c0', '#7fd07a', '#5fa8ff', '#c070ff', '#f2c230', '#ff6a4a'];

export const TIPOS_ARMA: Record<IdTipoArma, { nombre: string; ataque: number; vel?: number; desc: string }> = {
  espada: { nombre: 'Espada', ataque: 4, desc: 'equilibrada' },
  hacha: { nombre: 'Hacha', ataque: 5, vel: -0.02, desc: 'golpe pesado' },
  maza: { nombre: 'Maza', ataque: 5, vel: -0.03, desc: 'aplasta armaduras' },
  lanza: { nombre: 'Lanza', ataque: 4, vel: 0.02, desc: 'larga y ágil' },
  sable: { nombre: 'Sable', ataque: 3, vel: 0.06, desc: 'ligero: el Rey corre más' },
  martillo: { nombre: 'Martillo de guerra', ataque: 6, vel: -0.05, desc: 'el que más pega, pero pesa' },
  arco: { nombre: 'Arco', ataque: 3, vel: 0.04, desc: 'ligero y certero' },
  mosquete: { nombre: 'Mosquete', ataque: 5, desc: 'pólvora y vapor' },
};
export const TIPOS_ARMADURA: Record<IdTipoArmadura, { nombre: string; vida: number; vel?: number; desc: string }> = {
  gambeson: { nombre: 'Gambesón', vida: 20, vel: 0.04, desc: 'acolchado y ligero' },
  cota: { nombre: 'Cota', vida: 30, vel: 0.01, desc: 'malla flexible' },
  escamas: { nombre: 'Loriga de escamas', vida: 36, desc: 'escamas solapadas' },
  brigantina: { nombre: 'Brigantina', vida: 40, desc: 'placas remachadas en cuero' },
  coraza: { nombre: 'Coraza', vida: 46, vel: -0.02, desc: 'pecho y espalda' },
  placas: { nombre: 'Armadura de placas', vida: 56, vel: -0.05, desc: 'la más dura y la más pesada' },
};
export const MATERIALES_ARS: Record<IdMaterial, { nombre: string; de: string; rareza: number; mult: number; nivel: number; color: string; luz: string; coste: Coste }> = {
  bronce: { nombre: 'Bronce', de: 'de bronce', rareza: 0, mult: 1, nivel: 1, color: '#b8803a', luz: '#e8b060', coste: { hierro: 30, oro: 40 } },
  hierro: { nombre: 'Hierro', de: 'de hierro', rareza: 1, mult: 1.5, nivel: 3, color: '#6a707c', luz: '#9aa0aa', coste: { hierro: 70, oro: 90 } },
  acero: { nombre: 'Acero', de: 'de acero', rareza: 2, mult: 2.1, nivel: 6, color: '#8a96a8', luz: '#d0d8e4', coste: { acero: 50, hierro: 60, oro: 220 } },
  laton: { nombre: 'Latón', de: 'de latón', rareza: 3, mult: 2.7, nivel: 9, color: '#c8902c', luz: '#f2c230', coste: {} },
  hueso: { nombre: 'Hueso de dragón', de: 'de hueso de dragón', rareza: 3, mult: 3, nivel: 11, color: '#e0d8c0', luz: '#fff8e0', coste: {} },
  cristal: { nombre: 'Cristal arcano', de: 'de cristal arcano', rareza: 4, mult: 3.6, nivel: 13, color: '#8a6aff', luz: '#d0c0ff', coste: {} },
  eter: { nombre: 'Éter', de: 'de éter', rareza: 4, mult: 4.2, nivel: 15, color: '#5fc8f0', luz: '#c8f4ff', coste: {} },
};
export interface PiezaRey { id: string; hueco: 'arma' | 'armadura'; nombre: string; desc: string; nivel: number; coste: Coste; ataque?: number; vida?: number; vel?: number; rareza: number; material: string; tipo: string; soloBotin: boolean; unica?: string;
  /** v0.99.65 (armasGuerra.ts): materiales del Confín, tier, forma del golpe, efectos, resistencias y espinas */
  mat?: Materiales; tier?: number; golpe?: Golpe; efectos?: EfectoArma[]; resist?: Partial<Record<TipoDano, number>>; espinas?: number;
  /** v0.99.67 (fusiones.ts): receta de fusión (minerales + madera de una especie + trofeos de un animal) */
  receta?: Receta; madera?: number;
  /** v0.99.72: era mínima del reino para forjarla */ era?: number;
  /** v0.99.222: zona del mundo a la que tiene que haber llegado el Rey (2 Poniente, 3 Tierras Reinadas, 4 Norte) */ zona?: number;
  /** v0.99.323: minerales de las cuevas de la Z5 que gasta (id de mineral → cantidad) */ z5?: Record<string, number>;
  /** v0.99.345: minerales del inventario del Rey (minerales.ts, exclusivos de zona incluidos) que gasta */ mins?: Record<string, number> }

const ORDEN_MAT = Object.keys(MATERIALES_ARS) as IdMaterial[];
const r2 = (v: number) => Math.round(v * 100) / 100;
function generar(): PiezaRey[] {
  const out: PiezaRey[] = [];
  for (const m of ORDEN_MAT) {
    const M = MATERIALES_ARS[m], solo = M.rareza >= 3;
    for (const [t, d] of Object.entries(TIPOS_ARMA) as [IdTipoArma, typeof TIPOS_ARMA[IdTipoArma]][]) {
      const ataque = Math.round(d.ataque * M.mult), vel = d.vel ? r2(d.vel) : undefined;
      out.push({ id: `ra_${t}_${m}`, hueco: 'arma', nombre: `${d.nombre} ${M.de}`, desc: `+${ataque} de ataque${vel ? ` · ${vel > 0 ? '+' : ''}${Math.round(vel * 100)} % velocidad` : ''} · ${d.desc}`, nivel: M.nivel, coste: M.coste, ataque, vel, rareza: M.rareza, material: m, tipo: t, soloBotin: solo });
    }
    for (const [t, d] of Object.entries(TIPOS_ARMADURA) as [IdTipoArmadura, typeof TIPOS_ARMADURA[IdTipoArmadura]][]) {
      const vida = Math.round(d.vida * M.mult), vel = d.vel ? r2(d.vel) : undefined;
      out.push({ id: `ra_${t}_${m}`, hueco: 'armadura', nombre: `${d.nombre} ${M.de}`, desc: `+${vida} de vida${vel ? ` · ${vel > 0 ? '+' : ''}${Math.round(vel * 100)} % velocidad` : ''} · ${d.desc}`, nivel: M.nivel, coste: M.coste, vida, vel, rareza: M.rareza, material: m, tipo: t, soloBotin: solo });
    }
  }
  return out;
}
/** Las 10 piezas míticas de los jefes de mar (barcosEnemigos.ts JEFES_MAR). */
export const UNICAS: PiezaRey[] = [
  // v0.99.377: premios de las sagas (sagasDatos.ts)
  { id: 'ru_sable_sin_puerto', hueco: 'arma', nombre: 'Sable de la Sin Puerto', desc: '+52 de ataque · +14 % velocidad · el de Isaura Malamar, ligero como su barco', nivel: 1, coste: {}, ataque: 52, vel: 0.14, rareza: 5, material: 'acero', tipo: 'sable', soloBotin: true, unica: 'saga_mar' },
  { id: 'ru_capa_nadie', hueco: 'armadura', nombre: 'Capa de Nadie', desc: '+340 de vida · +12 % velocidad · tejida por quien no sale en los mapas', nivel: 1, coste: {}, vida: 340, vel: 0.12, rareza: 5, material: 'cristal', tipo: 'cota', soloBotin: true, unica: 'saga_hielo' },
  { id: 'ru_armadura_vacia', hueco: 'armadura', nombre: 'Armadura Vacía', desc: '+520 de vida · −3 % velocidad · la del Emperador Topo, con su ratón dentro', nivel: 1, coste: {}, vida: 520, vel: -0.03, rareza: 5, material: 'laton', tipo: 'placas', soloBotin: true, unica: 'saga_topo' },
  { id: 'ru_espada_primer_rey', hueco: 'arma', nombre: 'Espada del Primer Rey', desc: '+70 de ataque · +8 % velocidad · la del rey que no quiso morir', nivel: 1, coste: {}, ataque: 70, vel: 0.08, rareza: 5, material: 'eter', tipo: 'espada', soloBotin: true, unica: 'primer_rey' }, // v0.99.361
  { id: 'ru_alfanje_sal', hueco: 'arma', nombre: 'Alfanje de la Reina de la Sal', desc: '+24 de ataque · +8 % velocidad · nunca se oxida', nivel: 1, coste: {}, ataque: 24, vel: 0.08, rareza: 5, material: 'acero', tipo: 'sable', soloBotin: true, unica: 'sal' },
  { id: 'ru_tridente_coral', hueco: 'arma', nombre: 'Tridente de Coral Sangriento', desc: '+28 de ataque · +4 % velocidad', nivel: 1, coste: {}, ataque: 28, vel: 0.04, rareza: 5, material: 'hueso', tipo: 'lanza', soloBotin: true, unica: 'coral' },
  { id: 'ru_hacha_kraken', hueco: 'arma', nombre: 'Hacha de las Mil Ventosas', desc: '+34 de ataque', nivel: 1, coste: {}, ataque: 34, rareza: 5, material: 'hueso', tipo: 'hacha', soloBotin: true, unica: 'kraken' },
  { id: 'ru_pistola_negra', hueco: 'arma', nombre: 'Trabuco de Velas Negras', desc: '+30 de ataque · +10 % velocidad', nivel: 1, coste: {}, ataque: 30, vel: 0.1, rareza: 5, material: 'acero', tipo: 'mosquete', soloBotin: true, unica: 'negra' },
  { id: 'ru_espada_eter', hueco: 'arma', nombre: 'Espada del Capitán Tormenta', desc: '+40 de ataque · +6 % velocidad', nivel: 1, coste: {}, ataque: 40, vel: 0.06, rareza: 5, material: 'eter', tipo: 'espada', soloBotin: true, unica: 'eter' },
  { id: 'ru_coraza_laton', hueco: 'armadura', nombre: 'Blindaje del Almirante Fundición', desc: '+300 de vida · −4 % velocidad', nivel: 1, coste: {}, vida: 300, vel: -0.04, rareza: 5, material: 'laton', tipo: 'placas', soloBotin: true, unica: 'z3_laton' },
  { id: 'ru_manto_eter', hueco: 'armadura', nombre: 'Manto de Válvulas del Cónclave', desc: '+220 de vida · +8 % velocidad', nivel: 1, coste: {}, vida: 220, vel: 0.08, rareza: 5, material: 'cristal', tipo: 'cota', soloBotin: true, unica: 'z3_eter' },
  { id: 'ru_peto_brea', hueco: 'armadura', nombre: 'Peto Embreado del Almirante Hervor', desc: '+260 de vida', nivel: 1, coste: {}, vida: 260, rareza: 5, material: 'hierro', tipo: 'brigantina', soloBotin: true, unica: 'z3_brea' },
  { id: 'ru_escamas_ceniza', hueco: 'armadura', nombre: 'Escamas de Lava de la Almiranta Ascua', desc: '+250 de vida · +4 % velocidad', nivel: 1, coste: {}, vida: 250, vel: 0.04, rareza: 5, material: 'hueso', tipo: 'escamas', soloBotin: true, unica: 'z3_ceniza' },
  { id: 'ru_placas_corona', hueco: 'armadura', nombre: 'Armadura del Gran Almirante de la Corona', desc: '+360 de vida', nivel: 1, coste: {}, vida: 360, rareza: 5, material: 'eter', tipo: 'placas', soloBotin: true, unica: 'z3_corona' },
];
/** v0.99.222: ARMAS DE EFECTO (pedido del usuario): cada una lleva su efecto (quemar, veneno, sangrado, congelar,
 *  aturdir, descarga). Se forjan a partir de la Z2; cuanto mejores, más lejos tiene que haber llegado el Rey. */
const NOMBRE_EF_ARMA: Record<string, string> = { quemadura: 'quema', veneno: 'envenena', sangrado: 'hace sangrar', congelar: 'congela', aturdir: 'aturde', rayo: 'descarga en cadena' };
const EF_ARMAS: [EfectoArma, IdTipoArma, [string, string, string]][] = [
  ['quemadura', 'espada', ['Espada de brasas', 'Hoja del volcán', 'Filo de la caldera boreal']],
  ['veneno', 'sable', ['Sable de la ciénaga', 'Colmillo de basilisco', 'Aguijón de la turbera helada']],
  ['sangrado', 'hacha', ['Hacha dentada', 'Desgarradora de las Reinadas', 'Hacha de colmillo de mamut']],
  ['congelar', 'lanza', ['Lanza de escarcha', 'Pica del glaciar', 'Lanza de la aurora']],
  ['aturdir', 'maza', ['Maza rompecráneos', 'Maza del trueno sordo', 'Maza de hierro meteórico']],
  ['rayo', 'martillo', ['Martillo de chispas', 'Martillo tesla', 'Martillo de la tormenta polar']],
];
const TIER_EF = [
  { zona: 2, mult: 2.4, nivel: 7, rareza: 3, material: 'acero', coste: { acero: 60, hierro: 80, oro: 400 } },
  { zona: 3, mult: 3.4, nivel: 12, rareza: 4, material: 'hueso', coste: { acero: 120, hierro: 100, oro: 900 } },
  { zona: 4, mult: 4.6, nivel: 16, rareza: 5, material: 'eter', coste: { acero: 200, eter: 80, oro: 1600 } },
];
const ZONA_NOMBRE = ['', '', 'el Mar del Poniente (Z2)', 'las Tierras Reinadas (Z3)', 'el Norte helado (Z4)'];
export const PIEZAS_EFECTO: PiezaRey[] = EF_ARMAS.flatMap(([ef, tipo, nombres]) => TIER_EF.map((t, i) => {
  const d = TIPOS_ARMA[tipo], ataque = Math.round(d.ataque * t.mult);
  return { id: `re_${ef}_${i + 1}`, hueco: 'arma' as const, nombre: nombres[i], desc: `+${ataque} de ataque · ${NOMBRE_EF_ARMA[ef]} · se forja tras llegar a ${ZONA_NOMBRE[t.zona]}`, nivel: t.nivel, coste: t.coste, ataque, vel: d.vel, rareza: t.rareza, material: t.material, tipo, soloBotin: false, efectos: [ef], zona: t.zona };
}));
/** v0.99.323: armas y armaduras de la Era Subterránea (minerales de las cuevas). */
const PIEZAS_CUEVA: PiezaRey[] = PIEZAS_Z5.map((p) => ({ ...p, soloBotin: false, zona: 4 }));
export const PIEZAS_REY: PiezaRey[] = [...generar(), ...UNICAS, ...PIEZAS_EFECTO, ...PIEZAS_GUERRA, ...PIEZAS_FUSION, ...PIEZAS_CUEVA, ...ARMADURAS_ZONA, ...ARMAS_JEFE]; // v0.99.65: + 400 de la armería de guerra
/** Nombre de cada tipo (para agrupar el arsenal). */
export function nombreTipo(t: string): string {
  return (TIPOS_ARMA as Record<string, { nombre: string }>)[t]?.nombre ?? (TIPOS_ARMADURA as Record<string, { nombre: string }>)[t]?.nombre ?? (TIPOS_GUERRA as Record<string, { nombre: string }>)[t]?.nombre ?? (TIPOS_ARM as Record<string, { nombre: string }>)[t]?.nombre ?? t;
}
export function descTipo(t: string): string {
  return (TIPOS_GUERRA as Record<string, { desc: string }>)[t]?.desc ?? (TIPOS_ARM as Record<string, { desc: string }>)[t]?.desc ?? (TIPOS_ARMA as Record<string, { desc: string }>)[t]?.desc ?? (TIPOS_ARMADURA as Record<string, { desc: string }>)[t]?.desc ?? '';
}
/** Color y brillo del material de una pieza (de las 108 de antes o de las 400 de guerra). */
export const colorMat = (m: string) => (MATERIALES_ARS as Record<string, { color: string; luz: string }>)[m] ?? MATS_GUERRA[m as keyof typeof MATS_GUERRA] ?? { color: MINERALES[m]?.color ?? '#888', luz: '#ffffff' };
export const PIEZA_REY: Record<string, PiezaRey> = Object.fromEntries(PIEZAS_REY.map((p) => [p.id, p]));
// v0.99.414 (pedido del usuario): las armas de mano llegaban demasiado lejos y barrían demasiado. Aquí se encogen todas a la vez;
// las que disparan se quedan como estaban y las diferencias entre unas y otras se conservan.
for (const p of PIEZAS_REY) if (p.golpe && p.golpe.forma !== 'disparo') p.golpe = acortar(p.golpe);
export const esPiezaRey = (id: string) => id in PIEZA_REY;
export const unicaDe = (jefe: string) => UNICAS.find((u) => u.unica === jefe) ?? null;

/** ¿Sale una pieza en un cofre? Rareza del cofre 0-3 (diario.ts): cuanto mejor, más probable y mejor la pieza. */
export function piezaDeCofre(rarezaCofre: number, tiene: string[], azar: () => number = Math.random): PiezaRey | null {
  const prob = [0.12, 0.25, 0.45, 0.7][rarezaCofre] ?? 0;
  if (azar() >= prob) return null;
  const rz = Math.min(4, rarezaCofre + 1 + (azar() < 0.2 ? 1 : 0)); // común-poco común en cofres comunes… legendaria en los legendarios
  const l = PIEZAS_REY.filter((p) => p.rareza === rz && !p.unica && !p.era && !tiene.includes(p.id)); // v0.99.72: las de era (cañón de vapor, varas de éter…) solo se forjan
  return l.length ? l[Math.floor(azar() * l.length)] : null;
}
