/** v0.83: VISTA EN TERCERA PERSONA del Rey. El juego se dibuja plano (vista cenital) y luego se proyecta como un
 *  suelo inclinado: lo de arriba (lejos) se ve pequeño y lo de abajo (cerca, junto al Rey) grande, con un cielo
 *  en el horizonte. Aquí solo está la cuenta (filas de origen y escala de cada fila de la pantalla) y su inversa
 *  para el ratón. main.ts copia el lienzo y lo vuelve a pintar por franjas. */
export interface Proyeccion {
  W: number; H: number;
  /** fila de la pantalla donde empieza el suelo (encima, cielo) */
  cielo: number;
  /** para cada fila de la pantalla: fila del dibujo plano y escala horizontal */
  v: Float32Array; k: Float32Array;
}
/** Escala lejos (arriba) y cerca (abajo), y cuánto se aplasta en vertical el suelo inclinado. */
export const K_LEJOS = 0.55, K_CERCA = 1.45, APLASTA = 0.8;

/** Prepara la proyección para una pantalla W×H. El suelo se estira para usar todas las filas del dibujo plano. */
export function crear(W: number, H: number): Proyeccion {
  const cielo = Math.round(H * 0.1), alto = H - cielo, v = new Float32Array(H), k = new Float32Array(H);
  // fila del suelo y → escala k(y) lineal; la fila de origen crece dv = dy / (k·APLASTA)
  let acc = 0;
  const kDe = (y: number) => K_LEJOS + ((K_CERCA - K_LEJOS) * (y - cielo)) / alto;
  for (let y = cielo; y < H; y++) { v[y] = acc; k[y] = kDe(y); acc += 1 / (k[y] * APLASTA); }
  const f = H / acc; // reparte las H filas del dibujo plano entre las del suelo
  for (let y = cielo; y < H; y++) v[y] *= f;
  return { W, H, cielo, v, k };
}
/** Punto de la pantalla → punto del dibujo plano (para el ratón). Devuelve null en el cielo. */
export function aPlano(p: Proyeccion, x: number, y: number): { x: number; y: number } | null {
  const yy = Math.max(0, Math.min(p.H - 1, Math.round(y)));
  if (yy < p.cielo) return null;
  return { x: p.W / 2 + (x - p.W / 2) / p.k[yy], y: p.v[yy] };
}
/** Fila de la pantalla donde se ve la fila `v` del dibujo plano. */
export function filaDe(p: Proyeccion, v: number) {
  for (let y = p.cielo; y < p.H; y++) if (p.v[y] >= v) return y;
  return p.H - 1;
}
