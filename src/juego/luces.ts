// v0.99.11: LUCES DE LA CIUDAD. Las farolas (y el castillo, las tabernas, las forjas…) iluminan un círculo.
// Efectos jugables (no solo bonitos):
//  · Casas iluminadas → menos delincuencia y más ánimo (las calles a oscuras dan miedo).
//  · De noche, las torres apuntan mal a los enemigos que están a oscuras (−30 % de daño).
//  · v0.99.12: algunos monstruos nocturnos no se atreven a entrar en la luz.
import { frenteCastillo } from './escalas';
import type { Economia, Edificio, TipoEd } from './economia';
import { valorEra } from './mejorasEra';

export interface Luz { x: number; y: number; r: number }
/** Radio de luz (en casillas) de los edificios que dan luz además de la farola (que depende de la era). */
export const LUZ_FIJA: Partial<Record<TipoEd, number>> = { taberna: 3, plaza: 3, teatro: 3, templo: 3, mercado: 2.5, torre: 2.5, cuartel: 2.5, herreria: 2, forja: 2.5, fundicion: 2.5, estatua: 2 };
/** Radio de la luz del castillo. */
export const LUZ_CASTILLO = 6;
/** Penalización de las torres de noche contra un enemigo a oscuras. */
export const OSCURIDAD_TORRES = 0.7;

const terminado = (b: Edificio) => b.obra <= 0;
/** Todas las luces de la ciudad (centro de cada edificio de 2×2). */
export function lucesDe(e: Economia, castillo?: { x: number; y: number; rot?: number } | null): Luz[] {
  const era = e.era ?? 1, l: Luz[] = [];
  if (castillo) l.push({ ...frenteCastillo(castillo, 0.5, 0.5), r: LUZ_CASTILLO });
  for (const b of e.edificios) {
    if (!terminado(b)) continue;
    const r = b.tipo === 'farola' ? valorEra('farola', era) + 0.5 * (b.nivel - 1) : LUZ_FIJA[b.tipo];
    if (r) l.push({ x: b.x + 1, y: b.y + 1, r });
  }
  return l;
}
export const iluminado = (luces: Luz[], x: number, y: number) => luces.some((l) => (l.x - x) ** 2 + (l.y - y) ** 2 <= l.r * l.r);

const cache = new WeakMap<Edificio[], { firma: string; v: number }>();
/** Parte de las casas (0-1) que están iluminadas por alguna farola u otra luz. Sin casas = 0. */
export function cobertura(e: Economia): number {
  const casas = e.edificios.filter((b) => b.tipo === 'casa' && terminado(b));
  if (!casas.length) return 0;
  const firma = `${e.edificios.length}|${e.era ?? 1}|${e.edificios.reduce((a, b) => a + (b.obra <= 0 ? b.id * (b.nivel || 1) : 0), 0)}`;
  const c = cache.get(e.edificios);
  if (c && c.firma === firma) return c.v;
  const luces = lucesDe(e).filter((l) => l.r > 0);
  const v = casas.filter((b) => iluminado(luces, b.x + 1, b.y + 1)).length / casas.length;
  cache.set(e.edificios, { firma, v });
  return v;
}
/** Ánimo por las luces: hasta +6 con todo iluminado; −4 si hay 6 casas o más y casi todo está a oscuras. */
export function animoLuces(e: Economia) {
  const casas = e.edificios.filter((b) => b.tipo === 'casa' && terminado(b)).length;
  if (!casas) return 0;
  const c = cobertura(e);
  return casas >= 6 && c < 0.25 ? -4 : Math.round(6 * c);
}
/** Delincuencia que quitan las luces (puntos de riesgo, 0-14). */
export const menosCrimen = (e: Economia) => 14 * cobertura(e);
/** Texto corto para paneles. */
export function textoLuces(e: Economia) {
  const c = Math.round(cobertura(e) * 100), a = animoLuces(e);
  return `💡 ${c} % de las casas iluminadas · ánimo ${a >= 0 ? '+' : ''}${a} · delincuencia −${Math.round(menosCrimen(e))}`;
}
