/** v0.99.27: guardianes legendarios de la ciudadela y mejoras permanentes del bestiario completo.
 *  Los guardianes se reclutan una vez con esquirlas de luna (luna roja), salen a defender la ciudad cada noche
 *  y vuelven a la ciudadela al amanecer; si caen, regresan la noche siguiente. */
import type { DefU, TipoU } from './combate';

export type TipoGuardian = 'vigia_lunar' | 'centinela_hierro' | 'cazadora_sombras' | 'farolero_eterno' | 'dragon_luna';
export interface DefGuardian extends DefU { esquirlas: number; icono: string }
const NOC = ['lamesombras', 'trepatejados', 'acechador', 'cambiapiel', 'polilla', 'bruma'] as TipoU[];
export const GUARDIANES: Record<TipoGuardian, DefGuardian> = {
  vigia_lunar: { icono: '🏹', esquirlas: 1, nombre: 'Vigía lunar', desc: 'Arquera de plata: derriba polillas y trepatejados desde lejos.', vida: 170, ataque: 18, alcance: 7, vel: 4.4, cd: 1.1, distancia: true, fuerte: ['polilla', 'trepatejados'] as TipoU[] },
  centinela_hierro: { icono: '🛡', esquirlas: 2, nombre: 'Centinela de hierro', desc: 'Armadura viviente: aguanta lo que le echen a las puertas del castillo.', vida: 650, ataque: 14, alcance: 1.3, vel: 3.2, cd: 1.2 },
  cazadora_sombras: { icono: '🗡', esquirlas: 3, nombre: 'Cazadora de sombras', desc: 'Rápida y letal contra todo lo que sale de noche.', vida: 240, ataque: 26, alcance: 1.2, vel: 6.2, cd: 0.8, fuerte: NOC },
  farolero_eterno: { icono: '🏮', esquirlas: 3, nombre: 'Farolero eterno', desc: 'Su farol nunca se apaga: los lamesombras y la bruma huyen de él.', vida: 280, ataque: 12, alcance: 1.6, vel: 4, cd: 1, fuerte: ['lamesombras', 'bruma'] as TipoU[] },
  dragon_luna: { icono: '🐉', esquirlas: 6, nombre: 'Dragón de la luna', desc: 'Vuela sobre la ciudad y escupe fuego plateado.', vida: 520, ataque: 30, alcance: 3.5, vel: 5, cd: 1.4, vuela: true, distancia: true, fuerte: NOC },
};
export const ORDEN_GUARDIANES = Object.keys(GUARDIANES) as TipoGuardian[];
export const esGuardian = (t: string): t is TipoGuardian => t in GUARDIANES;
export function motivoNoReclutar(tiene: string[], id: TipoGuardian, esquirlas: number): string | null {
  if (tiene.includes(id)) return 'Ya vela por tu ciudad';
  if (esquirlas < GUARDIANES[id].esquirlas) return `Necesitas ${GUARDIANES[id].esquirlas} esquirlas de luna`;
  return null;
}

// ---------------- bestiario completo: mejoras permanentes ----------------
export interface Progreso {
  /** clanes de horda con sus 10 guerreros vencidos (0-10) */ clanes: number;
  /** tipos de criatura nocturna abatidos / total */ noc: number; nocTotal: number;
  /** criaturas de cueva anotadas / total */ cueva: number; cuevaTotal: number;
  /** jefes de mazmorra distintos vencidos (0-5) */ jefes: number;
}
export interface Hito { id: string; nombre: string; hecho: boolean; prog: string; premio: string }
export interface Bonos { ataque: number; animo: number; prod: number; oro: number }
export function hitos(p: Progreso): Hito[] {
  const cuevaF = p.cueva / Math.max(1, p.cuevaTotal);
  return [
    { id: 'clanes', nombre: 'Cazador de clanes', hecho: p.clanes >= 10, prog: `${p.clanes}/10 clanes completos`, premio: '+3 % de ataque por cada clan completo' },
    { id: 'noche', nombre: 'Señor de la noche', hecho: p.noc >= p.nocTotal, prog: `${p.noc}/${p.nocTotal} criaturas de la noche abatidas`, premio: '+5 % de ataque y +6 de ánimo al completarlo' },
    { id: 'cueva_mitad', nombre: 'Espeleólogo', hecho: cuevaF >= 0.5, prog: `${p.cueva}/${p.cuevaTotal} criaturas de cueva anotadas`, premio: '+5 % de producción con la mitad' },
    { id: 'cueva', nombre: 'Señor de las profundidades', hecho: p.cueva >= p.cuevaTotal, prog: `${p.cueva}/${p.cuevaTotal}`, premio: '+5 % más de producción con todas' },
    { id: 'jefes', nombre: 'Matajefes', hecho: p.jefes >= 5, prog: `${p.jefes}/5 jefes de mazmorra distintos`, premio: '+4 % de oro por cada jefe distinto' },
  ];
}
export function bonos(p: Progreso): Bonos {
  const nocOk = p.noc >= p.nocTotal, cuevaF = p.cueva / Math.max(1, p.cuevaTotal);
  return {
    ataque: 0.03 * Math.min(10, p.clanes) + (nocOk ? 0.05 : 0),
    animo: nocOk ? 6 : 0,
    prod: (cuevaF >= 0.5 ? 0.05 : 0) + (cuevaF >= 1 ? 0.05 : 0),
    oro: 0.04 * Math.min(5, p.jefes),
  };
}
