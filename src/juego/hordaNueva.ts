// v0.99.66 — 16 ENEMIGOS NUEVOS en las hordas (idea del usuario: «añade más enemigos»). Saurios de cada era con su arma
// y su TIPO DE DAÑO (lo dice su nombre: armasGuerra.tipoDanoDe), para que las armaduras especializadas del Rey sirvan:
// el ígneo y el lanzallamas queman, el de escarcha hiela, el ponzoñoso y el de brea envenenan, el arcano y el de cristal
// golpean con éter, el maza y el acorazado aplastan, el hondero y el mortero tiran piedras, el ballestero y el mosquetero
// perforan. Se suman a las hordas desde su era. Lógica pura (los dibujos, en render/unidades.ts).
import type { DefU, TipoU } from './combate';

export type ArmaHorda = 'hacha' | 'honda' | 'maza' | 'ballesta' | 'dardos' | 'escudo' | 'antorcha' | 'hielo' | 'mortero' | 'mosquete' | 'lanzallamas' | 'coraza' | 'brea' | 'baculo' | 'cristal' | 'alas';
export type TipoHordaNueva = 'saurio_hachero' | 'saurio_hondero' | 'saurio_maza' | 'saurio_ballestero' | 'saurio_ponzonoso' | 'saurio_escudero'
  | 'saurio_igneo' | 'saurio_escarcha' | 'saurio_mortero' | 'saurio_mosquetero' | 'saurio_lanzallamas' | 'saurio_acorazado' | 'saurio_brea'
  | 'saurio_arcano' | 'saurio_cristal' | 'draco_ceniza';
export interface DefHorda extends DefU { era: number; pal: { o: string; G: string; g: string; e: string; L: string }; arma: ArmaHorda }
type Extra = { distancia?: boolean; vuela?: boolean; asedio?: number; fuerte?: string[] };
const D = (nombre: string, desc: string, era: number, vida: number, ataque: number, alcance: number, vel: number, cd: number, arma: ArmaHorda, pal: DefHorda['pal'], extra: Extra = {}): DefHorda =>
  ({ nombre, desc, era, vida, ataque, alcance, vel, cd, arma, pal, ...extra, fuerte: extra.fuerte as TipoU[] | undefined });
export const HORDA_NUEVA: Record<TipoHordaNueva, DefHorda> = {
  saurio_hachero: D('Saurio hachero', 'Hacha de sílex: mucho filo de cerca.', 1, 44, 7, 1.2, 3.6, 1.1, 'hacha', { o: '#1f2a12', G: '#6a8a3a', g: '#4a6a2a', e: '#e0562a', L: '#c9c46a' }),
  saurio_hondero: D('Saurio hondero', 'Lanza piedras desde lejos (golpe contundente).', 1, 26, 5, 5.5, 3.8, 1.5, 'honda', { o: '#22200f', G: '#9a8a4a', g: '#6a6032', e: '#e0562a', L: '#e0d8a0' }, { distancia: true }),
  saurio_maza: D('Saurio de la maza', 'Maza de hueso: aplasta y aguanta.', 1, 70, 8, 1.2, 3.2, 1.4, 'maza', { o: '#1a1410', G: '#7a6a4a', g: '#5a4a32', e: '#ff4a2a', L: '#c8b88a' }),
  saurio_ballestero: D('Saurio ballestero', 'Virotes que atraviesan las cotas.', 2, 50, 11, 6.5, 3.4, 1.8, 'ballesta', { o: '#1a1a22', G: '#5a6a7a', g: '#3a4a5a', e: '#f2c230', L: '#b8c0c8' }, { distancia: true }),
  saurio_ponzonoso: D('Saurio ponzoñoso', 'Cerbatana con dardos envenenados.', 2, 40, 8, 5, 4.2, 1.3, 'dardos', { o: '#10200f', G: '#4a9a3a', g: '#2a6a22', e: '#c0ff40', L: '#a0e070' }, { distancia: true }),
  saurio_escudero: D('Saurio escudero', 'Escudo enorme: muy duro, lento.', 2, 160, 7, 1.2, 2.8, 1.4, 'escudo', { o: '#1a1410', G: '#6a5a3a', g: '#4a3e26', e: '#ff8a2a', L: '#a8946a' }, { fuerte: ['arquero', 'hondero', 'ballestero'] }),
  saurio_igneo: D('Saurio ígneo', 'Antorcha y escamas de brasa: QUEMA.', 3, 120, 15, 1.4, 4, 1.1, 'antorcha', { o: '#2a0a0a', G: '#c84a1a', g: '#8a2a10', e: '#ffe040', L: '#ffb060' }),
  saurio_escarcha: D('Saurio de escarcha', 'Lanza de hielo: HIELA y frena.', 3, 130, 13, 1.6, 3.8, 1.2, 'hielo', { o: '#0a1a2a', G: '#6ab0d8', g: '#3a7aa8', e: '#ffffff', L: '#d8f0ff' }),
  saurio_mortero: D('Saurio del mortero', 'Bombas de piedra sobre tus murallas.', 3, 90, 20, 8, 2.8, 3, 'mortero', { o: '#1a1410', G: '#7a7068', g: '#5a524a', e: '#ff4a2a', L: '#b8b0a8' }, { distancia: true, asedio: 2 }),
  saurio_mosquetero: D('Saurio mosquetero', 'Pólvora robada: balas que perforan.', 4, 140, 22, 7, 3.4, 2, 'mosquete', { o: '#1a1418', G: '#5a4a6a', g: '#3a2e4a', e: '#f2c230', L: '#a898b8' }, { distancia: true }),
  saurio_lanzallamas: D('Saurio lanzallamas', 'Mochila de vapor y fuego: QUEMA de cerca.', 4, 200, 24, 2.2, 3.4, 1.2, 'lanzallamas', { o: '#2a1a0a', G: '#a8642a', g: '#7a4418', e: '#ffe040', L: '#f0b060' }, { fuerte: ['lancero', 'espadachin', 'mosquetero'] }),
  saurio_acorazado: D('Saurio acorazado', 'Coraza remachada: aplasta muros y hombres.', 4, 380, 20, 1.4, 2.6, 1.6, 'coraza', { o: '#101418', G: '#5a646e', g: '#3a424a', e: '#ff4a2a', L: '#a8b0b8' }, { asedio: 2.5 }),
  saurio_brea: D('Saurio de la brea', 'Arroja brea hirviendo: ENVENENA.', 4, 170, 18, 4.5, 3.4, 1.6, 'brea', { o: '#0a0a08', G: '#3a3428', g: '#26221a', e: '#c0ff40', L: '#7a6a4a' }, { distancia: true }),
  saurio_arcano: D('Saurio arcano', 'Rayos de éter desde lejos.', 5, 220, 30, 6.5, 3.6, 1.6, 'baculo', { o: '#120a22', G: '#6a4aa8', g: '#4a2e7a', e: '#9ae8ff', L: '#c8b0ff' }, { distancia: true }),
  saurio_cristal: D('Guardián de cristal', 'Cuerpo de cristal arcano: golpe de éter.', 5, 420, 28, 1.5, 3.2, 1.3, 'cristal', { o: '#120a22', G: '#8a6aff', g: '#5a3ad0', e: '#ffffff', L: '#d0c0ff' }, { fuerte: ['tanque', 'automata', 'mecha'] }),
  draco_ceniza: D('Draco de ceniza', 'Dragón joven que vuela y QUEMA.', 5, 340, 32, 1.8, 7, 1.2, 'alas', { o: '#1a0a0a', G: '#5a3a3a', g: '#3a2222', e: '#ffb040', L: '#c88a6a' }, { vuela: true, fuerte: ['tanque', 'automata'] }),
};
export const ORDEN_HORDA_NUEVA = Object.keys(HORDA_NUEVA) as TipoHordaNueva[];
export const defusHorda = () => HORDA_NUEVA as Record<TipoHordaNueva, DefU>;
/** Los nuevos que pueden salir en una horda de esta era. */
export const hordaNuevaDe = (era: number): TipoU[] => ORDEN_HORDA_NUEVA.filter((t) => HORDA_NUEVA[t].era <= era) as TipoU[];
