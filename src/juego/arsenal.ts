// v0.99.21: ARSENAL. Muchas tropas nuevas especializadas (genéricas, de bioma, cazamonstruos, de PvP y de mar)
// y armas y armaduras para TODO el ejército (se forjan una vez en el cuartel y se equipan). Lógica pura.
import type { DefU, TipoU, Bando } from './combate';
import { T, BIOMAS_POLARES } from '../mundo/mundo';
import { DEF_HIELO } from './tropasHielo';

export type Especialidad = 'generica' | 'bioma' | 'monstruo' | 'pvp' | 'mar';
export const ESPECIALIDADES: Record<Especialidad, { nombre: string; icono: string; desc: string }> = {
  generica: { nombre: 'Línea', icono: '⚔', desc: 'Tropas de siempre: sirven para todo.' },
  bioma: { nombre: 'Bioma', icono: '🌲', desc: '+35 % de ataque y +20 % de velocidad en su terreno.' },
  monstruo: { nombre: 'Cazamonstruos', icono: '🐉', desc: 'Pegan ×1,6 a los monstruos para los que se entrenan.' },
  pvp: { nombre: 'Asalto (PvP)', icono: '🏰', desc: 'Cuentan mucho más al asaltar ciudades de otros jugadores.' },
  mar: { nombre: 'Mar', icono: '⚓', desc: 'Se entrenan en el Puerto, van a bordo y disparan desde tu barco.' },
};

const NOCTURNOS = ['lamesombras', 'trepatejados', 'cambiapiel', 'acechador', 'polilla', 'bruma'] as TipoU[]
const SAURIOS = ['saqueador', 'lanzador', 'jefe', 'escalador', 'globo_saurio', 'aeronave_saurio'] as TipoU[]
const BESTIAS = ['raptor', 'basilisco', 'iguana', 'triceratops', 'pterodactilo', 'trex'] as TipoU[]
const ARCANOS = ['arcanista', 'golem_cristal', 'archimago', 'espectro_cripta', 'guardian_cripta', 'golem_coral', 'polilla_arcana'] as TipoU[]
const VAPOR = ['fusilero_vapor', 'golem_laton', 'caballero_vapor', 'bombardero_brea', 'legionario_ceniza', 'dirigible_guerra'] as TipoU[]
const PIRATAS = ['pirata', 'fragata_pirata', 'pirata_tierra', 'capitan_pirata', 'marino_bastion', 'canonero_bastion', 'capitan_bastion', 'naufrago'] as TipoU[]
const GIGANTES = ['trex', 'kraken', 'leviatan', 'dragon_ancestral', 'cangrejo_titan', 'acechador', 'triceratops'] as TipoU[]

/** Los grupos de enemigos de `fuerte`, con su nombre (para la Guía del Jugador: «bien contra: piratas»). */
export const GRUPOS_ENEMIGOS: [string, TipoU[]][] = [['monstruos de la noche', NOCTURNOS], ['saurios de las hordas', SAURIOS], ['bestias salvajes', BESTIAS], ['criaturas arcanas', ARCANOS], ['máquinas de los Reinos del Confín', VAPOR], ['piratas', PIRATAS], ['monstruos gigantes', GIGANTES]];

/** Ficha de cada tropa nueva: además de lo de DefU, su especialidad y, si es de bioma, sus terrenos. */
export interface DefNueva extends DefU { esp: Especialidad; terreno?: number[] }
export type TipoNuevo = 'rodelero' | 'alabardero' | 'arcabucero' | 'zapador' | 'guardabosques' | 'cazador_nieve' | 'jinete_dunas' | 'guerrillero_selva' | 'montero' | 'batidor_pantano' | 'coracero_ceniza' | 'cazasombras' | 'rompesaurios' | 'cazabestias' | 'matagigantes' | 'exorcista' | 'desguazador' | 'duelista' | 'guardia_real' | 'asaltador' | 'saboteador' | 'infante_marina' | 'arponero' | 'abordador' | 'artillero_naval';
export const TROPAS_NUEVAS: Record<TipoNuevo, DefNueva> = {
  // --- genéricas ---
  rodelero: { esp: 'generica', nombre: 'Rodelero', desc: 'Escudo redondo y espada corta: aguanta la primera fila.', vida: 95, ataque: 5, alcance: 1.1, vel: 3.9, cd: 1, coste: { comida: 35, madera: 25, piedra: 15 }, entreno: 9, era: 1 },
  alabardero: { esp: 'generica', nombre: 'Alabardero', desc: 'Hacha en una pértiga larga: para a los jinetes y a las bestias de carga.', vida: 70, ataque: 9, alcance: 1.6, vel: 4, cd: 1.2, coste: { comida: 40, madera: 30, hierro: 15 }, entreno: 11, era: 2, fuerte: ['raptor', 'triceratops', 'jinete', 'caballeria_raptor', 'caballero_vapor'] as TipoU[] },
  arcabucero: { esp: 'generica', nombre: 'Arcabucero', desc: 'Pólvora y mecha: lento al recargar, pero atraviesa armaduras.', vida: 44, ataque: 14, alcance: 6.5, vel: 4, cd: 2.2, coste: { comida: 45, hierro: 30, carbon: 10, oro: 20 }, entreno: 13, era: 3, distancia: true },
  zapador: { esp: 'generica', nombre: 'Zapador de vapor', desc: 'Taladro de vapor para minar murallas enemigas.', vida: 90, ataque: 8, alcance: 1.2, vel: 3.6, cd: 1.4, coste: { comida: 40, hierro: 50, laton: 20, oro: 30 }, entreno: 14, era: 4, asedio: 2.2 },
  // --- de bioma ---
  guardabosques: { esp: 'bioma', nombre: 'Guardabosques', desc: 'Arquero de capa verde que dispara entre los árboles.', vida: 34, ataque: 7, alcance: 6.5, vel: 4.6, cd: 1.3, coste: { comida: 30, madera: 40 }, entreno: 10, era: 1, distancia: true, terreno: [T.BOSQUE, T.SELVA, T.TAIGA, T.BOSQUE_ARCANO] },
  cazador_nieve: { esp: 'bioma', nombre: 'Cazador de las nieves', desc: 'Pieles blancas y raquetas: corre sobre la nieve sin hundirse.', vida: 60, ataque: 9, alcance: 1.2, vel: 4.4, cd: 1, coste: { comida: 45, madera: 20, hierro: 15 }, entreno: 11, era: 2, terreno: [T.TUNDRA, T.GLACIAR, T.TAIGA, T.CUMBRE] },
  jinete_dunas: { esp: 'bioma', nombre: 'Jinete de las dunas', desc: 'Monta lagartos del desierto: el calor no le frena.', vida: 75, ataque: 10, alcance: 1.3, vel: 7.2, cd: 0.9, coste: { comida: 60, hierro: 15, oro: 25 }, entreno: 13, era: 2, montura: true, terreno: [T.DESIERTO, T.ARENA, T.SABANA, T.ESTEPA, T.TIERRAS_ROJAS] },
  guerrillero_selva: { esp: 'bioma', nombre: 'Guerrillero de la selva', desc: 'Machete y cerbatana envenenada: aparece entre las lianas.', vida: 48, ataque: 10, alcance: 1.1, vel: 5, cd: 0.9, coste: { comida: 40, madera: 30, oro: 10 }, entreno: 10, era: 2, terreno: [T.SELVA, T.MANGLAR, T.CIENAGA] },
  montero: { esp: 'bioma', nombre: 'Montero de las cumbres', desc: 'Piolet y cuerdas: pelea donde los demás resbalan.', vida: 66, ataque: 9, alcance: 1.2, vel: 4.2, cd: 1, coste: { comida: 40, piedra: 30, hierro: 15 }, entreno: 11, era: 2, terreno: [T.MONTANA, T.COLINA, T.CUMBRE, T.ACANTILADO] },
  batidor_pantano: { esp: 'bioma', nombre: 'Batidor del pantano', desc: 'Zancos y red de juncos: el barro no le atrapa.', vida: 56, ataque: 8, alcance: 1.4, vel: 4.4, cd: 1, coste: { comida: 40, madera: 30 }, entreno: 10, era: 2, terreno: [T.CIENAGA, T.MANGLAR, T.BREA, T.LAGO] },
  coracero_ceniza: { esp: 'bioma', nombre: 'Coracero de ceniza', desc: 'Coraza aislante: respira y lucha en volcanes y yermos de ceniza.', vida: 110, ataque: 13, alcance: 1.2, vel: 3.8, cd: 1.1, coste: { comida: 50, hierro: 40, carbon: 20, oro: 30 }, entreno: 14, era: 3, terreno: [T.VOLCAN, T.CENIZA, T.CHATARRAL, T.TIERRAS_ROJAS] },
  // --- cazamonstruos ---
  cazasombras: { esp: 'monstruo', nombre: 'Cazasombras', desc: 'Farol de aceite y filo de plata: la pesadilla de los monstruos de la noche.', vida: 55, ataque: 8, alcance: 1.2, vel: 4.6, cd: 1, coste: { comida: 40, piedra: 15, oro: 25 }, entreno: 10, era: 1, fuerte: NOCTURNOS },
  rompesaurios: { esp: 'monstruo', nombre: 'Rompesaurios', desc: 'Maza con pinchos para cráneos de saurio: el terror de las hordas.', vida: 85, ataque: 10, alcance: 1.2, vel: 4, cd: 1.1, coste: { comida: 45, piedra: 30, oro: 10 }, entreno: 11, era: 1, fuerte: SAURIOS },
  cazabestias: { esp: 'monstruo', nombre: 'Cazabestias', desc: 'Lazo, red y lanza corta: conoce cada bestia salvaje.', vida: 70, ataque: 9, alcance: 1.4, vel: 4.6, cd: 1, coste: { comida: 45, madera: 25, hierro: 15 }, entreno: 11, era: 2, fuerte: BESTIAS },
  matagigantes: { esp: 'monstruo', nombre: 'Matagigantes', desc: 'Lanza de ballena y nervios de acero: para lo que es enorme.', vida: 120, ataque: 18, alcance: 1.8, vel: 3.6, cd: 1.6, coste: { comida: 70, hierro: 60, oro: 50 }, entreno: 16, era: 3, fuerte: GIGANTES },
  exorcista: { esp: 'monstruo', nombre: 'Exorcista de éter', desc: 'Sellos de latón y agua salada: deshace gólems y espíritus arcanos.', vida: 60, ataque: 12, alcance: 5, vel: 4.2, cd: 1.4, coste: { comida: 40, laton: 30, eter: 10, oro: 40 }, entreno: 14, era: 4, distancia: true, fuerte: ARCANOS },
  desguazador: { esp: 'monstruo', nombre: 'Desguazador', desc: 'Llave inglesa gigante: desmonta las máquinas de los Reinos del Confín.', vida: 130, ataque: 16, alcance: 1.3, vel: 3.8, cd: 1.2, coste: { comida: 50, hierro: 60, laton: 30, oro: 40 }, entreno: 15, era: 4, fuerte: VAPOR },
  // --- PvP (asalto) ---
  duelista: { esp: 'pvp', nombre: 'Duelista', desc: 'Florete y capa: entrenado para batirse con soldados de otros reyes.', vida: 64, ataque: 12, alcance: 1.2, vel: 4.8, cd: 0.8, coste: { comida: 45, hierro: 20, oro: 30 }, entreno: 12, era: 2, pvp: 1.5 },
  guardia_real: { esp: 'pvp', nombre: 'Guardia real', desc: 'Lo mejor de tu reino, con escudo de torre y tu bandera al pecho.', vida: 150, ataque: 12, alcance: 1.2, vel: 4, cd: 1.1, coste: { comida: 70, hierro: 50, oro: 60 }, entreno: 16, era: 3, pvp: 1.4 },
  asaltador: { esp: 'pvp', nombre: 'Asaltador', desc: 'Garfio y escala: entra por donde nadie mira.', vida: 80, ataque: 14, alcance: 1.2, vel: 5, cd: 1, coste: { comida: 55, hierro: 35, oro: 45 }, entreno: 14, era: 3, pvp: 1.6, asedio: 1.3 },
  saboteador: { esp: 'pvp', nombre: 'Saboteador', desc: 'Cargas de vapor y mecha larga: revienta puertas y torres ajenas.', vida: 70, ataque: 18, alcance: 3, vel: 4.6, cd: 2, coste: { comida: 50, hierro: 40, carbon: 30, oro: 60 }, entreno: 16, era: 4, pvp: 1.8, asedio: 2, distancia: true },
  // --- mar (se entrenan en el Puerto y van a bordo) ---
  infante_marina: { esp: 'mar', nombre: 'Infante de marina', desc: 'Sable corto y casaca azul: limpia cubiertas enemigas.', vida: 70, ataque: 10, alcance: 1.2, vel: 4.2, cd: 1, coste: { comida: 45, madera: 20, hierro: 20 }, entreno: 11, era: 2, en: 'puerto', fuerte: PIRATAS },
  arponero: { esp: 'mar', nombre: 'Arponero', desc: 'Arpón con cuerda: el enemigo de krakens y fragatas.', vida: 60, ataque: 13, alcance: 5, vel: 4, cd: 1.6, coste: { comida: 40, madera: 30, hierro: 25 }, entreno: 12, era: 2, en: 'puerto', distancia: true, fuerte: ['kraken', 'leviatan', 'fragata_pirata', 'cangrejo_titan'] as TipoU[] },
  abordador: { esp: 'mar', nombre: 'Abordador', desc: 'Garfios y hacha: salta al barco enemigo.', vida: 95, ataque: 14, alcance: 1.3, vel: 4.6, cd: 1, coste: { comida: 55, hierro: 35, oro: 30 }, entreno: 13, era: 3, en: 'puerto', fuerte: PIRATAS },
  artillero_naval: { esp: 'mar', nombre: 'Artillero naval', desc: 'Culebrina de latón en la borda: dispara lejos sobre el agua.', vida: 80, ataque: 22, alcance: 8, vel: 3.6, cd: 2.4, coste: { hierro: 60, laton: 40, carbon: 20, oro: 40 }, entreno: 16, era: 4, en: 'puerto', distancia: true, fuerte: ['kraken', 'leviatan', 'fragata_pirata', 'pirata'] as TipoU[] },
};
export const ORDEN_NUEVAS = Object.keys(TROPAS_NUEVAS) as TipoNuevo[];
export const especialidadDe = (t: string): Especialidad => (TROPAS_NUEVAS as Record<string, DefNueva>)[t]?.esp ?? 'generica';
/** ¿Está en su terreno? (tropas de bioma) */
export const enSuTerreno = (t: string, tipoCasilla: number | undefined) => tipoCasilla !== undefined && !!((TROPAS_NUEVAS as Record<string, DefNueva>)[t]?.terreno ?? (DEF_HIELO as Record<string, { terreno?: readonly number[] }>)[t]?.terreno)?.includes(tipoCasilla); // v0.99.290: + tropas del hielo
export const BONO_TERRENO = { ataque: 1.35, vel: 1.2 };
/** Las tropas de mar: a bordo, cada una es un cañón más del barco (nivel = su fuerza). */
export const esDeMar = (t: string) => especialidadDe(t) === 'mar';
export const nivelABordo = (t: string) => ((TROPAS_NUEVAS as Record<string, DefNueva>)[t]?.era ?? 2) + 1;

// ---------------- armas y armaduras del ejército ----------------
export type Contra = 'nocturnos' | 'saurios' | 'bestias' | 'arcanos' | 'vapor' | 'piratas' | 'gigantes';
const CONTRA: Record<Contra, TipoU[]> = { nocturnos: NOCTURNOS, saurios: SAURIOS, bestias: BESTIAS, arcanos: ARCANOS, vapor: VAPOR, piratas: PIRATAS, gigantes: GIGANTES };
export interface DefArma { /** v0.99.289: se aprende en la Era Polar */ polar?: boolean; nombre: string; icono: string; desc: string; era: number; coste: Partial<Record<string, number>>; ataque?: number; contra?: Contra; vsContra?: number; pvp?: number; terreno?: number[]; vsTerreno?: number }
export interface DefArmadura { /** v0.99.289 */ polar?: boolean; nombre: string; icono: string; desc: string; era: number; coste: Partial<Record<string, number>>; recibe: number; vel?: number; terreno?: number[]; recibeTerreno?: number; mar?: number; pvp?: number }
export const ARMAS = {
  lanzas_fresno: { nombre: 'Lanzas de fresno', icono: '🪵', era: 1, desc: '+8 % de ataque.', coste: { madera: 150, oro: 40 }, ataque: 1.08 },
  filos_plata: { nombre: 'Filos de plata', icono: '🌙', era: 1, desc: '+60 % contra los monstruos de la noche.', coste: { hierro: 60, oro: 120 }, contra: 'nocturnos', vsContra: 1.6 },
  mazas_pinchos: { nombre: 'Mazas de pinchos', icono: '🦎', era: 1, desc: '+40 % contra los saurios de la horda.', coste: { madera: 80, hierro: 80 }, contra: 'saurios', vsContra: 1.4 },
  lazos_cazador: { nombre: 'Lazos y redes', icono: '🪢', era: 2, desc: '+40 % contra bestias salvajes.', coste: { madera: 120, comida: 80 }, contra: 'bestias', vsContra: 1.4 },
  acero_templado: { nombre: 'Acero templado', icono: '⚔', era: 2, desc: '+15 % de ataque.', coste: { hierro: 200, carbon: 60, oro: 80 }, ataque: 1.15 },
  arpones: { nombre: 'Arpones de ballenero', icono: '🔱', era: 2, desc: '+50 % contra piratas y criaturas del mar.', coste: { madera: 100, hierro: 120 }, contra: 'piratas', vsContra: 1.5 },
  picas_gigantes: { nombre: 'Picas largas', icono: '🗡', era: 3, desc: '+50 % contra bestias gigantes (T-rex, krakens, acechadores).', coste: { madera: 200, hierro: 150, oro: 60 }, contra: 'gigantes', vsContra: 1.5 },
  martillos_asedio: { nombre: 'Martillos de asedio', icono: '🔨', era: 3, desc: 'Fuerza ×1,25 al asaltar ciudades de otros jugadores.', coste: { hierro: 200, piedra: 150, oro: 100 }, pvp: 1.25 },
  balas_eter: { nombre: 'Balas de éter', icono: '✦', era: 4, desc: '+50 % contra gólems y espíritus arcanos.', coste: { laton: 120, eter: 40, oro: 120 }, contra: 'arcanos', vsContra: 1.5 },
  llaves_desguace: { nombre: 'Llaves de desguace', icono: '🔧', era: 4, desc: '+50 % contra las máquinas de vapor del Confín.', coste: { hierro: 250, laton: 100 }, contra: 'vapor', vsContra: 1.5 },
  hojas_engranaje: { nombre: 'Hojas de engranaje', icono: '⚙', era: 5, desc: '+25 % de ataque.', coste: { acero: 200, laton: 150, eter: 40, oro: 200 }, ataque: 1.25 },
  // v0.99.289: más arsenal de la Era del Éter
  lanzas_rayo: { nombre: 'Lanzas de rayo', icono: '⚡', era: 5, desc: '+20 % de ataque y +60 % contra las máquinas de vapor.', coste: { acero: 250, cobre: 150, eter: 60, oro: 250 }, ataque: 1.2, contra: 'vapor', vsContra: 1.6 },
  exorcizadores: { nombre: 'Fusiles exorcistas', icono: '✷', era: 5, desc: '+20 % de ataque y +70 % contra gólems y espíritus arcanos.', coste: { acero: 200, laton: 150, eter: 80, oro: 300 }, ataque: 1.2, contra: 'arcanos', vsContra: 1.7 },
  sables_duelo_eter: { nombre: 'Sables de duelo de éter', icono: '🤺', era: 5, desc: '+20 % de ataque y fuerza ×1,35 al asaltar a otros jugadores.', coste: { acero: 250, eter: 60, oro: 350 }, ataque: 1.2, pvp: 1.35 },
  // v0.99.289: Era Polar (se aprenden en el continente helado)
  hachas_escarcha: { nombre: 'Hachas de escarcha', icono: '❄', era: 5, polar: true, desc: '+28 % de ataque; en los biomas del norte, un 20 % más.', coste: { acero: 300, eter: 80, oro: 400 }, ataque: 1.28, terreno: [...BIOMAS_POLARES, T.TUNDRA, T.GLACIAR], vsTerreno: 1.2 },
  arpones_mamut: { nombre: 'Arpones de mamut', icono: '🦣', era: 5, polar: true, desc: '+25 % de ataque y +70 % contra bestias gigantes.', coste: { acero: 300, madera: 300, eter: 60, oro: 350 }, ataque: 1.25, contra: 'gigantes', vsContra: 1.7 },
  filos_aurora: { nombre: 'Filos de la aurora', icono: '✺', era: 5, polar: true, desc: '+35 % de ataque: el mejor acero del mundo.', coste: { acero: 450, laton: 200, eter: 150, oro: 600 }, ataque: 1.35 },
} satisfies Record<string, DefArma>;
export const ARMADURAS = {
  cuero: { nombre: 'Cuero curtido', icono: '🟫', era: 1, desc: '−8 % de daño recibido.', coste: { comida: 80, madera: 60 }, recibe: 0.92 },
  cota_malla: { nombre: 'Cota de malla', icono: '⛓', era: 2, desc: '−16 % de daño recibido.', coste: { hierro: 180, oro: 60 }, recibe: 0.84 },
  pieles_nieve: { nombre: 'Pieles de las nieves', icono: '❄', era: 2, desc: '−8 %; en nieve, tundra y glaciar −30 %.', coste: { comida: 120, madera: 60, oro: 40 }, recibe: 0.92, terreno: [T.TUNDRA, T.GLACIAR, T.TAIGA, T.CUMBRE], recibeTerreno: 0.7 },
  lino_desierto: { nombre: 'Lino del desierto', icono: '☀', era: 2, desc: '−8 % y +10 % de velocidad; en desiertos −30 %.', coste: { comida: 100, oro: 60 }, recibe: 0.92, vel: 1.1, terreno: [T.DESIERTO, T.ARENA, T.SABANA, T.TIERRAS_ROJAS], recibeTerreno: 0.7 },
  corcho_marino: { nombre: 'Chaleco de corcho', icono: '⚓', era: 2, desc: '−8 %; a bordo, tus tropas de mar disparan un 30 % más.', coste: { madera: 150, oro: 40 }, recibe: 0.92, mar: 1.3 },
  placas: { nombre: 'Armadura de placas', icono: '🛡', era: 3, desc: '−28 % de daño recibido, pero −8 % de velocidad.', coste: { hierro: 300, carbon: 80, oro: 120 }, recibe: 0.72, vel: 0.92 },
  coraza_laton: { nombre: 'Coraza de latón', icono: '🏰', era: 3, desc: '−18 % y defensa ×1,2 frente a asaltos de otros jugadores.', coste: { laton: 120, hierro: 120, oro: 100 }, recibe: 0.82, pvp: 1.2 },
  traje_ceniza: { nombre: 'Traje de ceniza', icono: '🌋', era: 4, desc: '−15 %; en volcanes, ceniza y chatarrales −35 %.', coste: { hierro: 150, carbon: 100, laton: 60 }, recibe: 0.85, terreno: [T.VOLCAN, T.CENIZA, T.CHATARRAL, T.BREA], recibeTerreno: 0.65 },
  malla_eter: { nombre: 'Malla de éter', icono: '✧', era: 5, desc: '−35 % de daño recibido.', coste: { acero: 250, eter: 80, oro: 250 }, recibe: 0.65 },
  // v0.99.289: más armaduras de la Era del Éter
  coraza_resortes: { nombre: 'Coraza de resortes', icono: '🌀', era: 5, desc: '−25 % de daño recibido y +12 % de velocidad.', coste: { acero: 250, laton: 200, eter: 50, oro: 250 }, recibe: 0.75, vel: 1.12 },
  escudos_eter: { nombre: 'Escudos de éter', icono: '🔰', era: 5, desc: '−30 % y defensa ×1,3 frente a asaltos de otros jugadores.', coste: { acero: 300, eter: 80, oro: 350 }, recibe: 0.7, pvp: 1.3 },
  // v0.99.289: Era Polar
  pieles_oso_blanco: { nombre: 'Pieles de oso blanco', icono: '🐻', era: 5, polar: true, desc: '−30 %; en los biomas del norte −50 %.', coste: { comida: 400, acero: 200, eter: 60, oro: 350 }, recibe: 0.7, terreno: [...BIOMAS_POLARES, T.TUNDRA, T.GLACIAR, T.MAR_HELADO], recibeTerreno: 0.5 },
  placas_hielo: { nombre: 'Placas de hielo eterno', icono: '🧊', era: 5, polar: true, desc: '−42 % de daño recibido, pero −6 % de velocidad.', coste: { acero: 400, eter: 120, oro: 500 }, recibe: 0.58, vel: 0.94 },
  manto_aurora: { nombre: 'Manto de la aurora', icono: '🌌', era: 5, polar: true, desc: '−38 % de daño recibido y +8 % de velocidad.', coste: { acero: 400, laton: 250, eter: 150, oro: 650 }, recibe: 0.62, vel: 1.08 },
} satisfies Record<string, DefArmadura>;
export type IdArma = keyof typeof ARMAS;
export type IdArmadura = keyof typeof ARMADURAS;
export const ORDEN_ARMAS = Object.keys(ARMAS) as IdArma[];
export const ORDEN_ARMADURAS = Object.keys(ARMADURAS) as IdArmadura[];

export interface Arsenal { forjadas: string[]; arma?: IdArma; armadura?: IdArmadura }
export interface ConArsenal { arsenal?: Arsenal }
export const arsenal = (e: ConArsenal): Arsenal => (e.arsenal ??= { forjadas: [] });
const arma = (e: ConArsenal) => { const a = e.arsenal?.arma; return a ? (ARMAS as Record<string, DefArma>)[a] : undefined; };
const armadura = (e: ConArsenal) => { const a = e.arsenal?.armadura; return a ? (ARMADURAS as Record<string, DefArmadura>)[a] : undefined; };
export const esArma = (id: string): id is IdArma => id in ARMAS;
export const defPieza = (id: string): DefArma | DefArmadura | undefined => (ARMAS as Record<string, DefArma>)[id] ?? (ARMADURAS as Record<string, DefArmadura>)[id];

/** Por qué no se puede forjar (o null). */
export function motivoNoForjar(e: ConArsenal, id: string, era: number, puedePagar: (c: Partial<Record<string, number>>) => boolean): string | null {
  const d = defPieza(id);
  if (!d) return 'No existe';
  if (arsenal(e).forjadas.includes(id)) return 'Ya forjada';
  if (era < d.era) return `Llega en la era ${d.era}`;
  if (!puedePagar(d.coste)) return 'Faltan recursos';
  return null;
}
/** Equipa al ejército (solo lo forjado). Devuelve false si no está forjada. */
export function equipar(e: ConArsenal, id: string): boolean {
  const a = arsenal(e);
  if (!a.forjadas.includes(id)) return false;
  if (esArma(id)) a.arma = id; else a.armadura = id as IdArmadura;
  return true;
}

/** Multiplicador de ataque de TUS tropas contra `objetivo` (arma del ejército). */
export function multAtaque(e: ConArsenal, objetivo: TipoU | 'rey', bandoObj?: Bando, tipoCasilla?: number): number {
  const d = arma(e);
  if (!d) return 1;
  let m = d.ataque ?? 1;
  if (d.terreno && tipoCasilla !== undefined && d.terreno.includes(tipoCasilla)) m *= d.vsTerreno ?? 1; // v0.99.289
  if (d.contra && objetivo !== 'rey' && (CONTRA[d.contra].includes(objetivo) || (d.contra === 'bestias' && bandoObj === 'salvaje'))) m *= d.vsContra ?? 1;
  return m;
}
/** Multiplicador del daño que reciben tus tropas (armadura del ejército), según el terreno donde están. */
export function multRecibido(e: ConArsenal, tipoCasilla?: number): number {
  const d = armadura(e);
  if (!d) return 1;
  return d.terreno && tipoCasilla !== undefined && d.terreno.includes(tipoCasilla) ? d.recibeTerreno ?? d.recibe : d.recibe;
}
export const multVel = (e: ConArsenal) => armadura(e)?.vel ?? 1;
/** Fuerza en asaltos PvP (arma) y defensa de la ciudad (armadura). */
export const multPvpAtaque = (e: ConArsenal) => arma(e)?.pvp ?? 1;
export const multPvpDefensa = (e: ConArsenal) => armadura(e)?.pvp ?? 1;
/** A bordo: las tropas de mar disparan más con el chaleco de corcho. */
export const multMar = (e: ConArsenal) => armadura(e)?.mar ?? 1;
