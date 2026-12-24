// FIGURAS: la persona armada (tus tropas, los soldados de los reinos, piratas…), de tres cuartos mirando a la derecha.
import { tono } from '../criaturas';
import { Lapiz, codo, type V2 } from './lapiz';
import { pose, type Pose } from './poses';
import { arma, armaSuelta, escudo, MANEJO, type Arma, type Escudo } from './armas';
import type { Anim } from '../animar';

export type Casco = 'nada' | 'capacete' | 'nasal' | 'yelmo' | 'capelina' | 'morrion' | 'capucha' | 'pieles' | 'tricornio' | 'chaco' | 'gorra' | 'boina' | 'ala' | 'panuelo' | 'turbante' | 'corona' | 'conico' | 'escafandra' | 'bicornio' | 'felpudo' | 'cuernos';
export type Torso = 'tunica' | 'gambeson' | 'cota' | 'coraza' | 'casaca' | 'cuero' | 'pieles' | 'toga' | 'abrigo' | 'marinero' | 'latas';
export interface Traje {
  piel?: string; pelo?: string; ella?: boolean; barba?: 'bigote' | 'perilla' | 'barba' | 'larga'; ojos?: string;
  casco: Casco; metal: string; /** adorno del casco: penacho, cinta, borla… */ cresta?: string; gafas?: string; mascara?: string;
  torso: Torso; ropa: string; ropa2: string; calza?: string; bota?: string; cinto?: string; laton?: string; hombreras?: string; capa?: string; bufanda?: string; emblema?: string;
  arma: Arma; hoja?: string; luz?: string; escudo?: Escudo; escudoCol?: string; escudoBorde?: string; escudoSello?: string;
  espalda?: 'carcaj' | 'mochila' | 'tanque' | 'rollo' | 'escala'; espaldaCol?: string;
  /** autómata, gólem de hielo, náufrago o ser topo en vez de persona */ ser?: 'robot' | 'hielo' | 'ahogado' | 'topo';
}
export const W = 42, H = 22;
const U = 1 / 3;
export function dibujarHumano(t: Traje, a: Anim, i: number): HTMLCanvasElement {
  const P = pose(a, i, MANEJO[t.arma]), tumbado = P.giro !== 0, l = new Lapiz(W, H, P.giro, 0, 0, tumbado ? 6.6 : 0, tumbado ? 2.1 : 0);
  cuerpo(l, t, P); return l.acabar();
}
/** `sentado`: jinete (sin piernas colgando por delante; las pone la montura) */
export function cuerpo(l: Lapiz, t: Traje, P: Pose, sentado = false) {
  const piel = t.piel ?? '#eebf94', pelo = t.pelo ?? '#5a3a22', calza = t.calza ?? (t.ser === 'robot' || t.ser === 'hielo' ? tono(t.metal, -0.3) : '#5a4a3c'), bota = t.bota ?? (t.ser === 'robot' || t.ser === 'hielo' ? tono(t.metal, -0.45) : '#4a2e1c'), cinto = t.cinto ?? '#4a2c18', laton = t.laton ?? '#e0b040', luz = t.luz ?? laton, hoja = t.hoja ?? (t.arma === 'arco' ? '#a06a34' : '#c4ccd6');
  const robot = t.ser === 'robot' || t.ser === 'hielo', topo = t.ser === 'topo', cad: V2 = [-0.1 - P.incl * 0.15, 4.75 - P.baja], hom: V2 = [cad[0] + P.incl * 0.85, 8.1 - P.baja * 1.08];
  // ---- capa, detrás de todo
  if (t.capa) for (let k = 0; k < 4; k++) { const s = k - 1.5, v = P.vuelo; l.curva([[hom[0] - 0.6 + s * 0.8, hom[1] + 0.2], [hom[0] - 1.4 + s * 0.9 - v * 0.6, cad[1] + 0.4], [cad[0] - 1.7 + s * 1.05 - v * 1.7, 1.5 + (k % 2) * 0.35 + Math.abs(v) * 0.5]], 1.1, 1.05, k % 2 ? tono(t.capa, -0.1) : t.capa, -2.6 - k * 0.05, {}, 8); }
  // ---- piernas
  const pierna = (pie: V2, lejos: boolean) => {
    const x0 = cad[0] + (lejos ? 0.85 : -0.8), A: V2 = [x0, cad[1] - 0.1], B: V2 = [pie[0], pie[1] + 1.15], K = codo(A, B, 2.05, 1), z = lejos ? -1.4 : -0.6, c = lejos ? tono(calza, -0.2) : calza, b = lejos ? tono(bota, -0.2) : bota, g = robot ? 1.15 : 1;
    l.cap(A[0], A[1], 1.12 * g, K[0], K[1], 0.95 * g, c, z); l.cap(K[0], K[1], 0.95 * g, B[0], B[1], 0.82 * g, c, z);
    l.cap((K[0] + B[0]) / 2, (K[1] + B[1]) / 2, 0.98 * g, B[0], B[1] - 0.2, 0.92 * g, b, z + 0.05); l.cap(pie[0] - 0.15, pie[1] + 0.62, 0.72 * g, pie[0] + 1.05, pie[1] + 0.52, 0.6 * g, b, z + 0.1);
    if (t.torso === 'latas' || robot) l.bola(K[0] + 0.15, K[1], 0.72, robot ? tono(t.metal, -0.1) : t.metal, z + 0.35);
    if (topo) l.px((p) => { for (const q of [0.9, 1.4]) p(pie[0] + q, pie[1] + 0.55, '#efe4c8', U, U * 2); });
  };
  if (!sentado) { pierna(P.pB, true); pierna(P.pA, false); } else { l.cap(cad[0], cad[1], 1.1, cad[0] + 1.6, cad[1] - 1.4, 0.95, calza, 1.4); l.cap(cad[0] + 1.6, cad[1] - 1.4, 0.95, cad[0] + 1.2, cad[1] - 3.4, 0.85, bota, 1.4); l.cap(cad[0] + 1.2, cad[1] - 3.6, 0.7, cad[0] + 2.1, cad[1] - 3.7, 0.55, bota, 1.5); }
  // ---- espalda
  if (t.espalda) { const c = t.espaldaCol ?? '#7a5230', x = hom[0] - 2.3, y = (hom[1] + cad[1]) / 2;
    if (t.espalda === 'carcaj') { l.cap(x + 0.4, y - 1.2, 0.85, x - 0.6, y + 2.3, 0.95, c, -1.8); l.px((p) => { for (const [q, h, f] of [[-0.9, 4.3, '#f0e8d8'], [-0.2, 4.7, '#d8564a'], [0.4, 4.2, '#f0e8d8']] as const) { p(x - 0.6 + q, y + h, f, U * 2, 1); p(x - 0.6 + q + U, y + h - 1, '#8a6a40', U, 0.67); } }); }
    if (t.espalda === 'mochila') { l.cap(x - 0.1, y - 0.9, 1.35, x - 0.1, y + 0.9, 1.35, c, -1.6); l.cap(x - 0.9, y + 2.4, 0.75, x + 0.6, y + 2.4, 0.75, '#c8b48a', -1.5); }
    if (t.espalda === 'tanque') { for (const q of [-0.9, 0.5]) l.cap(x + q, y - 1.1, 0.95, x + q, y + 1.9, 0.95, q < 0 ? c : tono(c, -0.12), -1.6 + (q > 0 ? 0.1 : 0)); l.bola(x + 0.4, y + 3.1, 0.5, laton, -1.4); l.px((p) => { p(x - 1.6, y + 0.5, laton, 2.3, U); p(x - 1.4, y + 1.6, tono(c, 0.45), U, 1.34); }); }
    if (t.espalda === 'rollo') l.cap(x - 0.7, y + 2.1, 0.95, x + 1.2, y + 2.7, 0.95, c, -1.5);
    if (t.espalda === 'escala') { for (const q of [-1, 0.8]) l.cap(x + q - 0.4, 1.2, 0.34, x + q + 0.4, 15.4, 0.34, '#a87a44', -2.4); for (let k = 0; k < 6; k++) l.cap(x - 1.2 + k * 0.1, 2.6 + k * 2.2, 0.28, x + 0.7 + k * 0.1, 2.6 + k * 2.2, 0.28, '#c89a5c', -2.35); } }
  // ---- brazo de atrás (el del arma) y el arma
  const br = (S: V2, M: V2, z: number, lejos: boolean) => {
    const E = codo(S, M, 2.05, lejos ? 1 : -1), manga = t.torso === 'pieles' || t.torso === 'cuero' ? (t.torso === 'pieles' ? piel : t.ropa2) : t.torso === 'cota' || t.torso === 'latas' ? tono(t.metal, -0.1) : t.ropa, c = lejos ? tono(manga, -0.16) : manga, puno = robot ? tono(t.metal, -0.15) : topo ? piel : t.torso === 'coraza' || t.torso === 'latas' ? '#5a4030' : lejos ? tono(piel, -0.08) : piel;
    l.cap(S[0], S[1], 0.98, E[0], E[1], 0.86, c, z); l.cap(E[0], E[1], 0.86, M[0], M[1], 0.72, robot ? c : t.torso === 'coraza' || t.torso === 'cuero' ? cinto : c, z); l.bola(M[0], M[1], 0.84, puno, z + 0.35);
    if (t.hombreras) { l.bola(S[0] - 0.1, S[1] + 0.25, 1.32, lejos ? tono(t.hombreras, -0.12) : t.hombreras, z + 0.4); if (!lejos) l.px((p) => p(S[0] - 1, S[1] - 0.75, tono(t.hombreras!, -0.45), 1.9, U)); }
    if (topo) l.px((p) => { for (const q of [-0.4, 0.1, 0.6]) p(M[0] + q, M[1] - 0.6, '#efe4c8', U, U * 2); });
  };
  const dos = !!P.dosManos, T0 = t.torso;
  if (!P.suelta) arma(l, t.arma, P, hoja, luz); else armaSuelta(l, t.arma, P, hoja, luz);
  br([hom[0] + 1.75, hom[1] - 0.15], P.mano, dos ? 1.4 : 0.2, true);
  if (!P.suelta) l.bola(P.mano[0], P.mano[1], 0.8, robot ? tono(t.metal, -0.15) : T0 === 'coraza' || T0 === 'latas' ? '#5a4030' : piel, 3.9); // el puño, por delante del mango
  // ---- tronco
  const T = t.torso, met = t.metal, base = robot ? t.ropa : T === 'latas' || T === 'coraza' ? met : T === 'cota' ? '#8d95a1' : t.ropa, gordo = robot ? 1.12 : 1;
  l.cap(hom[0] - 0.75, hom[1] - 0.35, 1.72 * gordo, hom[0] + 0.85, hom[1] - 0.35, 1.62 * gordo, base, 0.1);
  l.cap(cad[0] - 0.45, cad[1] + 1.25, 1.72 * gordo, cad[0] + 0.6, cad[1] + 1.25, 1.66 * gordo, base, 0.1);
  l.cap(cad[0] - 0.45, cad[1] + 0.35, 1.58, cad[0] + 0.55, cad[1] + 0.35, 1.52, T === 'coraza' || T === 'marinero' ? t.ropa2 : base, 0.05);
  const v = P.vuelo * 0.35, falda = (y: number, c: string, z = 0.12) => { for (const k of [-1, 0, 1]) l.cap(cad[0] + k * 0.75, cad[1] + 0.2, 1.15, cad[0] + k * 1.45 - v, y, 1.05, k ? c : tono(c, 0.05), z); };
  if (T === 'toga') falda(1.6, t.ropa); else if (T === 'abrigo') falda(2.4, t.ropa); else if (T === 'cota') { falda(3.6, t.ropa); l.cap(hom[0] - 0.4, hom[1] - 0.5, 1.62, cad[0], cad[1] + 1, 1.66, t.ropa, 0.32); } else if (T === 'casaca') { for (const k of [-1, 1]) l.cap(cad[0] + k * 1.1, cad[1] + 0.3, 1.05, cad[0] + k * 1.65 - v, 2.7, 0.8, t.ropa, k < 0 ? 0.3 : 0.1); } else if (T === 'latas') falda(3.7, met, 0.1); else if (!sentado && !robot) falda(3.9, T === 'coraza' || T === 'marinero' ? t.ropa2 : t.ropa);
  if (t.bufanda) { l.curva([[hom[0] - 1.7, hom[1] + 1], [hom[0] + 0.2, hom[1] + 0.45], [hom[0] + 2, hom[1] + 1]], 0.72, 0.72, t.bufanda, 1.2, {}, 7); l.curva([[hom[0] - 1.6, hom[1] + 0.9], [hom[0] - 2.9 - P.vuelo, hom[1] - 0.2], [hom[0] - 3.4 - P.vuelo * 2, hom[1] - 1.6]], 0.7, 0.5, t.bufanda, -1, {}, 7); }
  if (T === 'pieles') for (let k = 0; k < 7; k++) { const q = -2.2 + k * 0.75; l.bola(hom[0] + q, hom[1] + 0.35 - Math.abs(q) * 0.12, 0.92, k % 2 ? t.ropa2 : tono(t.ropa2, -0.1), 1.1, { textura: 'pelo' }); }
  // ---- brazo de delante, escudo
  const otra: V2 = t.escudo && !dos ? [P.otra[0] + 0.5, P.otra[1] + 0.5] : P.otra; br([hom[0] - 1.85, hom[1] - 0.2], otra, 1.6, false);
  if (t.escudo) escudo(l, t.escudo, dos ? [hom[0] - 2.4, hom[1] - 2.4] : [otra[0] - 0.2, otra[1] - 0.2], t.escudoCol ?? t.ropa, t.escudoBorde ?? laton, t.escudoSello);
  // ---- detalles del tronco
  l.px((p) => {
    const x = cad[0], y = cad[1] + 1.05, os = tono(t.ropa, -0.42);
    if (!robot) { p(x - 1.95, y, cinto, 3.95, U * 2); p(x + 0.35, y, laton, U * 2, U * 2); }
    const cx = hom[0] + 0.55, cy = hom[1];
    if (robot) { p(cx - 1, cy - 0.4, '#1c1614', 2, 1.67); p(cx - 0.67, cy - 0.7, luz, 1.34, 1); p(cx - 0.67, cy - 0.7, '#fff8d8', U * 2, U); for (const q of [-1.7, 1.9]) p(cx + q, cy + 0.4, laton, U, U); p(x - 1.7, y, tono(base, -0.4), 3.4, U); }
    else if (T === 'casaca') { p(cx - U, cy + 0.9, t.ropa2, U * 2, 3.6); for (const q of [0.4, -0.6, -1.6]) { p(cx - 1, cy + q, laton); p(cx + 0.67, cy + q, laton); } p(cx - 1.34, cy + 1, t.ropa2, U, 2); p(cx + 1, cy + 1, t.ropa2, U, 2); }
    else if (T === 'gambeson') { for (const q of [-1.6, -0.6, 0.4, 1.4]) p(cx + q - 0.2, cy + 0.5, os, U, 2.6); }
    else if (T === 'cota') { p(cx - 0.17, cy + 0.9, tono(t.ropa, -0.3), U, 3); if (t.emblema) { p(cx - 0.67, cy, t.emblema, 1.67, 1.67); p(cx - U, cy - 0.33, t.ropa2, 1, 1); } }
    else if (T === 'coraza') { p(cx + 0.3, cy + 0.6, tono(met, 0.5), U, 2.2); p(cx - 1.6, cy - 1.7, tono(met, -0.4), 3.4, U); if (t.emblema) { p(cx - 1, cy, t.emblema, 1, 1); } }
    else if (T === 'latas') { p(cx + 0.3, cy + 0.6, tono(met, 0.5), U, 2.4); for (const q of [-1.2, -2]) p(cx - 1.7, cy + q, tono(met, -0.42), 3.5, U); if (t.emblema) p(cx - 1, cy + 0.2, t.emblema, 1, 1.34); }
    else if (T === 'cuero') { p(cx - 1.7, cy + 0.8, cinto, U * 2, 1); p(cx - 1.1, cy, cinto, U * 2, 1); p(cx - 0.5, cy - 0.8, cinto, U * 2, 1); p(cx + 0.1, cy - 1.5, cinto, U * 2, 0.67); p(cx - 0.8, cy + 0.2, laton, U * 2, U * 2); }
    else if (T === 'tunica') { p(cx - 0.67, cy + 1.3, t.ropa2, 1.67, U * 2); p(cx - 0.17, cy + 0.7, t.ropa2, U * 2, 1); }
    else if (T === 'toga') { p(cx - U, cy + 1.2, t.ropa2, U * 3, 3); p(cx, cad[1] + 0.3, t.ropa2, U * 2, 2.8); }
    else if (T === 'marinero') { p(cx - 1.34, cy + 1.2, t.ropa2, 3, U * 2); p(cx - 0.67, cy + 0.6, t.ropa2, 1.67, U); for (const q of [-0.4, -1.2]) p(cx - 1.9, cy + q, t.ropa2, 3.7, U); }
    else if (T === 'abrigo') { for (const q of [0.4, -0.7, -1.8]) p(cx, cy + q, laton, U, U * 2); p(cx - 0.5, cy + 0.9, os, U, 5); }
    if (T !== 'cota' && T !== 'coraza' && T !== 'latas' && t.emblema && !robot) p(cx - 1.5, cy, t.emblema, 1, 1);
  });
  cabeza(l, t, [hom[0] + 0.35 + P.cab[0] + P.incl * 0.35, hom[1] + 3.05 + P.cab[1]], P, piel, pelo, laton);
}
export function cabeza(l: Lapiz, t: Traje, [x, y]: V2, P: Pose, piel: string, pelo: string, laton: string) {
  const met = t.metal, osc = tono(met, -0.3), z = 1.25, ojo = t.ojos ?? '#3a2a1e', C = t.casco;
  if (t.ser === 'topo') return cabezaTopo(l, t, [x, y], P, piel);
  if (t.ser === 'robot' || t.ser === 'hielo') {
    const h = t.ser === 'hielo'; l.cap(x - 0.6, y - 0.2, 2.35, x + 0.7, y - 0.2, 2.25, met, z, h ? { textura: 'roca' } : {}); l.cap(x - 0.4, y - 1.5, 1.6, x + 0.9, y - 1.5, 1.5, osc, z + 0.1);
    if (h) for (const [a, b] of [[-1.5, 2.2], [0, 3.2], [1.5, 2.4]]) l.tri([x + a - 0.8, y + 1.4], [x + a + 0.8, y + 1.4], [x + a * 1.3, y + b + 1], '#e8f8ff', z + 1.4, 0.5); else { l.cap(x - 0.2, y + 2, 0.4, x - 0.2, y + 3.1, 0.3, laton, z); l.bola(x - 0.2, y + 3.4, 0.55, t.luz ?? '#ff9a3c', z + 0.1); l.bola(x - 2.4, y - 0.2, 0.8, laton, z + 0.6); }
    l.px((p) => { p(x - 0.9, y + 0.4, '#1a1414', 3.3, 1.34); for (const q of [-0.4, 1.2]) { p(x + q, y + 0.1, t.luz ?? '#ff9a3c', U * 2, U * 2); p(x + q, y + 0.1, '#fff6d0'); } for (let k = 0; k < 4; k++) p(x - 0.3 + k * 0.67, y - 1.3, '#1a1414', U, U * 2); }); return;
  }
  const tapado = C === 'yelmo', cap = C === 'capucha' || C === 'pieles';
  l.cap(x - 0.5, y - 2.2, 0.95, x - 0.4, y - 2.9, 1, tono(piel, -0.18), 0.3); // cuello
  l.cap(x - 0.35, y + 0.15, 2.3, x + 0.4, y + 0.1, 2.25, piel, z); l.cap(x + 0.2, y - 1, 1.6, x + 0.8, y - 1.05, 1.5, piel, z); // cráneo y mandíbula
  if (!tapado) { l.bola(x + 2.45, y - 0.35, 0.42, piel, z + 0.5); if (!cap && C !== 'escafandra') l.cap(x - 1.05, y - 0.2, 0.5, x - 1.05, y - 0.6, 0.42, tono(piel, -0.05), z + 1.3); }
  // ---- pelo
  const pe = (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, zz: number) => l.cap(x + x0, y + y0, r0, x + x1, y + y1, r1, pelo, zz, { textura: 'pelo' });
  if (!tapado && C !== 'escafandra') { pe(-0.9, 0.9, 2, 0.3, 1.3, 1.75, z + 0.35); pe(-1.9, 0.1, 1.1, -2, -1.2, 0.75, z + 0.3); if (C === 'nada' || C === 'panuelo') { pe(0.6, 1.9, 0.9, 1.9, 1.3, 0.55, z + 0.9); pe(-0.6, 2.1, 1, 1, 2, 0.9, z + 0.6); } if (t.ella) l.curva([[x - 2, y - 0.4], [x - 2.9 - P.vuelo * 0.5, y - 2], [x - 2.4 - P.vuelo, y - 4.2]], 1.05, 0.5, pelo, z + 0.2, { textura: 'pelo' }, 8); }
  if (t.barba === 'barba' || t.barba === 'larga') { pe(-0.7, -1.2, 0.6, 0.4, -1.9, 0.95, z + 0.85); pe(0.5, -1.95, 0.95, 1.6, -1.8, 0.85, z + 0.9); if (t.barba === 'larga') pe(0.8, -2.2, 1.1, 0.7, -4, 0.45, z + 1); }
  if (t.barba === 'perilla') pe(1.3, -2, 0.6, 1.4, -2.7, 0.35, z + 1);
  // ---- cara a píxel
  l.px((p) => {
    if (tapado) { p(x - 0.7, y + 0.35, '#17120f', 3.2, U * 2); p(x + 0.9, y + 0.35, osc, U, U * 2); p(x + 0.2, y + 0.2, '#f4ead0'); p(x + 1.67, y + 0.2, '#f4ead0'); for (const q of [0.5, 1.2, 1.9]) p(x + q, y - 0.9, '#17120f', U, U * 2); return; }
    { const b = t.barba && t.barba !== 'perilla' ? 1.34 : 2; p(x - 0.67, y + 0.7, piel, 3, b); p(x - 0.33, y + 0.7 - b, piel, 2.34, U); p(x + 2, y + 0.4, tono(piel, -0.1), U, b - U); } // la cara, a plena luz
    if (t.mascara) { p(x - 1, y - 0.45, t.mascara, 3.5, 1.67); p(x - 0.7, y - 1.9, t.mascara, 2.8, U * 2); p(x - 1, y - 0.45, tono(t.mascara, 0.25), 3.5, U); }
    const ey = y + 0.45, os = tono(piel, -0.32);
    if (P.cerrados) { for (const q of [0, 1.34]) p(x + q, ey - U, '#2a1a14', U * 2, U); }
    else { for (const q of [0, 1.34]) { p(x + q, ey, '#fffaf0', U * 2, U * 2); p(x + q + U, ey, '#22140f', U, U * 2); p(x + q + U, ey - U, ojo, U, U); p(x + q, ey + U, '#3a2418', U * 2, U); } }
    const ce = t.ella ? '#3a2018' : tono(pelo, -0.3), en = P.grito ? U : 0; p(x - U, ey + 1 - en, ce, 1, U); p(x + 1.34, ey + 1 - en, ce, 1, U);
    p(x + 1, ey - 0.67, tono(piel, -0.2), U, U); if (!t.mascara) { p(x - 0.33, ey - 1.1, tono(piel, -0.12), U * 2, U); if (t.ella) p(x - 0.33, ey - 1.1, '#e08a7a', U * 2, U); }
    if (!t.mascara) { if (P.grito) { p(x + 0.8, ey - 1.67, '#5a1c18', 1, U * 2); p(x + 0.8, ey - 1.67, '#fff4e4', 1, U); } else p(x + 0.8, ey - 1.8, t.ella ? '#b8443f' : t.barba ? '#7a3a30' : os, U * 2, U); }
    if (t.barba && t.barba !== 'perilla') { p(x + 0.4, ey - 1.4, pelo, 1.67, U); p(x + 0.1, ey - 1.67, pelo, U, U); p(x + 2, ey - 1.67, pelo, U, U); }
    if (t.gafas) { for (const q of [-0.4, 1.3]) { p(x + q, ey + U, laton, 1.34, 1.34); p(x + q + U, ey, t.gafas, U * 2, U * 2); p(x + q + U, ey, '#ffffff'); } p(x - 2, ey, '#5a3820', 1.67, U); }
  });
  // ---- casco
  const c = (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, col: string, zz: number, o = {}) => l.cap(x + x0, y + y0, r0, x + x1, y + y1, r1, col, zz, o), cr = t.cresta, linea = (y0: number, col: string, x0 = -2.4, w = 4.9) => l.px((p) => p(x + x0, y + y0, col, w, U));
  const penacho = (col: string, h = 2.6) => l.curva([[x + 0.2, y + 2.6], [x - 0.6, y + 2.6 + h], [x - 2.4, y + 2 + h], [x - 3.2 - P.vuelo * 0.4, y + h - 0.2]], 0.55, 0.75, col, z + 1.4, { textura: 'pelo' }, 9);
  switch (C) {
    case 'nada': break;
    case 'capacete': case 'nasal': c(-0.55, 1.05, 2.25, 0.5, 1.05, 2.15, met, z + 0.75); c(-2.4, 0.75, 0.5, 2.6, 0.75, 0.5, osc, z + 1.5); if (C === 'nasal') l.px((p) => { p(x + 1.2, y + 1.1, osc, U * 2, 1.67); p(x + 1.2, y + 1.1, tono(met, 0.4), U, 1.34); }); c(-0.2, 3.1, 0.35, -0.2, 3.5, 0.3, laton, z + 1); if (cr) penacho(cr); break;
    case 'yelmo': c(-0.45, 0.4, 2.55, 0.5, 0.4, 2.5, met, z + 0.7); c(-0.2, -1.2, 2, 0.9, -1.2, 1.9, met, z + 0.75); c(-2.3, 0.95, 0.35, 2.7, 0.95, 0.35, laton, z + 1.6); if (cr) penacho(cr); break;
    case 'capelina': c(-0.4, 1.5, 1.95, 0.4, 1.5, 1.9, met, z + 0.8); c(-3.3, 1, 0.42, 3.6, 0.95, 0.42, met, z + 1.9); c(-2.2, 1.05, 0.55, 2.6, 1.05, 0.55, met, z + 2); if (cr) penacho(cr, 1.8); break;
    case 'morrion': c(-0.4, 1.4, 1.95, 0.4, 1.4, 1.9, met, z + 0.8); l.curva([[x - 3.4, y + 2.3], [x, y + 0.6], [x + 3.7, y + 2.3]], 0.35, 0.35, met, z + 1.9, {}, 11); l.curva([[x - 1.9, y + 2.6], [x - 0.2, y + 4.6], [x + 1.8, y + 2.6]], 0.42, 0.42, tono(met, 0.12), z + 1.4, {}, 9); if (cr) l.curva([[x - 2, y + 1.6], [x - 3.6, y + 3.4], [x - 4.2, y + 2]], 0.6, 0.45, cr, z + 1.5, { textura: 'pelo' }, 7); break;
    case 'conico': c(-0.45, 0.9, 2.2, 0.4, 0.9, 2.1, met, z + 0.75); c(-0.2, 2.2, 1.35, -0.2, 3.9, 0.3, met, z + 0.8); c(-2.4, 0.7, 0.45, 2.6, 0.7, 0.45, laton, z + 1.5); if (cr) l.curva([[x - 0.2, y + 4], [x - 1.4, y + 5], [x - 2.6 - P.vuelo, y + 3.6]], 0.4, 0.55, cr, z + 0.9, { textura: 'pelo' }, 7); break;
    case 'cuernos': c(-0.5, 1.05, 2.25, 0.5, 1.05, 2.15, met, z + 0.75); c(-2.4, 0.8, 0.5, 2.6, 0.8, 0.5, laton, z + 1.5); l.curva([[x - 1.9, y + 1.6], [x - 3.8, y + 2], [x - 3.9, y + 4]], 0.75, 0.2, cr ?? '#efe4c8', z + 1.7, {}, 8); l.curva([[x + 1.9, y + 1.7], [x + 3.7, y + 2.1], [x + 3.7, y + 4.1]], 0.7, 0.2, tono(cr ?? '#efe4c8', -0.12), z + 0.4, {}, 8); break;
    case 'capucha': { l.curva([[x + 1.2, y + 2.2], [x - 1.2, y + 2.8], [x - 2.5, y + 0.2], [x - 1.6, y - 2.6]], 0.95, 1.35, met, z + 1.05, {}, 12); c(-0.6, 1.5, 1.75, 0.5, 1.7, 1.3, met, z + 0.9); c(-1.8, -2.6, 1.2, 1.2, -2.9, 0.85, met, z + 0.5); if (cr) linea(1.55, cr, -0.6, 2.7); break; }
    case 'pieles': { l.curva([[x + 2.1, y + 1.7], [x - 0.2, y + 2.9], [x - 2.5, y + 1], [x - 2, y - 2.2]], 0.95, 1, tono(met, 0.05), z + 1.3, { textura: 'pelo' }, 11); c(-0.7, 1.6, 1.8, 0.4, 1.7, 1.5, met, z + 0.9, { textura: 'pelo' }); l.curva([[x - 1.9, y - 2.4], [x + 0.4, y - 3.3], [x + 2, y - 2.6]], 0.85, 0.7, met, z + 0.7, { textura: 'pelo' }, 7); if (cr) for (const s of [-1.6, 1.1]) l.tri([x + s - 0.7, y + 2.6], [x + s + 0.7, y + 2.8], [x + s - 0.1, y + 4.4], cr, z + 1.4, 0.2); break; }
    case 'tricornio': case 'bicornio': c(-0.4, 1.6, 1.7, 0.4, 1.6, 1.6, met, z + 0.8); if (C === 'tricornio') { l.curva([[x - 3.5, y + 2.7], [x - 1, y + 1], [x + 3.7, y + 1.7]], 0.62, 0.55, met, z + 1.9, {}, 11); l.curva([[x - 3.5, y + 3.2], [x - 1, y + 1.55], [x + 3.7, y + 2.2]], 0.25, 0.25, cr ?? laton, z + 2.1, {}, 14); } else { l.curva([[x - 3.6, y + 1.6], [x, y + 4.4], [x + 3.7, y + 1.6]], 0.8, 0.8, met, z + 1.9, {}, 13); l.curva([[x - 3.4, y + 2.4], [x, y + 5], [x + 3.5, y + 2.4]], 0.28, 0.28, cr ?? laton, z + 2, {}, 15); l.px((p) => { p(x - 0.3, y + 3.2, cr ?? '#f0e8d8', 1.34, 1); }); } break;
    case 'chaco': c(-0.45, 1.6, 2, 0.4, 1.6, 1.9, met, z + 0.9); c(-0.45, 3.3, 1.75, 0.35, 3.3, 1.7, met, z + 0.9); c(0.4, 0.75, 0.4, 2.9, 0.6, 0.35, '#221a1a', z + 2); l.px((p) => { p(x - 2.3, y + 1.3, laton, 4.4, U); p(x + 0.5, y + 3, laton, 1.34, 1.34); p(x + 0.8, y + 2.7, tono(laton, 0.5), U, U); }); if (cr) c(0.8, 5, 0.65, 0.8, 5.9, 0.5, cr, z + 1.5, { textura: 'pelo' }); break;
    case 'gorra': c(-0.5, 1.55, 1.95, 0.4, 1.55, 1.85, met, z + 0.85); c(0.6, 0.95, 0.42, 3.1, 0.75, 0.36, osc, z + 2); linea(1.4, cr ?? laton, -2.3, 4.4); break;
    case 'boina': c(-1.6, 2.1, 1.25, 1.2, 2, 1.15, met, z + 1.2); c(-2.4, 1.5, 0.85, -1.2, 1.9, 1.1, met, z + 1.25); if (cr) l.px((p) => p(x + 0.8, y + 2.2, cr, U * 2, U * 2)); break;
    case 'ala': c(-0.5, 2, 1.6, 0.5, 2, 1.55, met, z + 0.9); c(-3.4, 1.25, 0.42, 3.7, 1.1, 0.42, met, z + 2); linea(1.95, cr ?? laton, -1.9, 3.9); if (cr) l.curva([[x - 1.4, y + 2.2], [x - 2.8, y + 4], [x - 4, y + 3.4]], 0.4, 0.3, cr, z + 1.6, { textura: 'pelo' }, 7); break;
    case 'panuelo': c(-0.6, 1.3, 2.05, 0.4, 1.4, 1.85, met, z + 0.95); l.curva([[x - 2.4, y + 0.8], [x - 3.4 - P.vuelo * 0.5, y], [x - 3.6 - P.vuelo, y - 1.4]], 0.6, 0.35, met, z + 0.9, {}, 6); linea(1.05, cr ?? tono(met, 0.4), -2.4, 4.7); break;
    case 'turbante': c(-1.2, 1.5, 1.45, 1, 1.9, 1.35, met, z + 1.1); c(-1, 2.6, 1.2, 1, 1.5, 1.25, tono(met, 0.06), z + 1.3); c(1, 1.7, 0.5, 1.05, 1.7, 0.5, cr ?? laton, z + 2.4); l.curva([[x - 2.2, y + 0.8], [x - 2.9, y - 0.8], [x - 2.7 - P.vuelo, y - 2.8]], 0.75, 0.5, met, z + 0.4, {}, 7); break;
    case 'corona': c(-2.3, 1.45, 0.6, 2.4, 1.45, 0.6, met, z + 1.6); for (const q of [-2.3, -0.9, 0.7, 2.2]) l.tri([x + q - 0.6, y + 1.7], [x + q + 0.6, y + 1.7], [x + q, y + 3.6], met, z + 1.7, 0.5); l.px((p) => { for (const q of [-1.4, 0.4, 1.8]) p(x + q, y + 1.6, cr ?? '#d8463a', U * 2, U * 2); }); break;
    case 'escafandra': c(-0.35, 0.2, 2.85, 0.35, 0.2, 2.8, met, z + 0.4); c(0.95, 0.1, 1.75, 1.15, 0.1, 1.75, piel, z + 1.7); l.px((p) => { for (const [a, b] of [[-0.9, 2.4], [-1.5, 1], [-1.5, -0.8], [-0.9, -2]]) p(x + a, y + b, laton, U * 2, U * 2); p(x + 0.1, y + 1.7, '#ffffff', U, U * 2); }); break;
    case 'felpudo': c(-0.5, 1.7, 2.05, 0.4, 1.7, 1.95, met, z + 0.9, { textura: 'pelo' }); c(-0.5, 3.8, 1.75, 0.3, 3.8, 1.65, met, z + 0.9, { textura: 'pelo' }); if (cr) c(-2.2, 3.4, 0.5, -2.3, 5, 0.4, cr, z + 0.8, { textura: 'pelo' }); break;
  }
}
function cabezaTopo(l: Lapiz, t: Traje, [x, y]: V2, P: Pose, piel: string) {
  const z = 1.25, C = t.casco; l.cap(x - 0.6, y, 2.35, x + 0.3, y - 0.2, 2.15, piel, z, { textura: 'pelo' }); l.cap(x + 0.6, y - 0.5, 1.6, x + 2.7, y - 1, 0.85, tono(piel, 0.12), z + 0.2); l.bola(x + 3.5, y - 1, 0.62, '#e89a9a', z + 0.7);
  for (const s of [-1.1, 0.7]) { l.curva([[x + s, y + 1.8], [x + s + 0.6, y + 4], [x + s + 2, y + 4.6]], 0.26, 0.22, '#2c1c14', z + (s < 0 ? 1 : -0.4), {}, 8); l.bola(x + s + 2.1, y + 4.6, 0.45, '#e8a23a', z + (s < 0 ? 1.1 : -0.3)); }
  if (C !== 'nada') { l.cap(x - 1, y + 1.2, 1.9, x + 0.2, y + 1.2, 1.7, t.metal, z + 0.6); l.cap(x - 2.6, y + 0.8, 0.42, x + 1.6, y + 0.8, 0.42, t.laton ?? '#e8a23a', z + 1.5); if (t.cresta) for (const q of [-2, -0.7, 0.6]) l.tri([x + q - 0.6, y + 2.2], [x + q + 0.6, y + 2.4], [x + q - 0.1, y + 4.2], t.cresta, z + 1, 0.5); }
  l.px((p) => { p(x + 0.8, y + 0.2, '#1a0e0a', 1, 1); p(x + 1.1, y + 0.2, P.cerrados ? '#1a0e0a' : '#ff4a30', U * 2, U * 2); if (!P.cerrados) p(x + 1.1, y + 0.2, '#ffd0a0'); p(x + 1.6, y - 1.7, '#3a1c18', 1.34, U); p(x + 2.4, y - 1.8, '#fff4e0', U, U * 2); for (const q of [0, 0.5]) p(x + 2.4, y - 0.9 - q, '#d8c8b0', 1.34, U / 1.5); });
  l.curva([[x - 1.6, y - 6], [x - 4, y - 7.2], [x - 5.4, y - 9.6]], 0.75, 0.25, tono(piel, -0.1), -2, {}, 8);
}
