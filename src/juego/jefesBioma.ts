// v0.99.362 — JEFES ÚNICOS POR BIOMA (idea 7): uno por bioma, con nombre, en una guarida que se ve de lejos (aunque haya
// niebla). Solo se le vence una vez y deja su arma legendaria propia. Funciones puras.
import { T } from '../mundo/mundo';
import type { TipoU } from './combate';
import type { PiezaRey } from './arsenalRey';

export interface DefJefe { bioma: number; nombreBioma: string; tipo: TipoU; nombre: string; mult: number; arma: { nombre: string; tipo: string; material: string; ataque: number; vel?: number; frase: string } }
const J = (bioma: number, nombreBioma: string, tipo: TipoU, nombre: string, mult: number, an: string, at: string, mat: string, ataque: number, vel: number | undefined, frase: string): DefJefe =>
  ({ bioma, nombreBioma, tipo, nombre, mult, arma: { nombre: an, tipo: at, material: mat, ataque, vel, frase } });
export const JEFES: Record<string, DefJefe> = {
  pradera: J(T.PRADERA, 'la pradera', 'quimera_prado', 'Grismalda, la Quimera del Prado', 2, 'Lanza de Grismalda', 'lanza', 'hueso', 30, 0.04, 'tres cabezas, tres filos'),
  bosque: J(T.BOSQUE, 'el bosque', 'oso_corteza', 'Robleviejo, el Oso de Corteza', 4, 'Hacha de Robleviejo', 'hacha', 'hierro', 32, undefined, 'tala de un tajo'),
  selva: J(T.SELVA, 'la selva', 'trex', 'Fauceroja, Reina de la Selva', 4, 'Colmillo de Fauceroja', 'espada', 'hueso', 34, 0.02, 'muerde como ella'),
  sabana: J(T.SABANA, 'la sabana', 'triceratops_carga', 'Tres Cuernos el Viejo', 5, 'Maza de Tres Cuernos', 'maza', 'hueso', 34, undefined, 'embiste como una manada'),
  desierto: J(T.DESIERTO, 'el desierto', 'manticora', 'Sedarena, la Mantícora', 5, 'Sable de Sedarena', 'sable', 'bronce', 30, 0.08, 'corta el viento caliente'),
  cienaga: J(T.CIENAGA, 'la ciénaga', 'hechicera_pantano', 'Madre Légamo', 1.6, 'Arco de Légamo', 'arco', 'hueso', 32, 0.04, 'flechas que no fallan en la niebla'),
  volcan: J(T.VOLCAN, 'los volcanes', 'reptil_lava', 'Brasaterna, el Reptil de Lava', 1.6, 'Martillo de Brasaterna', 'martillo', 'acero', 42, undefined, 'aún quema'),
  montana: J(T.MONTANA, 'las montañas', 'dragon_espinas', 'Espinanegra', 2.2, 'Espada de Espinanegra', 'espada', 'acero', 38, 0.03, 'hecha con sus espinas'),
  colina: J(T.COLINA, 'las colinas', 'ogro_glaciar', 'Pedrusco, el Ogro de las Lomas', 1.5, 'Maza de Pedrusco', 'maza', 'hierro', 34, undefined, 'una roca con mango'),
  tundra: J(T.TUNDRA, 'la tundra', 'huargo_alfa', 'Aullido Blanco', 1.5, 'Lanza de Aullido Blanco', 'lanza', 'acero', 36, 0.05, 'el frío no la dobla'),
  taiga: J(T.TAIGA, 'la taiga', 'senor_bosque_blanco', 'El Señor del Bosque Blanco', 1.1, 'Hacha del Bosque Blanco', 'hacha', 'cristal', 42, undefined, 'madera que no se pudre'),
  manglar: J(T.MANGLAR, 'el manglar', 'desgarrador_rio', 'Mandíbula de Lodo', 3, 'Garfio de Mandíbula', 'sable', 'hueso', 34, 0.06, 'engancha y no suelta'),
  tierras_rojas: J(T.TIERRAS_ROJAS, 'las tierras rojas', 'jinete_tirano', 'El Tirano Rojo', 3, 'Lanza del Tirano Rojo', 'lanza', 'bronce', 36, 0.04, 'teñida de rojo'),
  estepa: J(T.ESTEPA, 'la estepa', 'rinoceronte_guerra', 'Trueno de la Estepa', 3, 'Martillo del Trueno', 'martillo', 'hierro', 40, undefined, 'suena al golpear'),
  secuoyas: J(T.SECUOYAS, 'las secuoyas', 'braquiosaurio', 'Cuellolargo el Ancestral', 2, 'Arco de Secuoya', 'arco', 'hueso', 34, 0.05, 'de la rama más alta'),
  ceniza: J(T.CENIZA, 'la ceniza', 'serpiente_ceniza', 'Cenizalarga', 3, 'Espada de Ceniza', 'espada', 'eter', 46, 0.04, 'deja un rastro gris'),
  arcano: J(T.BOSQUE_ARCANO, 'el bosque arcano', 'archimago', 'El Archimago Perdido', 2, 'Vara-espada del Archimago', 'espada', 'eter', 48, 0.06, 'aún susurra hechizos'),
  cristales: J(T.CRISTALES, 'los cristales', 'golem_cristal', 'Corazón de Cuarzo', 7, 'Martillo de Cuarzo', 'martillo', 'cristal', 50, undefined, 'tintinea al chocar'),
  chatarral: J(T.CHATARRAL, 'el chatarral', 'coloso_fundicion', 'El Coloso Oxidado', 2, 'Mosquete del Coloso', 'mosquete', 'laton', 46, 0.04, 'dispara clavos al rojo'),
  brea: J(T.BREA, 'los pozos de brea', 'cieno_brea', 'Gran Cieno de Brea', 8, 'Maza de Brea', 'maza', 'laton', 44, undefined, 'pegajosa y pesada'),
  isla_volcanica: J(T.ISLA_VOLCANICA, 'las islas volcánicas', 'drake_brasa', 'Escamaígnea', 4, 'Espada de Escamaígnea', 'espada', 'acero', 44, 0.05, 'forjada en su aliento'),
  escarcha: J(T.BOSQUE_ESCARCHA, 'el bosque de escarcha', 'ent_escarcha', 'Raíz Helada', 2.5, 'Hacha de Raíz Helada', 'hacha', 'cristal', 46, undefined, 'congela la savia'),
  geiseres: J(T.GEISERES, 'los géiseres', 'tortuga_caldera', 'Caparazón Hirviente', 3, 'Martillo del Géiser', 'martillo', 'laton', 48, undefined, 'echa vapor al golpear'),
  turbera: J(T.TURBERA_HELADA, 'la turbera helada', 'coloso_cieno', 'El Coloso de Turba', 1.3, 'Maza de Turba', 'maza', 'hierro', 46, undefined, 'huele a pantano'),
  estepa_mamut: J(T.ESTEPA_MAMUT, 'la estepa de los mamuts', 'mamut_furioso', 'Colmillo de Escarcha', 3, 'Lanza de Colmillo', 'lanza', 'hueso', 48, 0.04, 'un colmillo entero'),
  agujas: J(T.AGUJAS_HIELO, 'las agujas de hielo', 'arana_reina', 'La Tejedora de Agujas', 1.6, 'Arco de Seda Helada', 'arco', 'cristal', 50, 0.06, 'su cuerda es de telaraña'),
  nevado: J(T.DESIERTO_NEVADO, 'el desierto nevado', 'golem_glaciar', 'El Guardián Nevado', 2, 'Espada del Guardián Nevado', 'espada', 'eter', 54, 0.05, 'la más fría del mundo'),
};
export type IdJefe = keyof typeof JEFES;
export const IDS_JEFE = Object.keys(JEFES) as IdJefe[];
export const jefeDeBioma = (t: number): IdJefe | null => IDS_JEFE.find((id) => JEFES[id].bioma === t) ?? null;
export const idArma = (id: string) => 'ru_jb_' + id;
/** Las armas legendarias (míticas, una por jefe) para el arsenal del Rey. */
export const ARMAS_JEFE: PiezaRey[] = IDS_JEFE.map((id) => { const a = JEFES[id].arma;
  return { id: idArma(id), hueco: 'arma', nombre: a.nombre, desc: `+${a.ataque} de ataque${a.vel ? ` · +${Math.round(a.vel * 100)} % velocidad` : ''} · ${a.frase}`, nivel: 1, coste: {}, ataque: a.ataque, vel: a.vel, rareza: 5, material: a.material, tipo: a.tipo, soloBotin: true, unica: 'jb:' + id }; });
export const premioJefe = (zona: number) => ({ oro: 1500 + 700 * zona, xp: 400 + 200 * zona, fama: 10 });
export interface Fuerza { vida: number; /** daño por segundo */ dano: number }
/** v0.99.490: ¿a quién le sale mejor la pelea? Compara lo que tarda el Rey (con su escolta) en tumbar al jefe con lo que tarda el jefe en tumbarlos.
 *  Se cuenta que un buen jugador esquiva y para dos de cada tres golpes. */
export function medirDuelo(rey: Fuerza, jefe: Fuerza): 'justo' | 'duro' | 'suicida' {
  const r = jefe.vida / Math.max(1, rey.dano) / ((rey.vida * 3) / Math.max(0.1, jefe.dano)); return r > 2.5 ? 'suicida' : r > 1 ? 'duro' : 'justo';
}
export const TEXTO_DUELO = { justo: 'a tu alcance', duro: 'muy duro', suicida: 'te supera con mucho' } as const;
