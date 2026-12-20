import type { Voz } from './fauna';
// v0.99.323 — ARMAS Y VEHÍCULOS DE LA ERA SUBTERRÁNEA (Z5, pedido del usuario). Todo se hace con los minerales exclusivos
// de las cuevas (estado.z5.minerales), y solo se puede empezar cuando se ha abierto una boca de cueva.
//  · 5 VEHÍCULOS de mina: se fabrican en el Garaje de blindados, con el módulo «Galería de minas».
//  · 8 ARMAS y 4 ARMADURAS del Rey: se forjan en el panel del Rey (arsenal), con minerales de un bioma concreto.
// Lógica pura (sin dependencias del resto del juego salvo tipos).
import type { DefU, TipoU } from './combate';
import { MINERALES, type EstadoZ5 } from './z5';

export type TipoVehZ5 = 'vagoneta_blindada' | 'taladro_vapor' | 'arana_laton' | 'oruga_cristal' | 'coloso_fundicion';
/** Mineral exclusivo de un bioma por su rareza (1 común .. 5 legendario). */
export const mineralDe = (bioma: string, rareza: number) => MINERALES.find((m) => m.bioma === bioma && m.rareza === rareza)!.id;

const MINA = ' Se fabrica en el Garaje de blindados (módulo Galería de minas) con minerales de las cuevas.';
export const DEF_VEH_Z5: Record<TipoVehZ5, DefU> = {
  vagoneta_blindada: { nombre: 'Vagoneta de mina blindada', desc: 'Vagoneta sobre raíles con chapa de acero y un cañón de remaches: rapidísima por túneles y cavernas.' + MINA, vida: 320, ataque: 15, alcance: 4.5, vel: 7.5, cd: 0.9, coste: { hierro: 120, acero: 50, carbon: 40, oro: 140 }, entreno: 18, era: 5, en: 'garaje', distancia: true, fuerte: ['jinete', 'raptor'] },
  taladro_vapor: { nombre: 'Tanque taladro de vapor', desc: 'Una broca gigante de acero delante de una caldera: perfora la roca y destroza murallas. Cuenta el doble al asaltar.' + MINA, vida: 1300, ataque: 42, alcance: 1.7, vel: 2.8, cd: 1.6, coste: { hierro: 300, acero: 220, carbon: 120, oro: 380 }, entreno: 34, era: 5, en: 'garaje', asedio: 2, fuerte: ['jefe', 'bruto', 'tanque', 'mecha', 'trex'] },
  arana_laton: { nombre: 'Araña mecánica de latón', desc: 'Seis patas articuladas que trepan por cualquier pared de la cueva y un lanzador de dardos: veloz y a distancia.' + MINA, vida: 430, ataque: 20, alcance: 5, vel: 6, cd: 1, coste: { hierro: 140, laton: 120, acero: 60, oro: 220 }, entreno: 22, era: 5, en: 'garaje', distancia: true, fuerte: ['hondero', 'arquero'] },
  oruga_cristal: { nombre: 'Oruga de cristal', desc: 'Orugas y una torreta con lente de cristal vivo: dispara un rayo de luz fría de largo alcance que atraviesa corazas.' + MINA, vida: 700, ataque: 54, alcance: 9, vel: 3.2, cd: 2.2, coste: { acero: 260, laton: 140, eter: 40, oro: 520 }, entreno: 30, era: 5, en: 'garaje', distancia: true, fuerte: ['tanque', 'tanque_pesado', 'mecha'] },
  coloso_fundicion: { nombre: 'Coloso de fundición', desc: 'Un gigante andante de hierro al rojo con un martillo hidráulico en cada brazo: casi nada lo para. Cuenta el triple al asaltar.' + MINA, vida: 1900, ataque: 64, alcance: 3.2, vel: 2.2, cd: 2.4, coste: { hierro: 400, acero: 300, carbon: 300, oro: 700 }, entreno: 45, era: 5, en: 'garaje', asedio: 3, fuerte: ['jefe', 'bruto', 'trex', 'fortaleza'] },
};
/** v0.99.331: sonidos propios de cada vehículo de mina: al atacar y al moverse (sintetizados en audio.ts). */
export const SONIDO_VEH_Z5: Record<TipoVehZ5, { ataque: Voz; motor: Voz }> = {
  vagoneta_blindada: { ataque: 'vagoneta_golpe', motor: 'vagoneta_rieles' },
  taladro_vapor: { ataque: 'taladro_broca', motor: 'taladro_vapor' },
  arana_laton: { ataque: 'arana_dardo', motor: 'arana_patas' },
  oruga_cristal: { ataque: 'oruga_rayo', motor: 'oruga_zumbido' },
  coloso_fundicion: { ataque: 'coloso_martillo', motor: 'coloso_pisada' },
};
export const sonidoVehZ5 = (t: string) => (SONIDO_VEH_Z5 as Record<string, { ataque: Voz; motor: Voz } | undefined>)[t] ?? null;
export const ORDEN_VEH_Z5 = Object.keys(DEF_VEH_Z5) as TipoVehZ5[];
export const esVehZ5 = (t: string): t is TipoVehZ5 => t in DEF_VEH_Z5;
/** Minerales de las cuevas que gasta cada vehículo (id de mineral → cantidad). */
export const MIN_VEH_Z5: Record<TipoVehZ5, Record<string, number>> = {
  vagoneta_blindada: { [mineralDe('galerias', 2)]: 2 },
  taladro_vapor: { [mineralDe('forja_enana', 2)]: 3 },
  arana_laton: { [mineralDe('cristales', 1)]: 2 },
  oruga_cristal: { [mineralDe('cristales', 3)]: 3, [mineralDe('tormenta', 2)]: 1 },
  coloso_fundicion: { [mineralDe('fundicion', 3)]: 4, [mineralDe('corazon', 2)]: 2 },
};
export const nombreMin = (id: string) => MINERALES.find((m) => m.id === id)?.nombre ?? id;
export const textoMin = (m: Record<string, number>) => Object.entries(m).map(([id, n]) => `${n} ${nombreMin(id).toLowerCase()}`).join(' + ');
export function faltaMin(z: EstadoZ5, m: Record<string, number>): string[] {
  return Object.entries(m).filter(([id, n]) => (z.minerales[id] ?? 0) < n).map(([id, n]) => `${n - (z.minerales[id] ?? 0)} ${nombreMin(id).toLowerCase()}`);
}
export function gastarMin(z: EstadoZ5, m: Record<string, number>) { for (const [id, n] of Object.entries(m)) z.minerales[id] = Math.max(0, (z.minerales[id] ?? 0) - n); }
/** ¿Se puede fabricar ya? (hay que haber abierto una cueva y tener sus minerales). */
export function motivoVeh(t: TipoVehZ5, z: EstadoZ5): string | null {
  if (!Object.keys(z.abiertas).length) return `${DEF_VEH_Z5[t].nombre}: antes abre una boca de cueva en el sur (bombas, Z5).`;
  const f = faltaMin(z, MIN_VEH_Z5[t]);
  return f.length ? `${DEF_VEH_Z5[t].nombre}: faltan minerales de cueva (${f.join(', ')}).` : null;
}
/** Efecto de mina: estos vehículos no se frenan en las cuevas (los de rueda sí). */
export const VAN_EN_CUEVA = new Set<string>(ORDEN_VEH_Z5);

// ---------------- armas y armaduras del Rey ----------------
export interface PiezaZ5 {
  id: string; hueco: 'arma' | 'armadura'; nombre: string; desc: string; nivel: number; coste: Record<string, number>; ataque?: number; vida?: number; vel?: number;
  rareza: number; material: string; tipo: string; efectos?: ('quemadura' | 'veneno' | 'sangrado' | 'congelar' | 'aturdir' | 'rayo' | 'critico')[]; z5: Record<string, number>;
}
const pct = (v?: number) => (v ? ` · ${v > 0 ? '+' : ''}${Math.round(v * 100)} % velocidad` : '');
function arma(id: string, nombre: string, tipo: string, ataque: number, vel: number | undefined, ef: PiezaZ5['efectos'], txt: string, mat: string, bioma: string, rz: number, n: number, nivel: number, rareza: number, oro: number): PiezaZ5 {
  return { id: 'rz5_' + id, hueco: 'arma', nombre, desc: `+${ataque} de ataque${pct(vel)} · ${txt} · se forja con minerales de las cuevas`, nivel, coste: { acero: 120 + nivel * 6, hierro: 100, oro }, ataque, vel, rareza, material: mat, tipo, efectos: ef, z5: { [mineralDe(bioma, rz)]: n } };
}
function armadura(id: string, nombre: string, tipo: string, vida: number, vel: number | undefined, txt: string, mat: string, bioma: string, rz: number, n: number, nivel: number, rareza: number, oro: number): PiezaZ5 {
  return { id: 'rz5_' + id, hueco: 'armadura', nombre, desc: `+${vida} de vida${pct(vel)} · ${txt} · se forja con minerales de las cuevas`, nivel, coste: { acero: 120 + nivel * 6, hierro: 100, oro }, vida, vel, rareza, material: mat, tipo, z5: { [mineralDe(bioma, rz)]: n } };
}
export const PIEZAS_Z5: PiezaZ5[] = [
  arma('pico_adamantita', 'Pico de adamantita', 'martillo', 36, -0.05, ['aturdir'], 'aturde y rompe la roca', 'acero', 'forja_enana', 2, 4, 17, 4, 1700),
  arma('hoja_obsidiana', 'Hoja de obsidiana ardiente', 'espada', 26, undefined, ['quemadura'], 'quema', 'hueso', 'fundicion', 3, 4, 17, 4, 1800),
  arma('lanza_hielo', 'Lanza de hielo eterno', 'lanza', 26, 0.02, ['congelar'], 'congela', 'cristal', 'hielo', 2, 4, 17, 4, 1700),
  arma('hacha_wyrm', 'Hacha de colmillo de wyrm', 'hacha', 32, -0.02, ['sangrado'], 'hace sangrar', 'hueso', 'osario_dragon', 3, 4, 18, 4, 1900),
  arma('sable_fulgurita', 'Sable de fulgurita', 'sable', 22, 0.08, ['rayo'], 'descarga en cadena', 'eter', 'tormenta', 2, 4, 18, 4, 1900),
  arma('arco_luz_fria', 'Arco de luz fría', 'arco', 24, 0.05, ['critico'], 'flechas de luz: golpes críticos', 'cristal', 'luz_fria', 3, 4, 18, 4, 1900),
  arma('mosquete_azufre', 'Mosquete de azufre', 'mosquete', 30, undefined, ['veneno'], 'humo ponzoñoso', 'laton', 'humo', 2, 4, 18, 4, 2000),
  arma('maza_corazon', 'Maza del Corazón de la Tierra', 'maza', 38, -0.03, ['quemadura', 'aturdir'], 'quema y aturde', 'laton', 'corazon', 4, 5, 20, 5, 3500),
  armadura('coraza_cristal', 'Coraza de cristal vivo', 'placas', 420, -0.04, 'refleja la luz', 'cristal', 'cristales', 3, 4, 17, 4, 1800),
  armadura('brigantina_quitina', 'Brigantina de quitina', 'brigantina', 340, 0.02, 'ligera y dura', 'hueso', 'nido', 3, 4, 17, 4, 1700),
  armadura('escamas_fosil', 'Escamas de dragón fósil', 'escamas', 380, undefined, 'escamas milenarias', 'hueso', 'osario_dragon', 2, 4, 18, 4, 1800),
  armadura('cota_abismo', 'Cota del abismo', 'cota', 300, 0.08, 'sombra que apenas pesa', 'eter', 'abismo', 3, 4, 18, 4, 1900),
];
// v0.99.345: 43 armas más de la Era Subterránea, dos o tres por bioma de las cuevas; cada una pide minerales de SU bioma.
// id | nombre | tipo | ataque | velocidad | efectos | texto | material | bioma | rareza del mineral | cuántos | nivel | rareza | oro
type FilaArma = [string, string, string, number, number | undefined, PiezaZ5['efectos'], string, string, string, number, number, number, number, number];
const MAS: FilaArma[] = [
  ['pico_galerias', 'Piqueta de las galerías', 'martillo', 30, -0.03, ['aturdir'], 'aturde: para los túneles estrechos', 'hierro', 'galerias', 1, 5, 15, 3, 1200],
  ['lanza_vagonero', 'Lanza del vagonero', 'lanza', 22, 0.03, undefined, 'larga y ligera', 'hierro', 'galerias', 2, 4, 15, 3, 1250],
  ['espada_espora', 'Espada de esporas', 'espada', 22, 0.02, ['veneno'], 'suelta esporas venenosas', 'hueso', 'hongos', 2, 4, 15, 3, 1300],
  ['maza_seta', 'Maza de sombrerete pétreo', 'maza', 30, -0.02, ['aturdir', 'veneno'], 'seta petrificada: aturde y envenena', 'hueso', 'hongos', 3, 4, 16, 4, 1600],
  ['arpon_lago', 'Arpón del lago negro', 'lanza', 25, 0.02, ['sangrado'], 'arpón dentado: hace sangrar', 'hierro', 'lago', 2, 4, 15, 3, 1300],
  ['sable_anguila', 'Sable de anguila eléctrica', 'sable', 21, 0.08, ['rayo'], 'descarga como una anguila', 'eter', 'lago', 3, 4, 16, 4, 1700],
  ['hacha_sal', 'Hacha de sal gema', 'hacha', 29, -0.02, ['critico'], 'filo de cristal de sal: golpes críticos', 'cristal', 'salinas', 2, 4, 15, 3, 1300],
  ['estoque_salino', 'Estoque salino', 'sable', 21, 0.1, ['sangrado'], 'la sal escuece en la herida', 'cristal', 'salinas', 3, 4, 16, 4, 1600],
  ['martillo_glaciar', 'Martillo del glaciar subterráneo', 'martillo', 36, -0.06, ['congelar', 'aturdir'], 'congela y aturde', 'cristal', 'hielo', 3, 5, 17, 4, 1900],
  ['arco_escarcha', 'Arco de escarcha profunda', 'arco', 23, 0.05, ['congelar'], 'flechas que congelan', 'cristal', 'hielo', 2, 4, 16, 3, 1500],
  ['guadana_catacumbas', 'Guadaña de las catacumbas', 'hacha', 31, -0.02, ['sangrado', 'critico'], 'la hoja de los muertos', 'hueso', 'catacumbas', 3, 4, 17, 4, 1900],
  ['espada_osaria', 'Espada osaria', 'espada', 24, undefined, ['sangrado'], 'hecha con huesos antiguos', 'hueso', 'catacumbas', 2, 4, 16, 3, 1400],
  ['lanza_quitina', 'Lanza de quitina', 'lanza', 26, 0.03, ['veneno'], 'aguijón de la reina del nido', 'hueso', 'nido', 3, 4, 17, 4, 1800],
  ['dagas_aguijon', 'Sable de aguijón', 'sable', 21, 0.09, ['veneno'], 'rápido y venenoso', 'hueso', 'nido', 2, 4, 16, 3, 1450],
  ['maza_gusano', 'Maza de diente de gusano', 'maza', 33, -0.03, ['sangrado', 'aturdir'], 'dientes en espiral', 'hueso', 'gusanos', 3, 4, 17, 4, 1800],
  ['hacha_lombriz', 'Hacha de las grandes lombrices', 'hacha', 28, -0.01, ['aturdir'], 'pesada como una lombriz gigante', 'hierro', 'gusanos', 2, 4, 16, 3, 1400],
  ['arco_liana', 'Arco de liana luminosa', 'arco', 24, 0.06, ['veneno'], 'flechas de espina', 'hueso', 'selva', 2, 4, 16, 3, 1450],
  ['machete_selva', 'Machete de la selva honda', 'sable', 23, 0.07, ['sangrado'], 'abre paso entre las lianas', 'acero', 'selva', 3, 4, 17, 4, 1700],
  ['lanza_vapor', 'Lanza de vapor hirviente', 'lanza', 27, 0.02, ['quemadura'], 'escupe chorros de vapor', 'laton', 'geiseres', 3, 4, 17, 4, 1800],
  ['mosquete_geiser', 'Mosquete de géiser', 'mosquete', 31, undefined, ['quemadura', 'aturdir'], 'dispara agua hirviendo a presión', 'laton', 'geiseres', 4, 4, 18, 4, 2100],
  ['martillo_runas', 'Martillo rúnico enano', 'martillo', 40, -0.05, ['aturdir', 'critico'], 'las runas golpean dos veces', 'acero', 'forja_enana', 4, 5, 19, 5, 3000],
  ['hacha_yunque', 'Hacha del yunque', 'hacha', 34, -0.02, ['critico'], 'templada en la forja enana', 'acero', 'forja_enana', 3, 4, 18, 4, 2100],
  ['mosquete_enano', 'Trabuco enano', 'mosquete', 33, -0.02, ['aturdir'], 'metralla de hierro', 'laton', 'forja_enana', 2, 5, 17, 4, 1900],
  ['espada_ruinas', 'Espada de las ruinas olvidadas', 'espada', 27, 0.02, ['critico'], 'hoja de un reino perdido', 'acero', 'ruinas', 3, 4, 18, 4, 2000],
  ['cetro_ruinas', 'Maza-cetro del rey enterrado', 'maza', 35, -0.03, ['aturdir', 'rayo'], 'aún guarda magia', 'eter', 'ruinas', 4, 4, 19, 5, 2800],
  ['espada_cristal', 'Espada de cristal cantor', 'espada', 26, 0.04, ['critico'], 'canta al cortar: golpes críticos', 'cristal', 'cristales', 3, 4, 18, 4, 2000],
  ['arco_prisma', 'Arco prismático', 'arco', 27, 0.05, ['rayo'], 'flechas de luz partida', 'cristal', 'cristales', 4, 4, 19, 5, 2700],
  ['lanza_luz_fria', 'Lanza de luz fría', 'lanza', 27, 0.04, ['congelar'], 'luz que congela', 'cristal', 'luz_fria', 2, 5, 17, 4, 1900],
  ['sable_fuego_fatuo', 'Sable de fuego fatuo', 'sable', 23, 0.09, ['quemadura', 'critico'], 'llama azul que no se apaga', 'eter', 'luz_fria', 4, 4, 19, 5, 2700],
  ['martillo_trueno', 'Martillo del trueno subterráneo', 'martillo', 39, -0.05, ['rayo', 'aturdir'], 'cada golpe es un trueno', 'eter', 'tormenta', 3, 5, 19, 5, 2900],
  ['mosquete_rayo', 'Mosquete de rayos', 'mosquete', 32, undefined, ['rayo'], 'dispara relámpagos', 'eter', 'tormenta', 4, 4, 19, 5, 2800],
  ['hacha_humo', 'Hacha del humo negro', 'hacha', 31, -0.01, ['veneno'], 'deja una nube ponzoñosa', 'laton', 'humo', 3, 4, 18, 4, 2000],
  ['espada_hollin', 'Espada de hollín', 'espada', 25, 0.03, ['veneno', 'quemadura'], 'quema y envenena', 'laton', 'humo', 4, 4, 19, 4, 2400],
  ['martillo_fundicion', 'Martillo de la fundición', 'martillo', 41, -0.06, ['quemadura', 'aturdir'], 'metal al rojo vivo', 'laton', 'fundicion', 4, 5, 20, 5, 3200],
  ['lanza_escoria', 'Lanza de escoria', 'lanza', 28, 0.01, ['quemadura'], 'punta fundida', 'acero', 'fundicion', 3, 4, 18, 4, 2100],
  ['sable_abismo', 'Sable del abismo', 'sable', 25, 0.1, ['critico', 'sangrado'], 'sale de la nada', 'eter', 'abismo', 4, 4, 20, 5, 3100],
  ['arco_vacio', 'Arco del vacío', 'arco', 28, 0.04, ['critico'], 'flechas que no se ven venir', 'eter', 'abismo', 3, 4, 19, 4, 2400],
  ['espada_wyrm', 'Espada de hueso de wyrm', 'espada', 29, 0.01, ['quemadura', 'sangrado'], 'arde como el aliento de un dragón', 'hueso', 'osario_dragon', 4, 4, 20, 5, 3200],
  ['lanza_dragon', 'Lanza de costilla de dragón', 'lanza', 30, 0.02, ['sangrado'], 'la costilla más larga del osario', 'hueso', 'osario_dragon', 3, 4, 19, 4, 2400],
  ['hacha_magma', 'Hacha de magma', 'hacha', 37, -0.03, ['quemadura', 'critico'], 'hoja de piedra fundida', 'laton', 'corazon', 4, 5, 20, 5, 3400],
  ['espada_nucleo', 'Espada del núcleo', 'espada', 32, 0.02, ['quemadura', 'rayo'], 'late como el corazón de la Tierra', 'eter', 'corazon', 5, 4, 21, 5, 4200],
  ['mosquete_nucleo', 'Cañón de mano del núcleo', 'mosquete', 36, -0.02, ['quemadura', 'aturdir'], 'bala de magma', 'laton', 'corazon', 5, 4, 21, 5, 4000],
  ['arco_nucleo', 'Arco del fuego primero', 'arco', 30, 0.05, ['quemadura', 'critico'], 'flechas de lava', 'eter', 'corazon', 4, 4, 21, 5, 3800],
];
PIEZAS_Z5.push(...MAS.map(([id, n, t, at, v, ef, tx, mat, bi, rz, c, nv, ra, oro]) => arma(id, n, t, at, v, ef, tx, mat, bi, rz, c, nv, ra, oro)));
export const PIEZA_Z5: Record<string, PiezaZ5> = Object.fromEntries(PIEZAS_Z5.map((p) => [p.id, p]));
export type { TipoU };
