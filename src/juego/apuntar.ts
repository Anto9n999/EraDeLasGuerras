/** A quién va el golpe del Rey. Con dirección (ratón o toque en el campo) solo cuenta lo que queda de ese lado; sin ella (botón de atacar en el móvil,
 *  tecla) también lo que tiene a la espalda si está a su alcance, prefiriendo un poco lo de delante (v0.99.499, H048). Sin DOM. */
export interface P { x: number; y: number }
export function elegir<T extends P>(l: Iterable<T>, r: P, v: [number, number], alcance: number, libre = false): { u: T; d: number } | null {
  const m = Math.hypot(...v) || 1; let mejor: { u: T; d: number } | null = null, nota = 1e9;
  for (const u of l) {
    const dx = u.x - r.x, dy = u.y - r.y, d = Math.hypot(dx, dy); if (d > alcance + 1.4) continue;
    const c = d < 0.4 ? 1 : (dx * v[0] + dy * v[1]) / d / m; if (c < 0.4 && !(libre && d <= alcance + 0.4)) continue;
    const n = libre ? d * (1.2 - 0.2 * c) : d * (1.8 - c); if (n < nota) { nota = n; mejor = { u, d }; }
  }
  return mejor;
}
