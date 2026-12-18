// Catálogo de 150 especies (100 + 50 variedades) de árbol. Solo DECORA el mapa (no cambia el terreno, que está aprobado):
// decide qué especie se dibuja en cada casilla arbolada según el bioma, el frío y la zona (arboledas).
import { T, azar, temperatura, hayArbol } from './mundo';
import { ARBOLES as VAR, zonaDe } from '../juego/variedades';

export type Forma =
  | 'redondo' | 'pino' | 'abeto' | 'acacia' | 'paraguas' | 'palmera' | 'sauce' | 'cipres' | 'alamo'
  | 'baobab' | 'frutal' | 'seco' | 'hongo' | 'cristal' | 'engranaje' | 'helecho' | 'mangle';
export type Zona = 'frio' | 'templado' | 'selva' | 'sabana' | 'desierto' | 'pantano' | 'costa' | 'volcan' | 'montana' | 'magico';

export interface Especie {
  nombre: string;
  forma: Forma;
  zona: Zona;
  /** Color base de la copa; las sombras y brillos se sacan de él. */
  hoja: string;
  tronco: string;
  /** Frutos, flores, brasas, engranajes… (opcional). */
  acento?: string;
  /** Copa con nieve encima. */
  nieve?: boolean;
  /** v0.99.84: id de una de las 50 variedades de juego/variedades.ts (se dibujan con render/variedades.ts). */
  pintor?: string;
}

const E = (nombre: string, forma: Forma, zona: Zona, hoja: string, tronco: string, acento?: string, nieve?: boolean): Especie =>
  ({ nombre, forma, zona, hoja, tronco, acento, nieve });

const MARRON = '#6b4428', OSCURO = '#4a2f1c', GRIS = '#8a8378', BLANCO = '#e8e4da';

/** Las 100 especies originales; las recetas de fusión solo usan estas (así no cambian al añadir variedades). */
export const N_ESPECIES_BASE = 100;
export const ESPECIES: Especie[] = [
  // ---- Frío (bosques del norte y tundra) ----
  E('Pino silvestre', 'pino', 'frio', '#2f6b3a', MARRON),
  E('Pino de escarcha', 'pino', 'frio', '#2a5e36', MARRON, undefined, true),
  E('Abeto rojo', 'abeto', 'frio', '#2a5a34', '#5a3424'),
  E('Abeto blanco', 'abeto', 'frio', '#3a6e50', MARRON, undefined, true),
  E('Pícea azul', 'abeto', 'frio', '#3e6e78', MARRON),
  E('Cedro del norte', 'abeto', 'frio', '#2e5a3e', OSCURO),
  E('Pino negro', 'pino', 'frio', '#1f4630', OSCURO),
  E('Tejo', 'redondo', 'frio', '#1e4a2a', '#5a2a1c', '#c0283a'),
  E('Abedul blanco', 'alamo', 'frio', '#6a9a3e', BLANCO),
  E('Abedul plateado', 'alamo', 'frio', '#8aa860', '#d4d8dc'),
  E('Serbal de cazadores', 'frutal', 'frio', '#4a7a36', MARRON, '#e0402a'),
  E('Alerce boreal', 'abeto', 'frio', '#8a9a3a', MARRON),
  // ---- Templado (bosques, praderas) ----
  E('Roble común', 'redondo', 'templado', '#3f8a34', MARRON),
  E('Roble albar', 'redondo', 'templado', '#4a8e3a', '#5e3c24'),
  E('Haya', 'redondo', 'templado', '#4f9a40', GRIS),
  E('Castaño', 'frutal', 'templado', '#3f7e30', MARRON, '#8a5a28'),
  E('Nogal', 'redondo', 'templado', '#467a32', OSCURO),
  E('Fresno', 'alamo', 'templado', '#5a9a44', GRIS),
  E('Arce rojo', 'redondo', 'templado', '#b8402a', MARRON),
  E('Arce dorado', 'redondo', 'templado', '#d09a2a', MARRON),
  E('Tilo', 'redondo', 'templado', '#62a24a', MARRON),
  E('Olmo', 'redondo', 'templado', '#3c7a30', OSCURO),
  E('Álamo blanco', 'alamo', 'templado', '#8ab070', '#c8c4b8'),
  E('Chopo', 'cipres', 'templado', '#5a9a3e', GRIS),
  E('Cerezo en flor', 'frutal', 'templado', '#e8a0b8', OSCURO, '#ffe0ec'),
  E('Manzano', 'frutal', 'templado', '#4a9038', MARRON, '#d8302a'),
  E('Peral', 'frutal', 'templado', '#4e9a3c', MARRON, '#e0cc4a'),
  E('Almendro', 'frutal', 'templado', '#f0e8ee', OSCURO, '#f4b8cc'),
  E('Ciruelo', 'frutal', 'templado', '#4a8a38', OSCURO, '#6a2a7a'),
  E('Encina', 'redondo', 'templado', '#3a5e2c', OSCURO),
  E('Alcornoque', 'redondo', 'templado', '#46663a', '#a8603a'),
  E('Plátano de sombra', 'redondo', 'templado', '#5c9e3c', '#b0a890'),
  E('Ciprés', 'cipres', 'templado', '#2c5a2e', MARRON),
  E('Olivo', 'redondo', 'templado', '#8a9a6a', '#7a6a58', '#3a3a2a'),
  E('Avellano', 'frutal', 'templado', '#5a8e3e', MARRON, '#a8783a'),
  // ---- Selva ----
  E('Ceiba', 'redondo', 'selva', '#2c6e2a', '#9a8a70'),
  E('Caoba', 'redondo', 'selva', '#2a5e26', '#7a3a1e'),
  E('Kapok', 'paraguas', 'selva', '#327a2e', '#8a8070'),
  E('Teca', 'redondo', 'selva', '#3a7a2a', MARRON),
  E('Higuera estranguladora', 'mangle', 'selva', '#2a6a2a', '#6a5a3a'),
  E('Cacao', 'frutal', 'selva', '#2e6e2c', MARRON, '#c8782a'),
  E('Mango', 'frutal', 'selva', '#2a6a2a', MARRON, '#f0a030'),
  E('Helecho arbóreo', 'helecho', 'selva', '#3a8a3a', '#5a4a2a'),
  E('Bambú gigante', 'cipres', 'selva', '#7ab04a', '#a0b050'),
  E('Banano', 'palmera', 'selva', '#5aa040', '#7a8a3a', '#e8d040'),
  E('Palma real', 'palmera', 'selva', '#3a8a34', '#a09888'),
  E('Árbol de orquídeas', 'frutal', 'selva', '#2c6e2a', MARRON, '#c060d0'),
  E('Jacarandá', 'frutal', 'selva', '#8a6ad0', OSCURO, '#b8a0f0'),
  // ---- Sabana ----
  E('Acacia espinosa', 'acacia', 'sabana', '#7a8f34', MARRON),
  E('Acacia paraguas', 'paraguas', 'sabana', '#6a8a30', MARRON),
  E('Baobab', 'baobab', 'sabana', '#6a8a3a', '#a08068'),
  E('Árbol de las salchichas', 'baobab', 'sabana', '#5a8a3a', '#8a6a50', '#8a5a30'),
  E('Marula', 'acacia', 'sabana', '#8a9a3a', MARRON, '#d8c040'),
  E('Mopane', 'redondo', 'sabana', '#9a9a48', '#7a5a3a'),
  E('Karité', 'frutal', 'sabana', '#6a8a3a', MARRON, '#c8b060'),
  E('Drago', 'paraguas', 'sabana', '#4a7a4a', '#9a9070'),
  // ---- Desierto ----
  E('Palmera datilera', 'palmera', 'desierto', '#6a9a3a', '#a07848', '#c07830'),
  E('Mezquite', 'acacia', 'desierto', '#7a8a40', '#5a3a22'),
  E('Árbol de Josué', 'seco', 'desierto', '#7a8a3a', '#8a7a5a', '#8aa048'),
  E('Palo verde', 'acacia', 'desierto', '#a0b050', '#7a9a40'),
  E('Árbol del incienso', 'seco', 'desierto', '#8a8a50', '#b0a080', '#d8d0a0'),
  E('Saxaul', 'seco', 'desierto', '#8a8a5a', '#6a5a40'),
  E('Tamarisco', 'cipres', 'desierto', '#9aa070', '#7a5a3a'),
  // ---- Ciénaga ----
  E('Sauce llorón', 'sauce', 'pantano', '#6aa040', MARRON),
  E('Ciprés calvo', 'cipres', 'pantano', '#6a7a3a', '#7a5a40'),
  E('Mangle', 'mangle', 'pantano', '#3a6a2a', '#5a4030'),
  E('Aliso', 'alamo', 'pantano', '#3e6e30', '#5a5048'),
  E('Tupelo', 'redondo', 'pantano', '#4a6a30', '#5a4a3a'),
  E('Sauce cabruno', 'sauce', 'pantano', '#7a9a50', GRIS),
  E('Árbol de la niebla', 'sauce', 'pantano', '#7a9a90', '#6a6a60'),
  // ---- Costa ----
  E('Cocotero', 'palmera', 'costa', '#4a9a3a', '#a08868', '#7a5028'),
  E('Pino marítimo', 'paraguas', 'costa', '#3a6a3a', '#7a4a2a'),
  E('Pino piñonero', 'paraguas', 'costa', '#2e6a30', '#8a5a34'),
  E('Palmito', 'helecho', 'costa', '#6a9a50', '#8a7a5a'),
  E('Uva de playa', 'frutal', 'costa', '#5a9a40', MARRON, '#6a2a6a'),
  E('Tamarindo', 'acacia', 'costa', '#5a8a3a', MARRON, '#9a6a3a'),
  // ---- Tierra volcánica ----
  E('Árbol calcinado', 'seco', 'volcan', '#3a3430', '#2a2420'),
  E('Árbol de brasas', 'seco', 'volcan', '#3a2a24', '#2a1e1a', '#ff7a2a'),
  E('Pino de ceniza', 'pino', 'volcan', '#5a5a54', '#3a3030'),
  E('Drago de lava', 'paraguas', 'volcan', '#6a3a2a', '#3a2a24', '#ff9a3a'),
  E('Árbol de obsidiana', 'cristal', 'volcan', '#2a2238', '#1a1420'),
  E('Sabina de azufre', 'redondo', 'volcan', '#a0a03a', '#4a3a2a'),
  // ---- Montaña y colinas ----
  E('Pino retorcido', 'paraguas', 'montana', '#2e5a34', '#6a4a30'),
  E('Sabina albar', 'redondo', 'montana', '#3a5a3a', '#6a4a34'),
  E('Pino de montaña', 'pino', 'montana', '#2a5634', MARRON),
  E('Enebro', 'cipres', 'montana', '#3a5e44', MARRON, '#4a5aa0'),
  E('Alerce alpino', 'abeto', 'montana', '#9aa040', MARRON),
  E('Serbal de roca', 'frutal', 'montana', '#4a7a3a', MARRON, '#e0602a'),
  E('Abeto de cumbre', 'abeto', 'montana', '#2a5034', OSCURO, undefined, true),
  E('Haya de altura', 'redondo', 'montana', '#5a8a3a', GRIS),
  // ---- Mágicos (fantasía y vapor; aparecen muy de vez en cuando en cualquier sitio) ----
  E('Árbol de cristal', 'cristal', 'magico', '#6ac8e8', '#5a6a7a'),
  E('Árbol de éter', 'cristal', 'magico', '#a070e0', '#4a3a6a'),
  E('Seta gigante roja', 'hongo', 'magico', '#c0302a', '#e8dcc0', '#ffffff'),
  E('Seta gigante azul', 'hongo', 'magico', '#3a5ac0', '#d0d0e0', '#a0f0ff'),
  E('Árbol de engranajes', 'engranaje', 'magico', '#4a7a3a', '#8a6a3a', '#c8963a'),
  E('Árbol de cobre', 'engranaje', 'magico', '#b8703a', '#6a4a2a', '#e8c070'),
  E('Árbol de escamas de dragón', 'redondo', 'magico', '#2a8a6a', '#3a2a24'),
  E('Sangre de dragón', 'paraguas', 'magico', '#8a2a2a', '#5a3a2a'),
  E('Sauce de luz', 'sauce', 'magico', '#d8e870', '#c8c0a0'),
  E('Árbol lunar', 'redondo', 'magico', '#b8c8e8', '#8a90a8'),
  // ---- v0.99.84: 50 variedades nuevas (parientes de colores y nombres distintos + fantasía) ----
  ...Object.entries(VAR).map(([id, d]): Especie => ({ nombre: d.nombre, forma: 'redondo', zona: zonaDe(d), hoja: d.c1, tronco: d.tronco, acento: d.flor, pintor: id })),
];

const POR_ZONA = new Map<Zona, number[]>();
ESPECIES.forEach((e, i) => { const l = POR_ZONA.get(e.zona) ?? []; l.push(i); POR_ZONA.set(e.zona, l); });
export const especiesDeZona = (z: Zona) => POR_ZONA.get(z) ?? [];

/** ¿Hay árbol en esta casilla según su bioma? (h = el azar de decoración de la casilla). Devuelve la zona o null.
 *  En bosque, selva, taiga y manglar manda `hayArbol` (los mismos árboles que se pueden talar). */
function zonaArbol(tipo: number, x: number, y: number, h: number): Zona | null {
  switch (tipo) {
    case T.BOSQUE: return hayArbol(tipo, x, y) ? (temperatura(x, y, 0) < 0.4 ? 'frio' : 'templado') : null;
    case T.SELVA: return hayArbol(tipo, x, y) ? 'selva' : null;
    case T.TAIGA: return hayArbol(tipo, x, y) ? 'frio' : null;
    case T.BOSQUE_ESCARCHA: return null; // v0.99.190: árboles de escarcha propios (render/mapa.ts)
    case T.MANGLAR: return hayArbol(tipo, x, y) ? 'pantano' : null;
    case T.TUNDRA: return h < 0.03 ? 'frio' : null;
    case T.COLINA: return h < 0.02 ? 'montana' : null;
    case T.MONTANA: return h >= 0.05 && h < 0.06 ? 'montana' : null;
    case T.PRADERA: return h < 0.006 ? 'templado' : null;
    case T.ESTEPA: return h < 0.008 ? 'templado' : null;
    case T.SABANA: return h < 0.025 ? 'sabana' : null;
    case T.DESIERTO: return h < 0.004 ? 'desierto' : null;
    case T.TIERRAS_ROJAS: return h < 0.006 ? 'desierto' : null;
    case T.ARENA: return h < 0.008 ? 'costa' : null;
    case T.CIENAGA: return h < 0.04 ? 'pantano' : null;
    case T.VOLCAN: return h < 0.015 ? 'volcan' : null;
    default: return null;
  }
}

const SIEMPRE_VERDE = new Set<Forma>(['pino', 'abeto', 'cipres', 'palmera', 'helecho', 'cristal', 'hongo', 'engranaje', 'seco', 'mangle']);
/** ¿Pierde la hoja en otoño/invierno? (las de climas fríos y templados que no son coníferas). */
const PERENNES = new Set(['Encina', 'Alcornoque', 'Olivo', 'Tejo', 'Sabina albar', 'Sabina de azufre']);
export const esCaduco = (e: Especie) => !SIEMPRE_VERDE.has(e.forma) && !PERENNES.has(e.nombre) && (e.zona === 'templado' || e.zona === 'frio' || e.zona === 'montana' || e.zona === 'pantano');

/** Especie de árbol dibujada en (x, y), o -1 si no hay. Los árboles se agrupan en arboledas de la misma especie. */
export function especieEn(tipo: number, x: number, y: number, h = azar(x, y, 77)): number {
  let zona = zonaArbol(tipo, x, y, h);
  if (!zona) return -1;
  if (azar(x, y, 93) < 0.012) zona = 'magico';
  const lista = especiesDeZona(zona);
  // Arboleda: celdas de ~8 casillas con bordes irregulares; dentro, una especie principal y otra que la acompaña.
  const gx = Math.floor((x + azar(x >> 2, y >> 2, 94) * 4) / 8), gy = Math.floor((y + azar(x >> 2, y >> 2, 95) * 4) / 8);
  const base = Math.floor(azar(gx, gy, 96) * lista.length);
  const otra = azar(x, y, 97) < 0.3 ? 1 + Math.floor(azar(gx, gy, 98) * (lista.length - 1)) : 0;
  return lista[(base + otra) % lista.length];
}
