// v0.99.123 — EJÉRCITOS PROPIOS DE CADA REINO NPC. Cada imperio y cada reino del Confín tiene sus soldados exclusivos
// (con su dibujo: render/unidades.ts): guardan sus poblados, defienden sus campamentos de historia y, si ese reino te
// manda una horda, la horda son SUS soldados (salvo el Imperio Draconiano, cuyas hordas son los clanes saurios de siempre).
// Lógica pura (sin DOM).
import type { DefU, TipoU } from './combate';

export type ArmaEj = 'lanza' | 'ballesta' | 'espada' | 'alfanje' | 'arpon' | 'mosquete' | 'baculo' | 'hacha' | 'antorcha' | 'escudo'
  | 'maza' | 'pistola' | 'llave' | 'daga' | 'alabarda' | 'arco' | 'jabalina' | 'bomba';
export type TipoEj = 'incursor_ceniza' | 'incendiario_ceniza' | 'caudillo_ceniza'
  | 'marinero_tormenta' | 'arponero_tormenta' | 'capitan_trueno'
  | 'lancero_marfil' | 'ballestero_marfil' | 'paladin_marfil'
  | 'escudero_orden' | 'arquero_orden' | 'caballero_orden'
  | 'mercenario_ambar' | 'mosquetero_ambar' | 'guardia_dorado'
  | 'fusilero_republica' | 'automata_republica' | 'oficial_republica'
  | 'guardia_sal' | 'arponero_sal' | 'capitan_sal'
  | 'monje_jade' | 'arquero_jade' | 'maestro_jade'
  | 'engranero_laton' | 'tirador_laton' | 'velado_eter' | 'zapador_brea' | 'fusilero_brea' | 'pretoriano_ceniza' | 'tirador_ceniza' | 'guardia_reloj'
  | 'lancero_escarcha' | 'arquero_escarcha' | 'mago_escarcha' | 'hachero_mamut' | 'jabalinero_mamut' | 'jinete_oso'
  | 'guardian_aurora' | 'vidente_aurora' | 'golem_hielo' | 'saqueador_colmillo' | 'ballestero_colmillo' | 'jinete_lobo'
  | 'excavador_topo' | 'lancero_topo' | 'escupidor_topo' | 'guardia_topo' | 'emperador_topo';
/** Paleta del soldado (casco H/h, ropa C/c, botas B/b, piel s) y adornos. */
export interface Aspecto { H: string; h: string; C: string; c: string; B?: string; s?: string; arma: ArmaEj; cresta?: string; capa?: string; robot?: boolean; montura?: string;
  /** v0.99.327: ser topo-reptil-hormiga (hocico de topo, antenas de hormiga, cola de reptil y garras) */ topo?: boolean }
export interface DefEj extends DefU { aspecto: Aspecto }
type Extra = { distancia?: boolean; asedio?: number; montura?: boolean; fuerte?: string[] };
const D = (nombre: string, desc: string, vida: number, ataque: number, alcance: number, vel: number, cd: number, aspecto: Aspecto, extra: Extra = {}): DefEj =>
  ({ nombre, desc, vida, ataque, alcance, vel, cd, aspecto, ...extra, fuerte: extra.fuerte as TipoU[] | undefined });
const TIRADORES = ['arquero', 'hondero', 'ballestero', 'mosquetero', 'fusilero', 'granadero'];

export const EJ: Record<TipoEj, DefEj> = {
  // Clanes de la Ceniza: pieles negras, fuego
  incursor_ceniza: D('Incursor de la Ceniza', 'Hacha y pieles quemadas: carga sin miedo.', 80, 11, 1.2, 4.6, 1, { H: '#2a2420', h: '#4a3e36', C: '#3a2a22', c: '#b8452e', arma: 'hacha', cresta: '#ff6a2a' }),
  incendiario_ceniza: D('Incendiario de la Ceniza', 'Lanza tarros de fuego: quema casas y murallas.', 60, 16, 5, 4, 2.2, { H: '#3a2a22', h: '#5a4232', C: '#2a1c14', c: '#ff8a2a', arma: 'antorcha' }, { distancia: true, asedio: 1.5 }),
  caudillo_ceniza: D('Caudillo de la Ceniza', 'Jefe de clan con maza de hierro al rojo.', 420, 24, 1.4, 4, 1.3, { H: '#1a1410', h: '#ff6a2a', C: '#4a2a1e', c: '#b8452e', arma: 'maza', cresta: '#ffe040', capa: '#2a1410' }),
  // Pacto de la Tormenta: marineros de azul oscuro y rayos
  marinero_tormenta: D('Marinero del Pacto', 'Alfanje y botas de cubierta.', 75, 11, 1.2, 4.8, 0.95, { H: '#1e2a4a', h: '#3a5a8a', C: '#e8e4d8', c: '#2a3a6a', arma: 'alfanje' }),
  arponero_tormenta: D('Arponero del Trueno', 'Arpones con punta eléctrica.', 60, 14, 5.5, 4.2, 1.8, { H: '#2a3a5a', h: '#f2e040', C: '#3a4a6a', c: '#1e2a4a', arma: 'arpon' }, { distancia: true }),
  capitan_trueno: D('Capitán del Trueno', 'Sable que chisporrotea. Manda el abordaje.', 450, 26, 1.5, 4.4, 1.1, { H: '#14182a', h: '#f2e040', C: '#2a3a6a', c: '#f2e040', arma: 'espada', cresta: '#9ae8ff', capa: '#1e2a4a' }),
  // Reino de Marfil: blanco y oro
  lancero_marfil: D('Lancero de Marfil', 'Lanza larga y escudo blanco.', 90, 10, 1.6, 4, 1.1, { H: '#e8e4d8', h: '#ffffff', C: '#d8d0b8', c: '#c8a040', arma: 'lanza' }, { fuerte: ['caballeria_raptor', 'jinete', 'caballero_vapor'] }),
  ballestero_marfil: D('Ballestero de Marfil', 'Virotes de punta de marfil.', 60, 13, 6, 3.8, 1.8, { H: '#c8c0a8', h: '#e8e4d8', C: '#e8e4d8', c: '#a08030', arma: 'ballesta' }, { distancia: true }),
  paladin_marfil: D('Paladín de Marfil', 'Armadura blanca de cuerpo entero sobre caballo.', 400, 22, 1.4, 6, 1.1, { H: '#ffffff', h: '#f2c230', C: '#e8e4d8', c: '#f2c230', arma: 'lanza', cresta: '#f2c230', montura: '#e8e4d8' }, { montura: true }),
  // Orden del Escudo: azul acero
  escudero_orden: D('Escudero de la Orden', 'Escudo enorme: aguanta los disparos.', 150, 8, 1.2, 3.4, 1.3, { H: '#5a6a8a', h: '#9ab0d0', C: '#3a5aa8', c: '#e8e4d8', arma: 'escudo' }, { fuerte: TIRADORES }),
  arquero_orden: D('Arquero de la Orden', 'Arco largo de tejo.', 55, 11, 6.5, 4, 1.5, { H: '#3a5aa8', h: '#5a7ac8', C: '#3a5aa8', c: '#2a3a6a', arma: 'arco' }, { distancia: true }),
  caballero_orden: D('Caballero de la Orden', 'Caballero de escudo azul a caballo.', 380, 21, 1.4, 6.2, 1, { H: '#9ab0d0', h: '#e8f0ff', C: '#3a5aa8', c: '#e8e4d8', arma: 'espada', cresta: '#3a5aa8', montura: '#6a5a4a' }, { montura: true, fuerte: TIRADORES }),
  // Liga del Ámbar: mercenarios dorados
  mercenario_ambar: D('Mercenario del Ámbar', 'Espada a sueldo: lucha por quien paga.', 80, 12, 1.2, 4.4, 1, { H: '#8a6a3a', h: '#c8963a', C: '#c8963a', c: '#6a3a1a', arma: 'espada' }),
  mosquetero_ambar: D('Mosquetero del Ámbar', 'Mosquete de culata dorada.', 60, 16, 6.5, 3.8, 2, { H: '#6a3a1a', h: '#f2c230', C: '#a8642a', c: '#f2c230', arma: 'mosquete' }, { distancia: true }),
  guardia_dorado: D('Guardia Dorado', 'Guardia del consejo de la Liga: coraza de ámbar.', 420, 22, 1.4, 4.2, 1.1, { H: '#f2c230', h: '#ffe08a', C: '#e8a030', c: '#6a3a1a', arma: 'alabarda', cresta: '#ffffff', capa: '#8a2a1a' }),
  // República del Vapor: latón, gafas y engranajes
  fusilero_republica: D('Fusilero de la República', 'Fusil de vapor y gafas de latón.', 65, 14, 6.5, 3.8, 1.7, { H: '#4a4a52', h: '#c8963a', C: '#6a3a2a', c: '#c8963a', arma: 'mosquete' }, { distancia: true }),
  automata_republica: D('Autómata de la República', 'Soldado mecánico con caldera: lento y duro.', 300, 15, 1.3, 2.8, 1.4, { H: '#8a8a92', h: '#c8c8d0', C: '#6a6a72', c: '#ff9a3c', s: '#a8a8b0', arma: 'maza', robot: true }),
  oficial_republica: D('Oficial de la República', 'Sable y pistola de vapor.', 360, 20, 1.4, 4.4, 1, { H: '#2a2422', h: '#c8963a', C: '#6a2a2a', c: '#f2c230', arma: 'pistola', cresta: '#e8e4d8', capa: '#2a2422' }),
  // Gremio de la Sal: blanco salino y azul marino
  guardia_sal: D('Guardia de la Sal', 'Lanza corta de las salinas.', 70, 10, 1.4, 4.2, 1.1, { H: '#e8f0f0', h: '#ffffff', C: '#7ab0c8', c: '#e8f0f0', arma: 'lanza' }),
  arponero_sal: D('Arponero de la Sal', 'Arpón de ballenero.', 60, 12, 5, 4.2, 1.7, { H: '#3a6a8a', h: '#7ab0c8', C: '#e8f0f0', c: '#3a6a8a', arma: 'arpon' }, { distancia: true }),
  capitan_sal: D('Capitán del Gremio', 'Lleva la vara del gremio y un sable.', 340, 19, 1.4, 4.4, 1.1, { H: '#2a4a6a', h: '#ffffff', C: '#3a6a8a', c: '#ffffff', arma: 'espada', cresta: '#7ab0c8', capa: '#e8f0f0' }),
  // Ciudades de Jade: verdes, monjes y arqueros
  monje_jade: D('Monje de Jade', 'Bastón y patadas: muy rápido.', 70, 10, 1.3, 5.4, 0.8, { H: '#2a6a4a', h: '#4a9a6a', C: '#e8c870', c: '#2a6a4a', arma: 'baculo' }),
  arquero_jade: D('Arquero de Jade', 'Arco curvo de bambú.', 55, 12, 6.5, 4.4, 1.5, { H: '#1e4a32', h: '#3a8a5a', C: '#3a8a5a', c: '#e8c870', arma: 'arco' }, { distancia: true }),
  maestro_jade: D('Maestro de Jade', 'Espada de jade y siglos de escuela.', 360, 23, 1.5, 5, 0.9, { H: '#14301e', h: '#7ae8a8', C: '#2a6a4a', c: '#e8c870', arma: 'espada', cresta: '#7ae8a8', capa: '#e8c870' }),
  // Reinos del Confín: cada uno con soldados que sólo tiene él
  engranero_laton: D('Engranero de Latón', 'Llave de latón del tamaño de un brazo.', 95, 12, 1.2, 3.8, 1.1, { H: '#8a6a2a', h: '#c8963a', C: '#5a4a32', c: '#c8963a', arma: 'llave' }),
  tirador_laton: D('Tirador de la Hegemonía', 'Mosquete de engranajes con mira.', 65, 14, 6.5, 3.6, 1.8, { H: '#5a4a32', h: '#e8b850', C: '#8a6a2a', c: '#5a4a32', arma: 'mosquete' }, { distancia: true }),
  velado_eter: D('Velado del Cónclave', 'Encapuchado con daga de éter.', 70, 14, 1.2, 5.2, 0.8, { H: '#2a1e5a', h: '#8a6aff', C: '#3a2a6a', c: '#bfa8ff', arma: 'daga', capa: '#1a1030' }),
  zapador_brea: D('Zapador de la Brea', 'Pone bombas de brea bajo las murallas.', 80, 18, 1.4, 3.8, 1.8, { H: '#2a2a22', h: '#4a4a3a', C: '#3a3a30', c: '#ff9a3c', arma: 'bomba' }, { asedio: 2.5 }),
  fusilero_brea: D('Fusilero de la Brea', 'Fusil engrasado y máscara de humo.', 65, 13, 6, 3.6, 1.7, { H: '#1a1a14', h: '#5a5a3a', C: '#4a4a3a', c: '#1a1a14', arma: 'mosquete' }, { distancia: true }),
  pretoriano_ceniza: D('Pretoriano de la Legión', 'La guardia del Legado: escudo rojo y gladio.', 300, 19, 1.3, 4, 1, { H: '#2a2420', h: '#b8452e', C: '#3a302a', c: '#b8452e', arma: 'escudo', cresta: '#b8452e', capa: '#6a1a14' }, { fuerte: TIRADORES }),
  tirador_ceniza: D('Jabalinero de la Legión', 'Jabalinas de hierro ennegrecido.', 70, 13, 5, 4, 1.6, { H: '#3a302a', h: '#6a5a4a', C: '#4a3a30', c: '#b8452e', arma: 'jabalina' }, { distancia: true }),
  guardia_reloj: D('Guardia del Reloj', 'Alabarda con un péndulo por hoja.', 160, 17, 1.6, 4, 1.2, { H: '#e8d080', h: '#ffffff', C: '#6a4a8a', c: '#e8d080', arma: 'alabarda', cresta: '#bfa8ff' }),
  // v0.99.150: Reinos del hielo (Z4): pieles blancas, hueso, luz de aurora y lobos
  lancero_escarcha: D('Lancero de Escarcha', 'Lanza de hielo azul y pieles blancas: frena las cargas.', 120, 14, 1.6, 4.2, 1.1, { H: '#e8f4ff', h: '#9ad8ff', C: '#d8e4ec', c: '#5a8ab0', B: '#8a9aa8', s: '#f0d8c8', arma: 'lanza' }, { fuerte: ['caballeria_raptor', 'jinete', 'flanqueador'] }),
  arquero_escarcha: D('Arquero de Escarcha', 'Flechas con punta de hielo que entumecen.', 80, 16, 6.5, 4.2, 1.6, { H: '#c8dcec', h: '#ffffff', C: '#e8f0f4', c: '#3a6a90', s: '#f0d8c8', arma: 'arco' }, { distancia: true }),
  mago_escarcha: D('Mago de Escarcha', 'Congela el aire: ventiscas que hieren a todos los que pilla.', 520, 32, 5.5, 3.8, 1.6, { H: '#3a6a90', h: '#9ad8ff', C: '#e8f4ff', c: '#9ad8ff', s: '#f0d8c8', arma: 'baculo', cresta: '#ffffff', capa: '#5a8ab0' }, { distancia: true }),
  hachero_mamut: D('Hachero del Mamut', 'Hacha de hueso de mamut y pieles pardas.', 140, 16, 1.2, 4.4, 1.05, { H: '#6a4a2a', h: '#e8dcc0', C: '#8a6a4a', c: '#5a3a22', s: '#e0b898', arma: 'hacha', cresta: '#e8dcc0' }),
  jabalinero_mamut: D('Jabalinero del Mamut', 'Lanza jabalinas de colmillo a mucha distancia.', 85, 17, 6, 4.4, 1.7, { H: '#5a3a22', h: '#c8a878', C: '#7a5a3a', c: '#e8dcc0', s: '#e0b898', arma: 'jabalina' }, { distancia: true }),
  jinete_oso: D('Jinete de oso de guerra', 'Un oso blanco acorazado con un cazador encima. Arrolla filas enteras.', 640, 34, 1.4, 5.2, 1.1, { H: '#5a3a22', h: '#e8dcc0', C: '#7a5a3a', c: '#c8a878', s: '#e0b898', arma: 'hacha', montura: '#f0f0ea' }, { montura: true }),
  guardian_aurora: D('Guardián de la Aurora', 'Alabarda que brilla en verde. Escudo de luz.', 150, 15, 1.7, 4, 1.15, { H: '#2a4a5a', h: '#7affc8', C: '#e8f0f0', c: '#2a8a6a', s: '#f0d8c8', arma: 'alabarda' }),
  vidente_aurora: D('Vidente de la Aurora', 'Lanza rayos de luz boreal que atraviesan armaduras.', 90, 20, 6, 4, 1.8, { H: '#1a3a4a', h: '#7affc8', C: '#1a3a4a', c: '#7affc8', s: '#f0d8c8', arma: 'baculo', capa: '#2a8a6a' }, { distancia: true }),
  golem_hielo: D('Gólem de hielo', 'Un bloque de hielo vivo: las flechas rebotan y no siente el dolor.', 780, 30, 1.4, 3, 1.4, { H: '#9ad8ff', h: '#ffffff', C: '#bfe8ff', c: '#7ab8e0', B: '#5a8ab0', arma: 'maza', robot: true }, { fuerte: ['arquero', 'ballestero', 'mosquetero', 'fusilero', 'arcabucero'] }),
  saqueador_colmillo: D('Saqueador del Colmillo', 'Espada corta y capa de lobo: ataca en manada.', 115, 15, 1.2, 4.8, 0.95, { H: '#a8b0b8', h: '#e8ecf0', C: '#5a626a', c: '#c8d0d8', s: '#e0c0a8', arma: 'espada', capa: '#a8b0b8' }),
  ballestero_colmillo: D('Ballestero del Colmillo', 'Ballesta de hueso con virotes dentados.', 80, 18, 6, 4.4, 1.8, { H: '#5a626a', h: '#c8d0d8', C: '#4a5258', c: '#a8b0b8', s: '#e0c0a8', arma: 'ballesta' }, { distancia: true }),
  jinete_lobo: D('Jinete de lobo gigante', 'Lobo blanco del tamaño de un caballo: rapidísimo contra los tiradores.', 560, 30, 1.3, 7, 0.9, { H: '#5a626a', h: '#e8ecf0', C: '#4a5258', c: '#c8d0d8', s: '#e0c0a8', arma: 'alfanje', montura: '#d8dce0', cresta: '#e8ecf0' }, { montura: true, fuerte: TIRADORES }),
  // v0.99.327: GRAN IMPERIO TOPO (Z5, bajo tierra): seres topo, reptil y hormiga; pelaje pardo, caparazón de quitina y ámbar
  excavador_topo: D('Excavador topo', 'Garras de cavar y pico de quitina: sale del suelo donde menos lo esperas.', 190, 20, 1.2, 4.4, 1, { H: '#3a2418', h: '#6a4a32', C: '#5a3a26', c: '#2a1a10', B: '#2a1a10', s: '#6a5040', arma: 'hacha', topo: true }),
  lancero_topo: D('Lancero de quitina', 'Lanza de aguijón y escudo de caparazón: aguanta las cargas.', 230, 19, 1.7, 4, 1.1, { H: '#2a1a10', h: '#a8743e', C: '#4a3022', c: '#a8743e', B: '#2a1a10', s: '#6a5040', arma: 'lanza', topo: true }, { fuerte: ['caballeria_raptor', 'jinete', 'caballero_vapor'] }),
  escupidor_topo: D('Escupidor de ácido', 'Escupe ácido de hormiga que corroe las armaduras.', 140, 24, 6, 4, 1.7, { H: '#4a3022', h: '#c0ff40', C: '#3a2418', c: '#7aa83a', B: '#2a1a10', s: '#6a5040', arma: 'bomba', topo: true }, { distancia: true }),
  guardia_topo: D('Guardia del Hormiguero', 'Coraza de ámbar y alabarda de mandíbula: la guardia de las murallas.', 820, 44, 1.6, 3.8, 1.2, { H: '#e8a23a', h: '#ffe08a', C: '#6a4a32', c: '#e8a23a', B: '#2a1a10', s: '#6a5040', arma: 'alabarda', topo: true, capa: '#4a2a18' }, { fuerte: ['arquero', 'ballestero', 'mosquetero', 'fusilero'] }),
  emperador_topo: D('Emperador Topo', 'Señor de las profundidades: corona de ámbar, manto de quitina y una maza que hace temblar la roca.', 3200, 70, 1.8, 3.6, 1.3, { H: '#ffe08a', h: '#e8a23a', C: '#2a1a10', c: '#e8a23a', B: '#1a100a', s: '#7a5a48', arma: 'maza', topo: true, capa: '#8a2a1a', cresta: '#ffe08a' }),
};
export const ORDEN_EJ = Object.keys(EJ) as TipoEj[];
export function defusEjercitos(): Record<TipoEj, DefU> { return EJ; }

/** Facción: el `imperio` de una historia (id de imperio o «reino:<id>»). */
export interface Ejercito { inf: TipoU[]; tir: TipoU[]; elite: TipoU[] }
export const EJERCITOS: Record<string, Ejercito> = {
  draconis: { inf: ['saqueador', 'bruto', 'raptor'], tir: ['lanzador', 'chaman'], elite: ['varano', 'jefe'] },
  ceniza: { inf: ['incursor_ceniza'], tir: ['incendiario_ceniza'], elite: ['caudillo_ceniza'] },
  tormenta: { inf: ['marinero_tormenta'], tir: ['arponero_tormenta'], elite: ['capitan_trueno'] },
  marfil: { inf: ['lancero_marfil'], tir: ['ballestero_marfil'], elite: ['paladin_marfil'] },
  escudo: { inf: ['escudero_orden'], tir: ['arquero_orden'], elite: ['caballero_orden'] },
  ambar: { inf: ['mercenario_ambar'], tir: ['mosquetero_ambar'], elite: ['guardia_dorado'] },
  vapor: { inf: ['automata_republica'], tir: ['fusilero_republica'], elite: ['oficial_republica'] },
  sal: { inf: ['guardia_sal'], tir: ['arponero_sal'], elite: ['capitan_sal'] },
  jade: { inf: ['monje_jade'], tir: ['arquero_jade'], elite: ['maestro_jade'] },
  'reino:laton': { inf: ['engranero_laton'], tir: ['tirador_laton'], elite: ['golem_laton'] },
  'reino:eter': { inf: ['velado_eter'], tir: ['arcanista'], elite: ['golem_cristal'] },
  'reino:brea': { inf: ['zapador_brea'], tir: ['fusilero_brea', 'bombardero_brea'], elite: ['cieno_brea'] },
  'reino:ceniza': { inf: ['legionario_ceniza'], tir: ['tirador_ceniza'], elite: ['pretoriano_ceniza'] },
  'reino:corona': { inf: ['guardia_reloj', 'caballero_vapor'], tir: ['fusilero_vapor'], elite: ['dirigible_guerra'] },
  // v0.99.150: reinos del hielo (Z4)
  'hielo:escarcha': { inf: ['lancero_escarcha'], tir: ['arquero_escarcha'], elite: ['mago_escarcha'] },
  'hielo:mamut': { inf: ['hachero_mamut'], tir: ['jabalinero_mamut'], elite: ['jinete_oso'] },
  'hielo:aurora': { inf: ['guardian_aurora'], tir: ['vidente_aurora'], elite: ['golem_hielo'] },
  'hielo:colmillo': { inf: ['saqueador_colmillo'], tir: ['ballestero_colmillo'], elite: ['jinete_lobo'] },
  topo: { inf: ['excavador_topo', 'lancero_topo'], tir: ['escupidor_topo'], elite: ['guardia_topo'] }, // v0.99.327
};
export const ejercitoDe = (f: string): Ejercito | null => EJERCITOS[f] ?? null;
export const todos = (e: Ejercito) => [...e.inf, ...e.tir, ...e.elite];
/** Tropa de `n` soldados de una facción: ½ infantería, ⅓ tiradores, el resto élite (al menos uno si n ≥ 5). */
export function tropa(f: string, n: number, azar: () => number = Math.random): TipoU[] {
  const e = EJERCITOS[f]; if (!e) return [];
  const el = n >= 5 ? Math.max(1, Math.round(n * 0.15)) : 0, ti = Math.round((n - el) * 0.4), inf = n - el - ti;
  const de = (l: TipoU[]) => l[Math.floor(azar() * l.length) % l.length];
  return [...Array.from({ length: inf }, () => de(e.inf)), ...Array.from({ length: ti }, () => de(e.tir)), ...Array.from({ length: el }, () => de(e.elite))];
}
/** Guarnición de un poblado de imperio (nivel 2 aldea comercial, 3 aldea militar, 4 capital). */
export const guarnicion = (f: string, nivel: number) => tropa(f, nivel >= 4 ? 12 : nivel === 3 ? 8 : 6, () => 0.5);
/** ¿Las hordas de esta facción son sus soldados? (las draconianas siguen siendo los clanes saurios, con su sistema propio) */
export const hordaPropia = (f: string | undefined) => !!f && f !== 'draconis' && !!EJERCITOS[f];
/** Sus soldados son tropas «de verdad»: en las primeras eras salen más flojos (hordas y guarniciones). */
export const escalaEra = (era: number) => [0.45, 0.6, 0.8, 1, 1.2][Math.max(1, Math.min(5, Math.round(era))) - 1];
