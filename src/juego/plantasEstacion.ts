// v1.9: plantas de temporada. 50 setas de otoño (25 reales + 25 de fantasía), 10 flores de primavera y 10 de verano.
// Solo existen en el mapa durante su estación. Pesos de aparición bajos: se mezclan con la flora normal sin taparla.
import { T, ampliarTerreno } from '../mundo/mundo';
import type { DefPlanta } from './flora';
import type { Rareza } from './descubrimiento';

const { PRADERA: PR, BOSQUE: BO, SELVA: SE, COLINA: CO, MONTANA: MO, CUMBRE: CU, SABANA: SA, TUNDRA: TU, CIENAGA: CI, VOLCAN: VO, DESIERTO: DE, TAIGA: TG, ESTEPA: ES, MANGLAR: MG, TIERRAS_ROJAS: TR } = T;
type It = 'seta_comestible' | 'trufa' | 'seta_venenosa' | 'seta_magica' | 'flor_blanca' | 'amapola' | 'lavanda' | 'flor_sol' | 'orquidea' | 'loto';
/** Pesos de rareza (los mismos tramos que rarezaDe) y de aparición (más bajos, para no tapar la flora normal). */
const RAR: Record<Rareza, [number, number]> = { 'Común': [8, 2.2], 'Poco común': [4, 1.2], 'Raro': [2, 0.6], 'Muy raro': [1, 0.3], 'Legendario': [0.3, 0.12] };
type Fila = [string, number[], Rareza, It, string, string, string];
const F = (est: 'primavera' | 'verano' | 'otono', fantasia: boolean, [nombre, terreno, r, item, c1, c2, desc]: Fila, forma: DefPlanta['forma']): DefPlanta =>
  ({ nombre, forma, terreno: ampliarTerreno(terreno), peso: RAR[r][1], rar: RAR[r][0], da: [item, forma === 'seta' ? (r === 'Común' ? 2 : 1) : 1], regrow: forma === 'seta' ? 10 : 7, c1, c2, desc, est: [est], fantasia });

// nombre, terrenos, rareza, objeto, color sombrero, color motas, descripción
const REALES: Fila[] = [
  ['Champiñón silvestre', [PR], 'Común', 'seta_comestible', '#e8dccb', '#b9a58a', 'El clásico de los prados húmedos.'],
  ['Boleto comestible', [BO], 'Común', 'seta_comestible', '#8a5a30', '#e8d8b0', 'Sombrero pardo y pie robusto: muy apreciado.'],
  ['Níscalo', [BO, TG], 'Común', 'seta_comestible', '#e07a30', '#f2b060', 'Anaranjado, crece bajo los pinos.'],
  ['Rebozuelo', [BO, SE], 'Poco común', 'seta_comestible', '#f0b020', '#f8d870', 'Amarillo huevo y olor a albaricoque.'],
  ['Colmenilla', [BO, CO], 'Raro', 'seta_comestible', '#8a7040', '#5a4828', 'Sombrero de panal: manjar de primavera tardía.'],
  ['Trufa negra', [BO, CO], 'Muy raro', 'trufa', '#3a2a22', '#6a5444', 'Crece bajo tierra; vale su peso en oro.'],
  ['Seta de cardo', [PR, ES], 'Poco común', 'seta_comestible', '#d8c8a8', '#a89870', 'Nace en los cardos de los páramos.'],
  ['Gírgola', [BO], 'Común', 'seta_comestible', '#b8b0a8', '#e8e4dc', 'Crece en racimos sobre troncos caídos.'],
  ['Shiitake', [SE, BO], 'Poco común', 'seta_comestible', '#8a5a3a', '#c8a888', 'Sabor intenso, de la selva húmeda.'],
  ['Parasol', [PR, CO], 'Común', 'seta_comestible', '#c8b8a0', '#8a7058', 'Alta como un paraguas.'],
  ['Senderuela', [PR], 'Común', 'seta_comestible', '#d8b890', '#a08860', 'Pequeña, en corros de hadas.'],
  ['Rovellón', [TG, BO], 'Común', 'seta_comestible', '#d8702a', '#e8a060', 'Naranja vivo de la taiga.'],
  ['Lengua de vaca', [BO], 'Poco común', 'seta_comestible', '#c85a50', '#f0c8b8', 'Crece como una lengua roja en los robles.'],
  ['Pie azul', [PR, BO], 'Poco común', 'seta_comestible', '#a88ac0', '#d8c8e8', 'Pie violeta: sabrosa tras cocerla.'],
  ['Hongo de miel', [BO, TG], 'Común', 'seta_comestible', '#c8a050', '#8a6a30', 'En manojos al pie de los árboles.'],
  ['Oreja de judas', [BO, CI], 'Poco común', 'seta_comestible', '#6a4a3a', '#3a2a22', 'Gelatinosa, parece una oreja.'],
  ['Amanita muscaria', [BO, TG, TU], 'Poco común', 'seta_venenosa', '#d8322e', '#f8f4e8', 'Roja con motas blancas: no te la comas.'],
  ['Amanita faloide', [BO], 'Raro', 'seta_venenosa', '#b8c070', '#f0f0d0', 'Mortal. Parece inocente.'],
  ['Cortinario', [BO], 'Raro', 'seta_venenosa', '#a05a2a', '#6a3a1a', 'Pardo y traicionero.'],
  ['Falsa colmenilla', [CO, BO], 'Poco común', 'seta_venenosa', '#7a4a2a', '#4a2a1a', 'Imita a la colmenilla, pero engaña.'],
  ['Higróforo', [PR, CO], 'Común', 'seta_comestible', '#f8e8d0', '#d0c0a0', 'Blanca y viscosa en los prados fríos.'],
  ['Rúsula rosada', [BO], 'Común', 'seta_comestible', '#c85a7a', '#f0d0d8', 'Sombrero rosa que se quiebra al tacto.'],
  ['Lactario', [BO, TG], 'Común', 'seta_comestible', '#e08a3a', '#c06a20', 'Suelta una leche anaranjada.'],
  ['Marasmio', [PR], 'Común', 'seta_comestible', '#e8d8b8', '#c0a880', 'Diminuta; nace en corros.'],
  ['Yesquero', [BO], 'Poco común', 'seta_comestible', '#8a7a6a', '#c8b898', 'Duro como la madera; antiguo yesquero.'],
];
const FANTASIA: Fila[] = [
  ['Seta de ceniza dragón', [TR, VO], 'Raro', 'seta_magica', '#d8402a', '#ffb030', 'Brota en la ceniza caliente de los dragones.'],
  ['Hongo lunar', [BO, TU], 'Raro', 'seta_magica', '#cfe4ff', '#7a9ad8', 'Solo se abre bajo la luna.'],
  ['Sombrero de escamas', [SE, CI], 'Poco común', 'seta_magica', '#3a9a5a', '#a8e8b0', 'Su sombrero parece la piel de un reptil.'],
  ['Seta de éter', [CU, MO], 'Muy raro', 'seta_magica', '#7fe0ff', '#b0f0ff', 'Vibra con energía etérea.'],
  ['Hongo de vapor', [CI, MG], 'Poco común', 'seta_magica', '#d8d8e8', '#a0a8c0', 'Exhala bocanadas de vapor tibio.'],
  ['Yelmo del gnomo', [BO, CO], 'Común', 'seta_magica', '#c0402a', '#f0e0a0', 'Los gnomos la usan de casco.'],
  ['Seta del trueno', [MO, CO], 'Raro', 'seta_magica', '#f0e040', '#5a5a80', 'Chispea antes de las tormentas.'],
  ['Campanilla de hadas', [PR, BO], 'Poco común', 'seta_magica', '#f4a8d8', '#fff0f8', 'Tintinea si pasa un hada.'],
  ['Hongo de sombra', [SE, CI], 'Raro', 'seta_magica', '#3a2a5a', '#8a6ad8', 'Absorbe la luz a su alrededor.'],
  ['Corona de escarcha', [TU, TG, CU], 'Raro', 'seta_magica', '#a8e0f8', '#ffffff', 'Congela el rocío en cristales.'],
  ['Seta ígnea', [VO, DE], 'Raro', 'seta_magica', '#ff6a2a', '#ffd23a', 'Arde sin consumirse.'],
  ['Trompeta del abismo', [CI, MG], 'Muy raro', 'seta_magica', '#2a5a6a', '#5ae8d8', 'Susurra desde lo hondo del pantano.'],
  ['Gorro de brujo', [BO, SE], 'Poco común', 'seta_magica', '#5a2a7a', '#c890f0', 'Puntiaguda como un sombrero de hechicero.'],
  ['Seta espejo', [PR, ES], 'Raro', 'seta_magica', '#c8d0d8', '#f8fcff', 'Refleja el cielo como un espejo.'],
  ['Hongo corazón', [BO], 'Poco común', 'seta_magica', '#e03a5a', '#ffc0d0', 'Late suavemente.'],
  ['Seta cristal', [MO, CU], 'Muy raro', 'seta_magica', '#d8f0ff', '#8ac8f0', 'Transparente como el hielo.'],
  ['Beso del fénix', [VO, TR], 'Muy raro', 'seta_magica', '#ffb030', '#ff5a20', 'Nace donde cae una pluma de fénix.'],
  ['Lámpara del pantano', [CI], 'Poco común', 'seta_magica', '#a8f060', '#e8ffb0', 'Guía (o engaña) a los viajeros.'],
  ['Paraguas del trol', [SE, BO], 'Común', 'seta_magica', '#6a5a3a', '#a89a6a', 'Enorme y cubierta de musgo.'],
  ['Seta musical', [PR, CO], 'Poco común', 'seta_magica', '#e8a0f0', '#8a50c0', 'Zumba una melodía al viento.'],
  ['Hongo gólem', [MO, CO], 'Poco común', 'seta_magica', '#8a8a82', '#c0c0b0', 'Pétrea; se mueve si no la miras.'],
  ['Diente de gigante', [TU, MO], 'Raro', 'seta_magica', '#f0e8d0', '#c8b890', 'Blanca y romana como un colmillo.'],
  ['Seta de oro', [BO, CO], 'Legendario', 'seta_magica', '#f2c230', '#fff0a0', 'Cuentan que da suerte a quien la encuentra.'],
  ['Hongo estelar', [CU, TU, MO], 'Legendario', 'seta_magica', '#2a2a6a', '#f0f0ff', 'Su sombrero guarda un cielo de estrellas.'],
  ['Seta del dragón antiguo', [VO, TR, MO], 'Legendario', 'seta_magica', '#7a2a8a', '#ff5a90', 'La más rara: crece sobre huesos de dragón.'],
];
const PRIMAVERA: Fila[] = [
  ['Narciso', [PR, CO], 'Común', 'flor_blanca', '#f8e040', '#f8f8f0', 'Trompeta dorada de los prados.'],
  ['Jacinto', [PR, BO], 'Común', 'lavanda', '#6a7ad8', '#c8d0f8', 'Racimo azul muy perfumado.'],
  ['Azafrán silvestre', [CO, MO], 'Poco común', 'lavanda', '#a870d8', '#f2a030', 'Asoma entre los deshielos.'],
  ['Peonía', [PR, CO], 'Poco común', 'amapola', '#f08aa8', '#fff0f4', 'Pétalos como volantes rosas.'],
  ['Lirio blanco', [PR, BO], 'Común', 'flor_blanca', '#fffaf0', '#f2c230', 'Pura y elegante.'],
  ['Violeta', [BO, CO], 'Común', 'lavanda', '#8a5ac8', '#f8e870', 'Pequeña, escondida y dulce.'],
  ['Caléndula', [PR, SA], 'Común', 'flor_sol', '#f8a020', '#c86010', 'Naranja alegre que cura heridas.'],
  ['Prímula', [BO, PR], 'Común', 'flor_blanca', '#f8f0a0', '#f2a030', 'La primera flor de la primavera.'],
  ['Flor de cerezo caída', [BO, CO], 'Raro', 'orquidea', '#f8c8d8', '#ffffff', 'Pétalos que llueven de los cerezos.'],
  ['Campanilla de nieve', [TU, TG, CO], 'Poco común', 'flor_blanca', '#e8f0ff', '#a8d8a0', 'Brota aún con restos de nieve.'],
];
const VERANO: Fila[] = [
  ['Rosa silvestre', [PR, BO, CO], 'Común', 'amapola', '#e8423e', '#f8c8c0', 'Espinosa y fragante.'],
  ['Jazmín', [PR, SA], 'Común', 'flor_blanca', '#fffff0', '#f2e070', 'Perfuma las noches cálidas.'],
  ['Adelfa', [SA, DE, PR], 'Común', 'amapola', '#f070a0', '#fff0f4', 'Hermosa pero venenosa.'],
  ['Hibisco', [SE, SA], 'Poco común', 'amapola', '#e83a6a', '#f8e070', 'Gran flor tropical.'],
  ['Gladiolo', [PR, CO], 'Poco común', 'flor_sol', '#f08a3a', '#fff0c0', 'Alto como una espada.'],
  ['Dalia', [PR, BO], 'Poco común', 'amapola', '#c83a8a', '#f8d0e8', 'Pétalos en espiral.'],
  ['Malva', [PR, ES], 'Común', 'lavanda', '#b870d8', '#f0d0f8', 'Calma el estómago y la vista.'],
  ['Pasiflora', [SE, BO], 'Raro', 'orquidea', '#7a5ad8', '#f8f8f8', 'Flor de rayos y filamentos.'],
  ['Cosmos', [PR, SA, ES], 'Común', 'flor_sol', '#f8a8c8', '#f8d040', 'Margaritas rosas que bailan al viento.'],
  ['Amaranto', [SA, ES, TR], 'Poco común', 'amapola', '#c82a3a', '#f8a0a0', 'Cascadas rojas de espigas.'],
];
const ID = (n: string) => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const tabla = (filas: Fila[], est: 'primavera' | 'verano' | 'otono', fantasia: boolean, forma: DefPlanta['forma'], pre: string) =>
  Object.fromEntries(filas.map((f) => [pre + ID(f[0]), F(est, fantasia, f, forma)])) as Record<string, DefPlanta>;
export const SETAS_REALES = tabla(REALES, 'otono', false, 'seta', 'seta_');
export const SETAS_FANTASIA = tabla(FANTASIA, 'otono', true, 'seta', 'seta_');
export const FLORES_PRIMAVERA = tabla(PRIMAVERA, 'primavera', false, 'flor', 'fl_');
export const FLORES_VERANO = tabla(VERANO, 'verano', false, 'flor', 'fl_');
