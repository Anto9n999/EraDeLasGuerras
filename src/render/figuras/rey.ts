// FIGURAS: EL REY, a pie y montado, de frente, de espaldas y de lado, con lo que elige el jugador (piel, pelo, barba, ojos, marca, complemento, corona),
// la ropa de su era, la señal de su clase, la armadura que lleva puesta y su arma de verdad en la mano, en la pose que toca.
// Mismas medidas que los demás (figuras/lapiz.ts): 16 unidades de alto, la Y hacia arriba; aquí el suelo queda 6 unidades por encima del borde de abajo.
import { tono } from '../criaturas';
import { armaEjeEn, picoEn, pixelar, type ColArma } from '../iconosArmas';
import { claseArmadura } from '../reyEquipo';
import type { Op } from '../cuerpos';
import { hereda, marcar, densidad } from '../hd';
import type { PielRey } from '../sprites';
import { Lapiz, ZF, codo, conEscala, type Px, type V2 } from './lapiz';
import { pose, type Manejo } from './poses';

/** F de frente, E de espaldas, L de lado (mirando a la derecha; hacia la izquierda es el mismo, reflejado) */
export type Vista = 'F' | 'E' | 'L';
export type AnimRey = 'reposo' | 'andar' | 'ataque' | 'reves' | 'guardia' | 'atras';
export interface ReyFig {
  piel: string; pelo: string; ojos: string; peinado: string; barba: string; marca?: string; complemento?: string;
  ropa: string; ropa2: string; cuello: string; hebilla: string; capa: string; metal: string; metal2: string;
  /** qué lleva en la cabeza según su rango */ tocado: string; era: number; clase?: string | null;
  armadura?: { tipo: string; M: string; L: string } | null;
  /** lo que lleva en la mano (null = nada) */ arma?: { tipo: string; col: ColArma } | null; sentado?: boolean; /** 1 = un soldado */ talla?: number; /** las dos reliquias que cambian la figura entera */ unico?: 'nadie' | 'vacia' | null; /** el ratón de la armadura vacía, asomado */ raton?: boolean;
}
interface P2 { baja: number; incl: number; pA: V2; pB: V2; mano: V2; ang: number; otra: V2; dos: boolean; corto: number; detras: boolean; vuelo: number; grito: boolean; aire: number }
const G = Math.PI / 180, W = 50, H = 38, SUELO = 6, /** montado, sitio de más por debajo para las armas largas */ BAJO = 7;

// ---------------- cómo se agarra cada arma: manera de usarla, punto del eje por donde se coge, tamaño ----------------
type Agarre = [mj: Manejo, gx: number, gy: number, esc: number, doble?: boolean];
const AG: Record<string, Agarre> = {
  daga: ['filo', 0, 13, 0.95], rompeespadas: ['filo', 0, 14, 0.95], cuchillas: ['punos', 0, 13, 0.82, true], garras: ['punos', 0, 10, 0.5, true], tonfas: ['punos', 0, 4, 0.62, true], mandoble: ['mazo', 0, 15, 1.08],
  hacha: ['mazo', 0, 12, 0.95], hacha_batalla: ['mazo', 0, 12, 1], hacha_doble: ['mazo', 0, 12, 1], hacha_arrojadiza: ['mazo', 0, 11, 0.95], maza: ['mazo', 0, 12, 0.95], maza_armas: ['mazo', 0, 13, 0.95], maza_estrella: ['mazo', 0, 13, 0.92], martillo: ['mazo', 0, 12, 0.98], martillo_pesado: ['mazo', 0, 13, 0.98], martillo_vapor: ['mazo', 0, 13, 0.95], mangual: ['mazo', 0, 14, 0.95], kusarigama: ['mazo', 0, 14, 0.9], hoz_guerra: ['mazo', 0, 13, 0.98], sierra_vapor: ['mazo', 0, 14, 0.9],
  bisarma: ['asta', 0, 6, 1.1], alabarda: ['asta', 0, 6, 1.1], lanza: ['asta', 0, 7, 1.1], pica: ['asta', 0, 7, 1.18], partesana: ['asta', 0, 6, 1.1], lanza_ignea: ['asta', 0, 6, 1.08], tridente: ['asta', 0, 6, 1.06], lanza_justa: ['asta', 0, 14, 1.05], guadana: ['mazo', 0, 8, 1.06], baston_guerra: ['asta', 0, 4, 1.05], jabalinas: ['asta', 0, 5, 1],
  arco: ['arco', 5.5, 0, 0.88], arco_largo: ['arco', 6.5, 0, 0.9], arco_compuesto: ['arco', 5.5, 0, 0.88],
  ballesta: ['fuego', 0, 6, 0.86], ballesta_repeticion: ['fuego', 0, 6, 0.88], mosquete: ['fuego', 0.5, 7, 0.95], mosquete_largo: ['fuego', 0.5, 7, 0.98], trabuco: ['fuego', 0.5, 7, 0.95], canon_mano: ['fuego', 0, 7, 0.8], canon_vapor: ['fuego', 0, 8, 0.82], canon_vapor_metralla: ['fuego', 0, 8, 0.85], canon_vapor_rotativo: ['fuego', 0, 8, 0.82], lanzallamas: ['fuego', 0, 6, 0.92], arpon_vapor: ['fuego', 0, 8, 0.92],
  pistola_eter: ['punos', 4, 9, 0.72], pistola_vapor: ['punos', 4, 9, 0.72], boomerang: ['tiro', 11, 7, 0.5], chakram: ['tiro', 0, 11, 0.55], abanico_guerra: ['tiro', 0, 11, 0.6], honda_guerra: ['tiro', 0, -14, 0.6], latigo: ['mazo', 0, 17, 0.9],
  vara_eter: ['vara', 0, 7, 1], vara_escarcha: ['vara', 0, 7, 1], vara_vacio: ['vara', 0, 7, 1], vara_tormenta: ['vara', 0, 7, 1], vara_luz: ['vara', 0, 7, 1], pico: ['mazo', 0, 12, 0.95],
};
const agarre = (t?: string): Agarre => (t ? AG[t] ?? ['filo', 0, 16, 0.94] : ['punos', 0, 0, 1]);

// ---------------- poses de frente y de espaldas (la mano del arma, al lado positivo; de frente se refleja) ----------------
type Fr = [mano: V2, ang: number, otra: V2, corto?: number, detras?: boolean, dos?: boolean, baja?: number];
const RF: Record<Manejo, Fr> = { asta: [[3.7, 5.7], 3, [-3, 4.7]], filo: [[3.4, 4.7], 20, [-3, 4.7]], mazo: [[3.5, 4.8], 14, [-3, 4.7]], fuego: [[2, 5], -46, [-1.6, 6.6], 0.95, false, true], arco: [[3.6, 5.7], 4, [-3, 4.7]], tiro: [[3.3, 4.9], 10, [-3, 4.7]], vara: [[3.7, 5.7], 3, [-3, 4.7]], punos: [[3.1, 4.8], 24, [-3.1, 4.8]] };
const AF: Record<Manejo, Fr[]> = {
  filo: [[[3.2, 10.6], -30, [-3.2, 5.4], 1, false, false, 0.2], [[1.4, 5.8], 156, [-3.4, 5.6], 0.8, false, false, 0.7], [[-1, 5.2], 218, [-3.4, 5.4], 0.8, false, false, 0.7], [[3, 4.8], 58, [-3, 4.8]]],
  mazo: [[[1.6, 11.6], -24, [0.2, 10.4], 1, false, true, 0], [[0.6, 6.6], 176, [-0.6, 7.6], 0.72, false, true, 0.8], [[0.2, 4.6], 184, [-0.8, 5.8], 0.62, false, true, 1.2], [[3.2, 4.9], 40, [-2.8, 4.9], 1, false, false, 0.3]],
  asta: [[[2, 7.4], 172, [-0.2, 6.6], 0.45, false, true, 0.4], [[1, 5.4], 178, [-0.4, 6.4], 0.72, false, true, 0.7], [[1, 5.6], 178, [-0.4, 6.4], 0.68, false, true, 0.7], [[3.2, 5.6], 24, [-2.8, 5]]],
  fuego: [[[0.6, 6.9], 176, [-0.6, 6], 0.42, false, true, 0.3], [[0.6, 7.5], 172, [-0.6, 6.6], 0.36, false, true, 0.1], [[0.6, 7.2], 174, [-0.6, 6.2], 0.4, false, true, 0.2], [[1.6, 5.6], -40, [-1.4, 6.6], 0.95, false, true]],
  arco: [[[1.2, 7], 6, [-0.9, 7.4], 1, false, true, 0.2], [[1.4, 7], 6, [-2.6, 8], 1, false, false, 0.2], [[1.6, 6.8], 6, [-2.8, 7.4], 1, false, false, 0.2], [[3, 6], 4, [-3, 5]]],
  tiro: [[[3, 11], -30, [-3.2, 5.6], 1, false, false, 0.2], [[1.2, 6.2], 160, [-3.3, 5.4], 0.8, false, false, 0.6], [[-0.4, 5], 200, [-3.3, 5.2], 0.8, false, false, 0.6], [[3, 5], 20, [-3, 4.8]]],
  vara: [[[3.4, 7.6], -12, [-3.4, 7], 1, false, false, 0], [[2.4, 8.4], 4, [-3.6, 8], 1, false, false, 0.3], [[2.4, 8.2], 4, [-3.6, 7.8], 1, false, false, 0.3], [[3.5, 6.4], 4, [-3, 5.2]]],
  punos: [[[3.2, 7], 20, [-3.2, 5.8], 1, false, false, 0.2], [[1, 5.8], 172, [-3, 6.4], 0.75, false, false, 0.6], [[1.2, 5.6], 174, [-2.9, 6.2], 0.75, false, false, 0.6], [[3, 5], 30, [-3, 5]]],
};
const AE: Record<Manejo, Fr[]> = { ...AF,
  filo: [[[3.2, 10.2], -34, [-3.2, 5.4], 1, false, false, 0.2], [[2.8, 8.2], 34, [-3.4, 5.6], 0.85, true, false, 0.4], [[-1.2, 8], -46, [-3.4, 5.4], 0.85, true, false, 0.4], [[3.2, 5.2], 44, [-3, 4.8]]],
  mazo: [[[1.6, 11.4], 20, [0.2, 10.2], 1, false, true, 0], [[1.4, 9], 6, [-0.4, 8.6], 0.75, true, true, 0.5], [[1.2, 7.8], 4, [-0.6, 7.6], 0.66, true, true, 0.8], [[3.2, 5], 30, [-2.8, 4.9]]],
  asta: [[[2.8, 6.4], 6, [0.4, 6.8], 0.7, true, true, 0.4], [[1.8, 9], 3, [0.2, 8.4], 0.78, true, true, 0.4], [[1.8, 8.8], 3, [0.2, 8.2], 0.74, true, true, 0.4], [[3.3, 5.8], 12, [-2.8, 5]]],
  fuego: [[[1.8, 8.6], 3, [0, 8.6], 0.5, true, true, 0.2], [[1.8, 9], 5, [0, 9], 0.44, true, true, 0], [[1.8, 8.8], 4, [0, 8.8], 0.48, true, true, 0.1], [[2.2, 5.8], -40, [-1.6, 6.8], 0.95, true, true]],
  tiro: [[[3, 10.6], -30, [-3.2, 5.6], 1, false, false, 0.2], [[2.6, 9], 20, [-3.3, 5.4], 0.8, true, false, 0.4], [[1.6, 8], 40, [-3.3, 5.2], 0.8, true, false, 0.4], [[3, 5], 20, [-3, 4.8]]],
  punos: [[[3.2, 7], 20, [-3.2, 5.8], 1, false, false, 0.2], [[2, 9], 6, [-3, 6.4], 0.8, true, false, 0.4], [[2, 8.8], 6, [-2.9, 6.2], 0.8, true, false, 0.4], [[3, 5], 30, [-3, 5]]],
};
/** el tajo de vuelta, de abajo arriba (los golpes del Rey se alternan) */
const REVES: [V2, number, V2, number, number][] = [[[-1.4, 4.9], 236, [-2.6, 6], 0.2, 0.7], [[4.6, 6], 96, [-3, 5.4], 1.1, 0.6], [[4.2, 9.6], 28, [-3, 5.6], 0.6, 0.2], [[3.7, 6], 30, [-2.6, 5], 0.2, 0]];
function posar(v: Vista, a: AnimRey, i: number, mj: Manejo): P2 {
  const q: P2 = { baja: 0, incl: 0, pA: [-1.25, 0], pB: [1.25, 0], mano: [0, 0], ang: 0, otra: [0, 0], dos: false, corto: 1, detras: false, vuelo: 0, grito: false, aire: 0 };
  if (v === 'L') {
    if (a === 'guardia') { const P = pose('reposo', i, mj); return { ...q, ...P, baja: 0.5, incl: 0.3, pA: [-1.8, 0], pB: [1.9, 0], mano: [3.6, 6.4], ang: (mj === 'filo' || mj === 'mazo' ? -34 : -20) * G, otra: [2.4, 7.6], dos: true, corto: 1 } as P2; }
    if (a === 'atras') { const P = pose('reposo', i, mj); return { ...q, ...P, baja: 0.5, incl: 0.3, pA: [-1.9, 0], pB: [1.9, 0], mano: [-2.8, 5.4], ang: -58 * G, otra: [3.2, 6.8], dos: false, corto: 1 } as P2; }
    const P = pose(a === 'reves' ? 'ataque' : a, i, mj), r = { ...q, ...P, dos: !!P.dosManos } as P2;
    if (a === 'reves' && (mj === 'filo' || mj === 'mazo' || mj === 'tiro')) { const g = REVES[Math.min(3, Math.floor(i))]; Object.assign(r, { mano: g[0], ang: g[1] * G, otra: g[2], incl: g[3], baja: g[4], dos: false }); }
    if (a === 'reposo' && mj === 'filo') { r.mano = [r.mano[0] + 0.1, r.mano[1] - 0.2]; r.ang = 30 * G; }
    return r;
  }
  const m = v === 'F' ? -1 : 1, pon = (f: Fr) => { q.mano = [f[0][0] * m, f[0][1]]; q.ang = f[1] * G * m; q.otra = [f[2][0] * m, f[2][1]]; q.corto = f[3] ?? 1; q.detras = !!f[4]; q.dos = !!f[5]; q.baja = f[6] ?? 0; };
  if (a === 'guardia') { pon([[2.2, 5.6], -52, [-1.8, 7], 1, false, true, 0.4]); q.pA = [-1.7, 0]; q.pB = [1.7, 0]; return q; }
  if (a === 'atras') { pon([[3.6, 5.4], 64, [-2.4, 6.4], 1, false, false, 0.4]); return q; }
  if (a === 'ataque' || a === 'reves') { let e = Math.min(3, Math.floor(i)); const T = (v === 'F' ? AF : AE)[mj]; if (a === 'reves' && e && e < 3 && (mj === 'filo' || mj === 'tiro')) e = 3 - e; pon(T[e]); if (a === 'reves' && !Math.floor(i) && (mj === 'filo' || mj === 'tiro')) pon(T[2]); q.pA = [-1.6, 0]; q.pB = [1.6, 0]; q.grito = e === 1 || e === 2; q.vuelo = 0.4; return q; }
  pon(RF[mj]);
  if (a === 'reposo') { const r = i % 4 < 2 ? 0 : 0.34; q.baja = r; q.mano[1] -= r; q.otra[1] -= r; q.vuelo = r ? 0.15 : 0; return q; }
  const f = ((Math.floor(i * 2) % 8) / 8) * Math.PI * 2, c = Math.cos(f), s = Math.sin(f), d = m; q.baja = 0.5 * c * c - 0.1; q.incl = s * 0.18; q.vuelo = 0.5 + s * 0.2; // la pierna que avanza baja un poco en pantalla si viene, sube si se va
  q.pA = [-1.15, Math.max(0, s) * 1.5 + c * 0.35 * d * -1 * (v === 'F' ? 1 : 1)]; q.pB = [1.15, Math.max(0, -s) * 1.5 - c * 0.35 * d * -1]; q.mano[1] += c * 0.45 - q.baja; q.otra[1] -= c * 0.7 + q.baja; return q;
}

// ---------------- el dibujo ----------------
export function dibujarRey(o: ReyFig, v: Vista, a: AnimRey, i: number): HTMLCanvasElement {
  const e = 1.12 * (o.talla ?? 1);
  return conEscala(e, ZF, () => {
    const [mj, gx, gy, esc, doble] = agarre(o.arma?.tipo), P = posar(v, a, i, mj), l = new Lapiz(W, H + (o.sentado ? BAJO : 0)); l.dy = SUELO + (o.sentado ? BAJO - 4.2 : 0);
    if (o.sentado) { P.baja = Math.min(P.baja, 0.34); P.incl *= 0.5; }
    cuerpo(l, o, P, v); const base = l.acabar(), g = base.getContext('2d')!;
    if (!o.arma || typeof g.rotate !== 'function') return base;
    const D = e * ZF, sitio = ([x, y]: V2): V2 => { const [p, q] = l.a(x, y); return [(p + 1) * ZF, (q + 1) * ZF]; };
    const ar = document.createElement('canvas'); ar.width = base.width; ar.height = base.height; const h = ar.getContext('2d', { willReadFrequently: true })!, M = sitio(P.mano), esp = v === 'F', E = (esc * D) / 3.36, t = o.arma.tipo;
    if (t === 'pico') picoEn(h, o.arma.col, M[0], M[1], P.ang, E, gy, P.corto);
    else if (doble) { const u = t === 'cuchillas' ? 'daga' : t, dos: [V2, number][] = v === 'L' ? [[P.mano, P.ang], [P.otra, a === 'ataque' ? P.ang - 0.5 : 0.5]] : [[P.mano, P.ang], [P.otra, a === 'reposo' || a === 'andar' ? -P.ang : P.ang]]; for (const [p, an] of dos) { const [x, y] = sitio(p); if (t === 'tonfas') { h.save(); h.beginPath(); armaEjeEn(h, 'baston_guerra', o.arma.col, x, y, an, E * 0.62, 0, 0, P.corto); h.restore(); } else armaEjeEn(h, u, o.arma.col, x, y, an, E, gx, gy, P.corto, x < base.width / 2); } }
    else armaEjeEn(h, t, o.arma.col, M[0], M[1], P.ang, E, esp && mj !== 'arco' ? gx : gx, gy, P.corto, esp);
    if (mj === 'arco' && (a === 'ataque' || a === 'reves') && i < 1) { const [x, y] = sitio(P.otra), [X, Y] = v === 'L' ? sitio([P.mano[0] + 3, P.mano[1]]) : sitio([P.mano[0], P.mano[1] + (v === 'F' ? -2.4 : 2.4)]); h.strokeStyle = '#e8dcc0'; h.lineWidth = 1.6; h.beginPath(); h.moveTo(x, y); h.lineTo(X, Y); h.stroke(); h.fillStyle = '#dfe5ec'; h.fillRect(Math.round(X) - 2, Math.round(Y) - 1, 4, 3); }
    pixelar(h, ar.width, ar.height, '#1a120c');
    if (P.detras) { const c = document.createElement('canvas'); c.width = base.width; c.height = base.height; const k = c.getContext('2d')!; k.drawImage(ar, 0, 0); k.drawImage(base, 0, 0); g.clearRect(0, 0, c.width, c.height); g.drawImage(c, 0, 0); return base; }
    g.drawImage(ar, 0, 0);
    const f = new Lapiz(W, H + (o.sentado ? BAJO : 0)); f.dy = l.dy; const pu = puno(o), man = (p: V2) => { f.bola(p[0], p[1], 0.86, pu, 0); f.cap(p[0] - 0.42, p[1] - 0.2, 0.42, p[0] + 0.42, p[1] - 0.2, 0.42, tono(pu, -0.1), 0.6); }; man(P.mano); if (P.dos || doble) man(P.otra); g.drawImage(f.acabar(), 0, 0);
    return base;
  });
}
const puno = (o: ReyFig) => { const c = o.armadura && claseArmadura(o.armadura.tipo); return c === 'pesada' ? tono(o.armadura!.M, -0.12) : c === 'media' || o.era >= 2 ? (o.era === 5 ? '#4a4468' : o.era === 4 ? '#e8e2d4' : '#6a4428') : o.piel; };

function cuerpo(l: Lapiz, o: ReyFig, P: P2, v: Vista) {
  const L = v === 'L', F = v === 'F', m = F ? -1 : 1, arm = o.armadura, ca = arm ? claseArmadura(arm.tipo) : null, pes = ca === 'pesada', med = ca === 'media', era = o.era, cl = o.clase, u = 1 / (ZF * 1.12), met = arm?.M ?? '#aab2be', metL = arm?.L ?? '#dfe5ec', LAT = o.hebilla;
  const calza = era === 1 ? '#7a5c3c' : era === 2 ? '#4a4038' : era === 3 ? '#5a4632' : era === 4 ? '#2c3038' : '#3a3458', bota = era === 1 ? '#5a3a22' : era === 5 ? '#4a4468' : era === 4 ? '#1e1c22' : '#4a2e1c';
  const cad: V2 = [L ? -0.1 - P.incl * 0.15 : 0, 4.75 - P.baja], hom: V2 = [cad[0] + P.incl * (L ? 0.85 : 0.4), 8.15 - P.baja * 1.06], cab: V2 = [hom[0] + (L ? 0.35 + P.incl * 0.35 : 0), hom[1] + 3.05], [hx, hy] = hom, [cx, cy] = cad, vu = P.vuelo;
  const ropa = o.ropa, ropa2 = o.ropa2, osc = tono(ropa, -0.4), pech = arm && !((ca as string) === 'capa') ? (ca === 'ligera' ? tono(ropa, 0.02) : met) : ropa, det: ((p: Px) => void)[] = [];
  // ---- capa: por detrás de lado y de frente; de espaldas, encima de todo
  { const c = o.capa, rota = cl === 'sombrio', pelo = era === 1 && !arm, t: Op = pelo ? { textura: 'pelo' } : {}, n = 5;
    if (L) for (let k = 0; k < 4; k++) { const s = k - 1.5; l.curva([[hx - 0.7 + s * 0.7, hy + 0.2], [hx - 1.5 + s * 0.9 - vu * 0.6, cy + 0.4], [cx - 1.9 + s * 1.05 - vu * 1.7, 1.3 + (rota ? (k % 2) * 1.3 : (k % 2) * 0.35) + Math.abs(vu) * 0.5]], 1.15, rota && k % 2 ? 0.5 : 1.05, k % 2 ? tono(c, -0.1) : c, -2.6 - k * 0.05, t, 9); }
    else for (let k = 0; k < n; k++) { const s = k - (n - 1) / 2, x1 = s * (F ? 1.55 : 1.3) + P.incl * 0.8, y1 = 1.1 + (k % 2) * (rota ? 1.4 : 0.35) + vu * 0.4; if (F && Math.abs(s) < 1) continue; l.curva([[hx + s * (F ? 1 : 0.95), hy + 0.35], [s * 1.15, cy + 0.5], [x1, y1]], 1.05, rota && k % 2 ? 0.5 : 1.12, k % 2 ? tono(c, -0.12) : c, F ? -3 : 3.1 - (k % 2) * 0.05, t, 9); } }
  // ---- piernas
  const pierna = (pie: V2, s: number) => {
    const lej = L && s > 0, c = lej ? tono(calza, -0.2) : calza, b = lej ? tono(bota, -0.2) : bota, z = L ? (lej ? -1.4 : -0.6) : -0.5, A: V2 = [cx + (L ? s * 0.82 : s * 0.95), cy - 0.1], B: V2 = [pie[0], pie[1] + 1.15], K: V2 = L ? codo(A, B, 2.05, 1) : [(A[0] + B[0]) / 2 + s * 0.25, (A[1] + B[1]) / 2 + 0.1 + (pie[1] > 0.6 ? 0.3 : 0)];
    l.cap(A[0], A[1], 1.12, K[0], K[1], 0.98, c, z); l.cap(K[0], K[1], 0.96, B[0], B[1], 0.84, c, z);
    const al = era === 4 || era === 3 ? 0.85 : 0.5; l.cap(K[0] + (B[0] - K[0]) * (1 - al), K[1] + (B[1] - K[1]) * (1 - al), 1.02, B[0], B[1] - 0.2, 0.95, b, z + 0.06);
    if (L) l.cap(pie[0] - 0.15, pie[1] + 0.64, 0.74, pie[0] + 1.15, pie[1] + 0.54, 0.62, b, z + 0.1); else l.cap(pie[0] - 0.12, pie[1] + 0.62, 0.8, pie[0] + 0.12 + s * 0.15, pie[1] + (F ? 0.45 : 0.62), 0.76, b, z + (F ? 0.4 : 0.05));
    if (pes) { l.bola(K[0] + (L ? 0.2 : 0), K[1], 0.82, met, z + 0.5); if (!lej) l.cap(K[0], K[1] - 0.7, 0.9, B[0], B[1] + 0.2, 0.86, tono(met, lej ? -0.25 : -0.08), z + 0.2); }
    else if (v === 'E') { /* las tapa la capa */ } else if (era === 1) det.push((p) => { for (const q of [1.5, 2.3]) p(pie[0] - 0.85, pie[1] + q, '#c8a878', 1.7, u); }); // cintas de cuero cruzadas
    else if (era === 5) det.push((p) => p(pie[0] - 0.8, pie[1] + 2.1, '#7fe0ff', 1.6, u));
    else if (era === 3) det.push((p) => { p(pie[0] - (L ? 0.5 : 0.3), pie[1] + 1.9, LAT, 0.6, 0.6); });
  };
  if (!o.sentado) { pierna(P.pB, 1); pierna(P.pA, -1); }
  else if (L) { l.cap(cx, cy, 1.15, cx + 1.7, cy - 1.3, 0.98, calza, 1.4); l.cap(cx + 1.7, cy - 1.3, 0.96, cx + 1.2, cy - 3.5, 0.88, bota, 1.4); l.cap(cx + 1.1, cy - 3.8, 0.72, cx + 2.2, cy - 3.9, 0.58, bota, 1.5); }
  else for (const s of [-1, 1]) { l.cap(cx + s * 0.9, cy, 1.15, cx + s * 2.6, cy - 0.9, 0.98, calza, F ? 1.2 : -0.4); l.cap(cx + s * 2.6, cy - 0.9, 0.95, cx + s * 2.9, cy - 3.3, 0.86, bota, F ? 1.2 : -0.4); l.cap(cx + s * 2.9, cy - 3.6, 0.74, cx + s * 3.1, cy - 3.8, 0.7, bota, F ? 1.4 : -0.4); }
  // ---- brazos
  const manga = pes ? tono(met, -0.1) : med ? tono(met, -0.16) : era === 2 && !arm ? '#8d95a1' : ropa, pu = puno(o), braza = era === 1 ? '#7a5030' : era === 3 ? '#7a4e2a' : era === 5 ? '#4a4468' : tono(ropa, -0.3);
  const brazo = (S: V2, M: V2, s: number) => {
    const lej = L && s > 0, z = L ? (lej ? (P.dos ? 1.4 : 0.2) : 1.6) : M[1] > 9 ? 3.6 : F ? 1.2 : P.detras ? -0.6 : 0.8, E = L ? codo(S, M, 2.05, lej ? 1 : -1) : codo(S, M, 2.05, s > 0 ? 1 : -1), c = lej ? tono(manga, -0.16) : manga; // el codo, siempre hacia fuera
    l.cap(S[0], S[1], 1, E[0], E[1], 0.88, c, z); l.cap(E[0], E[1], 0.88, M[0], M[1], 0.74, pes ? tono(met, lej ? -0.25 : -0.05) : era === 1 && !arm ? o.piel : c, z); const f = 0.62; l.cap(E[0] + (M[0] - E[0]) * f, E[1] + (M[1] - E[1]) * f, 0.94, M[0] + (E[0] - M[0]) * 0.16, M[1] + (E[1] - M[1]) * 0.16, 0.92, pes ? met : lej ? tono(braza, -0.15) : braza, z + 0.05); l.bola(M[0], M[1], 0.86, lej ? tono(pu, -0.08) : pu, z + 0.4);
    hombrera(S, s, lej, z);
  };
  const hombrera = (S: V2, s: number, lej: boolean, z: number) => {
    const x = S[0] + (L ? -0.1 : s * 0.15), y = S[1] + 0.35, arma = L ? s > 0 : s === m, k = lej ? -0.14 : 0, disco = (r: number, c: string, zz = 0.5) => l.bola(x, y, r, tono(c, k), z + zz);
    if (pes) { disco(1.6, met); l.cap(x - 0.6, y - 0.9, 0.7, x + 0.6, y - 0.9, 0.7, tono(met, -0.15 + k), z + 0.45); if (arm!.tipo === 'puas') l.tri([x - 0.7, y + 0.9], [x + 0.7, y + 0.9], [x + (L ? -0.3 : s * 0.9), y + 3], metL, z + 0.8, 0.5); if (arm!.tipo === 'armadura_tesla') { l.cap(x, y + 1, 0.42, x, y + 2.4, 0.42, '#b8782c', z + 0.6); l.bola(x, y + 2.9, 0.55, '#9ae8ff', z + 0.9); } if (arm!.tipo === 'coraza_vapor' || arm!.tipo === 'blindaje_vapor') { l.cap(x - (L ? 0.8 : -s * 0.2), y + 0.8, 0.5, x - (L ? 0.8 : -s * 0.2), y + 2.6, 0.5, '#5a4a3a', z - 0.4); l.cap(x - (L ? 1 : 0.2), y + 2.7, 0.6, x - (L ? 0.6 : -0.2), y + 2.7, 0.6, '#d8a040', z - 0.3); } }
    else if (med) disco(1.35, metL === met ? met : tono(met, 0.12));
    else if (cl === 'guerrero') { if (arma || L) { disco(1.55, '#b4bcc8'); det.push((p) => p(x - 0.9, y - 0.5, '#5a626e', 1.9, u)); } }
    else if (cl === 'paladin') disco(1.45, '#f0cc5a'); else if (cl === 'sombrio') { disco(1.4, '#3a3248'); l.tri([x - 0.6, y + 0.8], [x + 0.6, y + 0.8], [x + (L ? -0.6 : s), y + 2.7], '#8a7aa8', z + 0.7, 0.4); }
    else if (era === 3 && arma) { disco(1.45, '#d8a040'); det.push((p) => { p(x - 0.3, y + 0.3, '#7a5218', 0.6, 0.6); }); } else if (era === 4) { l.cap(x - 0.8, y + 0.5, 0.42, x + 0.8, y + 0.5, 0.42, '#f0c850', z + 0.7); det.push((p) => { for (const q of [-0.9, -0.3, 0.3, 0.9]) p(x + q - u / 2, y + 0.1, '#f0c850', u, 0.9); }); } else if (era === 5) { disco(1.25, '#8a7ad0'); det.push((p) => p(x - 0.3, y + 0.4, '#c8f4ff', 0.6, 0.6)); }
  };
  if (L) { brazo([hx + 1.75, hy - 0.15], P.mano, 1); brazo([hx - 1.85, hy - 0.2], P.otra, -1); } else { brazo([hx + m * 2.25, hy - 0.2], P.mano, m); brazo([hx - m * 2.25, hy - 0.2], P.otra, -m); }
  // ---- tronco
  const an = L ? 0.85 : 1, gor = pes ? 1.08 : 1; l.cap(hx - 0.85 * an, hy - 0.35, 1.72 * gor, hx + 0.9 * an, hy - 0.35, 1.68 * gor, pech, 0.1); l.cap(cx - 0.55, cy + 1.3, 1.66 * gor, cx + 0.6, cy + 1.3, 1.62 * gor, pech, 0.1); l.cap(cx - 0.55, cy + 0.35, 1.6, cx + 0.6, cy + 0.35, 1.55, ropa, 0.06);
  const largo = o.sentado ? cy - 1.2 : era >= 3 && !arm ? 2.3 : 3.6, n = o.sentado && !L ? 1 : 1.5; for (const k of [-1, 0, 1]) l.cap(cx + k * 0.8, cy + 0.2, 1.18, cx + k * n * 1.05 - (L ? vu * 0.35 : 0), largo + (era >= 3 && !k && F && !arm ? 1.3 : 0), 1.08, pes && k ? tono(met, -0.1) : k ? ropa : tono(ropa, -0.06), 0.12);
  // ---- manto de hombros
  const manto = (c: string, r: number, t: Op['textura']) => { for (let k = 0; k < 8; k++) { const q = -2.5 + k * 0.72; l.bola(hx + q, hy + 0.55 - Math.abs(q) * 0.16, r, k % 2 ? c : tono(c, -0.1), F || L ? 1.9 : 3.5, { textura: t }); } };
  if (cl === 'caudillo') manto('#8a6a4a', 1.12, 'pelo'); else if (arm?.tipo === 'pelliza') manto('#f0ece2', 1, 'lana'); else if (cl === 'cazador') manto('#4a7a3a', 0.98, 'liso'); else if (era === 1 && !arm) manto('#9a7850', 0.98, 'pelo'); else if (o.tocado === 'rey' || o.tocado === 'emperador') manto('#f4efe4', 0.72, 'lana');
  if (cl === 'cazador') { const z = v === 'E' ? 3.7 : -1.8, x = L ? hx - 2.3 : m * -1.1 + hx; l.cap(x + 0.3, hy - 2.8, 0.85, x - 0.5, hy + 0.8, 0.95, '#7a5230', z); det.push((p) => { for (const [q, h, c] of [[-1.1, 2.6, '#f0e8d8'], [-0.4, 3.1, '#d8564a'], [0.2, 2.6, '#f0e8d8']] as const) { p(x + q, hy + h, c, 2 * u, 1); p(x + q + u / 2, hy + h - 1, '#8a6a40', u, 0.7); } }); }
  // ---- detalles del tronco
  l.px((p) => {
    if (v !== 'E') {
      const X = L ? hx + 0.55 : hx, y = cy + 1.1; p(cx - (L ? 1.95 : 2.1), y, pes ? '#3a2a20' : '#4a2c18', L ? 4 : 4.2, 2 * u); p(X - 0.45, y + u / 2, LAT, 0.95, 3 * u); p(X - 0.15, y, tono(LAT, -0.45), u, u);
      if (pes) { p(X, hy + 0.7, metL, u, 2.6); p(X - 1.7, hy - 1.6, tono(met, -0.42), 3.4, u); p(X - 1.6, hy - 2.2, tono(met, -0.42), 3.2, u); if (arm!.tipo === 'espejo') { p(X - 0.7, hy + 0.2, '#ffffff', 1.4, 1.4); p(X - 0.3, hy - 0.2, '#bfe8ff', 0.9, 0.9); } if (arm!.tipo.includes('vapor')) { p(X - 0.6, hy - 0.2, '#2a1810', 1.3, 1.1); p(X - 0.4, hy - 0.4, '#ff9a3a', 0.9, 0.6); } }
      else if (med) for (let r = 0; r < 4; r++) for (let q = -2; q <= 2; q++) p(X + q * 0.72 - 0.1 + (r % 2) * 0.36, hy + 0.7 - r * 0.72, tono(met, r % 2 ? -0.38 : -0.3), u, u);
      else if (ca === 'ligera') { for (const q of [-1.4, -0.5, 0.4, 1.3]) p(X + q, hy + 0.6, osc, u, 2.9); if (arm!.tipo === 'cuero_tachonado') for (const q of [-1, 0, 1]) for (const r of [0, 1]) p(X + q, hy - r * 1.1, '#d8c8a0', u, u); }
      else if (era === 1) { for (let k = 0; k < 7; k++) p(X - 1.3 + k * 0.42, hy - 0.3 - Math.sin((k / 6) * Math.PI) * 0.8, k % 2 ? '#c8b48a' : '#fff6e0', u, 2 * u); p(X - 0.1, hy - 1.4, '#fff6e0', 2 * u, 3 * u); for (const q of [-1.2, 0, 1]) p(X + q, cy + 0.2, ropa2, 2 * u, 2 * u); }
      else if (era === 2) { p(X - 0.7, hy + 1, o.cuello, 1.5, u); p(X - 0.75, hy - 0.2, ropa2, 1.6, 1.7); p(X - 0.4, hy - 0.5, LAT, 0.95, 0.95); p(X - 0.1, hy - 0.8, ropa2, u, u); p(X - 1.6, cy - 0.6, LAT, 3.3, u); }
      else if (era === 3) { p(X - 0.15, hy + 0.9, osc, u, 5); for (const r of [0.3, -0.6, -1.5]) { p(X - 0.8, hy + r, '#f0c050', 2 * u, 2 * u); p(X + 0.5, hy + r, '#f0c050', 2 * u, 2 * u); } p(X - 1.7, hy - 0.6, '#f0c050', 1, u); p(X - 0.7, hy + 1.1, o.cuello, 0.6, 2 * u); p(X + 0.2, hy + 1.1, o.cuello, 0.6, 2 * u); }
      else if (era === 4) { for (const r of [0.2, -0.7, -1.6]) { p(X - 1, hy + r, '#f0c850', 2 * u, 2 * u); p(X + 0.7, hy + r, '#f0c850', 2 * u, 2 * u); } for (let k = 0; k < 9; k++) p(X - 1.8 + k * 0.42, hy + 1 - k * 0.42, k % 2 ? ropa2 : tono(ropa2, 0.25), 0.55, 0.75); p(X - 0.6, hy + 1.1, o.cuello, 1.3, u); p(X + 0.5, hy - 0.1, '#f0e8c0', 2 * u, 2 * u); }
      else { p(X - 0.1, hy + 0.9, '#7fe0ff', u, 5.4); p(X - 0.55, hy, '#c8f4ff', 1.2, 1.2); p(X - 0.25, hy - 0.25, '#ffffff', 2 * u, 2 * u); for (const q of [-1.6, 1.4]) p(X + q, hy + 0.4, '#9a8ae0', u, 3); p(X - 0.7, hy + 1.3, o.cuello, 1.5, u); }
      if (cl === 'guerrero') for (let k = 0; k < 9; k++) p(X - 1.8 + k * 0.42, hy + 0.9 - k * 0.38, k === 4 ? LAT : '#6a4426', 0.5, 2 * u);
      if (cl === 'paladin') { p(X - 1, hy + 0.5, '#f6f2e6', 2.1, 3.1); p(X - 1, hy + 0.5, '#e0b840', 2.1, u); p(X - 1.05, hy - 0.4, '#f0cc5a', 2.2, u); p(X - 0.1, hy + 0.2, '#f0cc5a', u, 1.6); p(X - 0.55, hy - 0.05, '#f0cc5a', 1.2, 0.95); p(X - 0.1, hy - 0.35, '#fff6d0', u, u); } // el sol
      if (cl === 'embaucador') { p(X, hy + 0.8, tono(ropa, 0.35), 1.5, 3); for (let k = 0; k < 3; k++) for (const q of [-1.3, 0.3]) p(X + q + (k % 2) * 0.6, hy + 0.4 - k * 0.9, q < 0 ? '#e8d060' : '#3a2a50', 2 * u, 2 * u); }
      if (cl === 'caudillo') { p(X - 0.5, hy - 0.7, '#e8dcc0', 1.1, 0.9); p(X - 0.35, hy - 0.9, '#2a1a14', u, u); p(X + 0.2, hy - 0.9, '#2a1a14', u, u); }
      if (cl === 'sombrio') { p(X - 0.45, hy - 0.2, '#b070ff', 1, 1); p(X - 0.15, hy - 0.45, '#f0d8ff', u, u); }
      if (cl === 'arcanista') { for (const s of [-1.1, 0.75]) { p(X + s, hy + 0.9, '#3a5a9a', 0.75, 4.6); for (const r of [0.2, -1, -2.2]) p(X + s + 0.2, hy + r, '#9af0ff', u, 2 * u); } }
      if (arm?.tipo === 'manto_runico' || arm?.tipo === 'capa_eter') for (const r of [0.2, -0.9, -2]) p(X - 0.3, hy + r, '#9ae8ff', 2 * u, 2 * u);
    } else { // de espaldas, lo que lleva la capa
      const c = o.capa; for (const s of [-1.35, 0, 1.3]) p(s + P.incl * 0.4, hy - 1.4, tono(c, -0.35), u, 4.2); p(-3.1 + P.incl * 0.6, 1.5 + vu * 0.4, era === 1 ? tono(c, -0.3) : LAT, 6.2, u);
      if (arm?.tipo === 'manto_runico' || cl === 'arcanista') { for (const [a, b, w, h] of [[-0.15, 1.4, u, 3], [-1, 0.6, 2, u], [-0.7, -0.6, 1.4, u]]) p(a, hy - 1.2 + b, '#9ae8ff', w, h); } else if (arm?.tipo === 'ignifuga') { p(-0.7, hy - 1, '#e8502a', 1.5, 1.8); p(-0.3, hy - 1.6, '#ffc040', 0.8, 1.1); } else if (cl === 'paladin') { p(-0.9, hy - 0.9, '#f0cc5a', 1.9, 1.9); p(-0.5, hy - 1.3, '#fff0b0', 1, 1); } else if (era >= 2) { for (const [a, b, w] of [[-3, 2, 1], [0, 3, 1], [3, 2, 1], [-3, 1, 2], [-0.5, 2, 2], [2, 1, 2], [-3, 0, 7], [-3, -1, 7]]) p((a - 0.5) * u, hy - 1.6 + b * u, LAT, w * u, u); p(-3.5 * u, hy - 1.6 - 2 * u, tono(LAT, -0.35), 7 * u, u); } // su corona, bordada
    }
    for (const f of det) f(p);
    if (cl === 'arcanista') for (const [a, b] of [[-4.6, 9.4], [4.6, 10.6], [-3.9, 13.2]]) { p(a, b + vu * 0.6, '#7ff0ff', 2 * u, 2 * u); p(a + u, b + vu * 0.6, '#ffffff', u, u); }
  });
  cabeza(l, o, cab, P, v);
}

function yelmoVacio(l: Lapiz, o: ReyFig, [x, y]: V2, v: Vista) {
  const L = v === 'L', B = '#d08e2c', u = 1 / (ZF * 1.12), z = 2.2;
  l.cap(x - 0.5, y + 0.5, 2.5, x + 0.5, y + 0.5, 2.5, B, z); l.cap(x - 0.6, y - 1.1, 2, x + 0.6, y - 1.1, 2, tono(B, -0.06), z); l.cap(x - 2.4, y - 2.5, 0.6, x + 2.4, y - 2.5, 0.6, '#f0cc70', z + 1.2);
  for (const s of L ? [-1] : [-1, 1]) l.curva([[x + s * 2, y + 1.9], [x + s * 3.8, y + 2.3], [x + s * 3.7, y + 4.4]], 0.75, 0.22, '#f0dcb0', z + 1.2, {}, 9);
  l.cap(x, y + 2.7, 0.4, x, y + 3.4, 0.4, '#f4cc70', z + 1); if (o.raton) { l.cap(x - 0.7, y + 4, 0.8, x + 0.5, y + 4, 0.65, '#9a9aa2', z + 1.6); l.bola(x + 0.1, y + 4.8, 0.38, '#c89a9a', z + 1.8); }
  l.px((p) => { if (v !== 'E') { const a = L ? x - 0.3 : x - 1.9, w = L ? 3 : 3.8; p(a, y + 0.9, '#120c0a', w, 1.1); p(L ? x + 1.1 : x - u, y + 0.1, '#120c0a', 2 * u, 1.9); for (const q of L ? [0.3, 1.8] : [-1.2, 0.8]) { p(x + q, y + 0.6, '#ffe9a0', 2 * u, 2 * u); p(x + q, y + 0.6, '#ffffff', u, u); } } if (o.raton) p(x + 0.7, y + 4.2, '#101010', u, u); });
}
function cabeza(l: Lapiz, o: ReyFig, [x, y]: V2, P: P2, v: Vista) {
  if (o.unico === 'vacia') return yelmoVacio(l, o, [x, y], v);
  const L = v === 'L', F = v === 'F', E = v === 'E', piel = o.piel, pelo = o.pelo, z = 2.2, u = 1 / (ZF * 1.12), T: Op = { textura: 'pelo' }, vu = P.vuelo, esca = o.armadura?.tipo === 'escafandra';
  const pe = (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, zz: number, c = pelo) => l.cap(x + x0, y + y0, r0, x + x1, y + y1, r1, c, zz, T);
  l.cap(x - (L ? 0.45 : 0), y - 2.2, 0.98, x - (L ? 0.35 : 0), y - 2.9, 1, tono(piel, -0.18), 1.2);
  l.cap(x - (L ? 0.35 : 0.42), y + 0.15, 2.32, x + 0.42, y + 0.1, 2.3, piel, z); if (L) l.cap(x + 0.2, y - 1, 1.6, x + 0.8, y - 1.05, 1.5, piel, z); else l.cap(x - 0.5, y - 1, 1.6, x + 0.5, y - 1, 1.6, piel, z);
  if (L) { l.bola(x + 2.5, y - 0.35, 0.44, piel, z + 0.5); l.cap(x - 1.05, y - 0.2, 0.5, x - 1.05, y - 0.6, 0.42, tono(piel, -0.05), z + 1.2); } else for (const s of [-1, 1]) l.cap(x + s * 2.65, y - 0.1, 0.52, x + s * 2.6, y - 0.6, 0.42, tono(piel, -0.08), z - 0.2);
  // ---- pelo
  const pn = o.peinado;
  if (pn !== 'calvo') {
    if (E) { pe(-0.4, 0.3, 2.45, 0.4, 0.3, 2.45, z + 0.8); pe(-0.7, -1.3, 1.6, 0.7, -1.3, 1.6, z + 0.8); }
    else if (L) { pe(-0.9, 0.9, 2, 0.3, 1.3, 1.75, z + 0.35); pe(-1.9, 0.1, 1.15, -2, -1.3, 0.8, z + 0.3); pe(0.6, 1.9, 0.9, 1.9, 1.35, 0.55, z + 0.9); }
    else { pe(-0.7, 1.4, 1.75, 0.7, 1.4, 1.75, z + 0.2); pe(-2, 1.1, 0.95, -2.5, -0.4, 0.55, z + 0.5); pe(2, 1.1, 0.95, 2.5, -0.4, 0.55, z + 0.5); pe(-1.6, 1.75, 0.8, 0.6, 1.7, 0.6, z + 0.9); pe(0.6, 1.7, 0.6, 1.9, 1.35, 0.5, z + 0.9); }
    if (pn === 'rizado') for (let k = 0; k < 8; k++) { const h = (k / 7) * Math.PI; l.bola(x + Math.cos(h) * 2.5 - (L ? 0.4 : 0), y + 0.7 + Math.sin(h) * 1.6, 0.95, k % 2 ? pelo : tono(pelo, 0.12), z + (E ? 1.2 : 0.7), T); }
    if (pn === 'largo') { if (L) for (const [a, b] of [[-2, 1.15], [-1.3, 0.9]]) l.curva([[x + a, y - 0.2], [x + a - 0.7 - vu * 0.5, y - 2.4], [x + a - 0.1 - vu, y - 4.8]], b, 0.5, pelo, z + 0.2, T, 9); else for (const s of E ? [-1.6, 0, 1.6] : [-1, 1]) l.curva(E ? [[x + s, y - 0.6], [x + s * 1.2, y - 2.8], [x + s, y - 5]] : [[x + s * 2.4, y + 0.4], [x + s * 3, y - 2], [x + s * 2.5, y - 4.4]], E ? 1.4 : 0.95, 0.5, pelo, z + (E ? 1.6 : 0.4), T, 9); }
    if (pn === 'coleta' && !F) { const X = L ? -2.9 : 0; l.curva([[x + X, y + 0.2], [x + X - (L ? 1.3 + vu * 0.6 : vu * 0.4), y - 1.8], [x + X - (L ? 0.7 + vu : -vu * 0.4), y - 4.2]], 0.95, 0.35, pelo, z + (E ? 1.8 : 0.1), T, 9); l.bola(x + X, y + 0.2, 0.65, '#d8a840', z + (E ? 2 : 0.4)); }
  }
  // ---- barba
  const ba = o.barba;
  if (!E) {
    if (ba === 'barba' || ba === 'larga') { if (L) { pe(-0.7, -1.2, 0.6, 0.4, -1.95, 0.95, z + 0.85); pe(0.5, -2, 0.95, 1.6, -1.85, 0.85, z + 0.9); } else { for (const s of [-1, 1]) pe(s * 2.1, -0.7, 0.55, s * 1.3, -1.9, 0.9, z + 0.8); pe(-0.8, -2.1, 0.95, 0.8, -2.1, 0.95, z + 0.9); } }
    if (ba === 'larga') pe(L ? 0.9 : 0, -2.3, 1.2, L ? 0.8 : 0, -4.6, 0.45, z + 1.1);
    if (ba === 'perilla') pe(L ? 1.4 : 0, -2.1, 0.6, L ? 1.5 : 0, -2.9, 0.35, z + 1);
  }
  if (o.complemento === 'cuernos') for (const s of L ? [0] : [-1, 1]) for (const k of L ? [0, 1] : [0]) l.curva([[x + (L ? -0.6 + k * 1.8 : s * 2), y + 1.7], [x + (L ? -1.6 + k * 1.8 : s * 3.7), y + 2.3], [x + (L ? -1.4 + k * 1.8 : s * 3.7), y + 4.1]], 0.68, 0.2, k ? '#cabf9e' : '#efe4c8', z + (k ? -0.4 : 1.7), {}, 8);
  // ---- cara, a píxel
  if (!E) l.px((p) => {
    const ey = y + 0.62, ce = pn === 'calvo' ? tono(piel, -0.45) : tono(pelo, -0.3), so = tono(piel, -0.2), bl = '#fffaf0', ma = o.marca, co = o.complemento, ojo = (a: number, w: number) => { p(a - (L ? 0 : u / 2), ey + u, '#22140f', (w + (L ? 0 : 1)) * u, u); p(a, ey, bl, w * u, 3 * u); p(a + u * (w - 2), ey, o.ojos, 2 * u, 3 * u); p(a + u * (w - 1.5 + (L ? 0.5 : 0)), ey - u, '#140c0a', u, u); p(a + u * (w - 2), ey, '#ffffff', u, u); p(a - u * 0.5, ey + 3 * u - (P.grito ? u : 0), ce, (w + 1) * u, u); };
    p(L ? x - 0.7 : x - 2, y + 0.95, piel, L ? 3 : 4, 1.3); p(L ? x - 0.3 : x - 1.7, y - 0.35, piel, L ? 2.4 : 3.4, 0.7); p(L ? x + 0.1 : x - 1.1, y - 1.05, piel, L ? 1.8 : 2.2, 0.6); // la cara, a plena luz
    if (L) { ojo(x - 0.35, 3); ojo(x + 1.35, 2); } else { ojo(x - 1.55, 3); ojo(x + 0.7, 3); }
    const nx = L ? x + 1.05 : x - u * 0.8, by = ey - 1.95; p(nx, ey - 3 * u, so, L ? u : 1.6 * u, 1.6 * u);
    if (P.grito) { p(L ? x + 0.6 : x - 0.6, by + u, '#5a1c18', 1.2, 2 * u); p(L ? x + 0.6 : x - 0.6, by + u, '#fff4e4', 1.2, u); } else p(L ? x + 0.8 : x - 0.5, by, tono(piel, -0.48), L ? 0.8 : 1, u);
    for (const a of L ? [-0.5] : [-2, 1.4]) p(x + a, ey - 1.15, tono(piel, -0.08), 2 * u, u);
    if (ba === 'bigote' || ba === 'barba' || ba === 'larga') { p(L ? x + 0.5 : x - 1.1, by + 2 * u, pelo, L ? 1.6 : 2.2, 1.6 * u); if (ba === 'bigote') for (const a of L ? [0.3] : [-1.3, 1.1]) p(x + a, by + u, pelo, u, u); }
    if (ma === 'cicatriz') { const a = L ? 2 : 1.6; p(x + a, ey + 1.1, '#b84a4a', u, 2 * u); p(x + a, ey - 0.95, '#b84a4a', u, 0.8); p(x + a - u, ey - 1.5, '#c86a60', u, u); }
    if (ma === 'pintura') for (const a of L ? [-0.5, 1.6] : [-2.1, 0.9]) p(x + a, ey - 1.05, '#2a6ad8', L && a > 0 ? 0.8 : 1.2, 1.5 * u);
    if (ma === 'pecas') for (const [a, b] of L ? [[-0.3, -1.1], [0.3, -1.3], [1.7, -1.1]] : [[-1.9, -1.1], [-1.4, -1.35], [1.3, -1.1], [1.8, -1.35]]) p(x + a, ey + b, tono(piel, -0.28), u, u);
    if (ma === 'escamas') for (const [a, b] of L ? [[-0.9, -0.9], [-0.6, -1.3], [-1.1, -1.5], [-0.2, -1.5]] : [[-2.3, -0.8], [-2, -1.25], [-2.3, -1.6], [2, -0.8], [1.7, -1.25], [2, -1.6]]) p(x + a, ey + b, '#3a9a5a', 1.4 * u, 1.4 * u);
    if (co === 'parche') { p(L ? x + 1.1 : x + 0.5, ey + 1.6 * u, '#16161c', 1.4, 1.5); p(x - 2.3, ey + 2.6 * u, '#16161c', L ? 4.4 : 4.6, u); }
    if (co === 'gafas') for (const a of L ? [-0.6, 1.2] : [-1.85, 0.45]) { p(x + a, ey + 2 * u, '#c8902c', 1.45, 1.5); p(x + a + u, ey + u, '#a8e0f0', 1.45 - 2 * u, 1.5 - 2 * u); p(x + a + u, ey + u, '#ffffff', u, u); }
    if (co === 'pendiente') p(L ? x - 1.2 : x - 2.8, y - 1, '#f2c84a', 1.5 * u, 2.5 * u);
    if (o.clase === 'embaucador') { p(L ? x - 0.7 : x - 1.9, ey + 2 * u, '#2a2238', L ? 3.1 : 1.95, u); if (!L) p(x - 1.9, ey - 3 * u, '#2a2238', 1.9, u); }
    if (o.clase === 'sombrio') for (const a of L ? [-0.35, 1.35] : [-1.55, 0.7]) p(x + a, ey - 3 * u, '#7a4a9a', 2.4 * u, u);
  });
  if (esca) { l.cap(x - 0.35, y + 0.2, 2.95, x + 0.35, y + 0.2, 2.9, o.armadura!.M, E ? z + 1.4 : z - 0.8); if (!E) { for (let k = 0; k < 14; k++) { const h = (k / 14) * Math.PI * 2; l.bola(x + (L ? 0.9 : 0) + Math.cos(h) * 2.15, y + 0.1 + Math.sin(h) * 2.05, 0.45, '#d8a040', z + 2.2); } l.px((p) => { p(x - 0.6, y + 1.6, '#e8fbff', u, 2 * u); p(x - 0.3, y + 1.8, '#e8fbff', 2 * u, u); }); } return; }
  if (o.armadura?.tipo === 'sombras' || o.unico === 'nadie') { const c = o.unico === 'nadie' ? '#8a9ab0' : '#2a2238'; if (E) { l.cap(x - 0.3, y + 0.4, 2.75, x + 0.3, y + 0.4, 2.75, c, z + 1.6); l.cap(x, y - 1.4, 2.2, x, y - 2.6, 1.9, c, z + 1.6); } else if (L) l.curva([[x + 1.3, y + 2.3], [x - 1.2, y + 2.8], [x - 2.5, y + 0.2], [x - 1.6, y - 2.6]], 0.95, 1.35, c, z + 1.1, {}, 12); else { l.curva([[x - 2.2, y - 2.2], [x - 3, y + 1.6], [x, y + 3.6], [x + 3, y + 1.6], [x + 2.2, y - 2.2]], 1.05, 1.05, c, z + 1.2, {}, 16); } }
  tocado(l, o, [x, y], v, z);
}

/** la corona o el tocado de su rango */
function tocado(l: Lapiz, o: ReyFig, [x, y]: V2, v: Vista, z: number) {
  const L = v === 'L', E = v === 'E', a = o.metal, b = o.metal2, u = 1 / (ZF * 1.12), R = 2.5, X = x - (L ? 0.05 : 0), T: Op = { textura: 'pelo' };
  const c = (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, col: string, zz: number, t: Op = {}) => l.cap(x + x0, y + y0, r0, x + x1, y + y1, r1, col, zz, t);
  const corona = (n: number, alto: number, joyas: string[], base = 1.75, hueco = 0) => {
    for (let i = -8; i <= 8; i++) { const t = (i / 8) * 1.5, k = Math.sin(t) * R; l.cap(X + k, y + base + hueco - Math.cos(t) * 0.35, 0.62, X + k, y + base + 0.5 + hueco - Math.cos(t) * 0.35, 0.6, a, z + 1.5 + Math.cos(t) * 0.5); }
    for (let i = 0; i < n; i++) { const t = -1.4 + (i / (n - 1)) * 2.8, k = Math.sin(t) * R, h = alto * (n > 5 && i % 2 ? 0.65 : 1), y0 = y + base + 0.8 + hueco - Math.cos(t) * 0.3; l.tri([X + k - 0.62, y0], [X + k + 0.62, y0], [X + k * 1.1, y0 + h + 0.4], tono(a, 0.08), z + 1.9 + Math.cos(t) * 0.5, 0.45); l.bola(X + k * 1.1, y0 + h + 0.35, 0.34, tono(a, 0.3), z + 2.3); }
    l.px((p) => { p(X - R - 0.3, y + base - 0.55 + hueco, b, R * 2 + 0.6, u); if (!E) joyas.forEach((j, i) => { const k = X + (joyas.length === 1 ? 0 : -1.5 + (i * 3) / (joyas.length - 1)) + (L ? 0.5 : 0) - u; p(k, y + base + 0.55 + hueco, j, 2 * u, 2 * u); p(k, y + base + 0.55 + hueco, '#ffffff', u, u); }); });
  };
  if (o.complemento === 'diadema' && !/corona|rey|ducal|eter|emper|gafas|yelmo/.test(o.tocado)) { for (let i = -8; i <= 8; i++) { const t = (i / 8) * 1.5; l.bola(X + Math.sin(t) * R, y + 1.15 - Math.cos(t) * 0.3, 0.32, '#dce2ee', z + 1.6 + Math.cos(t) * 0.4); } if (!E) l.bola(X + (L ? 1.4 : 0), y + 1, 0.5, '#5fc8f0', z + 2.4); }
  switch (o.tocado) {
    case 'capucha': { // v0.99.499 (H044): disfrazado: capucha de tela, sin corona, con su esclavina sobre los hombros
      const osc = tono(b, -0.45), al = (q: number): V2 => [Math.sin(q) * 2.75, 0.25 + Math.cos(q) * 2.55];
      c(-1.7, -2.6, 1.05, 1.7, -2.6, 1.05, b, z + 1);
      if (E) { c(0, 0.2, 2.95, 0, 0.7, 2.75, a, z + 1.2); c(0, -0.9, 2.2, 0, -2, 1.7, a, z + 1.15); l.px((p) => { p(x - u / 2, y - 2, b, u, 4.6); }); break; }
      if (L) { c(-0.95, 0.35, 2.6, -0.55, 0.95, 2.35, a, z + 0.9); c(-1.5, -1.4, 1.7, -1, -2.2, 1.6, a, z + 0.85); c(-0.4, 2.2, 1.05, 0.7, 2.1, 0.95, a, z + 1.4); for (let i = 0; i <= 8; i++) { const t = i / 8; l.bola(x + 1.35 - t * 1.1 - Math.sin(t * 3.1) * 0.35, y + 2.35 - t * 4.7, 0.5, a, z + 1.6); l.bola(x + 1.75 - t * 1.1 - Math.sin(t * 3.1) * 0.35, y + 2.2 - t * 4.5, 0.3, osc, z + 1.8); } break; }
      c(-0.7, 1.95, 1.35, 0.7, 1.95, 1.35, a, z + 1.2); for (let i = -10; i <= 10; i++) { const [px, py] = al(i * 0.235); l.bola(x + px, y + py, 0.8, a, z + 1.5); l.bola(x + px * 0.8, y + 0.05 + py * 0.8, 0.34, osc, z + 1.9); } break;
    }
    case 'gorro': c(-0.6, 1.9, 1.9, 0.6, 1.9, 1.85, b, z + 1.1); c(-2, 1.35, 0.9, 2, 1.35, 0.9, '#b89a70', z + 1.7, T); l.curva([[x + (L ? -1 : 1.7), y + 2.2], [x + (L ? -2.6 : 3), y + 3.6], [x + (L ? -3.6 : 3.2), y + 5]], 0.55, 0.25, '#e04a3a', z + 1.9, T, 8); break;
    case 'yelmo': c(-0.45, 1, 2.35, 0.45, 1, 2.3, a, z + 1); c(-2.5, 0.95, 0.5, 2.5, 0.95, 0.5, b, z + 1.7); c(0, 3.2, 0.4, 0, 3.7, 0.35, '#e0b040', z + 1.4); if (!E) l.px((p) => { p(x + (L ? 1.2 : -u), y + 0.9, b, 2 * u, 1.5); for (const q of [-1.6, 0, 1.5]) p(x + q, y + 1.1, '#ffffff', u, u); }); else c(-1, -0.6, 1.4, 1, -0.6, 1.4, tono(a, -0.12), z + 1); break;
    case 'boina': c(-1.8, 1.95, 1.15, 1.6, 2.1, 1.25, b, z + 1.3); c(-2.6, 1.7, 0.85, -0.6, 2.6, 1.1, b, z + 1.35); c(-2.2, 1.2, 0.42, 2.3, 1.2, 0.42, a, z + 1.7); l.curva([[x + (L ? -1 : 1.4), y + 2.4], [x + (L ? -2.4 : 2.8), y + 4.2], [x + (L ? -4 : 3.6), y + 4]], 0.45, 0.4, '#f4efe4', z + 2, T, 8); break;
    case 'coronilla': corona(3, 0.8, [o.hebilla]); break; case 'ducal': corona(5, 0.8, ['#3a8ae0', '#d83a3a', '#3a8ae0']); break; case 'rey': corona(5, 1.15, ['#3a8ae0', '#d83a3a', '#3a9a5a']); c(-0.7, 2.1, 1.3, 0.7, 2.1, 1.3, '#a82a34', z + 0.9); break;
    case 'gafas': corona(5, 1.1, ['#d83a3a']); if (!E) l.px((p) => { for (const q of L ? [0.2, 1.7] : [-1.75, 0.45]) { p(x + q, y + 1.75, '#8a5a1a', 1.35, 1.1); p(x + q + u, y + 1.75 - u, '#7fd0e0', 1.35 - 2 * u, 1.1 - 2 * u); p(x + q + u, y + 1.75 - u, '#ffffff', u, u); } }); break;
    case 'copa': c(-1.1, 2.4, 1.35, 1.1, 2.4, 1.35, '#34363e', z + 1); c(-1.25, 4.2, 1.35, 1.25, 4.2, 1.35, '#34363e', z + 1); c(-3, 1.4, 0.45, 3, 1.4, 0.45, '#24262c', z + 1.8); corona(5, 0.35, ['#d83a3a'], 1.5); break;
    case 'eter': corona(5, 1.2, ['#c8f4ff', '#ffffff', '#c8f4ff'], 1.75, 0.5); l.px((p) => { for (const [q, w] of [[-3.4, 4.6], [3.3, 4], [0.4, 6.2]]) p(x + q, y + w, '#c8f4ff', u, u); }); break;
    case 'emperador': corona(7, 1.5, ['#3a8ae0', '#e03a3a', '#3a9a5a']); c(-0.7, 2.2, 1.4, 0.7, 2.2, 1.4, '#6a1c8a', z + 0.9); l.bola(x, y + 4.1, 0.55, a, z + 1.2); break;
  }
}

// ---------------- de un Rey a sus dibujos, guardados ----------------
const cache = new Map<string, HTMLCanvasElement>();
/** dir: 0 de frente, 1 de espaldas, 2 a la derecha, 3 a la izquierda (como en el juego). Los pies, a `piesRey(c)` casillas por encima del borde de abajo. */
export function fotoRey(o: ReyFig, clave: string, dir: number, a: AnimRey, i: number): HTMLCanvasElement {
  const f = a === 'andar' ? Math.floor(i * 2) / 2 : a === 'reposo' ? (i % 4 < 2 ? 0 : 2) : Math.floor(i), k = `${clave}|${dir}|${a}${f}`; let c = cache.get(k); if (c) return c;
  if (dir === 3) { const s = fotoRey(o, clave, 2, a, i); c = espejo(s); } else c = dibujarRey(o, dir === 0 ? 'F' : dir === 1 ? 'E' : 'L', a, f);
  if (cache.size > 420) cache.clear(); cache.set(k, c); return c;
}
function espejo(s: HTMLCanvasElement) { const c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const g = c.getContext('2d')!; g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(s, 0, 0); return hereda(s, c); }
/** se dibujan de antemano, de uno en uno y en los ratos libres, los gestos que hará con lo que lleva puesto: así el primer golpe no da un tirón */
let caliente = '', cola: [number, AnimRey, number][] = [], reloj = 0;
export function calentarRey(o: ReyFig, clave: string) {
  if (clave === caliente) return; caliente = clave; cola = [];
  for (const [a, n, paso] of [['andar', 4, 0.5], ['ataque', 4, 1], ['reves', 4, 1], ['reposo', 4, 2]] as const) for (const d of [2, 3, 0, 1]) for (let i = 0; i < n; i += paso) cola.push([d, a, i]);
  clearTimeout(reloj); const uno = () => { const q = cola.shift(); if (!q) return; fotoRey(o, clave, q[0], q[1], q[2]); reloj = window.setTimeout(uno, 30); }; reloj = window.setTimeout(uno, 60);
}
const TOCADOS = ['gorro', 'yelmo', 'boina', 'coronilla', 'ducal', 'rey', 'gafas', 'copa', 'eter', 'emperador'], ERA_SK = [1, 1, 2, 3, 4, 2, 3, 4, 5, 5];
export interface AspectoRey { ropa?: string; piel?: string; pelo?: string; ojos?: string; peinado?: string; barba?: string; marca?: string; complemento?: string; capa?: string; corona?: string; era?: number; clase?: string | null; armadura?: ReyFig['armadura']; unico?: ReyFig['unico'] }
/** la ficha del Rey a partir de su rango (piel `sk`) y de lo que ha elegido el jugador */
export function fichaRey(sk: number, k: PielRey, a: AspectoRey): ReyFig {
  const ropa = a.ropa ?? k.r, ropa2 = a.ropa ? tono(a.ropa, -0.28) : k.R, vacia = a.unico === 'vacia';
  return { piel: a.piel ?? '#f0c8a0', pelo: a.pelo ?? '#5a3a22', ojos: a.ojos ?? '#3a6ab8', peinado: a.peinado ?? 'corto', barba: a.barba ?? 'ninguna', marca: a.marca, complemento: a.complemento, ropa, ropa2, cuello: k.w, hebilla: k.hebilla, capa: a.unico === 'nadie' ? '#a8b8cc' : a.capa ?? ropa2,
    metal: a.corona ?? k.c, metal2: a.corona ? tono(a.corona, -0.3) : k.C, tocado: TOCADOS[sk] ?? 'rey', era: a.era ?? ERA_SK[sk] ?? 2, clase: a.clase, armadura: vacia ? { tipo: 'coraza', M: '#d08e2c', L: '#f4cc70' } : a.armadura, unico: a.unico };
}
/** a qué altura del borde de abajo pisa, en píxeles del dibujo */
export const PIES = (talla = 1, sentado = false) => ((SUELO + (sentado ? BAJO : 0)) * 1.12 * talla + 0.55) * ZF;
/** el Rey sin arma en el hueco cuadrado de 16×16 casillas de siempre (cuevas, salas, retratos del menú) */
export function reyCuadro(o: ReyFig, dir: number, a: AnimRey, i: number): HTMLCanvasElement {
  const Z = 4, c = document.createElement('canvas'); c.width = c.height = 16 * Z; const g = c.getContext('2d', { willReadFrequently: true })!;
  const s = conCuadro(o, dir, a, i, Z); const D = densidad(s), px = Math.round((SUELO * SALA + 0.55) * D); if (dir === 3) { g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(s, Math.round((c.width - s.width) / 2), c.height - s.height + px - 4); return marcar(c, Z);
}
const SALA = 0.82;
function conCuadro(o: ReyFig, dir: number, a: AnimRey, i: number, Z: number) { return conEscala(SALA, Z, () => { const v: Vista = dir === 0 ? 'F' : dir === 1 ? 'E' : 'L', l = new Lapiz(W, H); l.dy = SUELO; cuerpo(l, o, posar(v, a, i, 'punos'), v); return l.acabar(); }); }
