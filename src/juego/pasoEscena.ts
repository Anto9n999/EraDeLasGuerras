/** Movimiento del Rey en las escenas interiores (castillo, taberna, tienda, almacén y templo). Función pura.
 *  Además de no atravesar muebles, ayuda en las esquinas: si se empuja contra el canto de un banco o el marco de una puerta y
 *  justo al lado hay hueco, resbala hacia él en vez de quedarse encajado. */
export type Solido = (x: number, y: number) => boolean;
/** medio ancho del cuerpo y lo que ocupan los pies hacia abajo */
export const RADIO = 0.3, PIES = 0.25;
/** hasta dónde busca el hueco de al lado (casillas) */
export const RESBALE = 0.75;
export const cabe = (s: Solido, x: number, y: number) => !s(x - RADIO, y) && !s(x + RADIO, y) && !s(x - RADIO, y + PIES) && !s(x + RADIO, y + PIES);

/** Un paso de largo `v` en la dirección (mx, my). Devuelve la posición nueva. */
export function pasoRey(s: Solido, x: number, y: number, mx: number, my: number, v: number): { x: number; y: number } {
  const l = Math.hypot(mx, my); if (!l || v <= 0) return { x, y };
  const dx = mx / l * v, dy = my / l * v, x0 = x, y0 = y;
  if (dx && cabe(s, x + dx, y)) x += dx;
  if (dy && cabe(s, x, y + dy)) y += dy;
  if (x !== x0 || y !== y0) return { x, y };
  // bloqueado del todo: buscar el hueco más cercano a un lado del eje en el que empuja
  const horiz = Math.abs(dx) > Math.abs(dy), sg = Math.sign(horiz ? dx : dy) * 0.3;
  for (let d = 0.05; d <= RESBALE; d += 0.05) for (const k of [1, -1]) {
    const qx = horiz ? x : x + k * d, qy = horiz ? y + k * d : y;
    if (!cabe(s, qx, qy) || !cabe(s, qx + (horiz ? sg : 0), qy + (horiz ? 0 : sg))) continue;
    const m = Math.min(v, d) * k, nx = horiz ? x : x + m, ny = horiz ? y + m : y;
    if (cabe(s, nx, ny)) return { x: nx, y: ny };
  }
  return { x, y };
}

/** Camino por casillas (centros) desde `de` hasta la casilla libre más cercana al sitio tocado. Vacío si ya está allí. */
export function caminoA(s: Solido, w: number, h: number, de: { x: number; y: number }, a: { x: number; y: number }): { x: number; y: number }[] {
  const ini = Math.floor(de.y) * w + Math.floor(de.x), prev = new Map<number, number>([[ini, -1]]), cola = [ini];
  const dist = (k: number) => Math.hypot(k % w + 0.5 - a.x, Math.floor(k / w) + 0.5 - a.y); let mejor = ini, md = dist(ini);
  for (let q = 0; q < cola.length; q++) {
    const k = cola[q], x = k % w, y = Math.floor(k / w), d = dist(k); if (d < md) { md = d; mejor = k; }
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + i, ny = y + j, n = ny * w + nx; if (nx < 0 || ny < 0 || nx >= w || ny >= h || prev.has(n) || s(nx + 0.5, ny + 0.5)) continue; prev.set(n, k); cola.push(n); }
  }
  const r: { x: number; y: number }[] = []; for (let k = mejor; k !== ini && k >= 0; k = prev.get(k)!) r.unshift({ x: k % w + 0.5, y: Math.floor(k / w) + 0.5 });
  return r;
}
