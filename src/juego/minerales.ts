/** v1.5: 100 minerales en 10 niveles de dureza + picos del Rey (como en Minecraft: cada pico abre el siguiente nivel de mineral). */
import { T } from '../mundo/mundo';
import type { Recurso } from './economia';

export interface Mineral { id: string; nombre: string; tier: number; color: string; peso: number; rec: Recurso; mult: number; amb: Ambiente[]; icono: string;
  /** v0.99.345: zona donde es EXCLUSIVO (1 Continente, 2 Poniente, 3 Reinadas, 4 Norte); sin zona = compartido por todas */ zona?: number;
  /** terrenos propios (los exclusivos no usan los ambientes genéricos) */ terr?: number[] }
export type Ambiente = 'roca' | 'arido' | 'humedo' | 'volcan' | 'frio' | 'llano' | 'cueva';
export const NOMBRE_AMB: Record<Ambiente, string> = { roca: 'roca', arido: 'árido', humedo: 'húmedo', volcan: 'volcán', frio: 'frío', llano: 'llano', cueva: 'cueva' };
export const TERRENO_AMB: Record<Exclude<Ambiente, 'cueva'>, number[]> = {
  roca: [T.COLINA, T.MONTANA, T.ALTA_MONTANA, T.CUMBRE, T.TAIGA, T.ESTEPA, T.PILAR, T.ISLA_ACANTILADO, T.CANON, T.MONTANA_HIELO, T.BOSQUE_PILARES],
  arido: [T.DESIERTO, T.TIERRAS_ROJAS, T.SABANA],
  humedo: [T.CIENAGA, T.MANGLAR, T.SELVA],
  volcan: [T.VOLCAN, T.ISLA_VOLCANICA, T.GRIETA_DRAGONES],
  frio: [T.TUNDRA, T.TAIGA, T.CUMBRE, T.ESTEPA_MAMUT, T.BOSQUE_ESCARCHA, T.MONTANA_HIELO, T.ICEBERG],
  llano: [T.PRADERA, T.ESTEPA, T.BOSQUE],
};
export const NOMBRE_TIER = ['Común', 'Básico', 'Metálico', 'Duro', 'Noble', 'Precioso', 'Mágico', 'Arcano', 'Legendario', 'Primigenio'];
// nombre | recurso | color
const LISTA: [string, Recurso, string][][] = [
  /* 0 */ [['Arcilla', 'piedra', '#b8704a'], ['Sílex', 'piedra', '#6a6a72'], ['Arena de sílice', 'piedra', '#e8d49a'], ['Yeso', 'piedra', '#f0ece0'], ['Caliza', 'piedra', '#d8d0b8'], ['Pizarra', 'piedra', '#4a4e5a'], ['Granito', 'piedra', '#9a8a8a'], ['Sal gema', 'oro', '#f4f4f8'], ['Azufre', 'carbon', '#e8d838'], ['Turba', 'carbon', '#5a4030']],
  /* 1 */ [['Carbón', 'carbon', '#2a2a30'], ['Lignito', 'carbon', '#4a3a2a'], ['Cobre nativo', 'cobre', '#d8803a'], ['Estaño', 'cobre', '#b8c0c8'], ['Plomo', 'hierro', '#6a7080'], ['Zinc', 'laton', '#a8b8c8'], ['Antimonio', 'cobre', '#8a98a8'], ['Mica', 'piedra', '#c8c0a8'], ['Grafito', 'carbon', '#38383e'], ['Cuarzo', 'piedra', '#e8e4f0']],
  /* 2 */ [['Hierro', 'hierro', '#b86a4a'], ['Hematita', 'hierro', '#8a3a2a'], ['Magnetita', 'hierro', '#3a3a44'], ['Níquel', 'hierro', '#a8b0b8'], ['Cobalto', 'hierro', '#3a5a9a'], ['Manganeso', 'hierro', '#7a5a7a'], ['Bauxita', 'hierro', '#c8784a'], ['Plata', 'oro', '#d8dce4'], ['Ópalo', 'oro', '#e8c8f0'], ['Jaspe', 'oro', '#c8483a']],
  /* 3 */ [['Calcopirita', 'cobre', '#d8b83a'], ['Cromo', 'hierro', '#b8c8d8'], ['Tungsteno', 'hierro', '#5a5a64'], ['Platino', 'oro', '#e0e4ec'], ['Amatista', 'oro', '#9a5ad8'], ['Topacio', 'oro', '#f0a838'], ['Turquesa', 'oro', '#3ad8c8'], ['Ámbar fósil', 'oro', '#d8902a'], ['Obsidiana', 'piedra', '#1a1a24'], ['Cinabrio', 'laton', '#c8322e']],
  /* 4 */ [['Oro', 'oro', '#f2c230'], ['Electro', 'oro', '#e8d070'], ['Granate', 'oro', '#a8283a'], ['Jade', 'oro', '#3aa86a'], ['Lapislázuli', 'oro', '#2a4ab8'], ['Coral fósil', 'oro', '#e87a8a'], ['Aguamarina', 'oro', '#6ad8e8'], ['Malaquita', 'oro', '#2a9a5a'], ['Rubí bruto', 'oro', '#c8283a'], ['Zafiro bruto', 'oro', '#3a58d8']],
  /* 5 */ [['Esmeralda', 'oro', '#2ad86a'], ['Rubí', 'oro', '#e8283a'], ['Zafiro', 'oro', '#3a6af0'], ['Diamante bruto', 'oro', '#c8f0ff'], ['Titanio', 'hierro', '#98a8b8'], ['Uranio', 'eter', '#8ad83a'], ['Iridio', 'hierro', '#c8d0d8'], ['Vanadio', 'hierro', '#7a8aa8'], ['Paladio', 'oro', '#d0d4dc'], ['Rodio', 'oro', '#e8ecf4']],
  /* 6 */ [['Mithril', 'hierro', '#9ad8f0'], ['Adamantita', 'hierro', '#c84a8a'], ['Orichalco', 'laton', '#e8a848'], ['Electrum arcano', 'eter', '#e8e090'], ['Piedra lunar', 'eter', '#d8e4ff'], ['Piedra solar', 'eter', '#ffd86a'], ['Cristal de hielo eterno', 'eter', '#a8e8ff'], ['Cristal de fuego', 'eter', '#ff6a3a'], ['Piedra de sangre', 'eter', '#a8182a'], ['Piedra de tormenta', 'eter', '#7a8af8']],
  /* 7 */ [['Éter cristalizado', 'eter', '#7fe0ff'], ['Cristal arcano', 'eter', '#c47aff'], ['Ónice abisal', 'eter', '#16101e'], ['Hueso de dragón fosilizado', 'oro', '#e8dcc0'], ['Escama petrificada', 'oro', '#4a9a5a'], ['Lágrima de sirena', 'eter', '#8ae8f8'], ['Vena de éter', 'eter', '#58c8ff'], ['Corazón de montaña', 'hierro', '#8a6a4a'], ['Gema del vacío', 'eter', '#3a1a5a'], ['Meteorito de hierro', 'hierro', '#5a4a44']],
  /* 8 */ [['Draconita', 'eter', '#ff4a2a'], ['Piedra del alma', 'eter', '#e8e8ff'], ['Cristal temporal', 'eter', '#ffe8a8'], ['Sangre de titán', 'eter', '#c8182a'], ['Ámbar viviente', 'eter', '#ffb83a'], ['Fragmento estelar', 'eter', '#fff8c8'], ['Luz sólida', 'eter', '#ffffff'], ['Sombra cristalizada', 'eter', '#2a1a3a'], ['Raíz del mundo', 'eter', '#5a8a3a'], ['Núcleo de golem', 'hierro', '#8a8a98']],
  /* 9 */ [['Cristal primigenio', 'eter', '#c8f8ff'], ['Lágrima de dios', 'eter', '#fff0f8'], ['Corazón de dragón ancestral', 'eter', '#ff2a4a'], ['Estrella caída', 'eter', '#e8f0ff'], ['Eternium', 'eter', '#a8a8ff'], ['Vacío puro', 'eter', '#0a0a14'], ['Alma de volcán', 'eter', '#ff7a1a'], ['Esencia de leviatán', 'eter', '#2a8ac8'], ['Piedra filosofal', 'eter', '#ffd83a'], ['Semilla del mundo', 'eter', '#6ae84a']],
];
const AMB_TIER: Ambiente[][] = [['roca', 'llano', 'arido'], ['roca', 'arido', 'humedo'], ['roca', 'arido'], ['roca', 'volcan'], ['roca', 'arido', 'volcan'], ['roca', 'volcan', 'frio'], ['volcan', 'frio', 'roca'], ['cueva'], ['cueva'], ['cueva']];
const ICONO = ['🪨', '⛏', '⚙', '💠', '💎', '💎', '✨', '🔮', '🌟', '☄'];
const slug = (n: string) => n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
export const MINERALES: Record<string, Mineral> = {};
export const IDS_MINERALES: string[] = [];
LISTA.forEach((fila, tier) => fila.forEach(([nombre, rec, color], i) => {
  const id = slug(nombre);
  MINERALES[id] = { id, nombre, tier, color, rec, mult: [1, 1, 1, 1, 1.2, 1.5, 1.5, 2, 3, 5][tier], peso: Math.max(0.4, 10 - i * 0.9), amb: AMB_TIER[tier], icono: ICONO[tier] };
  IDS_MINERALES.push(id);
}));
// ---------------- v0.99.345: 100 minerales EXCLUSIVOS de cada zona (los 100 de arriba son compartidos; las cuevas de la Z5 tienen otros 100) ----------------
// Cuanto más lejos está la zona, más alto es su nivel: Continente 1-5, Poniente 2-7, Reinadas 4-9, Norte 5-9.
// Se pican en sus yacimientos (minas.ts, solo en esa zona), salen en las cuevas y mazmorras de la zona y los sueltan los animales
// encantados del Poniente y las Reinadas. Las armaduras de zona (armadurasZona.ts) los piden.
const Z1 = [T.PRADERA, T.BOSQUE, T.COLINA, T.MONTANA, T.SECUOYAS, T.CIENAGA, T.DESIERTO, T.SABANA, T.SELVA, T.TAIGA, T.ESTEPA, T.TIERRAS_ROJAS, T.ALTA_MONTANA, T.VOLCAN, T.MANGLAR, T.TUNDRA];
const Z2 = [T.ARENA, T.PILAR, T.ISLA_ACANTILADO, T.ISLA_VOLCANICA, T.BOSQUE_SUMERGIDO, T.PRADO_MARINO, T.CUMBRE];
const Z3 = [T.CENIZA, T.BOSQUE_ARCANO, T.CRISTALES, T.BREA, T.CHATARRAL, T.GRIETA_DRAGONES, T.CANON, T.BOSQUE_PILARES, T.CUMBRE];
const Z4 = [T.BOSQUE_ESCARCHA, T.GEISERES, T.TURBERA_HELADA, T.AGUJAS_HIELO, T.ESTEPA_MAMUT, T.MONTANA_HIELO, T.ICEBERG, T.GLACIAR, T.CUMBRE];
// nombre | nivel | recurso | color
const EXCLUSIVOS: [number, number[], [string, number, Recurso, string][]][] = [
  [1, Z1, [['Cobre de secuoya', 1, 'cobre', '#c8743a'], ['Hierro de pantano', 1, 'hierro', '#7a5a3a'], ['Ámbar de resina', 2, 'oro', '#e0a030'], ['Piedra de molino', 1, 'piedra', '#a8a090'], ['Estaño de río', 2, 'cobre', '#c0c8cc'],
    ['Ocre rojo', 2, 'oro', '#b8502a'], ['Plata de las colinas', 3, 'oro', '#dce0e8'], ['Granito real', 3, 'piedra', '#b89a9a'], ['Bronce nativo', 3, 'laton', '#b8883a'], ['Ágata de sabana', 3, 'oro', '#d88a5a'],
    ['Lapislázuli del rey', 4, 'oro', '#2a48c0'], ['Ojo de tigre', 4, 'oro', '#b8862a'], ['Ónice del continente', 4, 'piedra', '#2a242a'], ['Corindón de secuoya', 5, 'oro', '#c84a5a'], ['Oro de la corona', 5, 'oro', '#ffd040']]],
  [2, Z2, [['Sal marina', 2, 'oro', '#f0f4f8'], ['Coral rojo', 2, 'oro', '#e84a4a'], ['Nácar', 2, 'oro', '#f0e8f0'], ['Basalto de isla', 2, 'piedra', '#3a3a40'], ['Piedra pómez', 3, 'piedra', '#c8c0b0'],
    ['Perla negra', 3, 'oro', '#2a2a3a'], ['Cobre de pecio', 3, 'cobre', '#5aa88a'], ['Ámbar marino', 3, 'oro', '#e8a840'], ['Azufre de isla', 3, 'carbon', '#f0e040'], ['Obsidiana de pilar', 4, 'piedra', '#1a1828'],
    ['Aguamarina del Poniente', 4, 'oro', '#5ad8f0'], ['Hierro de los pilares', 4, 'hierro', '#8a6a5a'], ['Coral azul', 4, 'oro', '#3a7ae8'], ['Perla de tormenta', 5, 'eter', '#c8d8ff'], ['Plata de sirena', 5, 'oro', '#e0f0f8'],
    ['Cristal de sal', 5, 'eter', '#e8f8ff'], ['Escama de leviatán', 5, 'hierro', '#3a8a9a'], ['Piedra de marea', 5, 'eter', '#3aa8c8'], ['Latón de los piratas', 5, 'laton', '#d8a848'], ['Ámbar del kraken', 6, 'eter', '#ff9a3a'],
    ['Perla de luna', 6, 'eter', '#f0f0ff'], ['Coral de éter', 6, 'eter', '#8ae8ff'], ['Corazón de isla', 6, 'hierro', '#8a3a2a'], ['Lágrima del Poniente', 7, 'eter', '#6ad0ff'], ['Perla abisal', 7, 'eter', '#1a2a5a']]],
  [3, Z3, [['Ceniza fundida', 4, 'carbon', '#5a4a4a'], ['Brea fósil', 4, 'carbon', '#2a2018'], ['Chatarra de los reyes', 4, 'hierro', '#8a7a6a'], ['Cristal de cañón', 4, 'eter', '#e0a8f0'], ['Hierro de las Reinadas', 5, 'hierro', '#6a4a4a'],
    ['Escama de dragón joven', 5, 'hierro', '#3a8a4a'], ['Latón arcano', 5, 'laton', '#e0b858'], ['Ámbar arcano', 5, 'eter', '#f0a8ff'], ['Rubí de ceniza', 5, 'oro', '#c8283a'], ['Ópalo de fuego', 6, 'oro', '#ff7a4a'],
    ['Acero negro', 6, 'hierro', '#2a2a34'], ['Cristal real', 6, 'eter', '#c8a8ff'], ['Hueso de wyrm', 6, 'oro', '#e8dcb8'], ['Esmeralda arcana', 6, 'oro', '#2ae88a'], ['Piedra de los pilares', 6, 'piedra', '#9a7a6a'],
    ['Diente de dragón', 7, 'oro', '#f0e8d0'], ['Sangre de brea', 7, 'eter', '#5a1a1a'], ['Cristal de la grieta', 7, 'eter', '#ff5a3a'], ['Oro de los reyes caídos', 7, 'oro', '#f8c828'], ['Hierro estelar', 7, 'hierro', '#4a4a6a'],
    ['Fuego de dragón petrificado', 8, 'eter', '#ff4a1a'], ['Escama de dragón anciano', 8, 'hierro', '#1a6a3a'], ['Corona fundida', 8, 'oro', '#e8a828'], ['Gema de la grieta', 8, 'eter', '#c81a4a'], ['Cristal del bosque arcano', 8, 'eter', '#b87aff'],
    ['Corazón de dragón', 9, 'eter', '#ff1a3a'], ['Alma de las Reinadas', 9, 'eter', '#e8c8ff'], ['Acero de los dioses', 9, 'hierro', '#c8d8f0'], ['Ojo de la grieta', 9, 'eter', '#ff8a1a'], ['Trono petrificado', 9, 'oro', '#ffe070']]],
  [4, Z4, [['Hielo azul', 5, 'eter', '#7ac8ff'], ['Hierro de escarcha', 5, 'hierro', '#9ab0c8'], ['Marfil de mamut', 5, 'oro', '#f0e8d8'], ['Turba helada', 5, 'carbon', '#4a5a5a'], ['Sal de géiser', 5, 'oro', '#e8f0f0'],
    ['Cuarzo polar', 6, 'eter', '#e8f8ff'], ['Plata de aurora', 6, 'oro', '#d8f0e8'], ['Cobre de la ventisca', 6, 'cobre', '#d89a6a'], ['Azufre de géiser', 6, 'carbon', '#e8e868'], ['Granito helado', 6, 'piedra', '#c8d0d8'],
    ['Zafiro de hielo', 7, 'oro', '#4a7aff'], ['Ámbar de mamut', 7, 'oro', '#e8a838'], ['Cristal de aurora', 7, 'eter', '#7affc8'], ['Acero de escarcha', 7, 'hierro', '#b8d0e8'], ['Diamante polar', 7, 'oro', '#e8ffff'],
    ['Lágrima de yeti', 7, 'eter', '#c8e8ff'], ['Hielo negro', 8, 'eter', '#1a2a3a'], ['Corazón de glaciar', 8, 'eter', '#5ab8ff'], ['Estrella polar', 8, 'eter', '#fff8e0'], ['Colmillo de mamut ancestral', 8, 'oro', '#f8f0e0'],
    ['Hierro de la banquisa', 8, 'hierro', '#6a8aa8'], ['Piedra del deshielo', 8, 'piedra', '#9ac8e8'], ['Luz de aurora sólida', 9, 'eter', '#8affe0'], ['Hielo eterno del polo', 9, 'eter', '#c8f0ff'], ['Corona de escarcha', 9, 'oro', '#e0f0ff'],
    ['Alma del invierno', 9, 'eter', '#f0f8ff'], ['Núcleo del géiser', 9, 'eter', '#ff9a6a'], ['Fósil de leviatán helado', 9, 'oro', '#a8c8d8'], ['Cristal del fin del mundo', 9, 'eter', '#d8e8ff'], ['Acero boreal', 9, 'hierro', '#a8f0ff']]],
];
EXCLUSIVOS.forEach(([zona, terr, fila]) => fila.forEach(([nombre, tier, rec, color], i) => {
  const id = slug(nombre);
  MINERALES[id] = { id, nombre, tier, color, rec, mult: [1, 1, 1, 1, 1.2, 1.5, 1.5, 2, 3, 5][tier] * 1.25, peso: Math.max(0.5, (zona === 1 ? 3 : 6) - (i % 10) * 0.4), amb: tier >= 7 ? ['cueva'] : [], icono: ICONO[tier], zona, terr };
  IDS_MINERALES.push(id);
}));
export const NOMBRE_ZONA_MIN = ['', 'el Continente', 'el Mar del Poniente', 'las Tierras Reinadas', 'el Norte helado'];
/** Zona del mundo de una casilla (1 Continente, 2 Poniente, 3 Reinadas, 4 Norte, 5 Sur). */
export const zonaMin = (x: number, y: number) => (y < 0 ? 4 : y >= 32768 ? 5 : x < 0 ? 2 : x >= 32768 ? 3 : 1);
/** ¿Puede salir este mineral en esa zona? (los compartidos, en todas) */
export const deZona = (m: Mineral, zona: number) => !m.zona || m.zona === zona;
/** Nivel máximo de los minerales COMPARTIDOS de cueva en cada zona: lo más alto, solo en las zonas lejanas. */
export const TIER_MAX_ZONA = [9, 7, 8, 9, 9, 9];
/** Minerales COMPARTIDOS de un nivel (ofrendas, armería, fusiones y picos solo piden de estos). */
export const minerales = (tier: number) => IDS_MINERALES.filter((i) => MINERALES[i].tier === tier && !MINERALES[i].zona);
/** Todos los de un nivel, exclusivos incluidos (inventario). */
export const mineralesTier = (tier: number) => IDS_MINERALES.filter((i) => MINERALES[i].tier === tier);
export const exclusivosDe = (zona: number) => IDS_MINERALES.filter((i) => MINERALES[i].zona === zona);
export const terrenoDe = (m: Mineral) => m.terr ? (m.tier >= 7 ? [] : m.terr) : [...new Set(m.amb.flatMap((a) => (a === 'cueva' ? [] : TERRENO_AMB[a])))];

// ---------------- picos ----------------
export interface Pico { nivel: number; id: string; nombre: string; color: string; durabilidad: number; velocidad: number; receta: { mineral?: string; n: number }[]; madera: number }
export const PICOS: Pico[] = [
  { nivel: 0, id: 'pico_madera', nombre: 'Pico de madera', color: '#a8804a', durabilidad: 40, velocidad: 1, receta: [], madera: 8 },
  { nivel: 1, id: 'pico_piedra', nombre: 'Pico de piedra', color: '#9a8a8a', durabilidad: 90, velocidad: 1.3, receta: [{ mineral: 'granito', n: 3 }, { mineral: 'silex', n: 2 }], madera: 4 },
  { nivel: 2, id: 'pico_bronce', nombre: 'Pico de bronce', color: '#d8803a', durabilidad: 170, velocidad: 1.7, receta: [{ mineral: 'cobre_nativo', n: 4 }, { mineral: 'estano', n: 2 }], madera: 3 },
  { nivel: 3, id: 'pico_hierro', nombre: 'Pico de hierro', color: '#b8c0c8', durabilidad: 300, velocidad: 2.2, receta: [{ mineral: 'hierro', n: 5 }, { mineral: 'carbon', n: 2 }], madera: 3 },
  { nivel: 4, id: 'pico_acero', nombre: 'Pico de acero', color: '#8a98a8', durabilidad: 520, velocidad: 2.8, receta: [{ mineral: 'magnetita', n: 4 }, { mineral: 'cromo', n: 3 }, { mineral: 'carbon', n: 3 }], madera: 2 },
  { nivel: 5, id: 'pico_oro', nombre: 'Pico de platino y oro', color: '#f2c230', durabilidad: 800, velocidad: 3.4, receta: [{ mineral: 'platino', n: 3 }, { mineral: 'oro', n: 4 }], madera: 2 },
  { nivel: 6, id: 'pico_diamante', nombre: 'Pico de diamante', color: '#c8f0ff', durabilidad: 1200, velocidad: 4.1, receta: [{ mineral: 'diamante_bruto', n: 4 }, { mineral: 'titanio', n: 2 }], madera: 2 },
  { nivel: 7, id: 'pico_mithril', nombre: 'Pico de mithril', color: '#9ad8f0', durabilidad: 1800, velocidad: 5, receta: [{ mineral: 'mithril', n: 4 }, { mineral: 'piedra_lunar', n: 2 }], madera: 1 },
  { nivel: 8, id: 'pico_eter', nombre: 'Pico de éter', color: '#7fe0ff', durabilidad: 2600, velocidad: 6, receta: [{ mineral: 'eter_cristalizado', n: 4 }, { mineral: 'cristal_arcano', n: 3 }], madera: 1 },
  { nivel: 9, id: 'pico_draconita', nombre: 'Pico de draconita', color: '#ff4a2a', durabilidad: 4000, velocidad: 7.5, receta: [{ mineral: 'draconita', n: 4 }, { mineral: 'fragmento_estelar', n: 3 }], madera: 1 },
];
export interface Equipo { /** picos de minero (para los edificios de mina) por nivel */ reserva?: Record<number, number>; minerales: Record<string, number>; picos: Record<number, number>; /** minerales ya vistos alguna vez (aunque se gasten) */ vistos?: Record<string, 1>;
  /** v0.99.67: madera de cada especie de árbol (índice de mundo/arboles ESPECIES), para las armas de fusión */ maderas?: Record<number, number>; /** mejor hacha que tiene (herramientas.ts) y qué lleva en la mano */ hacha?: number; mano?: import('./herramientas').Mano }
export const nuevoEquipo = (): Equipo => ({ minerales: {}, picos: { 0: PICOS[0].durabilidad }, });
export function normalizarEquipo(e: Partial<Equipo> | undefined): Equipo { return { ...(e?.hacha ? { hacha: e.hacha } : {}), ...(e?.mano ? { mano: e.mano } : {}), reserva: e?.reserva ?? {}, minerales: e?.minerales ?? {}, vistos: e?.vistos ?? {}, maderas: e?.maderas ?? {}, picos: e?.picos && Object.keys(e.picos).length ? e.picos : { 0: PICOS[0].durabilidad } }; }
export const madera = (q: Equipo, especie: number) => q.maderas?.[especie] ?? 0;
export function darMadera(q: Equipo, especie: number, n = 1): boolean { const m = (q.maderas ??= {}), nueva = !m[especie]; m[especie] = (m[especie] ?? 0) + n; return nueva; }
export const tiene = (q: Equipo, id: string) => q.minerales[id] ?? 0;
export const mejorPico = (q: Equipo): Pico => PICOS.filter((p) => (q.picos[p.nivel] ?? 0) > 0).sort((a, b) => b.nivel - a.nivel)[0] ?? PICOS[0];
/** ¿Puede minar este mineral con su mejor pico? */
export const puedeMinar = (q: Equipo, id: string) => (q.picos[mejorPico(q).nivel] ?? 0) > 0 && mejorPico(q).nivel >= MINERALES[id].tier;
/** Segundos que se tarda en sacar una unidad (más duro y pico flojo = más lento). */
export const tiempoMinado = (id: string, p: Pico) => Math.max(0.35, (0.9 + MINERALES[id].tier * 0.55) / p.velocidad);
export function motivoNoCraftear(q: Equipo, madera: number, p: Pico): string | null {
  if ((q.picos[p.nivel] ?? 0) > 0) return 'Ya tienes ese pico.';
  if (madera < p.madera) return `Te falta madera (${p.madera}).`;
  for (const r of p.receta) if (tiene(q, r.mineral!) < r.n) return `Te falta ${MINERALES[r.mineral!].nombre.toLowerCase()} (${tiene(q, r.mineral!)}/${r.n}).`;
  return null;
}
export function craftear(q: Equipo, p: Pico) { for (const r of p.receta) q.minerales[r.mineral!] -= r.n; q.picos[p.nivel] = p.durabilidad; }
/** Añade minerales. Devuelve true si es el primer mineral de ese tipo. */
export function dar(q: Equipo, id: string, n = 1): boolean { const nuevo = !q.vistos?.[id]; (q.vistos ??= {})[id] = 1; q.minerales[id] = (q.minerales[id] ?? 0) + n; return nuevo; }
/** Gasta un uso del pico que se usa; si se rompe lo quita. Devuelve true si se rompió. */
export function gastar(q: Equipo, p: Pico, n = 1): boolean {
  q.picos[p.nivel] = (q.picos[p.nivel] ?? 0) - n;
  if (q.picos[p.nivel] <= 0) { if (p.nivel > 0) delete q.picos[p.nivel]; else q.picos[0] = 0; return true; }
  return false;
}

/** Picos de minero para las minas (uno por minero). Misma receta que el pico del Rey, pero se hacen en serie. */
export const motivoNoCrearMineros = (q: Equipo, madera: number, p: Pico, n = 1): string | null => {
  if (madera < p.madera * n) return `Te falta madera (${p.madera * n}).`;
  for (const r of p.receta) if (tiene(q, r.mineral!) < r.n * n) return `Te falta ${MINERALES[r.mineral!].nombre.toLowerCase()} (${tiene(q, r.mineral!)}/${r.n * n}).`;
  return null;
};
export function craftearMineros(q: Equipo, p: Pico, n = 1) { for (const r of p.receta) q.minerales[r.mineral!] -= r.n * n; (q.reserva ??= {})[p.nivel] = (q.reserva[p.nivel] ?? 0) + n; }
/** Desgaste: se rompe un pico de minero del nivel dado (si queda alguno). */
export function romperMinero(q: Equipo, nivel: number): boolean { if ((q.reserva?.[nivel] ?? 0) <= 0) return false; q.reserva![nivel]--; return true; }
/** Lo que dice el botón junto a una veta: si falta el pico, se sabe antes de pulsar. */
export const textoPicar = (e: Parameters<typeof puedeMinar>[0], id: string): string => { const m = MINERALES[id]; return puedeMinar(e, id) ? `Picar ${m.nombre.toLowerCase()} (E)` : `${m.nombre}: te falta un ${PICOS[m.tier].nombre.toLowerCase()} (U)`; };
