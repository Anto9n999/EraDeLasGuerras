/** v0.99.356 (idea 18 de PROPUESTA_EXPLORAR): BESTIARIO VIVO. El Libro del mundo ya anota lo que el Rey ve al explorar;
 *  ahora además premia:
 *  · cada página nueva de un capítulo de exploración (fauna, plantas, bestias, enemigos, cuevas, minerales, imperios)
 *    da un poco de oro y experiencia («la dibujas en el Libro»);
 *  · al completar el 10, 25, 50, 75 y 100 % de un capítulo se gana un SELLO: un premio grande y, para siempre,
 *    +1 % de experiencia por sello (hasta +40 %).
 *  Lógica pura. */
export const CAP_EXPLORAR = ['fauna', 'flora', 'peces', 'bestias', 'enemigos', 'cuevas', 'minerales', 'imperios'] as const;
export type CapExplorar = (typeof CAP_EXPLORAR)[number];
export const UMBRALES = [0.1, 0.25, 0.5, 0.75, 1];
export const NOMBRE_SELLO = ['de bronce', 'de plata', 'de oro', 'de esmeralda', 'del Primer Rey'];
/** Sellos ganados por capítulo (0-5). */
export type Sellos = Partial<Record<CapExplorar, number>>;
export const esExplorar = (c: string): c is CapExplorar => (CAP_EXPLORAR as readonly string[]).includes(c);
/** Sellos que da un avance (conocidas de total). */
export const sellosDe = (conocidas: number, total: number) => (total <= 0 ? 0 : UMBRALES.filter((u) => conocidas >= Math.ceil(u * total)).length);
/** Actualiza los sellos de un capítulo; devuelve los índices de los sellos nuevos (0 = bronce…). */
export function ganar(s: Sellos, cap: CapExplorar, conocidas: number, total: number): number[] {
  const antes = s[cap] ?? 0, ahora = sellosDe(conocidas, total);
  if (ahora <= antes) return [];
  s[cap] = ahora; return Array.from({ length: ahora - antes }, (_, i) => antes + i);
}
export const total = (s: Sellos) => CAP_EXPLORAR.reduce((a, c) => a + (s[c] ?? 0), 0);
/** Multiplicador de experiencia por los sellos: +1 % cada uno. */
export const multXp = (s: Sellos) => 1 + 0.01 * total(s);
/** Premio de un sello (índice 0-4) según la era. */
export const premioSello = (i: number, era: number) => ({ oro: 120 * (i + 1) * (i + 1) * Math.max(1, era), xp: 50 * (i + 1) * Math.max(1, era) });
/** Premio por página nueva de exploración. */
export const premioPagina = (era: number) => ({ oro: 6 * Math.max(1, era), xp: 3 * Math.max(1, era) });
