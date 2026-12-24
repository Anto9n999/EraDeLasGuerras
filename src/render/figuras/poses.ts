// FIGURAS: las poses de cada animación. Sin píxeles: solo dónde van los pies, las manos, la inclinación y el arma (y hacia arriba).
import type { Anim } from '../animar';
import type { V2 } from './lapiz';

/** cómo se maneja el arma */
export type Manejo = 'asta' | 'filo' | 'mazo' | 'fuego' | 'arco' | 'tiro' | 'vara' | 'punos';
export interface Pose {
  /** cuánto baja el cuerpo */ baja: number; /** adelanta los hombros */ incl: number; cab: V2;
  /** pie cercano y pie lejano: [adelante, alto] */ pA: V2; pB: V2;
  /** mano del arma, ángulo del arma (0 = arriba) y la otra mano */ mano: V2; ang: number; otra: V2; dosManos?: boolean;
  /** cuerda del arco: 0 suelta, 1 tensa */ tensa?: number; vuelo: number; giro: number; cerrados?: boolean; suelta?: boolean; grito?: boolean;
}
const G = Math.PI / 180;
type Arma = Pick<Pose, 'mano' | 'ang' | 'otra' | 'dosManos'>;
const QUIETO: Record<Manejo, Arma> = {
  asta: { mano: [4, 5.9], ang: 0, otra: [-2.5, 4.9] },
  filo: { mano: [3.4, 5.1], ang: 24 * G, otra: [-2.5, 4.9] },
  mazo: { mano: [4, 4.8], ang: 14 * G, otra: [-2.5, 4.9] },
  fuego: { mano: [1.6, 5.3], ang: 48 * G, otra: [3, 6.5], dosManos: true },
  arco: { mano: [4.4, 6], ang: 0, otra: [-2.4, 4.9] },
  tiro: { mano: [3.3, 5.3], ang: 0, otra: [-2.5, 4.9] },
  vara: { mano: [4, 5.9], ang: 0, otra: [-2.4, 4.9] },
  punos: { mano: [3, 5], ang: 60 * G, otra: [-2.6, 4.8] },
};
type Golpe = [mano: V2, ang: number, otra: V2, incl: number, baja: number, pA: number, pB: number, dos?: boolean, tensa?: number];
const GOLPES: Record<Manejo, Golpe[]> = {
  asta: [[[0.2, 6.6], 86, [2.6, 6.7], -0.7, 0.4, -1.5, 1.2, true], [[4.4, 7], 90, [2, 6.8], 1.3, 0.7, -2.4, 2.7, true], [[4.2, 6.9], 91, [1.8, 6.7], 1.1, 0.7, -2.4, 2.6, true], [[2.8, 6.3], 50, [-1, 5.8], 0.3, 0.2, -1.6, 1.4]],
  filo: [[[2.6, 11.4], -56, [-2.9, 6], -0.8, 0.2, -1.7, 1.2], [[5, 7.6], 72, [-2.9, 5.2], 1.2, 0.6, -2.3, 2.6], [[4.4, 4.6], 128, [-2.7, 5.4], 1.1, 0.8, -2.3, 2.5], [[3.9, 5], 66, [-2.5, 5], 0.4, 0.2, -1.5, 1.4]],
  mazo: [[[1.6, 11.8], -42, [0.9, 10.4], -0.9, -0.2, -1.6, 1.2, true], [[4.7, 8], 66, [2.9, 7.2], 1.3, 0.6, -2.3, 2.6, true], [[4.4, 5], 108, [2.4, 5.4], 1.5, 1.2, -2.3, 2.6, true], [[3.8, 5.2], 60, [-1.6, 5], 0.5, 0.4, -1.5, 1.4]],
  fuego: [[[0.9, 7.5], 90, [3.7, 7.5], -0.1, 0.3, -1.8, 1.6, true], [[-0.1, 7.7], 82, [2.7, 7.9], -0.9, 0.2, -2, 1.5, true], [[0.4, 7.6], 86, [3.2, 7.7], -0.5, 0.2, -1.9, 1.6, true], [[1.1, 6.6], 70, [3.4, 7.2], -0.1, 0.1, -1.6, 1.4, true]],
  arco: [[[4.5, 7.8], 0, [-0.7, 8], -0.3, 0.2, -1.8, 1.7, true, 1], [[4.7, 7.8], 0, [-1.9, 8.2], -0.4, 0.2, -1.8, 1.7, false, 0], [[4.6, 7.6], 4, [-2, 7.6], -0.2, 0.2, -1.8, 1.6, false, 0], [[3.9, 6.8], 0, [-2.4, 5.6], 0, 0, -1.4, 1.3, false, 0]],
  tiro: [[[-0.6, 11.6], -50, [2.6, 7.6], -1, 0.3, -1.7, 1.4], [[4.9, 8.6], 62, [-2.9, 5.4], 1.1, 0.4, -2.2, 2.4], [[4.6, 6.4], 105, [-2.8, 5.2], 1, 0.5, -2.2, 2.3], [[3.7, 5.6], 30, [-2.5, 5], 0.3, 0.1, -1.4, 1.3]],
  vara: [[[2.4, 7.6], -14, [-2.6, 7], -0.7, 0.1, -1.6, 1.3], [[4.8, 8], 32, [-3, 6.4], 0.9, 0.4, -2.1, 2.3], [[4.7, 7.8], 30, [-3, 6.6], 0.8, 0.3, -2.1, 2.2], [[3.8, 6.6], 8, [-2.5, 5.4], 0.2, 0, -1.4, 1.3]],
  punos: [[[0.8, 7.4], 60, [-3, 6], -0.9, 0.3, -1.7, 1.3], [[5.4, 7.6], 85, [-2.9, 5.2], 1.4, 0.5, -2.4, 2.7], [[5.1, 7.2], 90, [-2.8, 5], 1.2, 0.6, -2.4, 2.6], [[3.5, 5.6], 60, [-2.6, 4.9], 0.4, 0.1, -1.5, 1.4]],
};
export const N_ANDAR = 8;
/** La pose de una figura. En «andar», `i` va de 0 a 4 con decimales (8 fotogramas por ciclo). */
export function pose(a: Anim, i: number, mj: Manejo): Pose {
  const q = QUIETO[mj], base: Pose = { baja: 0, incl: 0, cab: [0, 0], pA: [-1.35, 0], pB: [1.35, 0], ...q, vuelo: 0, giro: 0 };
  if (a === 'reposo') { const r = i % 4 < 2 ? 0 : 0.34; return { ...base, baja: r, cab: [0, 0], mano: [q.mano[0], q.mano[1] - r], otra: [q.otra[0], q.otra[1] - r], vuelo: i % 4 === 1 || i % 4 === 2 ? 0.25 : 0 }; }
  if (a === 'andar') {
    const f = ((Math.floor(i * 2) % N_ANDAR) / N_ANDAR) * Math.PI * 2, c = Math.cos(f), s = Math.sin(f), baja = 0.62 * c * c - 0.12, br = c * 0.75;
    return { ...base, baja, incl: 0.35, cab: [0.1, 0], pA: [-c * 2.3, Math.max(0, s) * 1.45], pB: [c * 2.3, Math.max(0, -s) * 1.45], vuelo: 0.9 + s * 0.25,
      mano: [q.mano[0] - br * (q.dosManos ? 0.15 : 0.7), q.mano[1] - baja + Math.abs(c) * 0.15], ang: q.ang + (mj === 'filo' || mj === 'mazo' ? c * 0.1 : 0), otra: q.dosManos ? [q.otra[0], q.otra[1] - baja] : [q.otra[0] + br * 1.9, q.otra[1] - baja + Math.abs(c) * 0.5] };
  }
  if (a === 'herido') return { ...base, baja: 0.5, incl: -1.5, cab: [-0.5, -0.3], pA: [-2.1, 0], pB: [1.1, i ? 0 : 0.5], mano: [q.mano[0] - 0.4, q.mano[1] + 0.7], ang: q.ang - 0.35, otra: [q.dosManos ? 1.8 : -3.1, 7], dosManos: false, vuelo: -0.6, cerrados: true };
  if (a === 'muerte') {
    if (i < 1) return { ...base, baja: 0.7, incl: -1.7, cab: [-0.7, -0.2], pA: [-2, 0], pB: [1.1, 0.4], mano: [3, 6.6], ang: 0.5, otra: [-3, 7.2], dosManos: false, vuelo: -0.6, cerrados: true };
    if (i < 2) return { ...base, baja: 2.3, incl: -1.1, cab: [-0.6, -0.8], pA: [-2, 0], pB: [1.4, 0], mano: [3.2, 3.4], ang: 1.3, otra: [-2.8, 3.8], dosManos: false, vuelo: 0, cerrados: true, suelta: true };
    return { ...base, baja: 0, incl: 0.2, pA: [-0.9, 0.2], pB: [1.1, 0.5], mano: [3.1, 5.6], ang: 0.2, otra: [-2.4, 5.4], dosManos: false, giro: Math.PI / 2, cerrados: true, suelta: true };
  }
  const g = GOLPES[mj][Math.min(3, Math.max(0, Math.floor(i)))];
  return { ...base, mano: g[0], ang: g[1] * G, otra: g[2], incl: g[3], baja: g[4], pA: [g[5], 0], pB: [g[6], 0], dosManos: g[7], tensa: g[8], vuelo: g[3] * 0.8, grito: i >= 1 && i < 3 && (mj === 'filo' || mj === 'mazo' || mj === 'asta' || mj === 'punos') };
}
