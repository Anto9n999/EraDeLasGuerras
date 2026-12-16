// v0.99.76 — LOS ENEMIGOS USAN LAS ARMAS DEL ARSENAL. Los caudillos de los clanes (en las hordas y en sus fortalezas),
// los jefes saurios (pasos, islas, campamentos) y los guardianes de las mazmorras llevan un arma de verdad de la
// armería de guerra: se ve en su mano, pega más según su material, hace el tipo de daño de esa arma (fuego, golpes,
// balas, éter, frío…: tu armadura lo para o no) y, al vencerlos, a veces la sueltan y es tuya.
// Lógica pura.
import { PIEZA_GUERRA, MATS_GUERRA, TIPOS_GUERRA, tipoDanoDe, type IdTipoGuerra, type IdMatGuerra, type TipoDano } from './armasGuerra';

/** Las armas de cada clan de la horda (hordas.ts CLANES): su estilo de lucha. */
export const ARMAS_CLAN: Record<string, IdTipoGuerra[]> = {
  barro: ['maza_armas', 'mangual', 'hacha_batalla'],
  colmillo: ['garras', 'cuchillas', 'espada_dentada'],
  ceniza: ['lanzallamas', 'lanza_ignea', 'hacha_doble'],
  escarcha: ['vara_escarcha', 'alabarda', 'martillo_pesado'],
  pantano: ['tridente', 'kusarigama', 'latigo'],
  hueso: ['guadana', 'hoz_guerra', 'mandoble'],
  tormenta: ['vara_tormenta', 'hoja_tesla', 'jabalinas'],
  engranaje: ['martillo_vapor', 'sierra_vapor', 'canon_vapor'],
  humo: ['trabuco', 'pistola_vapor', 'mosquete_largo'],
  eter: ['vara_eter', 'pistola_eter', 'vara_vacio'],
};
/** Jefes saurios sin clan (pasos, islas, campamentos). */
export const ARMAS_JEFE: IdTipoGuerra[] = ['espada_bastarda', 'hacha_batalla', 'alabarda', 'cimitarra', 'maza_estrella', 'bisarma', 'partesana', 'falcata'];
/** Guardianes de las mazmorras (mazmorras.ts TEMAS). */
export const ARMAS_MAZMORRA: Record<string, IdTipoGuerra> = {
  cripta: 'mandoble', templo: 'tridente', forja: 'martillo_vapor', nido: 'kusarigama', cubil: 'espada_dentada',
};
/** Materiales por tier (1-5), los que pueden salir en un enemigo (sin el Sello Real, que es del Rey). */
const POR_TIER: IdMatGuerra[][] = [1, 2, 3, 4, 5].map((t) => (Object.keys(MATS_GUERRA) as IdMatGuerra[]).filter((m) => MATS_GUERRA[m].tier === t && m !== 'sello'));

export interface ArmaEnemiga { id: string; tipo: IdTipoGuerra; material: IdMatGuerra }
/**
 * Arma de un enemigo: `lista` de tipos posibles, `nivel` 1-5 (oleada, profundidad, zona…), `era` del reino (no salen
 * armas de una era que el reino aún no ha alcanzado: el cañón de vapor no aparece en la Edad de Piedra) y `r` azar [0,1).
 */
export function armaDe(lista: IdTipoGuerra[], nivel: number, era: number, r: () => number): ArmaEnemiga | null {
  const ok = lista.filter((t) => (TIPOS_GUERRA[t].era ?? 1) <= era);
  const tipos = ok.length ? ok : ARMAS_JEFE;
  const tipo = tipos[Math.floor(r() * tipos.length)];
  const tier = Math.max(1, Math.min(5, Math.round(nivel)));
  const mats = POR_TIER[tier - 1], material = mats[Math.floor(r() * mats.length)];
  const id = `rg_${tipo}_${material}`;
  return PIEZA_GUERRA[id] ? { id, tipo, material } : null;
}
export const armaDeClan = (clan: string, nivel: number, era: number, r: () => number) => armaDe(ARMAS_CLAN[clan] ?? ARMAS_JEFE, nivel, era, r);
export const armaDeMazmorra = (tema: string, nivel: number, era: number, r: () => number) => armaDe([ARMAS_MAZMORRA[tema] ?? 'mandoble'], Math.ceil(nivel / 3), era, r);

/** Nivel de arma por oleada de horda (1 en las primeras, 5 a partir de la 40). */
export const nivelPorOleada = (oleada: number) => Math.max(1, Math.min(5, 1 + Math.floor(oleada / 10)));

/** Cuánto más pega con esa arma: +10 % por tier. */
export function multArma(id: string): number {
  const p = PIEZA_GUERRA[id];
  return p ? 1 + p.tier * 0.1 : 1;
}
/** Tipo de daño que hace con esa arma (lo para la armadura del Rey si es de ese tipo). */
export function danoArma(id: string): TipoDano {
  const p = PIEZA_GUERRA[id];
  if (!p) return 'filo';
  const g = TIPOS_GUERRA[p.tipo as IdTipoGuerra]?.g;
  if (g?.sonido === 'fuego' || p.efectos?.includes('fuego' as never)) return 'fuego';
  const t = tipoDanoDe(p.tipo, g?.forma === 'disparo');
  if (t !== 'filo') return t;
  return g?.forma === 'aplastar' || g?.forma === 'giro' && /maza|martillo|mangual/.test(p.tipo) ? 'contundente' : g?.forma === 'estocada' || g?.forma === 'lanza' ? 'perforante' : 'filo';
}
/** Probabilidad de que la suelte al morir. */
export const PROB_SOLTAR = { caudillo: 0.35, fortaleza: 1, jefe: 0.12, mazmorra: 0.6 } as const;
export const suelta = (quien: keyof typeof PROB_SOLTAR, r: number) => r < PROB_SOLTAR[quien];
