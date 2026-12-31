// v0.99.536 (H119): LOS LETREROS DEL MAPA EN PANTALLA ESTRECHA. Se salían por los dos lados. Se parten en líneas que caben, y los de colocar un edificio se
// apilan hacia arriba sin pisarse. Lógica pura: `mide` da el ancho de un texto.
export function partir(t: string, ancho: number, mide: (t: string) => number): string[] {
  if (mide(t) <= ancho) return [t]; const pal = t.split(' ');
  const enN = (tope: number) => { const l: string[] = []; for (const p of pal) { const u = l.at(-1); if (u !== undefined && mide(u + ' ' + p) <= tope) l[l.length - 1] = u + ' ' + p; else l.push(p); } return l; };
  let l = enN(ancho); const n = l.length; // parejas: la más estrecha que da el mismo número de líneas, y así no queda una palabra suelta
  for (let k = 0.95; k > 0.5; k -= 0.05) { const q = enN(ancho * k); if (q.length > n || q.some((x) => mide(x) > ancho)) break; l = q; }
  return l;
}
export interface Caja { x0: number; y0: number; x1: number; y1: number }
export const chocan = (a: Caja, b: Caja) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
/** Centros de las líneas, de arriba abajo, con la última en `y`; si arriba no caben, bajan todas. */
export const pila = (n: number, y: number, alto: number, techo: number): number[] => { const y0 = Math.max(techo + alto / 2, y - (n - 1) * alto); return Array.from({ length: n }, (_, i) => y0 + i * alto); };
