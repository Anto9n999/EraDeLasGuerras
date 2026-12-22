// VISTA 3D: de «zoom del juego» (s) a píxeles de pantalla por casilla, y hasta dónde se puede inclinar la cámara. Vale para la vista de cerca y la de lejos.
/** píxeles por casilla: cerca crecen a la par que el zoom; al alejarse se acercan a los del mapa de siempre, para que quepa el mundo */
export const pixeles = (s: number) => s * (1 + 1.12 * Math.max(0, Math.min(1, Math.log(s) / Math.log(20))));
/** el zoom que da esos píxeles por casilla */
export function zoomDe(k: number): number { let a = 0.01, b = 2000; for (let i = 0; i < 40; i++) { const m = Math.sqrt(a * b); if (pixeles(m) < k) a = m; else b = m; } return Math.sqrt(a * b); }
/** casillas que hay del centro de la pantalla a su esquina */
export const alcance = (W: number, H: number, k: number, alto: number) => Math.hypot(W / 2, H / 2 / Math.sin(alto)) / k;
/** lo más tumbada que puede ponerse la cámara: cerca, casi a ras de suelo; de lejos se verían demasiadas casillas hacia el horizonte */
export const altoMinimo = (H: number, k: number) => Math.asin(Math.max(0.12, Math.min(0.53, H / k / 140)));
export const ALTO_MAXIMO = 1.5;
