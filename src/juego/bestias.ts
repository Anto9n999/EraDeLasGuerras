// Bestiario y domesticación: especies, nidos por bioma, el establo del jugador (criadero), la incubadora y las crías.
// Funciones puras (sin DOM). El combate contra las bestias salvajes y la captura viven en combate.ts.
import { COME } from './racion';
import { azar, T, ampliarTerreno, ALTO, SEMILLA } from '../mundo/mundo';
import type { Economia } from './economia';
import { activo, eraDe, efectosClases } from './economia';
import { plazasExtraCriaderoEra, ritmoIncubadoraEra, valorEra } from './mejorasEra';
import * as TC from './tecnologia';
import type { Voz } from './fauna';

import * as BD from './bardas';
import { FICHAS_ZONA, ESPECIES_ZONA, type EspecieZona } from './bestiasZona';
import { pilaresEn as M_pilaresEn } from '../mundo/mundo';
export type EspecieBase = 'raptor' | 'basilisco' | 'iguana' | 'triceratops' | 'pterodactilo';
/** v1.1: dinosaurios, lagartos, dragones y míticos nuevos (el mapa mental ya no tiene bestias sin hacer). */
export type EspecieNueva = 'trex' | 'estegosaurio' | 'braquiosaurio' | 'espinosaurio' | 'camaleon' | 'varano_gigante'
  | 'wyvern_cresta' | 'dragon_fuego' | 'dragon_hielo' | 'dragon_marino' | 'dragon_tormenta'
  | 'grifo' | 'hidra' | 'fenix' | 'manticora' | 'quimera' | 'llama_llamas'
  | EspecieZona; // v0.99.297: 20 aves de los pilares (Z2) y 16 dragones de la grieta (Z3)
export type Especie = EspecieBase | EspecieNueva;
export const ESPECIES_BASE: EspecieBase[] = ['raptor', 'basilisco', 'iguana', 'triceratops', 'pterodactilo'];
export const ESPECIES_NUEVAS: EspecieNueva[] = ['trex', 'estegosaurio', 'braquiosaurio', 'espinosaurio', 'camaleon', 'varano_gigante',
  'wyvern_cresta', 'dragon_fuego', 'dragon_hielo', 'dragon_marino', 'dragon_tormenta', 'grifo', 'hidra', 'fenix', 'manticora', 'quimera', 'llama_llamas', ...ESPECIES_ZONA];
export const ESPECIES: Especie[] = [...ESPECIES_BASE, ...ESPECIES_NUEVAS];
export type Familia = 'lagarto' | 'dinosaurio' | 'dragon' | 'mitico';


export interface DefEsp {
  nombre: string; plural: string; bioma: string; terreno: number[];
  /** v0.99.64: no anida ni sale en las zonas de aparición (solo en su guarida: ver guaridaLlama) */
  sinNido?: boolean;
  /** Probabilidad base de que la captura salga bien (bestia común). */
  captura: number;
  /** Cuántas bestias guardan un nido de nivel n: base + n. */
  manada: number;
  /** v1.1: peso al elegir qué especie anida en un terreno (las comunes 10; dragones y míticos casi 1). */
  peso: number;
  /** Máximo de bestias que guardan un nido (por defecto, manada + nivel del nido). */
  guardianes?: number;
  familia: Familia;
  /** Voz (sonido) de la especie. */
  voz: Voz;
  /** Como montura del Rey: multiplicador de velocidad, vida y ataque extra, y terrenos donde no se frena. */
  montura: { vel: number; vida: number; ataque: number; sinFreno: number[]; desc: string; vuela?: boolean };
  /** v0.99.297: demasiado pequeña para montarla (mascota y vigía) */
  noMontable?: boolean;
  tropa: string;
}
const TODO_TERRENO = [T.ARENA, T.PRADERA, T.BOSQUE, T.SELVA, T.COLINA, T.MONTANA, T.DESIERTO, T.SABANA, T.TUNDRA, T.CIENAGA, T.VOLCAN, T.RIO];
/** v0.99.297: las bestias de zona salen de la tabla de bestiasZona.ts */
const DEFE_ZONA = Object.fromEntries(FICHAS_ZONA.map((f) => [f.id, {
  nombre: f.nombre, plural: f.plural, bioma: f.grupo === 'ave' ? 'pilares del Poniente' : 'grieta de dragones', terreno: f.terreno ?? [], captura: f.captura, manada: 0, peso: f.peso,
  guardianes: f.rol === 'pequena' ? 0 : 1, familia: f.grupo === 'dragon' ? 'dragon' : 'mitico', voz: f.voz,
  montura: f.monta ? { vel: f.monta[0], vida: f.monta[1], ataque: f.monta[2], sinFreno: f.vuela ? TODO_TERRENO : [T.GRIETA_DRAGONES, T.CENIZA, T.CANON, T.VOLCAN, T.CHATARRAL], desc: f.desc, vuela: f.vuela }
    : { vel: 1, vida: 0, ataque: 0, sinFreno: [], desc: 'Demasiado pequeña para montarla.' },
  noMontable: !f.monta || undefined, tropa: f.desc,
} as DefEsp])) as Record<EspecieZona, DefEsp>;
export const DEFE: Record<Especie, DefEsp> = {
  ...DEFE_ZONA,
  raptor: {
    nombre: 'Raptor', plural: 'raptores', bioma: 'pradera', terreno: [T.PRADERA], captura: 0.8, manada: 1, peso: 10, familia: 'lagarto', voz: 'chillido',
    montura: { vel: 1.6, vida: 20, ataque: 2, sinFreno: [], desc: 'La montura más rápida en llano.' },
    tropa: 'Rápido y mordedor. Va bien contra tropas a distancia.',
  },
  basilisco: {
    nombre: 'Basilisco', plural: 'basiliscos', bioma: 'desierto', terreno: [T.DESIERTO], captura: 0.65, manada: 1, peso: 10, familia: 'lagarto', voz: 'siseo',
    montura: { vel: 1.3, vida: 30, ataque: 5, sinFreno: [T.DESIERTO, T.ARENA, T.VOLCAN], desc: 'Veneno: el Rey pega más fuerte. No se frena en arena ni tierra volcánica.' },
    tropa: 'Escupe veneno a distancia.',
  },
  iguana: {
    nombre: 'Iguana gigante', plural: 'iguanas gigantes', bioma: 'selva', terreno: [T.SELVA], captura: 0.7, manada: 1, peso: 10, familia: 'lagarto', voz: 'siseo',
    montura: { vel: 1.25, vida: 55, ataque: 3, sinFreno: [T.SELVA, T.CIENAGA, T.BOSQUE, T.RIO], desc: 'Cruza selva, ciénaga, bosque y ríos sin frenarse.' },
    tropa: 'Escamas duras: aguanta mucho cuerpo a cuerpo.',
  },
  triceratops: {
    nombre: 'Triceratops', plural: 'triceratops', bioma: 'sabana', terreno: [T.SABANA], captura: 0.5, manada: 0, peso: 10, familia: 'dinosaurio', voz: 'bramido',
    montura: { vel: 1.15, vida: 110, ataque: 6, sinFreno: [], desc: 'Un muro con cuernos: mucha vida y embestida.' },
    tropa: 'Triceratops de carga: cada uno en tu ejército trae +30 % de botín de los campamentos (máx. 3).',
  },
  pterodactilo: {
    nombre: 'Pterodáctilo', plural: 'pterodáctilos', bioma: 'montaña', terreno: [T.MONTANA, T.COLINA], captura: 0.55, manada: 1, peso: 10, familia: 'dinosaurio', voz: 'chillido',
    montura: { vel: 1.75, vida: 10, ataque: 2, sinFreno: TODO_TERRENO, desc: 'Vuela bajo: ningún terreno lo frena (pero no cruza el mar ni las cumbres).' },
    tropa: 'Ataca desde el aire. Fuerte contra honderos y lanzadores.',
  },
  // ---------- v1.1: dinosaurios ----------
  trex: {
    nombre: 'Tiranosaurio', plural: 'tiranosaurios', bioma: 'sabana y selva', terreno: [T.SABANA, T.SELVA], captura: 0.35, manada: 0, peso: 1.5, guardianes: 1, familia: 'dinosaurio', voz: 'rugido',
    montura: { vel: 1.2, vida: 140, ataque: 10, sinFreno: [], desc: 'Pisotea: el Rey pega mucho más fuerte.' },
    tropa: 'Mandíbulas que parten huesos: mucho ataque cuerpo a cuerpo.',
  },
  estegosaurio: {
    nombre: 'Estegosaurio', plural: 'estegosaurios', bioma: 'pradera y bosque', terreno: [T.PRADERA, T.BOSQUE], captura: 0.5, manada: 0, peso: 4, familia: 'dinosaurio', voz: 'bramido',
    montura: { vel: 1.05, vida: 120, ataque: 5, sinFreno: [T.BOSQUE], desc: 'Placas y púas en la cola: aguanta muchísimo.' },
    tropa: 'Cola de púas que castiga a quien se acerca.',
  },
  braquiosaurio: {
    nombre: 'Braquiosaurio', plural: 'braquiosaurios', bioma: 'selva y sabana', terreno: [T.SELVA, T.SABANA], captura: 0.4, manada: 0, peso: 1.5, guardianes: 1, familia: 'dinosaurio', voz: 'bramido',
    montura: { vel: 0.95, vida: 220, ataque: 2, sinFreno: [T.RIO, T.CIENAGA, T.SELVA], desc: 'Gigante de cuello largo: cruza ríos y ciénagas y aguanta una barbaridad.' },
    tropa: 'La bestia más grande del ejército: una muralla viva.',
  },
  espinosaurio: {
    nombre: 'Espinosaurio', plural: 'espinosaurios', bioma: 'ciénaga y selva', terreno: [T.CIENAGA, T.SELVA], captura: 0.35, manada: 0, peso: 2, guardianes: 1, familia: 'dinosaurio', voz: 'rugido',
    montura: { vel: 1.3, vida: 90, ataque: 9, sinFreno: [T.CIENAGA, T.RIO, T.SELVA], desc: 'Cazador de pantanos: rápido en ciénaga, río y selva.' },
    tropa: 'Vela en el lomo y hocico de cocodrilo: rápido y feroz.',
  },
  // ---------- v1.1: lagartos ----------
  camaleon: {
    nombre: 'Camaleón', plural: 'camaleones', bioma: 'selva y bosque', terreno: [T.SELVA, T.BOSQUE], captura: 0.75, manada: 1, peso: 4, familia: 'lagarto', voz: 'chasquido',
    montura: { vel: 1.1, vida: 15, ataque: 2, sinFreno: [T.SELVA, T.BOSQUE], desc: 'Ágil entre árboles: no se frena en selva ni bosque.' },
    tropa: 'Dispara la lengua desde lejos y se camufla.',
  },
  varano_gigante: {
    nombre: 'Varano gigante', plural: 'varanos gigantes', bioma: 'desierto, sabana y ciénaga', terreno: [T.DESIERTO, T.SABANA, T.CIENAGA], captura: 0.6, manada: 0, peso: 3, familia: 'lagarto', voz: 'siseo',
    montura: { vel: 1.4, vida: 45, ataque: 4, sinFreno: [T.DESIERTO, T.ARENA, T.CIENAGA], desc: 'Veloz sobre arena y barro.' },
    tropa: 'Mordisco venenoso: el daño sigue doliendo.',
  },
  // ---------- v1.1: dragones ----------
  wyvern_cresta: {
    nombre: 'Wyvern de cresta', plural: 'wyverns de cresta', bioma: 'montaña y colinas', terreno: [T.MONTANA, T.COLINA], captura: 0.3, manada: 0, peso: 1, guardianes: 1, familia: 'dragon', voz: 'chillido',
    montura: { vel: 1.85, vida: 40, ataque: 6, sinFreno: TODO_TERRENO, desc: 'Vuela bajo y rápido: ningún terreno lo frena.', vuela: true },
    tropa: 'Dragón menor alado: ataca desde el aire.',
  },
  dragon_fuego: {
    nombre: 'Dragón de fuego', plural: 'dragones de fuego', bioma: 'volcanes', terreno: [T.VOLCAN], captura: 0.2, manada: 0, peso: 2, guardianes: 1, familia: 'dragon', voz: 'llama',
    montura: { vel: 1.9, vida: 180, ataque: 16, sinFreno: TODO_TERRENO, desc: 'Escupe fuego: el Rey arrasa. Vuela sobre todo.', vuela: true },
    tropa: 'Aliento de fuego a distancia: quema a todo un grupo.',
  },
  dragon_hielo: {
    nombre: 'Dragón de hielo', plural: 'dragones de hielo', bioma: 'tundra, cumbres y montañas', terreno: [T.TUNDRA, T.CUMBRE, T.MONTANA], captura: 0.2, manada: 0, peso: 3, guardianes: 1, familia: 'dragon', voz: 'cristal',
    montura: { vel: 1.8, vida: 200, ataque: 13, sinFreno: TODO_TERRENO, desc: 'Aliento helado y escamas de escarcha. Vuela sobre todo.', vuela: true },
    tropa: 'Aliento helado a distancia.',
  },
  dragon_marino: {
    nombre: 'Dragón marino', plural: 'dragones marinos', bioma: 'playas y ciénagas', terreno: [T.ARENA, T.CIENAGA], captura: 0.22, manada: 0, peso: 2, guardianes: 1, familia: 'dragon', voz: 'chapoteo',
    montura: { vel: 1.6, vida: 160, ataque: 12, sinFreno: [T.ARENA, T.CIENAGA, T.RIO], desc: 'Serpiente de mar con patas: veloz en playa, ciénaga y río.' },
    tropa: 'Chorro de agua a presión a distancia.',
  },
  dragon_tormenta: {
    nombre: 'Dragón de tormenta', plural: 'dragones de tormenta', bioma: 'cumbres y montañas', terreno: [T.CUMBRE, T.MONTANA], captura: 0.18, manada: 0, peso: 1, guardianes: 1, familia: 'dragon', voz: 'trueno',
    montura: { vel: 2.0, vida: 150, ataque: 15, sinFreno: TODO_TERRENO, desc: 'Rayos y truenos: el más rápido de los dragones.', vuela: true },
    tropa: 'Lanza rayos a distancia.',
  },
  // ---------- v1.1: míticos ----------
  grifo: {
    nombre: 'Grifo', plural: 'grifos', bioma: 'colinas y montañas', terreno: [T.COLINA, T.MONTANA], captura: 0.3, manada: 0, peso: 1.5, guardianes: 1, familia: 'mitico', voz: 'chillido',
    montura: { vel: 1.8, vida: 60, ataque: 8, sinFreno: TODO_TERRENO, desc: 'Mitad águila, mitad león: vuela sobre cualquier terreno.', vuela: true },
    tropa: 'Garras de águila desde el aire.',
  },
  hidra: {
    nombre: 'Hidra', plural: 'hidras', bioma: 'ciénagas y selva', terreno: [T.CIENAGA, T.SELVA], captura: 0.25, manada: 0, peso: 3, guardianes: 1, familia: 'mitico', voz: 'siseo',
    montura: { vel: 1.0, vida: 170, ataque: 11, sinFreno: [T.CIENAGA, T.RIO], desc: 'Tres cabezas muerden a la vez. Anda por ciénagas y ríos.' },
    tropa: 'Tres cabezas: tres mordiscos en cada ataque.',
  },
  fenix: {
    nombre: 'Fénix', plural: 'fénix', bioma: 'volcanes y desierto', terreno: [T.VOLCAN, T.DESIERTO], captura: 0.2, manada: 0, peso: 1, guardianes: 1, familia: 'mitico', voz: 'canto',
    montura: { vel: 1.9, vida: 70, ataque: 9, sinFreno: TODO_TERRENO, desc: 'Ave de fuego: vuela sobre todo y deja brasas.', vuela: true },
    tropa: 'Plumas de fuego a distancia.',
  },
  manticora: {
    nombre: 'Mantícora', plural: 'mantícoras', bioma: 'desierto y sabana', terreno: [T.DESIERTO, T.SABANA], captura: 0.25, manada: 0, peso: 1, guardianes: 1, familia: 'mitico', voz: 'rugido',
    montura: { vel: 1.55, vida: 90, ataque: 11, sinFreno: [T.DESIERTO, T.SABANA, T.COLINA], desc: 'Cuerpo de león, alas y cola de escorpión.' },
    tropa: 'Aguijón en la cola: el veneno hace el resto.',
  },
  quimera: {
    nombre: 'Quimera', plural: 'quimeras', bioma: 'volcanes y colinas', terreno: [T.VOLCAN, T.COLINA], captura: 0.22, manada: 0, peso: 0.8, guardianes: 1, familia: 'mitico', voz: 'rugido',
    montura: { vel: 1.4, vida: 120, ataque: 10, sinFreno: [T.COLINA, T.VOLCAN, T.MONTANA], desc: 'León, cabra y serpiente en un solo cuerpo.' },
    tropa: 'Tres ataques distintos a la vez.',
  },
  // v0.99.44: solo vive salvaje en las Tierras Reinadas (donde no se puede fundar) y hace falta para la Era del Éter.
  // v0.99.64: muy difícil de encontrar: SIN NIDOS, siempre legendaria y solo en un claro concreto (guaridaLlama)
  llama_llamas: {
    nombre: 'Llama de llamas', plural: 'llamas de llamas', bioma: `solo en ${'el Claro de las Llamas Rosas'}, un claro de cristales escondido en el corazón de las Tierras Reinadas (sin nidos; siempre legendaria). Solo se captura con la Máscara de éter`, terreno: [T.BOSQUE_ARCANO, T.CRISTALES], sinNido: true, captura: 0.5, manada: 0, peso: 0.5, guardianes: 2, familia: 'mitico', voz: 'llama',
    montura: { vel: 1.7, vida: 70, ataque: 9, sinFreno: [T.MONTANA, T.COLINA, T.TUNDRA, T.BOSQUE_ARCANO, T.CRISTALES], desc: 'Arde con fuego de éter rosa, azul y morado sin quemarse. Sube montañas como si nada.' },
    tropa: 'Escupe fuego de éter: quema a los que tiene delante.',
  },
};

/** v0.99.509 (pedido del usuario): DIEZ rarezas para cada animal, y las altas salen de verdad muy pocas veces. */
export const RAREZAS = ['Común', 'Poco común', 'Rara', 'Muy rara', 'Épica', 'Heroica', 'Legendaria', 'Mítica', 'Ancestral', 'Divina'];
/** A partir de esta (Legendaria) son ejemplares que se anuncian y que no huyen. */
export const LEGENDARIA = 6;
/** Multiplicador de vida y ataque según la rareza. */
export const MULT_RAREZA = [1, 1.1, 1.2, 1.3, 1.4, 1.55, 1.7, 1.9, 2.15, 2.5];
export const COLOR_RAREZA = ['#e8e0cc', '#a8dc8a', '#7fc4ff', '#5ae0d0', '#d08af8', '#ff8a7a', '#f2c230', '#ff9ae0', '#c0a8ff', '#fff6c8'];
/** De cada ejemplar salvaje, la parte que sale de cada rareza (de Poco común a Divina; el resto, comunes): 1 de cada 5, 14, 40, 100, 250, 700, 2.000, 7.000 y 20.000 */
export const PROB_RAREZA = [0.2, 0.07, 0.025, 0.01, 0.004, 0.0014, 0.0005, 0.00014, 0.00005];
const tirar = (r: number, p: readonly number[]) => { let a = 0; for (let i = p.length; i >= 1; i--) if (r < (a += p[i - 1])) return i; return 0; };
/** las partidas de antes tenían tres: la rara pasa a Muy rara y la legendaria se queda en Legendaria, con la misma fuerza */
export const rarezaVieja = (r: number) => [0, 3, 6][r] ?? 0;
/** al cargar: pasa a la escala de diez las bestias (y sus unidades) de una partida guardada, si aún no lo estaba */
export function pasarADiez(guardado: { diez?: 1 } | undefined, lista: { rareza: number }[], unidades: { rareza?: number }[]) {
  const r = guardado?.diez ? rarezaBuena : (q?: number) => rarezaVieja(q ?? 0);
  for (const b of lista) b.rareza = r(b.rareza); for (const u of unidades) if (u.rareza !== undefined) u.rareza = r(u.rareza);
}
export const rarezaBuena = (r: number | undefined) => Math.max(0, Math.min(RAREZAS.length - 1, Math.floor(r ?? 0) || 0));

/** Especies que pueden anidar en un tipo de casilla. */
for (const e of Object.keys(DEFE) as Especie[]) DEFE[e].terreno = ampliarTerreno(DEFE[e].terreno);
// v0.99.297: en los pilares solo anidan sus 20 aves (las demás bestias no heredan ese terreno)
for (const f of FICHAS_ZONA) if (f.grupo === 'dragon') DEFE[f.id as Especie].terreno = DEFE[f.id as Especie].terreno.filter((t) => t !== T.PILAR);
for (const e of ESPECIES) if (!(FICHAS_ZONA.some((f) => f.id === e && f.grupo === 'ave'))) DEFE[e].terreno = DEFE[e].terreno.filter((t) => t !== T.PILAR);
/** (recordado por terreno: se pregunta en cada fotograma y mirar las fichas de todas las especies costaba más que el resto del nido) */
const deTerreno = new Map<number, readonly Especie[]>(), pesoDe = new Map<number, number>();
export const especiesDe = (tipo: number): readonly Especie[] => { let l = deTerreno.get(tipo); if (!l) deTerreno.set(tipo, (l = ESPECIES.filter((e) => !DEFE[e].sinNido && DEFE[e].terreno.includes(tipo)))); return l; };

// ---------------- v0.99.64: la guarida de la Llama de llamas ----------------
export const NOMBRE_GUARIDA = 'el Claro de las Llamas Rosas';
/** Radio (casillas) del claro donde puede aparecer. */
export const RADIO_GUARIDA = 22;
/** Cada cuánto se intenta que aparezca (s) y con qué probabilidad: tienes que quedarte por allí un rato. */
export const INTENTO_LLAMA = 45;
export const PROB_LLAMA = 0.5; // v0.99.495 (H023): sale al minuto y medio de media (antes, más de cuatro)
const SEMILLA_GUARIDA = { x: 32768 + 14000, y: 13500 };
/** el punto k de la vuelta r de la espiral en que se busca */
const puntoGuarida = (r: number, k: number) => { const a = (k / Math.max(1, r * 6)) * Math.PI * 2; return { x: Math.round(SEMILLA_GUARIDA.x + Math.cos(a) * r * 48), y: Math.round(SEMILLA_GUARIDA.y + Math.sin(a) * r * 48) }; };
/** un campo de cristales rodeado de cristales o bosque arcano */
function esGuarida(tipoEn: (x: number, y: number) => number, x: number, y: number): boolean {
  if (tipoEn(x, y) !== T.CRISTALES) return false;
  let n = 0; for (let dy = -8; dy <= 8; dy += 4) for (let dx = -8; dx <= 8; dx += 4) { const t = tipoEn(x + dx, y + dy); if (t === T.CRISTALES || t === T.BOSQUE_ARCANO) n++; } return n >= 18;
}
/** v0.99.533: en algunos mundos encontrarla cuesta minutos: el sitio se guarda en el navegador y no se busca otra vez en cada carga */
const CLAVE_GUARIDA = 'era-de-las-guerras.claro';
function guaridaGuardada(): { x: number; y: number } | null {
  try { const q = JSON.parse(globalThis.localStorage?.getItem(CLAVE_GUARIDA) ?? 'null'); return Array.isArray(q) && q[0] === SEMILLA && Number.isFinite(q[1]) && Number.isFinite(q[2]) ? { x: q[1], y: q[2] } : null; } catch { return null; }
}
let guaridaCache: { x: number; y: number } | null | undefined;
/** por dónde va la búsqueda (vuelta r, paso k): se hace a ratos para no parar el juego */
let guaridaR = 0, guaridaK = 0;
/** El único sitio del mundo donde vive la Llama de llamas: el primer campo de cristales (rodeado de cristales o bosque
 *  arcano) que sale al buscar en espiral desde un punto fijo del corazón de las Tierras Reinadas. Igual para todos.
 *  Con `ms`, busca como mucho ese rato (al menos un punto) y sigue en la próxima llamada: mientras tanto devuelve null. */
export function guaridaLlama(tipoEn: (x: number, y: number) => number, ms = Infinity): { x: number; y: number } | null {
  if (guaridaCache !== undefined) return guaridaCache;
  if (guaridaR === 0 && guaridaK === 0) { const g = guaridaGuardada(); if (g && esGuarida(tipoEn, Math.floor(g.x), Math.floor(g.y))) return (guaridaCache = g); }
  const fin = ms === Infinity ? Infinity : performance.now() + ms; let hechos = 0;
  for (let r = guaridaR; r < 120; r++) for (let k = r === guaridaR ? guaridaK : 0; k < Math.max(1, r * 6); k++) {
    if (hechos++ && fin !== Infinity && performance.now() > fin) { guaridaR = r; guaridaK = k; return null; }
    const { x, y } = puntoGuarida(r, k);
    if (esGuarida(tipoEn, x, y)) { guaridaCache = { x: x + 0.5, y: y + 0.5 }; try { globalThis.localStorage?.setItem(CLAVE_GUARIDA, JSON.stringify([SEMILLA, guaridaCache.x, guaridaCache.y])); } catch { /* nada */ } return guaridaCache; }
  }
  return (guaridaCache = null);
}
/** v0.99.527 (H090): el Claro cae en tierras de la Corona, donde el miasma solo lo para la Máscara del archimago; los textos prometen que basta la de éter, y ahora es verdad */
export const RADIO_CLARO = 120;
export const enElClaro = (g: { x: number; y: number } | null, x: number, y: number) => !!g && Math.hypot(x - g.x, y - g.y) < RADIO_CLARO;
/** Dónde se marca en el mapa: cerca, pero no en el sitio exacto (hay que buscarlo por allí). */
export const marcaGuarida = (g: { x: number; y: number }) => ({ x: Math.round(g.x / 80) * 80, y: Math.round(g.y / 80) * 80 }); // H023: esperando en la marca, sale
/** Para las pruebas: empezar la búsqueda de cero. */
/** v0.99.533: mientras no se sabe dónde está el Claro, ¿podría ser este sitio? Se miran solo los puntos de la búsqueda que caen cerca y aún no se han descartado:
 *  en los demás sitios el aire quema ya (antes, al recargar se respiraba en todo el Confín durante minutos). */
export function puedeSerClaro(tipoEn: (x: number, y: number) => number, x: number, y: number): boolean {
  const d = Math.hypot(x - SEMILLA_GUARIDA.x, y - SEMILLA_GUARIDA.y) / 48, m = RADIO_CLARO / 48;
  for (let r = Math.max(guaridaR, Math.floor(d - m)); r <= Math.min(119, Math.ceil(d + m)); r++) for (let k = 0; k < Math.max(1, r * 6); k++) {
    const q = puntoGuarida(r, k); if (Math.hypot(q.x - x, q.y - y) <= RADIO_CLARO + 1 && esGuarida(tipoEn, q.x, q.y)) return true;
  }
  return false;
}
export function olvidarGuarida() { guaridaCache = undefined; guaridaR = guaridaK = 0; }
/** Peso total de un terreno: con poco peso (solo dragones, por ejemplo) hay muy pocos nidos. */
export const pesoTerreno = (tipo: number) => { let p = pesoDe.get(tipo); if (p === undefined) pesoDe.set(tipo, (p = especiesDe(tipo).reduce((a, e) => a + DEFE[e].peso, 0))); return p; };
/** Especie que anida en una casilla de cierto tipo según un número al azar en [0,1) (o null). */
export function especieDe(tipo: number, r = 0, vale?: (e: Especie) => boolean): Especie | null {
  const c = vale ? especiesDe(tipo).filter(vale) : especiesDe(tipo);
  let u = r * (vale ? c.reduce((a, e) => a + DEFE[e].peso, 0) : pesoTerreno(tipo));
  for (const e of c) { u -= DEFE[e].peso; if (u <= 0) return e; }
  return c.length ? c[c.length - 1] : null;
}

// ---------------- Nidos (deterministas, como los campamentos) ----------------
export const CELDA_NIDO = 52;
export interface Nido { clave: string; x: number; y: number; especie: Especie; nivel: number }
export function nidosEn(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number, transitable: (x: number, y: number) => boolean): Nido[] {
  y1 = Math.min(y1, ALTO - 1); if (y0 > y1) return []; // v0.99.306: el desierto nevado (Z5) no hereda esto del mundo de arriba
  const out: Nido[] = [];
  for (let j = Math.floor(y0 / CELDA_NIDO); j <= Math.floor(y1 / CELDA_NIDO); j++)
    for (let i = Math.floor(x0 / CELDA_NIDO); i <= Math.floor(x1 / CELDA_NIDO); i++) {
      if (azar(i, j, 771) > 0.42) continue;
      const x = i * CELDA_NIDO + 8 + Math.floor(azar(i, j, 772) * (CELDA_NIDO - 16));
      const y = j * CELDA_NIDO + 8 + Math.floor(azar(i, j, 773) * (CELDA_NIDO - 16));
      const tipo = tipoEn(x, y);
      if (azar(i, j, 775) > Math.min(1, pesoTerreno(tipo) / 6)) continue; // terrenos con solo bestias raras: pocos nidos
      const especie = especieDe(tipo, azar(i, j, 776));
      if (!especie) continue;
      let ok = true;
      for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2 && ok; dx++) ok = transitable(x + dx, y + dy);
      if (!ok) continue;
      out.push({ clave: `n${i},${j}`, x: x + 0.5, y: y + 0.5, especie, nivel: 1 + Math.floor(azar(i, j, 774) * 3) });
    }
  // v0.99.297: cada pilar alto tiene su nido de aves en la explanada de arriba (el 70 %)
  for (const p of M_pilaresEn(x0, y0, x1, y1)) {
    const k = `${p.clave}`, h = azar(Math.floor(p.x), Math.floor(p.y), 790);
    if (h > 0.7 || p.alto < 4) continue;
    const t = Math.floor(p.x), u = Math.floor(p.y);
    if (!transitable(t, u)) continue;
    out.push({ clave: `p${k}`, x: Math.floor(p.x) + 0.5, y: Math.floor(p.y) + 0.5, especie: especieDe(T.PILAR, azar(t, u, 791)) ?? 'gorrion_roca', nivel: 1 + Math.floor(Math.min(2.99, (p.alto - 3) / 3 + azar(t, u, 792))) });
  }
  return out;
}
// ---------------- Zonas de aparición (v1.1): bestias errantes sin nido ----------------
export const CELDA_ZONA = 36;
export interface Zona { clave: string; x: number; y: number; tipo: number; max: number }
/** Zonas donde van apareciendo bestias salvajes al azar (cada zona, 1-3 a la vez) aunque no haya nido. Fijas por semilla. */
export function zonasEn(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number, transitable: (x: number, y: number) => boolean): Zona[] {
  y1 = Math.min(y1, ALTO - 1); if (y0 > y1) return []; // v0.99.306: el desierto nevado (Z5) no hereda esto del mundo de arriba
  const out: Zona[] = [];
  for (let j = Math.floor(y0 / CELDA_ZONA); j <= Math.floor(y1 / CELDA_ZONA); j++)
    for (let i = Math.floor(x0 / CELDA_ZONA); i <= Math.floor(x1 / CELDA_ZONA); i++) {
      if (azar(i, j, 781) > 0.7) continue;
      const x = i * CELDA_ZONA + 6 + Math.floor(azar(i, j, 782) * (CELDA_ZONA - 12));
      const y = j * CELDA_ZONA + 6 + Math.floor(azar(i, j, 783) * (CELDA_ZONA - 12));
      const tipo = tipoEn(x, y);
      if (!especieDe(tipo, 0) || !transitable(x, y)) continue;
      out.push({ clave: `z${i},${j}`, x: x + 0.5, y: y + 0.5, tipo, max: 1 + Math.floor(azar(i, j, 784) * 3) });
    }
  return out;
}
/** Huevos que tiene un nido de nivel n cuando está lleno. */
export const huevosMax = (nivel: number) => nivel;
export const REPONER_HUEVO = 10 * 60 * 1000; // ms
export const REPONER_NIDO = 8 * 60 * 1000; // ms hasta que un nido vaciado vuelve a tener bestias

/** Rareza de una bestia salvaje recién aparecida. */
/** v0.49: `x` multiplica la probabilidad de raras y legendarias (Luna de sangre). */
export const rarezaSalvaje = (r = Math.random(), x = 1) => tirar(r, PROB_RAREZA.map((p) => p * x));

// ---------------- Establo del jugador ----------------
export type Lugar = 'criadero' | 'ejercito' | 'montura';
export interface Bestia { id: number; especie: Especie; rareza: number; nombre: string; crece: number; lugar: Lugar; /** v0.56: s de adiestramiento con los domadores */ entreno?: number; /** v0.99.509: se queda en el criadero en vez de ir detrás del Rey */ casa?: 1; /** v0.99.478: vida que le queda, 0-1 (sin poner = entera; monturaViva.ts) */ salud?: number; /** v0.99.45: armadura equipada (bardas.ts) */ barda?: import('./bardas').IdBarda }
export interface Incubando { especie: Especie; t: number; total: number }
export interface Establo { lista: Bestia[]; huevos: Especie[]; incubando: Incubando[]; sigId: number; cria: number; montura: number | null; /** v0.99.509: la última que ha montado (va la primera detrás del Rey) */ ultima?: number | null; /** v0.99.509: ya usa las diez rarezas */ diez?: 1 }

export const INCUBAR = 90; // s
export const CRECER = 180; // s que tarda una cría en hacerse adulta
export const CRIAR = 360; // s entre huevo y huevo de una pareja del criadero
export const MAX_HUEVOS = 6;
export const COMEN = COME.fiera; // comida/min por bestia del establo

export const nuevoEstablo = (): Establo => ({ lista: [], huevos: [], incubando: [], sigId: 1, cria: 0, montura: null, diez: 1 });

const NOMBRES = ['Escamas', 'Colmillo', 'Brasa', 'Trueno', 'Garra', 'Sombra', 'Ámbar', 'Roca', 'Pluma', 'Cobre', 'Niebla', 'Ceniza', 'Jade', 'Cuerno', 'Vapor', 'Óxido', 'Salvia', 'Tizón'];
export const nombreAleatorio = (r = Math.random()) => NOMBRES[Math.floor(r * NOMBRES.length)];

/** Plazas del criadero: 2 de base (el corral del castillo) + 4 por nivel de cada criadero terminado. */
export function capacidadEstablo(eco: Economia) {
  let c = 2;
  for (const b of eco.edificios) if (b.tipo === 'criadero' && activo(b)) c += (4 + plazasExtraCriaderoEra(eraDe(eco))) * b.nivel + TC.plazasExtraCriadero(eco);
  for (const b of eco.edificios) if ((b.tipo === 'establo' || b.tipo === 'corral' || b.tipo === 'nido_dragones') && activo(b)) c += 3 * b.nivel; // v0.48
  if (eco.edificios.some((b) => b.tipo === 'fosil' && activo(b))) c += 6;
  if (eco.reliquias?.includes('huevo_ambar')) c += 3;
  return c;
}
// ---------------- v0.48: casa del domador, establo, corral y nido de dragones ----------------
const tieneEd = (eco: Economia, t: string) => eco.edificios.some((b) => b.tipo === t && activo(b));
export const tieneEdDomador = (eco: Economia) => tieneEd(eco, 'domador');
/** Edificio que cuida de cada familia de bestias. */
export const CASA_FAMILIA: Record<Familia, 'establo' | 'corral' | 'nido_dragones'> = { lagarto: 'establo', dinosaurio: 'corral', dragon: 'nido_dragones', mitico: 'nido_dragones' };
/** Multiplicador de vida y ataque de una especie por su establo/corral/nido (1 si no lo tienes). */
export function multFamilia(eco: Economia, especie: Especie) {
  const t = CASA_FAMILIA[DEFE[especie].familia];
  return tieneEd(eco, t) ? valorEra(t, eraDe(eco)) : 1;
}
/** Bono de la Casa del domador (0 sin ella): suma a la probabilidad de captura y acelera el crecimiento de las crías. */
export const bonoDomador = (eco: Economia) => (tieneEd(eco, 'domador') ? valorEra('domador', eraDe(eco)) : 0);
/** Probabilidad final de capturar una bestia debilitada. */
/** v0.99.495 (H023): cada vez que se suelta una de esa especie, la siguiente captura es más fácil (hasta conseguirla) */
export const POR_FALLO = 0.15;
export const probCaptura = (especie: Especie, rareza: number, bono = 0, fallos = 0) => Math.min(0.97, DEFE[especie].captura * (1 - 0.05 * rareza) + bono + fallos * POR_FALLO);

// ---------------- v0.56: entrenamiento de bestias ----------------
/** Segundos de adiestramiento por rango (con 1 domador de base; más domadores, antes). */
export const ENTRENO_NIVEL = 300;
export const RANGOS_BESTIA = ['Sin adiestrar', 'Adiestrada', 'Veterana', 'Maestra'] as const;
/** Rango 0-3 de una bestia según su adiestramiento. */
export const rangoBestia = (b: Bestia) => Math.min(3, Math.floor((b.entreno ?? 0) / ENTRENO_NIVEL));
/** Multiplicador de vida y ataque por el adiestramiento: +10 % por rango. */
export const multEntreno = (b: Bestia) => 1 + 0.1 * rangoBestia(b);
/** Todo lo que hace más fuerte a una bestia tuya: su establo/corral/nido y su adiestramiento. */
export const multBestia = (eco: Economia, b: Bestia) => multFamilia(eco, b.especie) * multEntreno(b);
/** ¿Se puede adiestrar? (hace falta la Casa del domador; solo adultas que descansan en el criadero) */
export const entrenable = (eco: Economia, b: Bestia) => tieneEd(eco, 'domador') && b.crece <= 0 && b.lugar === 'criadero' && rangoBestia(b) < 3;

/** Huevos a la vez en la incubadora: uno por nivel de cada incubadora terminada. */
export function plazasIncubadora(eco: Economia) {
  let n = 0;
  for (const b of eco.edificios) if (b.tipo === 'incubadora' && activo(b)) n += b.nivel;
  return n;
}
export const nivelIncubadora = (eco: Economia) => Math.max(0, ...eco.edificios.filter((b) => b.tipo === 'incubadora' && activo(b)).map((b) => b.nivel));
export const tieneCriadero = (eco: Economia) => eco.edificios.some((b) => b.tipo === 'criadero' && activo(b));

/** Probabilidades de cada rareza (de Común a Divina) al eclosionar: criar da algo más que cazar, y más con mejor incubadora. */
export function probRareza(nivelInc: number): number[] {
  const p = PROB_RAREZA.map((q) => q * (1 + 0.4 * Math.min(6, nivelInc))), n = p.reduce((a, b) => a + b, 0), k = Math.min(1, 0.9 / n);
  return [1 - n * k, ...p.map((q) => q * k)];
}
export function tirarRareza(nivelInc: number, r = Math.random()) {
  return tirar(r, probRareza(nivelInc).slice(1));
}

export function nuevaBestia(est: Establo, especie: Especie, rareza: number, crece = 0): Bestia {
  const b: Bestia = { id: est.sigId++, especie, rareza, nombre: nombreAleatorio(), crece, lugar: 'criadero' };
  est.lista.push(b);
  return b;
}
export const ocupadas = (est: Establo) => est.lista.length + est.incubando.length;
export const hayPlaza = (est: Establo, eco: Economia) => ocupadas(est) < capacidadEstablo(eco);
/** v0.99.502 (H077): lo que se lee sobre una bestia agotada que está a mano: solo promete la E si de verdad se puede capturar */
export const rotuloAgotada = (plaza: boolean, equipo: boolean, mascara = true) => (!mascara ? 'Falta la Máscara' : !equipo ? 'Aún no se puede domar' : !plaza ? 'Criadero lleno' : 'E: capturar');
/** v0.99.501 (H077): qué hace E con una bestia agotada al lado: si no se puede quedar con ella (sin plaza o sin Máscara) y hay un huevo a mano, el huevo */
export const queHaceE = (bestia: boolean, puede: boolean, huevo: boolean): 'capturar' | 'huevo' | 'nada' => (bestia && (puede || !huevo) ? 'capturar' : huevo ? 'huevo' : 'nada');

export function incubar(est: Establo, eco: Economia, especie: Especie): string | null {
  const i = est.huevos.indexOf(especie);
  if (i < 0) return 'No tienes huevos de esa especie.';
  if (est.incubando.length >= plazasIncubadora(eco)) return 'La incubadora está llena.';
  if (!hayPlaza(est, eco)) return 'No queda sitio en el criadero para la cría.';
  est.huevos.splice(i, 1);
  est.incubando.push({ especie, t: INCUBAR, total: INCUBAR });
  return null;
}

/** Parejas adultas de la misma especie descansando en el criadero (pueden poner huevos). */
export function parejas(est: Establo): Especie[] {
  return ESPECIES.filter((e) => est.lista.filter((b) => b.especie === e && b.lugar === 'criadero' && b.crece <= 0).length >= 2);
}

export interface AvisoEstablo { texto: string; tipo: 'eclosion' | 'adulta' | 'huevo' | 'entreno' }
/** Avanza incubación, crecimiento y cría. */
export function simularEstablo(est: Establo, eco: Economia, dt: number): AvisoEstablo[] {
  const av: AvisoEstablo[] = [];
  const nInc = nivelIncubadora(eco);
  for (const h of est.incubando) h.t -= nInc > 0 ? dt * TC.ritmoHuevos(eco) * ritmoIncubadoraEra(eraDe(eco)) * (eco.edificios.some((b) => b.tipo === 'fosil' && activo(b)) ? 1.5 : 1) : 0;
  for (const h of est.incubando.filter((x) => x.t <= 0)) {
    const r = tirarRareza(nInc);
    const b = nuevaBestia(est, h.especie, r, CRECER);
    av.push({ tipo: 'eclosion', texto: `¡Ha nacido ${r === 2 ? 'una cría LEGENDARIA' : r === 1 ? 'una cría rara' : 'una cría'} de ${DEFE[h.especie].nombre.toLowerCase()}: ${b.nombre}!` });
  }
  est.incubando = est.incubando.filter((x) => x.t > 0);
  for (const b of est.lista)
    if (b.crece > 0) {
      b.crece -= dt * (1 + bonoDomador(eco) + efectosClases(eco).crias); // v0.54: + domadores
      if (b.crece <= 0) { b.crece = 0; av.push({ tipo: 'adulta', texto: `${b.nombre} (${DEFE[b.especie].nombre.toLowerCase()}) ya es adulto: puede montarse o ir al ejército` }); }
    }
  // v0.56: las adultas que descansan en el criadero se adiestran con los domadores
  const ritmoEnt = 1 + bonoDomador(eco) + efectosClases(eco).crias;
  for (const b of est.lista)
    if (entrenable(eco, b)) {
      const antes = rangoBestia(b);
      b.entreno = Math.min(3 * ENTRENO_NIVEL, (b.entreno ?? 0) + dt * ritmoEnt);
      if (rangoBestia(b) > antes) av.push({ tipo: 'entreno', texto: `🎖 ${b.nombre} (${DEFE[b.especie].nombre.toLowerCase()}) sube a ${RANGOS_BESTIA[rangoBestia(b)].toLowerCase()}: +${rangoBestia(b) * 10} % de vida y ataque` });
    }
  const pa = tieneCriadero(eco) ? parejas(est) : [];
  if (pa.length && est.huevos.length < MAX_HUEVOS) {
    est.cria += dt;
    if (est.cria >= CRIAR) {
      est.cria = 0;
      const e = pa[Math.floor(Math.random() * pa.length)];
      est.huevos.push(e);
      av.push({ tipo: 'huevo', texto: `Tus ${DEFE[e].plural} han puesto un huevo en el criadero` });
    }
  } else est.cria = 0;
  return av;
}

/** Montura actual (adulta) o null. */
export function montura(est: Establo): Bestia | null {
  const b = est.lista.find((x) => x.id === est.montura);
  return b && b.crece <= 0 ? b : null;
}
/** Extras del Rey por su montura (vida y ataque escalan con la rareza). */
export function extrasRey(est: Establo, eco?: Economia) {
  const b = montura(est);
  if (!b) return { vel: 1, vida: 0, ataque: 0, sinFreno: [] as number[] };
  const m = DEFE[b.especie].montura, k = MULT_RAREZA[b.rareza] * (eco ? multFamilia(eco, b.especie) : 1) * multEntreno(b);
  const bd = BD.efectos(b.barda); // v0.99.45: la barda suma vida y ataque y cambia la velocidad
  return { vel: m.vel * (1 + 0.027 * b.rareza) * bd.vel, vida: Math.round(m.vida * k * (1 + bd.vida)), ataque: Math.round(m.ataque * k * (1 + bd.ataque)), sinFreno: m.sinFreno };
}
