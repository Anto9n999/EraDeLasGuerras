// MUESTRA (estética isométrica): un trozo de pueblo entero (terrazas, acantilados, calles, agua, casas, molino, puerto) y su gente.
import { Escena, azar, liso, type Punto, type Tinta, type V3 } from './modelo';
export { P };
import { racimoDe } from './follaje';
import { P, casaIso, cuerpo, enlucido, fachada, mata, mod, puerta, silleria, tabla, tejas, ventana, viga, type OpcionesCasa } from './casas';

export const T = 48, ESC = 42; export let N = 23, MEDIO = (N * T) / 2; // casilla, casillas por lado, alto de cada terraza
/** esquina de la casilla en el mundo (centrado en 0) */
export const W = (i: number) => i * T - MEDIO;
export const ruido = (x: number, y: number, s: number) => { const i = Math.floor(x), j = Math.floor(y), f = (t: number) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), a = azar(i, j, s), b = azar(i + 1, j, s), c = azar(i, j + 1, s), d = azar(i + 1, j + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };

// ---------------- El mapa ----------------
/** un mapa: lo que cambia de un sitio a otro. El suelo, las orillas y los acantilados se levantan igual para todos */
export interface Mapa { agua: (i: number, j: number) => boolean; nivel: (i: number, j: number) => number; escaleras: [number, number, 0 | 1][]; caminos: Set<string>; plaza: (i: number, j: number) => boolean; firme: Tinta; peldano: string[]; sinPenas: (i: number, j: number) => boolean; cerrado: (i: number, j: number) => boolean; lado?: number }
let MAPA: Mapa;
export const ponerMapa = (m: Mapa) => { MAPA = m; N = m.lado ?? 23; MEDIO = (N * T) / 2; ESCALERAS = m.escaleras; TRANSITABLE = [...m.caminos].map((k) => k.split(',').map(Number) as [number, number]).filter(([i, j]) => !m.cerrado(i, j)); };
export const esAgua = (i: number, j: number) => MAPA.agua(i, j);
export const nivel = (i: number, j: number): number => (i < 0 || j < 0 || i >= N || j >= N ? -1 : MAPA.nivel(i, j));
export const esCamino = (i: number, j: number) => MAPA.caminos.has(i + ',' + j);
/** escaleras: casilla donde caen y hacia dónde bajan (0 = +x, 1 = +y) */
export let ESCALERAS: [number, number, 0 | 1][] = [];
/** por dónde anda la gente */
export let TRANSITABLE: [number, number][] = [];
export const rango = (S: Set<string>) => (i0: number, j0: number, i1: number, j1: number) => { for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) S.add(i + ',' + j); };

const aguaP = (i: number, j: number) => (i >= 18 && j >= 7 && !(i >= 20 && j <= 6)) || j >= 20 || ((i === 18 || i === 19) && j < 7);
function nivelP(i: number, j: number): number {
  if ((i === 18 || i === 19) && j < 7) return 2; if (aguaP(i, j)) return 0;
  if (i >= 20) return 2; if (i <= 6 && j <= 4) return 3; if (j <= 6 && i <= 17) return 2; if (i <= 5 && j <= 13) return 2;
  return i <= 14 && j <= 16 ? 1 : 0;
}
const CAMINOS = new Set<string>(), cam = rango(CAMINOS);
cam(8, 9, 11, 12); cam(11, 7, 11, 8); cam(8, 6, 16, 6); cam(8, 3, 8, 5); cam(5, 3, 7, 3); cam(10, 13, 10, 15); cam(3, 15, 15, 15); cam(3, 5, 3, 14); cam(16, 15, 17, 15); cam(16, 16, 16, 17); cam(9, 17, 16, 17); cam(9, 18, 9, 18);
/** altura del suelo en un punto (sube por las escaleras) */
export function altura(x: number, y: number): number {
  const i = Math.floor((x + MEDIO) / T), j = Math.floor((y + MEDIO) / T); if (j === 15 && i >= 17) return Math.min(5, Math.max(0, (x - W(17) - 10) * 0.4));
  for (const [a, b, d] of ESCALERAS) if (a === i && b === j) { const f = (d ? y - W(j) : x - W(i)) / T; return (nivel(i, j) + 1 - Math.min(1, Math.ceil(f * 7) / 7)) * ESC; }
  return Math.max(0, nivel(i, j)) * ESC;
}

export interface Edificio { id: number; nombre: string; i: number; j: number; w: number; h: number }
export const EDIFICIOS: Edificio[] = [];
export interface Puntos { chimeneas: V3[]; molino: V3 }

// ---------------- Suelo ----------------
/** distancia al agua más cercana (0 dentro) contando solo casillas de agua */
export function alAgua(x: number, y: number) { let d = 99; const i = Math.floor((x + MEDIO) / T), j = Math.floor((y + MEDIO) / T); for (let a = i - 2; a <= i + 2; a++) for (let b = j - 2; b <= j + 2; b++) if (a >= 0 && b >= 0 && a < N && b < N && esAgua(a, b) && nivel(a, b) === 0) { const dx = Math.max(W(a) - x, 0, x - W(a + 1)), dy = Math.max(W(b) - y, 0, y - W(b + 1)); d = Math.min(d, Math.hypot(dx, dy)); } return d; }
export const orilla = (x: number, y: number) => 6 + ruido(x / 26, y / 26, 5) * 26 + ruido(x / 7, y / 7, 6) * 4;
const losas = (x: number, y: number): Punto => { const f = Math.floor(y / 10), c = x + mod(f, 2) * 8, k = Math.floor(c / 16), g = c - k * 16, h = y - f * 10, q = azar(k, f, 11); if (g < 1 || h < 1) return { m: P.arena, t: -2.4 }; return { m: q > 0.86 ? P.piedra : P.arena, t: (q > 0.86 ? 0.1 : -1.15) + (azar(k, f, 12) - 0.5) * 0.9 + (h < 2 || g < 2 ? 0.45 : 0) - (azar(x, y, 13) > 0.96 ? 0.8 : 0) }; };
const hierba = (x: number, y: number): Punto => { const q = ruido(x / 30, y / 30, 1) * 0.6 + ruido(x / 9, y / 9, 2) * 0.4, p = azar(x / 2, y / 2, 3); return { m: P.hierba, t: -0.35 + (q > 0.62 ? 0.55 : q < 0.36 ? -0.55 : 0) + (p > 0.95 ? 0.9 : p < 0.05 ? -0.9 : 0) }; };
const PUEBLO: Mapa = { agua: aguaP, nivel: nivelP, escaleras: [[11, 7, 1], [7, 3, 0], [3, 14, 1], [15, 15, 0]], caminos: CAMINOS, plaza: (i, j) => i >= 8 && i <= 11 && j >= 9 && j <= 12, firme: losas, peldano: P.piedra, sinPenas: (i, j) => i === 6 && j >= 9,
  cerrado: (i, j) => ((i === 9 || i === 10) && (j === 10 || j === 11)) || (i === 11 && j >= 10 && j <= 12) }; // la fuente y los puestos se rodean
const suelo = (i: number, j: number): Tinta => (u, v) => {
  const x = W(i) + u, y = W(j) + v, n = nivel(i, j);
  if (n === 0) { const d = alAgua(x, y) - orilla(x, y); if (d < 0) return null; if (!esCamino(i, j) && d < 22 + ruido(x / 14, y / 14, 8) * 26) return { m: P.arena, t: (d < 4 ? -1.1 : 0) + (azar(x / 2, y / 2, 4) > 0.94 ? -0.7 : 0) + (ruido(x / 12, y / 12, 9) > 0.62 ? 0.4 : 0) }; }
  if (esCamino(i, j)) { // borde del camino, comido por la hierba
    let b = 99; if (!esCamino(i - 1, j)) b = Math.min(b, u); if (!esCamino(i + 1, j)) b = Math.min(b, T - u); if (!esCamino(i, j - 1)) b = Math.min(b, v); if (!esCamino(i, j + 1)) b = Math.min(b, T - v);
    if (b > (MAPA.plaza(i, j) ? 0 : 7) + ruido(x / 5, y / 5, 7) * 5) return MAPA.firme(x, y); }
  return hierba(x, y); };
const agua: Tinta = (u, v) => { const x = u - MEDIO, y = v - MEDIO, d = alAgua(x, y), i = Math.floor(u / T), j = Math.floor(v / T); let bor = d > 0 ? orilla(x, y) - d : 99;
  if (d === 0) { bor = 40; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const n = nivel(i + a, j + b); if (n > 0) bor = Math.min(bor, a < 0 ? u - i * T : a > 0 ? (i + 1) * T - u : b < 0 ? v - j * T : (j + 1) * T - v); else if (n === 0 && !esAgua(i + a, j + b)) bor = Math.min(bor, 14 + orilla(x, y) * 0 + (a < 0 ? u - i * T : a > 0 ? (i + 1) * T - u : b < 0 ? v - j * T : (j + 1) * T - v)); } }
  const o = ruido(x / 22 + ruido(x / 40, y / 40, 21) * 2, y / 9, 22), c = ruido(x / 60, y / 60, 23);
  if (bor < 2.6 + ruido(x / 6, y / 6, 24) * 2.5) return { m: P.agua, t: 6, fijo: true };
  return { m: P.agua, t: (bor < 12 ? 4 : bor < 26 ? 3.4 : 2.4 + c * 0.9) + (o > 0.74 ? 1 : o < 0.2 ? -0.6 : 0), fijo: true }; };
/** pared de roca de un acantilado, con hierba que cuelga por arriba */
const roca = silleria(P.piedra, 31, 10.5, -1.6);
const acantilado = (u0: number, k: number, pie: number): Tinta => (u, v) => { const x = u0 + u + 2000; if (v < 3 + ruido(x / 5, k, 32) * 7) return { m: P.hierba, t: v < 1.2 ? 1.1 : v < 3 ? 0.2 : -0.6 }; const c = roca(x, v + k * 3)!, g = ruido(x / 9, v / 15, 33 + k); return { m: P.piedra, t: c.t * 0.9 + (g > 0.65 ? 0.5 : g < 0.3 ? -0.6 : 0) - (v < 11 ? 0.5 : 0) - (pie - v < 4 ? 0.5 : 0) }; };

export function terreno(e: Escena) {
  e.objeto(); e.marca = 1; e.cara([-MEDIO, -MEDIO, -2.5], [N * T, 0, 0], [0, N * T, 0], [0, 0, 1], agua); e.marca = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const n = nivel(i, j), rio = esAgua(i, j) && n === 2, z = n * ESC, x = W(i), y = W(j);
    if (rio) { e.objeto(); e.marca = 1; e.cara([x, y, z - 5], [T, 0, 0], [0, T, 0], [0, 0, 1], (u, v) => { const X = x + u, b = !esAgua(i - 1, j) ? u : T - u, o = ruido(X / 6, (y + v) / 26, 41); return { m: P.agua, t: b < 3 + ruido(X, (y + v) / 5, 42) * 2 ? 6 : (b < 11 ? 4 : 3) + (o > 0.7 ? 1 : 0), fijo: true }; }); e.marca = 0; }
    else if (!esAgua(i, j)) { e.objeto(); e.cara([x, y, z], [T, 0, 0], [0, T, 0], [0, 0, 1], suelo(i, j)); }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { // paredes hacia lo que queda más bajo
      const m = nivel(i + a, j + b), rioV = !rio && n === 2 && esAgua(i + a, j + b) && m === 2, pie = m < 0 ? -20 : rioV ? z - 6 : m * ESC - 4, zz = rio ? z - 5 : z; if (n === m && !rioV) continue; if (pie >= zz) continue;
      if (n === 0 && !(m < 0)) continue; const caida = rio && b === 1 && m === 0, alto = zz - pie, o: V3 = [a > 0 ? x + T : x, b > 0 ? y + T : y, zz];
      e.objeto(); if (caida) { e.marca = 2; e.cara([o[0], o[1] + 3, zz], [T, 0, 0], [0, 0, -alto], [0, 1, 0], (u, v) => { const X = x + u, q = ruido(X / 3.2, v / 40, 43); return { m: P.agua, t: v > alto - 7 - ruido(X / 4, 1, 44) * 8 ? 6 : v < 3 ? 5 : q > 0.66 ? 5.6 : q > 0.4 ? 4.4 : 3.4, fijo: true }; }); e.cara([o[0], o[1], zz], [T, 0, 0], [0, 3, 0], [0, 0, 1], liso(P.agua, 2)); e.marca = 0; continue; }
      if (n === 0 || rio) { e.cara(o, a ? [0, T, 0] : [T, 0, 0], [0, 0, -alto], [a, b, 0], (_, v) => (esAgua(i, j) ? { m: P.agua, t: v < 2 ? 5 : v < 9 ? 2.4 : 1.2, fijo: true } : { m: v < 8 ? P.arena : P.piedra, t: v < 8 ? -0.6 : -0.4 })); continue; }
      e.cara(o, a ? [0, T, 0] : [T, 0, 0], [0, 0, -alto], [a, b, 0], acantilado(a ? y : x, a ? 1 : 2, alto));
      if (m >= 0 && !rioV && !ESCALERAS.some(([p, q]) => p === i + a && q === j + b)) for (let k = 0; k < 4; k++) { // peñascos que sobresalen, para que no sea una pared lisa
        const q = azar(i * 31 + k, j * 17 + a * 5 + b * 3, 50); if (q < 0.42 || MAPA.sinPenas(i + a, j + b)) continue; const u = 2 + k * 12, w = 8 + azar(i + k, j, 51) * 9, d = 2.5 + azar(i, j + k, 52) * 6, h = alto * (0.25 + azar(k, i * j + a, 53) * 0.6), p = pie; e.objeto();
        const A: V3 = a ? [o[0], y + u, p] : [x + u, o[1], p], B: V3 = a ? [o[0] + a * d, y + Math.min(T, u + w), p + h] : [x + Math.min(T, u + w), o[1] + b * d, p + h]; const verde = azar(k, i + j, 54) > 0.45;
        e.caja(A, B, (c) => (s, t) => (c === 'z' ? { m: verde ? P.hierba : P.piedra, t: verde ? 0 : 0.5 } : verde && t < 2 + ruido(s / 3, k, 55) * 3 ? { m: P.hierba, t: 0 } : { m: P.piedra, t: roca(s + k * 40 + i * 7, t + k * 5)!.t * 0.8 + 0.2 })); }
    } }
  for (const [i, j, d] of ESCALERAS) { const z = nivel(i, j) * ESC, K = 7; for (let k = 0; k < K; k++) { e.objeto(); const h = z + ESC * (1 - (k + 1) / K) + 0.4, a = (k / K) * T, b = ((k + 1) / K) * T, x = W(i), y = W(j), l = (u: number, v: number) => ({ m: MAPA.peldano, t: 0.35 + (azar(u / 9, k, i) - 0.5) * 0.9 - (v < 1 ? -0.4 : 0) }); e.caja(d ? [x + 9, y + a, z] : [x + a, y + 9, z], d ? [x + T - 9, y + b, Math.max(h, z + 0.5)] : [x + b, y + T - 9, Math.max(h, z + 0.5)], () => l); }
    for (const s of [0, 1]) for (let k = 0; k < 3; k++) { e.objeto(); const c = s ? T - 9 : 4, h = z + ESC * (1 - (k + 0.4) / 3) + 7, a = (k / 3) * T, b = ((k + 1) / 3) * T, x = W(i), y = W(j); e.caja(d ? [x + c, y + a, z] : [x + a, y + c, z], d ? [x + c + 5, y + b, h] : [x + b, y + c + 5, h], (q) => (q === 'z' ? liso(P.piedra, 0.7) : silleria(P.piedra, k + 60, 6))); } }
}

// ---------------- Árboles y adornos ----------------
const follaje = (m: string[], s: number): Tinta => (i, j) => { const q = azar(i >> 1, j >> 1, s), p = azar(i, j, s + 1); return { m, t: (q > 0.7 ? 0.8 : q < 0.25 ? -0.9 : 0) + (p > 0.86 ? 0.6 : 0) }; };
export function pino(e: Escena, x: number, y: number, z: number, s: number, g = 1) {
  e.objeto(); e.cilindro([x, y, z], 2, 9 * g, () => 2.3, liso(P.madera, -0.3), liso(P.clara), 2); e.objeto(); const m = azar(s, 1) > 0.75 ? P.hoja : P.pino, H = (44 + azar(s, 2) * 16) * g, K = 7;
  for (let k = 0; k < K; k++) { const f = k / K, R = (14.5 * (1 - f) + 1.6) * g, h = z + 9 * g + f * H, n = Math.max(1, Math.round(R * 0.85)); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + k * 0.7 + s; e.bola([x + Math.cos(a) * R * 0.62, y + Math.sin(a) * R * 0.62, h + azar(i, k, s) * 1.5], R * 0.42 + 1.1, follaje(m, s)); } e.bola([x, y, h + 3 * g], R * 0.66 + 0.8, follaje(m, s)); }
  e.bola([x, y, z + 9 * g + H], 1.6, follaje(m, s));
}
export function arbol(e: Escena, x: number, y: number, z: number, s: number, g = 1) {
  const c: Tinta = (u, v) => ({ m: P.madera, t: azar(u, v / 5, s) > 0.6 ? -0.8 : 0 }), h = 26 * g; e.objeto(); e.cilindro([x, y, z], 2, h, (t) => (t < 0.2 ? 5.2 - t * 9 : 3.4 - t) * g, c, liso(P.clara), 5);
  const R = (13 + azar(s, 3) * 4) * g, n = 5; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + s, d = R * 0.78; racimoDe(e, x + Math.cos(a) * d, y + Math.sin(a) * d, z + h + 3 * g + (azar(i, 1, s) - 0.3) * R * 0.5, R * (0.6 + azar(i, 2, s) * 0.18), s * 5 + i, P.hoja, -0.25); }
  racimoDe(e, x, y, z + h + R * 0.95, R * 0.82, s * 5 + 9, P.hoja, 0.25);
}
export function cerca(e: Escena, x0: number, y0: number, x1: number, y1: number, z: number) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 22)), V = viga(1), t: Tinta = (u, v) => ({ m: P.madera, t: V(u, v)!.t + 0.9 });
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n; e.objeto(); e.caja([x - 1.3, y - 1.3, z], [x + 1.3, y + 1.3, z + 11], () => t); }
  e.objeto(); for (const h of [4, 8]) e.caja([Math.min(x0, x1) - 0.5, Math.min(y0, y1) - 0.5, z + h], [Math.max(x0, x1) + 0.5, Math.max(y0, y1) + 0.5, z + h + 1.8], () => t);
}
export const FAROLAS: V3[] = [];
function farola(e: Escena, x: number, y: number, z: number) { FAROLAS.push([x, y, z + 28]); e.objeto(); e.caja([x - 2, y - 2, z], [x + 2, y + 2, z + 3], () => liso(P.metal)); e.caja([x - 0.8, y - 0.8, z], [x + 0.8, y + 0.8, z + 25], () => liso(P.metal, -0.2)); e.objeto(); e.caja([x - 2.4, y - 2.4, z + 25], [x + 2.4, y + 2.4, z + 31], () => (u, v) => (u < 0.9 || u > 3.9 || v < 0.8 ? { m: P.metal, t: 0, fijo: true } : { m: P.oro, t: 5, fijo: true })); e.caja([x - 3, y - 3, z + 31], [x + 3, y + 3, z + 32.5], () => liso(P.metal)); }
function puesto(e: Escena, x: number, y: number, z: number, m: string[], s: number, r: number) { e.en([x, y, z], r, () => {
  const a = 17, b = 11; e.objeto(); e.caja([-a + 2, -b + 5, 0], [a - 2, b - 3, 10], (c) => (c === 'z' ? liso(P.clara, -0.4) : tabla(P.madera, s, 4)));
  for (let i = 0; i < 30; i++) { const c = Math.floor(i / 10); e.objeto(); e.bola([-a + 5 + (i % 10) * 3.1, -b + 7.5 + azar(i, 1, s) * 7, 11.2], 1.9, liso([P.flor, P.oro, P.hoja, P.roja, P.clara][(c + s) % 5], 0.8), false); }
  for (const i of [-1, 1]) for (const j of [-1, 1]) { e.objeto(); e.caja([i * a - 1, j * b - 1, 0], [i * a + 1, j * b + 1, j > 0 ? 24 : 30], () => viga(s)); }
  e.objeto(); const L = 2 * a + 6, tela: Tinta = (u) => ({ m: mod(u, 10) < 5 ? m : P.cal, t: 0.5 }); e.cara([-a - 3, -b - 3, 32], [L, 0, 0], [0, 2 * b + 8, -9], [0, 9, 2 * b + 8], tela); e.cara([-a - 3, -b - 3, 32], [L, 0, 0], [0, 2 * b + 8, -9], [0, -9, -2 * b - 8], tela);
  for (const [Y, Z, n] of [[b + 5, 23, 1], [-b - 3, 32, -1]]) e.cara([-a - 3, Y, Z], [L, 0, 0], [0, 0, -5], [0, n, 0], (u, v) => (v > 3 + Math.abs(Math.sin((u / 5) * Math.PI)) * 2 ? null : { m: mod(u, 10) < 5 ? m : P.cal, t: 0.2 })); }); }
function fuente(e: Escena, x: number, y: number, z: number) {
  const pil = silleria(P.piedra, 71, 5); e.objeto(); e.cilindro([x, y, z], 2, 4, () => 38, pil, (d) => ({ m: P.piedra, t: d % 9 < 1 ? -0.6 : 0.5 })); e.objeto(); e.cilindro([x, y, z + 4], 2, 10, () => 32, pil, (d, r) => (d > r - 5 ? { m: P.piedra, t: 0.9 } : { m: P.agua, t: d > r - 7 ? 2 : mod(d, 7) < 1.4 ? 5.4 : 3.8, fijo: true }));
  e.objeto(); e.cilindro([x, y, z + 14], 2, 14, (t) => 4.5 - t, liso(P.piedra, 0.3), liso(P.piedra), 4); e.objeto(); e.cilindro([x, y, z + 28], 2, 5, (t) => 7 + t * 6, liso(P.piedra, 0.4), (d, r) => (d > r - 2 ? { m: P.piedra, t: 1 } : { m: P.agua, t: 4.5, fijo: true }), 4);
  e.objeto(); e.cilindro([x, y, z + 33], 2, 9, () => 1.8, liso(P.piedra, 0.6), liso(P.piedra)); for (let i = 0; i < 8; i++) for (let k = 0; k < 9; k++) { const a = i * 0.785, f = k / 8; e.bola([x + Math.cos(a) * (2 + f * 16), y + Math.sin(a) * (2 + f * 16), z + 43 + f * 14 - f * f * 42], 1.5, () => ({ m: P.agua, t: k % 3 ? 5.2 : 6, fijo: true }), false); }
}
function vaca(e: Escena, x: number, y: number, z: number, r: number, s: number) { e.en([x, y, z], r, () => { e.objeto(); const piel: Tinta = (i, j) => (ruido(i / 4, j / 4, s) > 0.55 ? { m: P.metal, t: -1.6 } : { m: P.cal, t: 0.5 });
  for (const a of [-1, 1]) for (const b of [-6, 6]) e.caja([a * 2.8 - 1.1, b - 1.1, 0], [a * 2.8 + 1.1, b + 1.1, 7], () => (_, v) => ({ m: v > 5.4 ? P.metal : P.cal, t: 0 }));
  for (let i = -7; i <= 7; i += 1.75) e.bola([0, i, 10.5], 5, piel); e.bola([0, 10.5, 14], 3.3, piel); e.bola([0, 13.3, 12.8], 2.3, liso(P.flor, 1.6)); for (const a of [-1, 1]) { e.bola([a * 3.6, 10, 15.6], 1.3, liso(P.metal, -0.8)); e.bola([a * 2, 10.4, 17.8], 0.9, liso(P.clara, 1)); e.bola([a * 1.9, 12.9, 15], 0.75, () => ({ m: P.metal, t: 0, fijo: true })); } }); }

// ---------------- Edificios grandes ----------------
function piramide(e: Escena, x: number, y: number, a: number, z: number, h: number, m: string[], s: number) { const l = Math.hypot(a, h); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { e.objeto(); const o: V3 = [x + (i ? i * a : -a), y + (j ? j * a : -a), z], t = tejas(m, s + i + j * 3); e.cara(o, i ? [0, 2 * a, 0] : [2 * a, 0, 0], [-i * a, -j * a, h], [i * h, j * h, a], (u, v) => (Math.abs(u - a) > a * (1 - v / l) + 0.3 ? null : t(u, l - v))); } }
function iglesia(e: Escena, s: number) {
  const mu = { m: P.cal, s, entramado: false, plantas: 1 }, a = 34; cuerpo(e, { eje: 'x', c: [16, 0], a, l0: -48, l1: 48, z0: 7, alto: 48, pend: 1.02, vuelo: 5 }, mu, P.azul); const fr = fachada([-32, a], [1, 0], [0, 1], 96), at = fachada([-32, -a], [1, 0], [0, -1], 96), de = fachada([64, -a], [0, 1], [1, 0], 68);
  for (const u of [32, 56, 80]) { ventana(e, fr, u, 20, 8, 24, s, P.azul, false); ventana(e, at, u, 20, 8, 24, s, P.azul, false); } ventana(e, de, 34, 60, 9, 12, s, P.azul, false); puerta(e, de, 34, 7, 16, 27, s, P.azul);
  const X = -42, Y = 14, r = 19, H = 118; e.objeto(); e.caja([X - r - 2, Y - r - 2, 0], [X + r + 2, Y + r + 2, 9], () => silleria(P.piedra, s, 5)); e.objeto(); e.caja([X - r, Y - r, 9], [X + r, Y + r, H], () => (u, v) => (u < 4 + (Math.floor(v / 6) % 2) * 3 || u > 2 * r - 4 - (Math.floor(v / 6) % 2) * 3 ? { m: P.piedra, t: mod(v, 6) < 1 ? -1 : 0.7 } : enlucido({ largo: 200, alto: 109, s, m: P.cal, entramado: false, plantas: 1, hp: 109 })(u + 60, v)));
  for (const z of [50, H - 3]) { e.objeto(); e.caja([X - r - 2, Y - r - 2, z], [X + r + 2, Y + r + 2, z + 4], () => liso(P.piedra, 0.6)); }
  for (const f of [fachada([X - r, Y + r], [1, 0], [0, 1], 38), fachada([X - r, Y - r], [1, 0], [0, -1], 38), fachada([X + r, Y - r], [0, 1], [1, 0], 38), fachada([X - r, Y - r], [0, 1], [-1, 0], 38)]) {
    e.objeto(); e.caja(f.en(11, 88, -0.5), f.en(27, 112, 1), () => (u, v) => (v < 8 && Math.hypot(u - 8, v - 8) > 8 ? null : u < 1.6 || u > 14.4 || v > 22.4 || Math.hypot(u - 8, Math.min(0, v - 8)) > 6.4 ? { m: P.piedra, t: 0.6 } : { m: P.vidrio, t: mod(v, 4) < 1.4 ? 1.2 : 0, fijo: true }));
    e.objeto(); e.caja(f.en(9, 60, -0.5), f.en(29, 80, 1.2), () => (u, v) => { const d = Math.hypot(u - 10, v - 10); return d > 9.6 ? null : d > 7.6 ? { m: P.oro, t: 0 } : (Math.abs(u - 10) < 0.7 && v < 10.5 && v > 4.5) || (Math.abs(v - 10) < 0.7 && u > 9.5 && u < 14.5) ? { m: P.metal, t: 0, fijo: true } : { m: P.cal, t: 1.4 }; }); }
  piramide(e, X, Y, r + 5, H + 1, 58, P.azul, s); e.objeto(); e.cilindro([X, Y, H + 56], 2, 12, () => 0.9, liso(P.metal), liso(P.metal)); e.bola([X, Y, H + 69], 2.4, liso(P.oro, 1));
}
export const MOLINO_ALTO = 84;
function molino(e: Escena, s: number) {
  const H = 78, muro = enlucido({ largo: 400, alto: H, s, m: P.cal, entramado: false, plantas: 1, hp: H }), pie = silleria(P.piedra, s, 6); e.objeto(); e.cilindro([0, 0, 0], 2, H, (t) => 27 - t * 8.5, (u, v) => (v < 15 ? pie(u, 60 - v) : muro(u + 20, H - v)), liso(P.madera), 26);
  e.objeto(); e.cilindro([0, 0, H], 2, 4, () => 22, viga(s), viga(s)); e.objeto(); const t = tejas(P.roja, s); e.cilindro([0, 0, H + 4], 2, 26, (f) => 22.5 * Math.sqrt(1 - f * 0.97), (u, v) => t(u, 40 - v), liso(P.roja), 13);
  const f = fachada([-27, 26], [1, 0], [0, 1], 54); puerta(e, f, 27, 3, 14, 22, s, P.roja); for (const [x, y, dx, dy, nx, ny] of [[20.5, -8, 0, 1, 1, 0], [-20.5, -8, 0, 1, -1, 0], [-8, -20.5, 1, 0, 0, -1]]) ventana(e, fachada([x, y], [dx, dy], [nx, ny], 16), 8, 46, 7, 11, s, P.verde, false);
  e.objeto(); e.cilindro([0, 15, MOLINO_ALTO], 1, 17, () => 2.4, liso(P.madera), liso(P.clara));
}
/** aspas del molino (van aparte porque giran); ang en vueltas/4 */
export function aspas(f: number): Escena { const e = new Escena(), L = 50; for (let k = 0; k < 4; k++) { const a = ((k + f) * Math.PI) / 2, d: V3 = [Math.cos(a), 0, Math.sin(a)], n: V3 = [-Math.sin(a), 0, Math.cos(a)]; for (const q of [1, -1]) { e.objeto(); e.cara([d[0] * 3 - n[0] * 1.2, 0.4 * q, d[2] * 3 - n[2] * 1.2], [d[0] * L, 0, d[2] * L], [n[0] * 2.4, 0, n[2] * 2.4], [0, q, 0], liso(P.madera, 0.4)); e.cara([d[0] * 12, 0, d[2] * 12], [d[0] * (L - 10), 0, d[2] * (L - 10)], [n[0] * 12, 0, n[2] * 12], [0, q, 0], (u, v) => (mod(u, 8) < 1.3 || v > 10.8 || v < 1 ? { m: P.madera, t: 0.6 } : { m: P.cal, t: 0.7 - (v > 7 ? 0.4 : 0) })); } } e.objeto(); e.bola([0, 1.5, 0], 3.6, liso(P.metal)); return e; }
function barco(e: Escena, s: number) { // casco por rodajas a lo largo de x
  const L = 46, an = (t: number) => 15 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.6)), 0.7) + 0.6, zt = (t: number) => 13 + 7 * t * t, casco: (z: number) => Tinta = (z) => (u, v) => ({ m: P.madera, t: v < 2 ? 1.3 : mod(v + z, 4) < 1 ? -1 : 0.2 }); e.objeto(); const K = 24;
  for (let k = 0; k < K; k++) { const t0 = -1 + (2 * k) / K, t1 = t0 + 2 / K, x0 = t0 * L, x1 = t1 * L, h = zt((t0 + t1) / 2); for (const q of [1, -1]) for (const [f, a, b] of [[1, h, 5], [0.86, 5, -2]]) { const y0 = an(t0) * q * f, y1 = an(t1) * q * f; e.cara([x0, y0, a], [x1 - x0, y1 - y0, 0], [0, 0, b - a], [-(y1 - y0) * q, (x1 - x0) * q * q * q, 0], casco(a)); e.cara([x0, y0 * 0.9, a], [x1 - x0, (y1 - y0) * 0.9, 0], [0, 0, b - a], [(y1 - y0) * q, -(x1 - x0) * q, 0], liso(P.madera, -0.4)); }
    const w = an((t0 + t1) / 2); e.cara([x0, -w * 0.9, 7], [x1 - x0, 0, 0], [0, w * 1.8, 0], [0, 0, 1], (u, v) => ({ m: P.clara, t: mod(v, 4) < 1 ? -1.6 : -0.6 })); }
  e.objeto(); e.cilindro([0, 0, 7], 2, 74, () => 1.7, liso(P.madera, 0.3), liso(P.clara)); for (const z of [30, 74]) { e.objeto(); e.cilindro([0, -23, z], 1, 46, () => 1.2, liso(P.madera, 0.3), liso(P.clara)); }
  for (const q of [1, -1]) { e.objeto(); e.cara([1.5 * q, -21, 74], [0, 42, 0], [5 * q, 0, -43], [q, 0, 0.1], (u, v) => { const d = Math.hypot(u - 21, v - 21); return d < 9 ? { m: d < 4 ? P.oro : P.roja, t: 0.8 } : { m: P.cal, t: 1 - (mod(u, 10.5) < 1 ? 0.8 : 0) - (v > 39 ? 0.6 : 0) }; }); }
  e.objeto(); for (const q of [1, -1]) e.cara([0, 0, 86], [-16, 0, -2], [0, 0, -7], [0, q, 0], (u) => ({ m: P.azul, t: u > 12 ? 1 : 0.4 })); for (let i = 0; i < 3; i++) { e.objeto(); e.caja([14 + i * 8, -5 + i * 2, 7], [20 + i * 8, 1 + i * 2, 13], () => tabla(P.clara, i, 3)); } }
function muelle(e: Escena, x0: number, x1: number, y: number, a: number, eje: 0 | 1) { const q = (l: number, t: number, z: number): V3 => (eje ? [t, l, z] : [l, t, z]);
  for (let x = x0 + 4; x <= x1; x += 24) for (const k of [-1, 1]) { e.objeto(); e.caja(q(x - 1.8, y + k * (a + 1) - 1.8, -6), q(x + 1.8, y + k * (a + 1) + 1.8, 9), () => viga(3)); }
  e.objeto(); for (let x = x0, i = 0; x < x1; x += 5, i++) e.caja(q(x + 0.5, y - a, 1.5), q(x + 5, y + a, 5), () => (u, v) => ({ m: P.madera, t: 1 + (azar(i, 1, 5) - 0.5) * 1.1 + (azar(u + v, i, 4) > 0.88 ? -0.7 : 0) })); }
function mina(e: Escena, x: number, y: number) { const f = fachada([x, y], [1, 0], [0, 1], 40), C = (u0: number, z0: number, d0: number, u1: number, z1: number, d1: number, t: Tinta) => e.caja(f.en(u0, z0, d0), f.en(u1, z1, d1), () => t); e.objeto(); C(4, 0, 0, 36, 32, 5, silleria(P.piedra, 8, 8)); e.objeto(); C(8, 0, 4, 32, 27, 5.6, (_, v) => ({ m: P.vidrio, t: v < 14 ? 0 : 0.6, fijo: true })); for (const u of [7, 30]) { e.objeto(); C(u, 0, 4, u + 4, 27, 8, viga(2)); } e.objeto(); C(4, 25, 4, 37, 30, 9, viga(3)); for (let d = 8; d < 44; d += 6) { e.objeto(); C(11, 0, d, 29, 1.2, d + 2.5, viga(4)); } for (const u of [14, 24]) { e.objeto(); C(u, 1.2, 5, u + 1.6, 2.6, 46, liso(P.metal, 0.8)); } }
export function trigal(e: Escena, i0: number, j0: number, w: number, h: number, z: number, tipo: 'trigo' | 'huerta', s: number) {
  const x0 = W(i0) + 7, y0 = W(j0) + 7, X = w * T - 14, Y = h * T - 14; e.objeto(); e.cara([x0, y0, z + 0.4], [X, 0, 0], [0, Y, 0], [0, 0, 1], (u, v) => ({ m: P.madera, t: -0.3 + (mod(v, 11) < 4 ? -0.9 : 0) + (azar(u / 2, v / 2, s) > 0.85 ? 0.5 : 0) }));
  if (tipo === 'trigo') { e.objeto(); for (let y = 4; y < Y - 2; y += 4.6) for (let x = 3; x < X - 2; x += 4) { const h2 = 9 + ruido(x / 30, y / 30, s) * 5 + azar(x, y, s) * 2; e.caja([x0 + x - 0.6, y0 + y - 0.6, z], [x0 + x + 0.6, y0 + y + 0.6, z + h2], () => liso(P.clara, 0)); e.bola([x0 + x + azar(x, y, 2) * 1.5, y0 + y, z + h2], 2.2, (i, j) => ({ m: P.clara, t: azar(i, j, s) > 0.6 ? 1.2 : 0.2 })); } }
  else for (let y = 5.5; y < Y; y += 11) for (let x = 4; x < X - 2; x += 7) { e.objeto(); const c = azar(x, y, s); e.bola([x0 + x, y0 + y, z + 2], 3.1, follaje(P.hoja, s + x)); if (c > 0.55) e.bola([x0 + x + 1, y0 + y + 1.5, z + 4.6], 1.2, liso(Math.floor(y / 11) % 2 ? P.flor : P.oro, 0.8), false); }
  const a = x0 - 4, b = y0 - 4, c = x0 + X + 4, d = y0 + Y + 4; cerca(e, a, b, c, b, z); cerca(e, a, d, c - 24, d, z); cerca(e, a, b, a, d, z); cerca(e, c, b, c, d, z);
}

// ---------------- Montaje ----------------
export function pueblo(): { e: Escena; p: Puntos } {
  const e = new Escena(), p: Puntos = { chimeneas: [], molino: [0, 0, 0] }, usado = new Set<string>(); EDIFICIOS.length = 0; FAROLAS.length = 0; ponerMapa(PUEBLO); for (let i = 18; i <= 20; i++) TRANSITABLE.push([i, 15]); terreno(e);
  const ed = (nombre: string, i: number, j: number, w: number, h: number, r: number, f: (z: number) => void) => { const id = 10 + EDIFICIOS.length, z = nivel(i, j) * ESC; EDIFICIOS.push({ id, nombre, i, j, w, h }); for (let a = i; a < i + w; a++) for (let b = j; b < j + h; b++) usado.add(a + ',' + b); e.marca = id; e.en([W(i) + (w * T) / 2, W(j) + (h * T) / 2, z], r, () => f(z)); e.marca = 0; };
  const casa = (nombre: string, i: number, j: number, r: number, o: OpcionesCasa) => ed(nombre, i, j, 2, 2, r, (z) => { const q = { ancho: 60, largo: 66, ...o }, a = q.ancho / 2, b = q.largo / 2; casaIso({ ...q, parcela: false, humo: false }, e); const c: V3 = [a * 0.42, -b * 0.52, 7 + 40 * (o.plantas ?? 1) + (o.plantas === 2 ? 0 : 1) + a * 0.94 + 18], g = r === 0 ? c : r === 1 ? [-c[1], c[0], c[2]] : r === 2 ? [-c[0], -c[1], c[2]] : [c[1], -c[0], c[2]]; p.chimeneas.push([W(i + 1) + g[0], W(j + 1) + g[1], z + g[2]]); });
  ed('Mansión del alcalde', 1, 0, 4, 3, 0, () => { e.en([W(1) + 78, W(0) + 74, 3 * ESC], 0, () => casaIso({ semilla: 21, tejado: 'azul', plantas: 2, ala: true, largo: 92, ancho: 72, parcela: false, humo: false }, e)); });
  p.chimeneas.push([W(1) + 78 + 36 * 0.42, W(0) + 74 - 46 * 0.52, 3 * ESC + 87 + 36 * 0.94 + 18]);
  ed('Iglesia', 8, 7, 3, 2, 0, () => iglesia(e, 4));
  casa('Casa de la panadera', 6, 7, 0, { semilla: 8, tejado: 'roja', buhardilla: true, largo: 72 }); casa('Casa del relojero', 12, 7, 0, { semilla: 5, tejado: 'parda', plantas: 2 });
  casa('Posada', 6, 9, 3, { semilla: 30, tejado: 'roja', plantas: 2, pared: 'ocre', ancho: 66 }); casa('Casa del carpintero', 6, 11, 3, { semilla: 12, tejado: 'azul' }); casa('Botica', 12, 9, 0, { semilla: 14, tejado: 'verde', plantas: 2, entramado: false }); casa('Casa del pescadero', 12, 11, 0, { semilla: 9, tejado: 'roja', pared: 'ocre' });
  casa('Casa inicial', 6, 13, 0, { ...{ semilla: 3, tejado: 'roja', pared: 'cal' } }); casa('Casa de la costurera', 8, 13, 0, { semilla: 17, tejado: 'azul' }); casa('Casa del herrero', 11, 13, 0, { semilla: 19, tejado: 'parda' });
  casa('Granja', 12, 4, 0, { semilla: 11, tejado: 'roja', buhardilla: true }); casa('Casa del pastor', 4, 9, 0, { semilla: 23, tejado: 'azul' }); casa('Almacén del puerto', 15, 12, 0, { semilla: 25, tejado: 'azul', ancho: 66, largo: 78 });
  ed('Molino', 15, 4, 2, 2, 0, (z) => { molino(e, 6); p.molino = [W(16), W(5) + 33, z + MOLINO_ALTO]; });
  ed('Mina', 3, 17, 1, 1, 0, () => { }); e.marca = EDIFICIOS[EDIFICIOS.length - 1].id; mina(e, W(3) + 4, W(17)); e.marca = 0;
  const dec = (i: number, j: number) => usado.add(i + ',' + j);
  trigal(e, 9, 1, 3, 3, 2 * ESC, 'trigo', 1); trigal(e, 13, 1, 4, 2, 2 * ESC, 'huerta', 2); for (let i = 9; i < 17; i++) for (let j = 1; j < 4; j++) if (i !== 12 && !(i > 12 && j > 2)) dec(i, j);
  cerca(e, W(0) + 8, W(10), W(3) - 6, W(10), 2 * ESC); cerca(e, W(0) + 8, W(13) - 6, W(3) - 6, W(13) - 6, 2 * ESC); cerca(e, W(0) + 8, W(10), W(0) + 8, W(13) - 6, 2 * ESC); cerca(e, W(3) - 6, W(10), W(3) - 6, W(12), 2 * ESC); vaca(e, W(1), W(11), 2 * ESC, 0, 1); vaca(e, W(2) + 10, W(11) + 30, 2 * ESC, 3, 2); vaca(e, W(1) + 20, W(12) + 20, 2 * ESC, 1, 3); for (let i = 0; i < 3; i++) for (let j = 10; j < 13; j++) dec(i, j);
  fuente(e, W(10), W(11), ESC); puesto(e, W(11) + 26, W(10) + 4, ESC, P.roja, 1, 1); puesto(e, W(11) + 26, W(11) + 14, ESC, P.azul, 2, 1); puesto(e, W(11) + 26, W(12) + 24, ESC, P.oro, 3, 1);
  for (const [i, j, x, y] of [[8, 9, 5, 5], [11, 9, 43, 5], [8, 12, 4, 44], [10, 15, 44, 4], [5, 15, 24, 4], [13, 15, 24, 4], [8, 5, 4, 10], [14, 6, 24, 4], [16, 15, 24, 44], [3, 8, 44, 24]]) farola(e, W(i) + x, W(j) + y, nivel(i, j) * ESC);
  muelle(e, W(17) + 8, W(21), W(15) + 24, 14, 0); e.objeto(); e.en([W(19) + 30, W(16) + 22, -3], 0, () => barco(e, 1)); muelle(e, W(18) + 18, W(21) - 6, W(9) + 24, 11, 1);
  e.en([W(10) + 26, W(20) + 20, -3], 1, () => { e.objeto(); for (let k = 0; k < 12; k++) { const t = (k - 5.5) / 6, w = 6.5 * Math.sqrt(1 - t * t) + 0.5; for (const q of [-1, 1]) e.caja([k * 3 - 18, q * w - 0.8, 0], [k * 3 - 15, q * w + 0.8, 7], () => (_, v) => ({ m: P.madera, t: v < 1.4 ? 1.3 : 0 })); e.caja([k * 3 - 18, -w, 0], [k * 3 - 15, w, 2.5], () => liso(P.clara, -0.8)); } e.objeto(); e.caja([-2, -6, 4], [1, 6, 5.5], () => liso(P.clara, 0.4)); });
  for (const [x, y] of [[W(17) - 4, W(14) + 8], [W(17) - 14, W(14) + 12], [W(17) - 8, W(14) + 20]]) { e.objeto(); e.caja([x - 5, y - 5, 0], [x + 5, y + 5, 10], () => tabla(P.clara, 3, 3.4)); }
  // bosque y matas en lo que queda libre; más espeso en los bordes
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const k = i + ',' + j; if (usado.has(k) || esAgua(i, j) || esCamino(i, j)) continue; const n = nivel(i, j), z = n * ESC, den = i === 17 && j < 10 && j > 4 ? 0.3 : i >= 20 || i === 0 || j === 0 || (i <= 2 && j < 10) ? 3 : n === 0 ? (j >= 17 ? 2 : 1) : n === 2 ? 1.4 : 1.1;
    for (let q = 0; q < 4; q++) { const a = azar(i * 7 + q, j * 13, 90), x = W(i) + 8 + ((q % 2) * 0.5 + azar(i, j * 5 + q, 91) * 0.5) * (T - 16), y = W(j) + 8 + ((q >> 1) * 0.5 + azar(i * 5 + q, j, 92) * 0.5) * (T - 16); if (n === 0 && alAgua(x, y) < orilla(x, y) + 24) continue; const s = i * 100 + j * 10 + q;
      if (a < den / 5) { if (azar(s, 5) > 0.35 || den === 3) pino(e, x, y, z, s, 0.8 + azar(s, 6) * 0.35); else arbol(e, x, y, z, s, 0.85 + azar(s, 7) * 0.3); } else if (a < den / 5 + 0.28) mata(e, [x, y, z], 4.5 + azar(s, 8) * 3, s, azar(s, 9) > 0.5 ? 5 : 0); } }
  for (let i = 0; i < 700; i++) { const x = (azar(i, 1, 95) - 0.5) * N * T, y = (azar(i, 2, 95) - 0.5) * N * T, a = Math.floor((x + MEDIO) / T), b = Math.floor((y + MEDIO) / T); if (esAgua(a, b) || esCamino(a, b) || usado.has(a + ',' + b) || (nivel(a, b) === 0 && alAgua(x, y) < orilla(x, y) + 40)) continue; const z = nivel(a, b) * ESC; e.objeto(); if (i % 3) for (const d of [-1.2, 0, 1.2]) e.caja([x + d, y - d, z], [x + d + 0.7, y - d + 0.7, z + (d ? 2.4 : 3.6)], () => liso(P.hierba, 0.9)); else e.bola([x, y, z + 2.4], 1.2, liso([P.flor, P.oro, P.cal][i % 9 / 3], 1), false); }
  for (let i = 0; i < 26; i++) { const x = (azar(i, 1, 97) - 0.5) * N * T, y = (azar(i, 2, 97) - 0.5) * N * T, a = Math.floor((x + MEDIO) / T), b = Math.floor((y + MEDIO) / T), r = 5 + azar(i, 3, 97) * 6; if (!esAgua(a, b) || nivel(a, b) || Math.abs(b - 15.5) < 2.2) continue; e.objeto(); for (let k = 0; k < 4; k++) e.bola([x + Math.cos(k * 2) * r * 0.7, y + Math.sin(k * 2) * r * 0.7, -2 + azar(k, i, 98) * 3], r * (0.5 + azar(k, i, 99) * 0.4), (u, v) => ({ m: P.piedra, t: azar(u >> 1, v >> 1, i) > 0.75 ? -0.6 : 0.2 })); }
  return { e, p };
}

// ---------------- Gente ----------------
const PIEL = [['#5a2c34', '#8a4a44', '#b87058', '#dc9a74', '#f2be94', '#fcdcb8', '#fff0dc'], ['#3c2030', '#5e3438', '#865040', '#a8704e', '#c89064', '#e0b084', '#f4d4ac']];
interface Ropa { cuerpo: string[]; pelo: string[]; piel: number; falda?: boolean; gorro?: 'paja' | 'boina' | 'panuelo'; delantal?: boolean; barba?: boolean; tam?: number }
export const GENTE: Ropa[] = [
  { cuerpo: P.roja, pelo: P.madera, piel: 0 }, { cuerpo: P.azul, pelo: P.parda, piel: 0, falda: true }, { cuerpo: P.verde, pelo: P.metal, piel: 1, gorro: 'paja' }, { cuerpo: P.ocre, pelo: P.madera, piel: 0, falda: true, delantal: true, gorro: 'panuelo' },
  { cuerpo: P.parda, pelo: P.humo, piel: 0, barba: true }, { cuerpo: P.cal, pelo: P.metal, piel: 1, delantal: true, gorro: 'boina' }, { cuerpo: P.flor, pelo: P.oro, piel: 0, falda: true }, { cuerpo: P.azul, pelo: P.oro, piel: 0, tam: 0.74 }];
/** una persona mirando hacia +y; dir gira de cuarto en cuarto; fr 0-3 al andar */
export function persona3D(q: Ropa, dir: number, fr: number): Escena {
  const e = new Escena(), k = q.tam ?? 1, piel = PIEL[q.piel], z = [0, 1, 0, -1][fr], b = fr % 2 ? 0 : 0.5;
  e.en([0, 0, 0], dir, () => { const B = (x: number, y: number, h: number, r: number, m: string[], t = 0) => e.bola([x * k, y * k, h * k], r * k, liso(m, t), false), cap = (a: V3, c: V3, r0: number, r1: number, m: string[], t = 0) => { for (let i = 0; i <= 6; i++) { const f = i / 6; B(a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f, a[2] + (c[2] - a[2]) * f, r0 + (r1 - r0) * f, m, t); } };
    e.objeto(); for (const s of [-1, 1]) { const y = z * s * 2.6, al = z * s < 0 ? 0.8 : 0; cap([s * 1.5, 0, 7 + b], [s * 1.6, y, 2 + al], 1.6, 1.3, q.falda ? piel : P.madera, -0.4); cap([s * 1.6, y, 1.3 + al], [s * 1.6, y + 1.2, 1.2 + al], 1.4, 1.2, P.madera, -1); }
    e.objeto(); if (q.falda) cap([0, 0, 9 + b], [0, -z * 0.2, 4.4], 2.6, 3.9, q.cuerpo, 0.3); cap([0, 0, 13 + b], [0, 0, 8.4 + b], 3.2, 3.1, q.cuerpo, 0.3); if (q.delantal) cap([0, 1.6, 11 + b], [0, 2.2, q.falda ? 5 : 7.5], 2, 2.4, P.cal, 0.6); if (!q.falda) B(0, 1.9, 8.4 + b, 1.8, P.madera, 0);
    for (const s of [-1, 1]) { e.objeto(); const y = -z * s * 2.8; cap([s * 3.3, 0, 13.4 + b], [s * 4.1, y, 9 + b], 1.45, 1.25, q.cuerpo, 0.1); B(s * 4.2, y * 1.15, 7.9 + b, 1.25, piel, 0.4); }
    e.objeto(); const h = 18.4 + b; B(0, 0, h, 3.9, piel, 0.5); B(0, 3.8, h - 0.7, 0.8, piel, 0.6); for (const s of [-1, 1]) e.bola([s * 1.5 * k, 3.65 * k, (h + 0.35) * k], 0.75, () => ({ m: P.metal, t: 0, fijo: true }), false);
    e.objeto(); B(0, -0.9, h + 0.9, 3.95, q.pelo); if (q.falda) cap([0, -2.4, h], [0, -2.8, h - 5], 2.8, 1.7, q.pelo); if (q.barba) { cap([0, 2.5, h - 2.4], [0, 2.8, h - 5], 2.2, 1.2, q.pelo, 0.4); }
    if (q.gorro) e.objeto(); if (q.gorro === 'paja') { for (let i = 0; i < 16; i++) B(Math.cos(i * 0.3927) * 4.4, Math.sin(i * 0.3927) * 4.4, h + 2, 1.1, P.clara, 0.6); B(0, 0, h + 3, 3.6, P.clara, 0.6); } if (q.gorro === 'boina') { B(-0.6, 0.4, h + 3, 3.4, P.azul, -0.3); B(0.9, 1, h + 2.8, 3.2, P.azul, -0.3); } if (q.gorro === 'panuelo') { B(0, -0.5, h + 1.4, 4.1, P.roja, 0.4); B(0, -3.4, h - 2, 1.6, P.roja, 0.2); } });
  return e;
}
