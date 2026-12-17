// v0.99.157 — PALETA DE TIER (pedido del usuario: «recolorea dependiendo del tier del vehículo: que todo tenga una paleta
// de tier»). Cada máquina (blindados, artillería, voladores, barcos y vehículos de la Z4) pertenece a un tier, y su metal
// de adorno se pinta con el color de ese tier: así se ve de un vistazo lo avanzada que es.
//   1 · Bronce (madera y bronce: eras 2-3, barcos de tier 1)
//   2 · Cobre (hierro y cobre rojizo: era 4, barcos de tier 2)
//   3 · Latón (latón dorado y éter: era 5, barcos de tier 3) — el aspecto de siempre
//   4 · Polar (acero plateado y azul hielo: todo lo de la Z4)
// Lógica pura.
import { DEFU, type TipoU } from './combate';
import { BARCOS } from './armada';
import { esZ4 } from './vehiculosZ4';
import { esPolar } from './ascenso';

export type Tier = 1 | 2 | 3 | 4;
export const NOMBRE_TIER: Record<Tier, string> = { 1: 'Bronce', 2: 'Cobre', 3: 'Latón', 4: 'Polar' };
/** Color de muestra de cada tier (para el panel). */
export const COLOR_TIER: Record<Tier, string> = { 1: '#a8642a', 2: '#c8603a', 3: '#c8902c', 4: '#b8d8f0' };

/** Tier de una máquina o barco (null si no es una máquina: soldados, jinetes, bestias…). */
export function tierMaquina(t: TipoU | string): Tier | null {
  if (esZ4(t) || esPolar(t)) return DEFU[t as TipoU]?.montura ? null : 4;
  const b = (BARCOS as Record<string, { tier: number }>)[t];
  if (b) return Math.min(4, Math.max(1, b.tier)) as Tier;
  const d = DEFU[t as TipoU];
  if (!d || !MAQUINAS_TIER.has(t)) return null;
  const era = d.era ?? 3;
  return era <= 3 ? 1 : era === 4 ? 2 : 3;
}
/** Máquinas de tierra y aire con tier (los barcos salen de armada.ts). */
export const MAQUINAS_TIER = new Set<string>(['tanque', 'tanque_ligero', 'tanque_pesado', 'coche_blindado', 'artilleria', 'obus', 'catapulta', 'ariete', 'lanzallamas_vapor', 'mecha',
  'ornitoptero', 'submarino', 'fortaleza', 'dirigible', 'dirigible_guerra', 'globo_bombas', 'zepelin_cazador', 'zepelin_bombardero', 'acorazado_celeste']);

/** ¿La mueve el éter? (echa vapor azul de éter en vez de vapor blanco) */
export const vaEter = (t: TipoU | string) => ((DEFU[t as TipoU]?.coste as Record<string, number> | undefined)?.eter ?? 0) > 0 || /eter/.test(t);
/** Máquinas de vapor sin chimenea a la vista (el vapor sale de sus válvulas). */
export const VAPOR_SIN_CHIMENEA = new Set<string>(['mecha', 'lanzallamas_vapor', 'tanque', 'trineo_vapor']);
