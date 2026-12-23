// VISTA 3D: de «zoom del juego» (s) a píxeles de pantalla por casilla, y hasta dónde se puede inclinar la cámara. Vale para la vista de cerca y la de lejos.
/** píxeles por casilla: cerca crecen a la par que el zoom; al alejarse se acercan a los del mapa de siempre, para que quepa el mundo */
export const pixeles = (s: number) => s * (1 + 1.12 * Math.max(0, Math.min(1, Math.log(s) / Math.log(20))));
/** el zoom que da esos píxeles por casilla */
export function zoomDe(k: number): number { let a = 0.01, b = 2000; for (let i = 0; i < 40; i++) { const m = Math.sqrt(a * b); if (pixeles(m) < k) a = m; else b = m; } return Math.sqrt(a * b); }
/** casillas que hay del centro de la pantalla a su esquina */
export const alcance = (W: number, H: number, k: number, alto: number) => Math.hypot(W / 2, H / 2 / Math.sin(alto)) / k;
/** Lo más tumbada que puede ponerse la cámara: igual a cualquier distancia, y todavía un poco más junto al suelo. Antes, de lejos obligaba a mirar casi desde arriba */
export const altoMinimo = (_H: number, k: number) => { const f = Math.max(0, Math.min(1, (k - 24) / 70)); return 0.26 - 0.14 * f * f * (3 - 2 * f); };
export const ALTO_MAXIMO = 1.5;
/** velocidad de la cámara con las teclas, en píxeles de pantalla por segundo: así se tarda lo mismo en cruzar la pantalla esté donde esté */
export const VEL_CAMARA = 900;
/** Empuje de la cámara (teclas e inercia al soltar): v va hacia lo que se pide y, sin pedir nada, se frena sola. Devuelve la velocidad nueva */
export const empuje = (v: number, quiere: number, dt: number) => { const n = v + (quiere - v) * (1 - Math.exp(-dt * (quiere ? 11 : 5.5))); return !quiere && Math.abs(n) < 4 ? 0 : n; };
