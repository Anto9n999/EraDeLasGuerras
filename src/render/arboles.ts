// Dibujos pixel art de las 100 especies de árbol: 17 siluetas × colores de cada especie.
// Letras: d/g/G/H = copa (sombra, oscuro, base, brillo), t/T = tronco, a/A = frutos/flores, s = sombra en el suelo.
import { ESPECIES, esCaduco, type Especie, type Forma } from '../mundo/arboles';
import { arteArbol } from './sprites';

const FORMAS: Record<Forma, string[]> = {
  redondo: [
    '.....dddddd.....', '...ddGGGGGGdd...', '..dGGGHHGGGGGd..', '.dGGHHHHGGGaGGd.', '.dGGHHGGGGGGGGd.',
    'dGGGGGGGGGGGGGGd', 'dGGaGGGGGGGGGGgd', 'dGGGGGGGGGGaGggd', 'dgGGGGGGGGGGgggd', '.dgGGGGGGGGgggd.',
    '.ddgggGGgggggdd.', '..ddggggggggdd..', '....dddttddd....', '......tTTt......', '......tTTt......', '....sstTTtss....',
  ],
  pino: [
    '.......dd.......', '......dGGd......', '.....dGHGGd.....', '......dGGd......', '.....dGHGGd.....',
    '....dGHGGGGd....', '.....dGGGGd.....', '....dGHGGGGd....', '...dGHGGGGGGd...', '..dGGGGGGGGgGd..',
    '...ddgggggggd...', '......tTTt......', '......tTTt......', '....sstTTtss....',
  ],
  abeto: [
    '.....dd.....', '....dGGd....', '....dGHd....', '...dGGGGd...', '....dGHd....', '...dGHGGd...',
    '..dGGGGGGd..', '...dGHGGd...', '..dGHGGGGd..', '.dGGGGGGGGd.', '..dGHGGGGd..', '.dGHGGGGGGd.',
    'dGGGGGGGGGgd', '.ddgggggggd.', '.....tT.....', '.....tT.....', '...sstTss...',
  ],
  acacia: [
    '..dGGGGGGGGGd...', '.dGGHHGGGaGGGGd.', '..ddggggggggdd..', '......tt.t......', '.......tt.......',
    '.......tT.......', '.......tT.......', '.....sstTss.....',
  ],
  paraguas: [
    '...dddddddddd...', '.ddGGHHGGGaGGdd.', 'dGGHHGGGGGGGGGGd', 'dgGGGGGGGGGGGggd', '.ddggggggggggdd.',
    '......t..t......', '.......tt.......', '.......tT.......', '.......tT.......', '.......tT.......', '.....sstTss.....',
  ],
  palmera: [
    '..dd......dd..', '.dGGd....dGGd.', 'dG..Gd..dG..Gd', '.....dGGd.....', '...ddGHHGdd...', '..dG..aa..Gd..',
    '.d....tT....d.', '......tT......', '.......tT.....', '.......tT.....', '.......tT.....', '......tT......',
    '......tT......', '....sstTss....',
  ],
  sauce: [
    '....dddddd....', '..ddGGHHGGdd..', '.dGGHHGGGGGGd.', 'dGGGGGGGGGGGGd', 'dGgGgGGgGgGgGd', 'dg.g.gtTg.g.gd',
    'dg.g.gtTg.g.gd', '.g.g..tT..g.g.', '.g....tT....g.', '......tT......', '....sstTss....',
  ],
  cipres: [
    '...dd...', '..dGGd..', '..dGHd..', '.dGGHGd.', '.dGHGGd.', '.dGHGad.', '.dGGGGd.', 'dGHGGGgd',
    'dGGaGGgd', 'dGGGGggd', '.dGGggd.', '.dggggd.', '..dddd..', '...tT...', '..stTs..',
  ],
  alamo: [
    '...dddd...', '..dGGHGd..', '.dGGHHGGd.', '.dGHHGGGd.', 'dGGHGGaGGd', 'dGGGGGGGGd', 'dGaGGGGGgd',
    'dGGGGGGggd', '.dGGGGggd.', '.dgggggd..', '..ddddd...', '....tT....', '....Tt....', '....tT....', '...stTs...',
  ],
  baobab: [
    '..dGd.dGGd.dGd..', '.dGHGdGHGGdGGGd.', '..ddtd.dd.dtdd..', '.....t.tt.t.....', '.....tTTTTt.....',
    '.....tTTTTt.....', '.....tTaTTt.....', '....tTTTTTTt....', '....tTTTTTTt....', '...sstTTTTtss...',
  ],
  frutal: [
    '...dddddd...', '.ddGGHHGGdd.', 'dGGaHHGGGaGd', 'dGGGGGaGGGGd', 'dGaGGGGGGagd', 'dgGGGaGGgggd',
    '.ddgggggggd.', '...dddtTd...', '.....tT.....', '.....tT.....', '...sstTss...',
  ],
  seco: [
    '..a...t..a..', '...t.t..t...', 'a..tt..t...a', '.t..t.tt..t.', '..t.tTt..t..', '...ttTt.t...',
    '....tTtt....', '.....tT.....', '.....tT.....', '.....tT.....', '...sstTss...',
  ],
  hongo: [
    '...dddddd...', '.ddGaGGaGdd.', 'dGGGGHHGGaGd', 'dGaGHHGGGGGd', 'dggggggggggd', '.dddttTTddd.',
    '....tTTT....', '....tTTT....', '....tTTT....', '...ttTTTt...', '..sstTTTtss.',
  ],
  cristal: [
    '.....dH.....', '....dGHd....', '..d.dGHd.d..', '.dHddGGddHd.', '.dGHdGGdGGd.', '..dGGdGdGd..',
    '...dGGGGd...', '....dGGd....', '.....tT.....', '.....tT.....', '...sstTss...',
  ],
  engranaje: [
    '....d..d....', '..dGGddGGd..', '.dGHHGGGGGd.', 'ddGHaaaaGGdd', '.dGHa..aGGd.', '.dGGa..aGgd.',
    'ddGGaaaaggdd', '.dGGGGGgggd.', '..dggddggd..', '....d..d....', '.....tT.....', '.....tT.....', '...sstTss...',
  ],
  helecho: [
    '.dG......Gd.', 'dGGd....dGGd', 'G..dG..Gd..G', '....dGGd....', '..dGGHHGGd..', '.dG..HH..Gd.',
    'dG...tT...Gd', '.....tT.....', '.....tT.....', '.....tT.....', '...sstTss...',
  ],
  mangle: [
    '...dddddd...', '.ddGGHHGGdd.', 'dGGGHHGGGaGd', 'dgGGGGGGGggd', '.ddggggggdd.', '....tTTt....',
    '...t.tT.t...', '..t.t..t.t..', '.t..t..t..t.', 'sss.s..s.sss',
  ],
};

/** Aclara (f > 0) u oscurece (f < 0) un color #rrggbb. */
function tono(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f)));
  return '#' + c.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}

/** solo llevan fruta en la copa los frutales que dan fruta (manzano, naranjo, higuera…). Los de flor (cerezo, almendro, jacarandá) la llevan en el color de la copa:
 *  con flores sueltas parecían bolitas pegadas (25-12-2026) */
const daFruta = (e: Especie) => !!e.acento && parseInt(e.acento.slice(5, 7), 16) < 200;
/** copas de hojas: lisas, sin puntos de color, salvo la fruta de los frutales */
const DE_HOJA = new Set<Forma>(['redondo', 'pino', 'abeto', 'acacia', 'paraguas', 'sauce', 'cipres', 'alamo', 'baobab', 'frutal', 'mangle']);
function paleta(e: Especie): Record<string, string> {
  const p: Record<string, string> = {
    d: tono(e.hoja, -0.42), g: tono(e.hoja, -0.22), G: e.hoja, H: e.nieve ? '#f4f8fb' : tono(e.hoja, 0.3),
    t: tono(e.tronco, -0.25), T: e.tronco, s: 'rgba(0,0,0,0.22)',
  };
  // Sin acento, los frutos se ven como copa (o como rama en los árboles secos).
  const acento = DE_HOJA.has(e.forma) && !(e.forma === 'frutal' && daFruta(e)) ? undefined : e.acento;
  p.a = acento ?? (e.forma === 'seco' ? p.t : e.hoja);
  p.A = acento ? tono(acento, 0.4) : p.a;
  return p;
}

import { spriteArbol as spriteVariedad } from './variedades';
import { ARBOLES as VARIEDADES } from '../juego/variedades';
import { escalaPropia } from '../juego/escalas';

export type Estacion = 'primavera' | 'verano' | 'otono' | 'invierno';
const OTONO = ['#b8682e', '#c0903a', '#a8442e', '#98562e', '#c4a048'];

/** Cómo es la especie en esa estación: en otoño las caducas amarillean/enrojecen; en invierno se quedan sin hoja
 *  y las coníferas y perennes de sitios fríos llevan nieve. */
function enEstacion(e: Especie, est: Estacion, i: number): Especie {
  if (est === 'otono' && esCaduco(e)) return { ...e, hoja: OTONO[i % OTONO.length], acento: undefined };
  if (est === 'invierno') {
    if (esCaduco(e)) return { ...e, forma: 'seco', acento: '#f4f8fb' };
    if (e.zona === 'frio' || e.zona === 'montana') return { ...e, nieve: true };
  }
  return e;
}

// VISTA 3D: forma del modelo y colores (copa, tronco, fruto) de cada especie en cada estación
const FORMA_VAR: Record<string, string> = { copa: 'redondo', ovalo: 'alamo', sombrilla: 'paraguas', retorcido: 'acacia', manglar: 'mangle' };
const mezclar = (a: string, b: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
/** los verdes de una especie según la estación: en invierno, hondos y fríos bajo la nieve; en otoño, algo tostados. Lo que no es verde (cerezos, árboles mágicos) no cambia */
const verdeEn = (c: string, est: Estacion): string => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); if (g <= r || g <= b) return c; return est === 'invierno' ? mezclar(c, '#3a5a60', 0.6) : est === 'otono' ? mezclar(c, '#6e7236', 0.3) : c; };
export const estacionado = (t: [string, string, string], est: Estacion): [string, string, string] => [verdeEn(t[0], est), est === 'invierno' ? mezclar(t[1], '#4c4654', 0.35) : t[1], verdeEn(t[2], est)];
const vistas3D = new Map<string, { m: string; t: [string, string, string] }>();
export function especie3D(i: number, est: Estacion): { m: string; t: [string, string, string] } {
  const clave = i + est; let q = vistas3D.get(clave); if (q) return q; const b = ESPECIES[i], d = b.pintor ? VARIEDADES[b.pintor] : null;
  if (d) { const pelado = !!d.caduco && est === 'invierno', flor = d.flor && est === 'primavera', c = d.caduco && est === 'otono' ? (d.fantasia ? d.c2 : OTONO[i % OTONO.length]) : flor ? mezclar(d.c1, d.flor!, 0.55) : d.c1; q = { m: 'a_' + (pelado ? 'seco' : FORMA_VAR[d.forma] ?? d.forma), t: [c, d.tronco, pelado ? '#f4f8fb' : d.flor ?? d.c2] }; }
  else { const e = enEstacion(b, est, i); q = { m: 'a_' + (e.forma === 'frutal' && !daFruta(e) ? 'redondo' : e.forma), t: [e.nieve ? mezclar(e.hoja, '#eef6fc', 0.5) : e.hoja, e.tronco, e.acento ?? (e.forma === 'seco' ? e.tronco : tono(e.hoja, 0.25))] }; }
  if (b.zona !== 'selva') q = { m: q.m, t: estacionado(q.t, est) }; vistas3D.set(clave, q); return q;
}

/** Tamaño respecto a su dibujo (los árboles miden varias veces lo que el Rey, como en ESCALA_DECO). */
const ESCALA_FORMA: Partial<Record<Forma, number>> = { acacia: 2.0, paraguas: 2.1, mangle: 2.0, hongo: 2.0, cristal: 2.0, helecho: 2.0, seco: 2.2, baobab: 2.4, cipres: 2.2, alamo: 2.2, frutal: 2.1 };
const escalas = new WeakMap<HTMLCanvasElement, number>();
/** Escala con la que se dibuja un sprite de árbol (undefined si no es uno de estos). */
export const escalaArbol = (s: HTMLCanvasElement) => escalas.get(s);

const CON_HOJAS = new Set<Forma>(['redondo', 'acacia', 'paraguas', 'sauce', 'alamo', 'baobab', 'frutal', 'mangle', 'cipres']);
const cache = new Map<string, HTMLCanvasElement>();
/** Sprite de la especie i en la estación dada (se dibuja la primera vez que hace falta). */
export function spriteArbol(i: number, est: Estacion = 'verano'): HTMLCanvasElement {
  const pid = ESPECIES[i].pintor;
  if (pid) { const v = spriteVariedad(pid, est), k = escalaPropia.get(v); if (k) escalas.set(v, k); return v; }
  const clave = i + est;
  let c = cache.get(clave);
  if (!c) {
    const e = enEstacion(ESPECIES[i], est, i);
    c = arteArbol(FORMAS[e.forma], paleta(e), CON_HOJAS.has(e.forma));
    escalas.set(c, (ESCALA_FORMA[ESPECIES[i].forma] ?? 2.3) / 2); // v0.99.385: dibujo al doble de detalle
    cache.set(clave, c);
  }
  return c;
}
