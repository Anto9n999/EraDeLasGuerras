// VISTA 3D: lo que antes se pintaba tumbado en el suelo o como dibujo plano: muelles, puentes (con sus casas), apeaderos, puestos navales,
// baterías de costa, colonias rebeldes, la jaula de los dragones y las colonias del norte con su caldera.
// Solo se usa al hornear (modelos.ts, con `w_` delante). Miran a +y (el sur). Una casilla = 48.
import { azar, liso, type Escena, type Tinta, type V3 } from '../render/iso/modelo';
import { FUEGOS, P, antorcha, cono, lenos, palo, tipi } from '../render/iso/tribal';
import { silleria, tabla, viga } from '../render/iso/casas';
import { TINTES } from './campo';
import { bandera, bloque, disco, redonda } from './sitios';

type E = Escena; type Dibujo = (e: E) => void;
const F = TINTES.fruto, NIEVE: Tinta = (u, v) => ({ m: P.cal, t: 1.2 + (azar(u / 5, v / 4, 3) > 0.8 ? -0.7 : 0) });
const caja = (e: E, a: V3, b: V3, s: Tinta, arriba = s) => { e.objeto(); e.caja(a, b, (c) => (c === 'z' ? arriba : s)); };
const puntal = (e: E, x: number, y: number, z0: number, z1: number, r = 2, t: Tinta = viga(1)) => palo(e, [x, y, z0], [x, y, z1], r, t);
/** tejado a dos aguas con la cumbrera de este a oeste: medio ancho, medio fondo, alero, alto y tinta; tapa también los hastiales */
function tejado(e: E, x: number, y: number, w: number, d: number, z: number, h: number, t: Tinta, hastial: Tinta, nieve = false) {
  const L = Math.hypot(d + 3, h); e.objeto();
  for (const s of [-1, 1]) e.cara([x - w - 3, y, z + h], [2 * w + 6, 0, 0], [0, s * (d + 3), -h], [0, s * h, d + 3], (u, v) => (nieve && v < L * (0.72 + azar(u / 4, 1, 5) * 0.3) ? NIEVE(u, v) : t(u, v)));
  for (const s of [-1, 1]) e.cara([x + s * w, y - d, z + h], [0, 2 * d, 0], [0, 0, -h], [s, 0, 0], (u, v) => (v < Math.abs(u - d) * (h / d) ? null : hastial(u, v)));
}
/** cabaña: paredes, puerta y ventanas al sur, y su tejado */
function cabana(e: E, x: number, y: number, z: number, w: number, d: number, h: number, pared: Tinta, te: Tinta, nieve = false, luz = true) {
  caja(e, [x - w, y - d, z], [x + w, y + d, z + h], pared); tejado(e, x, y, w, d, z + h, d * 0.85, te, pared, nieve);
  e.objeto(); e.cara([x - 6, y + d + 0.4, z + Math.min(h - 3, 21)], [12, 0, 0], [0, 0, -Math.min(h - 3, 21)], [0, 1, 0], (u) => ({ m: P.madera, t: u < 1 || u > 11 ? -1.4 : -0.8 }), false);
  for (const s of [-1, 1]) if (w > 17) e.cara([x + s * w * 0.66 - 4, y + d + 0.4, z + h - 6], [8, 0, 0], [0, 0, -8], [0, 1, 0], (u, v) => (luz && u > 1 && v > 1 && u < 7 && v < 7 && Math.abs(u - 4) > 0.6 ? { m: P.oro, t: 3.6, fijo: true } : { m: P.madera, t: -1 }), false);
}
const troncos: Tinta = (u, v) => ({ m: P.madera, t: v % 6 < 1.2 ? -1.3 : v % 6 < 3 ? 0.7 : 0.1 - (azar(u / 7, v / 6, 2) > 0.8 ? 0.5 : 0) });
/** empalizada en arco (ángulos en radianes; el sur es π/2) */
function empalizada(e: E, r: number, a0: number, a1: number, h: number, nieve = false, ry = r) { const n = Math.round((Math.abs(a1 - a0) * (r + ry)) / 2 / 9); for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n, x = Math.cos(a) * r, y = Math.sin(a) * ry, q = h * (0.9 + azar(i, 3, 7) * 0.2); if (i % 5 === 0) e.objeto(); cono(e, [x, y, -1], 4.2, 3.8, q, 6, (u, v) => ({ m: P.madera, t: azar(u, v / 6, i) > 0.7 ? -0.7 : 0.2 })); cono(e, [x, y, q - 1], 3.8, 0.3, 7, 6, nieve ? NIEVE : liso(P.clara, 0.4)); } }

// ---------------- muelles: una casilla de tablero, y su canto (se pone girado en los lados que dan al agua) ----------------
const TABLERO: Record<string, [lado: Tinta, cima: Tinta, poste: string[], remate: string[]]> = {
  a: [viga(2), tabla(P.clara, 3, 8), P.madera, P.cuero], b: [silleria(P.piedra, 4, 7), (u, v) => ({ m: P.piedra, t: u % 16 < 1 || (v + (u > 16 && u < 32 ? 8 : 0)) % 16 < 1 ? -1 : 0.6 + (azar(u / 16, v / 16, 5) > 0.7 ? -0.4 : 0) }), P.metal, P.oxido],
  c: [silleria(P.marfil, 4, 7), (u, v) => ({ m: P.marfil, t: u % 24 < 1 || v % 24 < 1 ? -1.2 : 0.1 }), P.laton, P.laton],
};
const muelle = (k: string): Dibujo => (e) => { const [l, c] = TABLERO[k]; caja(e, [-24, -24, -12], [24, 24, 5], l, c); };
const canto = (k: string): Dibujo => (e) => { const [, , p, r] = TABLERO[k]; caja(e, [-24, 21, 5], [24, 24.6, 7.5], liso(p, 0.4)); for (const x of [-20, 20]) { e.objeto(); puntal(e, x, 25, -14, 10, 2.8, liso(p, 0)); e.cilindro([x, 25, 6], 2, 2, () => 3.4, liso(r, 0.8), liso(r, 1)); } };
const noray = (k: string): Dibujo => (e) => { const m = TABLERO[k][2]; e.objeto(); e.cilindro([0, 0, 5], 2, 7, (t) => 3.2 + (t > 0.7 ? 1.6 : 0), liso(m, 0.2), liso(m, 0.9), 4); };

// ---------------- puentes ----------------
const roblon: Tinta = (u, v) => ({ m: P.metal, t: v < 1.4 || v > 11 ? 0.9 : u % 8 < 1.6 && Math.abs(v - 6) < 1 ? 1.6 : -0.3 });
/** casa montada sobre el puente: cuatro pies, y se pasa por debajo */
function sobrePuente(e: E, tienda: boolean) {
  for (const x of [-20, 20]) for (const y of [-20, 20]) { caja(e, [x - 3, y - 3, 4], [x + 3, y + 3, 40], liso(P.piedra, 0.1), liso(P.piedra)); }
  caja(e, [-24, -24, 38], [24, 24, 42], viga(3), tabla(P.clara, 2, 6));
  const yeso: Tinta = (u, v) => (u % 14 < 2 || v < 2 || v > 20 || Math.abs((u % 14) * 1.7 - v) < 1.4 ? { m: P.madera, t: -0.2 } : { m: tienda ? P.ocre : P.cal, t: 0.3 });
  caja(e, [-22, -22, 42], [22, 22, 64], yeso); tejado(e, 0, 0, 22, 22, 64, 22, tabla(tienda ? P.azul : P.roja, 5, 4, false), yeso);
  e.objeto(); for (const s of [-1, 1]) for (const n of [-1, 1]) { const luz: Tinta = (u, v) => (u < 1 || u > 7 || v < 1 || v > 9 || Math.abs(u - 4) < 0.6 ? { m: P.madera, t: -1 } : { m: P.oro, t: 3.4, fijo: true }); e.cara([s * 11 - 4, n * 22.4, 59], [8, 0, 0], [0, 0, -10], [0, n, 0], luz, false); e.cara([n * 22.4, s * 11 - 4, 59], [0, 8, 0], [0, 0, -10], [n, 0, 0], luz, false); }
  if (tienda) for (const n of [-1, 1]) { e.objeto(); e.cara([-23, n * 23, 45], [46, 0, 0], [0, n * 12, -8], [0, n * 0.5, 0.85], (u) => ({ m: Math.floor(u / 6) % 2 ? P.cal : P.roja, t: 0.5 })); }
  caja(e, [9, -14, 70], [16, -7, 94], silleria(P.parda, 3, 4));
}

// ---------------- vías ----------------
function anden(e: E, nieve: boolean) {
  const w = nieve ? 66 : 34; caja(e, [-w, -13, 0], [w, 13, 7], silleria(P.piedra, 5, 6), nieve ? NIEVE : tabla(P.clara, 4, 6));
  for (const x of [-w + 7, w - 7]) for (const y of [-9, 9]) puntal(e, x, y, 7, 44, 1.8);
  e.objeto(); for (const s of [-1, 1]) e.cara([-w - 2, 0, 53], [2 * w + 4, 0, 0], [0, s * 18, -10], [0, s * 0.5, 0.86], nieve ? NIEVE : (u, v) => ({ m: P.roja, t: u % 6 < 1 ? -1 : v > 18 ? 1 : 0.2 }));
  caja(e, [-w + 12, -6, 7], [-w + 32, 1, 13], tabla(P.madera, 2, 4)); for (const n of [1, -1]) { e.objeto(); e.cara([-12, n * 10.5, 40], [24, 0, 0], [0, 0, -9], [0, n, 0], (u, v) => ({ m: u < 1.4 || u > 22.6 || v < 1.4 || v > 7.6 ? P.madera : v > 3 && v < 6 && u > 4 && u < 20 && u % 4 > 1 ? P.madera : P.oro, t: 0.6 }), n > 0); }
  FUEGOS.push([w - 7, 10, 36, 0.22]);
}

/** la caldera de una colonia del norte: torre de sillares azules, boca del horno, cúpula de cobre y chimenea */
function caldera(e: E, encendida: boolean) {
  bloque(e, [-74, -44, 0], [74, 48, 16], 1, P.azulina, 8); e.objeto(); redonda(e, 0, 0, 16, 50, 44, 118, 16, silleria(P.azulina, 3, 10)); e.objeto(); e.cilindro([0, 0, 130], 2, 9, () => 50, liso(P.laton, 0.3), liso(P.laton, 0.7));
  for (let i = 0; i < 4; i++) { const r = [44, 38, 28, 15][i], q = [38, 28, 15, 5][i]; e.objeto(); cono(e, [0, 0, 139 + [0, 13, 24, 31][i]], r, q, [13, 11, 7, 4][i], 14, (u) => ({ m: P.cobre, t: u % 12 < 1.4 ? -1 : 0.4 })); } e.objeto(); e.bola([0, 0, 176], 5, liso(P.oro, 0.8));
  e.objeto(); e.cilindro([44, -22, 16], 2, 186, (t) => 9 - t * 2, (u, v) => ({ m: P.metal, t: v % 24 < 2.4 ? 1.2 : u % 9 < 1 ? -0.8 : 0 }), liso(P.metal, -2), 4); e.cilindro([44, -22, 196], 2, 7, () => 10, liso(P.laton, 0.4), liso(P.metal, -2));
  caja(e, [-27, 34, 16], [27, 58, 62], silleria(P.piedra, 6, 8)); caja(e, [-31, 32, 60], [31, 61, 66], liso(P.laton, 0.4)); e.objeto(); e.cara([-18, 58.5, 54], [36, 0, 0], [0, 0, -38], [0, 1, 0], (u, v) => { const d = Math.hypot((u - 18) / 18, Math.max(0, 18 - v) / 18); return d > 1 ? null : d > 0.84 ? { m: P.metal, t: 0 } : encendida ? { m: v > 26 ? P.oro : P.roja, t: 2 + v / 12 - d * 2, fijo: true } : { m: P.metal, t: -2 }; }, false);
  if (encendida) FUEGOS.push([0, 66, 20, 0.9]); for (const s of [-1, 1]) { e.objeto(); e.cilindro([s * 60, 20, 10], 2, 46, () => 11, (u, v) => ({ m: P.cobre, t: v % 15 < 2 ? 1.2 : u % 11 < 1 ? -0.8 : 0 }), liso(P.laton, 0.7)); palo(e, [s * 60, 20, 48], [s * 40, 8, 66], 3, liso(P.laton)); }
}
function jaula(e: E) {
  caja(e, [-66, -40, 0], [66, 40, 6], viga(3), tabla(P.madera, 2, 9)); const b = liso(P.metal, 0.4);
  for (let i = -6; i <= 6; i++) for (const y of [-37, 37]) { if (i % 3 === 0) e.objeto(); puntal(e, i * 10.4, y, 6, 78, Math.abs(i) === 6 ? 3 : 1.3, b); } for (let j = -2; j <= 2; j++) for (const x of [-62.4, 62.4]) puntal(e, x, j * 12.4, 6, 78, 1.3, b);
  for (const z of [40, 78]) { e.objeto(); for (const y of [-37, 37]) palo(e, [-64, y, z], [64, y, z], 2, b); for (const x of [-62.4, 62.4]) palo(e, [x, -38, z], [x, 38, z], 2, b); }
  for (const y of [-26, -8, 8, 26]) palo(e, [-64, y, 79], [64, y, 79], 1.4, b); caja(e, [-7, 37, 34], [7, 41, 48], liso(P.oro, 0.4)); lenos(e, -44, 50, 20, 2);
}

export const ORILLAS: Record<string, Dibujo> = {
  muellea: muelle('a'), muelleb: muelle('b'), muellec: muelle('c'), cantoa: canto('a'), cantob: canto('b'), cantoc: canto('c'), noraya: noray('a'), norayb: noray('b'), norayc: noray('c'),
  puente: (e) => { caja(e, [-24, -24, -9], [24, 24, 4], roblon, tabla(P.clara, 7, 6)); },
  baranda: (e) => { e.objeto(); for (const x of [-22, 0, 22]) puntal(e, x, 22, 2, 21, 1.6, liso(P.metal, 0.2)); for (const z of [12, 20]) palo(e, [-24, 22, z], [24, 22, z], 1.3, liso(P.metal, 0.7)); caja(e, [-24, 20, -10], [24, 25, 5], roblon); },
  tunel: (e) => { for (const s of [-1, 1]) caja(e, [s * 24, 20, 0], [s * 15, 28, 40], silleria(P.piedra, 3 + s, 7)); caja(e, [-26, 19, 38], [26, 29, 48], silleria(P.piedra, 8, 8)); e.objeto(); e.cara([-15, 24.6, 38], [30, 0, 0], [0, 0, -38], [0, 1, 0], liso(P.metal, -2), false); },
  casapuente: (e) => sobrePuente(e, false), tiendapuente: (e) => sobrePuente(e, true),
  apeadero: (e) => anden(e, false), andenpolar: (e) => anden(e, true),
  puestonaval: (e) => { caja(e, [-46, -30, -10], [46, 42, 5], viga(2), tabla(P.clara, 3, 8)); for (const x of [-42, -14, 14, 42]) puntal(e, x, 43, -16, 11, 3); cabana(e, 22, -10, 5, 19, 15, 24, silleria(P.piedra, 3, 6), tabla(P.azul, 4, 4, false)); puntal(e, -30, -6, 5, 62, 3); palo(e, [-34, -6, 58], [2, 20, 66], 2.2); palo(e, [-30, -6, 36], [-12, 7, 62], 1.6); palo(e, [0, 19, 65], [0, 19, 30], 0.7, liso(P.cuero)); caja(e, [-7, 12, 18], [7, 26, 30], tabla(P.clara, 2, 4)); bandera(e, 42, -26, 5, 74, 22, 15, P.azul); e.objeto(); e.cilindro([-34, 26, 5], 2, 13, (t) => 5 + Math.sin(t * 3.14) * 1.3, tabla(P.madera, 2, 3), liso(P.madera), 6); },
  bateria: (e) => { redonda(e, 0, 0, -3, 34, 30, 27, 14, silleria(P.piedra, 4, 8)); disco(e, 0, 0, 22, 30, (u, v) => ({ m: P.piedra, t: u % 10 < 1 || v % 10 < 1 ? -0.8 : 0.5 })); for (let i = 0; i < 9; i++) { const a = 2.1 + i * 0.63; caja(e, [Math.cos(a) * 28 - 5, Math.sin(a) * 28 - 5, 22], [Math.cos(a) * 28 + 5, Math.sin(a) * 28 + 5, 33], liso(P.piedra, 0.1), liso(P.piedra, 0.8)); } for (const s of [-1, 1]) { e.objeto(); e.cilindro([s * 8 - 2, 2, 28], 0, 4, () => 6, liso(P.madera, 0.4), liso(P.clara)); } e.objeto(); palo(e, [0, -10, 32], [0, 36, 37], 5.4, liso(P.metal, 0.4), 8, liso(P.metal, -2)); palo(e, [0, 32, 36], [0, 38, 37], 6.6, liso(P.laton, 0.4), 8, liso(P.metal, -2)); for (let i = 0; i < 4; i++) e.bola([-20 + (i % 3) * 6, -14 + (i > 2 ? 3 : 0), 25 + (i > 2 ? 4 : 0)], 3.2, liso(P.metal, 0.5)); bandera(e, -16, -18, 22, 46, 20, 13, F); },
  rebeldes: (e) => { empalizada(e, 92, 1.95, 7.48, 30, false, 70); cabana(e, -38, -22, 0, 26, 18, 24, tabla(P.madera, 3, 7), tabla(P.parda, 5, 5, false)); cabana(e, 34, -28, 0, 22, 16, 22, tabla(P.madera, 4, 7), tabla(P.parda, 6, 5, false)); FUEGOS.push([0, 22, 10, 0.6]); for (let i = 0; i < 3; i++) palo(e, [Math.cos(i * 2.1) * 8, 22 + Math.sin(i * 2.1) * 8, 1], [Math.cos(i * 2.1 + 3) * 4, 22 + Math.sin(i * 2.1 + 3) * 4, 8], 1.8); bandera(e, 0, -34, 0, 96, 34, 22, P.roja); antorcha(e, -40, 58, 0); antorcha(e, 40, 58, 0); caja(e, [48, 8, 0], [62, 22, 13], tabla(P.clara, 3, 4)); },
  jaula,
  // ---- colonias del norte ----
  coloniahielo: (e) => { empalizada(e, 200, 2.05, 7.38, 34, true, 118); for (const [x, w] of [[-104, 38], [0, 34], [106, 42]]) cabana(e, x, x ? -18 : -52, 0, w, 27, 30, troncos, tabla(P.parda, 5, 5, false), true); for (const x of [-52, 54]) { caja(e, [x - 7, -72, 0], [x + 7, -58, 40], silleria(P.piedra, 3, 5), NIEVE); } bandera(e, -150, 52, 0, 104, 34, 22, P.roja); bandera(e, 150, 52, 0, 104, 34, 22, F); FUEGOS.push([0, 26, 11, 0.7]); for (let i = 0; i < 7; i++) e.bola([Math.cos(i * 0.9) * 12, 26 + Math.sin(i * 0.9) * 12, 1.4], 3.4, liso(P.piedra, 0.3)); for (let i = 0; i < 3; i++) palo(e, [Math.cos(i * 2.1) * 9, 26 + Math.sin(i * 2.1) * 9, 1], [Math.cos(i * 2.1 + 3) * 4, 26 + Math.sin(i * 2.1 + 3) * 4, 9], 1.9); lenos(e, -60, 40, 30, 3); caja(e, [62, 30, 0], [80, 48, 16], tabla(P.clara, 2, 4), NIEVE); caja(e, [84, 34, 0], [97, 47, 12], tabla(P.clara, 3, 4), NIEVE); },
  caza: (e) => { cabana(e, 0, 0, 0, 34, 24, 24, troncos, tabla(P.parda, 5, 5, false), true, false); for (const s of [-1, 1]) { palo(e, [s * 3, 26, 26], [s * 13, 29, 38], 1.4, liso(P.hueso)); palo(e, [s * 9, 28, 33], [s * 6, 29, 41], 1, liso(P.hueso)); } for (const x of [46, 72]) puntal(e, x, 12, 0, 34, 1.8); palo(e, [44, 12, 32], [74, 12, 32], 1.4); for (const n of [1, -1]) { e.objeto(); e.cara([50, 12 + n * 1.6, 31], [18, 0, 0], [0, 0, -24], [0, n, 0], (u, v) => (Math.abs(u - 9) > 9 - Math.max(0, v - 17) ? null : { m: P.cuero, t: azar(u / 3, v / 3, 2) > 0.7 ? -0.6 : 0.4 }), n > 0); } },
  corral: (e) => { for (let i = -4; i <= 4; i++) for (const y of [-30, 30]) if (y < 0 || Math.abs(i) > 0) puntal(e, i * 22, y, 0, 20, 2); for (const y of [-10, 10]) for (const x of [-88, 88]) puntal(e, x, y, 0, 20, 2); for (const z of [9, 17]) { e.objeto(); palo(e, [-90, -30, z], [90, -30, z], 1.4); for (const s of [-1, 1]) { palo(e, [s * 22, 30, z], [s * 90, 30, z], 1.4); palo(e, [s * 88, -30, z], [s * 88, 30, z], 1.4); } } caja(e, [44, -22, 0], [72, -10, 9], tabla(P.madera, 2, 4), liso(P.paja, 0.4)); },
  buey: (e) => { const t: Tinta = (u, v) => ({ m: P.parda, t: -1.2 + (azar(u / 2, v / 3, 4) > 0.6 ? 0.8 : 0) }); for (const x of [-9, 9]) for (const y of [-5, 5]) puntal(e, x, y, 0, 9, 2.4, liso(P.metal, -1)); e.objeto(); e.bola([-7, 0, 15], 9.5, t); e.bola([6, 0, 16], 9.5, t); e.bola([0, 0, 18], 8.5, t); e.objeto(); e.bola([17, 0, 14], 6, t); e.bola([21, 0, 11.5], 3.8, liso(P.cuero, -0.6)); for (const s of [-1, 1]) palo(e, [17, s * 4, 18], [21, s * 9, 15], 1.4, liso(P.hueso)); },
  pozo: (e) => { e.objeto(); redonda(e, 0, 0, 0, 15, 14, 14, 10, silleria(P.piedra, 3, 5)); disco(e, 0, 0, 11, 13, liso(P.agua, 0.4)); for (const s of [-1, 1]) puntal(e, s * 13, 0, 10, 42, 2); tejado(e, 0, 0, 15, 12, 40, 11, liso(P.parda), liso(P.madera), true); palo(e, [0, 0, 40], [0, 0, 20], 0.6, liso(P.cuero)); e.objeto(); e.cilindro([0, 0, 15], 2, 7, () => 3.6, liso(P.madera, 0.4), liso(P.agua)); },
  invernadero: (e) => { caja(e, [-34, -20, 0], [34, 20, 7], silleria(P.piedra, 3, 5), liso(P.barro)); e.objeto(); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI, b = ((k + 1) / 8) * Math.PI, y0 = Math.cos(a) * 20, z0 = Math.sin(a) * 24, y1 = Math.cos(b) * 20, z1 = Math.sin(b) * 24; e.cara([-34, y0, 7 + z0], [68, 0, 0], [0, y1 - y0, z1 - z0], [0, Math.cos((a + b) / 2), Math.sin((a + b) / 2)], (u) => ({ m: u % 11 < 1.4 ? P.laton : P.vidrio, t: u % 11 < 1.4 ? 0.6 : 2 + (azar(u / 5, k, 3) > 0.6 ? 0.9 : 0) })); } for (const s of [-1, 1]) e.cara([s * 34, -20, 31], [0, 40, 0], [0, 0, -24], [s, 0, 0], (u, v) => (Math.hypot(u - 20, (24 - v) * 0.83) > 20 ? null : { m: Math.abs(u - 20) < 1 ? P.laton : v > 14 && azar(u / 3, v / 3, 6) > 0.5 ? P.hoja : P.vidrio, t: 1.4 })); },
  calderaen: (e) => caldera(e, true), calderaap: (e) => caldera(e, false),
  solar: (e) => { for (const x of [-54, 54]) for (const y of [-32, 32]) { puntal(e, x, y, 0, 30, 2.2); caja(e, [x - 5, y - 3, 24], [x + 5, y + 3, 33], liso(P.roja, 0.3)); } e.objeto(); for (const y of [-32, 32]) palo(e, [-54, y, 20], [54, y, 20], 0.7, liso(P.cuero, 0.8)); for (const x of [-54, 54]) palo(e, [x, -32, 20], [x, 32, 20], 0.7, liso(P.cuero, 0.8)); bloque(e, [-20, -12, 0], [2, 4, 9], 4, P.azulina); bloque(e, [6, -8, 0], [26, 8, 9], 5, P.azulina); bloque(e, [-6, -6, 9], [14, 8, 18], 6, P.azulina); },
  enfermeria: (e) => { tipi(e, 4, P.cal, P.cal); puntal(e, 34, 18, 0, 40, 1.8); e.objeto(); for (const n of [1, -1]) e.cara([24, 18 + n * 1.4, 42], [20, 0, 0], [0, 0, -18], [0, n, 0], (u, v) => ({ m: Math.abs(u - 10) < 2.6 && v > 2 && v < 16 ? P.roja : Math.abs(v - 9) < 2.6 && u > 3 && u < 17 ? P.roja : P.cal, t: 0.6 }), n > 0); },
  protesis: (e) => { cabana(e, 0, 0, 0, 40, 26, 30, silleria(P.azulina, 3, 7), tabla(P.pizarra, 4, 5), true); caja(e, [18, -18, 34], [30, -6, 76], silleria(P.piedra, 5, 5)); e.objeto(); for (let i = 0; i < 8; i++) { const a = i * 0.785; e.bola([Math.cos(a) * 11, 30, 44 + Math.sin(a) * 11], 2.6, liso(P.laton, 0.5)); } e.cilindro([0, 28, 44], 1, 4, () => 10.5, liso(P.laton), (d) => ({ m: P.laton, t: d < 3.4 ? -2 : d > 8.6 ? 1.2 : 0.3 })); },
};
/** por dónde echan humo */
export const HUMO_ORILLAS: Record<string, number[][]> = { calderaen: [[44, -22, 206]], coloniahielo: [[-52, -65, 42], [54, -65, 42]], casapuente: [[12, -10, 96]], tiendapuente: [[12, -10, 96]], protesis: [[24, -12, 78]] };
