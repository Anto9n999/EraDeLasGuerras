/** v0.99.91: ESPERANZA y DESCONTENTO (dos barras aparte del ánimo, al estilo Frostpunk), BESTIAS DE TRABAJO y MASCOTAS (lógica pura). */
export interface Esperanza { esperanza: number; descontento: number; desertores: number }
export const nuevaEsperanza = (): Esperanza => ({ esperanza: 50, descontento: 0, desertores: 0 });
export const normalizarEsp = (x?: Partial<Esperanza>): Esperanza => ({ ...nuevaEsperanza(), ...(x ?? {}) });
export interface Ent { felicidad: number; comida: number; crimen: number; enfermos: number; investigando: boolean; casas: number; poblacion: number; domesticados: number; establos: number; niv: Record<string, number>; sinHogar: number; era: number }
const n = (c: Ent, ...t: string[]) => t.reduce((a, k) => a + (c.niv[k] ?? 0), 0);

/** La esperanza sube con buenos ánimos, comida, investigación y obras; baja con hambre y miseria. El descontento, al revés. */
export function tick(e: Esperanza, c: Ent, dt: number, azar: () => number = Math.random): string[] {
  const av: string[] = [], m = dt / 60;
  const bien = (c.felicidad >= 60 ? 1 : 0) + (c.comida > 30 ? 1 : 0) + (c.investigando ? 0.5 : 0) + (c.crimen < 15 ? 0.5 : 0) + (n(c, 'templo', 'plaza', 'teatro') > 0 ? 0.5 : 0);
  const mal = (c.felicidad < 40 ? 1.5 : 0) + (c.comida <= 0 ? 2 : 0) + (c.crimen > 40 ? 1 : 0) + c.enfermos * 4 + Math.min(2, c.sinHogar / Math.max(5, c.poblacion) * 6);
  e.esperanza = Math.max(0, Math.min(100, e.esperanza + (bien - 1.5 - mal * 0.5) * 1.5 * m));
  e.descontento = Math.max(0, Math.min(100, e.descontento + (mal - bien * 0.6) * 2 * m));
  if (e.descontento >= 85 && e.esperanza < 25 && c.poblacion > 5 && azar() < 0.2 * m) { e.desertores++; av.push('🚪 Sin esperanza y con rabia, un vecino abandona la ciudad. Dales motivos: comida, casas, fiestas, investigación.'); }
  return av;
}
export const abandonos = (e: Esperanza, av: string[]) => av.length;
export function efectos(e: Esperanza, apunta?: (causa: string, v: number, ir?: string) => void): { prod: number; animo: number; oro: number } {
  let animo = 0; const s = (causa: string, v: number, ir?: string) => { animo += v; if (v) apunta?.(causa, v, ir); };
  s('Descontento acumulado', e.descontento >= 70 ? -Math.round((e.descontento - 60) / 5) : 0, 'ap:barrios'); s('Tienen esperanza', e.esperanza >= 70 ? 2 : 0); s('Han perdido la esperanza', e.esperanza < 20 ? -4 : 0, 'ap:barrios');
  return { prod: e.esperanza >= 80 ? 1.03 : 1, oro: e.esperanza >= 80 ? 0.03 : 0, animo };
}
// ---------------- bestias de trabajo y mascotas ----------------
/** Bestias de trabajo: cada animal domesticado con establo da producción y come comida. */
export function trabajoAnimal(c: Ent) {
  const k = c.establos > 0 ? Math.min(c.domesticados, 4 * c.establos) : 0;
  return { n: k, prod: 1 + Math.min(0.12, 0.02 * k), comidaPorMin: 0.4 * k };
}
/** Mascotas: un gato-lagarto por cada 6 casas (menos plagas) y un perro guardián por cada 10 (menos robos). */
export const mascotas = (c: Ent) => ({ gatos: Math.floor(c.casas / 6), perros: Math.floor(c.casas / 10) });
export const protPlagaMascotas = (c: Ent) => Math.min(0.25, 0.03 * mascotas(c).gatos);
export const bajaCrimen = (c: Ent) => 0.03 * mascotas(c).perros;
