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
  | 'engranero_laton' | 'tirador_laton' | 'velado_eter' | 'zapador_brea' | 'fusilero_brea' | 'pretoriano_ceniza' | 'tirador_ceniza' | 'guardia_reloj';
/** Paleta del soldado (casco H/h, ropa C/c, botas B/b, piel s) y adornos. */
export interface Aspecto { H: string; h: string; C: string; c: string; B?: string; s?: string; arma: ArmaEj; cresta?: string; capa?: string; robot?: boolean; montura?: string }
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
