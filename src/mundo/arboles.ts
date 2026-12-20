// Catálogo de 150 especies (100 + 50 variedades) de árbol. Solo DECORA el mapa (no cambia el terreno, que está aprobado):
// decide qué especie se dibuja en cada casilla arbolada según el bioma, el frío y la zona (arboledas).
import { T, azar, temperatura, hayArbol } from './mundo';
import { ARBOLES as VAR, zonaDe } from '../juego/variedades';

export type Forma =
  | 'redondo' | 'pino' | 'abeto' | 'acacia' | 'paraguas' | 'palmera' | 'sauce' | 'cipres' | 'alamo'
  | 'baobab' | 'frutal' | 'seco' | 'hongo' | 'cristal' | 'engranaje' | 'helecho' | 'mangle';
export type Zona = 'frio' | 'templado' | 'selva' | 'sabana' | 'desierto' | 'pantano' | 'costa' | 'volcan' | 'montana' | 'magico'
  // v0.99.347: zonas de los árboles propios del Poniente (Z2) y de las Tierras Reinadas (Z3)
  | 'isla' | 'hundido' | 'isla_volcan' | 'arcano' | 'cristal' | 'ceniza' | 'brea' | 'chatarra' | 'canon';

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
  /** v0.99.347: lo que deja al talarlo además de su madera (id de flora.ts ITEMS) y la zona del mundo de la que es propio */
  da?: string; zonaMundo?: number;
}

const E = (nombre: string, forma: Forma, zona: Zona, hoja: string, tronco: string, acento?: string, nieve?: boolean): Especie =>
  ({ nombre, forma, zona, hoja, tronco, acento, nieve });

const MARRON = '#6b4428', OSCURO = '#4a2f1c', GRIS = '#8a8378', BLANCO = '#e8e4da';
/** v0.99.347: árboles del Poniente y las Reinadas. nombre | forma | zona | hoja | tronco | acento | lo que deja al talarlo */
function ARBOLES_ZONAS(): Especie[] {
  const Z = (zm: number, l: [string, Forma, Zona, string, string, string | undefined, string][]) => l.map(([nombre, forma, zona, hoja, tronco, acento, da]) => ({ nombre, forma, zona, hoja, tronco, acento, da, zonaMundo: zm }));
  return [
    ...Z(2, [
      ['Palmera de las brumas', 'palmera', 'isla', '#5a9a8a', '#8a6a4a', '#e8f0f0', 'coco'], ['Pino de acantilado', 'pino', 'isla', '#2a6a5a', MARRON, undefined, 'ambar'],
      ['Ciprés marino', 'cipres', 'isla', '#2a5a5a', OSCURO, undefined, 'aceituna'], ['Olivo de la sal', 'redondo', 'isla', '#7a9a7a', GRIS, '#4a5a3a', 'aceituna'],
      ['Higuera de las gaviotas', 'frutal', 'isla', '#4a8a4a', '#7a5a3a', '#6a3a6a', 'uva'], ['Naranjo isleño', 'frutal', 'isla', '#3a8a3a', MARRON, '#f0902a', 'naranja'],
      ['Palmera faro', 'palmera', 'isla', '#4a9a5a', '#8a6a4a', '#ffd86a', 'coco'], ['Acacia del viento', 'acacia', 'isla', '#7aa85a', '#6a4a2a', undefined, 'miel'],
      ['Pino paraguas de los pilares', 'paraguas', 'isla', '#3a7a4a', '#5a3a24', undefined, 'castana'], ['Árbol de nácar', 'redondo', 'isla', '#e8dce8', '#b8a8b8', '#ffffff', 'perla'],
      ['Limonero de tormenta', 'frutal', 'isla', '#4a8a5a', MARRON, '#f0e040', 'naranja'], ['Álamo de espuma', 'alamo', 'isla', '#a8d8c8', '#c8c0b0', undefined, 'miel'],
      ['Tejo de los náufragos', 'abeto', 'isla', '#2a4a3a', OSCURO, '#c83a3a', 'baya_roja'], ['Dragonero de isla', 'paraguas', 'isla', '#3a6a4a', '#7a6a5a', '#c82a2a', 'ambar'],
      ['Granado marino', 'frutal', 'isla', '#3a7a3a', MARRON, '#d82a4a', 'baya_roja'], ['Platanera de la costa', 'palmera', 'isla', '#5aa84a', '#7a8a4a', '#f0d84a', 'platano'],
      ['Sauce de sal', 'sauce', 'isla', '#b8d0c0', GRIS, undefined, 'hierba_curativa'], ['Ciprés del faro', 'cipres', 'isla', '#3a5a4a', OSCURO, '#ffe08a', 'ambar'],
      ['Arce de las gaviotas', 'redondo', 'isla', '#c86a3a', MARRON, undefined, 'miel'], ['Laurel de los marinos', 'redondo', 'isla', '#3a6a3a', MARRON, undefined, 'hierba_curativa'],
      ['Mangle de marea alta', 'mangle', 'hundido', '#3a6a4a', '#5a4a3a', undefined, 'junco'], ['Sauce ahogado', 'sauce', 'hundido', '#4a7a6a', '#4a4a3a', undefined, 'loto'],
      ['Árbol de coral rojo', 'cristal', 'hundido', '#e85a5a', '#a83a3a', '#ffb0a0', 'perla'], ['Árbol de coral azul', 'cristal', 'hundido', '#4a8ae8', '#2a5aa8', '#b0d8ff', 'perla'],
      ['Alga gigante', 'helecho', 'hundido', '#3a7a3a', '#2a5a2a', undefined, 'junco'], ['Mangle de perlas', 'mangle', 'hundido', '#4a7a5a', '#6a5a4a', '#f0f0ff', 'perla'],
      ['Ciprés de los pecios', 'cipres', 'hundido', '#2a4a4a', '#3a3a30', undefined, 'ambar'], ['Hongo de las mareas', 'hongo', 'hundido', '#7ab8c8', '#d8d8c8', '#e8f8ff', 'seta_luminosa'],
      ['Sauce de anémonas', 'sauce', 'hundido', '#c86ab8', '#6a4a5a', '#ffd0f0', 'flor_luna'], ['Palmera sumergida', 'palmera', 'hundido', '#3a6a5a', '#5a5a4a', undefined, 'coco'],
      ['Árbol esponja', 'redondo', 'hundido', '#d8b84a', '#8a7a4a', '#f0e08a', 'miel'], ['Helecho de espuma', 'helecho', 'hundido', '#8ac8b8', '#4a6a5a', undefined, 'hierba_curativa'],
      ['Mangle de la luna', 'mangle', 'hundido', '#5a6a8a', '#4a4a5a', '#e8e8ff', 'flor_luna'], ['Árbol de las medusas', 'hongo', 'hundido', '#c8a8f0', '#e8e0f0', '#ffffff', 'seta_luminosa'],
      ['Sauce de las sirenas', 'sauce', 'hundido', '#5aa8a8', '#4a5a5a', '#c8f8ff', 'perla'],
      ['Baobab de lava', 'baobab', 'isla_volcan', '#5a5a3a', '#3a2a24', '#ff6a2a', 'flor_fuego'], ['Palmera de ceniza', 'palmera', 'isla_volcan', '#6a6a5a', '#3a3a34', undefined, 'coco'],
      ['Árbol de obsidiana isleña', 'cristal', 'isla_volcan', '#2a2a34', '#1a1a20', '#8a5aff', 'ambar'], ['Helecho volcánico', 'helecho', 'isla_volcan', '#5a7a3a', '#3a2a1a', '#ff8a3a', 'flor_fuego'],
      ['Tronco ardiente', 'seco', 'isla_volcan', '#4a3a2a', '#2a1a14', '#ff5a1a', 'flor_fuego'], ['Pino de azufre', 'pino', 'isla_volcan', '#7a7a3a', '#4a3a24', '#f0e040', 'ambar'],
      ['Ciprés de brasas', 'cipres', 'isla_volcan', '#3a3a2a', '#2a1a14', '#ff7a2a', 'flor_fuego'], ['Acacia de basalto', 'acacia', 'isla_volcan', '#4a5a3a', '#2a2a2a', undefined, 'cardo'],
      ['Higuera del cráter', 'frutal', 'isla_volcan', '#4a6a3a', '#3a2a1a', '#a82a2a', 'baya_roja'], ['Palo de humo', 'seco', 'isla_volcan', '#6a6a6a', '#3a3a3a', '#c8c8c8', 'cardo'],
      ['Árbol de piedra pómez', 'redondo', 'isla_volcan', '#c8c0a8', '#8a8478', undefined, 'polvo_fosil'], ['Sauce de ceniza caliente', 'sauce', 'isla_volcan', '#7a6a5a', '#3a2a24', '#ff9a4a', 'flor_fuego'],
      ['Hongo de vapor', 'hongo', 'isla_volcan', '#d8a87a', '#c8b8a8', '#ffe0c0', 'seta_comestible'], ['Baobab del géiser', 'baobab', 'isla_volcan', '#6a8a5a', '#5a4a3a', '#a8e8ff', 'raiz_geiser'],
      ['Árbol de lava fría', 'cristal', 'isla_volcan', '#3a2a2a', '#1a1414', '#ff3a1a', 'ambar'],
    ]),
    ...Z(3, [
      ['Sauce de luz arcana', 'sauce', 'arcano', '#c8a8ff', '#6a4a8a', '#ffffff', 'flor_luna'], ['Roble rúnico', 'redondo', 'arcano', '#7a5ab8', '#4a3a5a', '#c8f0ff', 'seta_magica'],
      ['Hongo arcano gigante', 'hongo', 'arcano', '#a87aff', '#d8c8e8', '#ffe8ff', 'seta_magica'], ['Árbol del éter arcano', 'redondo', 'arcano', '#7fe0ff', '#4a6a8a', '#ffffff', 'liquen_aurora'],
      ['Ciprés de las estrellas', 'cipres', 'arcano', '#3a3a7a', '#2a2a4a', '#fff8c8', 'flor_luna'], ['Álamo de plata arcana', 'alamo', 'arcano', '#d8dce8', '#9a9aa8', '#c8a8ff', 'flor_blanca'],
      ['Helecho de runas', 'helecho', 'arcano', '#6a5ab8', '#3a2a5a', '#c8f0ff', 'seta_magica'], ['Frutal de las hadas', 'frutal', 'arcano', '#8a6ad8', '#5a3a6a', '#ff8ae8', 'baya_azul'],
      ['Sauce lunar del bosque arcano', 'sauce', 'arcano', '#a8b8e8', '#5a5a7a', '#e8e8ff', 'flor_luna'], ['Abeto de amatista', 'abeto', 'arcano', '#8a5ad8', '#4a2a5a', undefined, 'ambar'],
      ['Árbol de los ojos', 'redondo', 'arcano', '#5a8a7a', '#3a3a2a', '#ffe04a', 'seta_magica'], ['Paraguas de bruma violeta', 'paraguas', 'arcano', '#9a7ac8', '#4a3a4a', undefined, 'flor_luna'],
      ['Árbol de cuarzo', 'cristal', 'cristal', '#e8e4f0', '#b8b0c8', '#ffffff', 'ambar'], ['Árbol de amatista', 'cristal', 'cristal', '#9a5ad8', '#6a3a8a', '#e0c0ff', 'ambar'],
      ['Árbol de topacio', 'cristal', 'cristal', '#f0a838', '#a87028', '#fff0c0', 'ambar'], ['Árbol de esmeralda', 'cristal', 'cristal', '#2ad86a', '#1a8a4a', '#c0ffd8', 'ambar'],
      ['Árbol de rubí', 'cristal', 'cristal', '#e8283a', '#a01828', '#ffc0c8', 'ambar'], ['Árbol de zafiro', 'cristal', 'cristal', '#3a6af0', '#2a4aa8', '#c0d8ff', 'ambar'],
      ['Ciprés de vidrio', 'cipres', 'cristal', '#c8f0ff', '#8ab8c8', '#ffffff', 'flor_hielo'], ['Abeto de cristal cantor', 'abeto', 'cristal', '#d8c8ff', '#8a7ab8', '#ffffff', 'flor_hielo'],
      ['Árbol carbonizado', 'seco', 'ceniza', '#3a3030', '#1a1414', '#ff5a2a', 'polvo_fosil'], ['Pino de ascuas', 'pino', 'ceniza', '#4a3a2a', '#2a1a14', '#ff7a2a', 'flor_fuego'],
      ['Baobab de ceniza', 'baobab', 'ceniza', '#6a5a5a', '#3a2a2a', undefined, 'cardo'], ['Árbol de escamas de la grieta', 'redondo', 'ceniza', '#2a8a4a', '#3a2a24', '#ff4a2a', 'escama'],
      ['Acacia de brasas', 'acacia', 'ceniza', '#5a4a3a', '#2a1a14', '#ff6a1a', 'flor_fuego'], ['Ciprés del humo', 'cipres', 'ceniza', '#5a5a5a', '#2a2a2a', undefined, 'cardo'],
      ['Árbol del dragón dormido', 'paraguas', 'ceniza', '#3a6a3a', '#4a2a1a', '#ff3a1a', 'escama'], ['Tronco de hueso', 'seco', 'ceniza', '#e8dcc0', '#c8b898', undefined, 'colmillo'],
      ['Helecho de fuego', 'helecho', 'ceniza', '#c84a2a', '#5a2a1a', '#ffd04a', 'flor_fuego'], ['Árbol de la grieta', 'baobab', 'ceniza', '#5a2a2a', '#2a1414', '#ff2a1a', 'ambar'],
      ['Mangle de brea', 'mangle', 'brea', '#2a3a2a', '#1a1410', undefined, 'grasa'], ['Sauce negro', 'sauce', 'brea', '#2a2a24', '#1a1410', '#5a1a1a', 'grasa'],
      ['Ciprés de alquitrán', 'cipres', 'brea', '#1a2a1a', '#1a1410', undefined, 'grasa'], ['Hongo de brea', 'hongo', 'brea', '#4a3a2a', '#2a2018', '#8a5a2a', 'seta_venenosa'],
      ['Árbol burbuja', 'redondo', 'brea', '#3a3a2a', '#1a1410', '#8a8a6a', 'grasa'], ['Helecho de las ciénagas negras', 'helecho', 'brea', '#2a4a2a', '#1a1410', undefined, 'seta_venenosa'],
      ['Árbol de engranajes oxidados', 'engranaje', 'chatarra', '#b8a888', '#6a5a4a', '#e8c868', 'polvo_fosil'], ['Pino de cobre', 'engranaje', 'chatarra', '#c8743a', '#7a4a2a', '#5aa88a', 'polvo_fosil'],
      ['Árbol de tuercas', 'engranaje', 'chatarra', '#8a8a98', '#5a5a64', '#c8c8d8', 'polvo_fosil'], ['Árbol de latón de los reyes', 'engranaje', 'chatarra', '#e0b858', '#8a6a2a', '#fff0a8', 'polvo_fosil'],
      ['Árbol de muelles', 'engranaje', 'chatarra', '#9ab0c8', '#5a6a7a', undefined, 'polvo_fosil'], ['Álamo oxidado', 'alamo', 'chatarra', '#b85a2a', '#6a3a1a', undefined, 'cardo'],
      ['Acacia de los cañones', 'acacia', 'canon', '#8a7a3a', '#5a3a1a', undefined, 'miel'], ['Paraguas de las mesetas', 'paraguas', 'canon', '#6a7a3a', '#4a2a1a', undefined, 'miel'],
      ['Ciprés de los pilares', 'cipres', 'canon', '#4a5a3a', '#3a2a1a', undefined, 'aceituna'], ['Árbol de piedra roja', 'baobab', 'canon', '#b8684a', '#7a3a2a', undefined, 'polvo_fosil'],
      ['Sabina de las Reinadas', 'abeto', 'canon', '#5a6a4a', '#4a3a2a', '#3a4a8a', 'baya_azul'], ['Olivo de los reyes', 'redondo', 'canon', '#8a9a6a', GRIS, '#3a3a2a', 'aceituna'],
      ['Higuera de los cañones', 'frutal', 'canon', '#5a7a3a', '#5a3a1a', '#6a2a5a', 'uva'], ['Árbol colgante del pilar', 'sauce', 'canon', '#7a8a4a', '#5a4a2a', undefined, 'hierba_curativa'],
    ]),
  ];
}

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
  // ---- v0.99.347: 50 árboles propios del Mar del Poniente (Z2) y 50 de las Tierras Reinadas (Z3) ----
  ...ARBOLES_ZONAS(),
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
    // v0.99.347: árboles propios del Poniente y de las Reinadas (los que se talan: hayArbol)
    case T.ISLA_ACANTILADO: case T.PRADO_MARINO: case T.PILAR: return hayArbol(tipo, x, y) ? 'isla' : null;
    case T.BOSQUE_SUMERGIDO: return hayArbol(tipo, x, y) ? 'hundido' : null;
    case T.ISLA_VOLCANICA: return hayArbol(tipo, x, y) ? 'isla_volcan' : null;
    case T.BOSQUE_ARCANO: return hayArbol(tipo, x, y) ? 'arcano' : null;
    case T.CRISTALES: return hayArbol(tipo, x, y) ? 'cristal' : null;
    case T.CENIZA: case T.GRIETA_DRAGONES: return hayArbol(tipo, x, y) ? 'ceniza' : null;
    case T.BREA: return hayArbol(tipo, x, y) ? 'brea' : null;
    case T.CHATARRAL: return hayArbol(tipo, x, y) ? 'chatarra' : null;
    case T.CANON: case T.BOSQUE_PILARES: return hayArbol(tipo, x, y) ? 'canon' : null;
    default: return null;
  }
}

const ZONAS_PROPIAS = new Set<Zona>(['isla', 'hundido', 'isla_volcan', 'arcano', 'cristal', 'ceniza', 'brea', 'chatarra', 'canon']);
const SIEMPRE_VERDE = new Set<Forma>(['pino', 'abeto', 'cipres', 'palmera', 'helecho', 'cristal', 'hongo', 'engranaje', 'seco', 'mangle']);
/** ¿Pierde la hoja en otoño/invierno? (las de climas fríos y templados que no son coníferas). */
const PERENNES = new Set(['Encina', 'Alcornoque', 'Olivo', 'Tejo', 'Sabina albar', 'Sabina de azufre']);
export const esCaduco = (e: Especie) => !SIEMPRE_VERDE.has(e.forma) && !PERENNES.has(e.nombre) && (e.zona === 'templado' || e.zona === 'frio' || e.zona === 'montana' || e.zona === 'pantano');

/** Especie de árbol dibujada en (x, y), o -1 si no hay. Los árboles se agrupan en arboledas de la misma especie. */
export function especieEn(tipo: number, x: number, y: number, h = azar(x, y, 77)): number {
  let zona = zonaArbol(tipo, x, y, h);
  if (!zona) return -1;
  if (azar(x, y, 93) < 0.012 && !ZONAS_PROPIAS.has(zona)) zona = 'magico';
  const lista = especiesDeZona(zona);
  // Arboleda: celdas de ~8 casillas con bordes irregulares; dentro, una especie principal y otra que la acompaña.
  const gx = Math.floor((x + azar(x >> 2, y >> 2, 94) * 4) / 8), gy = Math.floor((y + azar(x >> 2, y >> 2, 95) * 4) / 8);
  const base = Math.floor(azar(gx, gy, 96) * lista.length);
  const otra = azar(x, y, 97) < 0.3 ? 1 + Math.floor(azar(gx, gy, 98) * (lista.length - 1)) : 0;
  return lista[(base + otra) % lista.length];
}
