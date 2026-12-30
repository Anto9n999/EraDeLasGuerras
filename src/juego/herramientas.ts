// HERRAMIENTAS DEL REY (pedido del usuario): además del arma, el Rey lleva un hacha y un pico y elige cuál tiene en la mano.
// · Hacha: tala árboles con varios golpes; dan madera, a veces semillas (para las parcelas del aserradero) y queda un tocón que rebrota.
// · Pico: arranca mineral de los yacimientos (los picos y su desgaste están en minerales.ts).
// Las dos se fabrican en la Mochila. Lógica pura.
import type { Coste } from './economia';

export type Mano = 'arma' | 'hacha' | 'pico';
export const MANOS: readonly Mano[] = ['arma', 'hacha', 'pico'];
export const NOMBRE_MANO: Record<Mano, string> = { arma: 'Arma', hacha: 'Hacha', pico: 'Pico' };
/** lo que hace el clic con cada cosa en la mano, para el botón de la barra y su explicación */
export const ACCION_MANO: Record<Mano, string> = { arma: 'Atacar', hacha: 'Talar', pico: 'Picar' };
export const USO_MANO: Record<Mano, string> = {
  arma: 'golpea a los enemigos hacia donde apuntas.',
  hacha: 'ponte junto a un árbol y golpéalo para sacar madera.',
  pico: 'ponte junto a una piedra o una veta y golpéala para sacar piedra y mineral.',
};
/** ¿tiene con qué? El hacha no se gasta; los picos sí, y se puede quedar sin ninguno */
export const tieneEnMano = (q: { picos: Record<number, number>; hacha?: number }, m: Mano): boolean => (m === 'pico' ? Object.values(q.picos).some((n) => n > 0) : m === 'hacha' ? (q.hacha ?? 0) >= 0 : true);
export const siguienteMano = (m: Mano): Mano => MANOS[(MANOS.indexOf(m) + 1) % MANOS.length];

export interface Hacha { nivel: number; nombre: string; color: string; luz: string; /** golpes que aguanta un árbol */ golpes: number; madera: number; /** probabilidad de semilla */ semilla: number; coste: Coste }
export const HACHAS: Hacha[] = [
  { nivel: 0, nombre: 'Hacha de piedra', color: '#8a8890', luz: '#c4c2c8', golpes: 4, madera: 12, semilla: 0.5, coste: {} },
  { nivel: 1, nombre: 'Hacha de hierro', color: '#7c8696', luz: '#d4dce6', golpes: 3, madera: 15, semilla: 0.6, coste: { madera: 30, hierro: 25, oro: 40 } },
  { nivel: 2, nombre: 'Hacha de acero', color: '#6a86a8', luz: '#e4f0fc', golpes: 2, madera: 18, semilla: 0.7, coste: { madera: 30, acero: 25, oro: 150 } },
  { nivel: 3, nombre: 'Hacha de latón', color: '#c8902c', luz: '#ffe28a', golpes: 2, madera: 24, semilla: 0.85, coste: { madera: 40, laton: 40, acero: 20, oro: 320 } },
];
export const hachaDe = (nivel?: number): Hacha => HACHAS[Math.max(0, Math.min(HACHAS.length - 1, Math.floor(nivel ?? 0)))];
/** por qué no se puede fabricar esa hacha (null = se puede). Se hacen en orden: cada una mejora la anterior */
export function motivoNoHacha(tiene: number, h: Hacha, puede: (c: Coste) => boolean): string | null {
  if (h.nivel <= tiene) return 'Ya la tienes';
  if (h.nivel > tiene + 1) return `Antes, ${HACHAS[tiene + 1].nombre.toLowerCase()}`;
  return puede(h.coste) ? null : 'Faltan recursos';
}
/** semillas que suelta un árbol al caer (azar entre 0 y 1) */
export const semillasDe = (h: Hacha, azar: number): number => (azar < h.semilla * 0.25 ? 2 : azar < h.semilla ? 1 : 0);
export const TOPE_SEMILLAS = 30;

/** el árbol más a mano: el que queda delante, y si no hay, el más cercano. `hay` dice si en esa casilla hay un árbol en pie */
export function arbolAMano(rx: number, ry: number, vx: number, vy: number, hay: (x: number, y: number) => boolean, radio = 2.3): [number, number] | null {
  let m: [number, number] | null = null, nota = 1e9; const R = Math.ceil(radio), x0 = Math.floor(rx), y0 = Math.floor(ry), l = Math.hypot(vx, vy) || 1;
  for (let y = y0 - R; y <= y0 + R; y++) for (let x = x0 - R; x <= x0 + R; x++) {
    const dx = x + 0.5 - rx, dy = y + 0.5 - ry, d = Math.hypot(dx, dy); if (d > radio || !hay(x, y)) continue;
    const n = d + (d < 0.3 ? 0 : 1 - (dx * vx + dy * vy) / d / l); if (n < nota) { nota = n; m = [x, y]; }
  }
  return m;
}
