/** v0.99.276: ANIMACIONES DE LOS SERES VIVOS en pixel art, sacadas del dibujo de cada uno (los 2 fotogramas de andar).
 *  Todo se mueve a PÍXEL ENTERO, nada se escala ni se emborrona, como un animador de sprites.
 *  v0.99.282: sin deformar: cada fotograma recoloca las piezas (piernas, cuerpo, arma) y el arma gira en ángulos rectos (ver `rig`).
 *  - reposo (4): respira; la mitad de arriba baja 1 px y vuelve (más píxeles en los sprites grandes).
 *  - andar (4): el cuerpo baja cuando el pie toca el suelo y sube en el paso (v0.99.280), con los pies siempre apoyados.
 *  - golpes (4, v0.99.280): preparación (justo antes de golpear), golpe muy rápido con estela, final mantenido y vuelta.
 *    Tajo, estocada, mazazo o embestida según el arma o el cuerpo (ver `gesto`). Los tiempos van en `fotogramaGolpe`.
 *  - disparo (4): apunta, retrocede con el disparo, mantiene y vuelve.
 *  - herido (2): destello blanco puro y retroceso, luego tinte rojo.
 *  - muerte (4): se tambalea hacia atrás, se dobla y cae tumbado (giro exacto de 90 grados, sin emborronar).
 *  Los sprites miran a la derecha. Todo va en caché por dibujo. */
import { hereda } from './hd';
/** Figuras con cada fotograma dibujado de verdad (render/figuras/): su lienzo base sabe dar cualquier pose. En «andar», `i` admite decimales (8 pasos por ciclo). */
export type Poses = (a: Anim, i: number) => HTMLCanvasElement;
const propias = new WeakMap<HTMLCanvasElement, Poses>();
export const conPoses = (c: HTMLCanvasElement, f: Poses) => { propias.set(c, f); return c; };
export const tienePoses = (c: HTMLCanvasElement) => propias.has(c);
/** Una copia retocada (los colores del ejército…) de una figura con poses: el mismo retoque, en cada fotograma y solo cuando se pide. */
export function derivar(src: HTMLCanvasElement, dst: HTMLCanvasElement, retoca: (c: HTMLCanvasElement) => HTMLCanvasElement) {
  const P = propias.get(src); if (!P) return dst;
  const m = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>(); return conPoses(dst, (a, i) => { const o = P(a, i); let c = m.get(o); if (!c) { c = hereda(o, retoca(o)); m.set(o, c); } return c; });
}
export type Anim = 'reposo' | 'andar' | 'ataque' | 'estocada' | 'mazazo' | 'embestida' | 'disparo' | 'herido' | 'muerte';
export const FOTOGRAMAS: Record<Anim, number> = { reposo: 4, andar: 4, ataque: 4, estocada: 4, mazazo: 4, embestida: 4, disparo: 4, herido: 2, muerte: 4 };
/** v0.99.278: cada cuerpo a cuerpo golpea a su manera: tajo (espadas, por defecto), estocada (lanzas y picas: el brazo sale recto),
 *  mazazo (mazas, hachas, martillos y grandullones: se echa atrás y descarga de arriba abajo) y embestida (bestias y jinetes: todo el cuerpo se lanza). */
export type Gesto = 'ataque' | 'estocada' | 'mazazo' | 'embestida';
const RE_BESTIA = /^(raptor|iguana|triceratops|trex|estegosaurio|braquiosaurio|espinosaurio|anquilosaurio|varano|wyvern|grifo|hidra|manticora|llama_llamas|quimera|dragon|draco|pterodactilo|salamandra|cangrejo|rata|lobo|oso|morsa|mamut|trompapala|huargo|tigre|rinoceronte|dientes_sable|hiena|lince|gloton|uro|aguila|arana|ciervo|jabali|sapo|escorpion|tortuga|sanguijuela|rana|nube|serpiente|cocodrilo|garza|gusano|wyrm|sierpe|escarabajo|mantis|escolopendra|polilla|abeja|hormiga|halcon|buho|madre_manada|behemot|carcoma|ahogapozos|bruma|cieno|arpia|automata_perro|gorrion|vencejo|chova|colibri|cormoran|gaviota|alcatraz|frailecillo|cuervo|quebrantahuesos|condor|roc_|albatros|ave_trueno|drake|reptil|titan_grieta)|jinete|caballeria|bestia|perro|sabueso|fiera/;
const RE_MAZA = /maza|martillo|hach|garrote|bruto|ogro|troll|gigante|golem|coloso|yeti|ariete|rompe|matagigantes|desguazador|mecha|automata|^ent_|senor_bosque|musgoso|minotauro|berserk|verdugo|ciclope|titan|aparecido|carambano/;
const RE_LANZA = /lanc|lanza|pica|alabard|tridente|arpon|legionario|pretoriano|hoplita|falange|duelista|centinela|guardia_real|infante|montaraz|cazador|monje/;
export function gesto(tipo: string, bestia = false): Gesto {
  if (bestia || RE_BESTIA.test(tipo)) return 'embestida';
  if (RE_MAZA.test(tipo)) return 'mazazo';
  return RE_LANZA.test(tipo) ? 'estocada' : 'ataque';
}

interface Datos { w: number; h: number; d: Uint8ClampedArray; x0: number; x1: number; y0: number; y1: number }
const datos = new WeakMap<HTMLCanvasElement, Datos>();
function leer(c: HTMLCanvasElement): Datos {
  let r = datos.get(c); if (r) return r;
  const w = c.width, h = c.height, d = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h).data;
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { x0 = 0; x1 = w - 1; y0 = 0; y1 = h - 1; }
  r = { w, h, d, x0, x1, y0, y1 }; datos.set(c, r); return r;
}
/** píxeles que se mueve según el tamaño: 1 en los de 16, 2 en los de 32+, 3 en los enormes */
const unidad = (D: Datos) => Math.max(1, Math.round((D.y1 - D.y0 + 1) / 22));

/** Lienzo nuevo de w×h a partir de una función que dice, para cada píxel de destino, de qué píxel del origen sale. */
function hacer(D: Datos, w: number, h: number, de: (x: number, y: number) => number, tinte?: (p: number[], x: number, y: number) => number[]): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!, im = g.createImageData(w, h), o = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = de(x, y); if (i < 0 || D.d[i * 4 + 3] === 0) continue;
    let p = [D.d[i * 4], D.d[i * 4 + 1], D.d[i * 4 + 2], D.d[i * 4 + 3]];
    if (tinte) p = tinte(p, x, y);
    o.set(p, (y * w + x) * 4);
  }
  g.putImageData(im, 0, 0); return c;
}
const idx = (D: Datos, x: number, y: number) => (x < 0 || y < 0 || x >= D.w || y >= D.h ? -1 : D.d[(y * D.w + x) * 4 + 3] ? y * D.w + x : -1);
/** fila de la cintura: la mitad de arriba es la que respira, se inclina y se dobla */
const cintura = (D: Datos) => D.y0 + Math.round((D.y1 - D.y0 + 1) * 0.52);

/** La mitad de arriba movida EN BLOQUE (dy hacia abajo, dx de lado), sin torcer nada; la de abajo quieta. Para los que no tienen piernas. */
function torso(D: Datos, pad: number, dy: number, dx = 0): HTMLCanvasElement {
  const cut = cintura(D);
  return hacer(D, D.w + pad * 2, D.h, (x, y) => {
    const sx = x - pad;
    const yu = y - dy;
    if (yu >= D.y0 && yu < cut) { const i = idx(D, sx - dx, yu); if (i >= 0) return i; }
    return y >= cut ? idx(D, sx, y) : -1;
  });
}

/* ---------- v0.99.282: ANIMACIÓN POR PIEZAS. Nada se tuerce ni se estira: cada fotograma vuelve a colocar las piezas del dibujo
   (piernas, cuerpo y arma) en su sitio, a píxel entero, y el arma gira en ángulos rectos exactos alrededor de la mano.
   Las piernas se separan del dibujo por el hueco entre los pies; el arma la marca quien pinta la tropa (`marcarArma`). ---------- */
const armas = new WeakMap<HTMLCanvasElement, Uint8Array>();
/** Quien pinta una tropa con arma dice qué píxeles son del arma (los que pintó encima, del lado de la mano). */
export function marcarArma(c: HTMLCanvasElement, antes: Uint8ClampedArray, xMin: number) {
  const w = c.width, h = c.height, d = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h);
  let n = 0;
  for (let y = 0; y < h; y++) for (let x = xMin; x < w; x++) { const k = (y * w + x) * 4; if (d[k + 3] && (d[k] !== antes[k] || d[k + 1] !== antes[k + 1] || d[k + 2] !== antes[k + 2] || d[k + 3] !== antes[k + 3])) { m[y * w + x] = 1; n++; } }
  if (n) armas.set(c, m);
}
/** Las copias recoloreadas (clanes, colores del reino) siguen sabiendo dónde está el arma. */
export function heredaArma<T extends HTMLCanvasElement>(src: HTMLCanvasElement, dst: T): T {
  const m = armas.get(src); if (m && src.width === dst.width && src.height === dst.height) armas.set(dst, m); return hereda(src, dst);
}
interface Rig { D: Datos; u: number; arma: number[]; cuerpo: number[]; A: number[]; B: number[]; top: number; n: number; px: number; py: number; vertical: boolean }
const rigs = new WeakMap<HTMLCanvasElement, Rig>();
function rig(c: HTMLCanvasElement): Rig {
  let r = rigs.get(c); if (r) return r;
  const D = leer(c), u = unidad(D), m = armas.get(c), H = D.y1 - D.y0 + 1, cx = (D.x0 + D.x1) / 2;
  const es = (x: number, y: number) => D.d[(y * D.w + x) * 4 + 3] > 0 && !(m && m[y * D.w + x]);
  // piernas: filas de abajo arriba con un hueco entre los pies que sigue al de la fila de abajo
  const corte = new Map<number, number>(); let prev: number[] | null = null, top = D.y1 + 1;
  for (let y = D.y1; y >= D.y1 - Math.max(1, Math.round(H * 0.45)) + 1 && y > D.y0; y--) {
    const runs: number[][] = []; let a = -1;
    for (let x = D.x0; x <= D.x1 + 1; x++) { const v = x <= D.x1 && es(x, y); if (v && a < 0) a = x; if (!v && a >= 0) { runs.push([a, x - 1]); a = -1; } }
    const gaps: number[][] = []; for (let i = 1; i < runs.length; i++) gaps.push([runs[i - 1][1] + 1, runs[i][0] - 1]);
    const pv: number[] | null = prev, cand: number[][] = pv ? gaps.filter((q) => q[0] <= pv![1] + 1 && q[1] >= pv![0] - 1) : gaps;
    if (!cand.length) break;
    const ref = pv ? (pv[0] + pv[1]) / 2 : cx, g: number[] = cand.reduce((b: number[], q: number[]) => (Math.abs((q[0] + q[1]) / 2 - ref) < Math.abs((b[0] + b[1]) / 2 - ref) ? q : b));
    corte.set(y, (g[0] + g[1]) / 2); prev = g; top = y;
  }
  const n = D.y1 - top + 1, conPiernas = n >= 2;
  const arma: number[] = [], cuerpo: number[] = [], A: number[] = [], B: number[] = [];
  let ax0 = D.w, ax1 = -1, ay0 = D.h, ay1 = -1;
  for (let y = D.y0; y <= D.y1; y++) for (let x = D.x0; x <= D.x1; x++) {
    const i = y * D.w + x; if (!D.d[i * 4 + 3]) continue;
    if (m && m[i]) { arma.push(i); if (x < ax0) ax0 = x; if (x > ax1) ax1 = x; if (y < ay0) ay0 = y; if (y > ay1) ay1 = y; continue; }
    if (conPiernas && y >= top) (x < corte.get(y)! ? A : B).push(i); else cuerpo.push(i);
  }
  // la mano: a media altura del cuerpo, en la columna del arma más cercana al cuerpo
  const py = Math.max(ay0, Math.min(ay1, Math.round(D.y0 + H * 0.58)));
  let px = ax1; for (const i of arma) if (((i / D.w) | 0) === py) px = Math.min(px, i % D.w);
  if (px < 0) px = ax0;
  r = { D, u, arma, cuerpo, A, B, top, n: conPiernas ? n : 0, px, py, vertical: ay1 - ay0 + 1 >= (ax1 - ax0 + 1) * 1.5 };
  rigs.set(c, r); return r;
}
/** Una pieza colocada: desplazada (dx, dy), con giro recto alrededor de la mano (1 = hacia delante, -1 = hacia atrás)
 *  o, si es pierna, con el pie adelantado `paso` píxeles (la pierna se dibuja en diagonal escalonada) y levantada `alza`. */
interface Capa { px: number[]; dx?: number; dy?: number; gira?: 1 | -1; paso?: number; alza?: number }
function componer(R: Rig, capas: Capa[], tinte?: (p: number[]) => number[]): HTMLCanvasElement {
  const D = R.D, pos = (c: Capa, i: number): [number, number] => {
    let x = i % D.w, y = (i / D.w) | 0;
    if (c.gira) { const ox = x - R.px, oy = y - R.py; [x, y] = c.gira > 0 ? [R.px - oy, R.py + ox] : [R.px + oy, R.py - ox]; }
    if (c.paso && R.n > 1) x += Math.round((c.paso * (y - R.top)) / (R.n - 1));
    return [x + (c.dx ?? 0), y + (c.dy ?? 0) - (c.alza ?? 0)];
  };
  let mn = 0, mx = D.w - 1;
  for (const c of capas) for (const i of c.px) { const [x] = pos(c, i); if (x < mn) mn = x; if (x > mx) mx = x; }
  const P = Math.max(-mn, mx - (D.w - 1)), W = D.w + P * 2;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = D.h;
  const g = cv.getContext('2d')!, im = g.createImageData(W, D.h), o = im.data;
  for (const c of capas) for (const i of c.px) {
    const [x, y] = pos(c, i); if (y < 0 || y >= D.h) continue;
    let p = [D.d[i * 4], D.d[i * 4 + 1], D.d[i * 4 + 2], D.d[i * 4 + 3]]; if (tinte) p = tinte(p);
    o.set(p, (y * W + x + P) * 4);
  }
  g.putImageData(im, 0, 0); return cv;
}
/** ¿El segundo dibujo es solo el primero subido un píxel? Entonces no tiene pasos propios y las piernas las mueve el esqueleto. */
function soloSubido(a: HTMLCanvasElement, b: HTMLCanvasElement) {
  if (a === b) return true;
  if (a.width !== b.width || a.height !== b.height) return false;
  const A = leer(a), B = leer(b), w = A.w;
  for (let y = 0; y < A.h; y++) for (let x = 0; x < w; x++) { const pa = y + 1 < A.h ? A.d[((y + 1) * w + x) * 4 + 3] : 0; if ((pa > 0) !== (B.d[(y * w + x) * 4 + 3] > 0)) return false; }
  return true;
}
/** Golpes con arma: [cuerpo dx, cuerpo dy, arma dx, arma dy, giro] por fotograma (preparación, golpe, final mantenido, vuelta). */
type Pose = [number, number, number, number, -1 | 0 | 1];
const POSES: Record<'ataque' | 'estocada' | 'mazazo', (u: number, v: boolean) => Pose[]> = {
  // tajo: echa el arma atrás y arriba, la baja de golpe hacia delante (girada), se queda abajo y vuelve
  ataque: (u, v) => [[-u, 0, -u * 2, -u, 0], [u, 0, u, 0, v ? 1 : 0], [u, u, u, u, v ? 1 : 0], [0, 0, u, 0, 0]],
  // estocada: baja la lanza en horizontal, la recoge, la clava lejos, la mantiene y la vuelve a levantar
  estocada: (u, v) => [[-u, 0, -u * 2, 0, v ? 1 : 0], [u, 0, u * 3, 0, v ? 1 : 0], [u, 0, u * 3, 0, v ? 1 : 0], [0, 0, u, 0, 0]],
  // mazazo: levanta el arma por encima de la cabeza, descarga hacia delante con todo el peso y se hunde
  mazazo: (u, v) => [[-u, 0, -u, -u * 2, 0], [u, u, u * 2, u, v ? 1 : 0], [u, u, u * 2, u * 2, v ? 1 : 0], [0, 0, u, 0, 0]],
};
/** Sin arma marcada: solo el cuerpo (con lo que lleve en la mano) se echa atrás y adelante sobre las piernas plantadas. */
const POSES_CUERPO: Record<'ataque' | 'estocada' | 'mazazo', (u: number) => number[][]> = {
  ataque: (u) => [[-u, 0], [u * 2, 0], [u * 2, u], [u, 0]],
  estocada: (u) => [[-u * 2, 0], [u * 3, 0], [u * 3, 0], [u, 0]],
  mazazo: (u) => [[-u, -u], [u * 2, u], [u * 2, u * 2], [u, 0]],
};

/** Estela del golpe (un solo fotograma, el de más velocidad), como en los juegos de pixel art: solo donde no hay cuerpo.
 *  Tajo y mazazo: arco de barrido delante (de arriba hacia delante); estocada: rayas rectas hacia delante a la altura del brazo;
 *  embestida: rayas de velocidad detrás. Grosor de 1 px en los pequeños, más en los grandes; puntas más finas. */
function estela(c: HTMLCanvasElement, a: Anim, u: number): HTMLCanvasElement {
  const w = c.width, h = c.height, g = c.getContext('2d', { willReadFrequently: true })!, im = g.getImageData(0, 0, w, h), d = im.data;
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return c;
  const H = y1 - y0 + 1, pon = (x: number, y: number, f: number) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; const k = (y * w + x) * 4; if (d[k + 3]) return; d[k] = 255; d[k + 1] = 250; d[k + 2] = 225; d[k + 3] = Math.round(120 + 110 * f); };
  const arco = (cx: number, cy: number, r: number, a0: number, a1: number) => {
    for (let t = 0; t <= 1; t += 0.02) { const an = a0 + (a1 - a0) * t, f = Math.sin(Math.PI * t), grueso = Math.max(1, Math.round(u * 1.6 * f)); for (let q = 0; q < grueso; q++) pon(cx + Math.cos(an) * (r - q), cy + Math.sin(an) * (r - q), f); }
  };
  const cx = (x0 + x1) / 2;
  if (a === 'ataque') arco(cx, y0 + H * 0.5, H * 0.58, -Math.PI * 0.45, Math.PI * 0.2);
  else if (a === 'mazazo') arco(cx + u, y0 + H * 0.62, H * 0.66, -Math.PI * 0.55, Math.PI * 0.05);
  else if (a === 'estocada') { for (const [fy, l] of [[0.38, 5], [0.5, 7], [0.62, 4]] as const) { const y = Math.round(y0 + H * fy); for (let x = 0; x < l * u; x++) pon(cx + u * 2 + x, y, 1 - x / (l * u)); } }
  else for (const [fy, l] of [[0.25, 4], [0.42, 6], [0.6, 3]] as const) { // embestida: detrás de la espalda
    const y = Math.round(y0 + H * fy); let xb = x0; while (xb < x1 && !d[(y * w + xb) * 4 + 3]) xb++;
    for (let x = 1; x <= l * u; x++) pon(xb - u - x, y, 1 - x / (l * u));
  }
  g.putImageData(im, 0, 0); return c;
}
/** Fotograma del golpe según los milisegundos desde que golpeó (-1 = ya acabó): golpe rápido, final mantenido, vuelta. */
export const fotogramaGolpe = (ms: number) => (ms < 70 ? 1 : ms < 230 ? 2 : ms < 340 ? 3 : -1);
const cache = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>();
/** Fotograma i de la animación `a` a partir de los fotogramas base de andar. `inerte`: máquinas y vehículos (no respiran). */
export function fotograma(base: HTMLCanvasElement[], a: Anim, i: number, inerte = false): HTMLCanvasElement {
  const n = FOTOGRAMAS[a]; i = ((i % n) + n) % n;
  const P = propias.get(base[0]); if (P) return P(a, i);
  i = Math.floor(i); const b0 = base[0], src = a === 'andar' ? base[(i >> 1) % base.length] : b0;
  let m = cache.get(src); if (!m) { m = new Map(); cache.set(src, m); }
  const k = `${a}${i}${inerte ? 'i' : ''}`; let c = m.get(k); if (c) return c;
  const D = leer(src), u = unidad(D);
  if (inerte) {
    if (a === 'andar') c = src;
    else if (a === 'muerte') c = hacer(D, D.w, D.h, (x, y) => idx(D, x, y - i * u * 2), (p, _x, y) => { const f = 0.75 - i * 0.12; const ch = (y * 7 + i) % 5 === 0; return [p[0] * f + (ch ? 40 : 0), p[1] * f * 0.9, p[2] * f * 0.8, p[3]]; });
    else if (a === 'herido') c = hacer(D, D.w, D.h, (x, y) => idx(D, x + u, y), (p) => (i ? [Math.min(255, p[0] + 40), p[1] * 0.8, p[2] * 0.8, p[3]] : [p[0] + (255 - p[0]) * 0.65, p[1] + (255 - p[1]) * 0.65, p[2] + (255 - p[2]) * 0.65, p[3]]));
    else if (a !== 'reposo') c = hacer(D, D.w + u * 2, D.h, (x, y) => idx(D, x - [0, 2, 2, 1][i] * u, y)); // retrocede, sacudida, se mantiene, vuelve
    else c = src; // reposo: quieta
  } else {
    // v0.99.282: el esqueleto del dibujo base: piernas A (la de atrás) y B (la de delante), cuerpo y arma
    const propio = a === 'andar' && base.length > 1 && !soloSubido(base[0], base[1]);
    const R = rig(propio ? src : b0), L = R.n > 0, { arma, cuerpo, A, B } = R;
    const todo = (dx: number, dy: number, pa = 0, pb = 0): Capa[] => [{ px: A, dx, dy, paso: pa }, { px: B, dx, dy, paso: pb }, { px: cuerpo, dx, dy }, { px: arma, dx, dy }];
    if (a === 'reposo') c = i < 2 ? src : L ? componer(R, [{ px: A }, { px: B }, { px: cuerpo, dy: u }, { px: arma, dy: u }]) : torso(D, 0, u);
    else if (a === 'andar') {
      if (propio) c = i % 2 ? src : L ? componer(R, [{ px: A }, { px: B }, { px: cuerpo, dy: u }, { px: arma, dy: u }]) : torso(D, 0, u);
      else if (!L) c = i % 2 ? src : torso(D, 0, u);
      // paso de verdad: apoyo (piernas abiertas, cuerpo abajo), paso (una pierna levantada, cuerpo arriba), apoyo al revés, paso de la otra
      else c = componer(R, i === 0 ? [{ px: A, paso: -u }, { px: B, paso: u }, { px: cuerpo, dy: u }, { px: arma, dy: u, dx: -u }]
        : i === 1 ? [{ px: B }, { px: A, alza: u }, { px: cuerpo }, { px: arma }]
        : i === 2 ? [{ px: A, paso: u }, { px: B, paso: -u }, { px: cuerpo, dy: u }, { px: arma, dy: u, dx: u }]
        : [{ px: A }, { px: B, alza: u }, { px: cuerpo }, { px: arma }]);
    } else if (a === 'disparo') { // apunta, retrocede con el disparo (arma y hombro), aguanta y vuelve
      const P = [[0, 0, 0], [-u, -u * 2, 0], [0, -u, 0], [0, 0, 0]][i];
      c = componer(R, [{ px: A }, { px: B }, { px: cuerpo, dx: P[0] }, { px: arma, dx: P[1], dy: P[2] }]);
    } else if (a === 'embestida') { // todo el cuerpo se agacha atrás y se lanza; en el golpe las patas se estiran
      const P = [[-u * 2, 0, u, -u], [u * 3, 0, -u, u * 2], [u * 3, 0, -u, u], [u, 0, 0, 0]][i];
      c = componer(R, todo(P[0], P[1], L ? P[2] : 0, L ? P[3] : 0));
      if (i === 1) c = estela(c, a, u);
    } else if (a === 'ataque' || a === 'estocada' || a === 'mazazo') {
      let capas: Capa[];
      if (arma.length) {
        const P = POSES[a](u, R.vertical)[i], g = P[4] || undefined;
                const cap: Capa = { px: arma, dx: P[2], dy: P[3], gira: g as 1 | -1 | undefined };
        const piernas: Capa[] = [{ px: A, paso: i === 1 || i === 2 ? -u : 0 }, { px: B, paso: i === 1 || i === 2 ? u : 0 }], cu: Capa = { px: cuerpo, dx: P[0], dy: P[1] };
        capas = g ? [...piernas, cap, cu] : [...piernas, cu, cap]; // girada, el mango queda tapado por el cuerpo
      } else {
        const P = POSES_CUERPO[a](u)[i];
        capas = L ? [{ px: A, paso: i === 1 || i === 2 ? -u : 0 }, { px: B, paso: i === 1 || i === 2 ? u : 0 }, { px: cuerpo, dx: P[0], dy: P[1] }] : todo(P[0], 0);
      }
      c = componer(R, capas);
      if (i === 1) c = estela(c, a, u);
    } else if (a === 'herido') { // destello blanco puro (un instante) y luego rojo, echado hacia atrás
      c = hacer(D, D.w + u * 2, D.h, (x, y) => idx(D, x - u * 2, y), (p) => (i ? [Math.min(255, p[0] * 0.8 + 70), p[1] * 0.7, p[2] * 0.7, p[3]] : [255, 255, 255, p[3]]));
    } else { // muerte: retrocede con el arma floja, se le doblan las rodillas, cae tumbado
      if (i === 0) c = componer(R, [{ px: A }, { px: B }, { px: cuerpo, dx: -u * 2 }, { px: arma, dx: -u, dy: u }]);
      else if (i === 1) c = componer(R, [{ px: A, paso: -u }, { px: B, paso: -u }, { px: cuerpo, dx: -u * 3, dy: u * 2 }, { px: arma, dx: u * 2, dy: u * 3 }]);
      else {
        // tumbado: giro exacto de 90 grados (la cabeza hacia atrás), apoyado en el suelo
        const bw = D.x1 - D.x0 + 1, bh = D.y1 - D.y0 + 1, W = Math.max(D.w, bh + 2), H = Math.max(D.h, bw);
        const ox = Math.floor((W - bh) / 2), oy = H - bw;
        c = hacer(D, W, H, (x, y) => { const ny = y - oy, nx = x - ox; if (nx < 0 || ny < 0 || nx >= bh || ny >= bw) return -1; return idx(D, D.x1 - ny, D.y0 + nx); },
          i === 3 ? (p) => [p[0] * 0.7, p[1] * 0.62, p[2] * 0.62, p[3]] : undefined);
      }
    }
  }
  hereda(src, c); m.set(k, c); return c;
}

/** Elige la animación de un ser que anda: quieto respira; moviéndose, anda. `t` en segundos; `semilla` desfasa a cada uno. */
export const fotogramaReposo = (t: number, semilla: number) => Math.floor(t * 2.6 + semilla * 1.7) % 4;
