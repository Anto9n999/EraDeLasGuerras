// FIGURAS: los BRUTOS. Un solo esqueleto (poses, piernas, brazos, tronco) para gigantes, yetis, gólems, autómatas, brujas y espectros; cada
// criatura pone sus proporciones, su materia y, sobre todo, sus piezas propias (cabeza, lomo, adornos): de ahí sale su silueta.
// Medidas en unidades: 16 = lo que mide de alto la criatura, sea del tamaño que sea (`alto` dice cuántas casillas son).
import { tono } from '../criaturas';
import { Lapiz, codo, conEscala, type Px, type V2 } from './lapiz';
import { pose, type Manejo, type Pose } from './poses';
import { arma, armaSuelta, MANEJO, type Arma } from './armas';
import type { Anim } from '../animar';
import type { Op } from '../cuerpos';

export const U = 1 / 3, u = 1 / 6;
/** los puntos del cuerpo en el fotograma: cadera, pecho, centro de la cabeza y manos; `r` = vaivén lento (-1…1) para lo que flota o arde */
export interface Q { l: Lapiz; P: Pose; b: Bruto; cad: V2; hom: V2; cab: V2; mano: V2; otra: V2; r: number; a: Anim; i: number }
export interface Bruto {
  alto: number; Z?: number; arma: Arma; hoja?: string; luz?: string; piel: string; piel2?: string; tex?: Op['textura'];
  /** separación de los hombros */ hombros?: number; pecho?: number; tripa?: number; brazo?: number; puno?: number; pierna?: number; /** alto del pecho */ talle?: number;
  /** de qué va hecho el brazo y la pierna si no es como el cuerpo */ cBrazo?: string; cPierna?: string; cPuno?: string; cPie?: string; garras?: string; /** botas/pies anchos */ pie?: number;
  abajo?: 'piernas' | 'falda' | 'jirones' | 'nada' | 'sentado'; /** sin brazos (larvas, charcos, fuegos) */ sinBrazos?: boolean; /** cómo pega si no lleva arma de la lista */ manejo?: Manejo; /** al atacar se lanza con todo el cuerpo */ embiste?: number; tela?: string; /** la cabeza respecto al pecho */ cab?: V2; tronco?: 'normal' | 'nada';
  /** piezas propias */ detras?: (q: Q) => void; cuerpo?: (q: Q) => void; cabeza: (q: Q) => void; W?: number; H?: number; vis?: [number, number];
}
export function dibujarBruto(b: Bruto, a: Anim, i: number): HTMLCanvasElement {
  return conEscala(b.alto / 16, b.Z ?? zDe(b.alto), () => {
    const deshace = b.sinBrazos && a === 'muerte', P0 = pose(a, i, b.manejo ?? MANEJO[b.arma]), P = deshace ? { ...P0, giro: 0, suelta: false, cerrados: i >= 1 } : P0, caido = P.giro !== 0, l = new Lapiz(b.W ?? 46, b.H ?? 27, P.giro, 0, 0, caido ? 7.6 : 0, caido ? (b.pecho ?? 2.3) + 0.5 : 0);
    if (deshace) l.apl = ([[1, 0.9, 1], [1.08, 0.66, 0.86], [1.15, 0.45, 0.72], [1.2, 0.34, 0.62]] as [number, number, number][])[Math.min(3, Math.floor(i))]; // se deshacen en el suelo
    pintar(l, b, P, a, i); return l.acabar();
  });
}
export const zDe = (alto: number) => (alto <= 28 ? 3 : 2);
export function pintar(l: Lapiz, b: Bruto, P: Pose, a: Anim, i: number) {
  if (b.embiste && !P.giro) l.dx += b.embiste * (a === 'ataque' ? [-0.8, 1.6, 1.3, 0.4][Math.min(3, Math.floor(i))] : a === 'herido' ? -0.8 : 0);
  const { piel, tex = 'liso' } = b, S = b.hombros ?? 2.7, pe = b.pecho ?? 2.3, tr = b.tripa ?? 2, br = b.brazo ?? 1.15, pu = b.puno ?? 1.2, pi = b.pierna ?? 1.25, o: Op = { textura: tex, suave: 0.8 }, osc = (c: string) => tono(c, -0.22), flota = b.abajo === 'jirones' || b.abajo === 'nada';
  const r = a === 'andar' ? Math.sin((i / 4) * Math.PI * 2) : a === 'reposo' ? (i % 4 < 2 ? 0 : 1) : P.vuelo, baja = flota ? P.baja * 0.4 : P.baja;
  const cad: V2 = [-0.2 - P.incl * 0.15, 5 - baja], hom: V2 = [cad[0] + 0.2 + P.incl * 0.8, (b.talle ?? 9.2) - baja * 1.08], c0 = b.cab ?? [0.7, 3], cab: V2 = [hom[0] + c0[0] + P.cab[0] + P.incl * 0.3, hom[1] + c0[1] + P.cab[1]];
  const lejos = S - 1.75, sube = (b.talle ?? 9.2) / 8.1, H = (m: V2, s: number): V2 => [m[0] + s * lejos * (P.dosManos ? 0.35 : 1) + (s > 0 ? (pe - 1.7) * 0.5 : 0), m[1] * (m[1] > 5 ? sube : 1)];
  const mano = H(P.mano, 1), otra = H(P.otra, -1), q: Q = { l, P, b, cad, hom, cab, mano, otra, r, a, i };
  b.detras?.(q);
  // ---- abajo
  const c1 = b.cPierna ?? piel, pie = b.cPie ?? tono(c1, -0.18), an = b.pie ?? 1;
  if (!b.abajo || b.abajo === 'piernas') for (const lej of [true, false]) {
    const p = lej ? P.pB : P.pA, ab = (lej ? 1 : -1) * tr, x0 = cad[0] + ab * 0.48, A: V2 = [x0, cad[1] - 0.2], F: V2 = [p[0] * 0.9 + ab * 0.32, p[1] + 0.8], K = codo(A, [F[0], F[1] + 0.4], 1.86, 1), z = lej ? -1.6 : -0.5, c = lej ? osc(c1) : c1, f = lej ? osc(pie) : pie;
    l.cap(A[0], A[1], pi * 1.1, K[0], K[1], pi * 0.92, c, z, o); l.cap(K[0], K[1], pi * 0.92, F[0], F[1] + 0.3, pi * 0.85, c, z, o); l.cap(F[0] - 0.3, F[1] - 0.05, 0.75 * an, F[0] + 1.15 * an, F[1] - 0.15, 0.62 * an, f, z + 0.1, o);
    if (b.garras) l.px((x) => { for (const g of [0.6, 1.15, 1.7]) x(F[0] + g * an, F[1] - 0.1, b.garras!, U, U * 1.5); });
  }
  if (b.abajo === 'sentado') { l.cap(cad[0], cad[1], pi * 1.05, cad[0] + 1.9, cad[1] - 1.4, pi * 0.9, c1, 1.4, o); l.cap(cad[0] + 1.9, cad[1] - 1.4, pi * 0.85, cad[0] + 1.3, cad[1] - 3.6, pi * 0.72, c1, 1.4, o); l.cap(cad[0] + 1.2, cad[1] - 3.9, 0.7, cad[0] + 2.3, cad[1] - 4, 0.55, pie, 1.5); }
  if (b.abajo === 'falda') { const t = b.tela ?? piel, v = P.vuelo * 0.45, s = a === 'andar' ? r * 0.5 : 0; for (const k of [-1.5, -0.5, 0.5, 1.5]) l.cap(cad[0] + k * tr * 0.42, cad[1] + 0.4, tr * 0.62, cad[0] + k * tr * 0.85 - v + s * (k > 0 ? 1 : -1), 1.05, 0.95 + tr * 0.1, Math.abs(k) > 1 ? tono(t, -0.09) : t, 0.1, { suave: 1.1 });
    l.px((x) => { for (const k of [-0.9, 0.1, 1]) x(cad[0] + k * tr * 0.8 - v, 2.6 + (k > 0 ? 0.6 : 0), tono(t, -0.3), u, 1.8); }); }
  if (b.abajo === 'jirones') { const t = b.tela ?? piel; for (let k = 0; k < 5; k++) { const s = k - 2, on = Math.sin(r * 1.5 + k * 1.7) * 0.55; l.curva([[cad[0] + s * tr * 0.36, cad[1] + 1], [cad[0] + s * tr * 0.5 - P.vuelo * 0.4 + on * 0.5, 2.9], [cad[0] + s * tr * 0.62 - P.vuelo + on - 0.4, 0.9 + (k % 2) * 0.9]], tr * 0.62, 0.25, k % 2 ? tono(t, -0.13) : t, k % 2 ? -0.35 : 0.1, { suave: 1 }, 9); } }
  // ---- brazos y arma
  const brazo = (s: V2, m: V2, z: number, lej: boolean) => {
    const E = codo(s, m, (b.talle ?? 9.2) * 0.265, lej ? 1 : -1), c0 = b.cBrazo ?? piel, c = lej ? osc(c0) : c0, p = b.cPuno ?? c0;
    l.cap(s[0], s[1], br * 1.15, E[0], E[1], br * 0.92, c, z, o); l.cap(E[0], E[1], br * 0.92, m[0], m[1], br * 0.88, c, z, o); l.bola(m[0], m[1], pu, lej ? osc(p) : p, z + 0.3, o);
    if (b.garras) l.px((x) => { for (const g of [-0.6, 0, 0.6]) x(m[0] + g * pu * 0.8, m[1] - pu * 0.7, b.garras!, U, U * 2.4); });
  };
  const hoja = b.hoja ?? '#b8c0ca', luz = b.luz ?? '#e8c050';
  if (b.sinBrazos) { b.cuerpo?.(q); b.cabeza(q); return; }
  if (P.suelta) armaSuelta(l, b.arma, { ...P, mano }, hoja, luz); else arma(l, b.arma, { ...P, mano, otra }, hoja, luz);
  brazo([hom[0] + S, hom[1] + 0.3], mano, P.dosManos ? 1.4 : -0.3, true); if (!P.suelta && b.arma !== 'ninguna') l.bola(mano[0], mano[1], pu * 0.95, b.cPuno ?? b.cBrazo ?? piel, 3.9, o);
  // ---- tronco
  if (b.tronco !== 'nada') { l.cap(hom[0] - S * 0.42, hom[1] - 0.2, pe, hom[0] + S * 0.42, hom[1] - 0.2, pe * 0.96, piel, 0.1, { ...o, suave: 1.6, vientre: undefined }); if (b.abajo === 'falda' || b.abajo === 'jirones') l.cap(hom[0], hom[1] - 0.6, pe * 0.9, cad[0], cad[1] + 0.9, tr, piel, 0.1, { ...o, suave: 1.6 }); l.cap(cad[0] - tr * 0.2, cad[1] + 0.9, tr, cad[0] + tr * 0.25, cad[1] + 0.9, tr * 0.96, piel, 0.1, { ...o, suave: 1.6 }); }
  b.cuerpo?.(q);
  brazo([hom[0] - S, hom[1] + 0.2], otra, 1.8, false);
  b.cabeza(q);
}
// ---------------- piezas que se repiten ----------------
/** dos ojos vivos (cuenca, iris y brillo); `s` = separación */
export const ojos = (q: Q, x: number, y: number, col: string, s = 1.3, g = 1, cuenca = '#14101a') => q.l.px((p) => {
  for (const k of [0, s]) { if (q.P.cerrados) { p(x + k, y - U * g, cuenca, U * 2 * g, U * 0.7); continue; } p(x + k - u, y + u, cuenca, U * 2.6 * g, U * 2.6 * g); p(x + k, y, col, U * 1.7 * g, U * 1.6 * g); p(x + k, y, tono(col, 0.65), U * 0.8 * g, U * 0.7 * g); }
});
export const boca = (q: Q, x: number, y: number, w: number, dientes = '#fff4e0', dentro = '#3a1220') => q.l.px((p) => { const h = q.P.grito ? 1.1 : 0.35; p(x, y, dentro, w, h); for (let k = 0; k * 0.5 < w - 0.2; k++) { if (k % 2 === 0) p(x + k * 0.5, y, dientes, U * 0.9, U * (q.P.grito ? 1.3 : 0.8)); else if (q.P.grito) p(x + k * 0.5, y - h + U, dientes, U * 0.9, U); } });
/** cristal de dos caras: la de la luz y la de la sombra */
export const cristal = (l: Lapiz, x: number, y: number, w: number, x1: number, y1: number, c: string, z: number) => { const dx = x1 - x, dy = y1 - y, d = Math.hypot(dx, dy) || 1, nx = (-dy / d) * w, ny = (dx / d) * w, m: V2 = [x + dx * 0.62, y + dy * 0.62]; if (Math.abs(nx) > 0.02 || Math.abs(ny) > 0.02) { const A: V2 = [x + nx, y + ny], B: V2 = [x - nx, y - ny], [L, R] = A[0] - A[1] < B[0] - B[1] ? [A, B] : [B, A]; const mL: V2 = [m[0] + (L[0] - x) * 0.9, m[1] + (L[1] - y) * 0.9], mR: V2 = [m[0] + (R[0] - x) * 0.9, m[1] + (R[1] - y) * 0.9]; l.cuad(L, [x, y], [x1, y1], mL, tono(c, 0.3), z, 0.8); l.cuad([x, y], R, mR, [x1, y1], tono(c, -0.24), z + 0.01, 0); } };
export const cuerno = (l: Lapiz, p: V2[], r: number, c: string, z: number) => { l.curva(p, r, r * 0.2, c, z, {}, 10); };
export const mota = (q: Q, x: number, y: number, c: string, w = U, h = U) => q.l.px((p) => p(x, y, c, w, h));
/** carámbanos que cuelgan de una línea */
export const carambanos = (q: Q, x0: number, x1: number, y: number, z: number, n = 5, c = '#d8f2ff') => { for (let k = 0; k < n; k++) { const x = x0 + ((x1 - x0) * (k + 0.5)) / n, h = 0.8 + ((k * 7) % 3) * 0.45, w = ((x1 - x0) / n) * 0.42; q.l.tri([x - w, y], [x + w, y], [x, y - h], k % 2 ? c : tono(c, 0.3), z, 0.5); } };
export { tono, type Px, type V2, type Lapiz };
