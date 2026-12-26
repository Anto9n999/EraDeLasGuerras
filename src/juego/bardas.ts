// v0.99.45: bardas (armaduras para las monturas y bestias de guerra). Cada bestia adulta puede llevar una; se
// desbloquean por era, cuestan recursos al ponerlas y cambian de verdad la vida, el ataque y la velocidad.
// Se ven dibujadas sobre el cuerpo de la bestia (render/bardas.ts).
import type { Recurso } from './economia';

export type IdBarda = 'cuero' | 'malla' | 'placas' | 'vapor' | 'eter';
export interface DefBarda {
  nombre: string; icono: string; era: number; coste: Partial<Record<Recurso, number>>;
  /** Extras: vida y ataque en fracción (+0.3 = +30 %), vel como multiplicador. */
  vida: number; ataque: number; vel: number; desc: string;
  /** Colores del dibujo: base, sombra, brillo y adorno. */
  col: [string, string, string, string];
}
export const BARDAS: Record<IdBarda, DefBarda> = {
  cuero: { nombre: 'Barda de cuero', icono: '🟫', era: 1, coste: { oro: 60, madera: 40 }, vida: 0.15, ataque: 0, vel: 1, desc: 'Cuero curtido y cosido: ligera y barata.', col: ['#8a5a30', '#5a3a1e', '#b07a48', '#e8d0a0'] },
  malla: { nombre: 'Barda de malla', icono: '⛓', era: 2, coste: { hierro: 70, oro: 90 }, vida: 0.3, ataque: 0, vel: 0.97, desc: 'Cota de anillas de hierro: para tajos y mordiscos.', col: ['#8a929c', '#5a626c', '#c4ccd4', '#b8322e'] },
  placas: { nombre: 'Barda de placas', icono: '🛡', era: 3, coste: { hierro: 160, oro: 160 }, vida: 0.6, ataque: 0, vel: 0.88, desc: 'Placas de acero batido: aguanta muchísimo pero pesa.', col: ['#96a0ac', '#5e6874', '#ccd4dc', '#e0b040'] },
  vapor: { nombre: 'Barda de vapor', icono: '⚙', era: 4, coste: { laton: 80, carbon: 60, oro: 220 }, vida: 0.35, ataque: 0.25, vel: 1, desc: 'Latón con una calderita que empuja cada embestida.', col: ['#b47a2c', '#744a1a', '#ecc068', '#ff8a2a'] },
  eter: { nombre: 'Barda de éter', icono: '✦', era: 5, coste: { acero: 90, eter: 40, oro: 400 }, vida: 0.3, ataque: 0.15, vel: 1.12, desc: 'Tela de éter con runas que brillan: protege y aligera.', col: ['#3a2a6a', '#22184a', '#6a5aba', '#7ae8ff'] },
};
export const ORDEN_BARDAS = Object.keys(BARDAS) as IdBarda[];
export const esBarda = (v: unknown): v is IdBarda => typeof v === 'string' && v in BARDAS;

export function motivoNo(id: IdBarda, era: number, adulta: boolean, puedePagar: boolean): string | null {
  const d = BARDAS[id];
  if (!adulta) return 'Es una cría';
  if (era < d.era) return `Desde la era ${d.era}`;
  if (!puedePagar) return 'Faltan recursos';
  return null;
}
/** Efecto de una barda (sin barda: nada). */
export function efectos(id?: IdBarda | null): { vida: number; ataque: number; vel: number } {
  const d = id && esBarda(id) ? BARDAS[id] : null;
  return d ? { vida: d.vida, ataque: d.ataque, vel: d.vel } : { vida: 0, ataque: 0, vel: 1 };
}
/** Multiplicador único para una bestia del ejército (su "mult" sube vida y ataque a la vez). */
export const multUnidad = (id?: IdBarda | null) => { const e = efectos(id); return 1 + (e.vida + e.ataque) / 2; };

/** nombre corto, para las casillas del criadero */
export const CORTO: Record<IdBarda, string> = { cuero: 'Cuero', malla: 'Malla', placas: 'Placas', vapor: 'Vapor', eter: 'Éter' };
