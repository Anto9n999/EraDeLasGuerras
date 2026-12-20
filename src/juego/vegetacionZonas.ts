// v0.99.347 — 30 PLANTAS PROPIAS del Mar del Poniente (Z2) y 30 de las Tierras Reinadas (Z3), solo en sus biomas exclusivos.
// Se recogen como las demás (dan ingredientes de flora.ts para pociones y comidas), entran en el recetario del reino
// (recetario.ts reparte todas las plantas) y en el libro del mundo. Lógica pura.
import { T } from '../mundo/mundo';
import type { DefPlanta, Forma, IdItem } from './flora';

// id | nombre | forma | biomas | peso | da | minutos para rebrotar | color 1 | color 2 | texto
type Fila = [string, string, Forma, number[], number, IdItem, number, string, string, string];
const IS = [T.ISLA_ACANTILADO, T.PRADO_MARINO], PI = [T.PILAR], HU = [T.BOSQUE_SUMERGIDO], VI = [T.ISLA_VOLCANICA];
const AC = [T.BOSQUE_ARCANO], CR = [T.CRISTALES], CE = [T.CENIZA, T.GRIETA_DRAGONES], BR = [T.BREA], CH = [T.CHATARRAL], CA = [T.CANON, T.BOSQUE_PILARES];
const Z2: Fila[] = [
  ['brezo_de_sal', 'Brezo de sal', 'arbusto', IS, 8, 'hierba_curativa', 6, '#a87ab8', '#e8e0f0', 'Florece con la sal del viento.'],
  ['clavel_de_acantilado', 'Clavel de acantilado', 'flor', IS, 6, 'flor_blanca', 7, '#e85a8a', '#ffe0f0', 'Cuelga de las paredes de roca.'],
  ['hinojo_marino', 'Hinojo marino', 'hierba', IS, 9, 'cardo', 5, '#7ab85a', '#d8f0a8', 'Sabe a mar: para guisos.'],
  ['siempreviva_de_espuma', 'Siempreviva de espuma', 'flor', IS, 3, 'flor_luna', 16, '#e8f4f8', '#8ac8e8', 'Nunca se marchita: pociones mayores.'],
  ['higo_chumbo_isleño', 'Higo de las islas', 'cactus', IS, 5, 'aloe', 10, '#5a9a4a', '#d84a6a', 'Dulce y espinoso.'],
  ['tomillo_de_bruma', 'Tomillo de bruma', 'hierba', IS, 8, 'lavanda', 6, '#8a9a7a', '#c8b8e8', 'Huele a niebla de la mañana.'],
  ['lirio_de_tormenta', 'Lirio de tormenta', 'flor', PI, 2.5, 'flor_sol', 15, '#5a6af0', '#fff8a8', 'Solo abre cuando truena.'],
  ['musgo_de_pilar', 'Musgo de los pilares', 'liquen', PI, 9, 'hierba_curativa', 5, '#5a8a5a', '#a8d88a', 'Tapiza la cima de los pilares.'],
  ['flor_de_gaviota', 'Flor de las gaviotas', 'flor', PI, 4, 'flor_blanca', 9, '#f0f0f0', '#f0c030', 'Las gaviotas la siembran sin querer.'],
  ['cristal_de_sal', 'Cristal de sal', 'cristal', PI, 2, 'perla', 20, '#f4f8ff', '#c8e0f0', 'Brota de la roca empapada de mar.'],
  ['alga_dorada', 'Alga dorada', 'acuatica', HU, 7, 'junco', 6, '#d8b84a', '#8a7a2a', 'Fibra fuerte para cuerdas.'],
  ['anemona_cantora', 'Anémona cantora', 'acuatica', HU, 4, 'loto', 10, '#e86ab8', '#ffd0f0', 'Canta bajito con la marea.'],
  ['coral_de_jardin', 'Coral de jardín', 'cristal', HU, 3, 'perla', 18, '#ff6a5a', '#ffd0c0', 'Crece en los troncos hundidos.'],
  ['junco_de_perlas', 'Junco de perlas', 'junco', HU, 6, 'junco', 7, '#6aa88a', '#f0f0ff', 'Lleva perlitas en la punta.'],
  ['loto_azul_del_poniente', 'Loto azul del Poniente', 'acuatica', HU, 2, 'loto', 16, '#4a8ae8', '#e8f8ff', 'Raro: calma y cura.'],
  ['seta_de_marea', 'Seta de marea', 'seta', HU, 5, 'seta_comestible', 8, '#a8c8d8', '#f0f0e8', 'Sale cuando baja el agua.'],
  ['nenufar_de_luz', 'Nenúfar de luz', 'acuatica', HU, 3, 'flor_luna', 14, '#e8ffa8', '#5a8a4a', 'Brilla de noche como un farol.'],
  ['hiedra_de_pecio', 'Hiedra de los pecios', 'liquen', HU, 7, 'hierba_curativa', 6, '#3a6a4a', '#8ab88a', 'Cubre los barcos hundidos.'],
  ['flor_de_lava', 'Flor de lava', 'flor', VI, 3, 'flor_fuego', 12, '#ff5a1a', '#ffd84a', 'Nace en las grietas calientes.'],
  ['cardo_de_ceniza_isleño', 'Cardo de ceniza de isla', 'hierba', VI, 8, 'cardo', 6, '#6a6a5a', '#c8a84a', 'Aguanta el calor del volcán.'],
  ['helecho_de_azufre', 'Helecho de azufre', 'hierba', VI, 6, 'flor_fuego', 9, '#c8c83a', '#5a6a2a', 'Amarillo y apestoso.'],
  ['cactus_de_obsidiana', 'Cacto de obsidiana', 'cactus', VI, 4, 'aloe', 12, '#2a2a3a', '#8a5aff', 'Duro como el vidrio negro.'],
  ['seta_de_vapor_isleña', 'Seta de vapor', 'seta', VI, 5, 'seta_comestible', 8, '#d8a87a', '#ffffff', 'Crece junto a las fumarolas.'],
  ['orquidea_volcanica', 'Orquídea volcánica', 'flor', VI, 1.8, 'orquidea', 18, '#ff4a6a', '#3a2a2a', 'Rarísima: solo en los cráteres.'],
  ['palmito_de_bruma', 'Palmito de bruma', 'palmera', IS, 4, 'coco', 12, '#5a9a7a', '#8a6a4a', 'Una palmera enana de las islas.'],
  ['baya_de_naufrago', 'Baya del náufrago', 'arbusto', IS, 5, 'baya_roja', 9, '#4a7a4a', '#d82a4a', 'Salvó a más de un marinero.'],
  ['trebol_marino', 'Trébol marino', 'hierba', IS, 9, 'hierba_curativa', 5, '#4ab87a', '#c8f0d8', 'Cubre el prado junto al mar.'],
  ['flor_de_faro', 'Flor del faro', 'flor', PI, 1.5, 'flor_sol', 20, '#ffd86a', '#ffffff', 'Brilla en lo alto: la buscan los barcos.'],
  ['liquen_de_espuma', 'Liquen de espuma', 'liquen', [...IS, ...PI], 8, 'cardo', 6, '#c8e0e0', '#ffffff', 'Blanco como la espuma.'],
  ['caña_de_coral', 'Caña de coral', 'junco', HU, 4, 'junco', 9, '#e87a6a', '#f0c0b0', 'Hueca y roja: hace flautas.'],
];
const Z3: Fila[] = [
  ['flor_runica', 'Flor rúnica', 'flor', AC, 3, 'flor_luna', 14, '#a87aff', '#e8d8ff', 'Tiene una runa en cada pétalo.'],
  ['musgo_arcano', 'Musgo arcano', 'liquen', AC, 9, 'liquen_aurora', 6, '#7a5ab8', '#c8a8ff', 'Brilla un poco en la oscuridad.'],
  ['seta_de_las_hadas', 'Seta de las hadas', 'seta', AC, 4, 'seta_magica', 12, '#ff8ae8', '#ffffff', 'Crecen en corro.'],
  ['helecho_de_eter', 'Helecho de éter', 'hierba', AC, 7, 'hierba_curativa', 7, '#5ac8e8', '#c8f8ff', 'Bebe éter del aire.'],
  ['campanilla_de_luz', 'Campanilla de luz', 'flor', AC, 2, 'flor_sol', 16, '#fff8a8', '#c8a8ff', 'Suena al tocarla.'],
  ['baya_arcana', 'Baya arcana', 'arbusto', AC, 5, 'baya_azul', 9, '#5a4ab8', '#8ac8ff', 'Dulce y rara: pociones de maná.'],
  ['brote_de_cuarzo', 'Brote de cuarzo', 'cristal', CR, 6, 'flor_hielo', 10, '#e8e4f0', '#ffffff', 'Un cristal que crece como una planta.'],
  ['flor_de_vidrio', 'Flor de vidrio', 'flor', CR, 3, 'flor_blanca', 14, '#c8f0ff', '#ffffff', 'Transparente y frágil.'],
  ['racimo_de_amatista', 'Racimo de amatista', 'cristal', CR, 2, 'ambar', 20, '#9a5ad8', '#e0c0ff', 'Raro: vale mucho.'],
  ['liquen_de_cristal', 'Liquen de cristal', 'liquen', CR, 8, 'cardo', 6, '#b8a8d8', '#e8e0ff', 'Crujen al pisarlos.'],
  ['flor_de_ceniza', 'Flor de ceniza', 'flor', CE, 4, 'flor_fuego', 10, '#8a7a7a', '#ff7a3a', 'Gris por fuera, roja por dentro.'],
  ['cardo_de_brasas', 'Cardo de brasas', 'hierba', CE, 8, 'cardo', 6, '#6a4a3a', '#ff5a1a', 'Arde sin consumirse.'],
  ['cactus_de_ascuas', 'Cacto de ascuas', 'cactus', CE, 5, 'aloe', 10, '#5a3a2a', '#ffa83a', 'Brilla como un tizón.'],
  ['raiz_de_dragon', 'Raíz de dragón', 'junco', CE, 2, 'ginseng', 18, '#c83a2a', '#5a2a1a', 'Crece donde duerme un dragón: da fuerza.'],
  ['flor_de_azufre_rojo', 'Flor de azufre rojo', 'flor', CE, 3, 'flor_fuego', 12, '#e83a2a', '#f0e040', 'Huele a huevo podrido y a fuego.'],
  ['seta_de_hollin', 'Seta de hollín', 'seta', CE, 5, 'seta_venenosa', 9, '#3a3030', '#8a7a7a', 'Venenosa: mejor no comerla cruda.'],
  ['junco_de_brea', 'Junco de brea', 'junco', BR, 8, 'junco', 6, '#3a3a24', '#6a5a3a', 'Pegajoso: impermeabiliza.'],
  ['nenufar_negro', 'Nenúfar negro', 'acuatica', BR, 3, 'loto', 14, '#2a2a3a', '#8a3a5a', 'Flota en la brea sin hundirse.'],
  ['seta_burbuja', 'Seta burbuja', 'seta', BR, 5, 'seta_venenosa', 8, '#5a4a2a', '#c8a86a', 'Explota al tocarla.'],
  ['flor_de_alquitran', 'Flor de alquitrán', 'flor', BR, 2, 'flor_luna', 16, '#1a1a1a', '#e8c8ff', 'Una flor negra con corazón de luz.'],
  ['musgo_oxidado', 'Musgo oxidado', 'liquen', CH, 9, 'cardo', 5, '#b85a2a', '#e8a86a', 'Crece sobre la chatarra.'],
  ['flor_de_engranaje', 'Flor de engranaje', 'flor', CH, 3, 'flor_sol', 14, '#e0b858', '#8a6a2a', 'Sus pétalos giran como ruedas.'],
  ['hierba_de_cobre', 'Hierba de cobre', 'hierba', CH, 7, 'hierba_curativa', 6, '#c8743a', '#5aa88a', 'Verde de óxido.'],
  ['cactus_de_tuercas', 'Cacto de tuercas', 'cactus', CH, 4, 'aloe', 11, '#8a8a98', '#c8c8d8', 'Espinas de hierro.'],
  ['flor_de_los_cañones', 'Flor de los cañones', 'flor', CA, 5, 'amapola', 8, '#e8783a', '#5a2a1a', 'Tiñe de naranja las mesetas.'],
  ['sabina_enana', 'Sabina enana', 'arbusto', CA, 6, 'baya_azul', 9, '#5a6a4a', '#3a4a8a', 'Bayas azules muy amargas.'],
  ['hierba_de_meseta', 'Hierba de meseta', 'hierba', CA, 9, 'trigo', 6, '#c8a860', '#e8d890', 'Grano silvestre de las Reinadas.'],
  ['cactus_rey', 'Cacto rey', 'cactus', CA, 3, 'aloe', 14, '#5a8a3a', '#f0d040', 'Lleva una corona de flores amarillas.'],
  ['flor_del_rey_caido', 'Flor del rey caído', 'flor', CA, 1.2, 'orquidea', 22, '#e8d8a8', '#8a2a5a', 'Rarísima: crece sobre tumbas de reyes.'],
  ['ginseng_arcano', 'Ginseng arcano', 'junco', AC, 1.5, 'ginseng', 20, '#c8a87a', '#a87aff', 'La raíz más buscada de las Reinadas.'],
];
const mk = (zona: 2 | 3) => ([id, nombre, forma, terreno, peso, da, regrow, c1, c2, desc]: Fila): [string, DefPlanta] =>
  [`z${zona}p_${id.normalize('NFD').replace(/[\u0300-\u036f]/g, '')}`, { nombre, forma, terreno, peso, da: [da, 1], regrow, c1, c2, desc: `${desc} Propia de ${zona === 2 ? 'el Mar del Poniente' : 'las Tierras Reinadas'}.`, fantasia: true }];
export const PLANTAS_ZONAS: Record<string, DefPlanta> = Object.fromEntries([...Z2.map(mk(2)), ...Z3.map(mk(3))]);
