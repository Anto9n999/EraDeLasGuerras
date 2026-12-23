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
import type { TipoBarcoZ4 } from './vehiculosZ4';

export type TipoBarco = 'patrulla' | 'corbeta' | 'transporte' | 'fragata_guerra' | 'crucero' | 'portazepelines' | 'acorazado' | 'leviatan_eter' | TipoBarcoZ4;
export interface DefBarco {
  clase: string; tier: 1 | 2 | 3 | 4;
  /** v0.99.153: tier 4 (Z4): premio de los reinos del hielo (orden de rendición que lo abre) */
  premio?: number;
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
  // v0.99.153: tier 4, los barcos rompehielos de la Z4 (premio del 3.er reino del hielo que se rinde; vehiculosZ4.ts)
  corbeta_polar: { clase: 'Corbeta rompehielos', tier: 4, carga: 6, premio: 3, mat: { petroleo: 6, hierro_meteorico: 3 } },
  destructor_polar: { clase: 'Destructor', tier: 4, carga: 8, premio: 3, mat: { petroleo: 10, hierro_meteorico: 6, cobre_glacial: 4 } },
  crucero_rapido: { clase: 'Crucero de batalla rápido', tier: 4, carga: 6, premio: 3, mat: { petroleo: 8, antracita: 4, barba_ballena: 2 } },
  carguero_polar: { clase: 'Carguero rompehielos', tier: 4, carga: 22, vehiculos: true, premio: 3, mat: { petroleo: 5, lana_mamut: 3 } },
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
export interface Progreso { astillero: boolean; amarresLibres: number; saberes: Partial<Record<IdSaber, number>>; mat: Materiales; era: number; eraBarco: number; /** reinos del hielo rendidos (tier 4) */ rendidos?: number }
/** Por qué no se puede botar ese barco ahora (null = se puede). */
export function motivoNo(t: TipoBarco, p: Progreso): string | null {
  const d = BARCOS[t];
  if (!p.astillero) return 'Necesitas un Astillero junto al Puerto.';
  if (p.era < p.eraBarco) return `Llega en una era posterior.`;
  if (d.premio !== undefined) { if ((p.rendidos ?? 0) < d.premio) return `Tier 4: es el premio del ${d.premio}.º reino del hielo que se te rinda (llevas ${p.rendidos ?? 0}).`; }
  else if (d.tier >= 2) { const n = Object.values(p.saberes).filter((v) => (v ?? 0) > 0).length; if (n < SABERES_TIER2) return `Tier 2: toma islas del Poniente con tu flota de tier 1 (tienes ${n} de ${SABERES_TIER2} saberes distintos).`; }
  if (d.mat) for (const [m, q] of Object.entries(d.mat) as [IdMat, number][]) if ((p.mat[m] ?? 0) < q) return d.tier === 4 ? `Tier 4: faltan materiales del norte (${q} de ${m}).` : `Tier 3: faltan materiales de las Tierras Reinadas (${q} de ${m}).`;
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

// ---------------- v0.99.61: bombardeo, puertos avanzados y asaltos piratas a los muelles ----------------
/** BOMBARDEO NAVAL: desde el agua, cada barco de guerra lanza una salva cada pocos segundos contra la guarnición de
 *  las ciudades costeras de las Tierras Reinadas (y contra los piratas que asaltan tus muelles), mucho más lejos que
 *  su alcance normal. Los de más tier pegan bastante más: el tier 1 apenas araña, el tier 3 arrasa la costa. */
export const ALCANCE_BOMBARDEO = 16;
export const CADENCIA_SALVA = 2.5;
export const PODER_SALVA: Record<1 | 2 | 3 | 4, number> = { 1: 0.4, 2: 1.1, 3: 1.9, 4: 2.6 };
export const danoSalva = (t: TipoBarco, ataque: number, mult = 1) => Math.round(ataque * mult * PODER_SALVA[BARCOS[t].tier] * CADENCIA_SALVA * 0.5);
/** Objetivo de una salva: el enemigo más cercano dentro del alcance que sea de una ciudad (o de un asalto). */
export function objetivoSalva<T extends { x: number; y: number }>(barco: { x: number; y: number }, enemigos: T[]): T | null {
  let mejor: T | null = null, d0 = ALCANCE_BOMBARDEO;
  for (const e of enemigos) { const d = Math.hypot(e.x - barco.x, e.y - barco.y); if (d <= d0) { d0 = d; mejor = e; } }
  return mejor;
}

/** PUERTO AVANZADO: una isla del Poniente conquistada sirve de base: cerca de ella la flota se repara sin volver a casa. */
export const RADIO_PUERTO_AVANZADO = 10;
export const REPARA_AVANZADO = 0.02;
export function puertoAvanzado<I extends { clave: string; x: number; y: number; rx: number; ry: number }>(x: number, y: number, islas: I[], conquistadas: string[]): I | null {
  for (const l of islas) if (conquistadas.includes(l.clave) && Math.hypot((x - l.x) / (l.rx + RADIO_PUERTO_AVANZADO), (y - l.y) / (l.ry + RADIO_PUERTO_AVANZADO)) <= 1) return l;
  return null;
}

/** ASALTOS PIRATAS A LOS MUELLES: si tienes muelles, cada cierto tiempo llegan corsarios a quemarlos.
 *  Los barcos atracados y las torres los rechazan; si llegan, cada muelle aguanta según la era y se quema. */
export const CLAVE_ASALTO = 'pirata:muelle'; // al hundirlos todos, el combate da el botín de piratas
export const ESPERA_ASALTO = 420;
export const MIN_MUELLES_ASALTO = 3;
export const vidaMuelle = (era: number) => 60 + 40 * era;
export const DANO_PIRATA_MUELLE = 12;
export const RADIO_QUEMA = 2.2;
export function flotaAsalto(era: number, amarres: number): TipoU[] {
  const n = Math.min(8, 1 + era + Math.floor(amarres / 2)), out: TipoU[] = [];
  for (let i = 0; i < n; i++) out.push(era >= 3 && i % 3 === 2 ? 'fragata_pirata' : 'pirata');
  return out;
}
export const botinAsalto = (era: number) => ({ oro: 120 * era });
/** Daño a los muelles: devuelve las claves de muelle que se queman del todo. */
export function quemarMuelles(dano: Record<number, number>, cerca: number[], dps: number, dt: number, vida: number): number[] {
  const caen: number[] = [];
  for (const k of cerca) { dano[k] = (dano[k] ?? 0) + dps * dt; if (dano[k] >= vida) { caen.push(k); delete dano[k]; } }
  return caen;
}
/** Los muelles se reparan solos poco a poco cuando no hay asalto (fracción de vida por segundo). */
export const REPARA_MUELLE = 0.02;
/** v0.99.438: a qué lado de su amarre cabe el barco i (tres casillas de agua de ancho): lo que se aparta de la casilla del muelle */
export function lado(x: number, y: number, i: number, agua: (x: number, y: number) => boolean): [number, number] {
  const a = i % 2 ? 1.6 : -1.6;
  for (const [dx, dy] of [[a, 0], [-a, 0], [0, 1.4], [0, -1.1]] as [number, number][]) { const X = x + Math.sign(dx) * 2, Y = y + Math.sign(dy); if (agua(X - 1, Y) && agua(X, Y) && agua(X + 1, Y)) return [dx, dy]; }
  return [0, 1.9];
}
