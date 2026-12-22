// VERSIÓN 3D, tanda 1: el campamento de la Era Tribal (mapa, chozas y oficios básicos). La gente va aparte, en 2D.
import { Escena, azar, liso, nor, type Tinta, type V3 } from './modelo';
import { P, mata, mod, silleria, tabla, viga } from './casas';
import { EDIFICIOS, ESC, MEDIO, N, T, W, alAgua, arbol, cerca, esAgua, esCamino, nivel, orilla, pino, ponerMapa, rango, ruido, terreno, trigal, type Mapa } from './pueblo';
export * from './pueblo';
export { P };

// ---------------- Mapa ----------------
const CAMINOS = new Set<string>(), cam = rango(CAMINOS);
cam(8, 8, 11, 11); cam(9, 7, 10, 7); cam(3, 9, 7, 9); cam(12, 10, 16, 10); cam(9, 12, 9, 16); cam(3, 10, 3, 13); cam(4, 13, 8, 13); cam(13, 6, 13, 9); cam(14, 9, 14, 9); cam(9, 17, 14, 17); cam(7, 3, 7, 8); cam(3, 2, 7, 2); cam(12, 2, 12, 2); cam(8, 2, 12, 2); cam(14, 14, 14, 17); cam(10, 14, 13, 14);
export const tierra: Tinta = (x, y) => { const g = ruido(x / 18, y / 18, 11), q = azar(x / 2, y / 2, 12), k = azar(x / 5, y / 4, 14); return k > 0.965 ? { m: P.piedra, t: 0.4 } : { m: P.barro, t: 0.35 + (g > 0.62 ? 0.5 : g < 0.34 ? -0.5 : 0) + (q > 0.93 ? 0.7 : q < 0.07 ? -0.8 : 0) }; };
const MAPA: Mapa = {
  agua: (i, j) => i >= 19 || j >= 20 || (i >= 18 && j >= 12) || ((i === 1 || i === 2) && j <= 3) || (i <= 3 && j >= 4 && j <= 6),
  nivel(i, j) { if (i >= 19 || j >= 20 || (i >= 18 && j >= 12) || (i <= 3 && j >= 4 && j <= 6)) return 0; if (j <= 3 && i <= 15) return 2; return i <= 16 - (j > 11 ? 3 : 0) && j <= 14 ? 1 : 0; },
  escaleras: [[7, 4, 1], [9, 15, 1], [14, 14, 0]], caminos: CAMINOS, plaza: (i, j) => i >= 8 && i <= 11 && j >= 8 && j <= 11, firme: tierra, peldano: P.madera, sinPenas: (i, j) => i >= 13 && i <= 15 && j === 4,
  cerrado: (i, j) => (i === 9 || i === 10) && (j === 9 || j === 10),
};

// ---------------- Piezas ----------------
const suma = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** palo redondo entre dos puntos cualesquiera */
export function palo(e: Escena, a: V3, b: V3, r: number, s: Tinta = viga(1), n = 5) {
  const v = suma(b, a, -1), d = nor(v), p = nor(cruz(d, Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), q = cruz(d, p), w = 2 * r * Math.tan(Math.PI / n);
  for (let i = 0; i < n; i++) { const g = (i / n) * 6.2832, m: V3 = suma([p[0] * Math.cos(g), p[1] * Math.cos(g), p[2] * Math.cos(g)], q, Math.sin(g)), t = cruz(d, m); e.cara(suma(suma(a, m, r), t, -w / 2), [t[0] * w, t[1] * w, t[2] * w], v, m, s); }
  for (const [o, k] of [[a, -1], [b, 1]] as const) e.cara(suma(suma(o, p, -r * 0.8), q, -r * 0.8), [p[0] * r * 1.6, p[1] * r * 1.6, p[2] * r * 1.6], [q[0] * r * 1.6, q[1] * r * 1.6, q[2] * r * 1.6], [d[0] * k, d[1] * k, d[2] * k], liso(P.clara));
}
/** cono (o tronco de cono) hecho de gajos. La tinta recibe u alrededor (empieza en +x y va hacia +y), v desde arriba y el largo total */
export function cono(e: Escena, c: V3, r0: number, r1: number, h: number, n: number, s: (u: number, v: number, L: number) => ReturnType<Tinta>) {
  const k = Math.PI / n, w0 = 2 * r0 * Math.sin(k), w1 = 2 * r1 * Math.sin(k), A = (r1 - r0) * Math.cos(k), L = Math.hypot(A, h);
  for (let i = 0; i < n; i++) { const g = (2 * i + 1) * k, d: V3 = [Math.cos(g), Math.sin(g), 0], t: V3 = [-d[1], d[0], 0], o: V3 = suma(suma([c[0], c[1], c[2] + h], d, r1 * Math.cos(k)), t, -w0 / 2);
    e.cara(o, [t[0] * w0, t[1] * w0, 0], [-d[0] * A, -d[1] * A, -h], [d[0] * h, d[1] * h, -A], (u, v) => (Math.abs(u - w0 / 2) > (w1 + ((w0 - w1) * v) / L) / 2 + 0.8 ? null : s(i * w0 + u, v, L))); }
}
/** paja en haces, con el borde de abajo deshilachado */
export const paja = (s: number, m = P.paja) => (u: number, v: number, L: number) => { const h = Math.floor(u / 4), k = Math.floor(u / 1.4), f = L - v, c = azar(h, 1, s) * 3.4 + azar(k, 2, s) * 1.6; if (f < c) return null; return { m, t: (azar(h, 3, s) - 0.5) * 0.7 + (azar(k, v / 6, s) > 0.72 ? -0.8 : azar(k, v / 5, s + 4) > 0.8 ? 0.7 : 0) + (f < c + 2 ? 0.7 : 0) - (v < 5 ? 1.3 : v < 8 ? 0.5 : 0) }; };
export const techoPaja = (e: Escena, z: number, R: number, H: number, s: number, capas = 3, m = P.paja) => { for (let i = 0; i < capas; i++) { const a = i / capas, b = (i + 1) / capas, f = (t: number) => R * (1 - t) ** 0.82 + 1.5; e.objeto(); cono(e, [0, 0, z + H * a - (i ? 3 : 0)], f(a) + (i ? 2.6 : 0), i === capas - 1 ? 1.4 : f(b), H / capas + (i ? 3 : 0), 18, paja(s + i * 7, m)); }
  e.objeto(); e.bola([0, 0, z + H + 1], 3, (u, v) => ({ m, t: azar(u, v, s) > 0.6 ? 0.6 : -0.3 })); e.cilindro([0, 0, z + H - 4], 2, 3, () => 3.2, liso(P.roja), liso(P.roja)); };
export const barro = (s: number, alto: number): Tinta => (u, v) => { const q = ruido(u / 7, v / 5, s), z = alto - v, g = Math.abs(mod(u, 12) - 6); // v desde abajo en los cilindros
  if (z > 7 && z < 14) { if (z < 8 || z > 13) return { m: P.roja, t: 0.2 }; return Math.abs(z - 8 - g * 0.8) < 1.1 ? { m: P.cal, t: 0.6 } : { m: P.barro, t: 0.5 }; }
  return { m: P.barro, t: 0.4 + (q > 0.68 ? 0.5 : q < 0.3 ? -0.5 : 0) + (azar(u / 2, v, s) > 0.93 ? -0.9 : 0) - (v < 4 ? 0.8 : 0) }; };
export const pellejo = (s: number, m = P.cuero): Tinta => (u, v) => { const q = ruido(u / 6, v / 6, s); return { m, t: (q > 0.62 ? 0.5 : q < 0.32 ? -0.6 : 0) + (azar(u, v, s) > 0.95 ? -0.7 : 0) }; };
/** hueco de puerta con marco de palos y una piel colgando; mira a +y */
export function entrada(e: Escena, y: number, z: number, w: number, h: number, s: number, m = P.cuero) {
  e.objeto(); const p = pellejo(s, m); e.cara([-w / 2, y, z + h], [w, 0, 0], [0, 0, -h], [0, 1, 0], (u, v) => (v > h - 1.5 - azar(u / 2, 1, s) * 2 || (u > w * 0.7 && v > h * 0.45 + (w - u)) ? { m: P.metal, t: -1.2 } : u > w * 0.48 && u < w * 0.56 ? { m, t: -1.6 } : v > 6 && v < 8 ? { m: P.roja, t: 0.4 } : p(u, v)));
  e.objeto(); for (const x of [-1, 1]) palo(e, [x * (w / 2 + 1), y + 0.6, z], [x * (w / 2 + 1), y + 0.6, z + h + 3], 1.8, viga(s)); palo(e, [-w / 2 - 5, y + 1, z + h + 1], [w / 2 + 5, y + 1, z + h + 1], 2, viga(s + 1));
}
/** calavera de reptil; mira a +y */
export function calavera(e: Escena, x: number, y: number, z: number, k: number) {
  const H = (t = 0): Tinta => (u, v) => ({ m: P.hueso, t: t + (azar(u >> 1, v >> 1, 3) > 0.8 ? -0.5 : 0) }), b = (a: number, c: number, d: number, r: number, s = H()) => e.bola([x + a * k, y + c * k, z + d * k], r * k, s); e.objeto();
  b(0, 0, 0, 7.5); b(0, 6, -2, 6); b(0, 11, -3.5, 5); b(0, 15.5, -4.5, 4); e.objeto(); for (const s of [-1, 1]) { b(s * 4.6, 4.8, 1.6, 2.7, liso(P.metal, -2)); b(s * 1.7, 18.6, -3.4, 0.9, liso(P.metal, -2)); for (let i = 0; i < 4; i++) b(s * (4.2 - i * 0.4), 8 + i * 3, -7.6, 1.3, H(1)); for (let i = 0; i < 8; i++) b(s * (6 + i * 2.3), -2 - i * 0.5, 4 + i * i * 0.32, 2.9 - i * 0.28, H(i > 5 ? -1.4 : -0.3)); }
}

export const FUEGOS: [number, number, number, number][] = []; // dónde arde y cómo de grande
let suelto: V3 = [0, 0, 0]; const aqui = (p: V3, r: number): V3 => { const q: V3 = r === 0 ? p : r === 1 ? [-p[1], p[0], p[2]] : r === 2 ? [-p[0], -p[1], p[2]] : [p[1], -p[0], p[2]]; return suma(suelto, q); };
export function antorcha(e: Escena, x: number, y: number, z: number, r = 0) { const p = aqui([x, y, z + 29], r); FUEGOS.push([...p, 0.34]); e.objeto(); palo(e, [x, y, z], [x, y, z + 26], 1.4, viga(3)); e.cilindro([x, y, z + 23], 2, 5, (t) => 2 + t * 1.2, liso(P.cuero, -1), liso(P.oro, 1)); }
export const vasija = (e: Escena, x: number, y: number, r: number, m = P.roja) => { e.objeto(); e.cilindro([x, y, 0], 2, r * 2, (t) => r * (0.65 + Math.sin(t * 2.9) * 0.45), (_, v) => ({ m: v > r && v < r * 1.4 ? P.cal : m, t: 0.2 }), liso(P.metal, -1), 6); };
export const lenos = (e: Escena, x: number, y: number, largo: number, filas: number, eje: 0 | 1 = 0) => { for (let f = 0; f < filas; f++) for (let i = 0; i < filas + 1 - f; i++) { e.objeto(); const l = (i - (filas - f) / 2) * 7.4, c: V3 = eje ? [x + l, y, 3.7 + f * 6.3] : [x, y + l, 3.7 + f * 6.3]; e.cilindro(c, eje, largo, () => 3.6, (u, v) => ({ m: P.madera, t: 0.3 + (azar(u, v / 6, f * 9 + i) > 0.7 ? -0.9 : 0) }), (d, r) => ({ m: P.clara, t: mod(d, 1.6) < 0.7 && d < r - 0.8 ? -0.5 : 0.7 })); } };

// ---------------- Edificios (centrados en 0, la puerta mira a +y) ----------------
export function choza(e: Escena, s: number, r = 25) {
  const H = 42; e.objeto(); e.cilindro([0, 0, 0], 2, 4, () => r + 3, silleria(P.piedra, s, 5), liso(P.piedra, 0.4)); e.objeto(); e.cilindro([0, 0, 2], 2, H, () => r, barro(s, H), liso(P.barro)); e.objeto(); for (let i = 0; i < 6; i++) { const a = 2.12 + i * 0.96; palo(e, [Math.cos(a) * r, Math.sin(a) * r, 0], [Math.cos(a) * r, Math.sin(a) * r, H + 2], 1.4, viga(s + i)); }
  entrada(e, r + 1.5, 1, 18, 32, s, P.hueso); techoPaja(e, H - 3, r + 9, 44, s); vasija(e, 19, r + 5, 5.5); if (s % 2) lenos(e, -r - 9, -9, 16, 2, 1); else { vasija(e, r + 6, 12, 7, P.ocre); mata(e, [-r - 3, 14, 0], 6, s, 4); }
}
export function tipi(e: Escena, s: number, m = P.cuero, tinte = P.roja) {
  const R = 29, h = 64, per = 24 * R * Math.sin(Math.PI / 12), q = pellejo(s, m); e.objeto();
  cono(e, [0, 0, 0], R, 4, h, 12, (u, v, L) => { const g = mod(u - per / 4 + per / 2, per) - per / 2, f = L - v, a = mod(u, per / 6); if (Math.abs(g) < (f < 32 ? 8 - f * 0.17 : 0)) return Math.abs(g) > (f < 32 ? 6.6 - f * 0.17 : 0) ? { m: tinte, t: 0.3 } : { m: P.metal, t: -1.2 }; if (f < 1.5) return { m, t: -1 };
    if (f > 8 && f < 15) return f < 9 || f > 14 ? { m: tinte, t: 0 } : Math.abs(mod(u, 10) - 5) < (f - 8) * 0.7 ? { m: tinte, t: 0.5 } : q(u, v); if (v < 16) return { m: tinte, t: v > 14.5 ? 1 : 0 }; const d = Math.hypot(mod(u, per / 3) - per / 6, (f - 31) * 1); if (d < 5.5 && Math.abs(g) > 14) return { m: tinte, t: d < 2.6 ? 1.4 : 0 }; if (a < 0.9) return { m, t: Math.floor(v / 2) % 2 ? -1.5 : 0.6 }; return q(u, v); });
  e.objeto(); for (let i = 0; i < 7; i++) { const a = i * 0.9 + s; palo(e, [Math.cos(a) * 4.6, Math.sin(a) * 4.6, h - 5], [-Math.cos(a) * 7, -Math.sin(a) * 7, h + 13 + (i % 3) * 3], 1.1, viga(i)); } vasija(e, 21, 22, 4.5, P.ocre);
}
export function salon(e: Escena, s: number, r: number) { // la casa del jefe: nave larga de paja con costillas de dragón
  const A = 46, L = 60, S = 8, perfil: [number, number][] = [[59, 20], [50, 46], [36, 68], [17, 85], [0, 92]], ancho = (z: number) => { for (let i = 0; i < 4; i++) { const [a, b] = perfil[i], [c, d] = perfil[i + 1]; if (z <= d) return a + ((c - a) * (z - b)) / (d - b); } return 0; };
  e.objeto(); e.caja([-A - 12, -L - 8, 0], [A + 12, L + 14, S], (c) => (c === 'z' ? tabla(P.clara, s, 7) : silleria(P.piedra, s, 5))); for (let k = 0; k < 2; k++) { e.objeto(); e.caja([-20, L + 14, 0], [20, L + 14 + (2 - k) * 6, (k + 1) * 3.4], () => tabla(P.madera, k, 5, false)); }
  e.objeto(); for (const x of [-A, A]) e.cara([x, -L, S + 34], [0, 2 * L, 0], [0, 0, -34], [Math.sign(x), 0, 0], tabla(P.madera, s + 2, 6));
  for (const y of [-L, L]) e.cara([-60, y, S + 92], [120, 0, 0], [0, 0, -92], [0, Math.sign(y), 0], (u, v) => { const z = 92 - v, x = u - 60; if (Math.abs(x) > (z < 24 ? A : ancho(z) - 3)) return null; if (Math.abs(z - 46) < 2.5) return { m: P.madera, t: z > 46 ? 0.8 : -0.5 }; const d = Math.hypot(x, z - 64); if (z > 48 && d < 13) return d > 11 || (d < 6 && d > 4) ? { m: P.roja, t: 0.6 } : { m: P.cal, t: 0.3 }; return tabla(z > 46 ? P.barro : P.madera, s, 6)(u, v); });
  for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const [x0, z0] = perfil[i], [x1, z1] = perfil[i + 1], q = paja(s + i * 5 + k), dx = x0 - x1, dz = z1 - z0, l = Math.hypot(dx, dz), ex = i ? 4 / l : 0; e.objeto(); e.cara([k * (x1 + (i ? 1.2 : 0)), -L - 7, S + z1 + (i === 3 ? 1 : 0)], [0, 2 * L + 14, 0], [k * (dx * (1 + ex) + (i ? 1.5 : 0)), 0, -dz * (1 + ex)], [k * dz, 0, dx], (u, v) => q(u, v, l * (1 + ex))); }
  for (const y of [-L - 7, L + 7]) for (const k of [-1, 1]) { e.objeto(); for (let i = 0; i < 4; i++) palo(e, [k * perfil[i][0], y, S + perfil[i][1]], [k * perfil[i + 1][0], y, S + perfil[i + 1][1]], 2.6, viga(i)); }
  for (const y of [-40, -13, 14, 41]) for (const k of [-1, 1]) { e.objeto(); let a: V3 = [k * 63, y, 1]; const H = (_: number, v: number) => ({ m: P.hueso, t: azar(v / 4, y, 2) > 0.75 ? -0.5 : 0.1 }); [...perfil, [-4, 100] as [number, number]].forEach(([x, z], i) => { const b: V3 = [k * (x + 3.4 - i * 0.4), y, S + z + 3]; palo(e, a, b, 3.1 - i * 0.32, H, 6); e.bola(b, 3.2 - i * 0.32, liso(P.hueso)); a = b; }); }
  e.objeto(); palo(e, [0, -L - 14, S + 93], [0, L + 14, S + 93], 2.6, viga(4)); entrada(e, L + 1, S, 26, 36, s); calavera(e, 0, L + 9, S + 49, 1.15);
  for (const x of [-1, 1]) { e.objeto(); for (const n of [1, -1]) e.cara([x * 33 - 7, L + 1.6 + n * 0.3, S + 36], [14, 0, 0], [0, 0, -26], [0, n, 0], (u, v) => (v > 26 - Math.abs(mod(u, 7) - 3.5) * 1.6 ? null : Math.hypot(u - 7, v - 11) < 4 ? { m: P.oro, t: 0 } : { m: P.roja, t: v < 2 ? -1 : 0.4 })); antorcha(e, x * 52, L + 22, 0, r); }
}
export function hoguera(e: Escena) {
  e.objeto(); e.cilindro([0, 0, 0], 2, 1, () => 17, liso(P.metal), (d) => ({ m: d < 9 ? P.oro : P.metal, t: d < 9 ? 0.4 : -0.6 })); for (let i = 0; i < 12; i++) { const a = i * 0.5236; e.objeto(); e.bola([Math.cos(a) * 18, Math.sin(a) * 18, 1.6], 4.4 + azar(i, 1) * 1.2, (u, v) => ({ m: P.piedra, t: azar(u >> 1, v >> 1, i) > 0.7 ? -0.7 : 0.2 })); }
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3; e.objeto(); palo(e, [Math.cos(a) * 12, Math.sin(a) * 12, 1], [-Math.cos(a) * 2, -Math.sin(a) * 2, 19], 2.3, viga(i)); }
  for (const [x, y, eje] of [[-10, 34, 0], [-10, -34, 0], [34, -10, 1], [-34, -10, 1]] as [number, number, 0 | 1][]) { e.objeto(); e.cilindro([x, y, 4], eje, 20, () => 4.4, (u, v) => ({ m: P.madera, t: 0.3 + (azar(u, v / 5, x) > 0.7 ? -0.9 : 0) }), liso(P.clara, 0.4)); }
  FUEGOS.push([suelto[0], suelto[1], suelto[2] + 6, 1]);
}
export function granero(e: Escena, s: number) { // sobre pilotes, con losas para que no suban los ratones
  e.objeto(); for (const x of [-16, 16]) for (const y of [-16, 16]) { palo(e, [x, y, 0], [x, y, 20], 2.4, viga(s)); e.cilindro([x, y, 15], 2, 2.6, () => 5.4, liso(P.piedra), liso(P.piedra, 0.4)); } e.objeto(); e.caja([-23, -23, 20], [23, 23, 23.5], (c) => tabla(c === 'z' ? P.clara : P.madera, s, 5));
  e.objeto(); e.cilindro([0, 0, 23], 2, 32, (t) => 18 + Math.sin(t * 3) * 4, (u, v) => { const a = Math.floor(u / 3), b = Math.floor(v / 3); return { m: P.paja, t: ((a + b) % 2 ? -0.7 : 0.4) + (b % 5 === 4 ? -1 : 0) }; }, liso(P.paja), 8); techoPaja(e, 50, 31, 32, s, 2); entrada(e, 22.5, 24, 13, 22, s);
  e.objeto(); for (const x of [-4, 4]) palo(e, [x, 38, 0], [x, 23, 24], 1.1, viga(2)); for (let i = 1; i < 6; i++) palo(e, [-4.5, 38 - i * 2.5, i * 4], [4.5, 38 - i * 2.5, i * 4], 0.9, viga(i)); vasija(e, -27, 26, 6); vasija(e, -17, 32, 4.5, P.ocre);
}
export function lenador(e: Escena, s: number) { // cobertizo abierto, pilas de troncos y tocón con hacha (3×2)
  e.objeto(); for (const x of [-62, -10]) for (const [y, h] of [[-32, 52], [14, 38]]) palo(e, [x, y, 0], [x, y, h], 2.3, viga(s)); const c = tabla(P.madera, s, 8); for (const n of [1, -1]) { e.objeto(); e.cara([-70, -40, 56 + n * 0.8], [68, 0, 0], [0, 62, -19], [0, 19 * n, 62 * n], (u, v) => (v > 63 - azar(u / 8, 1, s) * 5 ? null : { m: azar(u / 6, v / 6, 4) > 0.86 ? P.hoja : P.madera, t: c(u, v)!.t + 0.5 })); }
  e.en(aqui([-36, -10, 0], giroEd), giroEd, () => lenos(e, -20, 0, 40, 3)); e.en(aqui([34, -20, 0], giroEd), giroEd, () => lenos(e, -24, 0, 48, 2)); e.objeto(); e.cilindro([22, 22, 0], 2, 11, (t) => 9.5 - t * 1.5, (u, v) => ({ m: P.madera, t: azar(u / 2, v / 5, 3) > 0.6 ? -0.6 : 0.2 }), (d, r) => ({ m: P.clara, t: mod(d, 2.2) < 0.8 && d < r - 1 ? -0.4 : 0.7 }), 3);
  e.objeto(); palo(e, [22, 22, 12], [30, 27, 27], 1, liso(P.clara)); e.objeto(); e.caja([19.5, 19, 9], [24.5, 25, 14], () => liso(P.piedra, 1)); for (let i = 0; i < 26; i++) e.caja([8 + azar(i, 1) * 44, 14 + azar(i, 2) * 26, 0], [10.5 + azar(i, 1) * 44, 15.6 + azar(i, 2) * 26, 0.7], () => liso(P.clara, 0.6));
}
let giroEd = 0;
export function cantera(e: Escena, s: number) { // corte en la roca, grúa de tres palos y bloques (3×2; la roca queda detrás)
  const r = (k: number): Tinta => silleria(P.piedra, s + k, 9, -1.2); for (const [x0, x1, y1, h, k] of [[-66, -20, -8, 40, 1], [-20, 22, -24, 40, 2], [22, 66, -4, 32, 3], [-52, -24, 14, 18, 4], [30, 58, 16, 13, 5]]) { e.objeto(); e.caja([x0, -48, 0], [x1, y1, h], (c) => (c === 'z' ? (u, v) => ({ m: h > 35 && ruido(u / 8, v / 8, 5) > 0.45 ? P.hierba : P.piedra, t: 0.4 }) : r(k))); }
  e.objeto(); const c: V3 = [2, 8, 58]; for (const [x, y] of [[-20, -6], [24, -8], [2, 32]]) palo(e, [x, y, 0], [c[0] * 1.6 - x * 0.1, c[1] * 1.3 - y * 0.1, 62], 2, viga(s)); e.objeto(); palo(e, [2, 8, 24], c, 0.7, liso(P.paja), 4); e.objeto(); e.caja([-7, 1, 10], [11, 15, 24], () => r(9));
  for (const [x, y, w] of [[-14, 34, 13], [-30, 32, 11], [30, 34, 14], [48, 30, 10]]) { e.objeto(); e.caja([x - w / 2, y - w / 2, 0], [x + w / 2, y + w / 2, w * 0.8], () => (u, v) => ({ m: P.piedra, t: (u < 1 || v < 1 ? 1 : 0.3) + (azar(u / 2, v / 2, x) > 0.85 ? -0.7 : 0) })); }
  for (let i = 0; i < 16; i++) { e.objeto(); e.bola([-50 + azar(i, 1, 5) * 100, 22 + azar(i, 2, 5) * 24, 1], 1.6 + azar(i, 3, 5) * 2, liso(P.piedra, 0.2)); }
}
export function totem(e: Escena, s: number) { e.objeto(); for (let i = 0; i < 6; i++) e.bola([Math.cos(i) * 8, Math.sin(i) * 8, 1], 4, liso(P.piedra)); const C = [P.roja, P.verde, P.ocre, P.azul];
  for (let k = 0; k < 4; k++) { e.objeto(); const z = k * 16, m = C[(k + s) % 4]; e.cilindro([0, 0, z], 2, 15.5, (t) => 6.6 + Math.sin(t * 3.1) * 1.2, (u, v) => { const g = mod(u, 21.8) - 10.9; if (v < 1.6 || v > 14) return { m: P.madera, t: -0.4 }; if (Math.abs(Math.abs(g) - 4) < 2 && v > 8 && v < 12) return Math.abs(Math.abs(g) - 3.6) < 0.9 && v < 10.6 ? { m: P.metal, t: -2 } : { m: P.cal, t: 1 }; if (Math.abs(g) < 4.5 && v > 3 && v < 6) return { m: Math.floor(u / 1.5) % 2 ? P.cal : P.metal, t: 0.3 }; return { m, t: azar(u, v / 3, k) > 0.85 ? -0.6 : 0.2 }; }, liso(P.madera), 5); }
  e.objeto(); for (const n of [1, -1]) e.cara([-24, n * 0.4, 58], [48, 0, 0], [0, 0, -14], [0, n, 0], (u, v) => { const x = Math.abs(u - 24); return v > 13 - x * 0.35 + (Math.floor(x / 4) % 2) * 2 || v < x * 0.16 - 1 ? null : { m: Math.floor(x / 4) % 2 ? P.oro : P.roja, t: 0.4 }; }); calavera(e, 0, 0, 70, 0.8); }
export function secadero(e: Escena, s: number, pez: boolean) { e.objeto(); for (const x of [-20, 20]) for (const k of [-1, 1]) palo(e, [x, k * 9, 0], [x, -k * 2, 33], 1.3, viga(s)); palo(e, [-25, 0, 28], [25, 0, 28], 1.4, viga(s + 1));
  if (!pez) for (const n of [1, -1]) { e.objeto(); e.cara([-15, n * 0.4, 27], [30, 0, 0], [0, 0, -20], [0, n, 0], (u, v) => (v > 19 - Math.abs(u - 15) * 0.25 - azar(u / 3, 1, s) * 4 || Math.abs(u - 15) > 14 - azar(v / 3, 2, s) * 3 ? null : { m: P.cuero, t: v < 1.5 ? -1 : ruido(u / 5, v / 5, s) > 0.6 ? 0.8 : 0.1 })); }
  else for (let i = 0; i < 6; i++) { const x = -16 + i * 6.4; e.objeto(); for (const n of [1, -1]) e.cara([x - 2.5, n * 0.4, 27], [5, 0, 0], [0, 0, -14], [0, n, 0], (u, v) => (v > 10 ? Math.abs(u - 2.5) < (v - 9.5) * 0.7 : Math.abs(u - 2.5) < 2.4 * Math.sin((v + 1) * 0.29)) ? { m: P.azul, t: u < 2 ? 1.4 : 0.4 } : null); } }

// ---------------- Montaje ----------------
export function pueblo() {
  const e = new Escena(), chimeneas: V3[] = [], usado = new Set<string>(); EDIFICIOS.length = 0; FUEGOS.length = 0; ponerMapa(MAPA); terreno(e);
  const ed = (nombre: string, i: number, j: number, w: number, h: number, r: number, f: () => void) => { const id = 10 + EDIFICIOS.length; EDIFICIOS.push({ id, nombre, i, j, w, h }); for (let a = i; a < i + w; a++) for (let b = j; b < j + h; b++) usado.add(a + ',' + b); suelto = [W(i) + (w * T) / 2, W(j) + (h * T) / 2, nivel(i, j) * ESC]; giroEd = r; e.marca = id; e.en(suelto, r, f); e.marca = 0; };
  ed('Hoguera del clan', 9, 9, 2, 2, 0, () => hoguera(e)); chimeneas.push([suelto[0], suelto[1], suelto[2] + 24]);
  ed('Casa del jefe', 8, 4, 4, 3, 0, () => salon(e, 3, 0));
  ed('Choza de la cazadora', 5, 7, 2, 2, 0, () => choza(e, 5)); ed('Choza del curandero', 5, 10, 2, 2, 3, () => choza(e, 8));
  ed('Choza de la alfarera', 10, 12, 2, 2, 2, () => choza(e, 11));
  ed('Tienda de los exploradores', 1, 11, 2, 2, 3, () => tipi(e, 2)); ed('Tienda de la chamana', 1, 8, 2, 2, 3, () => tipi(e, 7, P.cal, P.azul)); ed('Choza del pescador', 11, 15, 2, 2, 0, () => choza(e, 14));
 ed('Almacén', 14, 7, 2, 2, 0, () => granero(e, 4));
 ed('Leñador', 9, 0, 3, 2, 0, () => lenador(e, 6)); ed('Cantera', 13, 4, 3, 2, 0, () => cantera(e, 9));
  ed('Granja', 12, 11, 2, 3, 0, () => { }); e.marca = EDIFICIOS[EDIFICIOS.length - 1].id; trigal(e, 12, 11, 2, 3, ESC, 'huerta', 2); e.marca = 0;
  const dec = (i: number, j: number, r: number, f: () => void) => { usado.add(i + ',' + j); suelto = [W(i) + T / 2, W(j) + T / 2, nivel(i, j) * ESC]; e.en(suelto, r, f); };
  dec(12, 9, 0, () => totem(e, 0)); dec(4, 12, 0, () => secadero(e, 2, false)); dec(15, 16, 0, () => secadero(e, 3, true)); dec(16, 16, 1, () => secadero(e, 5, true));
  for (const [i, j] of [[4, 8], [10, 16], [6, 3], [16, 9], [7, 10], [8, 12]]) dec(i, j, 0, () => antorcha(e, 0, 6, 0));
  cerca(e, W(9), W(0) + 6, W(12), W(0) + 6, 2 * ESC);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const k = i + ',' + j; if (usado.has(k) || esAgua(i, j) || esCamino(i, j)) continue; const n = nivel(i, j), z = n * ESC, borde = i === 0 || j === 0 || (n === 2 && i > 3) || (i <= 4 && j >= 14), den = borde ? 3 : n === 0 ? 1 : 0.8;
    for (let q = 0; q < 4; q++) { const a = azar(i * 7 + q, j * 13, 90), x = W(i) + 8 + ((q % 2) * 0.5 + azar(i, j * 5 + q, 91) * 0.5) * (T - 16), y = W(j) + 8 + ((q >> 1) * 0.5 + azar(i * 5 + q, j, 92) * 0.5) * (T - 16); if (n === 0 && alAgua(x, y) < orilla(x, y) + 24) continue; const s = i * 100 + j * 10 + q;
      if (a < den / 5) { if (azar(s, 5) > 0.55) pino(e, x, y, z, s, 1 + azar(s, 6) * 0.4); else arbol(e, x, y, z, s, 1.05 + azar(s, 7) * 0.4); } else if (a < den / 5 + 0.25) mata(e, [x, y, z], 4.5 + azar(s, 8) * 3, s, azar(s, 9) > 0.5 ? 5 : 0); } }
  for (let i = 0; i < 800; i++) { const x = (azar(i, 1, 95) - 0.5) * N * T, y = (azar(i, 2, 95) - 0.5) * N * T, a = Math.floor((x + MEDIO) / T), b = Math.floor((y + MEDIO) / T); if (esAgua(a, b) || esCamino(a, b) || usado.has(a + ',' + b) || (nivel(a, b) === 0 && alAgua(x, y) < orilla(x, y) + 40)) continue; const z = nivel(a, b) * ESC; e.objeto(); if (i % 3) for (const d of [-1.2, 0, 1.2]) e.caja([x + d, y - d, z], [x + d + 0.7, y - d + 0.7, z + (d ? 3 : 4.6)], () => liso(P.hierba, 0.9)); else e.bola([x, y, z + 2.4], 1.2, liso([P.flor, P.oro, P.cal][(i % 9) / 3], 1), false); }
  for (let i = 0; i < 26; i++) { const x = (azar(i, 1, 97) - 0.5) * N * T, y = (azar(i, 2, 97) - 0.5) * N * T, a = Math.floor((x + MEDIO) / T), b = Math.floor((y + MEDIO) / T), r = 5 + azar(i, 3, 97) * 6; if (!esAgua(a, b) || nivel(a, b)) continue; e.objeto(); for (let k = 0; k < 4; k++) e.bola([x + Math.cos(k * 2) * r * 0.7, y + Math.sin(k * 2) * r * 0.7, -2 + azar(k, i, 98) * 3], r * (0.5 + azar(k, i, 99) * 0.4), (u, v) => ({ m: P.piedra, t: azar(u >> 1, v >> 1, i) > 0.75 ? -0.6 : 0.2 })); }
  return { e, p: { chimeneas, molino: null } };
}
