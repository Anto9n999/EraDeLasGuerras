// v0.99.363 — RAREZAS DEL MOMENTO (idea 10): criaturas y flores que solo salen con una condición (de noche, con tormenta,
// con niebla, con nieve o lluvia, o en una estación) y en ciertos biomas. Aparecen cerca del Rey un rato; acercarse y
// pulsar E las anota en el Libro (capítulo «Rarezas») con premio. Motivo para volver al mismo sitio a otra hora. Puro.
import { T } from '../mundo/mundo';

export type Cond = 'noche' | 'tormenta' | 'niebla' | 'nieve' | 'lluvia' | 'primavera' | 'verano' | 'otono' | 'invierno';
export type Forma = 'polilla' | 'zorro' | 'sapo' | 'ave' | 'lagartija' | 'flor';
export interface DefRareza { nombre: string; forma: Forma; cond: Cond; biomas: number[]; c1: string; c2: string; brillo?: string; rareza: number; desc: string }
const R = (nombre: string, forma: Forma, cond: Cond, biomas: number[], c1: string, c2: string, rareza: number, desc: string, brillo?: string): DefRareza => ({ nombre, forma, cond, biomas, c1, c2, rareza, desc, brillo });
export const RAREZAS = {
  polilla_luna: R('Polilla de luna', 'polilla', 'noche', [T.PRADERA, T.BOSQUE, T.SECUOYAS], '#c8e0ff', '#7a9ad8', 1, 'Solo vuela de noche; sus alas guardan la luz de la luna.', '#bfe0ff'),
  zorro_espiritu: R('Zorro espíritu', 'zorro', 'noche', [T.TAIGA, T.BOSQUE_ESCARCHA, T.TUNDRA], '#9af0ff', '#4ab0c8', 3, 'Un zorro de luz que se deshace al amanecer.', '#9af0ff'),
  ciervo_aurora: R('Cervatillo de aurora', 'zorro', 'noche', [T.ESTEPA_MAMUT, T.GEISERES, T.AGUJAS_HIELO], '#8af0a8', '#c070ff', 4, 'Nace donde toca la aurora. Muy pocos lo han visto.', '#a8ffc8'),
  sapo_tormenta: R('Sapo de tormenta', 'sapo', 'tormenta', [T.CIENAGA, T.MANGLAR, T.SELVA], '#e8d040', '#5a7a2a', 2, 'Croa con los truenos; dicen que llama a los rayos.'),
  ave_relampago: R('Ave relámpago', 'ave', 'tormenta', [T.MONTANA, T.COLINA, T.CUMBRE, T.ALTA_MONTANA], '#f0f4ff', '#3a6ad8', 3, 'Vuela dentro de las nubes de tormenta.', '#e0f0ff'),
  lagartija_niebla: R('Lagartija de niebla', 'lagartija', 'niebla', [T.PRADERA, T.BOSQUE, T.CIENAGA, T.COLINA], '#c8ccd0', '#8a9098', 2, 'Casi transparente: solo se ve cuando hay niebla.'),
  liebre_ventisca: R('Liebre de la ventisca', 'zorro', 'nieve', [T.TUNDRA, T.GLACIAR, T.TAIGA, T.DESIERTO_NEVADO], '#ffffff', '#c8d8e8', 2, 'Corre delante de la nieve que cae.'),
  escarabajo_ambar: R('Escarabajo de ámbar', 'polilla', 'verano', [T.SABANA, T.DESIERTO, T.ESTEPA, T.TIERRAS_ROJAS], '#e8a030', '#8a4a1a', 2, 'Solo sale en verano, cuando la tierra quema.'),
  salamandra_lluvia: R('Salamandra de lluvia', 'lagartija', 'lluvia', [T.SELVA, T.BOSQUE, T.MANGLAR], '#e8641a', '#1a1410', 2, 'Sale de su escondite solo cuando llueve.'),
  flor_luna: R('Flor de luna', 'flor', 'noche', [T.PRADERA, T.BOSQUE, T.COLINA], '#e8f0ff', '#8ab0e8', 1, 'Abre los pétalos de noche y brilla un poco.', '#d8e8ff'),
  rosa_tormenta: R('Rosa de tormenta', 'flor', 'tormenta', [T.COLINA, T.MONTANA, T.ESTEPA], '#a04ad8', '#3a1a5a', 3, 'Florece con el primer trueno y se cierra con el último.'),
  lirio_niebla: R('Lirio de niebla', 'flor', 'niebla', [T.CIENAGA, T.MANGLAR, T.TAIGA], '#c8d8c8', '#6a8a6a', 2, 'Bebe la niebla en vez de la lluvia.'),
  campanilla_nieve: R('Campanilla de las nieves', 'flor', 'invierno', [T.TUNDRA, T.TAIGA, T.BOSQUE, T.BOSQUE_ESCARCHA], '#ffffff', '#5a8a4a', 1, 'La única flor del invierno.'),
  flor_ceniza: R('Flor de ceniza', 'flor', 'noche', [T.CENIZA, T.VOLCAN, T.ISLA_VOLCANICA], '#ff6a2a', '#3a2a2a', 4, 'Crece en la ceniza y arde suave en la oscuridad.', '#ffb060'),
  orquidea_monzon: R('Orquídea del monzón', 'flor', 'lluvia', [T.SELVA, T.SABANA], '#ff8ad8', '#2a7a3a', 3, 'Solo abre con lluvias fuertes.'),
  cerezo_primavera: R('Flor de cerezo salvaje', 'flor', 'primavera', [T.COLINA, T.PRADERA, T.BOSQUE_ARCANO], '#ffc8d8', '#8a4a5a', 1, 'Un árbol que solo florece unos días en primavera.'),
  seta_otono: R('Seta farol', 'flor', 'otono', [T.BOSQUE, T.TAIGA, T.SECUOYAS], '#ffd04a', '#8a5a2a', 2, 'Una seta que se enciende en otoño.', '#ffe680'),
} satisfies Record<string, DefRareza>;
export type IdRareza = keyof typeof RAREZAS;
export const IDS_RAREZA = Object.keys(RAREZAS) as IdRareza[];
export const def = (id: IdRareza): DefRareza => RAREZAS[id] as DefRareza;
export const claveRareza = (id: string) => 'rz:' + id;
export const NOMBRE_COND: Record<Cond, string> = { noche: 'de noche', tormenta: 'con tormenta', niebla: 'con niebla', nieve: 'con nieve', lluvia: 'con lluvia', primavera: 'en primavera', verano: 'en verano', otono: 'en otoño', invierno: 'en invierno' };

export interface Momento { noche: boolean; tiempo: string; estacion: string }
export function cumple(c: Cond, m: Momento): boolean {
  switch (c) {
    case 'noche': return m.noche;
    case 'tormenta': return m.tiempo === 'tormenta';
    case 'niebla': return m.tiempo === 'niebla';
    case 'nieve': return m.tiempo === 'nieve' || m.tiempo === 'ventisca';
    case 'lluvia': return m.tiempo === 'lluvia' || m.tiempo === 'monzon';
    default: return m.estacion === c;
  }
}
/** Las que pueden salir aquí y ahora. */
export const posibles = (bioma: number, m: Momento): IdRareza[] => IDS_RAREZA.filter((id) => (RAREZAS[id].biomas as number[]).includes(bioma) && cumple(RAREZAS[id].cond, m));
/** Elige una (las más raras salen menos). */
export function elegir(l: IdRareza[], r: number): IdRareza | null {
  if (!l.length) return null;
  const pesos = l.map((id) => 1 / RAREZAS[id].rareza), tot = pesos.reduce((a, b) => a + b, 0);
  let u = r * tot; for (let i = 0; i < l.length; i++) { u -= pesos[i]; if (u <= 0) return l[i]; } return l[l.length - 1];
}
export const PROB_SALE = 0.35, CADA_S = 20, DURA_S = 120;
export const premio = (id: IdRareza, primera: boolean) => primera ? { oro: 40 * RAREZAS[id].rareza, xp: 25 * RAREZAS[id].rareza } : { oro: 8, xp: 3 };
