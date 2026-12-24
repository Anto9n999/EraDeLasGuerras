// FIGURAS: monturas y sus jinetes (raptores, lagartos, caballos, osos y lobos), con la zancada de verdad.
import { tono } from '../criaturas';
import { Lapiz, ZF, codo, type V2 } from './lapiz';
import { pose, type Pose } from './poses';
import { MANEJO } from './armas';
import { cuerpo as persona, type Traje } from './humano';
import { pintar as bruto, type Bruto } from './bruto';
import { conEscala } from './lapiz';
import { cuerpo as saurio, type TrajeSaurio } from './saurio';
import type { Anim } from '../animar';

export interface Bicho { clase: 'raptor' | 'lagarto' | 'caballo' | 'oso' | 'lobo' | 'tricornio'; piel: string; vientre: string; ojo?: string; cresta?: string; rayas?: boolean; /** gualdrapa o silla */ silla?: string; borde?: string; /** testera de metal */ testera?: string; /** cuernos curvos (cabras y carneros), en las monturas de casco */ cuernos?: string; lana?: boolean }
export interface TrajeMontado { bicho: Bicho; jinete?: Traje; saurio?: TrajeSaurio; bruto?: Bruto; /** tamaño (1 = caballo) */ escala?: number }
export const WM = 50, HM = 29;
const U = 1 / 3, G = '#efe4c8';
export interface Paso { dy: number; dx: number; cab: V2; boca: boolean; pies: V2[]; cola: number; ko: boolean; cierra: boolean }
export function paso(a: Anim, i: number, bipedo: boolean): Paso {
  const q: Paso = { dy: 0, dx: 0, cab: [0, 0], boca: false, pies: bipedo ? [[-0.9, 0], [1.1, 0]] : [[-4.3, 0], [-3, 0], [3.2, 0], [4.4, 0]], cola: 0, ko: false, cierra: false };
  if (a === 'andar') {
    const f = ((Math.floor(i * 2) % 8) / 8) * Math.PI * 2, pie = (x: number, g: number, z: number): V2 => [x + Math.cos(f + g) * z, Math.max(0, -Math.sin(f + g)) * 1.9];
    q.pies = bipedo ? [pie(-0.4, 0, 3.1), pie(0.4, Math.PI, 3.1)] : [pie(-3.9, 0, 2.2), pie(-3.2, Math.PI, 2.2), pie(3.3, Math.PI * 1.1, 2.2), pie(4, Math.PI * 0.1, 2.2)];
    q.dy = -0.45 * Math.cos(f) ** 2 + 0.2; q.cola = Math.sin(f) * 0.9; q.cab = [0.3, -0.35 * Math.cos(f)];
  } else if (a === 'reposo') { const r = i % 4 < 2 ? 0 : -0.34; q.dy = r; q.cola = i % 4 === 1 || i % 4 === 2 ? 0.5 : 0; }
  else if (a === 'herido') { q.dx = -1.2; q.dy = -0.4; q.cab = [-0.9, 0.9]; q.boca = true; q.cierra = true; }
  else if (a === 'muerte') { if (i < 1) { q.dx = -0.8; q.dy = -0.9; q.cab = [-0.6, 0.6]; q.boca = true; } else { q.ko = i >= 2; q.dy = i >= 2 ? -4 : -2.4; q.cab = i >= 2 ? [1, -5] : [0.4, -1.6]; q.pies = bipedo ? [[-3.2, 0], [3.4, 0]] : [[-6, 0], [-5, 0], [5.4, 0], [6.4, 0]]; } q.cierra = i >= 1; }
  else { const e = Math.floor(i); if (e === 0) { q.dx = -1; q.dy = -0.7; q.cab = [-1, 0.6]; } else if (e < 3) { q.dx = 1.6; q.cab = [1.3, -0.9]; q.boca = true; q.pies = bipedo ? [[-3, 0], [2.6, 0]] : [[-5, 0], [-4.2, 0], [4.4, 0.4], [5.6, 0]]; } else q.dx = 0.6; }
  return q;
}
export const dibujarMontado = (t: TrajeMontado, a: Anim, i: number) => conEscala(t.escala ?? 1, ZF, () => montar(t, a, i));
function montar(t: TrajeMontado, a: Anim, i: number): HTMLCanvasElement {
  const l = new Lapiz(WM, HM), b = t.bicho, bip = b.clase === 'raptor', S = paso(a, i, bip); (bip ? raptor : cuadrupedo)(l, b, S);
  if ((t.jinete || t.saurio || t.bruto) && !S.ko) {
    const mj = MANEJO[(t.jinete ?? t.saurio ?? t.bruto!).arma], P0 = pose(a === 'andar' ? 'reposo' : a, a === 'andar' ? 0 : a === 'muerte' ? 0 : i, mj), P: Pose = { ...P0, baja: 0, incl: P0.incl * 0.55 + (a === 'andar' ? 0.35 : 0), vuelo: a === 'andar' ? 1.1 : P0.vuelo };
    l.dx = (bip ? -1.1 : -0.6) + S.dx; l.dy = (bip ? 4.6 : b.clase === 'caballo' ? 5.1 : 4.9) + S.dy; l.capa = 8; if (t.jinete) persona(l, t.jinete, P, true); else if (t.bruto) bruto(l, t.bruto, P, a, i); else saurio(l, t.saurio!, P, a, i, true); l.capa = 0;
  }
  return l.acabar();
}
const patas = (l: Lapiz, A: V2, F: V2, c: string, z: number, r: number, atras: number, garra: boolean) => {
  const K = codo(A, [F[0] - (atras > 0 ? 0.6 : 0), F[1] + 1.9], Math.max(1.7, Math.hypot(A[0] - F[0], A[1] - F[1] - 1.9) * 0.55), atras); l.cap(A[0], A[1], r, K[0], K[1], r * 0.68, c, z); l.cap(K[0], K[1], r * 0.62, F[0] - (atras > 0 ? 0.6 : 0), F[1] + 1.9, 0.66, c, z); l.cap(F[0] - (atras > 0 ? 0.6 : 0), F[1] + 1.9, 0.66, F[0], F[1] + 0.62, 0.62, c, z);
  if (garra) { l.cap(F[0], F[1] + 0.6, 0.62, F[0] + 1.4, F[1] + 0.48, 0.5, c, z + 0.05); l.px((p) => { for (const g of [0.8, 1.3, 1.8]) p(F[0] + g, F[1] + 0.55, G, U, U * 2); }); } else l.cap(F[0], F[1] + 0.62, 0.72, F[0] + 0.45, F[1] + 0.52, 0.72, '#3a2c26', z + 0.05);
};
const ojo = (l: Lapiz, x: number, y: number, c: string, cierra: boolean, C: string) => l.px((p) => { if (cierra) { p(x, y - U, '#1a120c', 1, U); return; } p(x - U, y + U, '#1a120c', 1.67, 1.34); p(x, y, c, U * 2, U * 2); p(x + U * 2, y, '#140a08', U, U * 2); p(x, y, '#fff8e0'); p(x - U, y + U, tono(C, -0.5), 1.67, U); });
function raptor(l: Lapiz, b: Bicho, S: Paso) {
  const C = b.piel, o = tono(C, -0.24), V = b.vientre, esc = { textura: 'escama' as const, suave: 1 }, X = S.dx, Y = S.dy, cad: V2 = [-1.6 + X, 6.6 + Y], pec: V2 = [2.4 + X, 7.3 + Y], cab: V2 = [5.4 + X + S.cab[0], 11.6 + Y + S.cab[1]], cr = b.cresta ?? tono(C, -0.35);
  l.curva([[cad[0], cad[1] + 0.3], [-5.4 + X, 6.9 + Y], [-9 + X, 7.4 + Y + S.cola], [-12.6 + X, 8.6 + Y + S.cola * 1.8]], 1.9, 0.3, C, -0.4, esc, 14);
  patas(l, [cad[0] + 1, cad[1] - 0.4], S.pies[1], o, -1.6, 1.75, 1, true);
  l.cap(cad[0], cad[1], 2.35, pec[0], pec[1] - 0.1, 2.1, C, 0, { ...esc, suave: 1.6 }); l.cap(cad[0] + 0.4, cad[1] - 1.1, 1.35, pec[0] + 0.3, pec[1] - 0.9, 1.35, V, 0.7);
  l.curva([[pec[0] + 0.4, pec[1] + 0.4], [4.6 + X + S.cab[0] * 0.4, 8.8 + Y + S.cab[1] * 0.4], [cab[0] - 0.7, cab[1] - 0.4]], 1.85, 1.35, C, 0.1, esc, 9);
  patas(l, [cad[0] + 0.1, cad[1] - 0.2], S.pies[0], C, 1.1, 2, 1, true);
  l.cap(pec[0] + 1.1, pec[1] - 0.9, 0.75, pec[0] + 2.6, pec[1] - 2.2, 0.55, C, 1.3); l.cap(pec[0] + 2.6, pec[1] - 2.2, 0.5, pec[0] + 3.6, pec[1] - 1.7, 0.4, C, 1.3); l.px((p) => { p(pec[0] + 3.7, pec[1] - 1.5, G, U, U * 2); p(pec[0] + 3.7, pec[1] - 2.1, G, U, U * 2); });
  // cabeza larga con dientes
  const [x, y] = cab, ab = S.boca ? 1 : 0.2; l.cap(x + 0.2, y - 0.8 - ab * 0.4, 1, x + 3.6, y - 1.3 - ab, 0.5, o, 0.9, esc); if (S.boca) l.cap(x + 1, y - 0.7, 0.6, x + 3.2, y - 1.1, 0.4, '#8a2a30', 1);
  l.cap(x - 0.4, y + 0.1, 1.75, x + 0.6, y + 0.1, 1.5, C, 1.2, esc); l.cap(x + 0.8, y, 1.2, x + 3.9, y - 0.35, 0.78, C, 1.3, esc); l.cap(x + 0.6, y + 1.1, 0.55, x + 1.5, y + 0.95, 0.4, tono(C, -0.14), 2);
  if (b.testera) l.cap(x + 0.2, y + 0.9, 1, x + 3, y + 0.45, 0.6, b.testera, 1.9);
  for (let k = 0; k < 6; k++) { const f = k / 5, q: V2 = f < 0.5 ? [x - 1.4 - f * 1.2, y + 1.5 - f * 3] : [pec[0] + 1.2 - (f - 0.5) * 3, pec[1] + 3.2 - (f - 0.5) * 2.6]; l.tri([q[0] - 0.6, q[1] - 0.7], [q[0] + 0.6, q[1] - 0.2], [q[0] - 1.1, q[1] + 1.5 - f * 0.4], k % 2 ? tono(cr, 0.15) : cr, -0.2, 0.4); }
  ojo(l, x + 0.7, y + 0.7, b.ojo ?? '#ffb040', S.cierra, C);
  l.px((p) => { p(x + 1, y - 0.85, tono(C, -0.55), 3.3, U); for (let k = 0; k < 5; k++) p(x + 1.4 + k * 0.65, y - 0.85, '#fff6e0', U, k % 2 ? U : U * 2); p(x + 4.1, y + 0.1, '#1a120c'); if (b.rayas) for (let k = 0; k < (b.silla ? 2 : 5); k++) { const a = cad[0] - 3 + k * 1.5, h = cad[1] + 2.1 - (k < 2 ? 0.7 - k * 0.3 : 0); p(a, h, tono(C, -0.4), U * 2, 1.34); p(a + U, h - 1.2, tono(C, -0.4), U, U * 2); } });
  silla(l, b, X, 8.6 + Y, 1.9, -0.9);
}
function silla(l: Lapiz, b: Bicho, X: number, y: number, r: number, x0: number) {
  if (!b.silla) return; for (const k of [-1, 0, 1]) l.cap(x0 + k * 1.1 + X, y + 0.1, r * 0.62, x0 + k * 1.25 + X, y - 3, 0.95, k ? b.silla : tono(b.silla, 0.05), 2.3); l.cap(x0 - 1.7 + X, y - 3.6, 0.42, x0 + 1.7 + X, y - 3.6, 0.42, b.borde ?? '#e0b040', 3.2);
}
function cuadrupedo(l: Lapiz, b: Bicho, S: Paso) {
  const C = b.piel, o = tono(C, -0.24), V = b.vientre, K = b.clase, pelo = K === 'oso' || K === 'lobo', liso = K === 'caballo', tex = { textura: b.lana ? 'lana' as const : pelo ? 'pelo' as const : liso ? 'liso' as const : 'escama' as const, suave: 1.4 }, X = S.dx, Y = S.dy, g = !liso, r = K === 'oso' ? 3 : K === 'tricornio' ? 3 : 2.45, cr = b.cresta ?? tono(C, -0.4);
  const gr: V2 = [-3.4 + X, 7.4 + Y], ho: V2 = [3 + X, (K === 'oso' ? 7.6 : 7.7) + Y], z = 1.2, p1 = K === 'oso' ? 1.75 : liso ? 1.45 : 1.55;
  if (liso) l.curva([[gr[0] - 1.8, gr[1] + 1.2], [-7.4 + X, 7.4 + Y], [-7.6 + X + S.cola, 2.8 + Y]], 0.8, 0.9, cr, -0.4, { textura: 'pelo' }, 9); else if (K === 'lobo') l.curva([[gr[0] - 1.6, gr[1] + 0.8], [-7.6 + X, 7.6 + Y], [-10 + X, 9 + Y + S.cola]], 0.9, 1.1, C, -0.4, tex, 9); else if (K !== 'oso') l.curva([[gr[0] - 1, gr[1] + 0.2], [-7.6 + X, 6 + Y], [-12.4 + X, 4.4 + Y + S.cola]], 1.7, 0.3, C, -0.4, tex, 12);
  patas(l, [gr[0] + 0.9, gr[1] - 0.8], S.pies[1], o, -1.7, p1, 1, g); patas(l, [ho[0] + 0.7, ho[1] - 1], S.pies[3], o, -1.7, p1 * 0.92, -0.35, g);
  l.cap(gr[0], gr[1], r, ho[0], ho[1], r * 1.02, C, 0, tex); l.cap(gr[0] + 0.6, gr[1] - r * 0.55, r * 0.55, ho[0], ho[1] - r * 0.5, r * 0.58, V, 0.6, tex);
  patas(l, [gr[0] - 0.1, gr[1] - 0.4], S.pies[0], C, 1.2, p1 * 1.15, 1, g); patas(l, [ho[0] + 0.1, ho[1] - 0.8], S.pies[2], C, 1.2, p1, -0.35, g);
  const alto = liso ? 12.6 : K === 'lobo' ? 11 : K === 'oso' ? 9.8 : K === 'tricornio' ? 8.6 : 9.2, c: V2 = [(liso ? 6.8 : K === 'oso' ? 6.6 : 7.4) + X + S.cab[0], S.ko ? 2.4 : alto + Y + S.cab[1]], [x, y] = c, ab = S.boca ? 0.8 : 0.1;
  l.curva([[ho[0] + 0.6, ho[1] + 0.4], [(ho[0] + x) / 2 + 0.3, (ho[1] + y) / 2 + 0.2], [x - 0.5, y - 0.3]], r * 0.88, liso ? 1.15 : 1.6, C, 0.3, tex, 9);
  if (liso) { // caballo: cabeza larga, crin y orejas
    for (let k = 0; k < 7; k++) { const f = k / 6; l.bola(x - 1 - f * 2.7, y + 1.5 - f * 3.4, 0.85, k % 2 ? cr : tono(cr, 0.12), 0.9, { textura: 'pelo' }); }
    l.cap(x, y, 1.5, x + 2.9, y - 2, 0.95, C, z); l.cap(x + 2.7, y - 1.9, 1, x + 3.3, y - 2.5, 0.85, tono(C, -0.14), z + 0.2); for (const q of [-0.3, 0.6]) l.tri([x + q - 0.5, y + 1.1], [x + q + 0.5, y + 1.1], [x + q + 0.1, y + 2.9], q > 0 ? o : C, z + (q > 0 ? -0.3 : 0.6), 0.3);
    if (b.cuernos) for (const s of [0, 1]) l.curva([[x + 0.2 - s * 0.5, y + 1.1], [x - 0.4, y + 3.8], [x - 2.8, y + 4], [x - 3.2, y + 1.8]], 0.72, 0.15, s ? tono(b.cuernos, -0.2) : b.cuernos, z + (s ? -0.7 : 1.4), {}, 12);
    if (b.cuernos) l.curva([[x + 2.4, y - 2.8], [x + 2.2, y - 4], [x + 1.6, y - 4.8]], 0.5, 0.12, cr, z + 0.3, { textura: 'pelo' }, 6);
    if (b.testera) { l.cap(x + 0.5, y + 0.7, 0.85, x + 2.9, y - 1, 0.65, b.testera, z + 1.1); l.tri([x + 0.6, y + 1.3], [x + 1.4, y + 1], [x + 1.7, y + 3], b.testera, z + 1.2, 0.5); }
    ojo(l, x + 0.6, y + 0.2, b.ojo ?? '#4a2c18', S.cierra, C); l.px((p) => { p(x + 3.5, y - 2, '#1a120c', U, U); p(x + 2.4, y - 2.7, '#1a120c', 1.34, U); p(x + 1.5, y + 0.2, '#6a3a20', U, 2); p(x - 1, y - 1.2, '#6a3a20', 2.6, U); });
  } else if (pelo) { const os = K === 'oso';
    l.cap(x - 0.3, y, os ? 2.35 : 1.9, x + 0.5, y, os ? 2.2 : 1.7, C, z, tex); l.cap(x + 1, y - 0.7 - ab, 0.9, x + (os ? 2.8 : 3.6), y - 1.2 - ab, 0.55, o, z + 0.1); l.cap(x + 1, y - 0.4, os ? 1.35 : 1.05, x + (os ? 2.7 : 3.7), y - 0.7, os ? 1 : 0.62, tono(C, 0.12), z + 0.4, tex);
    for (const q of os ? [-1.4, 1] : [-1, 0.5]) if (os) l.bola(x + q, y + 2, 0.85, q > 0 ? o : C, z + (q > 0 ? -0.6 : 0.6)); else l.tri([x + q - 0.8, y + 1.2], [x + q + 0.7, y + 1.4], [x + q - 0.1, y + 3.7], q > 0 ? o : C, z + (q > 0 ? -0.4 : 0.6), 0.3);
    const n = x + (os ? 3.4 : 4.1); l.bola(n, y - 0.35, 0.5, '#2a2024', z + 1.4); ojo(l, x + 0.8, y + 0.8, b.ojo ?? '#ffb040', S.cierra, C); l.px((p) => { p(x + 1.4, y - 1.25, '#2a1814', (os ? 1.9 : 2.6), U); for (const q of [1.8, os ? 2.7 : 3.3]) p(x + q, y - 1.3, '#fffaf0', U, U * 2); });
    if (b.testera) l.cap(x - 0.2, y + 1.5, 1.1, x + 1.2, y + 0.9, 0.7, b.testera, z + 1.4);
  } else { const tr = K === 'tricornio'; // lagarto de silla y tricornio de carga
    if (tr) { for (let k = 0; k < 7; k++) { const h = Math.PI * (0.3 + k * 0.14); l.tri([x - 0.6, y - 0.2], [x - 0.6 + Math.cos(h) * 4.2, y + Math.sin(h) * 4.2], [x - 0.6 + Math.cos(h + 0.46) * 4.1, y + Math.sin(h + 0.46) * 4.1], k % 2 ? cr : tono(cr, 0.18), z - 0.8, 0.35 - k * 0.08); } }
    l.cap(x + 0.4, y - 1 - ab * 0.4, 1, x + 3.2, y - 1.4 - ab, 0.6, o, z - 0.1, tex); l.cap(x - 0.3, y, tr ? 2 : 1.75, x + 0.7, y - 0.1, 1.6, C, z, tex); l.cap(x + 0.8, y - 0.2, 1.3, x + 3.4, y - 0.6, 0.85, C, z + 0.1, tex);
    if (tr) { l.curva([[x + 0.4, y + 1.2], [x + 2.4, y + 2.2], [x + 4.6, y + 2.4]], 0.65, 0.2, G, z + 1.4, {}, 8); l.curva([[x + 1.2, y + 1.2], [x + 3.2, y + 3], [x + 5, y + 3.6]], 0.55, 0.2, tono(G, -0.15), z - 0.8, {}, 8); l.tri([x + 2.9, y + 0.2], [x + 4, y - 0.1], [x + 4.2, y + 1.7], G, z + 1.2, 0.3); }
    else for (let k = 0; k < 4; k++) l.tri([x - 0.6 - k * 1.1, y + 1.2 - k * 0.35], [x + 0.5 - k * 1.1, y + 1.4 - k * 0.35], [x - 0.8 - k * 1.1, y + 3 - k * 0.45], cr, z - 0.6, 0.4);
    ojo(l, x + 0.7, y + 0.6, b.ojo ?? '#ffb040', S.cierra, C); l.px((p) => { p(x + 1.1, y - 1, tono(C, -0.55), 2.9, U); p(x + 3.8, y - 0.2, '#1a120c'); if (b.rayas) for (let k = 0; k < (b.silla ? 1 : 5); k++) p(gr[0] - 1 + k * 1.7, gr[1] + r - 0.6, tono(C, -0.4), U * 2, 1.6); });
  }
  silla(l, b, X, (K === 'oso' ? 10 : 9.7) + Y, 2.2, -0.4);
}
