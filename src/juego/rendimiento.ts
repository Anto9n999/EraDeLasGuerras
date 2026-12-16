/** v0.99.89: RENDIMIENTO (lógica pura). Como en otros juegos de este tipo: reloj de simulación fijo, trabajo extra solo cuando
 *  el equipo va sobrado, y ciudad en MODO AHORRO cuando el Rey está lejos (los vecinos se «congelan» y los recursos se generan
 *  directamente, por tasa media, en vez de simular a cada transportista). */
export type Nivel = 'sobrado' | 'normal' | 'justo';
export interface Monitor { ema: number; nivel: Nivel; racha: number; tareas: (() => void)[]; hechas: number }
export const nuevoMonitor = (): Monitor => ({ ema: 16.7, nivel: 'normal', racha: 0, tareas: [], hechas: 0 });
/** Mide un fotograma (ms reales). Cambia de nivel solo tras ~1 s seguido en el mismo (para no oscilar). */
export function registrar(m: Monitor, ms: number): void {
  m.ema += (Math.min(250, ms) - m.ema) * 0.05;
  const n: Nivel = m.ema <= 19 ? 'sobrado' : m.ema <= 28 ? 'normal' : 'justo';
  if (n === m.nivel) { m.racha = 0; return; }
  if (++m.racha >= 60) { m.nivel = n; m.racha = 0; }
}
export const fps = (m: Monitor) => Math.round(1000 / Math.max(1, m.ema));
/** Cola de tareas de fondo (precalcular dibujos, cachés…): solo corren con el equipo sobrado, dentro de un presupuesto de ms. */
export const encolar = (m: Monitor, f: () => void) => { m.tareas.push(f); };
export function correr(m: Monitor, presupuestoMs: number, reloj: () => number = () => performance.now()): number {
  if (m.nivel !== 'sobrado') return 0;
  const t0 = reloj(); let n = 0;
  while (m.tareas.length && reloj() - t0 < presupuestoMs) { try { m.tareas.shift()!(); } catch { /* una tarea fallida no tumba el juego */ } n++; m.hechas++; }
  return n;
}
/** Paso de la simulación de la economía (s): más largo si el equipo va justo. */
export const pasoSim = (m: Monitor) => (m.nivel === 'justo' ? 0.4 : 0.2);
/** ¿Está la ciudad en modo ahorro? Con el Rey más lejos que el radio de la ciudad + margen. Histéresis para no parpadear. */
export const MARGEN_AHORRO = 45;
export function modoAhorro(dist: number, radio: number, antes: boolean): boolean {
  return antes ? dist > radio + MARGEN_AHORRO - 10 : dist > radio + MARGEN_AHORRO;
}
