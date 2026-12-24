// FIGURAS: los saurios de las hordas (y los asaltadores): lagartos de guerra encorvados, con cola gruesa, hocico con dientes y equipo.
import { tono } from '../criaturas';
import { Lapiz, codo, type V2 } from './lapiz';
import { pose, type Pose } from './poses';
import { arma, armaSuelta, escudo, MANEJO, type Arma, type Escudo } from './armas';
import type { Anim } from '../animar';

export type Cresta = 'puas' | 'aleta' | 'cuernos' | 'gola' | 'cristales' | 'plumas' | 'llamas' | 'nada';
export type Equipo = 'taparrabos' | 'cuero' | 'hueso' | 'placas' | 'tunica' | 'arneses';
export interface TrajeSaurio {
  piel: string; vientre: string; ojo: string; cresta: Cresta; crestaCol?: string; /** corpulencia (1 = normal) */ cuerpo?: number; /** hocico: corto 0,8 … largo 1,3 */ morro?: number;
  equipo: Equipo; tela: string; metal?: string; casco?: 'craneo' | 'hierro' | 'venda' | 'corona' | 'gafas' | 'capucha'; pintura?: string; collar?: string; hombrera?: string; capa?: string; rayas?: boolean;
  arma: Arma; hoja?: string; luz?: string; escudo?: Escudo; escudoCol?: string; escudoBorde?: string; espalda?: 'escala' | 'tanque' | 'carcaj' | 'estandarte'; espaldaCol?: string; alas?: string;
  /** piezas propias (el Rey Saurio) */ extra?: (l: Lapiz, P: Pose, cad: V2, pec: V2, cab: V2) => void;
}
export const W = 42, H = 22;
const U = 1 / 3, HUESO = '#efe4c8';
export function dibujarSaurio(t: TrajeSaurio, a: Anim, i: number): HTMLCanvasElement {
  const P = pose(a, i, MANEJO[t.arma]), tumbado = P.giro !== 0, l = new Lapiz(W, H, P.giro, 0, 0, tumbado ? 6 : 0, tumbado ? 2.6 : 0);
  cuerpo(l, t, P, a, i); return l.acabar();
}
/** `sentado`: el jinete (sin patas ni cola: las pone la montura) */
export function cuerpo(l: Lapiz, t: TrajeSaurio, P: Pose, a: Anim, i: number, sentado = false) {
  const q = t.cuerpo ?? 1, C = t.piel, osc = tono(C, -0.22), V = t.vientre, met = t.metal ?? '#8a929e', esc = { textura: 'escama' as const, suave: 0.9 }, cr = t.crestaCol ?? tono(C, -0.3);
  const cad: V2 = [-0.9 - P.incl * 0.1, 5 - P.baja], pec: V2 = [cad[0] + 1.5 + P.incl * 0.8, 8.2 - P.baja * 1.05], cab: V2 = [pec[0] + 1.5 + P.cab[0] + P.incl * 0.3, pec[1] + 3.3 + P.cab[1]];
  const mece = a === 'andar' ? Math.sin((i / 4) * Math.PI * 2) * 0.9 : a === 'reposo' ? (i % 4 < 2 ? 0 : 0.35) : P.incl * -0.5;
  // ---- capa, alas y lo de la espalda
  if (t.capa) for (let k = 0; k < 3; k++) { const s = k - 1; l.curva([[pec[0] - 1.2 + s * 0.7, pec[1] + 0.6], [pec[0] - 2.6 + s * 0.8 - P.vuelo * 0.6, cad[1] + 0.8], [cad[0] - 2 + s * 1.1 - P.vuelo * 1.6, 1.8 + (k % 2) * 0.4]], 1.1, 1.1, k % 2 ? tono(t.capa, -0.12) : t.capa, -1.3 - k * 0.05, {}, 8); }
  if (t.alas) { const sube = a === 'andar' || a === 'reposo' ? (Math.floor(i * (a === 'andar' ? 2 : 1)) % 4 < 2 ? 1 : 0) : i >= 1 && i < 3 ? 0 : 1; for (const z of [-3, -2.2]) { const lej = z < -2.5, o: V2 = [pec[0] - 1 + (lej ? 1 : 0), pec[1] + 0.8], m: V2 = P.giro ? [o[0] - 0.8, o[1] - 4] : [o[0] - 2.6, o[1] + (sube ? 5.4 : 1.2)], col = lej ? tono(t.alas, -0.25) : t.alas, pt: V2[] = P.giro ? [[o[0] - 0.4, o[1] - 10], [o[0] + 2, o[1] - 8.4], [o[0] + 2.8, o[1] - 5]] : sube ? [[o[0] - 7.6, o[1] + 6.4], [o[0] - 8, o[1] + 2.4], [o[0] - 5.6, o[1] - 1]] : [[o[0] - 8, o[1] - 0.6], [o[0] - 7, o[1] - 3.6], [o[0] - 4.2, o[1] - 4.4]];
      let ant = m; pt.forEach((p, k) => { l.tri(o, k ? ant : m, p, tono(col, k % 2 ? -0.12 : 0), z, 0.3 - k * 0.15); l.curva([m, p], 0.36, 0.2, tono(C, -0.3), z + 0.1, {}, 6); ant = p; }); l.cap(o[0], o[1], 0.6, m[0], m[1], 0.45, osc, z + 0.15); } }
  if (t.espalda === 'escala') { for (const s of [-1, 0.9]) l.cap(pec[0] - 3.2 + s, 1, 0.36, pec[0] - 2.2 + s, 17, 0.36, '#a87a44', -2.4); for (let k = 0; k < 7; k++) l.cap(pec[0] - 4 + k * 0.13, 2.4 + k * 2.1, 0.28, pec[0] - 2.1 + k * 0.13, 2.4 + k * 2.1, 0.28, '#d0a262', -2.3); }
  if (t.espalda === 'tanque') { const c = t.espaldaCol ?? '#b06a30'; for (const s of [-1, 0.6]) l.cap(pec[0] - 2.8 + s, pec[1] - 2.6, 1.05, pec[0] - 2.6 + s, pec[1] + 1.2, 1.05, s < 0 ? c : tono(c, -0.14), -1.2 + (s > 0 ? 0.1 : 0)); l.cap(pec[0] - 3.4, pec[1] + 2.6, 0.4, pec[0] - 3.4, pec[1] + 3.6, 0.36, '#3c4048', -1.2); l.px((p) => p(pec[0] - 4.6, pec[1] - 0.4, '#e0b040', 2.9, U)); }
  if (t.espalda === 'estandarte') { const x = pec[0] - 2.8, c = t.espaldaCol ?? '#b8322e'; l.cap(x, pec[1] - 2, 0.32, x, 20, 0.32, '#6a4426', -2.2); const o = P.vuelo * 0.4; l.cuad([x - 0.3, 19.8], [x - 4.4, 19.4 + o], [x - 4, 15.6 + o], [x - 0.3, 15.8], c, -2.3, 0.3); l.px((p) => { p(x - 2.7, 18.4 + o * 0.5, HUESO, 1, 1); p(x - 2.7 + U, 17.4 + o * 0.5, HUESO, U, U * 2); }); }
  if (t.espalda === 'carcaj') { l.cap(pec[0] - 2.5, pec[1] - 1.4, 0.8, pec[0] - 3.2, pec[1] + 1.6, 0.9, '#7a5230', -0.9); l.px((p) => { for (const s of [-0.9, -0.1, 0.6]) p(pec[0] - 3.7 + s, pec[1] + 3.4, s < 0 ? '#c8d060' : HUESO, U * 2, 1); }); }
  // ---- cola
  if (!sentado && P.giro) l.curva([[cad[0] - 0.6, cad[1] - 0.2], [cad[0] - 1.2, cad[1] - 3], [cad[0] - 0.9, cad[1] - 6.5], [cad[0] - 0.2, cad[1] - 9.6]], 1.45 * q, 0.3, C, -0.9, esc, 13); // caído: la cola, tendida por el suelo
  else if (!sentado) l.curva([[cad[0] - 0.6, cad[1] - 0.2], [cad[0] - 3.2, cad[1] - 1.8], [cad[0] - 5.2, 1.2 + mece * 0.4], [cad[0] - 7.6, 2.8 + mece]], 1.55 * q, 0.3, C, -0.9, esc, 13);
  if (!sentado && !P.giro && (t.cresta === 'puas' || t.cresta === 'cristales')) for (let k = 0; k < 3; k++) { const x = cad[0] - 2 - k * 1.5, y = cad[1] - 0.2 - k * 1; l.tri([x - 0.5, y - 0.6], [x + 0.6, y - 0.2], [x - 0.7, y + 1], cr, -0.7, 0.4); }
  // ---- patas de lagarto: muslo gordo, corvejón atrás y garras
  const pata = (pie: V2, lejos: boolean) => {
    const c = lejos ? osc : C, z = lejos ? -1.5 : 0.3, A: V2 = [cad[0] + (lejos ? 0.9 : -0.2), cad[1] - 0.1], F: V2 = [pie[0] - 0.7, pie[1] + 0.55], K: V2 = codo(A, [F[0] - 0.5, F[1] + 1.7], 1.75, 1);
    l.cap(A[0], A[1], 1.6 * q, K[0], K[1], 1.12 * q, c, z, esc); l.cap(K[0], K[1], 1.05 * q, F[0] - 0.55, F[1] + 1.5, 0.74, c, z, esc); l.cap(F[0] - 0.55, F[1] + 1.5, 0.74, F[0], F[1], 0.62, c, z, esc); l.cap(F[0], F[1], 0.62, F[0] + 1.5, F[1] - 0.12, 0.5, c, z + 0.05);
    l.px((p) => { for (const g of [0.9, 1.45, 2]) p(F[0] + g, F[1] - 0.05, HUESO, U, U * 1.6); });
  };
  if (sentado) { l.cap(cad[0], cad[1], 1.35, cad[0] + 1.9, cad[1] - 1.5, 1.05, C, 1.4, esc); l.cap(cad[0] + 1.9, cad[1] - 1.5, 0.95, cad[0] + 1.2, cad[1] - 3.3, 0.6, C, 1.4, esc); l.cap(cad[0] + 1.2, cad[1] - 3.4, 0.55, cad[0] + 2.3, cad[1] - 3.5, 0.45, C, 1.5); }
  else { pata([P.pB[0], P.pB[1]], true); pata([P.pA[0] - 0.2, P.pA[1]], false); }
  // ---- brazos y arma
  const garra = (M: V2) => l.px((p) => { for (const g of [-0.3, 0.2]) p(M[0] + g, M[1] - 0.5, HUESO, U, U * 1.6); });
  const br = (S: V2, M: V2, z: number, lejos: boolean) => { const E = codo(S, M, 2.05, lejos ? 1 : -1), c = lejos ? osc : C; l.cap(S[0], S[1], 1.08 * q, E[0], E[1], 0.82, c, z, esc); l.cap(E[0], E[1], 0.82, M[0], M[1], 0.68, c, z, esc); l.bola(M[0], M[1], 0.82, c, z + 0.3); if (t.equipo === 'placas' || t.equipo === 'arneses') l.cap((E[0] + M[0]) / 2, (E[1] + M[1]) / 2, 0.98, M[0] * 0.8 + E[0] * 0.2, M[1] * 0.8 + E[1] * 0.2, 0.92, t.equipo === 'placas' ? met : '#6a4628', z + 0.2); };
  const mano: V2 = [P.mano[0] + ((a === 'andar' || a === 'reposo') && !P.dosManos && t.arma !== 'ninguna' ? 2.2 : 0.8), P.mano[1] + 0.1], PP = { ...P, mano }, dos = !!P.dosManos;
  if (!P.suelta) arma(l, t.arma, PP, t.hoja ?? '#b8bfc8', t.luz ?? '#e0b040'); else armaSuelta(l, t.arma, PP, t.hoja ?? '#b8bfc8', t.luz ?? '#e0b040');
  br([pec[0] + 1.5, pec[1] - 0.2], mano, dos ? 1.4 : -0.4, true); if (!P.suelta) { l.bola(mano[0], mano[1], 0.8, C, 3.9); garra(mano); }
  // ---- tronco, con la tripa clara de placas
  l.cap(cad[0], cad[1] + 0.3, 1.9 * q, pec[0], pec[1] - 0.2, 1.95 * q, C, 0.1, { ...esc, suave: 1.5 }); l.cap(cad[0] + 0.95, cad[1] + 0.5, 1.15 * q, pec[0] + 0.85, pec[1] - 0.6, 1.25 * q, V, 0.75);
  l.curva([[pec[0] + 0.1, pec[1] + 0.8], [pec[0] + 0.4, pec[1] + 2.2], [cab[0] - 0.6, cab[1] - 0.3]], 1.6 * q, 1.35, C, 0.2, esc, 8);
  l.px((p) => { if (t.equipo !== 'placas' && t.equipo !== 'tunica') for (let k = 0; k < 4; k++) { const f = k / 3, x = cad[0] + 0.9 + (pec[0] - cad[0]) * f, y = cad[1] + 0.4 + (pec[1] - cad[1] - 1) * f; p(x - 0.6, y, tono(V, -0.24), 1.67, U); } if (t.rayas) for (let k = 0; k < 3; k++) { const x = cad[0] - 1.5 + k * 0.75, y = cad[1] + 0.9 + k * 1.25; p(x, y, tono(C, -0.36), 1, U); p(x - U, y + U, tono(C, -0.36), U * 2, U); } });
  // ---- equipo
  const y0 = cad[1] + 0.2; if (t.equipo !== 'placas') { for (const s of [-1, 0, 1]) l.cap(cad[0] + s * 0.95, y0, 0.9, cad[0] + s * 1.2 - P.vuelo * 0.3, y0 - 2, 0.75, s ? t.tela : tono(t.tela, 0.06), 0.9); l.px((p) => { p(cad[0] - 2, y0 + 0.9, '#4a2c18', 4, U * 2); p(cad[0] + 0.5, y0 + 0.9, HUESO, U * 2, U * 2); }); }
  if (t.equipo === 'cuero' || t.equipo === 'arneses') l.px((p) => { for (let k = 0; k < 5; k++) p(pec[0] - 1.9 + k * 0.7, pec[1] + 1 - k * 0.8, '#5a3820', 1, U * 2); p(pec[0] - 0.1, pec[1] - 0.8, t.luz ?? '#e0b040', U * 2, U * 2); });
  if (t.equipo === 'hueso') { l.px((p) => { for (let k = 0; k < 3; k++) { p(pec[0] - 1.1, pec[1] + 0.6 - k * 1.1, HUESO, 2.67, U * 2); p(pec[0] - 1.1, pec[1] + 0.6 - k * 1.1 - U, tono(HUESO, -0.3), 2.67, U); } }); }
  if (t.equipo === 'placas') { l.cap(pec[0] - 0.2, pec[1] - 0.2, 2.1 * q, pec[0] + 0.5, pec[1] - 0.6, 2 * q, met, 0.7); l.cap(cad[0], cad[1] + 0.6, 2 * q, cad[0] + 0.5, cad[1] + 0.6, 1.9 * q, tono(met, -0.14), 0.6); for (const s of [-1, 0.2, 1.3]) l.cap(cad[0] + s, y0, 0.9, cad[0] + s * 1.2, y0 - 1.7, 0.8, s === 0.2 ? met : tono(met, -0.1), 0.8); l.px((p) => { for (const [x, y] of [[-1.4, 0.9], [1.3, 0.9], [-1.4, -1.4], [1.3, -1.4]]) p(pec[0] + x, pec[1] + y, tono(met, 0.5), U, U); p(pec[0] - 1.6, pec[1] - 1.9, tono(met, -0.5), 3.4, U); }); }
  if (t.equipo === 'tunica') { l.cap(pec[0] - 0.3, pec[1], 1.98 * q, cad[0] + 0.1, cad[1] + 0.8, 2 * q, t.tela, 0.6); for (const s of [-1, 0, 1]) l.cap(cad[0] + s * 0.9, y0 + 0.5, 1.15, cad[0] + s * 1.5 - P.vuelo * 0.5, 1.9, 1, s ? t.tela : tono(t.tela, 0.07), 0.85); l.px((p) => { p(pec[0] + 0.3, pec[1] + 1, t.luz ?? '#e0b040', U * 2, 5.4); }); }
  if (t.collar) l.px((p) => { for (let k = 0; k < 4; k++) { const x = pec[0] - 0.5 + k * 0.75, y = pec[1] + 1.5 - Math.sin((k / 3) * Math.PI) * 0.7; p(x, y, t.collar!, U, U * 2.5); p(x - U, y + U, '#4a2c18', 1, U); } });
  // ---- brazo de delante, hombrera y escudo
  const otra: V2 = t.escudo && !dos ? [P.otra[0] + 0.2, P.otra[1] + 0.4] : [P.otra[0] + (dos ? 0.8 : 0), P.otra[1]]; br([pec[0] - 1.35, pec[1] - 0.2], otra, 1.7, false); garra(otra);
  if (t.hombrera) { l.bola(pec[0] - 1.5, pec[1] + 0.2, 1.5, t.hombrera, 2.1); for (const [x, y] of [[-2.4, 1.2], [-1.4, 1.6]]) l.tri([pec[0] + x - 0.5, pec[1] + y - 0.4], [pec[0] + x + 0.5, pec[1] + y - 0.2], [pec[0] + x * 1.25, pec[1] + y + 1.3], HUESO, 3.6, 0.4); }
  if (t.escudo) escudo(l, t.escudo, dos ? [pec[0] - 2.6, pec[1] - 2.6] : [otra[0] - 0.2, otra[1]], t.escudoCol ?? '#8a5e34', t.escudoBorde ?? '#5a3a20');
  cabeza(l, t, cab, P, cr, met, osc); t.extra?.(l, P, cad, pec, cab);
}
function cabeza(l: Lapiz, t: TrajeSaurio, [x, y]: V2, P: Pose, cr: string, met: string, osc: string) {
  const C = t.piel, L = 3 * (t.morro ?? 1), z = 1.4, abre = P.grito ? 0.95 : 0.15, esc = { textura: 'escama' as const, suave: 0.8 };
  // cresta, por detrás del cráneo
  const alto = (k: number): V2 => { const h = Math.PI * (0.42 + k * 0.17); return [x - 0.2 + Math.cos(h) * 1.9, y + 0.3 + Math.sin(h) * 1.8]; };
  switch (t.cresta) {
    case 'puas': for (let k = 0; k < 5; k++) { const [a, b] = alto(k), [c, d] = alto(k + 0.9); l.tri([a, b - 0.4], [c, d - 0.4], [(a + c) / 2 - 0.7, (b + d) / 2 + 1.6 - k * 0.15], k % 2 ? tono(cr, 0.15) : cr, z - 0.4, 0.4); } break;
    case 'aleta': for (let k = 0; k < 5; k++) { const [a, b] = alto(k), [c, d] = alto(k + 1); l.tri([a, b - 0.5], [c, d - 0.5], [(a + c) / 2 - 1.2, (b + d) / 2 + 2.1 - k * 0.2], cr, z - 0.5, 0.5 - k * 0.15); } break;
    case 'cuernos': l.curva([[x - 0.9, y + 1.3], [x - 2.6, y + 2.6], [x - 3.2, y + 4.8]], 0.75, 0.2, HUESO, z + 0.9, {}, 8); l.curva([[x + 0.3, y + 1.6], [x - 0.6, y + 3.2], [x - 0.8, y + 5]], 0.65, 0.2, tono(HUESO, -0.15), z - 1.2, {}, 8); break;
    case 'gola': for (let k = 0; k < 6; k++) { const h = Math.PI * (0.45 + k * 0.17); l.tri([x - 0.6, y], [x - 0.6 + Math.cos(h) * 3.9, y + Math.sin(h) * 3.9], [x - 0.6 + Math.cos(h + 0.5) * 3.8, y + Math.sin(h + 0.5) * 3.8], k % 2 ? cr : tono(cr, 0.2), z - 1.2, 0.4 - k * 0.1); } break;
    case 'cristales': for (const [a, b, h] of [[-1.6, 1, 2.6], [-0.4, 1.7, 3.4], [0.7, 1.6, 2]] as const) { l.tri([x + a - 0.6, y + b - 0.4], [x + a, y + b - 0.3], [x + a - 0.4, y + b + h], tono(cr, 0.35), z - 0.3, 0.9); l.tri([x + a, y + b - 0.3], [x + a + 0.6, y + b - 0.4], [x + a - 0.4, y + b + h], cr, z - 0.3, 0); } break;
    case 'plumas': for (const [k, c] of [[0, cr], [1, tono(cr, 0.3)], [2, tono(cr, -0.2)]] as const) l.curva([[x - 0.5 - k * 0.5, y + 1.5 - k * 0.3], [x - 2 - k * 0.8, y + 4.2 - k * 0.9], [x - 4 - k * 0.6 - P.vuelo * 0.5, y + 4.8 - k * 1.5]], 0.45, 0.6, c, z - 0.6 - k * 0.1, {}, 9); break;
    case 'llamas': for (let k = 0; k < 4; k++) { const [a, b] = alto(k * 1.2); l.curva([[a, b - 0.3], [a - 0.4, b + 1], [a - 1.1 + (k % 2) * 0.6, b + 2.5]], 0.85, 0.15, k % 2 ? '#ffb030' : '#f06a20', z - 0.4 + (k % 2) * 0.1, {}, 6); } break;
    case 'nada': break;
  }
  // cráneo, hocico y mandíbula
  l.cap(x + 0.4, y - 0.9 - abre * 0.4, 1.1, x + L * 0.92, y - 1.35 - abre, 0.55, osc, z - 0.25, esc); if (P.grito) l.cap(x + 0.9, y - 0.75, 0.7, x + L * 0.8, y - 1, 0.45, '#8a2a30', z - 0.1);
  l.cap(x - 0.5, y + 0.1, 1.95, x + 0.6, y + 0.1, 1.7, C, z, esc); l.cap(x + 0.8, y - 0.1, 1.35, x + L, y - 0.35, 0.85, C, z + 0.15, esc); l.cap(x + 0.5, y + 1.15, 0.62, x + 1.5, y + 1, 0.42, tono(C, -0.12), z + 0.9);
  if (t.casco === 'craneo') { l.cap(x - 0.5, y + 0.9, 1.75, x + 0.8, y + 0.9, 1.45, HUESO, z + 0.7); l.cap(x + 1.2, y + 0.75, 0.8, x + L * 0.8, y + 0.45, 0.5, HUESO, z + 0.8); }
  if (t.casco === 'hierro') { l.cap(x - 0.6, y + 0.8, 1.85, x + 0.6, y + 0.8, 1.6, met, z + 0.7); l.cap(x - 2.2, y + 0.3, 0.42, x + 1.9, y + 0.5, 0.42, tono(met, -0.3), z + 1.5); l.tri([x - 0.5, y + 2.3], [x + 0.5, y + 2.3], [x - 0.2, y + 4], tono(met, 0.25), z + 0.8, 0.5); }
  if (t.casco === 'corona') { l.cap(x - 1.9, y + 1.3, 0.5, x + 1.3, y + 1.5, 0.5, '#e8b838', z + 1.4); for (const q of [-1.8, -0.5, 0.9]) l.tri([x + q - 0.6, y + 1.5], [x + q + 0.6, y + 1.6], [x + q - 0.2, y + 3.6], '#f2cc50', z + 1.5, 0.5); l.px((p) => { for (const q of [-1.2, 0.3]) p(x + q, y + 1.6, '#e0402e', U * 2, U * 2); }); }
  if (t.casco === 'capucha') { l.curva([[x + 1, y + 1.5], [x - 1.2, y + 2.2], [x - 2.3, y], [x - 1.4, y - 2.2]], 0.95, 1.25, t.tela, z + 1.2, {}, 10); }
  if (t.casco === 'venda') { l.cap(x - 1.9, y + 1.1, 0.5, x + 1.4, y + 1.3, 0.45, t.tela, z + 1.4); l.curva([[x - 2, y + 1], [x - 3.4, y + 0.6], [x - 4 - P.vuelo * 0.6, y - 0.9]], 0.5, 0.32, t.tela, z + 0.4, {}, 6); }
  l.px((p) => {
    const ex = x + 0.7, ey = y + 0.75; // ojo grande con pupila de rendija
    if (P.cerrados) p(ex, ey - U, '#20140e', 1, U);
    else { p(ex - U, ey + U, '#1a120c', 1.67, 1.34); p(ex, ey, t.ojo, U * 2, U * 2); p(ex + U * 2, ey, '#160c08', U, U * 2); p(ex, ey, '#fff8e0'); p(ex - U, ey + U, tono(C, -0.5), 1.67, U); }
    if (t.casco === 'gafas') { p(ex - 0.67, ey + U * 2, '#d0982e', 2, 2); p(ex - U, ey + U, '#8ae4f0', 1.34, 1.34); p(ex - U, ey + U, '#ffffff', U * 2, U); p(x - 2, ey, '#4a2c18', 2, U); }
    const by = y - 0.95; p(x + 0.9, by, tono(C, -0.55), L - 0.3, U); // boca y dientes
    for (let k = 0; k < 4; k++) { const dx = x + 1.3 + k * (L - 1) * 0.27; p(dx, by, '#fff6e0', U, U * (k % 2 ? 1 : 2)); if (P.grito) p(dx + U, by - 0.9 - abre * 0.4, '#fff6e0', U, U * 2); }
    p(x + L + 0.1, y + 0.2, '#20140e', U, U); // nariz
    if (t.pintura) { p(x + 1.7, y + 0.1, t.pintura, 1, U); p(x + 1.4, y + 0.1 - U, t.pintura, 1.34, U); p(x - 1.3, y + 0.1, t.pintura, 1, U); p(x - 1.3, y - 0.6, t.pintura, 1, U); }
  });
}
