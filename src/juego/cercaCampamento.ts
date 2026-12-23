// El campamento saurio más cercano al que se puede ir andando desde la ciudad (para el objetivo de la guía). Sin DOM.
export interface Punto { x: number; y: number }
/** hasta dónde se busca (casillas) y paso de la cuadrícula al andar */
export const RADIO = 180, PASO = 2;
/** Recorre a pie desde `desde` y devuelve el campamento con el camino más corto, o null si no hay ninguno al alcance. */
export function masCercano<T extends Punto>(desde: Punto, camps: T[], pasable: (x: number, y: number) => boolean, radio = RADIO): T | null {
  const L = camps.filter((k) => Math.hypot(k.x - desde.x, k.y - desde.y) <= radio); if (!L.length) return null;
  const n = Math.ceil(radio / PASO), w = 2 * n + 1, ox = Math.floor(desde.x), oy = Math.floor(desde.y), visto = new Uint8Array(w * w), meta = new Map<number, T>();
  for (const k of L) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = (Math.round((k.y - oy) / PASO) + n + j) * w + Math.round((k.x - ox) / PASO) + n + i; if (!meta.has(q)) meta.set(q, k); }
  const cola = [n * w + n]; visto[cola[0]] = 1;
  for (let i = 0; i < cola.length; i++) {
    const q = cola[i], m = meta.get(q); if (m) return m;
    const a = q % w, b = (q - a) / w;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = a + dx, y = b + dy; if (x < 0 || y < 0 || x >= w || y >= w) continue; const r = y * w + x; if (visto[r]) continue; visto[r] = 1;
      const X = ox + (x - n) * PASO, Y = oy + (y - n) * PASO, cerca = Math.abs(x - n) < 6 && Math.abs(y - n) < 6; // el castillo y sus muros no cierran el paso
      if (cerca || pasable(X, Y)) cola.push(r);
    }
  }
  return null;
}
