// FIGURAS: arañas, cangrejos y demás patas largas: cuerpo bajo, ocho (o seis) patas con rodilla en alto que pisan por turnos.
import { tono } from '../criaturas';
import { Lapiz, conEscala, type V2 } from './lapiz';
import { pose, type Pose } from './poses';
import { zDe, U } from './bruto';
import type { Anim } from '../animar';
import type { Op } from '../cuerpos';

export interface QB { l: Lapiz; P: Pose; b: Bicho; /** abdomen y cabeza */ ab: V2; ca: V2; a: Anim; i: number; r: number }
/** Medidas en unidades: 16 = el ancho de punta a punta. */
export interface Bicho {
  ancho: number; Z?: number; piel: string; piel2?: string; pata: string; ojo: string; tex?: Op['textura']; abdomen?: number; cabeza?: number; /** pares de patas */ pares?: number; grosor?: number; /** altura del cuerpo */ y?: number; punta?: string;
  extra?: (q: QB) => void; cara?: (q: QB) => void; sinAbdomen?: boolean; vis?: [number, number]; W?: number; H?: number;
}
export function dibujarBicho(b: Bicho, a: Anim, i: number): HTMLCanvasElement {
  return conEscala(b.ancho / 16, b.Z ?? zDe(b.ancho), () => {
    const P = pose(a, i, 'punos'), muerto = a === 'muerte' && i >= 1, l = new Lapiz(b.W ?? 32, b.H ?? 19), g = b.grosor ?? 0.42, n = b.pares ?? 4, r = a === 'reposo' ? (i % 4 < 2 ? 0 : 1) : 0, f = a === 'andar' ? (i / 4) * Math.PI * 2 : 0;
    const av = a === 'ataque' ? [-1.2, 2.4, 2, 0.5][Math.min(3, Math.floor(i))] : a === 'herido' ? -1.2 : 0, y0 = (b.y ?? 4) - r * 0.25 - (muerto ? (b.y ?? 4) - 2 : 0), Ab = b.abdomen ?? 3, Ca = b.cabeza ?? 1.7, ab: V2 = [-2.6 + av * 0.6, y0 + 0.9], ca: V2 = [(b.sinAbdomen ? 0.6 : 1.6) + av, y0 + (a === 'ataque' && i < 1 ? 0.8 : 0)], o: Op = { textura: b.tex ?? 'liso', suave: 0.9 };
    for (const lej of [true, false]) for (let k = 0; k < n; k++) { const t = k / (n - 1), s = Math.sin(f + k * Math.PI * 0.5 + (lej ? Math.PI : 0)), O: V2 = [ca[0] - 1 + t * 1.6, ca[1]], fx = -6.2 + t * 13 + (a === 'andar' ? Math.cos(f + k * Math.PI * 0.5 + (lej ? Math.PI : 0)) * 0.9 : 0) + (lej ? 0.7 : 0), F: V2 = muerto ? [O[0] - 2 + t * 4.4, O[1] + 2.6 + (k % 2)] : [fx + (a === 'ataque' && k === n - 1 ? av * 0.9 : 0), 0.35 + (a === 'andar' ? Math.max(0, s) * 1.2 : 0) + (a === 'ataque' && k === n - 1 && i < 2 ? 2.4 : 0)], K: V2 = muerto ? [O[0] - 3 + t * 6.4, O[1] + 0.9] : [O[0] + (F[0] - O[0]) * 0.58, y0 + 2.6 - Math.abs(t - 0.5) * 1.2 + (lej ? 0.5 : 0)], c = lej ? tono(b.pata, -0.28) : b.pata, z = lej ? -2 : 1.8 - k * 0.06;
      l.cap(O[0], O[1], g * 1.25, K[0], K[1], g, c, z); l.cap(K[0], K[1], g, F[0], F[1], g * 0.42, b.punta && !lej ? b.punta : c, z); if (!lej) l.bola(K[0], K[1], g * 1.2, tono(b.pata, 0.12), z + 0.1); }
    if (!b.sinAbdomen) l.cap(ab[0] - Ab * 0.25, ab[1], Ab, ab[0] + Ab * 0.3, ab[1] - 0.2, Ab * 0.86, b.piel, 0.2, o);
    l.cap(ca[0] - Ca * 0.3, ca[1], Ca, ca[0] + Ca * 0.3, ca[1] - 0.1, Ca * 0.92, b.piel2 ?? b.piel, 0.5, o);
    const q: QB = { l, P, b, ab, ca, a, i, r: r || Math.sin(f) }; b.extra?.(q);
    if (b.cara) b.cara(q); else { for (const s of [0, 0.8]) l.curva([[ca[0] + Ca * 0.7 + s * 0.5, ca[1] - Ca * 0.5], [ca[0] + Ca * 1.25 + s * 0.5, ca[1] - Ca * 0.8], [ca[0] + Ca * 1.1 + s * 0.4, ca[1] - Ca * 1.6 - (P.grito ? 0.4 : 0)]], 0.36, 0.12, '#f0e4cc', 2.4 - s, {}, 6);
      l.px((p) => { for (const [x, y, w] of [[0.1, 0.55, 2], [0.75, 0.45, 2], [0.45, 0.95, 1.2], [1.05, 0.9, 1], [-0.2, 0.15, 1]] as const) { p(ca[0] + x * Ca * 0.85 - 0.1, ca[1] + y * Ca * 0.8 + 0.1, '#160a12', U * w + 0.2, U * w + 0.2); if (!P.cerrados) { p(ca[0] + x * Ca * 0.85, ca[1] + y * Ca * 0.8, b.ojo, U * w, U * w); p(ca[0] + x * Ca * 0.85, ca[1] + y * Ca * 0.8, '#fff4f0', U * 0.6, U * 0.6); } } }); }
    return l.acabar();
  });
}
