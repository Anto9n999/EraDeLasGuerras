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
export const PIEZA_Z5: Record<string, PiezaZ5> = Object.fromEntries(PIEZAS_Z5.map((p) => [p.id, p]));
export type { TipoU };
