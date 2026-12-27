// v0.99.66 — PARCELAS (idea del usuario: «que la zona de cultivos y de ganadería sea más grande respecto a su estructura»).
// La granja y la granja ganadera siguen siendo un edificio de 2×2, pero ahora tienen además su PARCELA: 2 casillas de
// campo (o de corrales) a cada lado y 2 por detrás, 6×4 en total. Delante queda libre la puerta (y la calle).
// En la parcela no se puede construir ni hacer caminos; se pisa (los campos y los pastos se cruzan andando).
// Cinco bloques de 2×2: izquierda (arriba y abajo), derecha (arriba y abajo) y detrás. Lógica pura.
// v0.99.406 (pedido del usuario): la GRANJA solo necesita sitio para el edificio; sus campos se eligen luego casilla a casilla (`campos`).
// Una granja sin `campos` (partidas viejas, IA) tiene los 20 de siempre. La ganadera sigue con sus cinco corrales.
import { clave, deClave } from './caminos';
import { enBosque, type ArbolParcela } from './bosqueAserradero';
export interface Rect { x: number; y: number; w: number; h: number }
export const CON_PARCELA = new Set<string>(['granja', 'ganaderia']);
export const tieneParcela = (tipo: string) => CON_PARCELA.has(tipo);
/** Todo el terreno que ocupa (edificio + parcela). */
export function parcelaDe(b: { tipo: string; x: number; y: number }): Rect {
  return tieneParcela(b.tipo) ? { x: b.x - 2, y: b.y - 2, w: 6, h: 4 } : { x: b.x, y: b.y, w: 2, h: 2 };
}
type Granja = { tipo?: string; x: number; y: number; nivel?: number; campos?: number[] };
/** casillas de campo de una granja */
export const camposDe = (b: Granja): number[] => b.campos ?? bloquesDe(b).flatMap((q) => [0, 1, 2, 3].map((i) => clave(q.x + (i & 1), q.y + (i >> 1))));
/** v0.99.518: el sitio cuenta (pedido del usuario): una granja a pleno rendimiento pide 40 casillas (antes 20), así que hay que pensar dónde va cada cosa.
 *  Cuántas casillas de campo puede llevar y hasta dónde llegan sus labradores */
export const CAMPOS_LLENA = 40, maxCampos = (nivel = 1) => CAMPOS_LLENA + (nivel - 1) * 10, ALCANCE_CAMPO = 9;
/** lo que rinde la granja según su tierra: con 40 casillas, el 25 % más de siempre; con ninguna, solo el huerto del patio */
export const bonoCampos = (b: Granja): number => { const n = b.campos ? b.campos.length : CAMPOS_LLENA; return n <= CAMPOS_LLENA ? 0.35 + n * 0.0225 : BONO_PARCELA + (n - CAMPOS_LLENA) * 0.009; };
/** ¿toca la casilla el edificio o un campo suyo? (los campos van seguidos) */
export function tocaGranja(b: Granja, x: number, y: number): boolean {
  if (x >= b.x - 1 && x <= b.x + 2 && y >= b.y - 1 && y <= b.y + 2 && ((x >= b.x && x < b.x + 2) || (y >= b.y && y < b.y + 2))) return true;
  const s = camposDe(b); return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => s.includes(clave(x + i, y + j)));
}
/** pone o quita un campo; al quitar, los que se quedan sueltos se quitan también. Devuelve si cambió algo */
export function ponCampo(b: Granja, x: number, y: number, si: boolean): boolean {
  const k = clave(x, y), l = [...camposDe(b)], i = l.indexOf(k);
  if (si) { if (i >= 0 || l.length >= maxCampos(b.nivel) || !tocaGranja(b, x, y)) return false; l.push(k); b.campos = l; return true; }
  if (i < 0) return false; l.splice(i, 1);
  const quedan = new Set(l), out: number[] = [], sola = { x: b.x, y: b.y, campos: out }; for (let sigue = true; sigue;) { sigue = false; for (const q of quedan) { const [a, c] = deClave(q); if (tocaGranja(sola, a, c)) { out.push(q); quedan.delete(q); sigue = true; } } }
  b.campos = out; return true;
}
/** elige sola los campos más cercanos que se puedan hacer, hasta llenar */
export function rellenar(b: Granja, puede: (x: number, y: number) => boolean): number {
  const R = ALCANCE_CAMPO, l: [number, number, number][] = []; for (let y = b.y - R; y <= b.y + 1 + R; y++) for (let x = b.x - R; x <= b.x + 1 + R; x++) l.push([Math.max(Math.abs(x - b.x - 0.5), Math.abs(y - b.y - 0.4)) + Math.abs(x - b.x - 0.5) * 0.01, x, y]);
  l.sort((p, q) => p[0] - q[0]); let n = 0; for (let v = 0, antes = -1; v < 6 && antes !== n; v++) { antes = n; for (const [, x, y] of l) if (tocaGranja(b, x, y) && puede(x, y) && ponCampo(b, x, y, true)) n++; } return n;
}
/** Los 5 bloques de 2×2 de la parcela (campos o corrales), en orden: detrás, izquierda arriba, derecha arriba, izquierda abajo, derecha abajo. */
export function bloquesDe(b: { x: number; y: number }): Rect[] {
  return [
    { x: b.x, y: b.y - 2, w: 2, h: 2 }, { x: b.x - 2, y: b.y - 2, w: 2, h: 2 }, { x: b.x + 2, y: b.y - 2, w: 2, h: 2 },
    { x: b.x - 2, y: b.y, w: 2, h: 2 }, { x: b.x + 2, y: b.y, w: 2, h: 2 },
  ];
}
/** ¿Está la casilla (x, y) en la parcela (fuera del propio edificio)? */
export function enParcela(b: { tipo: string; x: number; y: number; campos?: number[]; arboles?: ArbolParcela[] }, x: number, y: number): boolean {
  if (b.tipo === 'aserradero') return !!b.arboles && enBosque({ nivel: 1, obra: 0, ...b }, x, y);
  if (!tieneParcela(b.tipo)) return false;
  if (b.tipo === 'granja') return camposDe(b).includes(clave(x, y));
  const p = parcelaDe(b);
  return x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h && !(x >= b.x && x < b.x + 2 && y >= b.y && y < b.y + 2);
}
/** Dónde trabaja el i-ésimo labrador o ganadero: repartidos por los 5 bloques. */
export function sitioEnParcela(b: Granja, i: number): { x: number; y: number } {
  if (b.tipo === 'granja' && b.campos) { const l = b.campos; if (!l.length) return { x: b.x + 0.4 + (i % 3) * 0.5, y: b.y + 2.3 }; const [x, y] = deClave(l[(i * 7 + 2) % l.length]); return { x: x + 0.5, y: y + 0.6 }; }
  const bl = bloquesDe(b)[i % 5], k = Math.floor(i / 5);
  return { x: bl.x + 0.5 + (k % 2) * 1, y: bl.y + 0.7 + (Math.floor(k / 2) % 2) * 0.8 };
}
/** Bono por tener tierra de verdad: los campos y pastos de la parcela rinden un 25 % más. */
export const BONO_PARCELA = 1.25;
/** ¿pisa este rectángulo la parcela de un edificio (campos o corrales)? */
/** cómo se llama lo que hay en su parcela */
export const nombreParcela = (tipo: string) => (tipo === 'granja' ? 'campos de la granja' : tipo === 'aserradero' ? 'árboles del aserradero' : 'corrales de la granja ganadera');
export function pisaParcela(b: { tipo: string; x: number; y: number; campos?: number[]; arboles?: ArbolParcela[] }, r: Rect): boolean {
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (enParcela(b, x, y)) return true;
  return false;
}

/** v0.99.420: piezas de los corrales en 3D: por cada casilla libre, tierra pisada y la cerca en los lados que dan fuera de su corral. Entre dos
 *  corrales pegados hay UNA sola cerca; el primer lado abierto de cada corral lleva el portillo. Lado: 0 norte, 1 este, 2 sur, 3 oeste. */
export interface PiezaRedil { x: number; y: number; corral: number; lados: number[]; puerta: number; cosa: '' | 'agua' | 'paja' }
export function piezasRedil(b: { x: number; y: number }, libre: (x: number, y: number) => boolean): PiezaRedil[] {
  const de = new Map<number, number>(), L: PiezaRedil[] = [], D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  bloquesDe(b).forEach((r, n) => { for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) if (libre(r.x + i, r.y + j)) de.set(clave(r.x + i, r.y + j), n); });
  bloquesDe(b).forEach((r, n) => {
    let puerta = false;
    for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) {
      const x = r.x + i, y = r.y + j; if (de.get(clave(x, y)) !== n) continue;
      const q: PiezaRedil = { x, y, corral: n, lados: [], puerta: -1, cosa: i === 1 && j === 0 ? 'paja' : i === 0 && j === 0 ? 'agua' : '' };
      D.forEach(([a, c], l) => { const v = de.get(clave(x + a, y + c)); if (v === n || (v !== undefined && v < n)) return; if (!puerta && v === undefined && !(x + a >= b.x && x + a < b.x + 2 && y + c >= b.y && y + c < b.y + 2)) { puerta = true; q.puerta = l; } else q.lados.push(l); });
      L.push(q);
    }
  });
  return L;
}
