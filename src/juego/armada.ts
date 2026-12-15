// v0.99.60 — LA ARMADA DE GUERRA (idea del usuario). Barcos de guerra en 3 tiers y varias clases: son lo que más vida,
// daño y alcance tiene del juego. Se botan en el ASTILLERO (junto al Puerto) y atracan en los MUELLES que trazas sobre el
// agua como las murallas (cada 3 casillas de muelle, un amarre). Cuando el Rey zarpa, la flota atracada sale con él;
// al desembarcar, vuelve a puerto (y allí se repara).
// Progresión: tier 1 (patrulla, corbeta, transporte) para tomar las ISLAS del Poniente → con sus saberes, tier 2
// (fragata, crucero, portazepelines) para abrir brecha en las TIERRAS REINADAS → con sus materiales, tier 3
// (acorazado y leviatán de éter): hegemonía en el mar. Lógica pura.
import type { TipoU } from './combate';
import type { Recurso } from './economia';
import type { IdSaber } from './islas';
import type { Materiales, IdMat } from './confin';

export type TipoBarco = 'patrulla' | 'corbeta' | 'transporte' | 'fragata_guerra' | 'crucero' | 'portazepelines' | 'acorazado' | 'leviatan_eter';
export interface DefBarco {
  clase: string; tier: 1 | 2 | 3;
  /** plazas para tropas (a bordo del Rey) */
  carga: number;
  /** puede llevar máquinas (tanques, artillería…) */
  vehiculos?: boolean;
  /** zepelines cazadores que despega al zarpar */
  zepelines?: number;
  /** materiales de las Tierras Reinadas que pide (tier 3) */
  mat?: Materiales;
}
export const BARCOS: Record<TipoBarco, DefBarco> = {
  patrulla: { clase: 'Patrulla', tier: 1, carga: 2 },
  corbeta: { clase: 'Corbeta', tier: 1, carga: 4 },
  transporte: { clase: 'Transporte de tropas y vehículos', tier: 1, carga: 14, vehiculos: true },
  fragata_guerra: { clase: 'Fragata', tier: 2, carga: 6 },
  crucero: { clase: 'Crucero de guerra', tier: 2, carga: 6 },
  portazepelines: { clase: 'Portazepelines', tier: 2, carga: 4, zepelines: 2 },
  acorazado: { clase: 'Acorazado', tier: 3, carga: 8, mat: { laton: 4, brea: 4 } },
  leviatan_eter: { clase: 'Acorazado de éter', tier: 3, carga: 10, vehiculos: true, zepelines: 1, mat: { eter: 6, cristal: 4, sello: 1 } },
};
export const ORDEN_BARCOS = Object.keys(BARCOS) as TipoBarco[];
export const esBarco = (t: string): t is TipoBarco => t in BARCOS;

/** Plazas a bordo del barco del Rey (sin barcos de guerra). */
export const PLAZAS_REY = 6;
/** Plazas para tropas de toda la flota (más las del barco del Rey). */
export const plazasTropas = (flota: string[]) => PLAZAS_REY + flota.reduce((a, t) => a + (esBarco(t) ? BARCOS[t].carga : 0), 0);
/** ¿Puede embarcar máquinas (tanques, artillería…)? Solo con un transporte o un leviatán. */
export const llevaVehiculos = (flota: string[]) => flota.some((t) => esBarco(t) && BARCOS[t].vehiculos);
/** Zepelines cazadores que despegan de los portaaviones al zarpar. */
export const zepelines = (flota: string[]) => flota.reduce((a, t) => a + (esBarco(t) ? BARCOS[t].zepelines ?? 0 : 0), 0);

/** Muelles: cada 3 casillas, un amarre (un barco de guerra). */
export const CASILLAS_AMARRE = 3;
export const amarres = (casillasMuelle: number) => Math.floor(casillasMuelle / CASILLAS_AMARRE);
export const costeMuelle = (era: number): Partial<Record<Recurso, number>> => (era >= 3 ? { madera: 10, piedra: 8, hierro: 2 } : { madera: 12, piedra: 6 });

/** Saberes de las islas que pide el tier 2 (hay que haber tomado islas de varios tipos). */
export const SABERES_TIER2 = 2;
export interface Progreso { astillero: boolean; amarresLibres: number; saberes: Partial<Record<IdSaber, number>>; mat: Materiales; era: number; eraBarco: number }
/** Por qué no se puede botar ese barco ahora (null = se puede). */
export function motivoNo(t: TipoBarco, p: Progreso): string | null {
  const d = BARCOS[t];
  if (!p.astillero) return 'Necesitas un Astillero junto al Puerto.';
  if (p.era < p.eraBarco) return `Llega en una era posterior.`;
  if (d.tier >= 2) { const n = Object.values(p.saberes).filter((v) => (v ?? 0) > 0).length; if (n < SABERES_TIER2) return `Tier 2: toma islas del Poniente con tu flota de tier 1 (tienes ${n} de ${SABERES_TIER2} saberes distintos).`; }
  if (d.mat) for (const [m, q] of Object.entries(d.mat) as [IdMat, number][]) if ((p.mat[m] ?? 0) < q) return `Tier 3: faltan materiales de las Tierras Reinadas (${q} de ${m}).`;
  if (p.amarresLibres <= 0) return 'No hay amarres libres: traza más muelles en el agua (3 casillas por barco).';
  return null;
}
/** Multiplicador de vida y fuego por la categoría del astillero (mejorasEra). */
export const multAstillero = (v: number) => v;
/** Vida que recupera un barco atracado (fracción por segundo). */
export const REPARA_PUERTO = 0.01;
/** Ids de tropas que no caben en el barco por ser máquinas (si no hay transporte). */
export function quienSube<T extends { tipo: string }>(tropas: T[], flota: string[], esMaquina: (t: string) => boolean): { suben: T[]; quedan: T[] } {
  const cap = plazasTropas(flota), veh = llevaVehiculos(flota), suben: T[] = [], quedan: T[] = [];
  for (const u of tropas) (suben.length < cap && (veh || !esMaquina(u.tipo)) ? suben : quedan).push(u);
  return { suben, quedan };
}
export type { TipoU };
