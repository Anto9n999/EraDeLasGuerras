// JUEGO 3D: el terreno donde crece la tribu (niveles, agua, escaleras, árboles y rocas). Lo usan el horneado del suelo y la partida.
export const LADO = 36, T = 48, ESC = 42, MEDIO = (LADO * T) / 2;
/** esquina de la casilla en el mundo (centrado en 0) */
export const W = (i: number) => i * T - MEDIO;
export const casillaDe = (x: number) => Math.floor((x + MEDIO) / T);
export const azar = (a: number, b: number, s = 0) => { let h = (Math.floor(a) * 374761393 + Math.floor(b) * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const ruido = (x: number, y: number, s: number) => { const i = Math.floor(x), j = Math.floor(y), f = (t: number) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), a = azar(i, j, s), b = azar(i + 1, j, s), c = azar(i, j + 1, s), d = azar(i + 1, j + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };

const rio = (i: number, j: number) => (i === 5 || i === 6) && j <= 4, lago = (i: number, j: number) => i >= 3 && i <= 8 && j >= 5 && j <= 8 && !((i === 3 || i === 8) && j === 8);
const mar = (i: number, j: number) => i >= 34 || j >= 34 || i + j >= 61;
export const esAgua = (i: number, j: number) => rio(i, j) || lago(i, j) || mar(i, j);
/** alto de la casilla en terrazas; -1 fuera del mapa */
export function nivel(i: number, j: number): number {
  if (i < 0 || j < 0 || i >= LADO || j >= LADO) return -1; if (rio(i, j)) return 2; if (lago(i, j) || mar(i, j)) return 0;
  if (j <= 4 && i <= 26 - (j % 3)) return 2; if (i <= 2 - (j % 5 === 0 ? 1 : 0) && j >= 13 && j <= 26) return 2; // meseta del norte y del oeste
  if (i >= 24 && i <= 28 && j >= 14 && j <= 18 && !(i === 24 && j === 18)) return 2; // cerro de piedra
  return j <= 28 - (Math.floor(i / 5) % 2) && i <= 30 - (Math.floor(j / 4) % 2) && i + j <= 52 ? 1 : 0;
}
/** escaleras: casilla donde caen y hacia dónde bajan (0 = +x, 1 = +y) */
export const ESCALERAS: [number, number, 0 | 1][] = [[12, 5, 1], [26, 19, 1], [18, 28, 1], [30, 14, 0]];
const ESC_EN = new Map(ESCALERAS.map(([i, j, d]) => [i + ',' + j, d]));
export const escalera = (i: number, j: number) => ESC_EN.get(i + ',' + j);
/** altura del suelo en un punto (sube por las escaleras) */
export function altura(x: number, y: number): number { const i = casillaDe(x), j = casillaDe(y), d = escalera(i, j); if (d !== undefined) { const f = (d ? y - W(j) : x - W(i)) / T; return (nivel(i, j) + 1 - Math.min(1, Math.ceil(f * 7) / 7)) * ESC; } return Math.max(0, nivel(i, j)) * ESC; }
/** ¿se puede andar de una casilla a la de al lado? (mismo nivel, o por la escalera) */
export function paso(i: number, j: number, a: number, b: number): boolean {
  const n = nivel(i, j), m = nivel(a, b); if (n < 0 || m < 0 || esAgua(i, j) || esAgua(a, b)) return false; const e = escalera(i, j), f = escalera(a, b);
  if (n === m) return !(e !== undefined && (e ? a !== i : b !== j)) && !(f !== undefined && (f ? a !== i : b !== j)); // a la escalera se entra por abajo
  return n < m ? e !== undefined && (e ? a === i && b === j - 1 : b === j && a === i - 1) : f !== undefined && (f ? a === i && j === b - 1 : j === b && i === a - 1);
}

// ---------------- Lo que crece en cada casilla ----------------
export interface Cosa { m: string; x: number; y: number; r: number }
export const CENTRO: [number, number] = [17, 16];
export const roca = (i: number, j: number) => nivel(i, j) >= 1 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => nivel(i + a, j + b) > nivel(i, j)); // al pie de un cortado
const COSAS = new Map<string, Cosa[]>();
/** árboles, matas, peñascos y hierbas de una casilla (siempre los mismos) */
export function cosasDe(i: number, j: number): Cosa[] {
  const k = i + ',' + j, ya = COSAS.get(k); if (ya) return ya; const L: Cosa[] = []; COSAS.set(k, L); const n = nivel(i, j); if (n < 0 || esAgua(i, j) || escalera(i, j) !== undefined) return L;
  const orilla = [-1, 0, 1].some((a) => [-1, 0, 1].some((b) => n === 0 && esAgua(i + a, j + b))), alPie = ESCALERAS.some(([a, b, d]) => (d ? i === a && Math.abs(j - b) < 3 : j === b && Math.abs(i - a) < 3));
  if (orilla) return L; const c = Math.hypot(i - CENTRO[0], j - CENTRO[1]), g = ruido(i / 4.5, j / 4.5, 71), borde = Math.min(i, j) < 2 || n === 2 ? 0.25 : 0, den = alPie || c < 5.5 ? 0 : g + borde > 0.6 ? 0.72 : g + borde > 0.48 ? 0.24 : 0.03;
  if (n === 1 && c > 6 && !alPie && azar(i, j, 72) > 0.978) { L.push({ m: 'penasco' + Math.floor(azar(i, j, 73) * 2), x: W(i) + 24, y: W(j) + 24, r: Math.floor(azar(i, j, 74) * 4) }); return L; }
  for (let q = 0; q < 4; q++) { const s = i * 100 + j * 10 + q, a = azar(i * 7 + q, j * 13, 90), x = Math.round(W(i) + 8 + ((q % 2) * 0.5 + azar(i, j * 5 + q, 91) * 0.5) * 32), y = Math.round(W(j) + 8 + ((q >> 1) * 0.5 + azar(i * 5 + q, j, 92) * 0.5) * 32), r = Math.floor(azar(s, 4) * 4);
    if (a < den) L.push({ m: (azar(s, 5) > 0.5 ? 'pino' : 'arbol') + Math.floor(azar(s, 6) * 4), x, y, r }); else if (a < den + 0.11 && c > 4) L.push({ m: 'mata' + Math.floor(azar(s, 7) * 4), x, y, r }); else if (a > 0.8) L.push({ m: 'hierba' + Math.floor(azar(s, 8) * 3), x, y, r }); }
  return L;
}
export const esArbol = (c: Cosa) => /^(pino|arbol)/.test(c.m);
export const arbolesEn = (i: number, j: number) => cosasDe(i, j).filter(esArbol).length;
export const penasco = (i: number, j: number) => cosasDe(i, j).some((c) => c.m.startsWith('penasco'));
