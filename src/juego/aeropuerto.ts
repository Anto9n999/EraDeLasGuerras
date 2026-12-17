// v0.99.162 — AEROPUERTO BOREAL (lógica pura). Edificio de la época polar: lo abre el VUELO POLAR (los cuatro reinos del
// hielo rendidos = 4.ª recompensa). Es grande (6×3) y trae su PISTA LARGA pegada (14×2 casillas): en la pista no se puede
// construir ni hacer caminos. Allí se fabrican los cruceros boreales (de carga y artillado) y desde allí sale el CONVOY
// AÉREO: cada pocos minutos los cruceros de carga traen a la capital lo que sacan tus colonias del norte.
// Lo malo se puede evitar: los dragones de escarcha asaltan los convoyes SIN escolta; con un crucero artillado por cada
// dos de carga, el convoy llega entero.
export interface Rect { x: number; y: number; w: number; h: number }
export const HUELLA_AEROPUERTO: [number, number] = [6, 3];
export const PISTA_LARGO = 14;
export const PISTA_ANCHO = 2;
/** Dónde va la pista según la orientación del edificio (la puerta siempre queda abajo, libre):
 *  0 → a la derecha · 2 → a la izquierda · 1 → hacia arriba por el lado derecho · 3 → hacia arriba por el lado izquierdo. */
export function pistaDe(b: { x: number; y: number; rot?: number }): Rect {
  const rot = (b.rot ?? 0) % 4, [w, h] = rot % 2 ? [HUELLA_AEROPUERTO[1], HUELLA_AEROPUERTO[0]] : HUELLA_AEROPUERTO;
  if (rot === 0) return { x: b.x + w, y: b.y + h - PISTA_ANCHO, w: PISTA_LARGO, h: PISTA_ANCHO };
  if (rot === 2) return { x: b.x - PISTA_LARGO, y: b.y + h - PISTA_ANCHO, w: PISTA_LARGO, h: PISTA_ANCHO };
  if (rot === 1) return { x: b.x + w - PISTA_ANCHO, y: b.y - PISTA_LARGO, w: PISTA_ANCHO, h: PISTA_LARGO };
  return { x: b.x, y: b.y - PISTA_LARGO, w: PISTA_ANCHO, h: PISTA_LARGO };
}
export const enRect = (r: Rect, x: number, y: number) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
/** ¿Es (x, y) una casilla de la pista de este edificio? */
export const enPista = (b: { tipo: string; x: number; y: number; rot?: number }, x: number, y: number) => b.tipo === 'aeropuerto' && enRect(pistaDe(b), x, y);
/** ¿Es horizontal la pista? (para dibujarla) */
export const pistaHorizontal = (rot = 0) => rot % 2 === 0;

// ---------------- convoy aéreo ----------------
/** Cada cuánto sale el convoy (s): más deprisa que el carguero rompehielos (600 s). */
export const CICLO_CONVOY = 420;
/** Segundos finales del ciclo en los que se ve el convoy llegar y aterrizar. */
export const VUELO_VISIBLE = 30;
/** Más cruceros de carga = más carga: +25 % por cada uno a partir del segundo (máx. ×2). */
export const multConvoy = (cargas: number) => (cargas <= 0 ? 0 : Math.min(2, 1 + 0.25 * (cargas - 1)));
/** Escolta suficiente: un crucero artillado por cada dos de carga (redondeando hacia arriba). */
export const escoltaNecesaria = (cargas: number) => Math.ceil(cargas / 2);
export const escoltado = (cargas: number, artillados: number) => artillados >= escoltaNecesaria(cargas);
/** Lo que pierde un convoy sin escolta por los dragones de escarcha (fracción). */
export const PERDIDA_SIN_ESCOLTA = 0.3;
/** Aplica el multiplicador y la pérdida a lo recogido. */
export function cargaConvoy(mat: Record<string, number>, cargas: number, artillados: number): { llega: Record<string, number>; perdido: boolean } {
  const m = multConvoy(cargas), ok = escoltado(cargas, artillados), f = m * (ok ? 1 : 1 - PERDIDA_SIN_ESCOLTA), llega: Record<string, number> = {};
  for (const [k, v] of Object.entries(mat)) { const n = Math.floor(v * f); if (n > 0) llega[k] = n; }
  return { llega, perdido: !ok && cargas > 0 };
}
