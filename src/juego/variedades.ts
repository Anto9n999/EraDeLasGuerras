/** v0.99.84: 50 VARIEDADES de árbol nuevas (35 parientes de especies reales con otro color y nombre + 15 de fantasía). Se suman a las 100 de mundo/arboles.ts. */
import { T } from '../mundo/mundo';

export type FormaArbol = 'copa' | 'ovalo' | 'pino' | 'abeto' | 'cipres' | 'palmera' | 'baobab' | 'sombrilla' | 'sauce' | 'retorcido' | 'bambu' | 'manglar' | 'candelabro' | 'cristal' | 'hongo';
export interface DefArbol {
  nombre: string; forma: FormaArbol;
  /** biomas donde crece */
  biomas: number[];
  /** terrazas de altura (0 = a nivel del mar) donde crece */
  nivel: [number, number];
  /** peso de aparición: define también la rareza (≥6 común … <0.6 legendario) */
  peso: number;
  /** alto en casillas (el Rey mide 1) */
  alto: number;
  /** multiplicador de la madera al talarlo */
  madera: number;
  c1: string; c2: string; tronco: string;
  /** pierde la hoja: otoño de colores y invierno pelado */
  caduco?: boolean;
  /** color de la flor en primavera (lo que florece) */
  flor?: string;
  rasgo?: 'brillo' | 'cara';
  fantasia?: boolean;
  desc: string;
}
const B = T.BOSQUE, SE = T.SELVA, TA = T.TAIGA, MA = T.MANGLAR, PR = T.PRADERA, CO = T.COLINA, ES = T.ESTEPA, SA = T.SABANA, TU = T.TUNDRA,
  DE = T.DESIERTO, TR = T.TIERRAS_ROJAS, CI = T.CIENAGA, MO = T.MONTANA, VO = T.VOLCAN, AR = T.ARENA;
const A = (nombre: string, forma: FormaArbol, biomas: number[], nivel: [number, number], peso: number, alto: number, madera: number, c1: string, c2: string, tronco: string, desc: string, extra: Partial<DefArbol> = {}): DefArbol =>
  ({ nombre, forma, biomas, nivel, peso, alto, madera, c1, c2, tronco, desc, ...extra });

export const ARBOLES: Record<string, DefArbol> = {
  // ---- reales: bosque templado y pradera
  roble: A('Roble', 'copa', [B, PR, CO], [0, 3], 10, 2.6, 1.2, '#3f8a35', '#b8924a', '#6a4a2a', 'Copa ancha y madera dura. Da bellotas a los cerdos.', { caduco: true }),
  haya: A('Haya', 'copa', [B], [0, 3], 8, 2.8, 1.1, '#4a9a3a', '#7ac050', '#8a7a6a', 'Corteza lisa y gris; su sombra es tan densa que bajo ella casi no crece nada.', { caduco: true }),
  abedul: A('Abedul', 'ovalo', [B, TA, TU], [0, 4], 8, 2.4, 0.8, '#6fb84a', '#a8d86a', '#e8e4d8', 'Tronco blanco; aguanta el frío mejor que casi ningún árbol de hoja.', { caduco: true }),
  arce: A('Arce', 'copa', [B], [0, 3], 6, 2.4, 1, '#4f9a3a', '#d8502a', '#6a4a30', 'En otoño se vuelve rojo fuego. De su savia sale jarabe.', { caduco: true }),
  olmo: A('Olmo', 'copa', [PR, B], [0, 2], 5, 2.6, 1, '#4a8a38', '#78b050', '#6a5038', 'Crece solo en las praderas y da buena sombra a los caminos.', { caduco: true }),
  tilo: A('Tilo', 'copa', [PR, B], [0, 2], 4, 2.4, 0.9, '#58a848', '#e8e070', '#6a5a40', 'Sus flores amarillas huelen a miel y se usan para infusiones.', { caduco: true, flor: '#f0e888' }),
  castano: A('Castaño', 'copa', [B, CO], [0, 3], 4, 2.6, 1.2, '#3f7a30', '#8a5a2a', '#5a3e28', 'Da castañas en otoño y una madera resistente.', { caduco: true }),
  cerezo: A('Cerezo silvestre', 'copa', [B, PR, CO], [0, 2], 4, 2, 0.8, '#4a9a3a', '#d83a5a', '#5a3a2a', 'En primavera se cubre de flores rosas.', { caduco: true, flor: '#f6a8c8' }),
  manzano: A('Manzano', 'copa', [PR], [0, 1], 3, 1.8, 0.8, '#4a9a3a', '#d83a2a', '#6a4a2a', 'Árbol de huerta: flores blancas en primavera, manzanas en otoño.', { caduco: true, flor: '#fbe8ee' }),
  alamo: A('Álamo', 'cipres', [PR, CI], [0, 2], 5, 3.2, 0.7, '#5aa83e', '#8ad060', '#9a8a6a', 'Alto y delgado como una llama verde; crece rápido junto al agua.', { caduco: true }),
  // ---- agua y ciénagas
  sauce: A('Sauce llorón', 'sauce', [CI, PR], [0, 1], 5, 2.4, 0.7, '#7ab048', '#a8d070', '#6a5a3a', 'Sus ramas cuelgan hasta el agua. Le gustan los suelos mojados.', { caduco: true }),
  cipres_calvo: A('Ciprés calvo', 'cipres', [CI, MA], [0, 0], 4, 3, 1, '#5a8a4a', '#8ab060', '#6a5a48', 'Planta sus raíces dentro del agua de la ciénaga.', { caduco: true }),
  // ---- taiga y montaña
  abeto: A('Abeto rojo', 'abeto', [TA, MO], [1, 5], 10, 3.2, 1.2, '#2f6a3a', '#4a8a4a', '#5a3e2a', 'Cónico y siempre verde: la nieve resbala por sus ramas.'),
  pino: A('Pino silvestre', 'pino', [TA, B, CO, MO], [0, 5], 9, 3, 1.1, '#3a7a3a', '#5a9a4a', '#7a4a2a', 'Crece casi en cualquier sitio y da buena resina.'),
  alerce: A('Alerce', 'abeto', [TA, MO], [1, 5], 5, 3, 1, '#6aa048', '#d8a83a', '#7a4a2a', 'Una conífera que pierde las agujas: en otoño se vuelve dorada.', { caduco: true }),
  cedro: A('Cedro', 'sombrilla', [TA, CO, MO], [0, 4], 4, 3.4, 1.4, '#2f6a48', '#4a8a60', '#7a4a30', 'Madera olorosa que no se pudre; se usó para palacios y barcos.'),
  secuoya: A('Secuoya gigante', 'pino', [TA, B, MO], [1, 4], 1.2, 5.2, 3, '#2a6a3a', '#4a8a4a', '#8a4a2a', 'Uno de los seres vivos más grandes: su tronco da madera para toda una aldea.'),
  enebro: A('Enebro', 'cipres', [ES, CO, MO], [0, 4], 4, 1.8, 0.5, '#4a7a5a', '#7a9ac0', '#6a4a30', 'Arbusto-árbol de bayas azules que crece donde nada más aguanta.'),
  // ---- mediterráneo y estepa
  pinonero: A('Pino piñonero', 'sombrilla', [ES, CO, AR], [0, 2], 4, 2.4, 0.9, '#3f7a3a', '#8a6a3a', '#7a4a2a', 'Copa de parasol; sus piñas esconden piñones.'),
  encina: A('Encina', 'copa', [ES, CO, PR], [0, 3], 6, 2.2, 1.2, '#3a6a3a', '#6a8a4a', '#5a4a38', 'Perenne y resistente a la sequía: da bellotas dulces.'),
  olivo: A('Olivo', 'retorcido', [ES, CO, TR], [0, 2], 5, 1.6, 0.7, '#7a9a6a', '#4a5a38', '#7a6a50', 'Tronco retorcido y centenario. Da aceitunas.'),
  almendro: A('Almendro', 'retorcido', [ES, CO], [0, 2], 3, 1.8, 0.7, '#6a9a4a', '#fbe6ee', '#6a4a3a', 'Florece antes que ningún otro, cuando aún hace frío.', { caduco: true, flor: '#fff0f4' }),
  // ---- sabana, desierto y tierras rojas
  acacia: A('Acacia', 'sombrilla', [SA], [0, 2], 10, 2.2, 0.8, '#6a9a3a', '#8ab04a', '#6a4a2a', 'Copa plana como una sombrilla: el único refugio de la sabana.'),
  baobab: A('Baobab', 'baobab', [SA, TR], [0, 2], 3, 3, 2.5, '#5a8a3a', '#7aaa4a', '#9a8068', 'Su tronco enorme guarda agua para la época seca. Da mucha madera.'),
  palmera_datilera: A('Palmera datilera', 'palmera', [DE, AR], [0, 1], 6, 2.8, 0.6, '#4a8a3a', '#a8602a', '#8a6a40', 'Señala los oasis. Da dátiles muy dulces.'),
  saguaro: A('Saguaro', 'candelabro', [DE, TR], [0, 2], 6, 2.4, 0.5, '#4a8a4a', '#f0d070', '#4a8a4a', 'Un cactus-árbol con brazos que almacena agua durante años.'),
  josue: A('Árbol de Josué', 'candelabro', [DE], [0, 2], 4, 1.8, 0.6, '#6a8a4a', '#d8e0a0', '#8a7a5a', 'Brazos retorcidos y hojas como espadas.'),
  eucalipto: A('Eucalipto', 'ovalo', [TR, SA, ES], [0, 2], 5, 3.2, 1, '#6a9a8a', '#9ac0b0', '#c8c0b0', 'Corteza que se desprende en tiras y hojas aromáticas.'),
  // ---- selva y costa
  ceiba: A('Ceiba', 'copa', [SE], [0, 2], 6, 4, 1.8, '#2f7a2f', '#5aa83a', '#8a7a68', 'Gigante de la selva, con grandes raíces como tablas.'),
  caoba: A('Caoba', 'copa', [SE], [0, 3], 7, 3.2, 1.6, '#2a6a2a', '#4a9a3a', '#6a3a2a', 'Madera rojiza muy valorada.'),
  teca: A('Teca', 'ovalo', [SE], [0, 2], 6, 3, 1.4, '#3a7a30', '#6aa83a', '#7a5a38', 'Madera dorada que resiste la humedad: ideal para barcos.'),
  bambu: A('Bambú gigante', 'bambu', [SE, CO, CI], [0, 2], 6, 3, 0.5, '#7ab83a', '#a8d860', '#9ac048', 'Una hierba que crece como un árbol, y lo hace en días.'),
  cocotero: A('Palmera cocotera', 'palmera', [AR, MA, SE], [0, 0], 6, 2.8, 0.7, '#3a9a3a', '#8a6a3a', '#8a6a40', 'Vive en la costa y da cocos.'),
  higuera: A('Higuera estranguladora', 'retorcido', [SE], [0, 2], 4, 2.2, 1, '#3a7a30', '#8a4a6a', '#7a6a58', 'Crece abrazando a otros árboles hasta sustituirlos.'),
  mangle: A('Mangle rojo', 'manglar', [MA], [0, 0], 12, 1.8, 1, '#3a7a3a', '#6aa050', '#6a3a2a', 'Se apoya en raíces zancudas dentro del agua salada.'),
  // ---- fantasía
  arbol_cristal: A('Árbol de cristal', 'cristal', [MO, TU, CO], [2, 6], 0.8, 3, 1.5, '#9ae8ff', '#e8ffff', '#6a8aa8', 'Sus ramas son prismas de cristal que cantan con el viento.', { fantasia: true, rasgo: 'brillo' }),
  arbol_fuego: A('Árbol de fuego', 'copa', [VO, TR], [0, 6], 1, 2.6, 1.5, '#e8502a', '#ffd040', '#3a2018', 'Sus hojas son llamas que no queman a quien las toca con cuidado.', { fantasia: true, rasgo: 'brillo' }),
  arbol_luna: A('Árbol de luna', 'copa', [B, TA], [0, 4], 0.8, 2.8, 1, '#b8c8ff', '#ffffff', '#c8c8e0', 'Brilla azul en las noches sin nubes.', { fantasia: true, rasgo: 'brillo' }),
  sauce_espectral: A('Sauce espectral', 'sauce', [CI, MA], [0, 1], 1, 2.6, 0.8, '#a8e8d8', '#ffffff', '#7a8a9a', 'Dicen que llora por los que se perdieron en la niebla.', { fantasia: true }),
  arbol_oro: A('Árbol de oro', 'copa', [PR, SA], [0, 3], 0.4, 2.2, 2, '#e8c030', '#fff0a0', '#8a6a20', 'Cada hoja es una moneda. Los buscadores de tesoros lo persiguen.', { fantasia: true, rasgo: 'brillo' }),
  arce_sangre: A('Arce de sangre', 'copa', [B, TA, CO], [0, 4], 1.2, 2.4, 1, '#a02030', '#e84050', '#3a2028', 'Rojo todo el año; crece en tierras donde hubo batallas.', { fantasia: true }),
  arbol_hielo: A('Árbol de hielo', 'pino', [TU, TA, MO], [1, 6], 1.5, 3, 1.2, '#cfeaff', '#ffffff', '#8ab0c8', 'Agujas de escarcha que no se derriten ni en verano.', { fantasia: true }),
  hongo_gigante: A('Árbol-hongo gigante', 'hongo', [CI, SE, B], [0, 2], 1.5, 3, 1, '#c84a8a', '#f0e0a0', '#efe4cc', 'Un hongo tan grande que da sombra a una casa.', { fantasia: true }),
  arbol_laton: A('Árbol de latón', 'retorcido', [TR, DE, CO], [0, 3], 0.6, 2, 1.5, '#c8a040', '#7a5a20', '#6a4a20', 'Hojas de latón con engranajes por frutos. Tictac en cada rama.', { fantasia: true, rasgo: 'brillo' }),
  arbol_ceniza: A('Árbol de ceniza', 'ovalo', [VO, TR, DE], [0, 6], 1.2, 2.8, 0.8, '#6a6a6a', '#a0a0a0', '#2a2a2a', 'Calcinado y gris; vive de la tierra volcánica.', { fantasia: true }),
  arbol_cantor: A('Árbol cantor', 'copa', [SE, B], [0, 3], 0.6, 2.8, 1, '#58d89a', '#ff80c0', '#5a3a4a', 'Las hojas suenan como campanillas y atraen aves de colores.', { fantasia: true, rasgo: 'brillo' }),
  ent: A('Gran ent ancestral', 'copa', [B, SE, TA], [0, 3], 0.25, 5, 4, '#2a7a3a', '#7ad04a', '#5a4030', 'Un árbol que despierta cuando se talan sus hermanos. Madera para un reino.', { fantasia: true, rasgo: 'cara' }),
  arbol_tormenta: A('Árbol de tormenta', 'pino', [MO, TU], [3, 6], 0.6, 3.2, 1.2, '#5a6aa8', '#ffe060', '#3a3a58', 'Atrae los rayos y los guarda en sus agujas.', { fantasia: true, rasgo: 'brillo' }),
  arbol_coral: A('Árbol coral', 'candelabro', [MA, AR], [0, 0], 0.8, 2, 1, '#ff7a7a', '#ffb0a0', '#e86a6a', 'Crece en la orilla como un coral que salió del agua.', { fantasia: true }),
  arbol_arena_cristal: A('Árbol de cristal de arena', 'cristal', [DE], [0, 2], 0.7, 2.4, 1.3, '#f0d890', '#fff8d0', '#c8a860', 'El viento del desierto lo ha convertido en vidrio dorado.', { fantasia: true, rasgo: 'brillo' }),
};

const RENOMBRE: Record<string, [string, number]> = {
  roble:['Roble ceniciento',20], haya:['Haya cobriza',-30], abedul:['Abedul dorado',35], arce:['Arce escarlata de ribera',12], olmo:['Olmo de río',25],
  tilo:['Tilo de miel',20], castano:['Castaño de monte',-20], cerezo:['Cerezo de roca',30], manzano:['Manzano silvestre',-25], alamo:['Álamo de ribera',-20],
  sauce:['Sauce de laguna',30], cipres_calvo:['Ciprés de pantano',-25], abeto:['Abeto carmesí',25], pino:['Pino albar',-25], alerce:['Alerce dorado',30],
  cedro:['Cedro azulado',70], secuoya:['Secuoya rojiza',-20], enebro:['Enebro de estepa',30], pinonero:['Piñonero de dunas',25], encina:['Encina blanca',35],
  olivo:['Olivo plateado',-30], almendro:['Almendro rosado',20], acacia:['Acacia dorada',25], baobab:['Baobab rojo',-35], palmera_datilera:['Palmera de oasis',-25],
  saguaro:['Cacto candelabro',30], josue:['Yuca arbórea',-25], eucalipto:['Eucalipto azul',60], ceiba:['Ceiba de bruma',30], caoba:['Caoba negra',-25],
  teca:['Teca dorada',30], bambu:['Bambú esmeralda',-35], cocotero:['Palmera de coral',-30], higuera:['Higuera ahogadora',30], mangle:['Mangle de marea',35],
  arbol_cristal:['Cristalero de cumbre',0], arbol_arena_cristal:['Cristalero de dunas',0],
};
const hex2 = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
/** Gira el tono de un color #rrggbb (en grados). */
export function girar(c: string, g: number): string {
  const r = parseInt(c.slice(1, 3), 16) / 255, gg = parseInt(c.slice(3, 5), 16) / 255, b = parseInt(c.slice(5, 7), 16) / 255;
  const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), d = mx - mn, l = (mx + mn) / 2;
  if (!d) return c;
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = mx === r ? ((gg - b) / d) % 6 : mx === gg ? (b - r) / d + 2 : (r - gg) / d + 4;
  h = (((h * 60 + g) % 360) + 360) % 360;
  const k = (1 - Math.abs(2 * l - 1)) * s, x = k * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - k / 2;
  const [R, G, B2] = h < 60 ? [k, x, 0] : h < 120 ? [x, k, 0] : h < 180 ? [0, k, x] : h < 240 ? [0, x, k] : h < 300 ? [x, 0, k] : [k, 0, x];
  return '#' + hex2((R + m) * 255) + hex2((G + m) * 255) + hex2((B2 + m) * 255);
}
for (const [id, [nombre, g]] of Object.entries(RENOMBRE)) {
  const d = ARBOLES[id];
  d.nombre = nombre; d.c1 = girar(d.c1, g); d.c2 = girar(d.c2, g); if (d.flor) d.flor = girar(d.flor, g);
}
export const IDS_ARBOLES = Object.keys(ARBOLES);
export const claveArbol = (id: string) => 'a:' + id;
/** Zona de mundo/arboles.ts en la que aparece cada variedad (la de su primer bioma; las de fantasía, como mágicas). */
export function zonaDe(d: DefArbol): 'frio' | 'templado' | 'selva' | 'sabana' | 'desierto' | 'pantano' | 'costa' | 'volcan' | 'montana' | 'magico' {
  if (d.fantasia) return 'magico';
  const b = d.biomas[0];
  return b === T.TAIGA || b === T.TUNDRA || b === T.ESTEPA_MAMUT || b === T.BOSQUE_ESCARCHA || b === T.MONTANA_HIELO ? 'frio' : b === T.MONTANA || b === T.COLINA ? 'montana' : b === T.SELVA ? 'selva'
    : b === T.SABANA || b === T.TIERRAS_ROJAS || b === T.ESTEPA ? 'sabana' : b === T.DESIERTO || b === T.ARENA ? 'desierto'
    : b === T.CIENAGA ? 'pantano' : b === T.MANGLAR ? 'costa' : b === T.VOLCAN ? 'volcan' : 'templado';
}
