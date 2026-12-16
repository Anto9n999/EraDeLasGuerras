// v0.99.66 — PARCELAS (idea del usuario: «que la zona de cultivos y de ganadería sea más grande respecto a su estructura»).
// La granja y la granja ganadera siguen siendo un edificio de 2×2, pero ahora tienen además su PARCELA: 2 casillas de
// campo (o de corrales) a cada lado y 2 por detrás, 6×4 en total. Delante queda libre la puerta (y la calle).
// En la parcela no se puede construir ni hacer caminos; se pisa (los campos y los pastos se cruzan andando).
// Cinco bloques de 2×2: izquierda (arriba y abajo), derecha (arriba y abajo) y detrás. Lógica pura.
export interface Rect { x: number; y: number; w: number; h: number }
export const CON_PARCELA = new Set<string>(['granja', 'ganaderia']);
export const tieneParcela = (tipo: string) => CON_PARCELA.has(tipo);
/** Todo el terreno que ocupa (edificio + parcela). */
export function parcelaDe(b: { tipo: string; x: number; y: number }): Rect {
  return tieneParcela(b.tipo) ? { x: b.x - 2, y: b.y - 2, w: 6, h: 4 } : { x: b.x, y: b.y, w: 2, h: 2 };
}
/** Los 5 bloques de 2×2 de la parcela (campos o corrales), en orden: detrás, izquierda arriba, derecha arriba, izquierda abajo, derecha abajo. */
export function bloquesDe(b: { x: number; y: number }): Rect[] {
  return [
    { x: b.x, y: b.y - 2, w: 2, h: 2 }, { x: b.x - 2, y: b.y - 2, w: 2, h: 2 }, { x: b.x + 2, y: b.y - 2, w: 2, h: 2 },
    { x: b.x - 2, y: b.y, w: 2, h: 2 }, { x: b.x + 2, y: b.y, w: 2, h: 2 },
  ];
}
/** ¿Está la casilla (x, y) en la parcela (fuera del propio edificio)? */
export function enParcela(b: { tipo: string; x: number; y: number }, x: number, y: number): boolean {
  if (!tieneParcela(b.tipo)) return false;
  const p = parcelaDe(b);
  return x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h && !(x >= b.x && x < b.x + 2 && y >= b.y && y < b.y + 2);
}
/** Dónde trabaja el i-ésimo labrador o ganadero: repartidos por los 5 bloques. */
export function sitioEnParcela(b: { x: number; y: number }, i: number): { x: number; y: number } {
  const bl = bloquesDe(b)[i % 5], k = Math.floor(i / 5);
  return { x: bl.x + 0.5 + (k % 2) * 1, y: bl.y + 0.7 + (Math.floor(k / 2) % 2) * 0.8 };
}
/** Bono por tener tierra de verdad: los campos y pastos de la parcela rinden un 25 % más. */
export const BONO_PARCELA = 1.25;
