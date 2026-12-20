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

// v0.99.341 — RESOLUCIÓN ADAPTABLE. Lo que más cuesta es pintar píxeles: el lienzo se puede pintar a menos resolución
// (el navegador lo amplía; en pixel art casi no se nota). `escala` es la fracción de la resolución completa (1 = toda).
export type Calidad = 'auto' | 'alta' | 'media' | 'baja';
/** Píxeles reales por píxel de pantalla que se pintan en cada calidad fija (alta = los de la pantalla). */
const PIX: Record<Exclude<Calidad, 'auto'>, number> = { alta: 99, media: 1, baja: 0.6 };
/** Escalones posibles (de mejor a peor) para una pantalla con `dpr` píxeles por píxel CSS. */
export function escalones(dpr: number): number[] {
  const l = [1, 1 / dpr, 0.75 / dpr, 0.6 / dpr].filter((v) => v <= 1);
  return l.filter((v, i) => i === 0 || Math.abs(v - l[i - 1]) > 0.04);
}
export const escalaFija = (c: Exclude<Calidad, 'auto'>, dpr: number) => Math.min(1, PIX[c] / dpr);
export interface Adapta { paso: number; lento: number; rapido: number; espera: number; esperaB: number; subio: number; castigo: number }
export const nuevoAdapta = (): Adapta => ({ paso: 0, lento: 0, rapido: 0, espera: 0, esperaB: 0, subio: 99, castigo: 20 });
/** Modo automático: si los fotogramas tardan (>24 ms de media) 2 s seguidos, baja un escalón; si van muy sueltos (<17,5 ms) 10 s seguidos, sube uno. */
export function adaptar(a: Adapta, emaMs: number, dt: number, n: number): number {
  a.espera = Math.max(0, a.espera - dt); a.esperaB = Math.max(0, a.esperaB - dt); a.subio += dt;
  a.lento = emaMs > 24 ? a.lento + dt : 0;
  a.rapido = emaMs < 17.5 ? a.rapido + dt : 0;
  if (a.esperaB <= 0 && a.lento > 2 && a.paso < n - 1) {
    a.paso++; a.lento = 0; a.esperaB = 3; a.espera = Math.max(a.espera, 20);
    // si acababa de subir y ya no aguanta, tarda cada vez más en volver a intentarlo (no da tirones arriba y abajo)
    if (a.subio < 15) { a.castigo = Math.min(600, a.castigo * 3); a.espera = a.castigo; } else a.castigo = 20;
  } else if (a.espera <= 0 && a.rapido > 10 && a.paso > 0) { a.paso--; a.rapido = 0; a.espera = 20; a.esperaB = 2; a.subio = 0; }
  return a.paso;
}
