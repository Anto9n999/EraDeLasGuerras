// v0.99.324 — LOS BIOMAS DE LAS CUEVAS DE LA Z5 PRODUCEN COMO LOS DE LA SUPERFICIE (pedido del usuario): lo que rinde un edificio
// depende del suelo que tiene alrededor. Bajo tierra no hay cielo: SOLO SE CULTIVAN SETAS (la granja es de setas y rinde según
// lo húmedo y fértil del bioma; sin sol no hay trigo), la madera es de setas gigantes y lianas, y las minas rinden según la
// roca de cada bioma. Lógica pura: peso 0..1 de una casilla para un edificio (el que no figura aquí no cambia).
import { ORDEN_BIOMAS } from '../mundo/subterraneo';

const PARED = 53, SUELO0 = 54, AGUA = 75, LAVA = 76;
type Tabla = Record<string, number>;
/** Peso por bioma (0 = no sirve). Lo que no está en la tabla vale `otro`. */
const T_ED: Record<string, { otro: number; bioma: Tabla; pared?: number; agua?: number }> = {
  // granja de SETAS: crecen en todas partes con algo de humedad, de lujo en el bosque de hongos
  granja: { otro: 0.3, bioma: { hongos: 1, selva: 0.85, geiseres: 0.75, luz_fria: 0.65, lago: 0.65, nido: 0.55, salinas: 0.1, hielo: 0.1, fundicion: 0.05, corazon: 0.05, humo: 0.1, abismo: 0.15 } },
  // madera: troncos de setas gigantes, lianas y raíces
  aserradero: { otro: 0, bioma: { hongos: 1, selva: 1, nido: 0.5, geiseres: 0.3, luz_fria: 0.3, gusanos: 0.2 } },
  cantera: { otro: 1, bioma: { hielo: 0.5 }, pared: 0.8 },
  mina: { otro: 0.15, bioma: { forja_enana: 1, fundicion: 1, gusanos: 0.8, galerias: 0.5, ruinas: 0.4, catacumbas: 0.3, corazon: 0.6 }, pared: 0.1 },
  mina_carbon: { otro: 0, bioma: { humo: 1, fundicion: 0.8, osario_dragon: 0.6, catacumbas: 0.5, gusanos: 0.4, corazon: 0.4 } },
  mina_cobre: { otro: 0.1, bioma: { ruinas: 0.8, forja_enana: 0.8, tormenta: 0.6, cristales: 0.5, geiseres: 0.4, galerias: 0.4 } },
  pozo_eter: { otro: 0, bioma: { tormenta: 1, luz_fria: 1, cristales: 0.8, corazon: 0.8, abismo: 0.6 } },
  pesqueria: { otro: 0, bioma: { lago: 0.3, geiseres: 0.3 }, agua: 1 },
};
const IDX: Record<string, number> = Object.fromEntries(ORDEN_BIOMAS.map((b, i) => [b, i]));
export const esCasillaCueva = (t: number) => t >= PARED && t <= LAVA;
/** Peso (0..1) de la casilla `t` para el edificio `ed`, o null si no es de cueva o el edificio no cambia bajo tierra. */
export function pesoCueva(ed: string, t: number): number | null {
  if (!esCasillaCueva(t)) return null;
  const d = T_ED[ed]; if (!d) return null;
  if (t === PARED) return d.pared ?? 0;
  if (t === AGUA) return d.agua ?? 0;
  if (t === LAVA || t > AGUA) return 0;
  const bi = ORDEN_BIOMAS[t - SUELO0]; // índice de suelo = índice del bioma
  return d.bioma[bi] ?? d.otro;
}
export const EDIFICIOS_CUEVA = Object.keys(T_ED);
export { IDX as INDICE_BIOMA };
