// v0.99.346 — ANIMALES ENCANTADOS del Mar del Poniente (Z2) y de las Tierras Reinadas (Z3): 30 por zona, solo en los biomas
// exclusivos de cada una. Son fauna de verdad (se cazan, huyen, las fieras acechan y muerden: fauna.ts) y además, al cazarlos,
// te dejan su ENCANTO (un efecto de 90 s, como una pócima: flora.ts) y un mineral exclusivo de su zona (minerales.ts).
// Los de las Reinadas son más peligrosos. Dibujo por arquetipo y color propio (render/vidaZ5.ts dibZ5). Lógica pura.
import { T } from '../mundo/mundo';
import { slug, type Arq, type EntradaZ5 } from './vidaZ5';
import type { DefFauna, Categoria, Voz, Habitat } from './fauna';
import type { IdEfecto } from './flora';
import * as MI from './minerales';

export interface Encantado { id: string; nombre: string; zona: 2 | 3; arq: Arq; color: string; monstruo: boolean; terreno: number[]; encanto: IdEfecto; txt: string }
type Fila = [string, Arq, string, number[], IdEfecto, string, boolean?];
const Z2: Fila[] = [
  ['caballito de bruma', 'cuadrupedo', '#b8d8f0', [T.PRADO_MARINO], 'celeridad', 'trota sobre la niebla del amanecer'],
  ['garza de nácar', 'pajaro', '#f0e8f0', [T.BOSQUE_SUMERGIDO], 'regeneracion', 'sus plumas brillan como el interior de una concha'],
  ['tortuga farol', 'tortuga', '#3a8a7a', [T.ISLA_ACANTILADO, T.PRADO_MARINO], 'piedra', 'lleva una luz verde en el caparazón para guiar a los náufragos'],
  ['zorro de espuma', 'roedor', '#e8f4f8', [T.PRADO_MARINO], 'celeridad', 'se deshace en espuma cuando lo persigues'],
  ['cangrejo de coral cantor', 'tortuga', '#e85a5a', [T.BOSQUE_SUMERGIDO], 'piedra', 'canta con las pinzas cuando sube la marea'],
  ['mariposa de sal', 'mariposa', '#f4f8ff', [T.PILAR], 'aliento', 'deja un rastro de cristales de sal en el aire'],
  ['lagarto de basalto ardiente', 'lagarto', '#3a3a40', [T.ISLA_VOLCANICA], 'fuerza', 'tiene grietas de lava en el lomo'],
  ['rana de lluvia de estrellas', 'rana', '#5a7ad8', [T.PRADO_MARINO], 'regeneracion', 'croa y caen chispas azules'],
  ['colibrí de tormenta', 'pajaro', '#7a8af8', [T.PILAR], 'celeridad', 'vuela tan rápido que suelta pequeños rayos'],
  ['cabra de los pilares', 'cuadrupedo', '#d8d0c0', [T.PILAR], 'fuerza', 'salta de pilar en pilar sin caerse nunca'],
  ['nutria de perla', 'roedor', '#8a6a4a', [T.ISLA_ACANTILADO], 'banquete', 'guarda perlas en el pecho'],
  ['pez volador de arcoíris', 'pez', '#ff8ac8', [T.MAR_BRAVO], 'celeridad', 'salta sobre las olas bravas dejando un arcoíris'],
  ['anguila de luz', 'anguila', '#8ae8ff', [T.MAR_BRAVO], 'aliento', 'ilumina el fondo del mar como un farol'],
  ['serpiente de coral', 'serpiente', '#ff6a4a', [T.BOSQUE_SUMERGIDO], 'piedra', 'sus escamas son coral vivo'],
  ['escarabajo de ámbar marino', 'escarabajo', '#e8a840', [T.ISLA_ACANTILADO], 'cazador', 'lleva una gota de ámbar en el lomo'],
  ['caracol de nácar', 'caracol', '#f0e0f0', [T.PRADO_MARINO], 'piedra', 'su concha refleja la luna'],
  ['murciélago de las grutas marinas', 'murcielago', '#3a4a6a', [T.ISLA_ACANTILADO], 'cazador', 'oye a los peces bajo el agua'],
  ['ciervo de algas', 'cuadrupedo', '#4a8a5a', [T.BOSQUE_SUMERGIDO], 'regeneracion', 'le crecen algas en vez de astas'],
  ['gato de las mareas', 'jaguar', '#8ab8c8', [T.ISLA_ACANTILADO], 'celeridad', 'sabe cuándo sube la marea antes que nadie'],
  ['pájaro faro', 'pajaro', '#ffd86a', [T.PILAR], 'cazador', 'su pecho brilla de noche en lo alto de los pilares'],
  ['lagartija de sal', 'lagarto', '#e8f0f0', [T.PILAR, T.ISLA_ACANTILADO], 'aliento', 'se camufla en las costras de sal'],
  ['tortuga isla anciana', 'tortuga', '#6a8a4a', [T.PRADO_MARINO], 'piedra', 'le crece hierba en el caparazón'],
  ['araña de red de rocío', 'arana', '#c8e8f8', [T.BOSQUE_SUMERGIDO], 'cazador', 'teje redes que atrapan las gotas de la niebla'],
  ['luciérnaga de bruma', 'mariposa', '#e8ffa8', [T.ISLA_VOLCANICA, T.BOSQUE_SUMERGIDO], 'aliento', 'vuelve verde la niebla por la noche'],
  ['quimera de las olas', 'quimera', '#2a6a8a', [T.ISLA_ACANTILADO], 'fuerza', 'medio león, medio tiburón: embiste', true],
  ['hidra de coral', 'serpiente', '#e84a6a', [T.BOSQUE_SUMERGIDO], 'regeneracion', 'si le cortas una cabeza de coral, le crece otra', true],
  ['kraken de los pilares', 'anguila', '#3a2a5a', [T.MAR_BRAVO], 'fuerza', 'enrosca sus tentáculos en los pilares y hunde barcas', true],
  ['golem de basalto', 'golem', '#2a2a30', [T.ISLA_VOLCANICA], 'piedra', 'un trozo de isla que camina', true],
  ['espectro ahogado', 'espectro', '#6ab8a8', [T.BOSQUE_SUMERGIDO], 'aliento', 'un marinero que nunca volvió a puerto', true],
  ['sierpe de tormenta', 'serpiente', '#4a6ad8', [T.MAR_BRAVO, T.PILAR], 'celeridad', 'baja con los rayos y muerde con chispas', true],
];
const Z3: Fila[] = [
  ['ciervo arcano', 'cuadrupedo', '#b87aff', [T.BOSQUE_ARCANO], 'regeneracion', 'sus astas son ramas de luz morada'],
  ['zorro de ceniza', 'roedor', '#6a5a5a', [T.CENIZA], 'celeridad', 'desaparece en una nube de ceniza'],
  ['lagarto de cristal', 'lagarto', '#e0a8f0', [T.CRISTALES], 'piedra', 'se le ve el corazón a través del cuerpo'],
  ['escarabajo de chatarra', 'escarabajo', '#8a7a6a', [T.CHATARRAL], 'piedra', 'se hace el caparazón con tuercas viejas'],
  ['mariposa de brasas', 'mariposa', '#ff7a3a', [T.CENIZA], 'fuerza', 'sus alas son ascuas que no se apagan'],
  ['rana de brea', 'rana', '#2a2018', [T.BREA], 'aliento', 'se pega a todo y burbujea'],
  ['búho rúnico', 'pajaro', '#c8a8ff', [T.BOSQUE_ARCANO], 'cazador', 'tiene runas dibujadas en las plumas'],
  ['cabra de los cañones', 'cuadrupedo', '#b88a6a', [T.CANON], 'fuerza', 'trepa por paredes rectas'],
  ['serpiente de vidrio', 'serpiente', '#c8f0ff', [T.CRISTALES], 'celeridad', 'casi invisible entre los cristales'],
  ['gato de los pilares', 'jaguar', '#9a7a6a', [T.BOSQUE_PILARES], 'cazador', 'caza desde lo alto de los pilares'],
  ['polilla de éter', 'mariposa', '#7fe0ff', [T.BOSQUE_ARCANO], 'aliento', 'come luz de éter y la devuelve al volar'],
  ['tortuga de ascuas', 'tortuga', '#8a3a2a', [T.GRIETA_DRAGONES], 'piedra', 'duerme junto a los dragones sin quemarse'],
  ['rata de engranajes', 'roedor', '#b8a888', [T.CHATARRAL], 'banquete', 'roe engranajes y guarda comida en los cañones viejos'],
  ['murciélago de la grieta', 'murcielago', '#c81a4a', [T.GRIETA_DRAGONES], 'cazador', 'vive del calor de los dragones'],
  ['caracol de cristal', 'caracol', '#e8c8ff', [T.CRISTALES], 'regeneracion', 'su concha suena como una campana'],
  ['araña de hilo de plata', 'arana', '#d8dce4', [T.BOSQUE_PILARES], 'cazador', 'teje puentes entre los pilares'],
  ['salamandra de fuego arcano', 'lagarto', '#ff4a8a', [T.CENIZA], 'fuerza', 'arde con llamas rosas'],
  ['oso de musgo arcano', 'oso', '#4a8a6a', [T.BOSQUE_ARCANO], 'banquete', 'duerme siglos y le crece musgo que brilla'],
  ['halcón de bronce', 'pajaro', '#c8883a', [T.CANON], 'celeridad', 'mitad pájaro, mitad mecanismo de los reyes'],
  ['ciempiés de brea', 'ciempies', '#3a2a1a', [T.BREA], 'aliento', 'deja un rastro negro y pegajoso'],
  ['quimera de cristal', 'quimera', '#c8a8ff', [T.CRISTALES], 'fuerza', 'refleja la luz para cegarte', true],
  ['golem de chatarra', 'golem', '#6a5a4a', [T.CHATARRAL], 'piedra', 'una máquina de guerra que despertó sola', true],
  ['elemental de brea', 'elemental', '#2a1a1a', [T.BREA], 'fuerza', 'brea ardiente con forma de gigante', true],
  ['hidra de la grieta', 'dragon', '#ff3a2a', [T.GRIETA_DRAGONES], 'regeneracion', 'escupe fuego por tres bocas', true],
  ['espectro de rey caído', 'espectro', '#e8d8a8', [T.CANON], 'aliento', 'aún busca su corona entre las ruinas', true],
  ['jaguar de llamas arcanas', 'jaguar', '#ff4ae8', [T.BOSQUE_ARCANO], 'celeridad', 'salta envuelto en fuego rosa', true],
  ['escorpión de cristal gigante', 'escorpion', '#e8a8ff', [T.CRISTALES], 'piedra', 'su aguijón es un cristal afilado', true],
  ['oso de ceniza', 'oso', '#4a3a3a', [T.CENIZA], 'fuerza', 'enorme, negro y caliente como un horno', true],
  ['wyrm de hueso', 'dragon', '#e8dcb8', [T.GRIETA_DRAGONES], 'fuerza', 'un dragón muerto que no se ha enterado', true],
  ['gusano de los cañones', 'gusano', '#b8886a', [T.CANON], 'banquete', 'abre túneles en las mesetas y se traga lo que pisa', true],
];
const crea = (zona: 2 | 3) => ([n, arq, color, terreno, encanto, txt, mon]: Fila): Encantado => ({ id: `z${zona}e_${slug(n)}`, nombre: n, zona, arq, color, monstruo: !!mon, terreno, encanto, txt });
export const ENCANTADOS: Encantado[] = [...Z2.map(crea(2)), ...Z3.map(crea(3))];
export const ENCANTADO: Record<string, Encantado> = Object.fromEntries(ENCANTADOS.map((e) => [e.id, e]));
/** Duración del encanto al cazarlo (ms). */
export const DURA_ENCANTO = 90_000;
const may = (s: string) => s[0].toUpperCase() + s.slice(1);
const NOM_EF: Partial<Record<IdEfecto, string>> = { celeridad: 'Celeridad', regeneracion: 'Regeneración', piedra: 'Piel de piedra', fuerza: 'Fuerza', aliento: 'Aliento', cazador: 'Cazador', banquete: 'Banquete' };
function meta(a: Arq, m: boolean, zona: 2 | 3): { cat: Categoria; voz: Voz; hab: Habitat; tam: number } {
  const g = m ? (zona === 3 ? 2.6 : 2) : 0.8; // los monstruos de las Reinadas, más grandes y más dañinos (danoFiera depende del tamaño)
  switch (a) {
    case 'murcielago': case 'pajaro': case 'mariposa': return { cat: a === 'mariposa' ? 'insecto' : 'ave', voz: a === 'mariposa' ? 'zumbido' : 'trino', hab: 'aire', tam: m ? g : 0.5 };
    case 'pez': case 'anguila': case 'kraken': return { cat: 'marino', voz: 'chapoteo', hab: 'agua', tam: m ? g + 0.4 : 0.6 };
    case 'serpiente': case 'lagarto': case 'rana': case 'tortuga': case 'dragon': case 'hidra': case 'gusano': return { cat: 'reptil', voz: m ? 'rugido' : a === 'rana' ? 'croar' : 'siseo', hab: 'tierra', tam: m ? g : 0.6 };
    case 'ciempies': case 'escarabajo': case 'arana': case 'insecto': case 'escorpion': case 'caracol': return { cat: 'insecto', voz: m ? 'rugido' : 'zumbido', hab: 'tierra', tam: m ? g : 0.45 };
    case 'oso': return { cat: 'mamifero', voz: 'rugido', hab: 'tierra', tam: m ? g : 1.4 };
    default: return { cat: 'mamifero', voz: m ? 'rugido' : 'chasquido', hab: 'tierra', tam: m ? g : 0.8 };
  }
}
const D = (e: Encantado): DefFauna => {
  const m = meta(e.arq, e.monstruo, e.zona), donde = e.zona === 2 ? 'el Mar del Poniente' : 'las Tierras Reinadas';
  return {
    nombre: may(e.nombre), plural: e.nombre, cat: m.cat, voz: m.voz, hab: m.hab, terreno: e.terreno, peso: e.monstruo ? 0.9 : 2.6, huye: !e.monstruo,
    caza: e.monstruo ? { comida: Math.round(55 * m.tam), oro: Math.round((e.zona === 3 ? 70 : 45) + 30 * m.tam) } : { comida: Math.max(5, Math.round(m.tam * 24)), oro: Math.round(8 + m.tam * 8) }, tam: m.tam,
    desc: `${e.monstruo ? 'MONSTRUO ENCANTADO' : 'ENCANTADO'} de ${donde}: ${e.txt}. Al cazarlo te da ${NOM_EF[e.encanto]} 90 s y un mineral exclusivo de su zona.`,
  };
};
export const FAUNA_ZONAS: Record<string, DefFauna> = Object.fromEntries(ENCANTADOS.map((e) => [e.id, D(e)]));
/** Para dibujarlos con las siluetas de la Z5 (render/vidaZ5.ts). */
export const comoEntrada = (e: Encantado): EntradaZ5 => ({ id: e.id, nombre: e.nombre, bioma: -1, monstruo: e.monstruo, arq: e.arq, color: e.color });
/** Lo que deja al cazarlo: el encanto y 1-3 minerales exclusivos de su zona (más altos si es un monstruo). r en [0, 1). */
export function premioEncanto(id: string, r: number): { efecto: IdEfecto; mineral: string; n: number } | null {
  const e = ENCANTADO[id]; if (!e) return null;
  const tope = e.zona === 2 ? (e.monstruo ? 7 : 4) : e.monstruo ? 9 : 6;
  const l = MI.exclusivosDe(e.zona).filter((i) => MI.MINERALES[i].tier <= tope);
  const mineral = l[Math.floor(r * l.length) % l.length];
  return { efecto: e.encanto, mineral, n: e.monstruo ? 3 : 1 + Math.floor(r * 2) };
}
