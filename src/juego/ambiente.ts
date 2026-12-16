/** v0.99.112: HIGIENE Y RUIDO (lógica pura). La higiene baja con la gente y sube con lavaderos, baños, fuentes y vertederos:
 *  con poca higiene hay más enfermos. El ruido de fábricas, herrerías y tabernas molesta a las casas cercanas:
 *  se evita separando las casas de las industrias y se amortigua con parques, fuentes, murallas y árboles. */
export interface Higiene { valor: number }
export const nuevaHigiene = (): Higiene => ({ valor: 60 });
export const normalizarHigiene = (x?: Partial<Higiene>): Higiene => ({ valor: typeof x?.valor === 'number' ? x.valor : 60 });
export interface EntHigiene { poblacion: number; lavaderos: number; banos: number; fuentes: number; vertederos: number; hospicios: number }
/** Higiene a la que tiende la ciudad. */
export const objetivo = (e: EntHigiene) => Math.max(0, Math.min(100, 30 + 14 * e.lavaderos + 18 * e.banos + 5 * e.fuentes + 8 * e.vertederos + 5 * e.hospicios - e.poblacion * 0.35));
export interface EfectosHig { animo: number; enfermos: number }
/** Pasa `dt` s: la higiene se acerca despacio al objetivo. Devuelve el ánimo y los enfermos nuevos (fracción) por segundo × dt. */
export function tickHigiene(h: Higiene, e: EntHigiene, dt: number): EfectosHig {
  const o = objetivo(e); h.valor += (o - h.valor) * Math.min(1, dt / 90);
  const v = h.valor;
  return { animo: v < 40 ? -Math.round(((40 - v) / 40) * 5) : v >= 75 ? 2 : 0, enfermos: v < 35 ? ((35 - v) / 35) * 0.012 * (dt / 60) : 0 };
}
export const etiquetaHigiene = (v: number) => (v >= 75 ? 'impecable' : v >= 50 ? 'aceptable' : v >= 30 ? 'sucia' : 'inmunda');

/** Ruido que hace cada tipo de edificio (0 = silencioso). */
export const RUIDO: Record<string, number> = { fabrica: 3, forja: 3, fundicion: 3, aceria: 3, herreria: 2, taller: 2, latoneria: 2, aserradero: 2, cantera: 2, mina_carbon: 2, mina_cobre: 2, taberna: 2, posada: 1, teatro: 1, hipodromo: 3, canon: 1, estacion: 3, puerto: 2, astillero: 2, cuartel: 1, arsenal: 2, campo_tiro: 2, tesla: 2, mercado: 1 };
export const RADIO_RUIDO = 7;
export interface Punto { x: number; y: number }
export interface EntRuido { casas: Punto[]; fuentes: { x: number; y: number; ruido: number }[]; amortiguan: number }
/** Cuánto ruido oye una casa (suma por distancia, 0 = nada). */
export const ruidoEn = (c: Punto, fuentes: EntRuido['fuentes']) => fuentes.reduce((a, f) => { const d = Math.hypot(f.x - c.x, f.y - c.y); return d >= RADIO_RUIDO ? a : a + f.ruido * (1 - d / RADIO_RUIDO); }, 0);
/** Amortiguación 0 a 0,6 por parques, fuentes, murallas y árboles de la ciudad. */
export const amortiguacion = (parques: number, fuentes: number, murallas: number) => Math.min(0.6, 0.12 * parques + 0.06 * fuentes + 0.02 * murallas);
export const UMBRAL = 2;
/** Fracción de casas molestas (0-1) y ánimo resultante (0 a -8). */
export function molestas(e: EntRuido): { frac: number; animo: number } {
  if (!e.casas.length) return { frac: 0, animo: 0 };
  const n = e.casas.filter((c) => ruidoEn(c, e.fuentes) * (1 - e.amortiguan) >= UMBRAL).length, frac = n / e.casas.length;
  return { frac, animo: frac > 0 ? -Math.min(8, Math.round(frac * 10)) : 0 };
}
