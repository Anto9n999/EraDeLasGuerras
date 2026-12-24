// FIGURAS: las FIERAS. Un esqueleto de cuatro patas (con alas, trompa, melena o jinete si hacen falta) y otro de cuerpo largo que ondula;
// cada criatura pone sus medidas en casillas, su materia y su cabeza. De quién es cada una: fieras.ts.
import { tono } from '../criaturas';
import { Lapiz, codo, conEscala, type V2 } from './lapiz';
import { paso } from './montura';
import { pose, type Pose } from './poses';
import { MANEJO } from './armas';
import { cuerpo as persona, type Traje } from './humano';
import type { Anim } from '../animar';
import type { Op } from '../cuerpos';

export type Tex = Op['textura'];
/** el instante: cuánto se mueve el cuerpo, la cabeza y la cola; `ala` de 0 (abajo) a 1 (arriba); `f` = fase de 0 a 2π */
export interface S { a: Anim; i: number; dx: number; dy: number; cab: V2; boca: boolean; pies: V2[]; cola: number; ko: boolean; cierra: boolean; ala: number; f: number; r: number }
export interface Fiera { W: number; H: number; Z?: number; vis: [number, number]; /** va siempre por el aire: al andar recoge las patas en vez de correr */ vuela?: boolean; pinta: (l: Lapiz, s: S) => void }
export const d = 1 / 3, NEGRO = '#160e12', HUESO = '#efe4c8';
export function dibujarFiera(b: Fiera, a: Anim, i: number): HTMLCanvasElement {
  return conEscala(1, b.Z ?? 3, () => {
    const q = paso(a, i, false), e = Math.floor(i), f = a === 'andar' ? (i / 4) * Math.PI * 2 : a === 'reposo' ? (e % 4 < 2 ? 0 : 1.1) : 0;
    const ala = a === 'andar' ? 0.5 + 0.5 * Math.cos(f) : a === 'reposo' ? (e % 4 < 2 ? 0.8 : 0.66) : a === 'herido' ? 0.95 : a === 'muerte' ? (i < 1 ? 0.6 : 0.12) : [1, 0.22, 0.3, 0.7][Math.min(3, e)], l = new Lapiz(b.W, b.H);
    b.pinta(l, { a, i, dx: q.dx, dy: q.dy, cab: q.cab, boca: q.boca, pies: b.vuela && a === 'andar' ? [[-5.4, 1.5], [-4.3, 1.1], [2.4, 1.9], [3.5, 2.4]] : q.pies, cola: q.cola, ko: q.ko || (a === 'muerte' && i >= 1), cierra: q.cierra, ala, f, r: a === 'reposo' ? (e % 4 < 2 ? 0 : 1) : 0 }); return l.acabar();
  });
}
type Pie = 'garra' | 'pezuna' | 'columna';
/** una pata del anca al suelo; `atras` 1 dobla como las traseras, -1 como las delanteras */
export function pata(l: Lapiz, A: V2, F: V2, c: string, z: number, r: number, atras: number, pie: Pie, u = '#efe4c8', op: Op = {}) {
  const h = Math.max(0.9, (A[1] - F[1]) * 0.26), T: V2 = [F[0] - (atras > 0 ? r * 0.55 : r * 0.05), F[1] + h], K = codo(A, T, Math.max(0.6, Math.hypot(A[0] - T[0], A[1] - T[1]) * 0.535), atras > 0 ? -1 : 0.6), g = pie === 'columna' ? 1.18 : 0.62;
  l.cap(A[0], A[1], r, K[0], K[1], r * (pie === 'columna' ? 0.86 : 0.7), c, z, op); l.cap(K[0], K[1], r * (pie === 'columna' ? 0.84 : 0.66), T[0], T[1], r * g * 0.78, c, z, op); l.cap(T[0], T[1], r * g * 0.78, F[0], F[1] + r * g * 0.6, r * g * 0.74, c, z, op);
  if (pie === 'garra') { l.cap(F[0], F[1] + r * 0.42, r * 0.44, F[0] + r * 0.95, F[1] + r * 0.36, r * 0.38, c, z + 0.1, op); l.px((p) => { for (const q of [0.5, 0.95, 1.35]) p(F[0] + r * q, F[1] + r * 0.36, u, d, Math.max(d, r * 0.34)); }); }
  else if (pie === 'pezuna') l.cap(F[0], F[1] + r * 0.4, r * 0.5, F[0] + r * 0.35, F[1] + r * 0.34, r * 0.46, u, z + 0.1);
  else l.px((p) => { for (const q of [-0.1, 0.27, 0.62]) p(F[0] + r * q, F[1] + r * 0.4, u, r * 0.28, r * 0.3); });
}
export interface Cuatro {
  /** media distancia entre anca y hombro, y alto del lomo por dentro */ L: number; y: number; rc: number; rp: number; piel: string; vientre?: string; tex?: Tex; patas: number; pie: Pie; una?: string; cPata?: string; zancada?: number;
  /** la cabeza respecto al hombro, y grosor del cuello */ cab: V2; cuello: [number, number]; cCuello?: string; joroba?: number;
}
export interface Cuerpo { gr: V2; ho: V2; cab: V2; op: Op }
export function cuatro(l: Lapiz, c: Cuatro, s: S): Cuerpo {
  const k = c.zancada ?? c.L / 3.8, dx = s.dx * k, dy = s.ko ? -(c.y - Math.max(c.rp, c.rc) * 0.95) * (s.i >= 2 ? 1 : 0.55) : s.dy * k * 0.8, op: Op = { textura: c.tex ?? 'liso', suave: c.rp * 0.35 }, C = c.cPata ?? c.piel, o = tono(C, -0.26), T = { ...op, suave: c.patas * 0.4 };
  const gr: V2 = [-c.L + dx, c.y + dy], ho: V2 = [c.L + dx, c.y + dy], pie = (n: number, x: number): V2 => { const [a, b] = s.pies[n], b0 = [-4.3, -3, 3.2, 4.4][n]; return [x + (a - b0) * k * (s.ko ? 0.8 : 1), s.ko ? c.patas * 0.3 : b * k]; };
  pata(l, [gr[0] + c.rc * 0.35, gr[1] - c.rc * 0.3], pie(1, -c.L + c.rc * 0.6), o, -3, c.patas, 1, c.pie, c.una, T); pata(l, [ho[0] + c.rp * 0.3, ho[1] - c.rp * 0.35], pie(3, c.L + c.rp * 0.55), o, -3, c.patas * 0.95, -1, c.pie, c.una, T);
  l.cap(gr[0], gr[1], c.rc, ho[0], ho[1], c.rp, c.piel, 0, op); if (c.joroba) l.cap(ho[0] - c.L * 0.5, ho[1] + c.rp * 0.35, c.rp * c.joroba, ho[0] + c.rp * 0.1, ho[1] + c.rp * 0.3, c.rp * c.joroba, c.piel, 0.3, op);
  if (c.vientre) l.cap(gr[0] + c.rc * 0.5, gr[1] - c.rc * 0.62, c.rc * 0.5, ho[0], ho[1] - c.rp * 0.6, c.rp * 0.5, c.vientre, 0.8, op);
  pata(l, [gr[0], gr[1] - c.rc * 0.15], pie(0, -c.L - c.rc * 0.1), C, 2, c.patas * 1.2, 1, c.pie, c.una, T); pata(l, [ho[0], ho[1] - c.rp * 0.25], pie(2, c.L - c.rp * 0.1), C, 2, c.patas * 1.05, -1, c.pie, c.una, T);
  const cab: V2 = [ho[0] + c.cab[0] + s.cab[0] * k * 0.8, s.ko ? Math.max(c.cuello[1] * 1.2, ho[1] + c.cab[1] * 0.2 - (s.i >= 2 ? c.rp : 0)) : ho[1] + c.cab[1] + s.cab[1] * k * 0.7];
  l.curva([[ho[0] + c.rp * 0.15, ho[1] + c.rp * 0.15], [(ho[0] + cab[0]) / 2 + c.cuello[0] * 0.15, (ho[1] + cab[1]) / 2 + (c.cab[1] > c.rp ? -c.cuello[0] * 0.2 : c.cuello[0] * 0.25)], cab], c.cuello[0], c.cuello[1], c.cCuello ?? c.piel, 1, op, 12);
  return { gr, ho, cab, op };
}
/** el que va montado: `lomo` es donde se sienta */
export function monta(l: Lapiz, t: Traje, s: S, lomo: V2) {
  if (s.ko) return; const a = s.a, P0 = pose(a === 'andar' ? 'reposo' : a, a === 'andar' || a === 'muerte' ? 0 : s.i, MANEJO[t.arma]), P: Pose = { ...P0, baja: 0, incl: P0.incl * 0.55 + (a === 'andar' ? 0.35 : 0), vuelo: a === 'andar' ? 1.1 : P0.vuelo }, v = [l.dx, l.dy, l.capa];
  l.dx = lomo[0]; l.dy = lomo[1] - 4.9; l.capa = 9; persona(l, t, P, true); [l.dx, l.dy, l.capa] = v as [number, number, number];
}
export function silla(l: Lapiz, [x, y]: V2, r: number, c: string, borde: string, w = 2.2, z = 5.4) {
  l.cap(x - w * 0.8, y - 0.3, 1.1, x + w * 0.8, y - 0.3, 1.1, tono(c, -0.2), z + 0.2); l.cuad([x - w, y], [x + w, y], [x + w * 0.9, y - r], [x - w * 0.9, y - r], c, z, 0.1);
  l.px((p) => { p(x - w * 0.9, y - r + 0.7, borde, w * 1.8, d * 1.5); for (let k = 0; k < 4; k++) p(x - w * 0.8 + k * w * 0.46, y - r, borde, d, d * 2); p(x - w * 0.9, y - 0.5, borde, d, r - 0.8); p(x + w * 0.82, y - 0.5, borde, d, r - 0.8); });
}
/** ojo con color, pupila, brillo y ceja; g = tamaño */
export function ojo(l: Lapiz, x: number, y: number, c: string, g: number, s: S, ceja?: string) {
  l.px((p) => { if (s.cierra) { p(x, y - g * 0.4, NEGRO, g * 1.6, d); return; } p(x - d, y + d, NEGRO, g * 1.6 + d * 2, g * 1.15 + d * 2); p(x, y, c, g * 1.6, g * 1.15); p(x + g * 0.85, y, NEGRO, Math.max(d, g * 0.45), g * 1.15); p(x + d * 0.5, y, '#fffdf0', Math.max(d, g * 0.35), Math.max(d, g * 0.35)); if (ceja) p(x - d * 2, y + d * 2, ceja, g * 1.6 + d * 3, Math.max(d, g * 0.35)); });
}
const rad = Math.PI / 180, va = (o: V2, g: number, q: number): V2 => [o[0] - Math.cos(g * rad) * q, o[1] + Math.sin(g * rad) * q];
/** ala de murciélago: brazo, dedos y tela; la lejana sale detrás y más oscura */
export function membrana(l: Lapiz, B: V2, t: number, s: number, hueso: string, tela: string, z: number, dedos = 4) {
  const g = -12 + s * 84, E = va(B, g + 18, t * 0.42), M = va(E, g + 62, t * 0.36), r = t * 0.045, P: V2[] = []; for (let k = 0; k < dedos; k++) P.push(va(M, g + 4 - k * (112 / dedos), t * (0.98 - k * 0.09))); P.push([B[0] - t * 0.42, B[1] - t * 0.04]);
  for (let k = 0; k < P.length - 1; k++) { const a = P[k], b = P[k + 1], m: V2 = [(a[0] + b[0]) / 2 + (M[0] - (a[0] + b[0]) / 2) * 0.17, (a[1] + b[1]) / 2 + (M[1] - (a[1] + b[1]) / 2) * 0.17]; l.tri(M, a, m, tono(tela, k % 2 ? -0.07 : 0.05), z, 0.4 - k * 0.1); l.tri(M, m, b, tono(tela, k % 2 ? -0.13 : -0.03), z, 0.25 - k * 0.1); }
  l.tri(E, M, P[P.length - 1], tela, z, 0.1); l.tri(B, E, P[P.length - 1], tono(tela, -0.1), z, 0);
  for (let k = 0; k < dedos; k++) l.cap(M[0], M[1], r * 0.75, P[k][0], P[k][1], r * 0.28, hueso, z + 0.25); l.cap(B[0], B[1], r * 1.8, E[0], E[1], r * 1.25, hueso, z + 0.4); l.cap(E[0], E[1], r * 1.25, M[0], M[1], r * 0.95, hueso, z + 0.4); l.tri([M[0] - r, M[1]], [M[0] + r, M[1]], [M[0] + r * 1.2, M[1] + r * 3.4], HUESO, z + 0.5, 0.4);
}
/** ala de plumas en tres capas; c = [remeras, cobertoras, brazo] */
export function plumas(l: Lapiz, B: V2, t: number, s: number, c: [string, string, string], z: number, puntas?: string) {
  const g = -8 + s * 78, E = va(B, g + 24, t * 0.3), M = va(E, g + 30, t * 0.3), op: Op = { suave: 0.12, textura: 'liso' };
  for (let k = 0; k < 9; k++) { const q = k / 8, o: V2 = q < 0.5 ? [M[0] + (E[0] - M[0]) * q * 2, M[1] + (E[1] - M[1]) * q * 2] : [E[0] + (B[0] - E[0]) * (q - 0.5) * 2, E[1] + (B[1] - E[1]) * (q - 0.5) * 2], F = va(o, g + 14 - q * 74, t * (0.62 - q * 0.26)), col = tono(c[0], k % 2 ? -0.09 : 0.04); l.cap(o[0], o[1], t * 0.055, F[0], F[1], t * 0.05, col, z + k * 0.04, op); if (puntas) l.cap(F[0] + (o[0] - F[0]) * 0.22, F[1] + (o[1] - F[1]) * 0.22, t * 0.052, F[0], F[1], t * 0.048, puntas, z + 0.02 + k * 0.04, op); }
  for (let k = 0; k < 7; k++) { const q = k / 6, o: V2 = q < 0.5 ? [M[0] + (E[0] - M[0]) * q * 2, M[1] + (E[1] - M[1]) * q * 2] : [E[0] + (B[0] - E[0]) * (q - 0.5) * 2, E[1] + (B[1] - E[1]) * (q - 0.5) * 2], F = va(o, g - 4 - q * 60, t * (0.31 - q * 0.08)); l.cap(o[0], o[1], t * 0.055, F[0], F[1], t * 0.045, tono(c[1], k % 2 ? -0.07 : 0.05), z + 0.6 + k * 0.04, op); }
  l.cap(B[0], B[1], t * 0.085, E[0], E[1], t * 0.075, c[2], z + 1.1); l.cap(E[0], E[1], t * 0.075, M[0], M[1], t * 0.05, c[2], z + 1.1);
}
/** las dos alas a la vez */
export const alas = (l: Lapiz, B: V2, t: number, s: S, f: (B: V2, t: number, ala: number, z: number, lejos: boolean) => void) => { f([B[0] + t * 0.13, B[1] + t * 0.02], t * 0.9, Math.min(1, s.ala * 0.92 + 0.1), -4, true); f(B, t, s.ala, 4, false); };

/** cabeza de dragón; g = radio del cráneo */
export function cabDragon(l: Lapiz, [x, y]: V2, g: number, s: S, c: string, o: { vientre?: string; ojo: string; cuerno?: string; cuernos?: 'atras' | 'astas' | 'nada'; gola?: string; tex?: Tex; fuego?: string }) {
  const ab = s.boca ? g * 0.75 : g * 0.08, op: Op = { textura: o.tex ?? 'escama', suave: g * 0.35 }, V = o.vientre ?? tono(c, -0.2), H = o.cuerno ?? HUESO;
  if (o.gola) for (let k = 0; k < 5; k++) l.tri([x - g * 0.2, y + g * (0.5 - k * 0.3)], [x - g * 0.3, y + g * (0.1 - k * 0.3)], [x - g * (1.9 - Math.abs(k - 1) * 0.12), y + g * (1.2 - k * 0.62)], k % 2 ? o.gola : tono(o.gola, 0.16), 0.9, 0.3);
  if (s.boca) l.cap(x + g * 0.4, y - g * 0.6, g * 0.4, x + g * 1.9, y - g * 0.75, g * 0.28, '#8a2430', 1.1);
  l.cap(x, y - g * 0.55 - ab * 0.3, g * 0.5, x + g * 2.05, y - g * 0.68 - ab, g * 0.27, V, 1.2, op); l.cap(x - g * 0.1, y, g, x + g * 0.3, y, g * 0.9, c, 1.6, op); l.cap(x + g * 0.5, y - g * 0.08, g * 0.68, x + g * 2.05, y - g * 0.3, g * 0.42, c, 1.7, op); l.bola(x + g * 2.1, y + g * 0.02, g * 0.24, tono(c, 0.08), 1.9);
  l.cap(x + g * 0.15, y + g * 0.72, g * 0.24, x + g * 0.95, y + g * 0.52, g * 0.17, tono(c, -0.18), 2.4);
  if (o.cuernos !== 'nada') for (const q of [0, 1]) { const z = q ? 0.6 : 2.6, C = q ? tono(H, -0.2) : H, w = q * g * 0.3; if (o.cuernos === 'astas') { l.curva([[x - g * 0.2 + w, y + g * 0.7], [x - g * 0.9 + w, y + g * 1.7], [x - g * 0.5 + w, y + g * 2.9]], g * 0.2, g * 0.06, C, z, {}, 9); l.curva([[x - g * 0.75 + w, y + g * 1.6], [x - g * 1.6 + w, y + g * 1.9], [x - g * 1.9 + w, y + g * 2.7]], g * 0.14, g * 0.05, C, z, {}, 7); } else l.curva([[x - g * 0.3 + w, y + g * 0.65], [x - g * 1.5 + w, y + g * 1.15], [x - g * 2.5 + w, y + g * 2.1]], g * 0.29, g * 0.06, C, z, {}, 10); }
  ojo(l, x + g * 0.25, y + g * 0.38, o.ojo, Math.max(0.42, g * 0.34), s); l.px((p) => { p(x + g * 2.1, y + g * 0.06, NEGRO, Math.max(d, g * 0.16), Math.max(d, g * 0.13)); p(x + g * 0.5, y - g * 0.6, tono(c, -0.6), g * 1.7, d); for (let k = 0; k < 6; k++) p(x + g * (0.65 + k * 0.29), y - g * 0.6, '#fff8e8', Math.max(d, g * 0.12), Math.max(d, g * (k % 2 ? 0.16 : 0.32))); });
  if (o.fuego && s.a === 'ataque' && s.i >= 1 && s.i < 3) for (const [q, r, k] of [[2.6, 0.3, -0.1], [3.1, 0.42, 0.2], [3.6, 0.3, 0.5]] as const) l.bola(x + g * q, y - g * 0.75, g * r, tono(o.fuego, k), 1);
}
/** cabeza de pájaro con pico ganchudo */
export function cabAve(l: Lapiz, [x, y]: V2, g: number, s: S, c: string, o: { pico: string; ojo: string; penacho?: string; cara?: string; buho?: boolean }) {
  const ab = s.boca ? g * 0.35 : 0, op: Op = { textura: 'pelo', suave: g * 0.4 };
  l.cap(x, y, g, x + g * 0.25, y, g * 0.95, c, 1.6, op); if (o.penacho) for (let k = 0; k < 4; k++) l.tri([x - g * 0.2 - k * g * 0.2, y + g * (0.95 - k * 0.28)], [x - g * 0.55 - k * g * 0.14, y + g * (0.6 - k * 0.3)], [x - g * (1.45 + k * 0.1), y + g * (1.75 - k * 0.6)], k % 2 ? o.penacho : tono(o.penacho, 0.14), 1.4, 0.35);
  if (o.buho) { for (const [q, r] of [[-0.25, 0.62], [0.75, 0.55]] as const) l.bola(x + g * q, y + g * 0.05, g * r, o.cara ?? tono(c, 0.2), 2.6, op); l.tri([x + g * 0.12, y - g * 0.05], [x + g * 0.62, y - g * 0.05], [x + g * 0.42, y - g * (0.8 + ab)], o.pico, 3.2, 0.4); ojo(l, x - g * 0.45, y + g * 0.3, o.ojo, g * 0.3, s); ojo(l, x + g * 0.62, y + g * 0.3, o.ojo, g * 0.27, s); for (const q of [-0.7, 0.85]) l.tri([x + g * (q - 0.25), y + g * 0.7], [x + g * (q + 0.25), y + g * 0.75], [x + g * q * 1.35, y + g * 1.65], c, 2, 0.3); return; }
  if (o.cara) l.cap(x + g * 0.35, y - g * 0.1, g * 0.5, x + g * 0.8, y - g * 0.2, g * 0.4, o.cara, 2.2); l.cap(x + g * 0.8, y - g * 0.5 - ab, g * 0.2, x + g * 1.5, y - g * 0.62 - ab, g * 0.13, tono(o.pico, -0.2), 2); l.curva([[x + g * 0.8, y - g * 0.05], [x + g * 1.6, y - g * 0.02], [x + g * 1.95, y - g * 0.4], [x + g * 1.85, y - g * 0.85]], g * 0.4, g * 0.1, o.pico, 2.5, {}, 9);
  ojo(l, x + g * 0.15, y + g * 0.35, o.ojo, Math.max(0.42, g * 0.32), s, tono(c, -0.45)); l.px((p) => p(x + g * 1.2, y + g * 0.1, NEGRO, Math.max(d, g * 0.14), Math.max(d, g * 0.12)));
}
/** cabeza de fiera de pelo: lobo, león, jabalí u oso, según el morro y las orejas */
export function cabFiera(l: Lapiz, [x, y]: V2, g: number, s: S, c: string, o: { ojo: string; morro?: number; hocico?: string; oreja?: 'punta' | 'redonda' | 'caida'; melena?: string; colmillos?: 'jabali' | 'lobo'; cara?: string; tex?: Tex }) {
  const ab = s.boca ? g * 0.55 : g * 0.05, m = o.morro ?? 1.6, op: Op = { textura: o.tex ?? 'pelo', suave: g * 0.4 }, H = o.hocico ?? tono(c, 0.14), oj = o.oreja ?? 'punta', z = 3;
  if (o.melena) for (let k = 0; k < 11; k++) { const h = (0.18 + k * 0.17) * Math.PI, R = g * (k % 2 ? 1.95 : 1.7); l.cap(x - g * 0.3 + Math.cos(h) * g * 0.6, y + Math.sin(h) * g * 0.6, g * 0.72, x - g * 0.35 + Math.cos(h) * R, y - g * 0.1 + Math.sin(h) * R, g * 0.32, tono(o.melena, k % 2 ? -0.12 : 0.06), z - 1, { textura: 'pelo', suave: g * 0.3 }); }
  l.cap(x - g * 0.15, y, g, x + g * 0.25, y, g * 0.92, o.cara ?? c, z, op); if (s.boca) l.cap(x + g * 0.6, y - g * 0.62, g * 0.32, x + g * m * 0.9, y - g * 0.75, g * 0.25, '#8a2430', z + 0.1); l.cap(x + g * 0.4, y - g * 0.55 - ab * 0.4, g * 0.42, x + g * m * 0.95, y - g * 0.6 - ab, g * 0.26, tono(H, -0.2), z + 0.15); l.cap(x + g * 0.5, y - g * 0.18, g * 0.56, x + g * m, y - g * 0.34, g * 0.36, H, z + 0.4, op);
  for (const q of [0, 1]) { const X = x + g * (q ? 0.5 : -0.45), C = q ? tono(c, -0.22) : c, Z = q ? z - 0.6 : z + 0.7; if (oj === 'punta') { l.tri([X - g * 0.42, y + g * 0.62], [X + g * 0.36, y + g * 0.78], [X - g * 0.12, y + g * 1.95], C, Z, 0.3); if (!q) l.tri([X - g * 0.18, y + g * 0.72], [X + g * 0.16, y + g * 0.8], [X - g * 0.06, y + g * 1.45], tono(H, -0.25), Z + 0.1, 0); } else if (oj === 'redonda') l.bola(X, y + g * 0.95, g * 0.42, C, Z, op); else l.cap(X, y + g * 0.75, g * 0.3, X - g * 0.7, y + g * 0.3, g * 0.2, C, Z, op); }
  l.bola(x + g * (m + 0.24), y - g * 0.18, g * 0.24, '#241a20', z + 1.2); ojo(l, x + g * 0.3, y + g * 0.42, o.ojo, Math.max(0.42, g * 0.3), s, tono(c, -0.5));
  l.px((p) => { p(x + g * 0.7, y - g * 0.62, '#2a1418', g * (m - 0.5), d); if (o.colmillos !== 'jabali') for (const q of [0.95, m * 0.92]) p(x + g * q, y - g * 0.62, '#fffaf0', Math.max(d, g * 0.14), Math.max(d, g * 0.34)); });
  if (o.colmillos === 'jabali') for (const q of [0, 1]) l.curva([[x + g * (m - 0.35 + q * 0.3), y - g * 0.65], [x + g * (m + 0.1 + q * 0.3), y - g * 0.6], [x + g * (m + 0.2 + q * 0.3), y + g * 0.35]], g * 0.17, g * 0.05, q ? tono(HUESO, -0.15) : HUESO, q ? z - 0.2 : z + 1.4, {}, 7);
}
/** cuerpo largo que ondula: `P` = columna de la cola a la cabeza */
export function largo(l: Lapiz, P: V2[], r: (t: number) => number, c: string, o: { vientre?: string; tex?: Tex; aletas?: string; alto?: number; anillos?: string; z?: number }) {
  const n = 40, z = o.z ?? 0, en = (t: number): V2 => { const q = Math.min(P.length - 1.001, t * (P.length - 1)), k = Math.floor(q), f = q - k, a = P[Math.max(0, k - 1)], b = P[k], e = P[k + 1], g = P[Math.min(P.length - 1, k + 2)], h = (A: number, B: number, C: number, D: number) => 0.5 * (2 * B + (C - A) * f + (2 * A - 5 * B + 4 * C - D) * f * f + (3 * B - A - 3 * C + D) * f ** 3); return [h(a[0], b[0], e[0], g[0]), h(a[1], b[1], e[1], g[1])]; };
  for (let k = 0; k < n; k++) { const a = en(k / n), b = en((k + 1) / n), R = r(k / n), Q = r((k + 1) / n); l.cap(a[0], a[1], R, b[0], b[1], Q, o.anillos && k % 4 === 0 ? o.anillos : c, z, { textura: o.tex ?? 'escama', suave: R * 0.35 }); if (o.vientre) l.cap(a[0], a[1] - R * 0.55, R * 0.5, b[0], b[1] - Q * 0.55, Q * 0.5, o.vientre, z + 0.7); }
  if (o.aletas) for (let k = 2; k < n - 2; k += 2) { const a = en(k / n), b = en((k + 1.7) / n), R = r(k / n), h = (o.alto ?? 1) * (0.5 + 0.7 * Math.sin((k / n) * Math.PI)) * (k % 4 ? 0.8 : 1.1); l.tri([a[0], a[1] + R * 0.7], [b[0], b[1] + R * 0.7], [a[0] - R * 0.35, a[1] + R * 0.9 + h * R], k % 4 ? tono(o.aletas, -0.12) : o.aletas, z - 0.5, 0.4); }
  return en;
}
