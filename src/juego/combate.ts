import { fuerzaSalvaje } from './doma';
import * as ADV from './adarve';
import { muroEn } from './muros';
import * as ATR from './asaltoTropa';
import * as RSP from './respiro';
import * as TRG from './tregua';
import { frenteCastillo, enCastillo } from './escalas';
import { fuera } from '../mundo/despejado';
import * as INS from './instruccion';
import { FICHAS_ZONA } from './bestiasZona';
import * as AE from './armasEnemigas';
import { buscarRuta, lineaLibre } from './ruta';
import { esAtacante } from './ataque';
import { topeDe } from './andar';
// Ejército, campamentos de saurios, hordas y bestias salvajes. Combate automático: cada unidad busca al enemigo más
// cercano; el jugador decide dónde se lucha moviendo al Rey (el ejército le sigue) o dejándolo defender la ciudad.
// Las bestias salvajes, al debilitarlas, quedan agotadas: el Rey puede capturarlas o rematarlas (rematarBestias en main.ts).
import * as HN from './hordaNueva';
import * as ASL from './asaltadores';
import * as MZ3 from './mazmorra3d';
import * as EJS from './ejercitos';
import { DEF_POLAR, ORDEN_POLAR } from './ascenso';
import { DEF_HIELO, ORDEN_HIELO } from './tropasHielo';
import { DEF_ETER, ORDEN_ETER } from './tropasEter';
import { DEF_INDUSTRIA, ORDEN_INDUSTRIA } from './tropasIndustria';
import { DEF_FAUNA_POLAR } from './faunaPolar';
import { DEF_BESTIARIO_POLAR } from './bestiarioPolar';
import { DEF_PRINCESA_ENEMIGOS } from './princesasNorte';
import { DEF_ARCANA } from './princesaArcana';
import { DEF_DRAGON_CALDERA } from './dragonCaldera';
import { DEF_Z4, ORDEN_Z4 } from './vehiculosZ4';
import { DEF_VEH_Z5, ORDEN_VEH_Z5 } from './armasZ5';
import * as AG from './armasGuerra';
import * as NC from './nocturnos';
import { BESTIA_GRANDE, CERCA_CASA } from './supervivencia';
import { factorSuministro } from './suministros';
import { azar, T, esVado, ALCANCE_MESETA, ANCHO_VIEJO, ALTO } from '../mundo/mundo';
import * as AS2 from './arsenal';
import * as CD from './caballeriaDino';
import * as LE2 from './legendarios';
import * as BE from './barcosEnemigos';
import * as BR from './barcoRey';
import { esBarco } from './armada';
import * as MS from './mandoSoldado';
import * as PA from './permisoAtaque';
import type { Coste, Recurso } from './economia';
import * as B from './bestias';
import * as HO from './hordas';
import * as FO from './fortalezas';
import * as PP from './primerosPasos';
import * as IA from './ia';
import * as PLZ from './plazaArmas';
import * as AJ from './ataquesJefe';
import * as AS from './asedio';
import type { EfectosGlobal } from './eventosGlobales';
import { danoTorre, alcanceTorre, valorEra } from './mejorasEra';
import type { Especie, Nido } from './bestias';

export type TipoU = 'lancero' | 'hondero' | 'jinete' | 'saqueador' | 'lanzador' | 'raptor' | 'jefe' | 'basilisco' | 'iguana' | 'triceratops' | 'pterodactilo'
  | 'espadachin' | 'ballestero' | 'ariete' | 'granadero' | 'anquilosaurio' | 'catapulta' | 'artilleria' | 'mecha' | 'jinete_wyvern' | 'ornitoptero' | 'coche_blindado' | 'submarino' | 'fortaleza' | 'mosquetero' | 'automata' | 'fusilero' | 'tanque' | 'dirigible' | 'dragon' | 'tanque_ligero' | 'tanque_pesado' | 'obus' | 'lanzallamas_vapor' | 'globo_bombas' | 'zepelin_cazador' | 'zepelin_bombardero' | 'acorazado_celeste'
  | 'patrulla' | 'corbeta' | 'transporte' | 'fragata_guerra' | 'crucero' | 'portazepelines' | 'acorazado' | 'leviatan_eter'
  | import('./barcosEnemigos').TipoBarcoEnemigo // v0.99.62: 50 piratas de la Z2 y 10 navíos de la Z3
  | import('./hordaNueva').TipoHordaNueva // v0.99.66: 16 enemigos nuevos en las hordas
  | import('./asaltadores').TipoAsaltador // v0.99.348: asaltadores de caminos de la Z1 y la Z3
  | 'bruto' | 'chaman' | 'varano' | 'wyvern' | 'pirata' | 'dragon_ancestral' | 'kraken' | 'leviatan' | 'heroe_general' | 'heroe_domadora' | 'heroe_inventor'
  | 'trex' | 'estegosaurio' | 'braquiosaurio' | 'espinosaurio' | 'camaleon' | 'varano_gigante' | 'wyvern_cresta' | 'dragon_fuego' | 'dragon_hielo'
  | 'dragon_marino' | 'dragon_tormenta' | 'grifo' | 'hidra' | 'fenix' | 'manticora' | 'quimera' | 'llama_llamas'
  | import('./bestiasZona').EspecieZona // v0.99.297
  | 'arquero' | 'lagarto_explorador' | 'caballeria_raptor' | 'triceratops_carga' | 'ingeniero'
  | 'escalador' | 'globo_saurio' | 'aeronave_saurio' | 'ariete_saurio' | 'torre_asedio'
  | 'lamesombras' | 'trepatejados' | 'cambiapiel' | 'acechador' | 'guardia' | 'polilla' | 'bruma' | 'rata_sombra' | 'tizon' | 'madre_camada' | 'cria_camada' | 'aullador' | 'animero' | 'desenterrador' | 'corrupto_sed' | 'tejedor' | 'ladron_campanas' | 'golem_escarcha' | 'hechicera_luna' | 'esqueleto_luna' | 'coloso_marea' | 'rey_noche' | 'mimocofre' | 'sosias' | 'carcoma' | 'ahogapozos' | 'usurpador'
  | 'fusilero_vapor' | 'golem_laton' | 'caballero_vapor' | 'arcanista' | 'golem_cristal' | 'bombardero_brea' | 'legionario_ceniza' | 'dirigible_guerra' | 'archimago'
  | 'salamandra_ceniza' | 'polilla_arcana' | 'cangrejo_cristal' | 'cieno_brea' | 'rata_chatarra'
  | 'marino_bastion' | 'canonero_bastion' | 'capitan_bastion' | 'naufrago' | 'espectro_cripta' | 'golem_coral' | 'guardian_cripta'
  | 'pirata_tierra' | 'capitan_pirata' | 'cangrejo_titan' | 'fragata_pirata'
  | import('./ascenso').TipoPolar // v0.99.150: tropas polares (Z4)
  | import('./tropasHielo').TipoHielo | import('./tropasEter').TipoEter | import('./tropasIndustria').TipoIndustria // v0.99.290: tropas de tierra de la Era Polar
  | import('./faunaPolar').TipoFaunaPolar // v0.99.151: fauna y jefes del norte
  | import('./bestiarioPolar').TipoBP // v0.99.190: los 100 enemigos del continente helado
  | 'dragon_ascuas' | 'dragon_albo' // v0.99.173: dragones de caldera en sus nidos
  | import('./princesaArcana').TipoArcana // v0.99.332: bestias del prado de los unicornios y del glaciar rosa
  | import('./princesasNorte').TipoPrincesa // v0.99.169: guardianes y monstruos de los encargos de las princesas del norte
  | import('./vehiculosZ4').TipoZ4 // v0.99.153: vehículos de vapor para la nieve y barcos de la Z4
  | import('./armasZ5').TipoVehZ5 // v0.99.323: vehículos de mina de la Era Subterránea
  | import('./ejercitos').TipoEj // v0.99.123: soldados propios de cada reino NPC
  | AS2.TipoNuevo | LE2.TipoGuardian | import('./caballeriaDino').TipoDino; // v0.99.69: caballería de dinosaurios // v0.99.21: tropas nuevas (arsenal.ts)
export type Bando = 'rey' | 'horda' | 'salvaje';
/** v0.99.49: a esta distancia del Rey o de sus tropas, las bestias y guardias en reposo se despiertan. */
export const DESPIERTA = 24;
export interface DefU {
  nombre: string; desc: string; vida: number; ataque: number; alcance: number; vel: number; cd: number;
  coste?: Coste; entreno?: number; fuerte?: TipoU[]; distancia?: boolean; montura?: boolean; vuela?: boolean; /** v0.99.410: se dibuja en el aire, pero no atraviesa paredes ni acantilados */ flota?: boolean;
  /** Era en la que se desbloquea (tropas del jugador) o a partir de la que aparece en las hordas (enemigos). */
  era?: number;
  /** v0.21: avance que hay que investigar para entrenarla. */
  tec?: import('./tecnologia').IdTec;
  /** v0.21: multiplica su fuerza al asaltar ciudades (arietes). */
  asedio?: number;
  /** Edificio donde se entrena (cuartel si no se dice). */
  en?: 'cuartel' | 'bastion_nieve' | 'colegio_eter' | 'fuerte_ladrillo' | 'hangar' | 'taller' | 'garaje' | 'puerto' | 'astillero' | 'aeropuerto' | 'fabrica_automatas' | 'taller_zepelines'; // v0.99.157: aeropuerto (edificio en v0.99.162)
  /** v0.99.21: multiplica su fuerza al asaltar ciudades de otros jugadores (tropas de asalto). */
  pvp?: number;
  /** v0.99.150: cruza las turbulencias del norte (Z4) aunque vuele */
  polar?: boolean;
}
/** v0.99.297: tropas y enemigos de las bestias de zona (aves de los pilares, dragones de la grieta) */
const DEFU_ZONA = Object.fromEntries(FICHAS_ZONA.map((f) => [f.id, { nombre: f.nombre, desc: f.desc, vida: f.vida, ataque: f.ataque, alcance: f.alcance, vel: f.vel, cd: f.rol === 'pequena' ? 0.9 : f.rol === 'poderosa' ? 1.2 : 1.7, distancia: f.distancia, vuela: f.vuela || undefined } as DefU])) as Record<import('./bestiasZona').EspecieZona, DefU>;
export const DEFU: Record<TipoU, DefU> = {
  ...DEFU_ZONA,
  lancero: { nombre: 'Lancero', desc: 'Infantería barata. Fuerte contra monturas.', vida: 45, ataque: 6, alcance: 1.1, vel: 4.2, cd: 1, coste: { comida: 30, madera: 20, oro: 5 }, entreno: 8, fuerte: ['jinete', 'raptor', 'triceratops'] },
  hondero: { nombre: 'Hondero', desc: 'Ataca a distancia. Frágil cuerpo a cuerpo.', vida: 26, ataque: 5, alcance: 5, vel: 4.2, cd: 1.3, coste: { comida: 25, madera: 15, piedra: 10 }, entreno: 10, distancia: true, fuerte: ['pterodactilo'] },
  jinete: { nombre: 'Jinete de raptor', desc: 'Rápido y duro. Fuerte contra tropas a distancia. Necesita un Criadero de reptiles.', vida: 60, ataque: 8, alcance: 1.2, vel: 7, cd: 0.9, coste: { comida: 50, piedra: 15, oro: 15 }, entreno: 14, fuerte: ['hondero', 'lanzador', 'basilisco'], montura: true },
  saqueador: { nombre: 'Saurio saqueador', desc: '', vida: 36, ataque: 5, alcance: 1.1, vel: 3.6, cd: 1.1 },
  lanzador: { nombre: 'Saurio lanzador', desc: '', vida: 22, ataque: 4, alcance: 5, vel: 3.6, cd: 1.5, distancia: true },
  raptor: { nombre: 'Raptor', desc: 'Rápido y mordedor.', vida: 30, ataque: 6, alcance: 1.1, vel: 6.5, cd: 0.8, montura: true, fuerte: ['hondero', 'lanzador'] },
  jefe: { nombre: 'Jefe saurio', desc: '', vida: 160, ataque: 12, alcance: 1.3, vel: 3.4, cd: 1.2 },
  basilisco: { nombre: 'Basilisco', desc: 'Escupe veneno a distancia.', vida: 55, ataque: 6, alcance: 4, vel: 4.6, cd: 1.5, distancia: true, fuerte: ['lancero', 'saqueador'] },
  iguana: { nombre: 'Iguana gigante', desc: 'Escamas duras.', vida: 95, ataque: 8, alcance: 1.2, vel: 3.8, cd: 1.2, fuerte: ['saqueador', 'jefe'] },
  triceratops: { nombre: 'Triceratops', desc: 'Embiste.', vida: 190, ataque: 13, alcance: 1.5, vel: 3.2, cd: 1.6, fuerte: ['lancero', 'saqueador', 'jinete'], montura: true },
  pterodactilo: { nombre: 'Pterodáctilo', desc: 'Ataca desde el aire.', vida: 42, ataque: 7, alcance: 1.3, vel: 7.5, cd: 0.9, fuerte: ['hondero', 'lanzador'], vuela: true },
  // --- v1.1: bestias nuevas (salvajes y domesticables) ---
  trex: { nombre: 'Tiranosaurio', desc: 'Mandíbulas que parten huesos.', vida: 520, ataque: 34, alcance: 1.8, vel: 3.6, cd: 1.5, fuerte: ['jinete', 'lancero', 'espadachin'] },
  estegosaurio: { nombre: 'Estegosaurio', desc: 'Cola de púas.', vida: 380, ataque: 17, alcance: 1.6, vel: 2.8, cd: 1.5, fuerte: ['saqueador', 'jinete', 'raptor'] },
  braquiosaurio: { nombre: 'Braquiosaurio', desc: 'Un gigante de cuello largo.', vida: 900, ataque: 12, alcance: 2.4, vel: 2.2, cd: 2, fuerte: ['saqueador', 'bruto'] },
  espinosaurio: { nombre: 'Espinosaurio', desc: 'Cazador de pantanos.', vida: 450, ataque: 28, alcance: 1.7, vel: 4.2, cd: 1.2, fuerte: ['lancero', 'hondero'] },
  camaleon: { nombre: 'Camaleón', desc: 'Dispara la lengua desde lejos.', vida: 40, ataque: 8, alcance: 3.5, vel: 4.4, cd: 1.4, distancia: true, fuerte: ['lanzador', 'hondero'] },
  varano_gigante: { nombre: 'Varano gigante', desc: 'Mordisco venenoso.', vida: 130, ataque: 15, alcance: 1.3, vel: 4.8, cd: 1, fuerte: ['hondero', 'ballestero'] },
  wyvern_cresta: { nombre: 'Wyvern de cresta', desc: 'Dragón menor alado.', vida: 320, ataque: 28, alcance: 1.5, vel: 7, cd: 1.2, vuela: true, fuerte: ['mosquetero', 'tanque'] },
  dragon_fuego: { nombre: 'Dragón de fuego', desc: 'Aliento de fuego.', vida: 1400, ataque: 55, alcance: 5, vel: 5.5, cd: 1.8, distancia: true, vuela: true },
  dragon_hielo: { nombre: 'Dragón de hielo', desc: 'Aliento helado.', vida: 1300, ataque: 46, alcance: 5, vel: 5.2, cd: 1.8, distancia: true, vuela: true },
  dragon_marino: { nombre: 'Dragón marino', desc: 'Chorro de agua a presión.', vida: 1500, ataque: 44, alcance: 4.5, vel: 4.8, cd: 1.8, distancia: true },
  dragon_tormenta: { nombre: 'Dragón de tormenta', desc: 'Lanza rayos.', vida: 1200, ataque: 52, alcance: 5, vel: 6.2, cd: 1.6, distancia: true, vuela: true },
  grifo: { nombre: 'Grifo', desc: 'Garras de águila desde el aire.', vida: 260, ataque: 21, alcance: 1.4, vel: 7.2, cd: 1, vuela: true, fuerte: ['hondero', 'lanzador'] },
  hidra: { nombre: 'Hidra', desc: 'Tres cabezas, tres mordiscos.', vida: 700, ataque: 30, alcance: 2.2, vel: 3.2, cd: 1, fuerte: ['lancero', 'espadachin'] },
  fenix: { nombre: 'Fénix', desc: 'Plumas de fuego.', vida: 300, ataque: 24, alcance: 4, vel: 7, cd: 1.4, distancia: true, vuela: true },
  manticora: { nombre: 'Mantícora', desc: 'Aguijón envenenado.', vida: 420, ataque: 29, alcance: 1.6, vel: 5.4, cd: 1.1, fuerte: ['jinete', 'raptor'] },
  llama_llamas: { nombre: 'Llama de llamas', desc: 'Llama mística envuelta en fuego de éter. Capturarla pide la Máscara de éter, un Rey de nivel 19, un Nido de dragones y la Casa del domador.', vida: 380, ataque: 26, alcance: 2.6, vel: 5.6, cd: 1.3, fuerte: ['saqueador', 'chaman'] }, // H023: deja un hueco para esquivar o pegar entre golpe y golpe
  quimera: { nombre: 'Quimera', desc: 'León, cabra y serpiente.', vida: 520, ataque: 33, alcance: 1.8, vel: 4.8, cd: 1.2, fuerte: ['saqueador', 'lancero'] },
  // --- v0.42: tropas del mapa mental que faltaban ---
  arquero: { nombre: 'Arquero', desc: 'Arco largo de tejo: dispara más lejos que el hondero y hace más daño, pero es frágil.', vida: 30, ataque: 6, alcance: 6, vel: 4.2, cd: 1.4, coste: { comida: 25, madera: 35, oro: 5 }, entreno: 10, distancia: true, fuerte: ['pterodactilo', 'lanzador', 'raptor'] },
  lagarto_explorador: { nombre: 'Lagarto explorador', desc: 'Jinete ligero sobre un lagarto veloz: el más rápido de la Era 1 y ve a los enemigos desde muy lejos. Poco aguante.', vida: 34, ataque: 4, alcance: 1.1, vel: 8.2, cd: 0.8, coste: { comida: 35, madera: 10, oro: 10 }, entreno: 8, fuerte: ['lanzador', 'hondero'] },
  caballeria_raptor: { nombre: 'Caballería de raptor', desc: 'Raptores acorazados con jinetes de hierro: carga demoledora contra tiradores. Necesita un Criadero de reptiles.', vida: 120, ataque: 13, alcance: 1.3, vel: 7.2, cd: 0.9, coste: { comida: 80, hierro: 40, oro: 40 }, entreno: 16, era: 2, fuerte: ['hondero', 'arquero', 'ballestero', 'lanzador', 'chaman'] },
  triceratops_carga: { nombre: 'Triceratops de carga', desc: 'Un triceratops con armadura y torre: embiste filas enteras y cuenta un 50 % más al asaltar ciudades. Necesita un Criadero de reptiles.', vida: 340, ataque: 16, alcance: 1.6, vel: 3.3, cd: 1.6, coste: { comida: 200, madera: 60, hierro: 40, oro: 60 }, entreno: 24, era: 2, asedio: 1.5, fuerte: ['lancero', 'espadachin', 'saqueador', 'bruto'] },
  ingeniero: { nombre: 'Ingeniero', desc: 'Llave inglesa y caja de herramientas: repara las máquinas de tu ejército que tenga cerca (autómatas, tanques, catapultas, dirigibles…). Casi no pelea.', vida: 45, ataque: 3, alcance: 1.1, vel: 4.2, cd: 1.2, coste: { comida: 40, hierro: 20, oro: 30 }, entreno: 12, era: 3 },
  // --- Era 2 · Hierro ---
  espadachin: { nombre: 'Espadachín', desc: 'Armadura de hierro y espada: aguanta en primera línea.', vida: 80, ataque: 10, alcance: 1.1, vel: 4, cd: 1, coste: { comida: 45, hierro: 25, oro: 15 }, entreno: 12, era: 2, fuerte: ['saqueador', 'bruto', 'lancero'] },
  ballestero: { nombre: 'Ballestero', desc: 'Dispara virotes que atraviesan escamas. Lento recargando.', vida: 38, ataque: 11, alcance: 6, vel: 4, cd: 1.8, coste: { comida: 35, madera: 40, hierro: 15 }, entreno: 12, era: 2, tec: 'torsion', distancia: true, fuerte: ['jinete', 'raptor', 'varano'] },
  ariete: { nombre: 'Ariete', desc: 'Tronco con cabeza de hierro bajo un tejadillo. Flojo en campo abierto, pero cuenta el TRIPLE al asaltar ciudades.', vida: 260, ataque: 4, alcance: 1.2, vel: 2.6, cd: 2, coste: { madera: 200, hierro: 60, oro: 60 }, entreno: 18, era: 2, tec: 'asedio', asedio: 3 },
  // --- Era 3 · Vapor ---
  granadero: { nombre: 'Granadero', desc: 'Lanza granadas de pólvora: golpe muy fuerte a media distancia.', vida: 58, ataque: 20, alcance: 4.5, vel: 4, cd: 2.4, coste: { comida: 50, hierro: 30, carbon: 20, oro: 40 }, entreno: 14, era: 3, tec: 'polvora', distancia: true, fuerte: ['bruto', 'jefe', 'iguana'] },
  anquilosaurio: { nombre: 'Anquilosaurio acorazado', desc: 'Bestia de guerra con placas de latón: aguanta muchísimo y su cola rompe filas. Necesita un Criadero.', vida: 420, ataque: 11, alcance: 1.5, vel: 3, cd: 1.6, coste: { comida: 160, laton: 40, oro: 60 }, entreno: 22, era: 3, fuerte: ['raptor', 'jinete', 'varano'], montura: true },
  catapulta: { nombre: 'Catapulta de vapor', desc: 'Lanza piedras enormes muy lejos. Cuenta el doble al asaltar ciudades. Se construye en el Taller mecánico.', vida: 120, ataque: 26, alcance: 9, vel: 2.6, cd: 3.6, coste: { madera: 200, hierro: 80, laton: 50 }, entreno: 22, era: 3, en: 'taller', distancia: true, asedio: 2 },
  mosquetero: { nombre: 'Mosquetero', desc: 'Pólvora y latón: dispara lejos y fuerte.', vida: 50, ataque: 16, alcance: 7, vel: 4.2, cd: 2, coste: { comida: 50, hierro: 40, oro: 40 }, entreno: 14, era: 3, tec: 'polvora', distancia: true, fuerte: ['bruto', 'chaman', 'iguana'] },
  automata: { nombre: 'Autómata de vapor', desc: 'Soldado de engranajes: no come, no se cansa y tiene mucha vida.', vida: 220, ataque: 14, alcance: 1.3, vel: 3.2, cd: 1.3, coste: { hierro: 120, oro: 80 }, entreno: 20, era: 3, tec: 'electricidad', fuerte: ['saqueador', 'jefe', 'bruto'] },
  // --- Era 4 · Industrial ---
  artilleria: { nombre: 'Artillería', desc: 'Cañón de campaña: dispara muy lejos y muy fuerte. Cuenta el doble al asaltar ciudades. Se construye en el Taller mecánico.', vida: 140, ataque: 34, alcance: 11, vel: 2.6, cd: 3.2, coste: { hierro: 150, carbon: 40, laton: 60, oro: 80 }, entreno: 24, era: 4, tec: 'fusiles', en: 'taller', distancia: true, asedio: 2, fuerte: ['jefe', 'bruto', 'tanque'] },
  mecha: { nombre: 'Mecha de vapor', desc: 'Gigante de acero con piloto: muchísima vida y puñetazos que tumban. No come. Se construye en el Taller mecánico.', vida: 650, ataque: 24, alcance: 1.6, vel: 3, cd: 1.4, coste: { hierro: 250, laton: 120, oro: 150 }, entreno: 30, era: 4, tec: 'mecanica', en: 'taller', fuerte: ['varano', 'bruto', 'jefe'] },
  jinete_wyvern: { nombre: 'Jinete de wyvern', desc: 'La primera tropa aérea de bestia: vuela sobre ríos y acantilados. Necesita un Criadero.', vida: 220, ataque: 18, alcance: 1.4, vel: 7, cd: 1.1, coste: { comida: 150, laton: 50, oro: 120 }, entreno: 24, era: 4, vuela: true, montura: true, fuerte: ['varano', 'chaman', 'fusilero'] },
  fusilero: { nombre: 'Fusilero', desc: 'Fusil de repetición: dispara rápido a mucha distancia.', vida: 60, ataque: 15, alcance: 8, vel: 4.4, cd: 1.1, coste: { comida: 60, hierro: 60, oro: 60 }, entreno: 14, era: 4, tec: 'fusiles', distancia: true, fuerte: ['varano', 'chaman', 'jinete'] },
  tanque: { nombre: 'Tanque de vapor', desc: 'Una caldera con orugas y un cañón. Lento pero casi indestructible.', vida: 520, ataque: 30, alcance: 5, vel: 2.8, cd: 2.4, coste: { hierro: 150, acero: 100, oro: 250 }, entreno: 30, era: 4, distancia: true, fuerte: ['jefe', 'bruto', 'triceratops'] },
  // --- Era 5 · Éter ---
  ornitoptero: { nombre: 'Ornitóptero', desc: 'Máquina de alas batientes movida por éter: rápida y barata. Vuela.', vida: 170, ataque: 12, alcance: 1.4, vel: 8.5, cd: 0.9, coste: { hierro: 80, eter: 15, oro: 60 }, entreno: 14, era: 5, en: 'hangar', vuela: true, fuerte: ['chaman', 'fusilero', 'lanzador'] },
  coche_blindado: { nombre: 'Coche blindado', desc: 'Coraza de acero y ametralladora: muy rápido por tierra. Se construye en el Garaje de blindados.', vida: 320, ataque: 16, alcance: 4.5, vel: 6.5, cd: 0.8, coste: { hierro: 100, acero: 80, carbon: 40, eter: 10, oro: 120 }, entreno: 20, era: 5, en: 'garaje', distancia: true, fuerte: ['varano', 'jinete', 'raptor'] },
  // v0.99.54: más modelos de máquinas de guerra, cada uno con sus prestaciones
  obus: { nombre: 'Obús de asedio', desc: 'Cañón corto que dispara por encima de las murallas: el que más lejos llega, pero frágil y lento. Cuenta el triple al asaltar. Se construye en el Taller mecánico.', vida: 90, ataque: 42, alcance: 13, vel: 2.2, cd: 4.2, coste: { hierro: 180, carbon: 60, laton: 80, oro: 120 }, entreno: 26, era: 4, tec: 'fusiles', en: 'taller', distancia: true, asedio: 3 },
  lanzallamas_vapor: { nombre: 'Carro lanzallamas', desc: 'Caldera sobre ruedas que escupe fuego a corta distancia: barre a la infantería y a las bestias. Se construye en el Taller mecánico.', vida: 300, ataque: 20, alcance: 2.6, vel: 3.4, cd: 0.9, coste: { hierro: 160, carbon: 80, laton: 60, oro: 90 }, entreno: 22, era: 4, tec: 'mecanica', en: 'taller', fuerte: ['raptor', 'saqueador', 'lancero', 'iguana', 'triceratops'] },
  tanque_ligero: { nombre: 'Tanque ligero', desc: 'Orugas finas y un cañón pequeño: rapidísimo para flanquear, pero con poca coraza. Se construye en el Garaje de blindados.', vida: 260, ataque: 18, alcance: 5, vel: 6, cd: 1.2, coste: { hierro: 120, acero: 60, carbon: 40, oro: 140 }, entreno: 20, era: 5, en: 'garaje', distancia: true, fuerte: ['jinete', 'caballeria_raptor', 'varano', 'ornitoptero'] },
  tanque_pesado: { nombre: 'Tanque pesado de latón', desc: 'Una fortaleza con orugas y dos cañones: lentísimo, pero casi nada lo para. Cuenta el doble al asaltar. Se construye en el Garaje de blindados.', vida: 900, ataque: 38, alcance: 6, vel: 2.2, cd: 2.6, coste: { hierro: 300, acero: 250, laton: 120, eter: 30, oro: 400 }, entreno: 38, era: 5, en: 'garaje', distancia: true, asedio: 2, fuerte: ['jefe', 'bruto', 'tanque', 'mecha', 'trex'] },
  submarino: { nombre: 'Submarino', desc: 'Navega bajo el agua junto a tu barco y lanza torpedos a los piratas. Se construye en el Puerto y va siempre a bordo.', vida: 260, ataque: 22, alcance: 6, vel: 4, cd: 2, coste: { hierro: 300, laton: 100, eter: 20 }, entreno: 24, era: 5, en: 'puerto', distancia: true },
  fortaleza: { nombre: 'Fortaleza voladora', desc: 'Un castillo de hierro que flota con éter: bombardea todo y cuenta el triple al asaltar. La unidad más grande del mundo.', vida: 1200, ataque: 40, alcance: 5, vel: 3.2, cd: 2.4, coste: { hierro: 500, acero: 400, laton: 300, eter: 150, oro: 1500 }, entreno: 50, era: 5, en: 'hangar', distancia: true, vuela: true, asedio: 3, fuerte: ['wyvern', 'tanque', 'jefe'] },
  dirigible: { nombre: 'Dirigible de guerra', desc: 'Bombardea desde el cielo: vuela sobre acantilados, ríos y mares.', vida: 380, ataque: 34, alcance: 6, vel: 4.6, cd: 2.2, coste: { hierro: 200, acero: 150, oro: 600 }, entreno: 32, era: 5, en: 'hangar', distancia: true, vuela: true, fuerte: ['wyvern', 'jefe', 'tanque'] },
  // v0.99.60: ARMADA DE GUERRA (armada.ts): lo más fuerte del juego. Se botan en el Astillero y atracan en los muelles.
  patrulla: { nombre: 'Lancha patrullera', desc: 'Tier 1 · Patrulla. Lancha de vapor rápida con un cañón de proa y una ametralladora: caza piratas y vigila la costa. Lleva 2 soldados.', vida: 650, ataque: 20, alcance: 6, vel: 6.5, cd: 0.9, coste: { madera: 300, hierro: 80, oro: 200 }, entreno: 30, era: 2, en: 'astillero', distancia: true, vuela: true, fuerte: ['pirata'] },
  corbeta: { nombre: 'Corbeta', desc: 'Tier 1 · Corbeta. Buque ligero con dos baterías: la base de la flota para tomar las islas del Poniente. Lleva 4 soldados.', vida: 1100, ataque: 32, alcance: 7, vel: 5, cd: 1.5, coste: { madera: 500, hierro: 200, oro: 400 }, entreno: 40, era: 2, en: 'astillero', distancia: true, vuela: true, asedio: 1.5, fuerte: ['pirata', 'fragata_pirata', 'marino_bastion', 'canonero_bastion'] },
  transporte: { nombre: 'Transporte de tropas y vehículos', desc: 'Tier 1 · Transporte. Casco ancho con bodega y rampa: lleva 14 soldados y es el ÚNICO (con el leviatán) que embarca máquinas (tanques, artillería…). Apenas pelea.', vida: 1300, ataque: 8, alcance: 5, vel: 4, cd: 2, coste: { madera: 450, hierro: 150, oro: 300 }, entreno: 36, era: 2, en: 'astillero', distancia: true, vuela: true },
  fragata_guerra: { nombre: 'Fragata de guerra', desc: 'Tier 2 · Fragata. Casco blindado y tres baterías por banda: punta de lanza contra las Tierras Reinadas. Pide saberes de las islas.', vida: 2000, ataque: 50, alcance: 8, vel: 4.8, cd: 1.8, coste: { madera: 600, hierro: 500, carbon: 200, oro: 900 }, entreno: 55, era: 3, en: 'astillero', distancia: true, vuela: true, asedio: 2, pvp: 2, fuerte: ['fragata_pirata', 'kraken', 'capitan_bastion'] },
  crucero: { nombre: 'Crucero de guerra', desc: 'Tier 2 · Crucero. Torretas de latón y espolón: el que más castiga a los ejércitos de la costa. Pide saberes de las islas.', vida: 2800, ataque: 66, alcance: 9, vel: 4.2, cd: 2, coste: { hierro: 900, laton: 200, carbon: 300, oro: 1400 }, entreno: 65, era: 3, en: 'astillero', distancia: true, vuela: true, asedio: 2.5, pvp: 2.5, fuerte: ['leviatan', 'kraken', 'tanque', 'artilleria'] },
  portazepelines: { nombre: 'Portazepelines', desc: 'Tier 2 · Portazepelines. Cubierta plana con mástiles de amarre: al zarpar despegan 2 zepelines cazadores que te acompañan. Pide saberes de las islas.', vida: 2400, ataque: 30, alcance: 8, vel: 3.8, cd: 2.2, coste: { hierro: 800, laton: 250, carbon: 300, oro: 1600 }, entreno: 70, era: 4, en: 'astillero', distancia: true, vuela: true, fuerte: ['wyvern', 'dragon', 'dirigible_guerra', 'pterodactilo'] },
  acorazado: { nombre: 'Acorazado', desc: 'Tier 3 · Acorazado. Coraza de acero, dos torretas dobles y chimeneas gemelas: domina el mar. Pide materiales de las Tierras Reinadas (latón templado y brea).', vida: 5200, ataque: 110, alcance: 10, vel: 3.2, cd: 2.4, coste: { hierro: 2000, acero: 900, carbon: 600, oro: 3000 }, entreno: 90, era: 4, en: 'astillero', distancia: true, vuela: true, asedio: 3, pvp: 3, fuerte: ['leviatan', 'kraken', 'dragon_marino', 'fragata_pirata'] },
  leviatan_eter: { nombre: 'Leviatán de éter', desc: 'Tier 3 · Acorazado de éter. El buque más grande del mundo: tres torretas, motores de éter, bodega para máquinas y un zepelín. Hegemonía total en el mar. Pide esencia de éter, cristal arcano y un sello de la Corona.', vida: 7600, ataque: 150, alcance: 11, vel: 3.6, cd: 2.2, coste: { acero: 1600, laton: 800, eter: 300, oro: 5000 }, entreno: 120, era: 5, en: 'astillero', distancia: true, vuela: true, asedio: 3, pvp: 3, fuerte: ['leviatan', 'kraken', 'dragon_marino', 'dragon_ancestral'] },
  // v0.99.58: DIRIGIBLES DE GUERRA por eras (vuelan sobre acantilados, ríos y murallas)
  globo_bombas: { nombre: 'Globo de bombas', desc: 'Globo de lona con una barquilla de mimbre: los artilleros dejan caer bombas de pólvora sobre la infantería. Lento y frágil. Se construye en el Taller mecánico.', vida: 140, ataque: 18, alcance: 3.5, vel: 3.2, cd: 2.6, coste: { madera: 200, hierro: 80, carbon: 40, oro: 150 }, entreno: 20, era: 3, en: 'taller', tec: 'globos', distancia: true, vuela: true, asedio: 1.5, fuerte: ['lanzador', 'chaman', 'saqueador', 'bruto'] },
  zepelin_cazador: { nombre: 'Zepelín cazador', desc: 'Dirigible estrecho y veloz con ametralladoras de vapor: caza a todo lo que vuela (wyverns, ornitópteros, dirigibles enemigos). Se construye en el Taller mecánico.', vida: 260, ataque: 20, alcance: 5, vel: 5.6, cd: 1.1, coste: { hierro: 180, acero: 60, carbon: 60, oro: 300 }, entreno: 26, era: 4, en: 'taller', tec: 'aerodromos', distancia: true, vuela: true, fuerte: ['wyvern', 'ornitoptero', 'jinete_wyvern', 'pterodactilo', 'dirigible_guerra', 'dragon'] },
  zepelin_bombardero: { nombre: 'Zepelín bombardero', desc: 'Panza llena de bombas: arrasa murallas, cañones y máquinas desde lo alto. Cuenta el doble al asaltar. Se construye en el Taller mecánico.', vida: 420, ataque: 36, alcance: 4, vel: 2.8, cd: 3, coste: { hierro: 260, acero: 120, carbon: 100, laton: 60, oro: 500 }, entreno: 34, era: 4, en: 'taller', tec: 'aerodromos', distancia: true, vuela: true, asedio: 2, pvp: 2, fuerte: ['tanque', 'artilleria', 'catapulta', 'obus', 'tanque_pesado'] },
  acorazado_celeste: { nombre: 'Acorazado celeste', desc: 'El buque insignia del cielo: tres globos de latón, cubierta con baterías de cañones y un mascarón de dragón. Lentísimo y carísimo, pero arrasa ejércitos enteros. Cuenta el triple al asaltar.', vida: 1600, ataque: 52, alcance: 7, vel: 2.2, cd: 2.6, coste: { hierro: 600, acero: 500, laton: 400, eter: 200, oro: 2200 }, entreno: 60, era: 5, en: 'hangar', tec: 'escuadrillas', distancia: true, vuela: true, asedio: 3, pvp: 3, fuerte: ['wyvern', 'jefe', 'tanque', 'dragon', 'tanque_pesado'] },
  dragon: { nombre: 'Dragón mecánico', desc: 'Escupe fuego de éter. La unidad más poderosa del mundo.', vida: 700, ataque: 42, alcance: 3, vel: 6.5, cd: 1.4, coste: { hierro: 400, acero: 250, oro: 1200 }, entreno: 45, era: 5, en: 'hangar', vuela: true, fuerte: ['wyvern', 'bruto', 'varano'] },
  // --- enemigos que traen las hordas según tu era ---
  bruto: { nombre: 'Saurio bruto', desc: '', vida: 120, ataque: 11, alcance: 1.2, vel: 3.2, cd: 1.3, era: 2 },
  chaman: { nombre: 'Chamán saurio', desc: '', vida: 60, ataque: 12, alcance: 6, vel: 3.4, cd: 1.8, distancia: true, era: 3 },
  varano: { nombre: 'Jinete de varano', desc: '', vida: 140, ataque: 15, alcance: 1.2, vel: 6.4, cd: 1, era: 4, fuerte: ['fusilero', 'mosquetero', 'ballestero'] },
  heroe_general: { nombre: 'General Varga', desc: 'Héroe', vida: 420, ataque: 16, alcance: 1.3, vel: 5, cd: 0.9 },
  heroe_domadora: { nombre: 'Ixa la Domadora', desc: 'Héroe', vida: 360, ataque: 12, alcance: 4.5, vel: 5.4, cd: 1.1, distancia: true },
  heroe_inventor: { nombre: 'Maese Tornillo', desc: 'Héroe', vida: 300, ataque: 18, alcance: 5, vel: 4.6, cd: 1.6, distancia: true },
  dragon_ancestral: { nombre: 'Dragón ancestral', desc: '', vida: 5000, ataque: 55, alcance: 3.5, vel: 4.2, cd: 1.6, vuela: true, distancia: true },
  kraken: { nombre: 'Kraken', desc: '', vida: 4000, ataque: 45, alcance: 4, vel: 3.2, cd: 1.8, vuela: true, distancia: true },
  leviatan: { nombre: 'Leviatán', desc: '', vida: 7000, ataque: 62, alcance: 4.5, vel: 3.6, cd: 2, vuela: true, distancia: true },
  pirata: { nombre: 'Barco pirata saurio', desc: '', vida: 90, ataque: 8, alcance: 4.5, vel: 4.2, cd: 1.6, distancia: true, vuela: true },
  wyvern: { nombre: 'Wyvern salvaje', desc: '', vida: 300, ataque: 26, alcance: 1.5, vel: 7, cd: 1.2, vuela: true, era: 5, fuerte: ['tanque', 'automata'] },
  // v0.99.8: especialistas de asedio (asedio.ts)
  // v0.99.12: bestiario nocturno (nocturnos.ts) y la guardia de la ciudad
  lamesombras: { nombre: 'Lamesombras', desc: 'Sombra con ojos que roba en las calles a oscuras. Huye de la luz.', vida: 26, ataque: 4, alcance: 1, vel: 4.2, cd: 1 },
  trepatejados: { nombre: 'Trepatejados', desc: 'Lagarto negro que sube murallas enseguida. Teme la luz.', vida: 48, ataque: 7, alcance: 1.1, vel: 4.6, cd: 1 },
  cambiapiel: { nombre: 'Cambiapiel', desc: 'Impostor desenmascarado: ya no parece un colono.', vida: 90, ataque: 12, alcance: 1.2, vel: 4.4, cd: 1 },
  // v0.99.68: infiltrados desenmascarados (infiltrados.ts)
  mimocofre: { nombre: 'Mimocofre', desc: 'Un cofre con dientes y lengua: muerde fuerte pero es lento.', vida: 140, ataque: 16, alcance: 1.1, vel: 2.6, cd: 1.3 },
  sosias: { nombre: 'Sosias', desc: 'Copia de un guardia con la cara de espejo rota: rápido y traicionero.', vida: 85, ataque: 14, alcance: 1.2, vel: 5, cd: 0.8 },
  carcoma: { nombre: 'Carcoma de corteza', desc: 'Bicho de corteza y astillas, del tamaño de un perro.', vida: 60, ataque: 8, alcance: 1, vel: 4, cd: 0.9 },
  ahogapozos: { nombre: 'Ahogapozos', desc: 'Agua que respira con forma de ahogado: frena y envenena.', vida: 110, ataque: 11, alcance: 1.6, vel: 3.4, cd: 1.1 },
  usurpador: { nombre: 'Usurpador', desc: 'El falso consejero, sin máscara: alto, con capa y garras doradas.', vida: 220, ataque: 20, alcance: 1.3, vel: 4.2, cd: 1 },
  acechador: { nombre: 'Acechador del pantano', desc: 'Bestia enorme de las ciénagas. No teme la luz.', vida: 900, ataque: 28, alcance: 1.6, vel: 2.6, cd: 1.6 },
  guardia: { nombre: 'Guardia de la ciudad', desc: 'Vigila su barrio con un farol. Fuerte contra los monstruos de la noche.', vida: 80, ataque: 8, alcance: 1.2, vel: 4.6, cd: 1, fuerte: ['lamesombras', 'trepatejados', 'cambiapiel', 'acechador', 'polilla', 'bruma', 'mimocofre', 'sosias', 'carcoma', 'ahogapozos', 'usurpador', 'rata_sombra', 'tizon', 'madre_camada', 'cria_camada', 'aullador', 'animero', 'desenterrador', 'corrupto_sed', 'tejedor', 'ladron_campanas', 'golem_escarcha', 'hechicera_luna', 'esqueleto_luna', 'coloso_marea', 'rey_noche'] },
  // v0.99.19: más monstruos de la noche
  polilla: { nombre: 'Polilla de brasa', desc: 'Polilla enorme de alas encendidas. La luz la atrae: quema farolas.', vida: 18, ataque: 3, alcance: 1, vel: 5.5, cd: 1, vuela: true },
  // v0.99.295: monstruos nocturnos nuevos (sus mecánicas: nocturnos.ts + main.ts)
  rata_sombra: { nombre: 'Rata de sombra', desc: 'Plaga de ratas negras: se comen la comida de tus almacenes mientras estén en la ciudad.', vida: 14, ataque: 2, alcance: 1, vel: 5.2, cd: 0.8 },
  tizon: { nombre: 'Espectro de la fragua', desc: 'Fantasma de brasas: prende fuego a los edificios que toca.', vida: 70, ataque: 6, alcance: 1.2, vel: 3.6, cd: 1.2 },
  madre_camada: { nombre: 'Madre de la camada', desc: 'Araña-lagarto enorme: al morir suelta cuatro crías.', vida: 600, ataque: 18, alcance: 1.5, vel: 2.2, cd: 1.4 },
  cria_camada: { nombre: 'Cría de la camada', desc: 'Cría rápida de la Madre de la camada.', vida: 40, ataque: 6, alcance: 1, vel: 5, cd: 0.9 },
  aullador: { nombre: 'Aullador del campanario', desc: 'Vuela sobre las murallas; su aullido aturde a tus soldados cercanos.', vida: 180, ataque: 10, alcance: 1.2, vel: 3.4, cd: 1.2, vuela: true },
  coloso_marea: { nombre: 'Coloso de la marea', desc: 'Gigante de algas y coral que destroza los muelles del puerto.', vida: 700, ataque: 28, alcance: 1.8, vel: 2.2, cd: 1.7 },
  rey_noche: { nombre: 'Rey de la noche', desc: 'Jefe nocturno: invoca, se vuelve etéreo y explota si no lo matas a tiempo.', vida: 2600, ataque: 42, alcance: 2.2, vel: 2.6, cd: 1.5 },
  ladron_campanas: { nombre: 'Ladrón de campanas', desc: 'Duende que se lleva una taberna, un templo o una plaza entera.', vida: 140, ataque: 7, alcance: 1.1, vel: 4.4, cd: 1.2 },
  golem_escarcha: { nombre: 'Gólem de hielo nocturno', desc: 'Gigante de escarcha que congela las calles de la ciudad.', vida: 520, ataque: 26, alcance: 1.6, vel: 2, cd: 1.8 },
  hechicera_luna: { nombre: 'Hechicera de la luna roja', desc: 'Levanta como esqueleto a cada monstruo que cae a su lado.', vida: 200, ataque: 11, alcance: 5, vel: 2.8, cd: 1.7, distancia: true },
  esqueleto_luna: { nombre: 'Esqueleto de la luna', desc: 'Monstruo caído que se levanta una vez.', vida: 90, ataque: 12, alcance: 1.2, vel: 3.6, cd: 1.2 },
  desenterrador: { nombre: 'Desenterrador', desc: 'Topo-lagarto que sale de debajo de las murallas, en medio de la ciudad.', vida: 280, ataque: 22, alcance: 1.3, vel: 2.8, cd: 1.3 },
  corrupto_sed: { nombre: 'Corrupto de la sed', desc: 'Cieno vivo que envenena pozos y fuentes mientras viva.', vida: 150, ataque: 8, alcance: 1.2, vel: 3.2, cd: 1.4 },
  tejedor: { nombre: 'Tejedor de pesadillas', desc: 'Fantasma de telaraña que duerme a los vecinos de las casas cercanas.', vida: 170, ataque: 9, alcance: 3.5, vel: 2.6, cd: 1.6, distancia: true },
  animero: { nombre: 'Ánima del osario', desc: 'Espíritu de huesos que cura a los monstruos de alrededor y ataca desde lejos.', vida: 120, ataque: 9, alcance: 5, vel: 3, cd: 1.6, distancia: true },
  bruma: { nombre: 'Bruma ciega', desc: 'Niebla viva que apaga las farolas que toca. Los golpes la atraviesan.', vida: 160, ataque: 5, alcance: 1.4, vel: 1.6, cd: 1.5 },
  // v0.99.14: Reinos del Confín (Tierras Reinadas): vapor y éter
  fusilero_vapor: { nombre: 'Fusilero de vapor', desc: 'Fusil de aire a presión de largo alcance.', vida: 70, ataque: 11, alcance: 6.5, vel: 3.8, cd: 1.6, distancia: true, fuerte: ['lancero', 'espadachin'] },
  golem_laton: { nombre: 'Gólem de latón', desc: 'Mole de latón con una caldera en el pecho.', vida: 320, ataque: 16, alcance: 1.4, vel: 2.6, cd: 1.5 },
  caballero_vapor: { nombre: 'Caballero de vapor', desc: 'Jinete sobre un caballo de hierro.', vida: 200, ataque: 17, alcance: 1.3, vel: 6.2, cd: 1, montura: true, fuerte: ['arquero', 'hondero', 'ballestero', 'mosquetero', 'fusilero', 'granadero'] },
  arcanista: { nombre: 'Arcanista del Éter', desc: 'Lanza rayos de éter.', vida: 60, ataque: 20, alcance: 7, vel: 3.6, cd: 2.2, distancia: true },
  golem_cristal: { nombre: 'Gólem de cristal', desc: 'Cristal vivo: los disparos rebotan.', vida: 380, ataque: 18, alcance: 1.4, vel: 2.8, cd: 1.5, fuerte: ['arquero', 'hondero', 'ballestero', 'mosquetero', 'fusilero', 'granadero'] },
  bombardero_brea: { nombre: 'Bombardero de brea', desc: 'Lanza barriles de brea encendida.', vida: 80, ataque: 26, alcance: 6, vel: 3.2, cd: 2.8, distancia: true, asedio: 2 },
  legionario_ceniza: { nombre: 'Legionario de ceniza', desc: 'Infantería veterana de armadura ennegrecida.', vida: 130, ataque: 13, alcance: 1.2, vel: 4, cd: 1, fuerte: ['lancero', 'arquero', 'hondero'] },
  dirigible_guerra: { nombre: 'Dirigible de guerra', desc: 'Dirigible artillado del reino.', vida: 420, ataque: 22, alcance: 6, vel: 2.6, cd: 2.4, vuela: true, distancia: true },
  archimago: { nombre: 'Archimago del Confín', desc: 'Señor del éter.', vida: 1500, ataque: 38, alcance: 7, vel: 3.2, cd: 2, distancia: true },
  salamandra_ceniza: { nombre: 'Salamandra de ceniza', desc: 'Lagarto incandescente.', vida: 70, ataque: 10, alcance: 1.1, vel: 5, cd: 1 },
  polilla_arcana: { nombre: 'Polilla arcana', desc: 'Polilla gigante que brilla con éter.', vida: 34, ataque: 7, alcance: 1.2, vel: 6, cd: 0.9, vuela: true },
  cangrejo_cristal: { nombre: 'Cangrejo de cristal', desc: 'Caparazón de cristal.', vida: 140, ataque: 11, alcance: 1.1, vel: 3.4, cd: 1.2, fuerte: ['arquero', 'hondero', 'ballestero', 'mosquetero', 'fusilero', 'granadero'] },
  cieno_brea: { nombre: 'Cieno de brea', desc: 'Brea viva que engulle.', vida: 300, ataque: 14, alcance: 1.2, vel: 2, cd: 1.6 },
  // v0.99.17: islas del Poniente
  marino_bastion: { nombre: 'Infante de marina', desc: 'Soldado del bastión con fusil de chispa.', vida: 90, ataque: 11, alcance: 5.5, vel: 3.8, cd: 1.4, distancia: true },
  canonero_bastion: { nombre: 'Cañón del bastión', desc: 'Cañón de bronce sobre ruedas.', vida: 140, ataque: 28, alcance: 7, vel: 1.6, cd: 3, distancia: true, asedio: 2 },
  capitan_bastion: { nombre: 'Almirante del bastión', desc: 'Señor de la fortaleza: sable y pistolas.', vida: 900, ataque: 30, alcance: 1.5, vel: 3.8, cd: 1.1 },
  naufrago: { nombre: 'Ahogado de la cripta', desc: 'Marinero muerto que no descansa.', vida: 75, ataque: 10, alcance: 1.1, vel: 3.4, cd: 1.1 },
  espectro_cripta: { nombre: 'Espectro de éter', desc: 'Alma de un mago hundido. Lanza frío de éter.', vida: 60, ataque: 15, alcance: 5.5, vel: 4.4, cd: 1.8, distancia: true, vuela: true },
  golem_coral: { nombre: 'Gólem de coral', desc: 'Coral con forma de guerrero. Muy duro.', vida: 320, ataque: 15, alcance: 1.3, vel: 2.6, cd: 1.4, fuerte: ['arquero', 'hondero', 'ballestero', 'mosquetero', 'fusilero'] },
  guardian_cripta: { nombre: 'Guardián de la cripta', desc: 'Un rey antiguo encadenado al éter.', vida: 1800, ataque: 36, alcance: 2, vel: 3, cd: 1.4 },
  pirata_tierra: { nombre: 'Corsario', desc: 'Pirata del Poniente con alfanje y pistola.', vida: 70, ataque: 11, alcance: 1.2, vel: 4.8, cd: 0.9 },
  capitan_pirata: { nombre: 'Capitán corsario', desc: 'Pata de palo de latón, garfio y mal genio.', vida: 1100, ataque: 32, alcance: 1.5, vel: 4.2, cd: 1 },
  cangrejo_titan: { nombre: 'Cangrejo titán', desc: 'Cangrejo del tamaño de un carro.', vida: 420, ataque: 20, alcance: 1.5, vel: 2.8, cd: 1.5 },
  fragata_pirata: { nombre: 'Fragata corsaria', desc: 'Fragata de vapor con dos baterías de cañones.', vida: 320, ataque: 20, alcance: 6, vel: 4, cd: 2.2, distancia: true, vuela: true },
  rata_chatarra: { nombre: 'Rata de chatarra', desc: 'Rata mecánica.', vida: 22, ataque: 5, alcance: 1, vel: 6.5, cd: 0.7 },
  escalador: { nombre: 'Escalador saurio', desc: 'Carga una escala: trepa acantilados y salta murallas (un foso cerca lo frena mucho).', vida: 34, ataque: 5, alcance: 1.1, vel: 3.5, cd: 1.1 },
  ariete_saurio: { nombre: 'Ariete saurio', desc: 'Tronco con cabeza de hierro llevado por saurios: derriba tramos de muralla en pocos golpes. Lento y duro: mátalo antes de que llegue o frénalo con fosos.', vida: 260, ataque: 14, alcance: 1.3, vel: 2.1, cd: 1.3 },
  torre_asedio: { nombre: 'Torre de asedio', desc: 'Torre de madera con ruedas: se pega a la muralla, tiende un puente y suelta escaladores dentro de la ciudad. Es muy resistente: derríbala con cañones y torres.', vida: 420, ataque: 6, alcance: 1.2, vel: 1.7, cd: 1.5 },
  globo_saurio: { nombre: 'Globo saurio', desc: 'Globo de piel de saurio: cruza murallas y fosos y suelta tropas dentro de la ciudad. Derríbalo antes.', vida: 70, ataque: 0, alcance: 0, vel: 2.4, cd: 9, vuela: true },
  aeronave_saurio: { nombre: 'Aeronave saurio', desc: 'Transporte de vapor con seis guerreros dentro. Derríbala con torres y tiradores antes de que aterrice.', vida: 180, ataque: 0, alcance: 0, vel: 2.9, cd: 9, vuela: true, era: 3 },
  ...AS2.TROPAS_NUEVAS, // v0.99.21
  ...LE2.GUARDIANES, // v0.99.27
  ...BE.defusEnemigos(), // v0.99.62
  ...HN.defusHorda(), // v0.99.66
  ...ASL.defusAsaltadores(), // v0.99.348
  ...(MZ3.fichas() as Partial<Record<TipoU, DefU>>), // v0.99.410: criaturas de cuevas y mazmorras (mz_…)
  ...CD.defusDino(), // v0.99.69
  ...EJS.defusEjercitos(), // v0.99.123
  ...DEF_POLAR, // v0.99.150
  ...DEF_HIELO, // v0.99.290
  ...DEF_ETER, // v0.99.291
  ...DEF_INDUSTRIA, // v0.99.292
  ...DEF_FAUNA_POLAR, // v0.99.151
  ...DEF_BESTIARIO_POLAR, // v0.99.190
  ...DEF_PRINCESA_ENEMIGOS, // v0.99.169
  ...DEF_ARCANA, // v0.99.332
  ...DEF_DRAGON_CALDERA, // v0.99.173
  ...DEF_Z4, // v0.99.153
  ...DEF_VEH_Z5, // v0.99.323
};
/** v0.99.165 (pedido del usuario): cada familia de vehículos se fabrica en SU taller (antes salían del cuartel o del taller mecánico). */
export const TALLER_DE: Partial<Record<TipoU, NonNullable<DefU['en']>>> = {
  ariete: 'taller', catapulta: 'taller', artilleria: 'taller', obus: 'taller', // Taller de asedio
  automata: 'fabrica_automatas', mecha: 'fabrica_automatas', lanzallamas_vapor: 'fabrica_automatas', // Fábrica de autómatas
  globo_bombas: 'taller_zepelines', zepelin_cazador: 'taller_zepelines', zepelin_bombardero: 'taller_zepelines', // Astillero de zepelines
  tanque: 'garaje', // Fábrica de tanques (el garaje, desde la era 4)
};
for (const [t, en] of Object.entries(TALLER_DE)) DEFU[t as TipoU] = { ...DEFU[t as TipoU], en };
export const ENTRENABLES: TipoU[] = ['lancero', 'hondero', 'arquero', 'lagarto_explorador', 'jinete', 'caballeria_raptor', 'triceratops_carga', 'ingeniero', 'espadachin', 'ballestero', 'ariete', 'granadero', 'anquilosaurio', 'catapulta', 'artilleria', 'mecha', 'jinete_wyvern', 'ornitoptero', 'coche_blindado', 'submarino', 'fortaleza', 'mosquetero', 'automata', 'fusilero', 'tanque', 'dirigible', 'dragon', 'obus', 'lanzallamas_vapor', 'tanque_ligero', 'tanque_pesado', 'globo_bombas', 'zepelin_cazador', 'zepelin_bombardero', 'acorazado_celeste', 'patrulla', 'corbeta', 'transporte', 'fragata_guerra', 'crucero', 'portazepelines', 'acorazado', 'leviatan_eter', ...AS2.ORDEN_NUEVAS, ...CD.ORDEN_DINO, ...ORDEN_POLAR, ...ORDEN_HIELO, ...ORDEN_ETER, ...ORDEN_INDUSTRIA, ...ORDEN_Z4, ...ORDEN_VEH_Z5];
/** Enemigos posibles en una horda según la era del jugador (se van sumando). */
export function tiposHorda(era: number): TipoU[] {
  return [...(['saqueador', 'lanzador', 'raptor', 'bruto', 'chaman', 'varano', 'wyvern'] as TipoU[]).filter((t) => (DEFU[t].era ?? 1) <= era), ...HN.hordaNuevaDe(era)]; // v0.99.66: + 16 nuevos
}
// ---------------- La espada del Rey (la maneja el jugador) ----------------
export const ESPADA = { alcance: 1.55, angulo: 0.5, cd: 0.36, empuje: 0.45 }; // angulo = coseno mínimo (≈ 145° de arco)
const pendientes: Suceso[] = [];
/** Vector de la dirección del Rey: 0 abajo, 1 arriba, 2 derecha, 3 izquierda. */
export const vectorDir = (dir: number): [number, number] => (dir === 0 ? [0, 1] : dir === 1 ? [0, -1] : dir === 2 ? [1, 0] : [-1, 0]);
/**
 * Espadazo del Rey hacia donde mira: golpea a todos los enemigos y bestias que haya en el arco de delante.
 * Devuelve cuántos ha golpeado (0 = al aire: el juego mira entonces si hay un árbol que talar).
 */
export function espadazo(c: Combate, rey: { x: number; y: number }, dir: number, haciaX?: number, haciaY?: number, pisable?: (x: number, y: number) => boolean, g: AG.Golpe = AG.GOLPE_BASE, efectos: AG.EfectoArma[] = []): number {
  if (c.rey.muerto > 0 || c.rey.cd > 0) return -1;
  c.rey.cd = g.cd;
  c.rey.tajo = 0.22;
  // hacia el ratón (modo JRPG) o hacia donde mira
  let [vx, vy] = vectorDir(dir);
  if (haciaX !== undefined && haciaY !== undefined) {
    const l = Math.hypot(haciaX, haciaY);
    if (l > 0.01) { vx = haciaX / l; vy = haciaY / l; }
  }
  c.rey.angulo = Math.atan2(vy, vx);
  // v0.99.65: cada arma tiene su forma de golpe (armasGuerra.ts)
  let blancos: { e: Unidad; dx: number; dy: number; d: number }[] = [];
  for (const e of c.unidades) {
    if (!hostiles('rey', e) && !(e.bando === 'salvaje' && !(e.agotada! > 0))) continue;
    if (golpeRey.arriba && g.forma !== 'disparo' && !e.capa && !DEFU[e.tipo].vuela) continue; // U037: desde lo alto de la muralla, sin arco ni vara no se llega a los de abajo
    const dx = e.x - rey.x, dy = e.y - 0.3 - rey.y, d = Math.hypot(dx, dy);
    if (g.forma === 'disparo') { if (d <= g.alcance && (d < 0.5 || (dx * vx + dy * vy) / d >= g.ancho)) blancos.push({ e, dx, dy, d }); }
    else if (AG.alcanza(g, dx, dy, vx, vy)) blancos.push({ e, dx, dy, d });
  }
  if (g.forma === 'disparo') {
    blancos.sort((a, b) => a.d - b.d);
    blancos = blancos.slice(0, g.max ?? 1);
    const lejos = blancos[blancos.length - 1];
    const tx = lejos ? lejos.e.x : rey.x + vx * g.alcance, ty = lejos ? lejos.e.y - 0.5 : rey.y + vy * g.alcance;
    c.proyectiles.push({ x: rey.x, y: rey.y - 0.6, tx, ty, t: 0, dur: Math.max(0.08, Math.hypot(tx - rey.x, ty - rey.y) / 22), lanza: g.sonido === 'cuerda', de: 'rey', h: 0.6 });
  }
  const base = (REY.ataque + c.reyExtra.ataque) * bonoRey * g.mult * golpeRey.mult * FUERZA_REY;
  let n = 0; criticos = 0;
  blancos.sort((a, b) => a.d - b.d);
  for (const { e, dx, dy, d } of blancos) {
    let dmg = base * REPARTO_REY[Math.min(n, REPARTO_REY.length - 1)];
    if (golpeRey.critico || (efectos.includes('critico') && Math.random() < 0.25)) { dmg *= 2; criticos++; } // v0.99.226: o acertando el ritmo de la rueda
    if (efectos.includes('bendito') && e.nocturno) dmg *= 1.5;
    herir(e, dmg, pendientes, g.forma === 'disparo');
    aplicarEfectos(c, e, dmg, efectos);
    // retroceso: el golpe lo aparta un poco (nunca contra un acantilado ni al agua)
    const emp = Math.max(-(d - 0.9), g.empuje * (efectos.includes('retroceso') && g.empuje > 0 ? 2 : 1)); // v0.99.72: empuje negativo = atrae hacia el Rey (arpón, kusarigama), sin pasarse
    if (d > 0.01 && emp !== 0) { const nx = e.x + (dx / d) * emp, ny = e.y + (dy / d) * emp; if (!pisable || pisable(nx, ny)) { e.x = nx; e.y = ny; } }
    n++;
  }
  // el rayo salta del primero a 2 enemigos más
  if (efectos.includes('rayo') && blancos.length) {
    let desde = blancos[0].e; const ya = new Set(blancos.map((b) => b.e.id));
    for (let k = 0; k < 2; k++) {
      const sig = c.unidades.filter((o) => !ya.has(o.id) && hostiles('rey', o) && dist(o, desde) < 3.5).sort((a, b) => dist(a, desde) - dist(b, desde))[0];
      if (!sig) break;
      ya.add(sig.id); herir(sig, base * 0.5, pendientes, true); n++;
      c.proyectiles.push({ x: desde.x, y: desde.y - 0.5, tx: sig.x, ty: sig.y - 0.5, t: 0, dur: 0.18, rayo: true, de: 'rey' });
      desde = sig;
    }
  }
  if (n) pendientes.push({ tipo: 'golpe', texto: '', desde: { x: rey.x, y: rey.y } });
  return n;
}
/** v0.99.65: golpes críticos del último golpe del Rey (para el sonido y el número en pantalla). */
export let criticos = 0;
/** v0.99.226: el próximo golpe del Rey es crítico seguro (acierto en la rueda de ritmo). */
export const golpeRey = { critico: false, mult: 1, arriba: false }; // v0.99.360: mult = bono del compañero
/** v0.99.65: efectos especiales de las armas del Rey. */
function aplicarEfectos(c: Combate, e: Unidad, dmg: number, ef: AG.EfectoArma[]) {
  for (const x of ef) {
    if (x === 'sangrado') { e.arde = Math.max(e.arde ?? 0, 3); e.ardeDps = Math.max(e.ardeDps ?? 0, dmg * 0.15); e.ardeTipo = 'sangrado'; }
    else if (x === 'quemadura') { e.arde = Math.max(e.arde ?? 0, 4); e.ardeDps = Math.max(e.ardeDps ?? 0, dmg * 0.22); e.ardeTipo = 'quemadura'; }
    else if (x === 'veneno') { e.arde = Math.max(e.arde ?? 0, 6); e.ardeDps = Math.max(e.ardeDps ?? 0, dmg * 0.1); e.ardeTipo = 'veneno'; }
    else if (x === 'aturdir') { e.aturde = 1.1; e.cd = Math.max(e.cd, 1.1); }
    else if (x === 'congelar') e.frio = Math.max(e.frio ?? 0, 2.5);
    else if (x === 'robo') c.rey.vida = Math.min(vidaRey(c), c.rey.vida + dmg * 0.12);
  }
}
/** Bono de ataque del bando del Rey (herrerías); lo fija el juego cada fotograma. */
let bonoRey = 1;
let reduccionRey = 1;
/** v0.99.211: esquiva (invulnerable) y bloqueo del Rey en la vista RPG: recibe el daño y de dónde viene, y devuelve el que llega. */
/** v0.99.494 (H016): el jugador está leyendo una escena que tapa el juego */ let intocable = false;
let defensaRey: ((dmg: number, desde?: { x: number; y: number }) => number) | undefined;
let golpeAlRey: ((u: Unidad, dmg: number) => void) | undefined;
let alientoRey: (() => number) | undefined;
let resistRey: Partial<Record<AG.TipoDano, number>> | undefined, espinasRey = 0;
let bonoDist = 1, armadura = 1, aire = { ataque: 1, armadura: 1, entreno: 1 }, antiaereo = 1;
/** v0.99.11: daño de las torres contra un enemigo a oscuras de noche (= luces.ts OSCURIDAD_TORRES). */
export const OSCURIDAD = 0.7;
let aOscuras: (u: Unidad) => number = () => 1;
/** v0.99.21: armas y armaduras del ejército (arsenal.ts) y el terreno (para las tropas de bioma). */
/** v0.99.288: escuelas de instrucción que tiene el Rey (instruccion.ts) */
let escuelasG: ReadonlySet<string> = new Set();
let suaveG: Entorno['suave'] | undefined, arsenalG: Entorno['arsenal'] | undefined, tipoEnG: ((x: number, y: number) => number) | undefined;

export interface Unidad {
  /** v0.99.524 (U037): en lo alto de la muralla (1) o en una escalera (2), y el camino que lleva por arriba (adarve.ts) */ capa?: ADV.Capa; ronda?: ADV.Andante['ronda'];
  /** v0.99.500: el último que le hizo daño */ por?: TipoU;
  /** horda atascada: dónde está parada y cuántos segundos lleva sin moverse ni pegar; y segundos que lleva huyendo */ parado?: { x: number; y: number; t: number }; huyeT?: number; /** segundos rodeando; y lo más cerca que ha estado del castillo, y hace cuánto */ flancoT?: number; acerca?: { d: number; t: number }; /** seguroAsedio.ts */ visto?: number;
  /** v0.99.246: herido que se ha retirado a recuperarse (ia.ts) */ retira?: boolean;
  /** v0.99.249: ataques especiales del jefe (ataquesJefe.ts): el que está preparando, espera, usados, último, furia */ jcast?: { id: AJ.IdAtaque; t: number; zs: AJ.Zona[] }; jcd?: number; jusados?: string[]; jult?: string; furia?: boolean;
  /** v0.99.320: esqueleto levantado por la hechicera (no se vuelve a levantar) */ revivido?: boolean; /** v0.99.247 (ia.ts): a quién apunta (fuego concentrado), huida de bestia (s), horda en desbandada, punto de flanqueo */ apunta?: number; huida?: number; huye?: boolean; flanco?: { x: number; y: number } | null;
  /** v0.99.69: cuándo pegó por última vez (para la carga de la caballería de dinosaurios) */
  cargaT?: number;
  /** C024: segundos que le quedan de retroceder (negativo: sin aliento, planta cara) */ aparta?: number;
  /** C004: muy lejos de su sitio y sin avanzar (rezagadas.ts) */ lejos?: { d: number; t: number; llega?: number };
  /** v0.99.49: en reposo (nadie la ve ni hay nadie cerca) */
  dormido?: boolean;
  /** v0.99.410: criatura de mazmorra que ya ha visto al Rey */
  despierto?: boolean;
  /** v0.99.496 (H038): lo ha matado el frío */ helado?: boolean;
  /** v0.68: s que lleva sin acercarse a su objetivo (un muro le cierra el paso) */
  atasco?: number;
  /** atacante: segundos seguidos peleando sin avanzar, y los que le quedan de avanzar al castillo sin pararse */ plantado?: number; empuja?: number;
  id: number; tipo: TipoU; bando: Bando; x: number; y: number; vida: number; cd: number;
  /** v0.99.150: lleva estabilizadores polares (cruza las turbulencias de la Z4) */
  polar?: boolean;
  /** segundos que le quedan de levantar el arma antes de pegar al Rey */ amago?: number;
  campamento?: string; horda?: boolean; flip: boolean; paso: number; golpe: number;
  /** v0.99.495 (H020): más vida sin pegar más fuerte (duelos de historia) */
  aguante?: number;
  /** v0.99.531 (H110): parte de la experiencia que da (menos de 1: mazmorra repetida) */ parteXp?: number;
  /** v0.99.141: villano de historia con nombre propio */
  nombre?: string;
  /** v0.52: capturada por el Rey (no deja trofeos) */
  capturada?: boolean;
  /** Bestias: nido de origen (salvajes), rareza y multiplicador de vida/ataque, id en el establo (domadas). */
  imperio?: string; nido?: string; zona?: string; casa?: { x: number; y: number }; rareza?: number; mult?: number; bestia?: number;
  /** Camino que sigue para rodear acantilados (solo tropas a pie). */
  ruta?: { tx: number; ty: number; pts: [number, number][]; i: number; t: number; fallos?: number };
  /** Segundos que le quedan agotada (capturable) y de calma tras recuperarse. */
  agotada?: number; calma?: number; /** v0.99.504 (H087): enemigo que va ahora mismo a por el Rey o a por los que tiene al lado */ tras?: boolean;
  rumbo?: { x: number; y: number; t: number };
  /** v0.40 órdenes tácticas (solo tropas del Rey): punto que defienden y enemigo al que van a por él. */
  orden?: { x: number; y: number };
  /** su compañía escolta al Rey: aunque tenga `orden` (el puesto de una formación pedida), va con él. La pone main.ts en cada fotograma */ esc?: boolean;
  /** v0.99.12: monstruo de la noche (se esconde al amanecer) y guardia de un Cuerpo de guardia (id del edificio) */
  nocturno?: boolean; guardiaDe?: number; /** v0.99.27: guardián legendario (sale de noche, vuelve al amanecer) */ legendario?: boolean;
  foco?: number;
  /** v0.41: enemigos vencidos por esta tropa (sube de rango: Recluta → Veterana → Élite → Heroica). */
  xp?: number;
  /** v0.99.288: grado de instrucción (Academia de oficiales; instruccion.ts) */
  ins?: number;
  /** v0.99.4: enemigo de horda con clan (hordas.ts) y segundos congelado (clan de la Escarcha) */
  var?: number; frio?: number;
  /** v0.99.65: sangra, arde o está envenenada (s que le quedan y daño por segundo) y aturdida (s) */ arde?: number; ardeDps?: number; aturde?: number; /** v0.99.225: qué le hace daño con el tiempo (para dibujarlo) */ ardeTipo?: 'sangrado' | 'quemadura' | 'veneno';
  /** v0.99.5: efecto de su oficial y su formación (mando.ts): ataque, defensa y velocidad */
  fa?: number; fd?: number; fv?: number; /** esta noche ha bebido Sangre de toro (nocturnos.ts) */ toro?: boolean;
  /** v0.99.8 asedio: tropas que lleva un transporte volador (variantes de clan), s que le quedan trepando y dónde cae */
  pasaje?: number[]; trepa?: number; trepaA?: [number, number];
  /** v0.99.522: ya ha llegado a golpear el castillo */ entro?: boolean;
  /** v0.99.8: se fue del campo sin morir (saqueó y huyó, o el transporte aterrizó): no cuenta como vencido */
  fuera?: boolean;
  /** v0.99.40: tropa propia que se ha unido a un noble traidor */
  rebelde?: boolean;
  /** v0.99.41: tropa del asedio final y el propio Rey Saurio */
  asedioFinal?: boolean; reySaurio?: boolean;
  /** v0.99.76 (armasEnemigas.ts): pieza del arsenal que empuña (caudillos y jefes); '' = ya mirado, sin arma */
  arma?: string;
}
export interface Proyectil { x: number; y: number; tx: number; ty: number; t: number; dur: number; lanza?: boolean; veneno?: boolean; rayo?: boolean; /** solo para pintarlo (src/efectos): quién dispara y a qué altura sale */ de?: string; h?: number }
/** v0.99.494: por dónde viene la próxima horda y quién la manda, decidido al avisar */
export interface PrepHorda { oleada: number; x: number; y: number; lado: number; /** era tu lado flojo al decidirlo */ flojo: boolean; plan?: PlanHorda; avisado: boolean }
export interface PlanHorda { pospone?: number; mult: number; origen: { x: number; y: number }; imperio: string; texto: string }
export interface Combate {
  unidades: Unidad[]; proyectiles: Proyectil[]; sigId: number; orden: 'seguir' | 'defender';
  cola: { tipo: TipoU; t: number }[];
  /** v0.99.4: `clan` = el clan que traerá la próxima horda (se sabe de antemano para prepararse) */
  horda: { proxima: number; oleada: number; /** el clan de la PRÓXIMA */ clan?: string; /** quién trajo la última, para la crónica: «el clan X» o «las Ciudades de Jade» */ quien?: string; /** v0.99.247: tamaño al salir y si ya se desbandó */ inicial?: number; desbandada?: boolean; /** v0.99.459: cuántos vinieron en la última, y para cuál se ha avisado ya que será grande */ ultTam?: number; avisada?: number; /** v0.99.495 (H018): segundos que ha estado parada por la tregua */ atraso?: number; /** v0.99.494 (H501, H503): lo que ya se ha decidido de la próxima; se borra al salir */ prep?: PrepHorda; /** v0.99.438: oleadas de más solo para la próxima (invasión de temporada, luna roja): antes se sumaban para siempre */ extra?: number; /** v0.99.501 (H071): respiro.ts */ calma?: number };
  /** v0.99.246: lo que los enemigos han aprendido de ti (ia.ts) */
  ia?: IA.Memoria;
  /** v0.99.495 (H023): veces seguidas que se ha soltado cada especie */
  fallosCap?: Record<string, number>;
  /** v0.99.249: avisos en el suelo de los ataques de los jefes (se dibujan en main.ts) */
  marcas?: { zs: AJ.Zona[]; t: number; dur: number; nombre: string; x: number; y: number; visto?: boolean }[];
  arrasados: Record<string, number>; // campamento o nido -> marca de tiempo en que vuelve a aparecer
  rey: { vida: number; cd: number; muerto: number; tajo?: number; angulo?: number; /** v0.99.500 (H064): lo último que le hizo daño, para decir de qué murió */ por?: HeridaRey };
  /** Nido -> marcas de tiempo en que se repone cada huevo cogido. */
  nidos: Record<string, number[]>;
  captura: { id: number; t: number } | null;
  /** v0.22: el Rey va en barco y estas tropas van a bordo (fuera del mapa). */
  navegando?: boolean;
  /** C002: casco del barco del Rey mientras navega (barcoRey.ts) */
  casco?: BR.Casco;
  /** v0.99.218: víveres de la travesía (viveresMar.ts) */
  travesia?: { viv: number; hambre: number };
  abordo?: Unidad[];
  /** v0.99.60: barcos de guerra atracados en el puerto (armada.ts) */
  flota?: Unidad[];
  /** Extras del Rey por su montura (los pone la partida cada fotograma). */
  reyExtra: { vida: number; ataque: number };
  /** v0.41: moral del ejército del Rey (0–1): sube al vencer, baja al perder soldados; cambia el daño y si huyen. */
  moral?: number;
  /** v0.56b: provisiones del ejército del Rey (0–1, suministros.ts); sin ellas pegan menos */
  suministro?: number;
  /** v0.41: batalla en curso y últimos informes de batalla (el más reciente primero). */
  batalla?: Batalla | null;
  informes?: Informe[];
}
export interface Batalla { culpables?: Record<string, number>; /** v0.99.438: empezó con el Rey en pie (si cae, se cierra) */ rey?: boolean; inicio: number; x: number; y: number; vencidos: Record<string, number>; caidos: Record<string, number>; calma: number; ascensos: number; moralMin: number; /** E108: se arrasó el campamento (o se venció al monstruo): es victoria aunque cueste más bajas */ arrasado?: boolean; /** H034: han caído atacantes de la ciudad / alguno se ha ido con botín */ horda?: boolean; huidos?: boolean }
export interface Informe { inicio: number; fin: number; x: number; y: number; vencidos: Record<string, number>; caidos: Record<string, number>; ascensos: number; moralMin: number; resultado: 'victoria' | 'derrota' | 'tablas'; /** v0.99.500: quién mató a los tuyos (por tipo) */ culpables?: Record<string, number>; /** ganada con más bajas propias que del enemigo (H034) */ costosa?: boolean }

/** v0.42: máquinas que los ingenieros pueden reparar, y cuánto por segundo. */
/** v0.99.57: ids de enemigos que desaparecieron sin morir (saquearon y huyeron…): main.ts no los cuenta como bajas ni para la racha. */
export const salieron = new Set<number>();
/** C012: jefes de mar que han muerto de verdad (se mira la muerte, no la última vida vista). main.ts los va quitando. */
export const jefesHundidos = new Set<number>();
export const MAQUINAS = new Set<TipoU>(['automata', 'tanque', 'dirigible', 'dragon', 'ariete', 'catapulta', 'artilleria', 'mecha', 'ornitoptero', 'coche_blindado', 'submarino', 'fortaleza', 'obus', 'lanzallamas_vapor', 'tanque_ligero', 'tanque_pesado', 'globo_bombas', 'zepelin_cazador', 'zepelin_bombardero', 'acorazado_celeste', 'patrulla', 'corbeta', 'transporte', 'fragata_guerra', 'crucero', 'portazepelines', 'acorazado', 'leviatan_eter', ...ORDEN_VEH_Z5]);
export const REPARA_POR_S = 10;
/** Tropas de bestia que solo se entrenan con un Criadero de reptiles terminado. */
export const NECESITA_CRIADERO = new Set<TipoU>(['jinete', 'anquilosaurio', 'jinete_wyvern', 'caballeria_raptor', 'triceratops_carga', ...CD.ORDEN_DINO]);
// ---------------- v0.41: experiencia, moral, terreno y altura ----------------
export const RANGOS = ['Recluta', 'Veterana', 'Élite', 'Heroica'] as const;
export const XP_RANGO = [0, 3, 8, 15];
export const rangoDe = (u: { xp?: number }) => (u.xp ?? 0) >= XP_RANGO[3] ? 3 : (u.xp ?? 0) >= XP_RANGO[2] ? 2 : (u.xp ?? 0) >= XP_RANGO[1] ? 1 : 0;
/** Cada rango: +12 % de ataque y +10 % de vida. */
export const bonoRango = (u: { xp?: number }) => ({ ataque: 1 + 0.12 * rangoDe(u), vida: 1 + 0.1 * rangoDe(u) });
export const MORAL_INICIAL = 0.6, MORAL_HUIDA = 0.2, DIST_MANDO = 9;
/** Multiplicador de daño por la moral: 0,85 por los suelos, 1 con la moral normal (0,6), 1,15 por las nubes. */
export const factorMoral = (moral: number) => { const m = Math.max(0, Math.min(1, moral)); return m < MORAL_INICIAL ? 0.85 + (0.15 * m) / MORAL_INICIAL : 1 + (0.15 * (m - MORAL_INICIAL)) / (1 - MORAL_INICIAL); };
export const TERRENO_CUBIERTO = new Set<number>([6, 7, 21, 23]); // bosque, selva, taiga, manglar
/** Altura y terreno: desde más arriba se pega un 20 % más (un 10 % menos desde abajo); los disparos contra quien está
 *  a cubierto entre árboles hacen un 20 % menos. */
export function factorTerreno(nivelAtac: number, nivelObj: number, aDistancia: boolean, tipoObj?: number) {
  const alto = nivelAtac > nivelObj ? 1.2 : nivelAtac < nivelObj ? 0.9 : 1;
  return alto * (aDistancia && tipoObj !== undefined && TERRENO_CUBIERTO.has(tipoObj) ? 0.8 : 1);
}
const sumar = (r: Record<string, number>, k: string) => { r[k] = (r[k] ?? 0) + 1; };
/** Cierra la batalla en curso y la guarda en los informes (máximo 10). */
function cerrarBatalla(c: Combate, ahora: number, reyMuerto: boolean, sucesos: Suceso[]) {
  const b = c.batalla;
  if (!b) return;
  c.batalla = null;
  const nv = Object.values(b.vencidos).reduce((a, n) => a + n, 0), nc = Object.values(b.caidos).reduce((a, n) => a + n, 0);
  if (!nv && !nc) return;
  const hordaViva = c.unidades.some((u) => u.horda && u.vida > 0); // v0.99.270: no es victoria si la horda sigue en pie
  const defendida = !!b.horda && !b.huidos; // H034: cayeron todos los que atacaban la ciudad y ninguno se llevó nada: es victoria, cueste lo que cueste
  const resultado: Informe['resultado'] = reyMuerto ? 'derrota' : nv > 0 && (nv >= nc || b.arrasado || defendida) && !hordaViva ? 'victoria' : nc > nv ? 'derrota' : 'tablas';
  (c.informes ??= []).unshift({ inicio: b.inicio, fin: ahora, x: b.x, y: b.y, vencidos: b.vencidos, caidos: b.caidos, ascensos: b.ascensos, moralMin: b.moralMin, resultado, ...(b.culpables ? { culpables: b.culpables } : {}), ...(resultado === 'victoria' && nc > nv ? { costosa: true } : {}) });
  c.informes.length = Math.min(c.informes.length, 10);
  sucesos.push({ tipo: 'informe', texto: '' });
}
/** v0.99.522 (U041): el Rey ya no vale por siete lanceros: pega menos, y a los que pilla de refilón, cada vez menos */
export const FUERZA_REY = 0.6, REPARTO_REY = [1, 0.6, 0.35, 0.2];
export const REY = { vida: 120, ataque: 10, alcance: 1.3, cd: 0.8 };
export const vidaRey = (c: Combate) => REY.vida + (c.reyExtra?.vida ?? 0);
/** alcance base de una torre (v0.99.458: 11 en vez de 9, porque el territorio es un 30 % más ancho) */
export const ALCANCE_TORRE = 11;
export type Defensa = 'torre' | 'canon' | 'tesla' | 'ballesta' | 'trampa';
const DANO_DEF: Record<Defensa, number> = { torre: 8, canon: 40, tesla: 18, ballesta: 40, trampa: 45 };
/** Daño de cada golpe de una defensa y casillas a las que llega (sin el bono de ataque de la ciudad ni la meseta). La ficha del edificio usa las mismas dos cuentas. */
export const danoDefensa = (q: Defensa, nivel: number, era = 1) => DANO_DEF[q] * (1 + 0.5 * (nivel - 1)) * (q === 'torre' ? danoTorre(era) : valorEra(q, era));
export const alcanceDefensa = (q: Defensa, nivel: number, era = 1) => (q === 'trampa' ? 1.8 : (q === 'ballesta' ? 16 : q === 'tesla' ? 11 : q === 'canon' ? 14 : ALCANCE_TORRE + alcanceTorre(era)) + nivel);
/** primera oleada a los 30 minutos de juego y luego una cada 18 (v0.99.458: van con el ritmo de llegada de vecinos) */
export const PRIMERA_HORDA = 1800, ENTRE_HORDAS = 1080;
/** v0.99.459 (D012): desde la Era del Vapor una de cada cuatro hordas es grande: más dura y anunciada cinco minutos antes */
export const hordaGrande = (oleada: number, era: number) => era >= 3 && oleada % 4 === 0;
/** v0.99.494 (H503): cuánto antes se sabe el lado del ataque, con torre que vigile y sin ella */
export const AVISO_LADO = 120, AVISO_LADO_SIN = 45;
export const AVISO_GRANDE = 300, VIDA_GRANDE = 1.6;
/** vida de los enemigos de una horda (×): sube con la fuerza y un 12 % por era */
export const vidaHorda = (fuerza: number, era: number, grande = false) => (1 + 0.04 * Math.max(0, fuerza - 5)) * (1 + 0.12 * (era - 1)) * (grande ? VIDA_GRANDE : 1);
/** v0.99.459 (D013): lo más que crece una horda respecto a la anterior, contando a los que van dentro de los globos */
export const topeTam = (ultima: number | undefined) => (ultima ? Math.max(ultima + 3, Math.floor(ultima * 1.35)) : Infinity);
/** paso general de tropas y bestias: las velocidades de las fichas se multiplican por esto (todo iba demasiado deprisa) */
export const RITMO = 0.48;
/** ¿ese movimiento va hacia la izquierda de la pantalla? main.ts lo cambia al girar la cámara 3D */
export const ladoPantalla = { f: (dx: number, _dy: number) => dx < 0, /** ¿algo que esté en (dx, dy) desde el Rey lo tapa a la vista? */ tapa: (dx: number, dy: number) => Math.abs(dx) < 0.6 && dy > 0 && dy < 1.9 };
const aIzquierda = (dx: number, dy: number) => ladoPantalla.f(dx, dy);
/** Saurios de la oleada n (1, 2, 3…) según el nivel del castillo. */
export const tamHorda = (oleada: number, nivelCastillo: number, era = 1) => 2 + Math.floor(oleada * 1.5) + (nivelCastillo - 1) * 2 + (era - 1) * 2;
/** segundos que aguanta un enemigo de una horda atascado (sin moverse ni pegar) o huyendo antes de marcharse */
export const SE_CANSA_S = 60;
/** …o rodeando la muralla sin acercarse: el camino a una puerta del otro lado puede llevar un par de minutos */
export const RODEA_S = 180;
/** v0.99.537: los de la horda que se han ido por no encontrar camino (no los que huyen vencidos). main.ts los lee y lo pone a cero */
export const cansados = { n: 0 };
/** ¿Se marcha ya? Los jefes con nombre y el asedio final nunca se van solos. */
export function seCansa(u: Unidad, dt: number, /** v0.99.537: distancia al castillo, si no tiene a quien atacar: también se cansa el que da vueltas sin acercarse */ d?: number): boolean {
  if (u.nombre || u.asedioFinal || u.reySaurio || u.nocturno) return false;
  if (u.huye && (u.huyeT = (u.huyeT ?? 0) + dt) > SE_CANSA_S) return true;
  if (d === undefined || u.golpe > 0 || !u.acerca || d < u.acerca.d - 1.5) u.acerca = d === undefined ? undefined : { d, t: 0 }; else if ((u.acerca.t += dt) > RODEA_S) return true;
  const p = u.parado; if (!p || u.golpe > 0 || Math.hypot(u.x - p.x, u.y - p.y) > 1.5) { u.parado = { x: u.x, y: u.y, t: 0 }; return false; }
  return (p.t += dt) > SE_CANSA_S;
}
type Pisa = (x: number, y: number) => boolean;
interface Sitio { x: number; y: number }
/** v0.99.494: un sitio fuera del reino desde el que se llega andando a la puerta, alrededor del ángulo `a` */
function buscarSalida(ciudad: Sitio & { radio: number }, puerta: Sitio, a: number, abre: number, pisa: Pisa, veces = 10, llega = true): Sitio | null {
  for (let i = 0; i < veces; i++) {
    const b = a + (Math.random() - 0.5) * abre, r = ciudad.radio + 16, x = ciudad.x + Math.cos(b) * r, y = ciudad.y + Math.sin(b) * r;
    if (pisa(x, y) && (!llega || buscarRuta(x, y, puerta.x, puerta.y, pisa, 8000, false))) return { x, y };
  }
  return null;
}
const sirveSalida = (p: Sitio, ciudad: Sitio & { radio: number }, puerta: Sitio, pisa: Pisa) => Math.hypot(p.x - ciudad.x, p.y - ciudad.y) > ciudad.radio + 6 && pisa(p.x, p.y) && !!buscarRuta(p.x, p.y, puerta.x, puerta.y, pisa, 8000, false);
/** v0.99.494 (H501): por dónde vendrá la próxima horda. Un ejército de reino, desde su capital; un clan, las primeras veces igual y luego por tu lado flojo. */
function prepararHorda(c: Combate, ciudad: Sitio & { radio: number }, puerta: Sitio, torres: Entorno['torres'], plan: PlanHorda | undefined, pisa: Pisa): PrepHorda {
  const mem = (c.ia ??= IA.nuevaMemoria()), oleada = c.horda.oleada + 1;
  if (mem.ultimoLado !== undefined) { IA.asentarHorda(mem); mem.ultimoLado = undefined; } // cómo les fue la última vez, contado una sola vez
  const porLado = [0, 0, 0, 0]; for (const t of torres) porLado[IA.ladoDe(t.x - ciudad.x, t.y - ciudad.y)]++;
  const cerrado = [false, false, false, false], capital = plan && (EJS.hordaPropia(plan.imperio) || Math.random() >= IA.listeza(oleada)) ? Math.atan2(plan.origen.y - ciudad.y, plan.origen.x - ciudad.x) : null;
  let s = capital !== null ? buscarSalida(ciudad, puerta, capital, 1.2, pisa) : null;
  for (let i = 0; i < 4 && !s && capital === null; i++) { const l = IA.elegirLado(mem, porLado, Math.random, cerrado); s = buscarSalida(ciudad, puerta, IA.ANGULO_LADO[l], 1.4, pisa); if (!s) cerrado[l] = true; }
  s ??= buscarSalida(ciudad, puerta, capital ?? 0, 6.28, pisa, 20) ?? buscarSalida(ciudad, puerta, 0, 6.28, pisa, 10, false) ?? { x: ciudad.x, y: ciudad.y };
  const lado = IA.ladoDe(s.x - ciudad.x, s.y - ciudad.y);
  return { oleada, ...s, lado, flojo: capital === null && IA.esFlojo(lado, porLado, cerrado), plan, avisado: false };
}
/** v0.99.494 (H503): el aviso del lado, y qué hacer */
export function avisoLado(p: PrepHorda, falta: number, vigila: boolean): string {
  const propio = EJS.hordaPropia(p.plan?.imperio), lado = IA.NOMBRE_LADO[p.lado], s = Math.max(5, Math.round(falta / 5) * 5), t = s >= 60 ? `${Math.floor(s / 60)} min${s % 60 ? ` y ${s % 60} s` : ''}` : `${s} s`;
  return vigila ? `Tus torres ven ${propio ? 'un ejército' : 'una horda'} por el ${lado}${p.flojo ? ', tu lado más flojo' : ''}: llega en ${t}. Lleva allí a tu tropa.`
    : `Se oye ${propio ? 'un ejército' : 'una horda'} por el ${lado}: llega en ${t}. Con una torre lo sabrías ${AVISO_LADO / 60} min antes.`;
}
export const CAPTURA_S = 2.5, AGOTADA_S = 15, DIST_CAPTURA = 2.2, DIST_HUEVO = 2.6;

export function nuevoCombate(): Combate {
  return { unidades: [], proyectiles: [], sigId: 1, orden: 'seguir', cola: [], horda: { proxima: PRIMERA_HORDA, oleada: 0 }, arrasados: {}, rey: { vida: REY.vida, cd: 0, muerto: 0 }, nidos: {}, captura: null, reyExtra: { vida: 0, ataque: 0 } };
}

/** v0.99.459 (D017): las tropas de espada y escudo, desde la segunda era: aguantan más y las flechas y balas les hacen menos (antes, por el mismo precio, siempre ganaban los que disparan) */
export const deChoque = (t: TipoU) => { const d = DEFU[t]; return !d.distancia && !d.vuela && !d.flota && !d.montura && (d.era ?? 1) >= 2 && !!d.coste; };
export const CHOQUE = { vida: 1.35, disparos: 0.7 }, CUERPO_A_CUERPO = 1.5, TIRO_CERCA = 0.75;
export const vidaMax = (u: Unidad) => DEFU[u.tipo].vida * (u.mult ?? 1) * (u.aguante ?? 1) * (u.bando === 'rey' && deChoque(u.tipo) ? CHOQUE.vida : 1) * (u.bando === 'rey' ? bonoRango(u).vida * (u.ins ? INS.bono(u, !!DEFU[u.tipo].distancia, escuelasG).vida : 1) : 1);
export const esBestia = (t: TipoU) => (B.ESPECIES as string[]).includes(t);

// ---------------- Campamentos (deterministas, repartidos por el mundo) ----------------
export const CELDA_CAMP = 44;
export interface Campamento { clave: string; x: number; y: number; nivel: number; /** v0.99.14: guarnición propia (ciudades de los reinos, fauna) y su fuerza. */ guardia?: TipoU[]; mult?: number; /** v0.99.28: variantes de clan de cada guardia (fortalezas) */ vars?: number[]; /** v0.99.141: villano con nombre que baja al campo (historias) */ jefe?: { tipo: TipoU; nombre: string; mult: number; aguante?: number }; /** H020: de toda la guardia */ aguante?: number }
export const campamentosEn = (...a: Parameters<typeof campamentosEn0>) => fuera(campamentosEn0(...a));
/** B6: si el sitio de un guardia cae dentro de la roca, se acerca al centro de su campamento hasta poder pisar (si ni el centro se pisa, como en el mar, se queda como estaba) */
export function pisaCerca(k: { x: number; y: number }, x: number, y: number, pisa: (x: number, y: number) => boolean): [number, number] {
  for (let f = 1; f >= 0; f -= 0.125) { const px = k.x + (x - k.x) * f, py = k.y + (y - k.y) * f; if (pisa(px, py)) return [px, py]; }
  return [x, y];
}
function campamentosEn0(x0: number, y0: number, x1: number, y1: number, transitable: (x: number, y: number) => boolean): Campamento[] {
  const out: Campamento[] = [];
  for (let j = Math.floor(y0 / CELDA_CAMP); j <= Math.floor(y1 / CELDA_CAMP); j++)
    for (let i = Math.floor(x0 / CELDA_CAMP); i <= Math.floor(x1 / CELDA_CAMP); i++) {
      if (azar(i, j, 991) > 0.2) continue;
      const x = i * CELDA_CAMP + 8 + Math.floor(azar(i, j, 992) * (CELDA_CAMP - 16));
      const y = j * CELDA_CAMP + 8 + Math.floor(azar(i, j, 993) * (CELDA_CAMP - 16));
      if (x >= ANCHO_VIEJO || y < 0 || y >= ALTO) continue; // v0.99.306: ni en el desierto nevado (Z5). v0.99.14: en las Tierras Reinadas no hay saurios: mandan los reinos (v0.99.150: ni en el continente helado)
      let ok = true;
      for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2 && ok; dx++) ok = transitable(x + dx, y + dy);
      if (!ok) continue;
      out.push({ clave: `${i},${j}`, x: x + 0.5, y: y + 0.5, nivel: 1 + Math.floor(azar(i, j, 994) * 3) });
    }
  return out;
}
/** Nidos de bestias en la zona, sin los que caen encima de un campamento saurio. */
export const nidosEn = (...a: Parameters<typeof nidosEn0>) => fuera(nidosEn0(...a));
function nidosEn0(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number, transitable: (x: number, y: number) => boolean): Nido[] {
  const camps = campamentosEn(x0 - 14, y0 - 14, x1 + 14, y1 + 14, transitable);
  return B.nidosEn(x0, y0, x1, y1, tipoEn, transitable).filter((n) => n.y >= 0 && n.y < ALTO && camps.every((k) => dist(k, n) > 14)); // v0.99.150: los dinosaurios no viven en el hielo
}
export function huevosEn(c: Combate, n: Nido, ahora: number) {
  return Math.max(0, B.huevosMax(n.nivel) - (c.nidos[n.clave] ?? []).filter((t) => t > ahora).length);
}
const GUARDIAS: TipoU[][] = [
  ['saqueador', 'saqueador', 'saqueador'],
  ['saqueador', 'saqueador', 'lanzador', 'lanzador', 'raptor'],
  ['saqueador', 'saqueador', 'saqueador', 'lanzador', 'lanzador', 'raptor', 'raptor', 'jefe'],
  // 4: guarnición de una fortaleza de paso
  ['saqueador', 'saqueador', 'saqueador', 'saqueador', 'lanzador', 'lanzador', 'lanzador', 'raptor', 'raptor', 'raptor', 'jefe', 'jefe'],
  // 5-7: jefes de mundo (v0.26b)
  ['dragon_ancestral', 'raptor', 'raptor', 'raptor'],
  ['kraken'],
  ['leviatan', 'pirata', 'pirata'],
  // 8: guarnición de una isla fortaleza (v0.62): más numerosa que la de un paso, con piratas y tres jefes
  ['saqueador', 'saqueador', 'saqueador', 'saqueador', 'lanzador', 'lanzador', 'lanzador', 'lanzador', 'raptor', 'raptor', 'raptor', 'pirata', 'pirata', 'jefe', 'jefe', 'jefe'],
];
/** v0.99.523 (U040): los campamentos son un reto: el pequeño, para un Rey solo; el mediano pide algo de tropa o nivel; el grande, un ejército */
export const durezaCampamento = (nivel: number, propia = false): { vida: number; ataque: number } => (propia ? { vida: 1.3, ataque: 1.4 } : [{ vida: 1.5, ataque: 1.6 }, { vida: 2, ataque: 2.3 }, { vida: 2.4, ataque: 2.6 }][nivel - 1] ?? { vida: 1.6, ataque: 1.6 });
export const BOTIN: Partial<Record<Recurso, number>>[] = [
  { comida: 60, madera: 60, oro: 40 },
  { comida: 120, madera: 100, piedra: 60, oro: 90 },
  { comida: 200, madera: 160, piedra: 120, hierro: 40, oro: 200 },
];

// ---------------- Mundo del combate ----------------
export interface Entorno {
  /** v0.99.522 (U041): por qué el Rey no puede domar todavía a esa bestia (null: puede) */ noDomable?: (u: Unidad) => string | null;
  /** segundos que un enemigo cuerpo a cuerpo levanta el arma antes de pegar al Rey (0 = pega al instante): da tiempo a esquivar o a parar */ amago?: number;
  /** v0.99.65: lo que para la armadura del Rey por tipo de daño (0-0,75) y daño que devuelve (púas) */ resistRey?: Partial<Record<AG.TipoDano, number>>; espinasRey?: number;
  rey: { x: number; y: number; capa?: ADV.Capa };
  /** C020: pasando frío mortal: el Rey no se cura solo */ helado?: boolean;
  /** fuerza máxima de la próxima horda (topeOleada) */ topeOleada?: number; /** v0.99.500: cuánto crece la horda ante un ejército que le saca ventaja (fuerzaHorda.ts) */ refuerzoHorda?: (oleada: number, enemigos: number) => number;
  ciudad: { x: number; y: number; radio: number; nivel: number; rot?: number } | null;
  torres: { x: number; y: number; nivel: number; canon?: boolean; tesla?: boolean; trampa?: boolean; ballesta?: boolean; foso?: boolean; alto?: boolean; era?: number; id?: string }[];
  /** v0.99.525: quién sale de ronda o a las puertas, y adónde (rondasCalle.ts) */ guardia?: (ids: number[]) => Map<number, { x: number; y: number }>;
  /** v0.99.525: sitios de las plazas de armas, donde forma quien defiende (plazaArmas.ts) */ plaza?: readonly { x: number; y: number }[];
  /** v0.50: puestos avanzados: cerca de ellos el Rey se cura deprisa. */
  refugios?: { x: number; y: number }[];
  /** v0.60: ¿hay puente en esta casilla? (cruzar un río por puente o vado no frena) */
  puente?: (x: number, y: number) => boolean;
  /** v0.99.152: freno de la nieve del norte para tus tropas (1 = nada) */
  nieve?: (u: Unidad) => number;
  /** v0.99.109: los ríos están helados (se cruzan sin frenar) */
  hielo?: boolean;
  /** v0.49: evento global activo (eventosGlobales.ts). */
  global?: EfectosGlobal;
  /** v0.48: suma a la probabilidad de captura (Casa del domador). */
  bonoCaptura?: number;
  /** E054: al Rey le falta la Máscara de éter para capturar la Llama (texto de lo que falta) */ sinMascara?: string | null;
  /** Era del jugador (hordas más grandes y con enemigos nuevos) y bono de ataque de sus herrerías. */
  era?: number;
  /** v1.0.0-rc.9: velocidad de entrenamiento del cuartel según la era (1 = normal). */
  velEntreno?: number;
  bonoAtaque?: number;
  /** v0.44: Campo de tiro (×daño de tus tropas a distancia) y Arsenal (×daño que reciben tus tropas). */
  bonoDistancia?: number;
  /** v0.99.288: escuelas de instrucción hechas (módulos de la Academia) */
  escuelas?: ReadonlySet<string>;
  armadura?: number;
  /** v0.82: rama Aviación: ×ataque, ×daño recibido y ×ritmo de entreno de tus unidades voladoras */
  aire?: { ataque: number; armadura: number; entreno: number };
  /** v0.99.10: tecnología Defensa antiaérea (×daño de torres y ballestas a los que vuelan) y Fosos hondos (×tiempo de trepa) */
  antiaereo?: number;
  /** v0.99.11: de noche las torres apuntan mal a los enemigos a oscuras (fuera de la luz de farolas y edificios) */
  noche?: boolean;
  iluminado?: (x: number, y: number) => boolean;
  /** v0.99.21: armas y armaduras del ejército: ×ataque contra un objetivo, ×daño recibido según el terreno, ×velocidad */
  arsenal?: { ataque: (obj: TipoU | 'rey', bando?: Bando, tipoCasilla?: number) => number; recibe: (tipoCasilla?: number) => number; vel: number };
  /** v0.99.19: farolas encendidas (las Polillas de brasa vuelan hacia ellas) */
  farolas?: { id: number; x: number; y: number }[];
  trepaExtra?: number;
  cuartel: { x: number; y: number } | null;
  transitable: (x: number, y: number) => boolean;
  /** v0.68: muros a tramos: ¿cierra el paso al enemigo? (muros y puertas) y golpe de un enemigo atascado contra él */
  cerrado?: (x: number, y: number) => boolean;
  golpearMuro?: (x: number, y: number, d: number) => void;
  muroCerca?: (x: number, y: number) => [number, number] | null;
  /** Tipo de casilla (para saber qué bestia anida dónde). Sin él no hay nidos. */
  tipoEn?: (x: number, y: number) => number;
  /** v0.26b: migraciones (primavera y otoño): más bestias en cada nido. */
  /** v1.2: el imperio que ataca decide la oleada (fuerza, de dónde viene) o la pospone (segundos). */
  planOleada?: (oleada: number) => PlanHorda;
  /** v0.99.494: ¿sigue en guerra contigo quien iba a atacar? (si has hecho las paces tras el aviso, no viene) */ sigueHostil?: (imperio: string) => boolean;
  migracion?: boolean;
  /** v1.3: multiplicador del daño que recibe el Rey (poción de piel de piedra: 0,6). */
  reduccionRey?: number;
  /** v0.99.494: al Rey no le hace nada nadie (hay una escena delante) */ intocable?: boolean;
  /** v0.99.211: esquiva y bloqueo del Rey */ defensaRey?: (dmg: number, desde?: { x: number; y: number }) => number;
  /** v0.99.222: un enemigo acaba de herir al Rey (estados alterados: quemadura, veneno, sangrado…) */ golpeAlRey?: (u: Unidad, dmg: number) => void;
  /** v0.99.470: el Rey iba a morir: vida con la que se queda en pie (0 = muere). supervivencia.ts */ aliento?: () => number; /** el Rey no tiene familia: las bestias grandes de cerca de casa, de una en una */ solo?: boolean; /** v0.99.536 (H117): sitios a salvo de bestias grandes en la primera era (primerosPasos.ts) */ suave?: (x: number, y: number) => PP.Suave;
  /** v0.99.18: miasma de las Tierras Reinadas: vida que pierde el Rey por segundo. */
  miasma?: number;
  /** v0.41: nivel de altura de una casilla (terrazas): desde arriba se pega más fuerte. */
  nivelEn?: (x: number, y: number) => number;
  /** v0.99.30: modo reto «Hordas dobles» (multiplica el tamaño de la horda). */
  /** v0.99.495 (H018): tregua de historia: el reloj de la horda está parado */ tregua?: boolean; retoHorda?: number; /** v0.99.459 (D020): cada cuánto vienen las hordas (×), según la dificultad */ entreHordas?: number;
  /** v0.99.49: ¿se ve en pantalla esta casilla? (para dejar en reposo a las bestias y guardias que nadie ve) */
  visto?: (x: number, y: number) => boolean;
  /** v0.20c: fortalezas de paso cercanas (se defienden como campamentos de nivel 4; al vaciarlas se toma el paso). */
  pasos?: Campamento[];
  /** v0.99.522 (U039): los muros de tu ciudad, que la horda viene a tirar (asaltoCasa.ts) */
  casa?: { blanco: (x: number, y: number, arrasa: boolean) => { x: number; y: number; id: number | 'castillo' } | null; golpear: (id: number | 'castillo', dano: number, x: number, y: number) => void };
  /** v0.99.194: asalto a ciudades NPC (asaltoCiudad.ts): piezas que cierran el paso a TUS tropas, que se pueden derribar, y torres enemigas que disparan */
  /** v0.99.524 (U037): andar por encima de la muralla (adarve.ts); sin poner, nadie sube */
  adarve?: { eco: import('./economia').Economia; nivel: (x: number, y: number) => number };
  estructuras?: {
    cerrada: (x: number, y: number) => boolean;
    cerca: (x: number, y: number, r: number) => { x: number; y: number } | null;
    golpear: (x: number, y: number, d: number) => void;
    torres: { id: string; x: number; y: number; alcance: number; dano: number; cd: number }[];
  };
  ahora: number; // ms (Date.now)
}
export type TipoSuceso = 'naufragio' | 'topo-tomado' | 'campana' | 'fortaleza' | 'espantado' | 'farola-quemada' | 'explosion' | 'aviso' | 'botin' | 'saqueo' | 'rey-muere' | 'horda' | 'golpe' | 'rechazada' | 'agotada' | 'captura' | 'escapa' | 'bestia-muere' | 'paso-tomado' | 'plaza-tomada' | 'reino-saqueado' | 'fauna-vencida' | 'isla-vencida' | 'corsarios' | 'jefe' | 'ruina' | 'xp' | 'informe' | 'ascenso' | 'moral' | 'trofeo' | 'historia';
export interface Suceso {
  tipo: TipoSuceso; texto: string; botin?: Partial<Record<Recurso, number>>; fraccion?: number; desde?: { x: number; y: number };
  especie?: Especie; rareza?: number; bestia?: number; clave?: string; xp?: number; bajas?: number; /** jefes entre esas bajas (los del mundo se cuentan al abrir su cofre) */ jefes?: number; /** de esas bajas, las de quienes venían a por tu ciudad (matarlos es defenderse) */ defensa?: number; /** v0.99.501 (H075): soldados tuyos caídos cerca de la ciudad */ casa?: number; imperio?: string;
  /** v0.99.4: horda de un clan (aviso) y saqueo que prende fuego */
  clan?: string; fuego?: boolean;
  /** v0.99.331: tipo de la unidad que golpea o dispara (sonidos propios de los vehículos) */ quien?: TipoU;
  /** v0.99.77: golpe con un arma del arsenal (suena a la suya) */
  arma?: string;
}

/** v0.99.41: para que main saque las tropas del asedio final. */
export const crearUnidad = (c: Combate, tipo: TipoU, bando: Bando, x: number, y: number, extra: Partial<Unidad> = {}) => crear(c, tipo, bando, x, y, extra);
function crear(c: Combate, tipo: TipoU, bando: Bando, x: number, y: number, extra: Partial<Unidad> = {}): Unidad {
  const u: Unidad = { id: c.sigId++, tipo, bando, x, y, vida: DEFU[tipo].vida * (extra.mult ?? 1) * (extra.aguante ?? 1), cd: Math.random(), flip: false, paso: 0, golpe: 0, ...extra };
  c.unidades.push(u);
  return u;
}

/** v0.99.522 (U038): defendiendo su ciudad, los soldados pegan más y aguantan más */
export const EN_CASA = { ataque: 1.3, recibe: 0.75 };
let defensores = new WeakSet<Unidad>();
const esInvasorDeCasa = (u: Unidad) => !!u.horda && !u.nocturno && u.vida > 0;
/** v0.99.522 (U041): suelta, una bestia pega y aguanta bastante más que domada */
export const suelta = (t: TipoU): { fa: number; aguante: number } => { const f = fuerzaSalvaje(DEFU[t].vida, DEFU[t].ataque); return { fa: f.ataque, aguante: f.vida }; };
/** lo que falta para domar a esa bestia (lo pone main.ts en cada paso) */
let noDomable: ((u: Unidad) => string | null) | undefined;

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** Búsquedas de camino permitidas por fotograma (para no tirar el rendimiento con muchas tropas). */
let presupuestoRutas = 0;
/** v0.99.382: además, tope de ms de búsqueda por fotograma (lo pone main.ts; en las pruebas, sin tope) */
export const topeRutas = { ms: Infinity, gastado: 0 };
/** C017: una tropa sin enemigos a menos de esto de su sitio se da por llegada si no tiene paso recto. */
export const CERCA_SITIO = 2.5;
export const rutasBuscadas = { n: 0 };
/**
 * Mover hacia (tx, ty) rodeando acantilados: si hay línea recta libre se va directo; si no, se busca un camino
 * (por las escaleras) y se sigue, recalculándolo si el objetivo se mueve mucho o caduca.
 */
/** E080: sitios a los que se acaba de ver que no se llega (tras una muralla cerrada): las tropas de al lado no repiten la búsqueda, que es carísima. */
let sinPaso: { x: number; y: number; tx: number; ty: number; hasta: number }[] = [], relojRutas = 0;
const SIN_PASO_S = 3, LEJOS = 200, TRAMO = 60;
const noSeLlega = (x: number, y: number, tx: number, ty: number) => sinPaso.some((q) => q.hasta > relojRutas && Math.hypot(q.tx - tx, q.ty - ty) < 10 && Math.hypot(q.x - x, q.y - y) < 16);
function moverConRuta(u: Unidad, tx: number, ty: number, vel: number, dt: number, pisable: Entorno['transitable'], vale = 0) {
  const p = pasoRuta(u, tx, ty, dt, pisable, vale);
  return p ? mover(u, p[0], p[1], vel, dt, pisable) : false;
}
/** El siguiente punto al que andar para llegar a (tx, ty); null = se queda donde está. */
function pasoRuta(u: Unidad, tx: number, ty: number, dt: number, pisable: Entorno['transitable'], vale = 0): [number, number] | null {
  const lejos = Math.hypot(tx - u.x, ty - u.y);
  if (lejos < 0.05) return null;
  if (lejos > LEJOS) { tx = u.x + ((tx - u.x) / lejos) * TRAMO; ty = u.y + ((ty - u.y) / lejos) * TRAMO; } // E080: el Rey se ha ido muy lejos (barco, trineo, cueva): se busca solo el tramo siguiente, no un camino de miles de casillas
  if (lineaLibre(u.x, u.y, tx, ty, pisable)) { u.ruta = undefined; return [tx, ty]; }
  if (vale && Math.hypot(tx - u.x, ty - u.y) < vale) { u.ruta = undefined; return null; } // C017: ya está al lado de su sitio (que le ha tocado dentro de un muro o tras una esquina): no busca camino
  const r = u.ruta;
  if (r) r.t -= dt;
  if (!r || r.t <= 0 || (lejos <= LEJOS && Math.hypot(r.tx - tx, r.ty - ty) > 3) || (r.pts.length > 0 && r.i >= r.pts.length && !r.fallos)) { // v0.99.457: sin camino (pts vacío) también espera sus 2 s; antes lo buscaba en cada fotograma y dejaba sin turno a los demás
    if (presupuestoRutas <= 0) return [tx, ty];
    if (noSeLlega(u.x, u.y, tx, ty)) { u.ruta = { tx, ty, pts: [], i: 0, t: 1 + Math.random(), fallos: Math.max(1, r?.fallos ?? 0) }; return [tx, ty]; }
    presupuestoRutas--; rutasBuscadas.n++;
    const t0 = performance.now(); const pts = buscarRuta(u.x, u.y, tx, ty, pisable, topeDe(u.x, u.y, tx, ty)); // v0.99.457 (E061): tope según la distancia; con 5000 fijo no rodeaban un acantilado largo
    if ((topeRutas.gastado += performance.now() - t0) >= topeRutas.ms) presupuestoRutas = 0;
    // E080: si solo se puede llegar a medias (el enemigo está tras una muralla cerrada), y ese camino ya no acerca, también espera; antes lo buscaba otra vez en cada fotograma
    const fin = pts?.at(-1), quedan = fin ? Math.hypot(fin[0] - tx, fin[1] - ty) : Infinity, entero = quedan < 1.5 || quedan < Math.hypot(u.x - tx, u.y - ty) - 4, n = r?.fallos ?? 0;
    if (!entero) sinPaso.push({ x: u.x, y: u.y, tx, ty, hasta: relojRutas + SIN_PASO_S });
    u.ruta = entero ? { tx, ty, pts: pts!, i: 0, t: (lejos > LEJOS ? 12 : 3) + Math.random() } : { tx, ty, pts: pts ?? [], i: 0, t: Math.min(pts ? 6 : 10, 2 * 2 ** n) + Math.random(), fallos: n + 1 }; // cada vez espera más: buscar sin éxito es lo más caro
  }
  const ru = u.ruta!;
  if (ru.i >= ru.pts.length) return [tx, ty];
  const [px, py] = ru.pts[ru.i];
  if (Math.hypot(px - u.x, py - u.y) < 0.35) ru.i++;
  return [px, py];
}
/** Las unidades voladoras del jugador pasan por encima de todo (menos fuera del mundo). */
const vuelo = (x: number, y: number) => x > 0 && y > 0;
function mover(u: { x: number; y: number }, tx: number, ty: number, vel: number, dt: number, transitable: Entorno['transitable']) {
  const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy);
  if (d < 0.05) return false;
  const paso = Math.min(d, vel * dt);
  const nx = u.x + (dx / d) * paso, ny = u.y + (dy / d) * paso;
  let movio = false;
  if (transitable(nx, ny) || !transitable(u.x, u.y)) { u.x = nx; u.y = ny; return true; } // v0.99.7: quien está dentro de algo sólido (un edificio recién puesto) puede salir
  if (transitable(nx, u.y)) { u.x = nx; movio = true; }
  if (transitable(u.x, ny)) { u.y = ny; movio = true; }
  return movio;
}

function danio(atac: Unidad, obj: TipoU | 'rey', bandoObj?: Bando) {
  const d = DEFU[atac.tipo];
  const casilla = atac.bando === 'rey' ? tipoEnG?.(Math.floor(atac.x), Math.floor(atac.y)) : undefined;
  const extra = atac.bando === 'rey' ? (arsenalG?.ataque(obj, bandoObj, casilla) ?? 1) * (AS2.enSuTerreno(atac.tipo, casilla) ? AS2.BONO_TERRENO.ataque : 1) : 1; // v0.99.21
  const flojo = atac.bando === 'salvaje' && suaveG ? PP.golpeChica(d.vida, suaveG(atac.x, atac.y)) : 1; // v0.99.538: los primeros paseos con escolta
  return extra * flojo * (defensores.has(atac) ? EN_CASA.ataque : 1) * (atac.fa ?? 1) * d.ataque * (atac.var !== undefined ? HO.factorAtaque(HO.variante(atac.var), atac.vida / vidaMax(atac)) : atac.mult ?? 1) * (obj !== 'rey' && d.fuerte?.includes(obj) ? 1.6 : 1) * (atac.bando === 'rey' ? bonoRey * bonoRango(atac).ataque * (atac.ins ? INS.bono(atac, !!d.distancia, escuelasG).ataque : 1) * (d.distancia ? bonoDist : 1) * (d.vuela ? aire.ataque : 1) : 1);
}

/** U041: golpes de esa bestia que aguanta el Rey con la vida que tiene ahora */
export const golpesParaMatar = (c: Combate, u: Unidad, k = 1) => Math.ceil(c.rey.vida / Math.max(0.1, danio(u, 'rey') * reduccionRey * k));
export const bestiaGrande = (u: Pick<Unidad, 'bando' | 'tipo'>) => u.bando === 'salvaje' && (DEFU[u.tipo]?.vida ?? 0) >= BESTIA_GRANDE;
/** ¿Puede `a` elegir a `b` como objetivo? */
/** v0.99.382: a quién eligió cada unidad la última vez que miró (y hace cuánto) */
const ultimaMirada = new WeakMap<Unidad, { t: number; e: Unidad; p: number }>();
export function hostiles(a: Bando, b: Unidad) {
  if (b.vida <= 0 || a === b.bando) return false;
  if (b.bando === 'salvaje') return a === 'rey' && !(b.agotada! > 0);
  if (a === 'salvaje') return b.bando === 'rey';
  return true; // rey <-> horda
}

/** v0.99.525: a esta distancia del Rey, la tropa remata a la bestia agotada en vez de dejarla recuperarse */
export const LEJOS_REMATE = 12;
/** Aplica daño. Las bestias salvajes no mueren: al bajar del 25 % quedan agotadas. */
function herir(u: Unidad, dmg: number, sucesos: Suceso[], distancia = false, por?: TipoU) {
  if (por && dmg > 0) u.por = por;
  if (u.var !== undefined) dmg *= HO.factorDanoRecibido(HO.variante(u.var), distancia);
  if (u.fd) dmg /= u.fd;
  if (distancia && u.bando === 'rey' && deChoque(u.tipo)) dmg *= CHOQUE.disparos;
  if (u.bando === 'salvaje') {
    if (u.agotada! > 0) return;
    const min = vidaMax(u) * 0.25;
    if (u.vida - dmg <= min) {
      u.vida = min;
      u.agotada = AGOTADA_S;
      u.rumbo = undefined;
      const no = noDomable?.(u);
      sucesos.push({ tipo: 'agotada', texto: no ? `¡${DEFU[u.tipo].nombre} sin fuerzas! Todavía no puedes ${esHembra(u.tipo) ? 'domarla: remátala' : 'domarlo: remátalo'} o aléjate. ${no}` : esHembra(u.tipo) ? `¡${DEFU[u.tipo].nombre} agotada! Acércate con el Rey y pulsa E para capturarla` : `¡${DEFU[u.tipo].nombre} agotado! Acércate con el Rey y pulsa E para capturarlo`, desde: { x: u.x, y: u.y }, especie: u.tipo as Especie });
      return;
    }
  }
  u.vida -= u.bando === 'rey' ? (defensores.has(u) ? EN_CASA.recibe : 1) * dmg * armadura * (arsenalG?.recibe(tipoEnG?.(Math.floor(u.x), Math.floor(u.y))) ?? 1) * (DEFU[u.tipo].vuela ? aire.armadura : 1) : dmg;
}

/** Avanza el combate. Devuelve sucesos para la interfaz y la economía. */
/** v0.99.249: ¿es un jefe? (con nombre propio, caudillo de horda, jefe de mundo o de mar, o bestia legendaria) */
const JEFES_MUNDO = new Set(['dragon_ancestral', 'kraken', 'leviatan', 'jefe']);
export const esJefeU = (u: Unidad) => u.bando !== 'rey' && (!!u.nombre || JEFES_MUNDO.has(u.tipo) || BE.esJefeMar(u.tipo) || (u.var !== undefined && HO.variante(u.var)?.papel.id === 'caudillo'));
const SECUAZ: Record<AJ.Familia, TipoU> = { bestia: 'raptor', guerrero: 'saqueador', mar: 'pirata', mago: 'saqueador', maquina: 'saqueador' };
/** segundos que un atacante puede pasar disparando sin avanzar */
const PLANTADO_MAX = 40;
interface Mente { g: MS.Grupo; a: PA.Agravios; /** v0.99.529: quién está golpeando el castillo, y hasta cuándo se le tiene por tal */ derriban: Map<number, number>; /** v0.99.532: quién está tirando edificios, dónde y hasta cuándo; y los apostados que van para allá */ arrasan: Map<number, { x: number; y: number; t: number }>; barrio: Map<number, { x: number; y: number }>; barrioT: number; /** el enemigo del que cada uno se ha hartado, y cuánto lleva detrás del de ahora */ harto: WeakMap<Unidad, { id: number; t: number; deja: number; hasta: number }>; /** H101: dónde estaba al empezar a contestar, y hasta cuándo se le recuerda */ aux: WeakMap<Unidad, { x: number; y: number; t: number }> }
const mentes = new WeakMap<Combate, Mente>();
function menteDe(c: Combate, rey: { x: number; y: number }): Mente { let m = mentes.get(c); if (!m) mentes.set(c, (m = { g: MS.nuevoGrupo(rey, () => Math.random()), a: PA.nuevos(), harto: new WeakMap(), aux: new WeakMap(), derriban: new Map(), arrasan: new Map(), barrio: new Map(), barrioT: 0 })); return m; }
/** Qué está haciendo un soldado (para verlo en pruebas y carteles). */
export const estadoSoldado = (u: Unidad) => MS.estadoDe(u);
/** ¿Hay que ir a por él? (los enemigos, sí; una bestia, solo si se ha metido con alguien) */
export const molesta = (c: Combate, e: Unidad) => e.bando !== 'salvaje' || PA.invasor(e) || PA.agresor(menteDe(c, e).a, e);
/** Lo que ocupa cada uno, para no pisarse. */
const cuerpoDe = (t: TipoU) => (DEFU[t].vida >= 400 || MAQUINAS.has(t) ? 0.85 : NECESITA_CRIADERO.has(t) ? 0.65 : 0.45);
const fuerzaDe = (u: Unidad) => PA.fuerza(u.vida, DEFU[u.tipo].ataque * (u.mult ?? 1), DEFU[u.tipo].cd);
export function actualizarCombate(c: Combate, env: Entorno, dt: number): Suceso[] {
  bonoRey = env.bonoAtaque ?? 1;
  reduccionRey = env.reduccionRey ?? 1; defensaRey = env.defensaRey; golpeAlRey = env.golpeAlRey; alientoRey = env.aliento; intocable = !!env.intocable; noDomable = env.noDomable;
  resistRey = env.resistRey; espinasRey = env.espinasRey ?? 0;
  escuelasG = env.escuelas ?? escuelasG; arsenalG = env.arsenal; tipoEnG = env.tipoEn; suaveG = env.suave; bonoDist = env.bonoDistancia ?? 1; armadura = env.armadura ?? 1; aire = env.aire ?? { ataque: 1, armadura: 1, entreno: 1 }; antiaereo = env.antiaereo ?? 1; { const il = env.iluminado; aOscuras = env.noche && il ? (u) => (il(u.x, u.y) ? 1 : OSCURIDAD) : () => 1; }
  presupuestoRutas = 6; topeRutas.gastado = 0; relojRutas += dt; if (sinPaso.length && sinPaso[0].hasta <= relojRutas) sinPaso = sinPaso.filter((q) => q.hasta > relojRutas);
  const sucesos: Suceso[] = [];
  if (c.marcas?.length) { for (const m of c.marcas) m.t -= dt; c.marcas = c.marcas.filter((m) => m.t > -0.25); }
  // v0.99.149: si algo de fuera del combate (el frío de la Z4) ha dejado al Rey sin vida, cae como en batalla
  if (c.rey.muerto <= 0 && c.rey.vida <= 0) herirRey(c, 0, sucesos);
  const { rey, ciudad, transitable } = env;
  const estr = env.estructuras, pisaRey = estr ? (x: number, y: number) => transitable(x, y) && !estr.cerrada(x, y) : transitable; // v0.99.194
  const cerrado = env.cerrado, pisaEnemigo = cerrado ? (x: number, y: number) => transitable(x, y) && !cerrado(x, y) : transitable;
  // v0.99.8: los escaladores pisan también los acantilados (despacio)
  const pisaEscala = (x: number, y: number) => (transitable(x, y) || env.tipoEn?.(Math.floor(x), Math.floor(y)) === T.ACANTILADO) && !cerrado?.(x, y);
  const ronda = env.adarve, ocupaArriba = new Map<string, number>(); let frente: Unidad | null = null;
  if (ronda) { let df = Infinity; for (const u of c.unidades) { if (u.capa === 1) ocupaArriba.set(Math.floor(u.x) + ',' + Math.floor(u.y), u.id); if (ciudad && esInvasorDeCasa(u)) { const q = dist(u, ciudad); if (q < df) { df = q; frente = u; } } } }
  c.nidos ??= {};
  c.reyExtra ??= { vida: 0, ataque: 0 };
  const reyVivo = c.rey.muerto <= 0;
  if (env.miasma && reyVivo) herirRey(c, (env.miasma * dt) / reduccionRey, sucesos, 'veneno', undefined, true); // v0.99.18 (el miasma no lo para la piel de piedra)
  const moral0 = c.moral ?? MORAL_INICIAL;
  let moral = moral0, enCombate = false;

  // --- entrenamiento ---
  if (c.cola.length && env.cuartel) {
    c.cola[0].t -= dt * (env.velEntreno ?? 1) * (DEFU[c.cola[0].tipo].vuela ? env.aire?.entreno ?? 1 : 1);
    if (c.cola[0].t <= 0) {
      const { tipo } = c.cola.shift()!;
      const u = crear(c, tipo, 'rey', env.cuartel.x + (Math.random() - 0.5) * 2, env.cuartel.y + 2.5);
      if (DEFU[tipo].en === 'astillero') { c.unidades.pop(); (c.flota ??= []).push(u); } // v0.99.60: el barco de guerra se queda atracado en el puerto
      sucesos.push({ tipo: 'aviso', texto: DEFU[tipo].en === 'astillero' ? `⚓ ${DEFU[tipo].nombre} botado: espera atracado y zarpará con el Rey` : `${DEFU[tipo].nombre} listo para luchar` });
    }
  }

  // --- campamentos cercanos al Rey: aparecen y desaparecen ---
  const puertaC = ciudad ? frenteCastillo(ciudad, 1) : null; // a donde van las hordas: la puerta, mire a donde mire
  const fueraCiudad = (k: { x: number; y: number }, margen: number) => !ciudad || dist(k, ciudad) > ciudad.radio + margen;
  const camps = [...campamentosEn(rey.x - 60, rey.y - 60, rey.x + 60, rey.y + 60, transitable), ...(env.pasos ?? [])].filter((k) => fueraCiudad(k, 14));
  for (const k of camps) {
    if ((c.arrasados[k.clave] ?? 0) > env.ahora) continue;
    const vivos = c.unidades.some((u) => u.campamento === k.clave);
    if (!vivos && dist(k, rey) < 45) {
      const dur = durezaCampamento(k.nivel, !!k.guardia), lista = k.guardia ?? GUARDIAS[k.nivel - 1], rad = lista.length > 14 ? 4.4 : lista.length > 8 ? 3.2 : 2.2;
      lista.forEach((t, i) => {
        const a = (i / lista.length) * Math.PI * 2;
        const vi = k.vars?.[i], pv = vi !== undefined ? HO.VARIANTES[vi]?.papel.vida ?? 1 : 1;
        const [gx, gy] = pisaCerca(k, k.x + Math.cos(a) * rad, k.y + Math.sin(a) * rad * 0.75, transitable);
        crear(c, t, 'horda', gx, gy, { campamento: k.clave, ...(k.clave.startsWith('fortaleza:') ? { casa: { x: k.x, y: k.y } } : {}), ...(k.mult ? { mult: k.mult * pv } : {}), aguante: (k.aguante ?? 1) * dur.vida, fa: dur.ataque, ...(vi !== undefined ? { var: vi } : {}) });
      });
      if (k.jefe) crear(c, k.jefe.tipo, 'horda', k.x, k.y, { campamento: k.clave, mult: k.jefe.mult, nombre: k.jefe.nombre, aguante: (k.jefe.aguante ?? 1) * dur.vida, fa: dur.ataque });
    }
  }
  { const quedan = new Map<string, Unidad[]>(); for (const u of c.unidades) if (u.casa && u.vida > 0 && u.campamento?.startsWith('fortaleza:')) quedan.set(u.campamento, [...(quedan.get(u.campamento) ?? []), u]); // v0.99.535 (H116)
    for (const l of quedan.values()) if (l.length <= FO.ULTIMOS) {
      const tuyo = (u: Unidad) => c.unidades.reduce((m, v) => (v.bando === 'rey' && v.vida > 0 ? Math.min(m, dist(u, v)) : m), dist(u, rey));
      if (l.every((u) => FO.abandona(l.length, dist(u, u.casa!), tuyo(u)))) for (const u of l) if (FO.esCaudillo(u.var)) { u.x = u.casa!.x; u.y = u.casa!.y; } else { u.vida = 0; u.fuera = true; }
    } }
  // --- nidos de bestias cercanos: sus guardianes deambulan alrededor ---
  const g = env.global;
  const nidos = env.tipoEn ? nidosEn(rey.x - 60, rey.y - 60, rey.x + 60, rey.y + 60, env.tipoEn, transitable).filter((n) => fueraCiudad(n, 10)) : [];
  for (const n of nidos) {
    if ((c.arrasados[n.clave] ?? 0) > env.ahora) continue;
    if (dist(n, rey) >= 45 || c.unidades.some((u) => u.nido === n.clave)) continue;
    if (PP.esGrande(DEFU[n.especie].vida) && env.suave?.(n.x, n.y) === 'camino') continue; // H117
    const num = Math.min((B.DEFE[n.especie].guardianes ?? 99) + (g?.manada ?? 0), B.DEFE[n.especie].manada + n.nivel + (env.migracion ? 2 : 0) + (g?.manada ?? 0), env.solo && ciudad && DEFU[n.especie].vida >= BESTIA_GRANDE && dist(n, ciudad) < CERCA_CASA ? 1 : 99);
    for (let i = 0; i < num; i++) {
      const a = (i / num) * Math.PI * 2, rareza = B.rarezaSalvaje(Math.random(), g?.rareza ?? 1);
      crear(c, n.especie, 'salvaje', n.x + Math.cos(a) * 2.5, n.y + Math.sin(a) * 2, { nido: n.clave, rareza, mult: B.MULT_RAREZA[rareza] * (g?.fiereza ?? 1), ...suelta(n.especie) });
    }
  }
  // --- zonas de aparición: bestias errantes que van saliendo al azar (sin nido) ---
  if (env.tipoEn) {
    for (const z of B.zonasEn(rey.x - 50, rey.y - 50, rey.x + 50, rey.y + 50, env.tipoEn, transitable)) {
      if (!fueraCiudad(z, 12) || dist(z, rey) > 45 || dist(z, rey) < 10) continue;
      const clave = 'z' + z.clave;
      if ((c.arrasados[clave] ?? 0) > env.ahora) continue;
      if (c.unidades.filter((u) => u.zona === z.clave).length >= z.max + (g?.manada ?? 0)) continue;
      for (let intento = 0; intento < 8; intento++) {
        const x = z.x + (Math.random() - 0.5) * 12, y = z.y + (Math.random() - 0.5) * 9;
        if (!transitable(x, y)) continue;
        const esp = B.especieDe(z.tipo, Math.random(), env.suave?.(z.x, z.y) ? (e) => !PP.esGrande(DEFU[e].vida) : undefined); // H117
        if (!esp) break;
        const rareza = B.rarezaSalvaje(Math.random(), g?.rareza ?? 1);
        crear(c, esp, 'salvaje', x, y, { zona: z.clave, casa: { x: z.x, y: z.y }, rareza, mult: B.MULT_RAREZA[rareza] * (g?.fiereza ?? 1), ...suelta(esp) });
        break;
      }
      c.arrasados[clave] = env.ahora + (40 + Math.random() * 110) * 1000; // la siguiente, al cabo de 40-150 s
    }
  }
  // --- v0.99.64: la Llama de llamas, solo en su claro, de una en una y de vez en cuando (siempre legendaria) ---
  if (env.tipoEn && rey.x > 32768) {
    const gl = B.guaridaLlama(env.tipoEn, 4); // a ratos: buscarlo de una vez paraba el juego
    if (gl && dist(gl, rey) < 70) {
      if (!c.arrasados.llama_pista && dist(gl, rey) < 70) { c.arrasados.llama_pista = 1; sucesos.push({ tipo: 'aviso', texto: '✨ Huele a éter quemado y el aire brilla en rosa, azul y morado… ¿Será este el Claro de las Llamas Rosas?' + (env.sinMascara ? ` ${env.sinMascara}` : '') }); }
      if ((c.arrasados.zllama ?? 0) <= env.ahora && !c.unidades.some((u) => u.zona === 'llama')) {
        c.arrasados.zllama = env.ahora + B.INTENTO_LLAMA * 1000;
        if (Math.random() < B.PROB_LLAMA) for (let intento = 0; intento < 12; intento++) {
          const a = Math.random() * Math.PI * 2, rr = Math.random() * B.RADIO_GUARIDA, x = gl.x + Math.cos(a) * rr, y = gl.y + Math.sin(a) * rr * 0.75;
          if (!transitable(x, y)) continue;
          crear(c, 'llama_llamas', 'salvaje', x, y, { zona: 'llama', casa: { x: gl.x, y: gl.y }, rareza: B.LEGENDARIA, mult: B.MULT_RAREZA[B.LEGENDARIA] * (g?.fiereza ?? 1) });
          sucesos.push({ tipo: 'aviso', texto: '🔥 ¡Una Llama de llamas legendaria ha salido entre los cristales! ' + (env.sinMascara ? `Puedes luchar o huir, pero no capturarla. ${env.sinMascara}` : 'Debilítala y captúrala antes de que se vaya.') });
          break;
        }
      }
    }
  }
  if (env.suave) c.unidades = c.unidades.filter((u) => { // H117: las que ya estaban en una partida empezada
    if (u.bando !== 'salvaje' || !PP.esGrande(DEFU[u.tipo].vida) || !(u.nido || u.zona === 'migra' || u.zona?.startsWith('z')) || u.vida < vidaMax(u)) return true; const p = u.casa ?? u, s = env.suave!(p.x, p.y); if (!s || (u.nido && s !== 'camino')) return true;
    u.calma = Math.max(u.calma ?? 0, 3); return dist(u, rey) < PP.SIN_VERLA;
  });
  // despawn de guardias lejanos (el campamento o el nido se quedan intactos)
  c.unidades = c.unidades.filter((u) => (!u.campamento && !u.nido && !u.zona) || u.zona === 'migra' || u.zona === 'banda' || u.zona === 'maz:dentro' || dist(u, rey) < 75 || (ciudad !== null && dist(u, ciudad) < ciudad.radio));

  // --- hordas contra la ciudad ---
  if (ciudad) {
    TRG.ponerAlDia(c.horda, env.tregua ? dt : 0, ENTRE_HORDAS * (env.entreHordas ?? 1), (o) => hordaGrande(o, env.era ?? 1), topeTam); // v0.99.495 (H018)
    if (!env.tregua) c.horda.proxima -= dt; RSP.pasa(c.horda, dt); // H071
    if (c.horda.proxima > 0 && c.horda.proxima <= AVISO_GRANDE && c.horda.avisada !== c.horda.oleada + 1 && hordaGrande(c.horda.oleada + 1, env.era ?? 1)) { // v0.99.459 (D012)
      c.horda.avisada = c.horda.oleada + 1;
      sucesos.push({ tipo: 'aviso', texto: `Los vigías ven una gran horda: llega en ${Math.ceil(c.horda.proxima / 60)} min y es más dura que las demás. Prepara murallas, torres y tropas.` });
    }
    // v0.99.494 (H501, H503): el lado se decide y se avisa antes de que salga (con torres, dos minutos; sin ellas, 45 s)
    const suyas = env.torres.filter((t) => !t.id), antes = suyas.some((t) => !t.trampa && !t.foso) ? AVISO_LADO : AVISO_LADO_SIN, h = c.horda; // con id: las del barco
    if (h.prep && (h.prep.oleada !== h.oleada + 1 || (h.prep.plan && env.sigueHostil?.(h.prep.plan.imperio) === false))) { h.prep = undefined; h.proxima = Math.max(h.proxima, antes); }
    if (!h.prep && h.proxima <= antes) {
      const plan = env.planOleada?.(h.oleada + 1);
      if (plan?.pospone) h.proxima = antes + plan.pospone;
      else h.prep = prepararHorda(c, ciudad, puertaC!, suyas, plan, transitable);
    }
    const prep = h.prep, deGolpe = !!prep && !prep.avisado && h.proxima <= 0;
    if (prep && h.proxima > AVISO_LADO) prep.avisado = false; // se ha retrasado: se volverá a avisar
    else if (prep && !prep.avisado && h.proxima > 0) { prep.avisado = true; sucesos.push({ tipo: 'aviso', texto: avisoLado(prep, h.proxima, antes === AVISO_LADO), desde: { x: prep.x, y: prep.y } }); }
    if (prep && h.proxima <= 0) {
      const plan = prep.plan; h.prep = undefined;
      c.horda.proxima = ENTRE_HORDAS * (env.entreHordas ?? 1); RSP.salida(c.horda);
      c.horda.oleada++;
      const fuerza = Math.min(c.horda.oleada, env.topeOleada ?? Infinity);
      const era = env.era ?? 1;
      let n = Math.max(2, Math.round(tamHorda(fuerza + (c.horda.extra ?? 0), Math.min(3, 1 + Math.floor((ciudad.nivel - 1) / 5)), era) * (plan?.mult ?? 1) * (env.global?.horda ?? 1) * (env.retoHorda ?? 1)));
      if (!c.horda.extra) n = Math.round(n * (env.refuerzoHorda?.(c.horda.oleada, n) ?? 1));
      const pedida = c.horda.extra; c.horda.extra = undefined;
      const grande = hordaGrande(c.horda.oleada, era), fuera = EJS.hordaPropia(plan?.imperio), cuantos = (k: number) => k + (fuera ? 0 : AS.deMas(AS.planAsedio(fuerza, era, k)));
      if (!pedida) while (n > 2 && cuantos(n) > topeTam(c.horda.ultTam)) n--; // las invasiones y las provocadas vienen como vengan
      if (!pedida) c.horda.ultTam = cuantos(n);
      // v0.99.246: antes de salir, la horda mira tu ejército y tus defensas, y recuerda cómo le fue la última vez
      const mem = (c.ia ??= IA.nuevaMemoria());
      IA.observarEjercito(mem, c.unidades.filter((u) => u.bando === 'rey' && u.vida > 0).map((u) => ({ distancia: !!DEFU[u.tipo].distancia, montada: NECESITA_CRIADERO.has(u.tipo), maquina: MAQUINAS.has(u.tipo) })));
      IA.observarTorres(mem, env.torres.length, n);
      if (!sirveSalida(prep, ciudad, puertaC!, transitable)) Object.assign(prep, buscarSalida(ciudad, puertaC!, IA.ANGULO_LADO[prep.lado], 1.4, transitable) ?? {}); // en estos minutos se ha tapado ese sitio
      const { x: sx, y: sy } = prep; mem.ultimoLado = IA.ladoDe(sx - ciudad.x, sy - ciudad.y); mem.saqueo = false; // el lado de verdad, no el que querían
      const aprendido = IA.lecciones(mem); if (deGolpe && prep.flojo) aprendido.push(`atacan por el ${IA.NOMBRE_LADO[prep.lado]}, tu lado más flojo`);
      const notaIA = aprendido.length ? ` 🧠 Tus espías avisan: han aprendido de ti y ${aprendido.join('; ')}.` : '';
      if (EJS.hordaPropia(plan?.imperio)) {
        c.horda.quien = `el ejército de ${plan!.texto.replace(/ \([^)]*\)$/, '')}`.replace(' de el ', ' del ');
        // v0.99.123: si la manda un imperio o reino con ejército propio, la horda son SUS soldados
        const tipos = EJS.tropa(plan!.imperio, n), aguante = vidaHorda(fuerza, 1, grande), m0 = EJS.escalaEra(era); // v0.99.531: `vidaHorda` es solo vida; dentro de `mult` les subía también el golpe (a los clanes no) y tiraban 28 edificios en 90 s
        for (const t of tipos) crear(c, t, 'horda', sx + (Math.random() - 0.5) * 4, sy + (Math.random() - 0.5) * 4, { horda: true, imperio: plan!.imperio, mult: m0, aguante });
        const cuenta: Record<string, number> = {}; for (const t of tipos) cuenta[DEFU[t].nombre] = (cuenta[DEFU[t].nombre] ?? 0) + 1;
        sucesos.push({ tipo: 'horda', imperio: plan!.imperio, texto: `${grande ? '¡La gran horda! ' : ''}¡Te ataca un ejército! Lo manda: ${plan!.texto}. Vienen ${Object.entries(cuenta).map(([k, v]) => `${v} ${v > 1 ? HO.plural(k.toLowerCase()) : k.toLowerCase()}`).join(', ')}.`, desde: { x: sx, y: sy } });
        sucesos[sucesos.length - 1].texto += notaIA; // v0.99.246
        c.horda.inicial = c.unidades.filter((x) => x.horda && x.vida > 0).length; c.horda.desbandada = false; // v0.99.247
      } else {
        // v0.99.4: cada horda la trae un clan (hordas.ts), con su caudillo y su habilidad; si la manda un imperio, lo contrata él
        const ph = HO.planHorda(fuerza, era, n, Math.random, c.horda.clan, IA.pesosPapel(mem));
        c.horda.clan = HO.siguienteClan(era, Math.random); c.horda.quien = `el clan ${ph.clan.nombre}`;
        for (const vi of ph.variantes) {
          const v = HO.VARIANTES[vi];
          crear(c, v.papel.base, 'horda', sx + (Math.random() - 0.5) * 3, sy + (Math.random() - 0.5) * 3, { horda: true, var: vi, imperio: plan?.imperio, mult: v.papel.vida * vidaHorda(fuerza, era, grande) });
        }
        // v0.99.8: especialistas de asedio: escaladores, transportes voladores con tropas dentro y voladores
        const pa = AS.planAsedio(fuerza, era, n), ci = HO.CLANES.indexOf(ph.clan), m0 = vidaHorda(fuerza, era, grande);
        const tropa = ph.variantes.filter((vi) => HO.VARIANTES[vi].papel.id !== 'caudillo');
        for (let i = 0; i < pa.escaladores; i++) crear(c, 'escalador', 'horda', sx + (Math.random() - 0.5) * 3, sy + (Math.random() - 0.5) * 3, { horda: true, var: ci * HO.PAPELES.length, imperio: plan?.imperio, mult: m0 });
        for (let i = 0; i < pa.arietes; i++) crear(c, 'ariete_saurio', 'horda', sx + (Math.random() - 0.5) * 3, sy + (Math.random() - 0.5) * 3, { horda: true, var: ci * HO.PAPELES.length, imperio: plan?.imperio, mult: m0 });
        for (let i = 0; i < pa.torres; i++) crear(c, 'torre_asedio', 'horda', sx + (Math.random() - 0.5) * 3, sy + (Math.random() - 0.5) * 3, { horda: true, var: ci * HO.PAPELES.length, imperio: plan?.imperio, mult: m0 });
        pa.transportes.forEach((t, i) => {
          const pasaje = Array.from({ length: t.carga }, (_, k) => tropa[(i * 3 + k) % Math.max(1, tropa.length)] ?? ci * HO.PAPELES.length);
          crear(c, t.tipo, 'horda', sx + (Math.random() - 0.5) * 4, sy + (Math.random() - 0.5) * 4, { horda: true, imperio: plan?.imperio, mult: m0, pasaje });
        });
        for (const v of pa.voladores) for (let i = 0; i < v.n; i++) crear(c, v.tipo, 'horda', sx + (Math.random() - 0.5) * 4, sy + (Math.random() - 0.5) * 4, { horda: true, imperio: plan?.imperio, aguante: m0 });
        const extra = [pa.arietes ? `${pa.arietes} ariete${pa.arietes > 1 ? 's' : ''}` : '', pa.torres ? `${pa.torres} torre${pa.torres > 1 ? 's' : ''} de asedio` : '', pa.escaladores ? `${pa.escaladores} escalador${pa.escaladores > 1 ? 'es' : ''} con escalas` : '', pa.transportes.length ? `${pa.transportes.length} ${DEFU[pa.transportes[0].tipo].nombre.toLowerCase()}${pa.transportes.length > 1 ? 's' : ''} con tropas dentro` : '', pa.voladores.length ? `${pa.voladores[0].n} ${DEFU[pa.voladores[0].tipo].nombre.toLowerCase()}${pa.voladores[0].n > 1 ? 's' : ''} por el aire` : ''].filter(Boolean);
        const jefe = HO.VARIANTES[ph.variantes[0]].papel.id === 'caudillo';
        const quien = plan?.texto ? `¡El clan ${ph.clan.nombre} ataca, enviado por ${plan.texto}!` : `¡El clan ${ph.clan.nombre} ataca!`;
        sucesos.push({ tipo: 'horda', clan: ph.clan.id, imperio: plan?.imperio, texto: `${grande ? '¡La gran horda! ' : ''}${quien} 💡 Contra ellos: ${ph.clan.contra}.${jefe ? ` Los guía ${ph.caudillo}.` : ''} Vienen ${HO.resumen(ph)}${extra.length ? `, y además ${extra.join(', ')}` : ''}. ⚠ ${ph.clan.texto.charAt(0).toUpperCase() + ph.clan.texto.slice(1)}.`, desde: { x: sx, y: sy } });
        sucesos[sucesos.length - 1].texto += notaIA; // v0.99.246
        c.horda.inicial = c.unidades.filter((x) => x.horda && x.vida > 0).length; c.horda.desbandada = false; // v0.99.247
      }
    }
  }

  // v0.99.246: los enemigos se fijan en si tu Rey pelea en primera fila (mientras hay horda)
  if (ciudad && reyVivo && c.ia) { let hay = false, cerca = false; for (const u of c.unidades) if (u.horda && u.vida > 0) { hay = true; if (dist(u, rey) < 6) { cerca = true; break; } } if (hay) IA.notarRey(c.ia, cerca, dt); }
  // v0.99.247: datos de grupo para la IA (ia.ts): quién apunta a quién, la marcha de la horda, su caudillo, manadas atacadas
  const atacantes = new Map<number, number>(), manadaHerida = new Set<string>();
  let hordaVivos = 0, caudilloVivo = false, sumaD = 0;
  for (const u of c.unidades) {
    if (u.vida <= 0) continue;
    if (u.apunta !== undefined) atacantes.set(u.apunta, (atacantes.get(u.apunta) ?? 0) + 1);
    if (u.horda) { hordaVivos++; if (ciudad) sumaD += dist(u, ciudad); if (u.var !== undefined && HO.variante(u.var)?.papel.id === 'caudillo') caudilloVivo = true; }
    if (u.bando === 'salvaje' && (u.nido || u.zona) && u.vida < vidaMax(u) * 0.98) manadaHerida.add(String(u.nido ?? u.zona));
  }
  const centroD = hordaVivos ? sumaD / hordaVivos : 0;
  if (ciudad && !c.horda.desbandada && IA.seDesbanda(hordaVivos, c.horda.inicial ?? 0, caudilloVivo)) {
    c.horda.desbandada = true; let n = 0;
    for (const u of c.unidades) if (u.horda && u.vida > 0 && IA.huyeHerido(u.vida / vidaMax(u))) { u.huye = true; n++; }
    if (n) sucesos.push({ tipo: 'aviso', texto: `🏳 ¡Sin su caudillo y diezmada, la horda se desbanda! ${n > 1 ? `${n} enemigos heridos huyen` : 'Un enemigo herido huye'}.` });
  }
  // --- unidades ---
  // quién sigue al Rey con cabeza propia (mandoSoldado.ts), quién defiende la aldea y quién está apostado donde le han dicho
  // v0.99.522 (U038): con el enemigo encima, los soldados que están en la ciudad la defienden solos, esté o no el Rey
  const alarma = !!ciudad && c.unidades.some((u) => esInvasorDeCasa(u) && dist(u, ciudad) < ciudad.radio + 14);
  defensores = new WeakSet(alarma ? c.unidades.filter((u) => u.bando === 'rey' && dist(u, ciudad!) < ciudad!.radio + 14) : []);
  const mente = menteDe(c, rey), agr = mente.a, grupo = mente.g, sinReglas = !!c.navegando;
  // v0.99.529: si ya golpean el castillo (o los del asedio final están a sus puertas), los de cerca acuden: los apostados y los del Cuerpo de guardia lo veían caer desde su puesto, y con él se acaba la partida. Al acabar vuelven a su sitio
  for (const [id, t] of mente.derriban) if (t < agr.t) mente.derriban.delete(id);
  const derriba = (e: Unidad) => mente.derriban.has(e.id) || (!!e.asedioFinal && dist(e, ciudad!) < IA.A_LAS_PUERTAS);
  const apuro = !!ciudad && !sinReglas && c.unidades.some((e) => e.vida > 0 && e.bando !== 'rey' && derriba(e));
  const acude = (u: Unidad) => apuro && !u.capa && Math.min(dist(u, ciudad!), u.orden && !u.esc ? dist(u.orden, ciudad!) : Infinity) < (u.guardiaDe !== undefined ? IA.ACUDE_GUARDIA : IA.A_LAS_PUERTAS + 6), enPuesto = (u: Unidad) => !!u.orden && !u.esc && !acude(u);
  // v0.99.532: y si lo que tiran son edificios cerca de un puesto, va un grupo en proporción; el castillo, primero
  if (mente.arrasan.size || mente.barrio.size) {
    for (const [id, a] of mente.arrasan) if (a.t < agr.t) mente.arrasan.delete(id);
    if ((mente.barrioT -= dt) <= 0) { mente.barrioT = 0.5; const de = new Map(c.unidades.map((u) => [u.id, u]));
      const alPuesto = c.unidades.filter((e) => e.vida > 0 && !e.huye && hostiles('rey', e) && !mente.arrasan.has(e.id)), libre = (u: Unidad) => !alPuesto.some((e) => dist(e, u.orden!) < IA.PUESTO_VISTO); // con enemigos junto a su puesto no se va: si no, dos tirando una casa servían de señuelo
      mente.barrio = IA.quienAcude([...mente.arrasan].flatMap(([id, a]) => { const e = de.get(id); return e && e.vida > 0 && !e.huye ? [{ x: a.x, y: a.y, f: fuerzaDe(e) }] : []; }),
        c.unidades.flatMap((u) => (u.bando === 'rey' && u.vida > 0 && enPuesto(u) && !u.capa && u.foco === undefined && !u.retira && !MAQUINAS.has(u.tipo) && !esBarco(u.tipo) && !sinReglas && libre(u) ? [{ id: u.id, x: u.orden!.x, y: u.orden!.y, f: fuerzaDe(u), ya: mente.barrio.has(u.id), guardia: u.guardiaDe !== undefined }] : [])));
    }
  }
  /** dónde tiene que estar ahora el apostado: en su puesto o donde tiran edificios */
  const sitioDe = (u: Unidad) => (enPuesto(u) && mente.barrio.get(u.id)) || u.orden!, alBarrio = (u: Unidad) => mente.barrio.has(u.id) && enPuesto(u);
  const defiende = !!ciudad && (c.orden === 'defender' || alarma), enCasa = (u: Unidad) => !!ciudad && ((c.orden === 'defender' && !u.esc) || (alarma && dist(u, ciudad) < ciudad.radio + 14)), puestoDe = (u: Unidad): PA.Puesto => (enPuesto(u) ? 'apostado' : enCasa(u) || acude(u) ? 'defiende' : 'sigue');
  const tranquilos: { x: number; y: number; r: number }[] = [];
  { // la pelea de verdad (los que atacan) y los que están cerca pero no han hecho nada
    const enem = c.unidades.filter((e) => e.bando !== 'rey' && e.vida > 0 && (!e.dormido || e.vida < vidaMax(e))); PA.mirar(agr, enem, dt);
    let fx = 0, fy = 0, n = 0, v: Unidad | null = null, dv = 10; grupo.abiertos = false;
    for (const e of enem) {
      if (Math.abs(e.x - rey.x) > 18 || Math.abs(e.y - rey.y) > 18 || !hostiles('rey', e)) continue;
      if (PA.agresor(agr, e) || PA.invasor(e)) { fx += e.x - rey.x; fy += e.y - rey.y; n++; if (esJefeU(e)) grupo.abiertos = true; continue; }
      const de = dist(e, rey); if (de < 15) tranquilos.push({ x: e.x, y: e.y, r: (e.bando !== 'salvaje' ? 7 : DEFU[e.tipo].vuela ? 5.5 : 4) + 0.7 });
      if (de < dv) { v = e; dv = de; }
    }
    if (tranquilos.length > 8) { tranquilos.sort((p, q) => dist(p, rey) - dist(q, rey)); tranquilos.length = 8; }
    const suyos = c.unidades.filter((u) => u.bando === 'rey' && u.vida > 0);
    MS.mirarAlRey(grupo, rey, suyos.map((u) => ({ s: u, tirador: !!DEFU[u.tipo].distancia, cuerpo: cuerpoDe(u.tipo), sigue: puestoDe(u) === 'sigue' })), n && Math.hypot(fx, fy) > 0.5 ? { x: fx / n, y: fy / n } : null, v ? { x: v.x, y: v.y } : null, dt);
  }
  if (estr && reyVivo && (c.rey.tajo || agr.asalto > agr.t)) { const q = estr.cerca(rey.x, rey.y, ATR.SIGUE); agr.asalto = ATR.asalto(agr.asalto, agr.t, !!c.rey.tajo, q ? dist(q, rey) : Infinity); } // el Rey ha desenvainado ante la ciudad enemiga: al asalto, mientras siga allí (H113)
  const mojado = (x: number, y: number) => !!env.tipoEn && env.tipoEn(x, y) === T.RIO && !env.hielo && !esVado(x, y) && !env.puente?.(x, y);
  const arrima = (x: number, y: number) => { for (const t of tranquilos) if (Math.abs(x - t.x) < t.r && Math.abs(y - t.y) < t.r && Math.hypot(x - t.x, y - t.y) < t.r) return true; return false; };
  const suelo: MS.Suelo = { pisa: pisaRey, seco: (x, y) => pisaRey(x, y) && !arrima(x, y) && !mojado(x, y), puente: env.puente, tapa: ladoPantalla.tapa }, aire0: MS.Suelo = { pisa: vuelo, seco: (x, y) => vuelo(x, y) && !arrima(x, y), tapa: ladoPantalla.tapa };
  const velRey: PA.Rey = { x: rey.x, y: rey.y, vx: grupo.vx, vy: grupo.vy, vivo: reyVivo };
  const slots = new Map<number, { x: number; y: number }>();
  { // v0.99.246: los que defienden la aldea (y la flota), en formación por clase (ia.ts): cuerpo a cuerpo delante, hacia el peligro; tiradores detrás
    let deRey = c.unidades.filter((u) => u.bando === 'rey' && !u.orden && (sinReglas || puestoDe(u) === 'defiende'));
    if (deRey.length) {
      const base = defiende ? frenteCastillo(ciudad!, 2.5) : rey;
      let fx = 0, fy = 0, nf = 0;
      for (const e of c.unidades) if (e.vida > 0 && e.bando !== 'rey' && hostiles('rey', e) && Math.abs(e.x - base.x) < 18 && Math.abs(e.y - base.y) < 18 && (sinReglas || e.bando !== 'salvaje' || PA.agresor(agr, e))) { fx += e.x - base.x; fy += e.y - base.y; nf++; }
      if (defiende && !sinReglas && !nf && env.guardia) { const m = env.guardia(deRey.filter((u) => !MAQUINAS.has(u.tipo)).map((u) => u.id)); for (const [k, p] of m) slots.set(k, p); if (m.size) deRey = deRey.filter((u) => !m.has(u.id)); } // v0.99.525: rondas por las calles
      if (defiende && !sinReglas && !nf && env.plaza?.length) { // v0.99.525: sin peligro a la puerta, forman en la plaza de armas y no tapan las calles
        const id = (l: Unidad[]) => l.map((u) => u.id), m = PLZ.repartir(env.plaza, id(deRey.filter((u) => !DEFU[u.tipo].distancia)), id(deRey.filter((u) => DEFU[u.tipo].distancia)), c.unidades.flatMap((u) => (u.bando === 'rey' && u.orden && !u.esc ? [u.orden] : [])));
        for (const [k, p] of m) slots.set(k, p); deRey = deRey.filter((u) => !m.has(u.id));
      }
      const cuerpo = deRey.filter((u) => !DEFU[u.tipo].distancia), lejos = deRey.filter((u) => DEFU[u.tipo].distancia);
      const fm = IA.formacion(cuerpo.length, lejos.length, base, nf && Math.hypot(fx, fy) > 0.5 ? { x: fx / nf, y: fy / nf } : null);
      cuerpo.forEach((u, i) => slots.set(u.id, fm.cuerpo[i]));
      lejos.forEach((u, i) => slots.set(u.id, fm.dist[i]));
    }
  }
  const nidoDe = (u: Unidad) => nidos.find((n) => n.clave === u.nido) ?? null;

  // v0.99.49: reposo. Las bestias de nidos y zonas y los guardias de campamento que nadie ve y que no tienen a nadie
  // cerca (ni el Rey ni sus tropas) se quedan quietos sin pensar: no buscan objetivo ni ruta. Se despiertan solos.
  const deReyTodas = c.unidades.filter((u) => u.bando === 'rey' && u.vida > 0);
  const enReposo = (u: Unidad) => {
    if (u.zona === 'maz:dentro') { if (!u.despierto && u.vida < vidaMax(u)) u.despierto = true; return !u.despierto; } // v0.99.410: las criaturas de una mazmorra duermen hasta que ven al Rey (mazmorraViva.ts)
    if (!(u.nido || u.zona || u.campamento) || u.zona === 'migra' || u.horda || u.vida < vidaMax(u) || dist(u, rey) < DESPIERTA) return false;
    if (env.visto?.(u.x, u.y)) return false;
    for (const r of deReyTodas) if (dist(u, r) < DESPIERTA) return false;
    return true;
  };
  // v0.99.382: las unidades ordenadas de oeste a este, para mirar solo las de una franja
  const porX = c.unidades.filter((u) => u.vida > 0).sort((p, q) => p.x - q.x), xs = Float64Array.from(porX, (u) => u.x);
  const desdeX = (x: number) => { let a = 0, b = xs.length; while (a < b) { const m = (a + b) >> 1; if (xs[m] < x) a = m + 1; else b = m; } return a; };
  const barcosRey = c.navegando && reyVivo ? c.unidades.filter((q) => q.bando === 'rey' && q.vida > 0 && esBarco(q.tipo)) : null;
  // dónde se cura un defensor malherido con el Rey fuera: en su puesto o delante del castillo; con la horda encima, apartado de ella
  let focoH: { x: number; y: number } | null = null;
  if (alarma) { let x = 0, y = 0, n = 0; for (const e of porX) if (esInvasorDeCasa(e) && dist(e, ciudad!) < 30) { x += e.x; y += e.y; n++; } if (n) focoH = { x: x / n, y: y / n }; }
  const refugioDe = (u: Unidad, puesto: boolean) => {
    const q = puesto ? u.orden! : frenteCastillo(ciudad!, 2.5); if (!focoH || dist(q, focoH) > 14) return q;
    const m = Math.max(0.1, dist(u, focoH)); return { x: focoH.x + ((u.x - focoH.x) / m) * 16, y: focoH.y + ((u.y - focoH.y) / m) * 16 };
  };
  for (const u of c.unidades) {
    if (u.vida <= 0) continue;
    u.dormido = enReposo(u);
    if (u.dormido) { u.cd = Math.max(0, u.cd - dt); continue; }
    const d = DEFU[u.tipo];
    u.cd -= dt;
    u.golpe = Math.max(0, u.golpe - dt);
    if (u.frio) u.frio = Math.max(0, u.frio - dt);
    if (u.arde) { herir(u, (u.ardeDps ?? 0) * dt, sucesos); u.arde = Math.max(0, u.arde - dt); if (!u.arde) u.ardeDps = 0; } // v0.99.65: sangrado, quemadura, veneno
    if (u.aturde) { u.aturde = Math.max(0, u.aturde - dt); if (u.aturde > 0) continue; } // aturdido: ni se mueve ni ataca
    if (u.var !== undefined) { // v0.99.4: habilidades de los clanes de la horda
      const v = HO.variante(u.var), rg = HO.regeneracion(v, vidaMax(u)), cu = HO.curaAliados(v);
      if (rg) u.vida = Math.min(vidaMax(u), u.vida + rg * dt);
      if (cu) for (const o of c.unidades) if (o !== u && o.horda && o.vida > 0 && o.vida < vidaMax(o) && dist(o, u) < 3) o.vida = Math.min(vidaMax(o), o.vida + cu * dt);
    }
    // bestia agotada: quieta hasta que se recupera (o la capturan)
    if (u.agotada! > 0) {
      u.agotada! -= dt;
      if (u.agotada! <= 0 && (dist(u, rey) > LEJOS_REMATE || !!noDomable?.(u)) && c.unidades.some((o) => o.bando === 'rey' && o.vida > 0 && dist(o, u) < 6)) { u.agotada = 0; u.vida = 0; continue; } // v0.99.525: sin el Rey delante para capturarla, la remata la tropa (antes se recuperaba una y otra vez). v0.99.536 (H122): y con él delante, si todavía no puede domarla
      if (u.agotada! <= 0) { u.agotada = 0; u.vida = vidaMax(u) * 0.5; u.calma = 20; }
      continue;
    }
    if (u.calma! > 0) u.calma! -= dt;
    // v0.42: el ingeniero repara la máquina más dañada que tenga cerca (y mientras repara no pelea)
    if (u.tipo === 'ingeniero' && u.bando === 'rey') {
      let peor: Unidad | null = null;
      for (const m of c.unidades) if (m.bando === 'rey' && MAQUINAS.has(m.tipo) && m.vida > 0 && m.vida < vidaMax(m) && dist(u, m) < 3.5 && (!peor || m.vida / vidaMax(m) < peor.vida / vidaMax(peor))) peor = m;
      if (peor) { peor.vida = Math.min(vidaMax(peor), peor.vida + REPARA_POR_S * dt); u.golpe = 0.1; u.flip = aIzquierda(peor.x - u.x, peor.y - u.y); continue; }
    }
    // v0.99.8: transportes voladores: van derechos al castillo por encima de todo y, al llegar, sueltan a los suyos
    if (u.pasaje) {
      if (!ciudad) { u.vida = 0; u.fuera = true; continue; }
      const { x: tx0, y: ty0 } = frenteCastillo(ciudad, 4.5), dentroC = (x: number, y: number) => enCastillo(ciudad, x, y); // H100: delante de la puerta, no en el patio cerrado
      mover(u, tx0, ty0, d.vel * RITMO * (u.frio ? 0.55 : 1), dt, vuelo);
      u.flip = aIzquierda(tx0 - u.x, ty0 - u.y); u.paso += dt * 2;
      if (dist(u, { x: tx0, y: ty0 }) < AS.ATERRIZA) {
        const pts = AS.bajada(...(dentroC(u.x, u.y) ? [tx0, ty0] as const : [u.x, u.y] as const), u.pasaje.length, (x, y) => pisaEnemigo(x, y) && !dentroC(x, y));
        u.pasaje.forEach((vi, i) => { const v = HO.VARIANTES[vi]; crear(c, v.papel.base, 'horda', pts[i][0], pts[i][1], { horda: true, var: vi, imperio: u.imperio, mult: (u.mult ?? 1) * v.papel.vida }); });
        sucesos.push({ tipo: 'aviso', texto: `🎈 ¡Un${/^Aeronave/.test(d.nombre) ? 'a' : ''} ${d.nombre.toLowerCase()} ha aterrizado dentro de tu ciudad y suelta ${u.pasaje.length} enemigos! Derríbalos antes con torres y tiradores.`, desde: { x: u.x, y: u.y } });
        u.pasaje = []; u.vida = 0; u.fuera = true;
      }
      continue;
    }
    // v0.99.8: un escalador subido a su escala no hace otra cosa hasta llegar arriba (y es un blanco fácil)
    if (u.trepa !== undefined && u.trepa > 0) {
      u.trepa -= dt; u.paso += dt * 2;
      if (u.trepa <= 0) { if (u.trepaA) { u.x = u.trepaA[0]; u.y = u.trepaA[1]; if (u.tipo === 'torre_asedio') for (let k = 0; k < AS.CARGA_TORRE; k++) crear(c, 'escalador', 'horda', u.x + (k - 1) * 0.7, u.y + 0.5, { horda: true, var: u.var, imperio: u.imperio, mult: u.mult }); } u.trepa = undefined; u.trepaA = undefined; u.ruta = undefined; u.atasco = 0; }
      continue;
    }
    // objetivo
    let obj: Unidad | 'rey' | null = null, dObj = Infinity, pz: { x: number; y: number } | null = null;
    // orden táctica de ataque: va a por ese enemigo esté donde esté (si ya no existe, se olvida la orden)
    const foco = u.foco !== undefined ? c.unidades.find((e) => e.id === u.foco && e.vida > 0) : undefined;
    if (u.foco !== undefined && !foco) { delete u.foco; if (u.orden) u.orden = { x: u.x, y: u.y }; }
    const aggro = u.bando === 'rey' ? (alarma && puestoDe(u) === 'defiende' ? ciudad!.radio + 12 : u.tipo === 'lagarto_explorador' ? 12 : 8) : u.tipo === 'pirata' || u.tipo === 'fragata_pirata' || u.tipo === 'kraken' || u.tipo === 'leviatan' || u.tipo === 'dragon_ancestral' || BE.esBarcoEnemigo(u.tipo) ? 18 : u.campamento ? (u.tipo === 'pirata_tierra' || u.tipo === 'capitan_pirata' ? 11 : 7) : u.zona?.startsWith('asalto') ? 18 : u.zona === 'maz:dentro' ? 13 : u.bando === 'salvaje' ? (u.calma! > 0 ? 0 : d.vuela ? 5.5 : 4) : 5; // v0.99.348: los asaltadores van a por el Rey desde lejos
    // v0.99.246: cada unidad PUNTÚA a sus posibles objetivos y elige el mejor (ia.ts), en vez de ir siempre al más cercano
    const papelU = u.var !== undefined ? HO.variante(u.var)?.papel.id : undefined, mem = c.ia;
    const aggroU = aggro + (u.bando === 'salvaje' && (u.nido || u.zona) && manadaHerida.has(String(u.nido ?? u.zona)) ? IA.ALERTA_MANADA : 0); // v0.99.247: la manada defiende a los suyos
    const yo: IA.InfoAtacante = { bando: u.bando === 'rey' ? 'rey' : 'enemigo', distancia: !!d.distancia, papel: papelU, aggro: aggroU };
    let pObj = -Infinity;
    const reparto = barcosRey && u.bando !== 'rey' && d.vuela ? BR.blancoDe(u.id, barcosRey.length) : -1; // C002: cada barco enemigo tiene su blanco en la flota
    // v0.99.382 (rendimiento): solo se miran las que caen en su franja del mapa, y quien ya tiene un objetivo que vale no vuelve a elegir hasta 0,1 s después
    const vis = ultimaMirada.get(u), previo = vis && (vis.t += dt) < 0.1 ? vis.e : null;
    const reglas = u.bando === 'rey' && !sinReglas, puesto = reglas ? puestoDe(u) : 'apostado', harto = reglas ? mente.harto.get(u) : undefined;
    // U037: a quien está en lo alto de la muralla solo le llega quien dispara, vuela o trepa; y desde arriba, sin arco, no se pega a los de abajo
    const llegaArriba = u.bando === 'rey' || !!d.distancia || d.vuela || u.tipo === 'escalador' || u.tipo === 'trepatejados' || u.tipo === 'torre_asedio';
    // v0.99.529: en el asedio final esperan cerca del castillo: salían todos a 38 casillas detrás de la escolta y el Rey Saurio llegaba solo, con 33 soldados vivos corriendo detrás. A quien les pega o tienen al lado, sí
    const lejosLinea = (e: Unidad) => !!e.asedioFinal && puesto === 'defiende' && reglas && dist(e, ciudad!) > IA.LINEA_ASEDIO && dist(u, e) > d.alcance + 1 && !PA.socorro(agr, e, u);
    // v0.99.532: el que deja su puesto por el castillo va a por los que lo golpean, no a por los del barrio de al lado (salvo que los tenga encima)
    const porCastillo = reglas && apuro && !!u.orden && !u.esc && acude(u);
    const vale = (e: Unidad) => !(e.capa && !llegaArriba) && (!reglas || (!lejosLinea(e) && !(porCastillo && !derriba(e) && dist(u, e) > d.alcance + 3) && PA.permiso(agr, e, puesto, velRey, ciudad, u) && !(harto && harto.deja === e.id && harto.hasta > agr.t && dist(u, e) > d.alcance + 0.3)));
    const sigue = !!previo && !foco && hostiles(u.bando, previo) && dist(u, previo) < aggroU && vale(previo);
    if (sigue) { obj = previo; dObj = dist(u, previo!); pObj = vis!.p; }
    if (!sigue && aggroU > 0) for (let q = desdeX(u.x - aggroU - 1), fin = u.x + aggroU + 1; q < porX.length && xs[q] <= fin; q++) {
      const e = porX[q], ey = e.y - u.y;
      if (ey >= aggroU || -ey >= aggroU || !hostiles(u.bando, e)) continue; // primero lo barato: por alto ya no llega
      const de = dist(u, e);
      if (de >= aggroU || !vale(e)) continue;
      const de2 = DEFU[e.tipo];
      const p = (d.distancia ? IA.bonoFoco((atacantes.get(e.id) ?? 0) - (u.apunta === e.id ? 1 : 0)) : reglas && !esJefeU(e) ? MS.reparto((atacantes.get(e.id) ?? 0) - (u.apunta === e.id ? 1 : 0)) : 0) + IA.puntuar(yo, { dist: de, vida: e.vida / vidaMax(e), distancia: !!de2.distancia, montada: NECESITA_CRIADERO.has(e.tipo), maquina: MAQUINAS.has(e.tipo), juntoRey: u.bando === 'rey' && reyVivo && dist(e, rey) < 3, papel: e.var !== undefined ? HO.variante(e.var)?.papel.id : undefined }, mem);
      const pr = reparto > 0 && barcosRey![reparto - 1] === e ? p + BR.PREFIERE : p;
      if (pr > pObj) { obj = e; dObj = de; pObj = pr; }
    }
    // ir contra uno mucho más fuerte, de uno en uno, es un suicidio: espera al Rey y a los demás
    if (!sigue && obj && puesto === 'sigue' && !foco && dObj > Math.min(d.alcance, 1.6) + 0.6) {
      const o = obj as Unidad; let fe = 0, fa = reyVivo && dist(rey, u) < 7 ? PA.fuerza(c.rey.vida, REY.ataque + c.reyExtra.ataque, REY.cd) : 0;
      for (let q = desdeX(Math.min(o.x, u.x) - 7), fin = Math.max(o.x, u.x) + 7; q < porX.length && xs[q] <= fin; q++) { const v = porX[q]; if (v.vida <= 0) continue; if (v.bando === 'rey') { if (dist(v, u) < 7) fa += fuerzaDe(v); } else if (dist(v, o) < 5 && hostiles('rey', v)) fe += fuerzaDe(v); }
      if (PA.suicidio(fe, fa) && !(reyVivo && dist(rey, o) < 3.5)) obj = null;
    }
    if (!sigue) { if (obj) ultimaMirada.set(u, { t: 0, e: obj, p: pObj }); else if (vis) ultimaMirada.delete(u); }
    if (foco) { obj = foco; dObj = dist(u, foco); pObj = Infinity; }
    if (u.bando !== 'rey' && reyVivo && !(rey.capa && !llegaArriba)) {
      const dr = dist(u, rey);
      if (dr < aggroU && IA.puntuar(yo, { dist: dr, vida: c.rey.vida / vidaRey(c), distancia: false, montada: false, maquina: false, juntoRey: false, esRey: true }, mem) + (reparto === 0 ? BR.PREFIERE : 0) > pObj) { obj = 'rey'; dObj = dr; }
    }
    // v0.99.529: si ya golpean el castillo (o en el asedio final están a sus puertas) nadie se queda mirando: ni por ir acompañados, ni por la moral, ni por las heridas (el Rey Saurio pasaba entero entre soldados quietos)
    const ultima = reglas && apuro && !!obj && obj !== 'rey' && derriba(obj) && acude(u);
    // v0.99.246: no perseguir a uno que se mete entre muchos más enemigos de los amigos que tienes al lado
    if (u.bando === 'rey' && obj && obj !== 'rey' && !foco && !ultima && dObj > d.alcance + 3) {
      let enem = 0, amig = 0;
      const izq = Math.min(obj.x, u.x) - 4, der = Math.max(obj.x, u.x) + 4;
      for (let q = desdeX(izq); q < porX.length && xs[q] <= der; q++) { const v = porX[q]; if (v.vida <= 0) continue; if (hostiles('rey', v) && dist(v, obj) < 3) enem++; else if (v.bando === 'rey' && v !== u && dist(v, u) < 3) amig++; }
      if (!IA.persecucionSegura(enem, amig)) obj = null;
    }
    // correa: no alejarse demasiado de su sitio
    const ancla = u.bando === 'rey' && enPuesto(u) ? sitioDe(u) : u.bando === 'rey' ? (enCasa(u) || acude(u) ? ciudad! : rey) : u.campamento ? campAncla(u, camps) : u.nido ? nidoDe(u) : u.zona ? u.casa ?? null : null;
    const correa = u.bando === 'rey' && enPuesto(u) ? (alBarrio(u) ? IA.CORREA_BARRIO : 5) : u.bando === 'rey' ? (enCasa(u) || acude(u) ? ciudad!.radio + (alarma ? 14 : 2) : 14) : u.zona?.startsWith('asalto') || u.zona === 'maz:dentro' ? 30 : u.nido || u.zona ? 11 : 16;
    // …pero al atacante que está pegando a los tuyos desde fuera se le contesta: antes daban la vuelta en el borde y él seguía ahí para siempre
    const contesta = u.bando === 'rey' && (!u.orden || u.esc) && obj && obj !== 'rey' && obj.horda && obj.apunta !== undefined ? 8 : 0;
    // H101: y a la bestia que pega a un soldado, también con el Rey lejos: su correa es entonces el sitio del golpe
    let auxilio = reglas && !foco && obj && obj !== 'rey' && agr.pegan.size ? PA.socorro(agr, obj, u) : null;
    if (auxilio) {
      let q = mente.aux.get(u); if (!q || q.t < agr.t) mente.aux.set(u, (q = { x: u.x, y: u.y, t: 0 }));
      if (PA.sinArrastre(u, q, puesto, ancla ? dist(u, ancla) : 0, correa)) q.t = agr.t + PA.SOCORRO_S; else { auxilio = null; if (dObj > d.alcance + 0.3) obj = null; } // sin sitio al que tirar de él: solo a quien tenga encima
    }
    if (ancla && obj && !foco && !auxilio && dist(u, ancla) > correa + contesta && !(u.bando === 'rey' && alBarrio(u) && dObj < d.alcance + 1)) obj = null; // de camino al barrio, solo a quien tenga encima
    // un atacante no se queda disparando desde el mismo sitio sin fin: pasado un rato, avanza unos segundos hacia el castillo
    if (u.horda && ciudad) {
      if ((u.empuja ?? 0) > 0) { u.empuja! -= dt; obj = null; }
      else if (!obj) u.plantado = 0;
      else if ((u.plantado = (u.plantado ?? 0) + dt) > PLANTADO_MAX) { u.plantado = 0; u.empuja = 5; }
    }
    // moral por los suelos: los heridos se retiran junto al Rey
    // v0.99.529: el que defiende la ciudad, con el Rey fuera, se retira a su puesto o junto al castillo y se cura allí: se iba andando a buscar al Rey a miles de casillas
    const refugio = reglas && puesto !== 'sigue' && ciudad && dist(rey, ciudad) > ciudad.radio ? refugioDe(u, enPuesto(u)) : rey;
    let retirada = u.bando === 'rey' && reyVivo && moral < MORAL_HUIDA && u.vida < vidaMax(u) * 0.5;
    // v0.99.246: el herido grave se retira detrás del Rey y se recupera allí; vuelve cuando está a más de la mitad
    if (u.bando === 'rey' && reyVivo && !foco && !MAQUINAS.has(u.tipo)) {
      let cerca = 0; for (let q = desdeX(u.x - 6); q < porX.length && xs[q] <= u.x + 6; q++) { const v = porX[q]; if (v.vida > 0 && hostiles('rey', v) && dist(v, u) < 5) { cerca++; break; } }
      u.retira = IA.debeRetirarse(u.vida / vidaMax(u), cerca, !!u.retira) || undefined;
      if (u.retira) { retirada = true; if (!cerca && dist(u, refugio) < 4) u.vida = Math.min(vidaMax(u), u.vida + vidaMax(u) * IA.CURA_RETIRADO * dt); }
    }
    // C025: ya no hay más atrás: si el enemigo llega hasta el Rey y lo tiene encima, el herido se defiende
    if (retirada && obj && obj !== 'rey' && (dist(u, refugio) < 4 || auxilio) && dObj < Math.max(d.alcance, IA.ACORRALADO)) retirada = false;
    // con el Rey en casa, el herido de una horda normal sí se retira junto a él: allí se cura y vuelve (mandarlo a pelear lo mataba y el castillo recibía más); con el Rey lejos no tiene a dónde ir
    if (retirada && reglas && acude(u) && ((ultima && !!(obj as Unidad).asedioFinal) || dist(rey, ciudad!) > IA.A_LAS_PUERTAS + 6)) retirada = false;
    if (retirada) obj = null;
    // v0.99.247: la bestia malherida huye unos segundos (la legendaria no); la horda desbandada se va
    if (u.bando === 'salvaje' && !u.huida && IA.huyeBestia(u.vida / vidaMax(u), (u.rareza ?? 0) >= B.LEGENDARIA || !!u.nombre) && obj) u.huida = IA.HUIDA_BESTIA;
    let escapa: { x: number; y: number } | null = null;
    if (u.huida) { u.huida = Math.max(0, u.huida - dt); if (obj) { const o = obj === 'rey' ? rey : obj; escapa = { x: u.x + (u.x - o.x) * 3, y: u.y + (u.y - o.y) * 3 }; } obj = null; if (!u.huida && u.vida < vidaMax(u) * 0.25) u.vida = vidaMax(u) * 0.25; }
    if (u.horda && ciudad && seCansa(u, dt, obj ? undefined : dist(u, ciudad))) { if (!u.huye) cansados.n++; u.vida = 0; u.fuera = true; continue; } // un rezagado atascado no deja la ciudad en alarma para siempre
    if (u.huye && ciudad) { obj = null; escapa = { x: u.x + (u.x - ciudad.x), y: u.y + (u.y - ciudad.y) }; if (dist(u, ciudad) > ciudad.radio + 28) { u.vida = 0; u.fuera = true; continue; } }
    if (reglas && !foco && !d.distancia) { // ni persigue sin fin: lejos del Rey, a los pocos segundos lo deja
      if (!obj || obj === 'rey' || dObj <= d.alcance + 0.3 || auxilio || puesto === 'apostado') { if (harto) harto.t = 0; }
      else { const h = harto ?? { id: 0, t: 0, deja: 0, hasta: 0 }; if (!harto) mente.harto.set(u, h); if (h.id !== obj.id) { h.id = obj.id; h.t = 0; } if ((h.t += dt) > MS.SE_HARTA && dist(u, ancla ?? rey) > MS.LEJOS_REY) { h.deja = obj.id; h.hasta = agr.t + MS.OLVIDA; h.t = 0; obj = null; } }
    }
    if (u.bando !== 'rey') u.tras = (!!obj && (obj === 'rey' || dist(obj, rey) < 14)) || undefined;
    if (u.bando !== 'rey' && obj && (obj === 'rey' || obj.bando === 'rey')) PA.seMete(agr, u); // va a por el Rey o a por uno de los suyos
    u.apunta = obj && obj !== 'rey' ? obj.id : undefined; // fuego concentrado (lo leen los demás el siguiente fotograma)
    // v0.99.249: JEFES CON MUCHOS ATAQUES: preparan un ataque especial (avisado en el suelo) y lo sueltan
    if (!escapa && (u.jcast || obj) && esJefeU(u)) {
      const vf = u.vida / vidaMax(u), fam = AJ.familiaDe(u.tipo, papelU);
      if (!u.furia && AJ.enFuria(vf)) { u.furia = true; sucesos.push({ tipo: 'aviso', texto: `¡${u.nombre ?? DEFU[u.tipo].nombre} entra en FURIA: ataca mucho más a menudo!`, desde: { x: u.x, y: u.y } }); }
      if (u.jcast) {
        u.jcast.t -= dt; u.golpe = 0.1;
        if (u.jcast.t > 0) continue; // quieto mientras lo prepara: es el momento de esquivar o de pegarle
        const at = AJ.ATAQUES[u.jcast.id], zs = u.jcast.zs, dmg = d.ataque * (u.mult ?? 1) * at.mult * (u.arma ? AE.multArma(u.arma) : 1);
        u.jcast = undefined;
        if (at.forma === 'propio') {
          if (at === AJ.ATAQUES.curar) u.vida = Math.min(vidaMax(u), u.vida + vidaMax(u) * AJ.CURA);
          else if (at === AJ.ATAQUES.refuerzos) for (let k = 0; k < AJ.REFUERZOS; k++) { const a = (k / AJ.REFUERZOS) * Math.PI * 2; crear(c, SECUAZ[fam], u.bando, u.x + Math.cos(a) * 1.5, u.y + Math.sin(a) * 1.2, { horda: u.horda, campamento: u.campamento, imperio: u.imperio, mult: Math.max(0.6, (u.mult ?? 1) * 0.4) }); }
          else for (const v of c.unidades) if (v !== u && v.vida > 0 && v.bando === u.bando && dist(v, u) < at.radio) v.vida = Math.min(vidaMax(v), v.vida + vidaMax(v) * 0.15); // rugido: anima y cura a los suyos
        } else {
          if (reyVivo && AJ.dentro(zs, rey.x, rey.y)) herirRey(c, dmg, sucesos, at.efecto === 'arde' ? 'fuego' as AG.TipoDano : AG.tipoDanoDe(u.tipo, false), u);
          for (const v of c.unidades) if (v.vida > 0 && hostiles(u.bando, v) && AJ.dentro(zs, v.x, v.y)) {
            herir(v, dmg, sucesos, false, u.tipo);
            if (at.efecto === 'aturde') v.aturde = Math.max(v.aturde ?? 0, 1.2);
            else if (at.efecto === 'arde' || at.efecto === 'veneno') { v.arde = 4; v.ardeDps = Math.max(v.ardeDps ?? 0, dmg * 0.12); }
            else if (at.efecto === 'empuja') { const dd = dist(v, u) || 1, nx = v.x + ((v.x - u.x) / dd) * 1.5, ny = v.y + ((v.y - u.y) / dd) * 1.5; if (transitable(nx, ny)) { v.x = nx; v.y = ny; } }
          }
          const fin = zs[zs.length - 1];
          if ((at === AJ.ATAQUES.embestida || at === AJ.ATAQUES.salto) && fin && transitable(fin.x, fin.y)) { u.x = fin.x; u.y = fin.y; }
          sucesos.push({ tipo: 'golpe', texto: '', desde: { x: u.x, y: u.y } });
        }
        continue;
      }
      u.jcd = (u.jcd ?? 2.5) - dt;
      if (u.jcd <= 0 && obj) {
        const o = obj === 'rey' ? rey : obj, id = AJ.elegir(fam, dObj, vf, u.jusados ?? [], u.jult, Math.random);
        u.jcd = AJ.esperaEspecial(vf);
        if (id) {
          const at = AJ.ATAQUES[id], zs = AJ.zonas(id, u, o, Math.random);
          u.jcast = { id, t: at.aviso, zs }; u.jult = id; if (at.unaVez) (u.jusados ??= []).push(id);
          (c.marcas ??= []).push({ zs, t: at.aviso, dur: at.aviso, nombre: at.nombre, x: u.x, y: u.y });
          u.flip = aIzquierda(o.x - u.x, o.y - u.y);
          continue;
        }
      }
    }
    if (u.bando !== 'rey' && (u.campamento || u.nido || u.zona) && !obj && ancla && dist(u, ancla) > 3) u.vida = Math.min(vidaMax(u), u.vida + dt * 4);

    let tx: number, ty: number, lento = 1, mando = false; // mando: lo mueve su propia cabeza (mandoSoldado.ts)
    // v0.99.246: el tirador al que se le echa encima uno cuerpo a cuerpo da unos pasos atrás antes de volver a disparar
    // v0.99.247: también los tiradores enemigos, y el chamán enemigo se queda siempre detrás de los suyos
    const cuerpoObj = obj === 'rey' || (!!obj && !DEFU[obj.tipo].distancia);
    if (u.aparta !== undefined && u.aparta <= 0 && (u.aparta += dt) >= 0) delete u.aparta; // ya ha recuperado el aliento
    if (escapa) { tx = escapa.x; ty = escapa.y; u.flip = aIzquierda(tx - u.x, ty - u.y); }
    else if (obj && !(u.aparta !== undefined && u.aparta <= 0) && ((cuerpoObj && IA.debeApartarse(d.alcance, dObj) && u.cd > 0 && (u.bando === 'rey' || !!u.horda)) || (papelU === 'chaman' && dObj < IA.DIST_CHAMAN))) {
      const o = obj === 'rey' ? rey : obj, k = 2 / Math.max(0.3, dObj);
      tx = u.x + (u.x - o.x) * k; ty = u.y + (u.y - o.y) * k; u.flip = aIzquierda(o.x - u.x, o.y - u.y);
      if (u.bando !== 'rey') { u.aparta = (u.aparta ?? IA.APARTA_S) - dt; if (u.aparta <= 0) u.aparta = -IA.APARTA_S; }
    } else if (obj) {
      const o = obj === 'rey' ? rey : obj; if (u.amago !== undefined && obj !== 'rey') u.amago = undefined;
      // a las bestias grandes se las alcanza antes (son más anchas)
      const alc = d.alcance + (obj !== 'rey' && (obj.tipo === 'triceratops' || obj.tipo === 'iguana') ? 0.45 : 0);
      if (u.amago !== undefined && dObj > alc + 0.5) { u.amago = undefined; u.cd = Math.max(u.cd, 0.5); u.golpe = 0.15; } // el Rey se ha apartado: golpea al aire
      if ((dObj <= alc && !(u.capa && !d.distancia)) || u.amago !== undefined) {
        tx = u.x; ty = u.y;
        if (u.cd <= 0 && obj === 'rey' && env.amago && !d.distancia && (u.amago = (u.amago ?? env.amago) - dt) > 0) { /* levanta el arma */ }
        else if (u.cd <= 0) {
          u.cd = d.cd; u.amago = undefined;
          u.golpe = 0.15;
          let dmg = danio(u, obj === 'rey' ? 'rey' : obj.tipo, obj === 'rey' ? undefined : obj.bando);
          { const e = CD.especialDe(u.tipo); if (e) { const t0 = env.tipoEn?.(Math.floor(u.x), Math.floor(u.y)); dmg *= CD.factorEspecial(e, u, env.ahora, obj === 'rey' ? 1 : obj.vida / vidaMax(obj), dist(u, rey), t0 === T.RIO || t0 === T.CIENAGA); } } // v0.99.69
          if (d.distancia && dObj < CUERPO_A_CUERPO) dmg *= TIRO_CERCA; // v0.99.459: con el enemigo encima se dispara peor
          if (u.arma) dmg *= AE.multArma(u.arma); // v0.99.76: el arma del caudillo o del jefe
          if (env.nivelEn) dmg *= factorTerreno(env.nivelEn(u.x, u.y) + (u.capa ? 1 : 0), env.nivelEn(o.x, o.y) + ((o as { capa?: number }).capa ? 1 : 0), !!d.distancia, env.tipoEn?.(Math.floor(o.x), Math.floor(o.y)));
          if (u.bando === 'rey') dmg *= factorMoral(moral) * factorSuministro(c.suministro) * (reyVivo && dist(u, rey) < DIST_MANDO ? 1.08 : 1);
          if (u.bando === 'rey' || obj === 'rey' || obj.bando === 'rey') enCombate = true;
          if (d.distancia) { c.proyectiles.push({ x: u.x, y: u.y - 0.5, tx: o.x, ty: o.y - 0.5, t: 0, dur: dObj / 12, lanza: u.tipo === 'lanzador', veneno: u.tipo === 'basilisco', de: u.tipo }); if (u.tipo in DEF_VEH_Z5) sucesos.push({ tipo: 'golpe', texto: '', desde: { x: u.x, y: u.y }, quien: u.tipo }); }
          else sucesos.push({ tipo: 'golpe', texto: '', desde: { x: u.x, y: u.y }, arma: u.arma || undefined, quien: u.tipo });
          if (obj === 'rey') { const v0 = c.rey.vida; herirRey(c, dmg, sucesos, u.arma ? AE.danoArma(u.arma) : AG.tipoDanoDe(u.tipo, !!d.distancia), u); if (golpeAlRey && c.rey.vida < v0 && c.rey.muerto <= 0) golpeAlRey(u, v0 - c.rey.vida); if (espinasRey && !d.distancia) herir(u, dmg * espinasRey, sucesos); } // v0.99.65: resistencias y púas
          else {
            herir(obj, dmg, sucesos, !!d.distancia, u.tipo); if (obj.bando === 'rey' && u.bando !== 'rey') PA.haPegado(agr, u, obj); // H101
            { const ar = CD.especialDe(u.tipo)?.area; if (ar) for (const v of c.unidades) if (v !== obj && v.vida > 0 && hostiles(u.bando, v) && dist(v, obj) < CD.AREA_RADIO) herir(v, dmg * ar, sucesos, !!d.distancia, u.tipo); } // v0.99.69: salpica
            if (obj.bando === 'rey' && u.var !== undefined) { const fr = HO.helada(HO.variante(u.var)); if (fr) obj.frio = fr; }
            if (obj.vida <= 0 && u.bando === 'rey' && obj.bando !== 'rey') {
              const r0 = rangoDe(u);
              u.xp = (u.xp ?? 0) + 1;
              if (rangoDe(u) > r0) {
                u.vida = Math.min(vidaMax(u), u.vida + vidaMax(u) * 0.25);
                if (c.batalla) c.batalla.ascensos++;
                sucesos.push({ tipo: 'ascenso', texto: `⭐ Tu ${DEFU[u.tipo].nombre.toLowerCase()} asciende a ${RANGOS[rangoDe(u)]}`, desde: { x: u.x, y: u.y } });
              }
            }
          }
        }
      } else { tx = o.x; ty = o.y; }
      u.flip = aIzquierda(o.x - u.x, o.y - u.y);
    } else if (u.bando === 'rey' && estr && !retirada && (puesto !== 'sigue' || (agr.asalto > agr.t && dist(u, rey) < ATR.CON_REY)) && (!u.orden || u.esc || dist(u, u.orden) < 4) && (pz = estr.cerca(u.x, u.y, d.distancia ? 9 : 7)) && (!ancla || dist(pz, ancla) < correa + 6)) {
      // v0.99.194: sin enemigos a mano, tus tropas derriban la ciudad (murallas, torres, casas…); las de asedio, mucho más
      const de = dist(u, pz);
      if (de <= d.alcance + 0.9) {
        tx = u.x; ty = u.y; u.flip = aIzquierda(pz.x - u.x, pz.y - u.y);
        if (u.cd <= 0) {
          u.cd = d.cd; u.golpe = 0.15; enCombate = true;
          estr.golpear(pz.x, pz.y, d.ataque * (u.mult ?? 1) * bonoRey * (d.asedio ?? 1) ** 2 * (u.bando === 'rey' ? factorMoral(moral) : 1));
          if (d.distancia) c.proyectiles.push({ x: u.x, y: u.y - 0.5, tx: pz.x, ty: pz.y - 0.8, t: 0, dur: de / 12, lanza: u.tipo === 'lanzador', de: u.tipo });
          else sucesos.push({ tipo: 'golpe', texto: '', desde: { x: u.x, y: u.y } });
        }
      } else { tx = pz.x; ty = pz.y; }
    } else if (retirada) {
      if (refugio === rey) { tx = rey.x; ty = rey.y + 1; mando = reglas; } else { tx = refugio.x; ty = refugio.y; }
    } else if (reglas && puesto === 'sigue') {
      tx = rey.x; ty = rey.y; mando = true;
      const tr = estr && d.distancia && u.cd <= 0 && agr.t - (agr.tiran ?? -99) < ATR.TIRAN_S ? ATR.torreATiro(estr.torres, u, d.alcance) : null; // H113: devuelve el tiro a la torre, sin salir de la formación
      if (tr) { u.cd = d.cd; u.golpe = 0.15; enCombate = true; estr!.golpear(tr.x, tr.y, d.ataque * (u.mult ?? 1) * bonoRey * (d.asedio ?? 1) ** 2 * factorMoral(moral)); c.proyectiles.push({ x: u.x, y: u.y - 0.5, tx: tr.x, ty: tr.y - 0.8, t: 0, dur: dist(u, tr) / 12, lanza: false, de: u.tipo }); }
    } else if (u.bando === 'rey' && u.orden) {
      { const s = sitioDe(u); tx = s.x; ty = s.y; }
    } else if (u.bando === 'rey') {
      const s = slots.get(u.id)!;
      tx = s.x; ty = s.y;
    } else if (u.tipo === 'polilla' && u.horda && env.farolas?.length) {
      // v0.99.19: la luz la atrae: vuela a la farola más cercana y la quema
      let f = env.farolas[0], df = Infinity;
      for (const g of env.farolas) { const dg = (g.x - u.x) ** 2 + (g.y - u.y) ** 2; if (dg < df) { df = dg; f = g; } }
      tx = f.x; ty = f.y;
      if (df < 1.44) { sucesos.push({ tipo: 'farola-quemada', texto: '', clave: String(f.id), desde: { x: f.x, y: f.y } }); u.vida = 0; u.fuera = true; continue; }
    } else if (u.tipo === 'rata_sombra' && u.horda && ciudad) {
      // v0.99.295: las ratas no saquean y huyen: se quedan correteando por la ciudad (main.ts les hace comerse la comida)
      if (!u.rumbo || u.rumbo.t <= 0 || dist(u, u.rumbo) < 0.4) { const a = Math.random() * Math.PI * 2, r = Math.random() * Math.max(2, ciudad.radio * 0.7); u.rumbo = { x: ciudad.x + Math.cos(a) * r, y: ciudad.y + Math.sin(a) * r, t: 2 + Math.random() * 3 }; }
      u.rumbo.t -= dt; tx = u.rumbo.x; ty = u.rumbo.y;
    } else if (u.horda && ciudad) {
      tx = puertaC!.x; ty = puertaC!.y;
      // v0.99.247: los rápidos rodean por un lado; el resto marcha en bloque (el que se adelanta espera a los suyos)
      const dc = dist(u, ciudad);
      if ((papelU === 'rastreador' || papelU === 'jinete') && u.flanco !== null && dc > ciudad.radio + 2) {
        u.flanco ??= IA.puntoFlanco(ciudad, u, u.id % 2 ? 1 : -1); u.flancoT = (u.flancoT ?? 0) + dt;
        if (dist(u, u.flanco) < 2.5 || u.flancoT > IA.FLANCO_S || !transitable(u.flanco.x, u.flanco.y)) u.flanco = null; // v0.99.537: unos raptores daban vueltas sin fin a un punto al que no se llegaba y la batalla no acababa
        else { tx = u.flanco.x; ty = u.flanco.y; }
      } else if (dc > ciudad.radio + 4 && IA.debeEsperar(dc, centroD)) lento = 0.35;
      // v0.99.522 (U039): no vienen a robar: la mitad arrasa las casas que pilla y la otra mitad va derecha al castillo; quien llega lo golpea hasta tirarlo
      const deCasa = !u.asedioFinal && !u.nocturno && !u.nombre, muro = env.casa && deCasa && dc < ciudad.radio + 6 ? env.casa.blanco(u.x, u.y, u.id % 2 === 0) : null;
      if (muro) {
        const dm = dist(u, muro);
        if (dm > Math.min(d.alcance, 4) + 0.35) { tx = muro.x; ty = muro.y; lento = 1; }
        else {
          tx = u.x; ty = u.y; u.flip = aIzquierda(muro.x - u.x, muro.y - u.y);
          if (u.cd <= 0) {
            u.cd = d.cd; u.golpe = 0.15; enCombate = true;
            if (muro.id === 'castillo') mente.derriban.set(u.id, agr.t + IA.DERRIBA_S); else mente.arrasan.set(u.id, { x: u.x, y: u.y, t: agr.t + IA.DERRIBA_S });
            if (muro.id === 'castillo' && !u.entro) { u.entro = true; const vh = HO.variante(u.var); if (c.ia) c.ia.saqueo = true; sucesos.push({ tipo: 'saqueo', texto: vh?.clan.hab === 'incendia' ? '¡Los saurios de la Ceniza golpean tu castillo y prenden fuego a la ciudad!' : '¡El enemigo golpea tu castillo! Si cae, pierdes el reino.', fraccion: 0, imperio: u.imperio, fuego: vh?.clan.hab === 'incendia' }); }
            env.casa!.golpear(muro.id, danio(u, 'rey') * (d.asedio ?? 1) ** 2, muro.x, muro.y);
            if (d.distancia) c.proyectiles.push({ x: u.x, y: u.y - 0.5, tx: muro.x, ty: muro.y - 0.6, t: 0, dur: dm / 12, lanza: u.tipo === 'lanzador', de: u.tipo });
            else sucesos.push({ tipo: 'golpe', texto: '', desde: { x: u.x, y: u.y }, arma: u.arma || undefined, quien: u.tipo });
          }
        }
      } else if (dist(u, ciudad) < 2.5) {
        // los que no vienen a derribar (jefes con nombre, asedio final, criaturas de la noche): llegan y se van
        if (c.ia) c.ia.saqueo = true; // v0.99.246: la horda recuerda por dónde le salió bien
        const vh = HO.variante(u.var);
        sucesos.push({ tipo: 'saqueo', texto: vh?.clan.hab === 'incendia' ? '🔥 ¡Los saurios de la Ceniza prenden fuego a la ciudad!' : '¡El enemigo ha llegado a tu castillo!', fraccion: 0, imperio: u.imperio, fuego: vh?.clan.hab === 'incendia' });
        u.vida = 0; u.fuera = true;
        continue;
      }
    } else if ((u.nido || u.zona) && ancla) {
      // deambular alrededor del nido
      if (!u.rumbo || u.rumbo.t <= 0 || dist(u, u.rumbo) < 0.3 || dist(ancla, u) > 8) {
        const a = Math.random() * Math.PI * 2, r = 1.5 + Math.random() * 4.5;
        u.rumbo = { x: ancla.x + Math.cos(a) * r, y: ancla.y + Math.sin(a) * r * 0.8, t: 2 + Math.random() * 5 };
      }
      u.rumbo.t -= dt;
      tx = u.rumbo.x; ty = u.rumbo.y; lento = 0.35;
    } else if (ancla) { tx = ancla.x; ty = ancla.y; } else { tx = u.x; ty = u.y; }
    const corriendo = !obj && u.bando === 'rey' && dist(u, { x: tx, y: ty }) > 6 ? 1.6 : 1;
    const vuelaLibre = d.vuela && (u.bando === 'rey' || !!u.horda); // v0.99.8: los voladores de la horda también pasan por encima de murallas y fosos
    if (u.bando === 'horda' && !d.vuela) for (const f of env.torres) if (f.foso && Math.abs(u.x - f.x) < 2.2 && Math.abs(u.y - f.y) < 2.2) { lento *= 1 - valorEra('foso', f.era ?? 1); break; }
    // v0.60: vadear un río frena mucho (salvo por un vado o un puente)
    if (!d.vuela && !CD.especialDe(u.tipo)?.anfibio && env.tipoEn && env.tipoEn(u.x, u.y) === T.RIO && !env.hielo && !esVado(u.x, u.y) && !env.puente?.(u.x, u.y)) lento *= 0.4; // v0.99.69: los anfibios, no
    if (u.var !== undefined) lento *= HO.factorVel(HO.variante(u.var));
    if (u.frio) lento *= 0.55; // congelado por la Escarcha
    if (u.fv) lento *= u.fv; // formación
    const enemigoAPie = u.bando !== 'rey' && !d.vuela && !!env.cerrado, d0 = Math.hypot(tx - u.x, ty - u.y);
    const escala = u.tipo === 'escalador' || u.tipo === 'trepatejados' || u.tipo === 'torre_asedio';
    // v0.99.12: los monstruos que temen la luz huyen en cuanto entran en ella (de noche)
    if (u.nocturno && env.noche && env.iluminado?.(u.x, u.y) && NC.TEMEN_LUZ.has(u.tipo)) { u.vida = 0; u.fuera = true; sucesos.push({ tipo: 'espantado', texto: '', desde: { x: u.x, y: u.y } }); continue; }
    if (escala && env.tipoEn?.(Math.floor(u.x), Math.floor(u.y)) === T.ACANTILADO) lento *= AS.VEL_ACANTILADO; // trepando por la roca
    if (u.bando === 'rey' && env.nieve && u.y < 0) lento *= env.nieve(u); // v0.99.152
    if (u.bando === 'rey') lento *= (arsenalG?.vel ?? 1) * (AS2.enSuTerreno(u.tipo, env.tipoEn?.(Math.floor(u.x), Math.floor(u.y))) ? AS2.BONO_TERRENO.vel : 1); // v0.99.21
    if (ronda && u.bando === 'rey' && !d.vuela && !MAQUINAS.has(u.tipo) && (u.capa || !NECESITA_CRIADERO.has(u.tipo))) { // U037: por lo alto de la muralla
      const orden = u.orden && !u.esc ? sitioDe(u) : null, reyArriba = !!rey.capa && !enCasa(u) && !orden && dist(u, rey) < 30;
      const meta = retirada ? null : orden ? (muroEn(ronda.eco, orden.x, orden.y) ? { x: orden.x, y: orden.y, arriba: true } : null)
        : d.distancia && alarma && enCasa(u) && frente ? { x: obj && obj !== 'rey' ? obj.x : frente.x, y: obj && obj !== 'rey' ? obj.y : frente.y, arriba: true, tirador: true }
        : reyArriba && (d.distancia || !obj) ? { x: rey.x, y: rey.y, arriba: true } : null;
      u.capa = ADV.capaEn(ronda.eco, u.capa ?? 0, u.x, u.y) || undefined;
      if (u.capa || meta) {
        const quieto = u.capa === 1 && tx === u.x && ty === u.y && !!meta; // ya tiene a quien disparar
        const s = quieto ? null : ADV.siguiente(ronda.eco, u, meta ?? { x: tx, y: ty, arriba: false }, (x, y) => ocupaArriba.has(x + ',' + y) && ocupaArriba.get(x + ',' + y) !== u.id, ronda.nivel, dt);
        const v0 = d.vel * RITMO * lento * (s && !obj ? 1.4 : 1);
        if (s?.a === 'suelo') { if (moverConRuta(u, s.x, s.y, v0, dt, pisaRey)) u.paso += dt * v0 * 1.25; continue; }
        if (s) {
          const q = Math.hypot(s.x - u.x, s.y - u.y), k = Math.min(1, (v0 * dt) / Math.max(0.001, q)), nx = u.x + (s.x - u.x) * k, ny = u.y + (s.y - u.y) * k, p = ADV.paso(ronda.eco, u.capa ?? 0, u.x, u.y, nx, ny, ronda.nivel);
          if (p === true || (p === null && transitable(nx, ny))) { if (!obj) u.flip = aIzquierda(nx - u.x, ny - u.y); u.x = nx; u.y = ny; u.paso += dt * v0 * 1.25; u.capa = ADV.capaEn(ronda.eco, u.capa ?? (p ? 2 : 0), nx, ny) || undefined; u.ruta = undefined; } else u.ronda = undefined;
          if (u.capa === 1) ocupaArriba.set(Math.floor(s.x) + ',' + Math.floor(s.y), u.id);
        } else if (u.capa) ocupaArriba.set(Math.floor(u.x) + ',' + Math.floor(u.y), u.id);
        if (u.capa || s) continue;
      }
    }
    if (mando) {
      const su = d.vuela ? aire0 : suelo, base = d.vel * RITMO * lento;
      const k = MS.turno(u, grupo, su, { paso: base, forma: u.esc && u.orden ? u.orden : null, retirada, camino: d.vuela ? undefined : (x, y) => pasoRuta(u, x, y, dt, pisaRey, CERCA_SITIO) }, dt);
      if (!k.ruta) u.ruta = undefined;
      if (k.vel > 0.25) u.paso += dt * k.vel * 1.25;
      if (Math.hypot(k.mx, k.my) > 0.05) u.flip = aIzquierda(k.mx, k.my);
      if (estr && !d.vuela && k.parado > 0.8 && agr.asalto > agr.t) { const m = estr.cerca(u.x, u.y, 1.8); if (m) { estr.golpear(m.x, m.y, d.ataque * (u.mult ?? 1) * bonoRey * (d.asedio ?? 1) ** 2 * dt / Math.max(0.5, d.cd)); u.flip = aIzquierda(m.x - u.x, m.y - u.y); u.paso += dt * 3; } }
      continue;
    }
    const anda = vuelaLibre ? mover(u, tx, ty, d.vel * RITMO * corriendo * lento, dt, vuelo) : moverConRuta(u, tx, ty, d.vel * RITMO * corriendo * lento, dt, escala ? pisaEscala : enemigoAPie ? pisaEnemigo : u.bando === 'rey' && !d.vuela ? pisaRey : transitable, u.bando === 'rey' && !obj && !pz && !retirada ? CERCA_SITIO : 0);
    if (anda) u.paso += dt * d.vel * RITMO * 1.25 * lento;
    if (reglas && obj && obj !== 'rey') MS.peleando(u, grupo, d.vuela ? vuelo : pisaRey, obj, d.alcance, dt);
    // v0.68: un enemigo que no se acerca a su objetivo porque un muro le cierra el paso, lo golpea hasta romperlo
    if (enemigoAPie && env.golpearMuro && env.muroCerca && d0 > 1.5) {
      const avance = d0 - Math.hypot(tx - u.x, ty - u.y);
      u.atasco = avance < d.vel * RITMO * lento * dt * 0.25 ? (u.atasco ?? 0) + dt : Math.max(0, (u.atasco ?? 0) - dt * 0.5);
      const m = u.atasco > 0.8 ? env.muroCerca(u.x, u.y) : null;
      if (m && escala) { // v0.99.8: apoya la escala y salta el muro (si al otro lado hay sitio)
        const al = AS.otroLado(u.x, u.y, m[0], m[1], pisaEnemigo);
        const foso = env.torres.some((f) => f.foso && Math.abs(f.x - m[0]) < 3.5 && Math.abs(f.y - m[1]) < 3.5);
        if (al) { u.trepa = AS.tiempoTrepa(foso, env.era ?? 1) * (env.trepaExtra ?? 1) * (u.tipo === 'trepatejados' ? (foso ? 0.6 : 0.25) : u.tipo === 'torre_asedio' ? 0.5 : 1); u.trepaA = al; u.flip = aIzquierda(m[0] + 0.5 - u.x, m[1] + 0.5 - u.y); }
        else env.golpearMuro(m[0], m[1], d.ataque * (u.mult ?? 1) * dt);
      } else if (m) { env.golpearMuro(m[0], m[1], d.ataque * (u.mult ?? 1) * dt * (u.tipo === 'ariete_saurio' ? AS.GOLPE_ARIETE : 1)); u.flip = aIzquierda(m[0] + 0.5 - u.x, m[1] + 0.5 - u.y); u.paso += dt * 3; }
    }
    // v0.99.194: tu tropa atascada contra una muralla enemiga la golpea hasta abrir brecha
    if (u.bando === 'rey' && estr && !d.vuela && d0 > 1.5) {
      const avance = d0 - Math.hypot(tx - u.x, ty - u.y);
      u.atasco = avance < d.vel * RITMO * lento * dt * 0.25 ? (u.atasco ?? 0) + dt : Math.max(0, (u.atasco ?? 0) - dt * 0.5);
      const m = u.atasco > 0.8 ? estr.cerca(u.x, u.y, 1.8) : null;
      if (m) { estr.golpear(m.x, m.y, d.ataque * (u.mult ?? 1) * bonoRey * (d.asedio ?? 1) ** 2 * dt / Math.max(0.5, d.cd)); u.flip = aIzquierda(m.x - u.x, m.y - u.y); u.paso += dt * 3; }
    }
    if (Math.hypot(tx - u.x, ty - u.y) > 0.1 && !obj) u.flip = aIzquierda(tx - u.x, ty - u.y);
  }

  // --- el Rey: ataca solo cuando el jugador da el espadazo (espadazo()); aquí se recupera ---
  if (reyVivo) {
    c.rey.cd -= dt;
    if (c.rey.tajo) c.rey.tajo = Math.max(0, c.rey.tajo - dt);
    const refugio = env.refugios?.some((r) => dist(r, rey) < 4); // v0.50: puestos avanzados
    c.rey.vida = Math.min(vidaRey(c), c.rey.vida + dt * (refugio ? 8 : env.helado ? 0 : 1.2));
  } else c.rey.muerto -= dt;
  for (const s2 of pendientes) sucesos.push(s2);
  pendientes.length = 0;

  // --- captura en curso ---
  if (c.captura) {
    const u = c.unidades.find((x) => x.id === c.captura!.id);
    if (!u || !(u.agotada! > 0) || !reyVivo || dist(u, rey) > DIST_CAPTURA + 0.6) {
      c.captura = null;
      sucesos.push({ tipo: 'aviso', texto: 'Captura interrumpida' });
    } else {
      c.captura.t -= dt;
      if (c.captura.t <= 0) {
        c.captura = null;
        const prob = B.probCaptura(u.tipo as Especie, u.rareza ?? 0, env.bonoCaptura ?? 0, c.fallosCap?.[u.tipo] ?? 0); // v0.48: casa del domador
        if (Math.random() < prob) {
          u.vida = 0; u.capturada = true; if (c.fallosCap) delete c.fallosCap[u.tipo];
          if (u.nido) u.nido = `capturada:${u.nido}`;
          sucesos.push({ tipo: 'captura', texto: '', especie: u.tipo as Especie, rareza: u.rareza ?? 0 });
        } else {
          u.agotada = 0; u.calma = 0; u.vida = vidaMax(u) * 0.5; const n = ((c.fallosCap ??= {})[u.tipo] ?? 0) + 1, sig = Math.round(B.probCaptura(u.tipo as Especie, u.rareza ?? 0, env.bonoCaptura ?? 0, n) * 100); c.fallosCap[u.tipo] = n;
          sucesos.push({ tipo: 'escapa', texto: esHembra(u.tipo) ? `¡La ${DEFU[u.tipo].nombre.toLowerCase()} se ha soltado! Vuelve a debilitarla: ahora está más cansada (${sig} % de capturarla).` : `¡El ${DEFU[u.tipo].nombre.toLowerCase()} se ha soltado! Vuelve a debilitarlo: ahora está más cansado (${sig} % de capturarlo).` });
        }
      }
    }
  }

  // --- v0.99.194: torres de las ciudades enemigas: disparan a tus tropas y al Rey ---
  if (estr) for (const t of estr.torres) {
    const k = 'enemiga:' + t.id, cd = (torreCd.get(k) ?? 0) - dt;
    if (cd > 0) { torreCd.set(k, cd); continue; }
    let mejor: Unidad | null = null, dm = t.alcance;
    for (const e of c.unidades) { if (e.bando !== 'rey' || e.vida <= 0) continue; const de = dist(e, t); if (de < dm) { mejor = e; dm = de; } }
    const alRey = reyVivo && dist(rey, t) < Math.min(dm, t.alcance);
    if (alRey) { herirRey(c, t.dano, sucesos, 'perforante', t); c.proyectiles.push({ x: t.x, y: t.y - 2.4, tx: rey.x, ty: rey.y - 0.5, t: 0, dur: dist(rey, t) / 14, lanza: true, de: 'torre', h: 2.4 }); }
    else if (mejor) { herir(mejor, t.dano, sucesos, true); c.proyectiles.push({ x: t.x, y: t.y - 2.4, tx: mejor.x, ty: mejor.y - 0.5, t: 0, dur: dm / 14, lanza: true, de: 'torre', h: 2.4 }); }
    if (alRey || mejor) agr.tiran = agr.t;
    torreCd.set(k, alRey || mejor ? t.cd : 0.3);
  }
  // --- torres ---
  for (const t of env.torres) {
    const k = t.id ?? `torre${t.x},${t.y}`;
    const cd = (torreCd.get(k) ?? 0) - dt;
    if (cd > 0) { torreCd.set(k, cd); continue; }
    if (t.trampa) {
      // v1.0.0-rc.7: pinchos ocultos: hieren a todos los enemigos a ≤1,8 casillas y tardan 7 s en rearmarse
      const pisan = c.unidades.filter((e) => hostiles('rey', e) && !DEFU[e.tipo].vuela && dist(e, t) < alcanceDefensa('trampa', t.nivel));
      if (pisan.length) {
        sucesos.push({ tipo: 'golpe', texto: 'trampa', desde: { x: t.x, y: t.y } }); for (const o of pisan) herir(o, danoDefensa('trampa', t.nivel, t.era) * bonoRey, sucesos);
        torreCd.set(k, 7);
      } else torreCd.set(k, 0);
      continue;
    }
    if (t.foso) continue; // v0.46: el foso no dispara: frena (ver el movimiento)
    if (t.ballesta) {
      // v0.44: ballesta pesada: mucho alcance y daño a un solo enemigo (el más fuerte a tiro), recarga lenta; mejora con la era
      let obj: Unidad | null = null;
      for (const e of c.unidades) if (hostiles('rey', e) && dist(e, t) < alcanceDefensa('ballesta', t.nivel) && (!obj || vidaMax(e) > vidaMax(obj))) obj = e;
      if (obj) {
        herir(obj, danoDefensa('ballesta', t.nivel, t.era) * bonoRey * (DEFU[obj.tipo].vuela ? antiaereo : 1) * aOscuras(obj), sucesos, true);
        c.proyectiles.push({ x: t.x, y: t.y - 1.6, tx: obj.x, ty: obj.y - 0.5, t: 0, dur: dist(obj, t) / 20, lanza: true, de: 'ballesta', h: 1.6 });
        torreCd.set(k, 3.5);
      } else torreCd.set(k, 0);
      continue;
    }
    const eraT = !t.canon && !t.tesla && !t.id ? t.era ?? 1 : 1; // v1.0.0-rc.9: solo la torre de vigía mejora con la era
    let mejor: Unidad | null = null, dm = alcanceDefensa(t.canon ? 'canon' : 'torre', t.nivel, eraT) + (t.id === 'barco' ? 5 : 0) + (t.alto ? ALCANCE_MESETA : 0); // v0.64: torre en meseta
    for (const e of c.unidades) { if (!hostiles('rey', e)) continue; const de = dist(e, t); if (de < dm) { mejor = e; dm = de; } }
    if (mejor && t.tesla) {
      // rayo que salta a los 3 enemigos más cercanos de la torre
      const objetivos = c.unidades.filter((e) => hostiles('rey', e) && dist(e, t) < alcanceDefensa('tesla', t.nivel)).sort((a, b) => dist(a, t) - dist(b, t)).slice(0, 3);
      let px = t.x, py = t.y - 2.6;
      for (const o of objetivos) {
        herir(o, danoDefensa('tesla', t.nivel, t.era) * bonoRey, sucesos, true);
        c.proyectiles.push({ x: px, y: py, tx: o.x, ty: o.y - 0.5, t: 0, dur: 0.18, rayo: true, de: 'tesla', h: o === objetivos[0] ? 2.6 : 0.5 });
        px = o.x; py = o.y - 0.5;
      }
      torreCd.set(k, 1.8);
    } else if (mejor) {
      herir(mejor, danoDefensa(t.canon ? 'canon' : 'torre', t.nivel, t.canon ? (t.id ? 1 : t.era) : eraT) * bonoRey * (DEFU[mejor.tipo].vuela ? antiaereo : 1) * aOscuras(mejor), sucesos, true);
      c.proyectiles.push({ x: t.x, y: t.y - 2.2, tx: mejor.x, ty: mejor.y - 0.5, t: 0, dur: dm / 14, lanza: !t.canon, de: t.id === 'barco' ? 'barco' : t.canon ? 'canon' : 'torre', h: 2.2 });
      torreCd.set(k, t.canon ? 2.6 : 1.2);
    } else torreCd.set(k, 0);
  }

  // --- separación para que no se apilen ---
  // v0.99.382: ordenadas de oeste a este, cada una solo se compara con las que tiene pegadas (antes, todas con todas)
  const fila = [...c.unidades].sort((p, q) => p.x - q.x);
  for (let i = 0; i < fila.length; i++)
    for (let j = i + 1; j < fila.length; j++) {
      const a = fila[i], b = fila[j]; if (b.x - a.x > 1.6) break; if (a.capa || b.capa) continue;
      const dx = b.x - a.x, dy = b.y - a.y; if (dy >= 1.1 || dy <= -1.1) continue; // ni la mayor separación llega
      const d = Math.hypot(dx, dy), sep = a.tipo === 'triceratops' || b.tipo === 'triceratops' ? 1.1 : 0.75;
      if (d > 0.001 && d < sep) {
        const p = (sep - d) / 2 / d;
        if (transitable(a.x - dx * p, a.y - dy * p)) { a.x -= dx * p; a.y -= dy * p; }
        if (transitable(b.x + dx * p, b.y + dy * p)) { b.x += dx * p; b.y += dy * p; }
      }
    }

  // --- bajas, capturas y campamentos arrasados ---
  // v0.99.4: los del clan del Humo revientan al morir (y pueden arrastrar a otros: por eso va antes de contar las bajas)
  for (const u of c.unidades) {
    if (u.vida > 0 || u.fuera) continue;
    const ex = HO.explosion(HO.variante(u.var), env.era ?? 1);
    if (!ex) continue;
    for (const o of c.unidades) if (o.bando === 'rey' && o.vida > 0 && dist(o, u) < 1.8) o.vida -= ex;
    if (reyVivo && dist(rey, u) < 1.8) herirRey(c, ex, sucesos, 'fuego');
    sucesos.push({ tipo: 'explosion', texto: '', desde: { x: u.x, y: u.y } });
  }
  const muertos = c.unidades.filter((u) => u.vida <= 0);
  // v0.41: moral e informe de la batalla
  if (enCombate && !c.batalla) c.batalla = { rey: reyVivo, inicio: env.ahora, x: rey.x, y: rey.y, vencidos: {}, caidos: {}, calma: 0, ascensos: 0, moralMin: moral };
  for (const u of muertos) {
    if (u.bando === 'rey') { moral -= u.bestia ? 0.05 : 0.07; if (c.batalla) { sumar(c.batalla.caidos, u.tipo); if (u.por) sumar(c.batalla.culpables ??= {}, u.por); } }
    else if (u.bando === 'horda' && !u.fuera) { moral += 0.03; if (c.batalla) { sumar(c.batalla.vencidos, u.tipo); if (u.horda) c.batalla.horda = true; } }
    else if (u.horda && u.fuera && c.batalla) c.batalla.huidos = true;
  }
  if (!enCombate && !muertos.length) moral += Math.sign(MORAL_INICIAL - moral) * Math.min(Math.abs(MORAL_INICIAL - moral), 0.02 * dt);
  moral = Math.max(0, Math.min(1, moral));
  if (moral < 0.25 && moral0 >= 0.25) sucesos.push({ tipo: 'moral', texto: '😟 ¡Tus tropas flaquean! Con la moral tan baja, los heridos se retiran. Lleva al Rey cerca o gana una pelea para animarlas.' });
  else if (moral >= 0.85 && moral0 < 0.85) sucesos.push({ tipo: 'moral', texto: '🔥 ¡La moral de tus tropas está por las nubes! Pegan más fuerte.' });
  c.moral = moral;
  if (c.batalla) {
    c.batalla.moralMin = Math.min(c.batalla.moralMin, moral);
    c.batalla.calma = enCombate || muertos.length ? 0 : c.batalla.calma + dt;
    if (c.batalla.calma > 6 || (!reyVivo && c.batalla.rey !== false)) cerrarBatalla(c, env.ahora, !reyVivo && c.batalla.rey !== false, sucesos); // si ya estaba caído al empezar, el parte lo decide la pelea (H034)
  }
  // v0.99.8: un transporte derribado en el aire se lleva a todos los que iban dentro
  for (const u of muertos) if (u.pasaje?.length && !u.fuera) sucesos.push({ tipo: 'aviso', texto: `🎯 ¡${DEFU[u.tipo].nombre} derribad${/^Aeronave/.test(DEFU[u.tipo].nombre) ? 'a' : 'o'}! Caen con él ${u.pasaje.length} enemigos.`, desde: { x: u.x, y: u.y } });
  if (muertos.length) {
    for (const u of muertos) if (!u.fuera && BE.esJefeMar(u.tipo)) jefesHundidos.add(u.id);
    for (const u of muertos) if (u.fuera) salieron.add(u.id); // v0.99.57: saquearon y huyeron (no son bajas)
    c.unidades = c.unidades.filter((u) => u.vida > 0);
    const xp = muertos.filter((u) => u.bando !== 'rey' && !u.fuera).reduce((a, u) => a + Math.max(1, Math.ceil(DEFU[u.tipo].vida / 30)) * (u.parteXp ?? 1), 0);
    if (xp) sucesos.push({ tipo: 'xp', texto: '', xp: Math.round(xp), bajas: muertos.filter((u) => u.bando !== 'rey' && !u.fuera).length, jefes: muertos.filter((u) => !u.fuera && esJefeU(u) && !JEFES_MUNDO.has(u.tipo)).length, defensa: muertos.filter((u) => u.horda && !u.fuera).length });
    // v0.52: bestias salvajes derrotadas (no las capturadas): dejan trofeos
    for (const u of muertos) if (u.bando === 'salvaje' && !u.capturada && u.tipo in B.DEFE) sucesos.push({ tipo: 'trofeo', texto: '', especie: u.tipo as Especie, rareza: u.rareza ?? 0, desde: { x: u.x, y: u.y } });
    const caidos = muertos.filter((u) => u.bando === 'rey');
    for (const u of caidos.filter((x) => x.bestia)) sucesos.push({ tipo: 'bestia-muere', texto: '', bestia: u.bestia, especie: u.tipo as Especie });
    const soldados = caidos.filter((x) => !x.bestia);
    const helados = soldados.filter((x) => x.helado), enPelea = soldados.length - helados.length; // v0.99.496 (H038): se dice de qué han muerto
    if (helados.length) sucesos.push({ tipo: 'aviso', texto: helados.length === 1 ? `Un soldado (${DEFU[helados[0].tipo].nombre.toLowerCase()}) ha muerto de frío` : `${helados.length} soldados han muerto de frío`, bajas: helados.length });
    if (enPelea) sucesos.push({ tipo: 'aviso', texto: enPelea === 1 ? `Ha caído un ${DEFU[soldados.find((x) => !x.helado)!.tipo].nombre.toLowerCase()}` : `Han caído ${enPelea} soldados`, bajas: enPelea, casa: ciudad ? soldados.filter((x) => !x.helado && dist(x, ciudad) < ciudad.radio + 25).length : 0 });
    for (const clave of new Set(muertos.map((u) => u.campamento).filter(Boolean) as string[])) {
      if (c.unidades.some((u) => u.campamento === clave)) continue;
      if (c.batalla) c.batalla.arrasado = true;
      const k = camps.find((x) => x.clave === clave);
      const ult = muertos.find((u) => u.campamento === clave), desde = ult ? { x: ult.x, y: ult.y } : undefined; // v0.95: ahí cae el cofre
      if (clave.startsWith('campana:')) { c.arrasados[clave] = env.ahora + 100 * 365 * 24 * 3600 * 1000; sucesos.push({ tipo: 'campana', texto: '', clave, desde }); continue; }
      if (clave.startsWith('fortaleza:')) { c.arrasados[clave] = env.ahora + 100 * 365 * 24 * 3600 * 1000; sucesos.push({ tipo: 'fortaleza', texto: '', clave, desde: ult?.fuera ? ult.casa : desde }); continue; }
      if (clave.startsWith('jefe:') || clave.startsWith('ruina:')) {
        c.arrasados[clave] = env.ahora + (clave.startsWith('jefe:') ? 2 : 3) * 60 * 60 * 1000;
        sucesos.push({ tipo: clave.startsWith('jefe:') ? 'jefe' : 'ruina', texto: '', clave, desde });
        continue;
      }
      if (clave.startsWith('pirata:')) {
        const era = env.era ?? 1;
        sucesos.push({ tipo: 'botin', texto: '☠ ¡Barcos piratas hundidos! Botín:', botin: { oro: 120 * era, hierro: 30 * era, madera: 60 } });
        continue;
      }
      if (clave.startsWith('hist:')) { // v0.99.117: campamento de un modo historia (cada oleada tiene su clave)
        c.arrasados[clave] = env.ahora + 100 * 365 * 24 * 3600 * 1000;
        sucesos.push({ tipo: 'historia', texto: '', clave, desde });
        continue;
      }
      if (clave.startsWith('isla:')) {
        c.arrasados[clave] = env.ahora + 45 * 60 * 1000;
        sucesos.push({ tipo: 'isla-vencida', texto: '', clave, desde });
        continue;
      }
      if (clave.startsWith('corsario:')) {
        sucesos.push({ tipo: 'corsarios', texto: '', clave, desde });
        continue;
      }
      if (clave.startsWith('rebelde:')) { // v0.99.176: colonia rebelde reconquistada
        c.arrasados[clave] = env.ahora + 100 * 365 * 24 * 3600 * 1000;
        sucesos.push({ tipo: 'fauna-vencida', texto: '', clave, desde });
        continue;
      }
      if (clave.startsWith('caldera:')) { // v0.99.173: nidos de dragones de caldera (el dragón queda rendido y se captura)
        c.arrasados[clave] = env.ahora + 30 * 60 * 1000;
        sucesos.push({ tipo: 'fauna-vencida', texto: '', clave, desde });
        continue;
      }
      if (clave.startsWith('terr:')) { // v0.99.333: guarnición de un territorio que te quitaron
        c.arrasados[clave] = env.ahora + 10 * 60 * 1000;
        sucesos.push({ tipo: 'fauna-vencida', texto: '', clave, desde });
        continue;
      }
      if (clave.startsWith('saga:')) { c.arrasados[clave] = env.ahora + 10 * 60 * 1000; sucesos.push({ tipo: 'fauna-vencida', texto: '', clave, desde }); continue; } // v0.99.376
      if (clave.startsWith('arcana:')) { // v0.99.332: guaridas del prado de los unicornios y del glaciar rosa (vuelven a llenarse)
        c.arrasados[clave] = env.ahora + (clave.startsWith('arcana:coloso') ? 40 : 15) * 60 * 1000;
        sucesos.push({ tipo: 'fauna-vencida', texto: '', clave, desde });
        continue;
      }
      if (clave.startsWith('princesa:')) { // v0.99.169: jardines y guaridas de los encargos de las princesas del norte
        c.arrasados[clave] = env.ahora + 20 * 60 * 1000;
        sucesos.push({ tipo: 'fauna-vencida', texto: '', clave, desde });
        continue;
      }
      if (clave.startsWith('polar:') || clave.startsWith('leyhielo:')) { // v0.99.151: fauna y jefes legendarios del norte
        c.arrasados[clave] = env.ahora + (clave.startsWith('leyhielo:') ? 90 : 12) * 60 * 1000;
        sucesos.push({ tipo: 'fauna-vencida', texto: '', clave, desde });
        continue;
      }
      if (clave.startsWith('hielo:')) { // v0.99.150: ciudades de los reinos del hielo (Z4)
        c.arrasados[clave] = env.ahora + 25 * 60 * 1000;
        sucesos.push({ tipo: 'reino-saqueado', texto: '', clave, desde });
        continue;
      }
      if (clave.startsWith('reino:')) {
        c.arrasados[clave] = env.ahora + 20 * 60 * 1000;
        sucesos.push({ tipo: 'reino-saqueado', texto: '', clave, desde });
        continue;
      }
      if (clave.startsWith('fauna:')) {
        c.arrasados[clave] = env.ahora + 10 * 60 * 1000;
        sucesos.push({ tipo: 'fauna-vencida', texto: '', clave, desde });
        continue;
      }
      if (clave.startsWith('topo:')) { // v0.99.327: pueblos fortín y capital del Imperio Topo (se quedan conquistados)
        c.arrasados[clave] = env.ahora + 24 * 3600 * 1000;
        sucesos.push({ tipo: 'topo-tomado', texto: '', clave, desde });
        continue;
      }
      if (clave.startsWith('plaza:')) {
        c.arrasados[clave] = env.ahora + 60 * 60 * 1000;
        sucesos.push({ tipo: 'plaza-tomada', texto: '', clave });
        continue;
      }
      if (clave.startsWith('paso:')) {
        c.arrasados[clave] = env.ahora + 30 * 60 * 1000;
        sucesos.push({ tipo: 'paso-tomado', texto: '', clave });
        continue;
      }
      const nivel = k?.nivel ?? 1;
      c.arrasados[clave] = env.ahora + 12 * 60 * 1000 * (env.global?.repoblar ?? 1);
      const carga = (1 + 0.3 * Math.min(3, c.unidades.filter((u) => u.bando === 'rey' && u.tipo === 'triceratops').length)) * (env.global?.botin ?? 1);
      const botin: Partial<Record<Recurso, number>> = {};
      for (const [r, v] of Object.entries(BOTIN[nivel - 1]) as [Recurso, number][]) botin[r] = Math.round(v * carga);
      sucesos.push({ tipo: 'botin', texto: carga > (env.global?.botin ?? 1) ? `¡Campamento saurio arrasado! Tus triceratops cargan más botín:` : `¡Campamento saurio arrasado! Botín:`, botin, desde, rareza: nivel });
    }
    // nido vaciado por capturas: tarda en volver a tener bestias
    for (const clave of new Set(muertos.filter((u) => u.nido?.startsWith('capturada:')).map((u) => u.nido!.slice(10))))
      if (!c.unidades.some((u) => u.nido === clave)) c.arrasados[clave] = env.ahora + B.REPONER_NIDO;
    if (muertos.some(esAtacante) && !c.unidades.some(esAtacante)) sucesos.push({ tipo: 'rechazada', texto: '¡La horda ha sido rechazada!' });
  }

  // --- proyectiles (solo visuales) ---
  for (const p of c.proyectiles) p.t += dt;
  c.proyectiles = c.proyectiles.filter((p) => p.t < p.dur);
  return sucesos;
}

const torreCd = new Map<string, number>();

function campAncla(u: Unidad, camps: Campamento[]) {
  return camps.find((k) => k.clave === u.campamento) ?? u.casa ?? null; // H116: con el Rey lejos, también saben volver a su fortaleza
}

/** Para los avisos: «la hidra», «la llama de llamas», «el raptor». */
export const esHembra = (t: TipoU) => /a$/.test(DEFU[t].nombre.split(' ')[0]);

/** v0.99.500 (H064): quién o qué hirió al Rey por última vez. Sin `quien`, el nombre va ya escrito en `que` (frío, veneno…) */
export interface HeridaRey { que: string; quien?: TipoU; hembra?: boolean }
const heridaDe = (d?: { x: number; y: number }, tipo?: AG.TipoDano): HeridaRey | null => {
  const u = d as Partial<Unidad> | undefined; if (u?.tipo && DEFU[u.tipo]) return { que: u.nombre ?? DEFU[u.tipo].nombre, quien: u.nombre ? undefined : u.tipo, hembra: esHembra(u.tipo) };
  return d ? { que: 'una torre enemiga' } : tipo === 'veneno' ? { que: 'el aire venenoso' } : tipo === 'fuego' ? { que: 'una explosión' } : null;
};
function herirRey(c: Combate, dmg: number, sucesos: Suceso[], tipo: AG.TipoDano = 'filo', desde?: { x: number; y: number }, continuo = false) {
  if (c.rey.muerto > 0 || intocable) return;
  if (c.navegando && c.casco && !continuo && dmg > 0) { // en el mar pegan al barco
    if (c.casco.vida <= 0) return;
    c.casco.vida = Math.max(0, c.casco.vida - dmg);
    if (c.casco.vida <= 0) sucesos.push({ tipo: 'naufragio', texto: '¡Tu barco se hunde!' });
    return;
  }
  if (defensaRey && dmg > 0) { dmg = defensaRey(dmg, desde); if (dmg <= 0) return; }
  if (dmg > 0) c.rey.por = heridaDe(desde, tipo) ?? c.rey.por;
  c.rey.vida -= dmg * reduccionRey * (1 - (resistRey?.[tipo] ?? 0)); // v0.99.65: la armadura para su tipo de daño
  // los golpes retrasan la captura (no la cortan); el daño continuo (miasma) no es un golpe: en cada fotograma la dejaba parada para siempre
  if (c.captura && !continuo) c.captura.t = Math.min(CAPTURA_S, c.captura.t + 0.25);
  if (c.rey.vida <= 0) {
    const queda = alientoRey?.() ?? 0; if (queda > 0) { c.rey.vida = queda; return; }
    c.rey.vida = vidaRey(c);
    c.rey.muerto = 8;
    sucesos.push({ tipo: 'rey-muere', texto: '¡El Rey ha caído! Despertará en su castillo.' });
  }
}

/** Soldado que viene de fuera a cambio solo de oro (no sale de tus vecinos): lo que cuesta entrenarlo y su paga, más caro cuantos más soldados tengas. */
export const precioContrato = (tipo: TipoU, soldados: number) => Math.round(((50 + Object.values(DEFU[tipo].coste ?? {}).reduce((s, n) => s + (n ?? 0), 0)) * (1 + 0.05 * soldados)) / 5) * 5;
export function entrenar(c: Combate, tipo: TipoU) {
  c.cola.push({ tipo, t: DEFU[tipo].entreno ?? 8 });
}

// ---------------- Captura y huevos (los dispara el jugador con E) ----------------
/** Bestia agotada al alcance del Rey (la más cercana). */
export function capturable(c: Combate, rey: { x: number; y: number }): Unidad | null {
  let mejor: Unidad | null = null, dm = DIST_CAPTURA;
  for (const u of c.unidades) if (u.bando === 'salvaje' && u.agotada! > 0 && dist(u, rey) <= dm) { mejor = u; dm = dist(u, rey); }
  return mejor;
}
export function empezarCaptura(c: Combate, rey: { x: number; y: number }): Unidad | null {
  if (c.captura || c.rey.muerto > 0) return null;
  const u = capturable(c, rey);
  if (!u) return null;
  u.agotada = Math.max(u.agotada!, CAPTURA_S + 1);
  c.captura = { id: u.id, t: CAPTURA_S };
  return u;
}
/** Nido al alcance del Rey para coger un huevo. */
export function nidoCercano(nidos: Nido[], rey: { x: number; y: number }) {
  return nidos.find((n) => dist(n, rey) <= DIST_HUEVO) ?? null;
}
/** Intenta coger un huevo. Devuelve null si sale bien o el motivo si no. */
export function cogerHuevo(c: Combate, n: Nido, rey: { x: number; y: number }, ahora: number): string | null {
  if (dist(n, rey) > DIST_HUEVO) return 'Acércate más al nido.';
  if (huevosEn(c, n, ahora) <= 0) return 'Este nido no tiene huevos. Vuelve más tarde.';
  const guardian = c.unidades.find((u) => u.nido === n.clave && !(u.agotada! > 0) && dist(u, n) < 6);
  if (guardian) return `Un ${DEFU[guardian.tipo].nombre.toLowerCase()} guarda el nido: debilítalo antes.`;
  (c.nidos[n.clave] ??= []).push(ahora + B.REPONER_HUEVO);
  c.nidos[n.clave] = c.nidos[n.clave].filter((t) => t > ahora);
  return null;
}

// ---------------- v0.22: piratas ----------------
/** Barcos piratas que salen al encuentro del Rey en alta mar (se tratan como un campamento flotante). */
/** v0.99.17: flota corsaria del Poniente (barcos y fragatas). */
export function crearFlota(c: Combate, x: number, y: number, tipos: TipoU[], clave: string, mult = 1) {
  tipos.forEach((t, i) => crear(c, t, 'horda', x + Math.cos(i * 2.1) * 2.4, y + Math.sin(i * 2.1) * 2.4, { campamento: clave, mult }));
}
export function crearPiratas(c: Combate, x: number, y: number, n: number, clave: string) {
  for (let i = 0; i < n; i++) crear(c, 'pirata', 'horda', x + Math.cos(i * 2.1) * 2, y + Math.sin(i * 2.1) * 2, { campamento: clave });
}

// ---------------- Bestias domadas en el ejército ----------------
export function alistarBestia(c: Combate, b: { id: number; especie: Especie; rareza: number }, x: number, y: number, extra = 1) {
  return crear(c, b.especie, 'rey', x, y, { bestia: b.id, rareza: b.rareza, mult: B.MULT_RAREZA[b.rareza] * extra });
}
export function retirarBestia(c: Combate, id: number) {
  c.unidades = c.unidades.filter((u) => u.bestia !== id);
}

// ---------------- v0.40: órdenes tácticas ----------------
const tropaViva = (u: Unidad) => u.bando === 'rey' && u.vida > 0 && !(u.agotada! > 0);
/** Ids de tus tropas dentro del recuadro (coordenadas del mundo, en cualquier orden). */
export function tropasEnCaja(c: Combate, x0: number, y0: number, x1: number, y1: number): number[] {
  const [ax, bx] = x0 < x1 ? [x0, x1] : [x1, x0], [ay, by] = y0 < y1 ? [y0, y1] : [y1, y0];
  return c.unidades.filter((u) => tropaViva(u) && u.x >= ax && u.x <= bx && u.y >= ay - 0.6 && u.y <= by + 0.6).map((u) => u.id);
}
/** La unidad (tuya o enemiga) más cercana al punto, dentro del radio. */
function masCercana(c: Combate, x: number, y: number, radio: number, vale: (u: Unidad) => boolean): Unidad | null {
  let mejor: Unidad | null = null, dm = radio;
  for (const u of c.unidades) {
    if (!vale(u)) continue;
    const d = Math.hypot(u.x - x, u.y - 0.5 - y); // el punto de clic suele caer en el cuerpo, medio palmo por encima de los pies
    if (d < dm) { dm = d; mejor = u; }
  }
  return mejor;
}
export const tropaEn = (c: Combate, x: number, y: number, radio = 1) => masCercana(c, x, y, radio, tropaViva);
export const enemigoEn = (c: Combate, x: number, y: number, radio = 1.2) => masCercana(c, x, y, radio, (u) => u.vida > 0 && u.bando !== 'rey');
/** Manda esas tropas a un punto: se colocan en formación (filas de hasta 5, separadas 1,2 casillas) y lo defienden. */
export function ordenarMover(c: Combate, ids: number[], x: number, y: number) {
  const tropas = ids.map((id) => c.unidades.find((u) => u.id === id)).filter((u): u is Unidad => !!u && tropaViva(u));
  const porFila = Math.min(5, Math.max(1, Math.ceil(Math.sqrt(tropas.length * 1.6))));
  tropas.forEach((u, i) => {
    const fila = Math.floor(i / porFila), col = i % porFila, enFila = Math.min(porFila, tropas.length - fila * porFila);
    u.orden = { x: x + (col - (enFila - 1) / 2) * 1.2, y: y + fila * 1.2 };
    delete u.foco; delete u.ruta;
  });
  return tropas.length;
}
/** Manda esas tropas a por un enemigo concreto (lo persiguen; al caer, se quedan donde estén). */
export function ordenarAtacar(c: Combate, ids: number[], idEnemigo: number) {
  const e = c.unidades.find((u) => u.id === idEnemigo && u.vida > 0 && u.bando !== 'rey');
  if (!e) return 0;
  let n = 0;
  for (const id of ids) {
    const u = c.unidades.find((t) => t.id === id);
    if (!u || !tropaViva(u)) continue;
    u.foco = e.id; u.orden = { x: e.x, y: e.y }; n++;
  }
  return n;
}
/** Quita las órdenes tácticas (a esas tropas o a todas): vuelven a seguir al Rey o a defender la ciudad. */
export function quitarOrdenes(c: Combate, ids?: number[]) {
  for (const u of c.unidades) if (u.bando === 'rey' && (!ids || ids.includes(u.id))) { delete u.orden; delete u.foco; }
}
