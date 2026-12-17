// v0.99.173: dibujos de los DRAGONES DE CALDERA (ver juego/dragonCaldera.ts). Misma forma para las dos especies: cuerpo
// robusto, alas de murciélago y una cabeza rara de MEDIO TRIÁNGULO INVERTIDO (arriba plana, de frente recta y con la barbilla
// en punta abajo). El de ascuas es pardo rojizo; el albo, blanco y más grande. La cabeza va pintada según su calidad: desde la
// punta de la barbilla hacia atrás, el % que toque, con el color de su tinte (cuanto más amarillo, mejor).
// Se dibuja en coordenadas base de 160×100 y se escala: sirve igual para la lámina grande que para el sprite del juego.
import { lienzo, poli, elip, linea, junto, hex, type P } from './bestiasNorte';
import type { Especie, Tinte } from '../juego/dragonCaldera';

type G = CanvasRenderingContext2D;
interface Pal { cuerpo: string; tripa: string; ala: string; cuerno: string; cresta: string; borde: string; ojo: string }
const PAL: Record<Especie, Pal> = {
  ascuas: { cuerpo: '#8a4a2e', tripa: '#d8a066', ala: '#b0603e', cuerno: '#2e2018', cresta: '#5a2a1a', borde: '#1a0c08', ojo: '#ffb030' },
  albo: { cuerpo: '#e4e8ee', tripa: '#fbfcfe', ala: '#c8d4e2', cuerno: '#6a7a92', cresta: '#a8b8cc', borde: '#2a3040', ojo: '#5ad0ff' },
};
/** Colores del pintado de la cabeza, de la punta de la barbilla hacia atrás. */
export const PINTURA: Record<Tinte, string[]> = {
  liso: [], rojizo: ['#c0584a', '#a4483c'], rojo_naranja: ['#ec742c', '#c8402a'], degradado: ['#ffe04a', '#ff962a', '#d42e26'],
  naranja_amarillo: ['#ffd84a', '#ff9a2a'], amarillo: ['#fff27a', '#ffd23a'],
};
const mezcla = (a: string, b: string, t: number) => { const x = hex(a), y = hex(b); return x.map((v, i) => Math.round(v + (y[i] - v) * t)); };
function gradiente(stops: string[], t: number) {
  if (stops.length === 1) return hex(stops[0]);
  const k = Math.min(stops.length - 1.0001, Math.max(0, t) * (stops.length - 1)), i = Math.floor(k);
  return mezcla(stops[i], stops[i + 1], k - i);
}
export interface FichaDragon { esp: Especie; tinte: Tinte; cob: number }
export type Pose = 'enfadado' | 'dormido';

/** La cabeza (triángulo de medio lado invertido) en coordenadas base: esquina de atrás arriba, delante arriba, barbilla. */
type Cabeza = [P, P, P];

/**
 * Dibuja el dragón. `k` = escala (1 → 160×100 px). `fr` = fotograma (aleteo). Devuelve el lienzo.
 */
export function dragonCaldera(f: FichaDragon, pose: Pose, k: number, fr = 0): HTMLCanvasElement {
  const OY = 9, W = Math.ceil(160 * k), H = Math.ceil((100 + OY) * k), { c, g, capa, R } = lienzo(W, H), p = PAL[f.esp];
  const S = (dib: (g: G) => void) => (gg: G) => { gg.save(); gg.scale(k, k); gg.translate(0, OY); dib(gg); gg.restore(); };
  const L = (col: string, dib: (g: G) => void, luz = 0.28, sombra = 0.3) => capa(col, S(dib), p.borde, luz, sombra);
  const px = (col: string, x: number, y: number, w = 1, h = 1) => R(col, x * k, (y + OY) * k, Math.max(1, w * k), Math.max(1, h * k));
  const oscuro = tonoHex(p.cuerpo, -0.28), ala2 = tonoHex(p.ala, -0.28), interior = tonoHex(p.cuerpo, -0.38);
  /** Capa interior (tripa, placas): su borde es un tono oscuro del cuerpo, no negro. */
  const Li = (col: string, dib: (g: G) => void) => capa(col, S(dib), interior, 0.12, 0.12);
  /** Capa CON VOLUMEN: además del contorno, cada columna se sombrea de arriba (luz) a abajo (sombra) con tramado de píxel,
   *  así el cuerpo se lee redondo y no plano. */
  const V = (col: string, dib: (g: G) => void) => {
    const t = document.createElement('canvas'); t.width = W; t.height = H; const tg = t.getContext('2d', { willReadFrequently: true })!;
    tg.fillStyle = tg.strokeStyle = col; tg.lineCap = 'round'; tg.lineJoin = 'round'; S(dib)(tg);
    const im = tg.getImageData(0, 0, W, H), d = im.data, a = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] >= 110;
    const [br, bgc, bb] = hex(p.borde), luz = hex(tonoHex(col, 0.3)), med = hex(tonoHex(col, 0.1)), som = hex(tonoHex(col, -0.18)), som2 = hex(tonoHex(col, -0.34)), base = hex(col);
    const out = new Uint8ClampedArray(d.length);
    for (let x = 0; x < W; x++) {
      let y = 0;
      while (y < H) {
        while (y < H && !a(x, y)) y++; const y0 = y; while (y < H && a(x, y)) y++; const y1 = y; if (y1 <= y0) continue;
        const h = y1 - y0;
        for (let yy = y0; yy < y1; yy++) {
          const r = (yy - y0) / Math.max(1, h), dith = (x + yy) % 2;
          const cc = r < 0.12 ? luz : r < 0.22 ? (dith ? luz : med) : r < 0.32 ? med : r < 0.55 ? base : r < 0.62 ? (dith ? base : som) : r < 0.8 ? som : r < 0.86 ? (dith ? som : som2) : som2;
          const i = (yy * W + x) * 4; out[i] = cc[0]; out[i + 1] = cc[1]; out[i + 2] = cc[2]; out[i + 3] = 255;
        }
      }
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) { const i = (y * W + x) * 4; out[i] = br; out[i + 1] = bgc; out[i + 2] = bb; out[i + 3] = 255; }
    tg.putImageData(new ImageData(out, W, H), 0, 0); g.drawImage(t, 0, 0);
  };
  /** Tubo que se estrecha: (puntos, grosor al principio, grosor al final). Suave, sin cortes entre tramos. */
  const tubo = (pts: P[], w0: number, w1: number) => (gg: G) => {
    const L2: number[] = [0]; for (let n = 1; n < pts.length; n++) L2.push(L2[n - 1] + Math.hypot(pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1]));
    const tot = L2[L2.length - 1] || 1;
    for (let n = 0; n < pts.length - 1; n++) { const seg = L2[n + 1] - L2[n]; for (let q = 0; q <= seg; q += 0.7) { const u = (L2[n] + q) / tot, x = pts[n][0] + ((pts[n + 1][0] - pts[n][0]) * q) / (seg || 1), y = pts[n][1] + ((pts[n + 1][1] - pts[n][1]) * q) / (seg || 1); gg.beginPath(); gg.arc(x, y, (w0 + (w1 - w0) * u) / 2, 0, Math.PI * 2); gg.fill(); } }
  };
  /** Ala de murciélago: hombro, codo, muñeca y dedos; membrana festoneada entre dedos. */
  const alaM = (col: string, hombro: P, codo: P, mu: P, dedos: P[], lejos = false) => {
    const borde: P[] = []; dedos.forEach((d, n) => { borde.push(d); const sig = dedos[n + 1]; if (sig) borde.push([(d[0] + sig[0]) / 2 + (mu[0] - (d[0] + sig[0]) / 2) * 0.12, (d[1] + sig[1]) / 2 + (mu[1] - (d[1] + sig[1]) / 2) * 0.12]); });
    V(col, poli([hombro, codo, mu, ...borde]));
    if (!lejos) { const luz = tonoHex(col, 0.22); for (let n = 0; n < dedos.length - 1; n++) L(luz, poli([mu, [mu[0] + (dedos[n][0] - mu[0]) * 0.55, mu[1] + (dedos[n][1] - mu[1]) * 0.55], [mu[0] + (dedos[n + 1][0] - mu[0]) * 0.35, mu[1] + (dedos[n + 1][1] - mu[1]) * 0.35]]), 0, 0); }
    for (const d of dedos) { const cd = tonoHex(col, -0.3); capa(cd, S(linea([mu, d], 1.6)), cd, 0, 0); }
    L(lejos ? oscuro : p.cuerpo, junto(linea([hombro, codo], 4.5), linea([codo, mu], 3.5)), 0.35, 0.2);
    L(p.cuerno, poli([[mu[0] - 1, mu[1]], [mu[0] + 1, mu[1] - 5], [mu[0] + 3, mu[1] + 1]]), 0.3, 0); // garra de la muñeca
  };
  const garras = (x: number, y: number) => { for (let n = 0; n < 3; n++) px('#f4ecd8', x + n * 4, y, 1.5, 2); };
  let cab: Cabeza;
  if (pose === 'enfadado') {
    const up = fr ? 8 : 0;
    alaM(ala2, [80, 46], [80, 26 + up], [72, 6 + up], [[34, 12 + up], [38, 30 + up / 2], [56, 44]], true); // ala lejana
    V(oscuro, junto(tubo([[74, 66], [70, 78], [76, 86], [72, 94]], 9, 5), tubo([[98, 66], [100, 80], [98, 94]], 8, 5), elip(71, 95, 5, 2), elip(99, 95, 5, 2))); // patas del otro lado
    // EL CUERPO de una pieza: cola, torso, pecho, cuello en S y las dos patas cercanas (trasera de tres tramos, delantera de dos)
    V(p.cuerpo, junto(
      tubo([[60, 62], [40, 66], [24, 74], [14, 84], [16, 94]], 15, 3), poli([[9, 93], [19, 89], [23, 99], [12, 100]]),
      elip(80, 62, 29, 15, -0.1), elip(104, 56, 13, 14), elip(60, 66, 15, 14),
      tubo([[104, 56], [108, 44], [114, 34], [120, 26], [127, 19]], 17, 11),
      tubo([[58, 68], [62, 80], [55, 87], [60, 95]], 14, 6), elip(62, 96, 8, 3),
      tubo([[106, 62], [112, 76], [110, 88], [112, 95]], 12, 7), elip(114, 96, 7, 3),
    ));
    Li(p.tripa, junto(poli([[62, 74], [80, 77], [100, 72], [112, 62], [116, 52], [109, 64], [96, 70], [76, 73]]), tubo([[113, 58], [118, 46], [124, 34], [131, 25]], 5, 3))); // tripa y garganta
    for (let n = 0; n < 7; n++) px(tonoHex(p.tripa, -0.2), 68 + n * 6, 74 - Math.max(0, n - 4) * 3, 1, 2);
    garras(56, 97); garras(109, 97);
    L(p.cresta, (gg) => { const ps: P[] = [[52, 54], [60, 49], [68, 47], [76, 46], [84, 46], [92, 46], [100, 43], [106, 36], [111, 29], [117, 22]]; ps.forEach(([x, y], n) => poli([[x - 3, y + 2], [x, y - 4 - (n % 2) * 3], [x + 3, y + 2]])(gg)); }); // púas
    alaM(p.ala, [90, 48], [88, 26 + up], [80, 4 + up], [[40, 10 + up], [44, 30 + up / 2], [64, 46]]); // ala cercana
    // boca abierta: la parte de abajo de la cabeza es la mandíbula de arriba; la de abajo baja en cuña desde la bisagra
    L('#3a0a0c', poli([[124, 20], [150, 30], [149, 40], [128, 28]]), 0, 0); // dentro de la boca
    L('#c83a4a', poli([[130, 30], [146, 35], [145, 38], [132, 32]]), 0.2, 0.2); // lengua
    V(p.cuerpo, poli([[122, 22], [128, 28], [150, 40], [148, 44], [140, 44], [124, 30]])); // mandíbula de abajo
    for (let n = 0; n < 4; n++) L('#fff4d0', poli([[132 + n * 4.5, 31.5 + n * 2], [134 + n * 4.5, 28.5 + n * 2], [135.5 + n * 4.5, 32.5 + n * 2]]), 0.2, 0); // dientes de abajo
    cab = [[114, 6], [150, 6], [150, 30]];
  } else {
    V(oscuro, elip(58, 90, 12, 6)); // pata trasera del otro lado
    V(p.cuerpo, junto(elip(80, 78, 36, 17), elip(56, 82, 15, 13), tubo([[104, 74], [114, 80], [122, 84]], 16, 12))); // cuerpo tumbado con joroba y cuello bajado
    Li(p.tripa, poli([[52, 90], [80, 94], [110, 90], [108, 86], [80, 90], [54, 87]]));
    V(tonoHex(p.cuerpo, -0.08), junto(tubo([[48, 84], [32, 90], [40, 98], [90, 99], [126, 96]], 12, 3), poli([[124, 92], [137, 95], [125, 100]]))); // la cola, enroscada por delante
    V(tonoHex(p.cuerpo, -0.04), junto(tubo([[102, 82], [108, 92], [118, 97]], 10, 6), elip(120, 98, 6, 2.5))); // pata delantera bajo la barbilla
    V(p.ala, poli([[56, 74], [62, 58], [80, 50], [100, 52], [114, 64], [104, 70], [84, 70], [70, 76]])); // ala plegada
    for (const [a, b2] of [[[100, 52], [70, 76]], [[100, 52], [84, 70]], [[100, 52], [104, 70]]] as [P, P][]) { const cd = tonoHex(p.ala, -0.3); capa(cd, S(linea([a, b2], 1.4)), cd, 0, 0); }
    L(p.cuerpo, junto(linea([[112, 66], [100, 52]], 4), linea([[100, 52], [80, 50]], 3)), 0.35, 0.2);
    L(p.cresta, (gg) => { for (let n = 0; n < 4; n++) poli([[42 + n * 6, 70 + n * 1.5], [45 + n * 6, 62 + n * 1.5], [48 + n * 6, 71 + n * 1.5]])(gg); });
    garras(114, 98);
    cab = [[114, 72], [150, 72], [150, 94]];
  }
  // la cabeza: medio triángulo invertido
  L(p.cuerpo, poli(cab), 0.3, 0.35);
  Li(tonoHex(p.cuerpo, 0.12), poli([[cab[0][0] + 2, cab[0][1] + 1], [cab[1][0] - 1, cab[1][1] + 1], [cab[1][0] - 1, cab[1][1] + 4], [cab[0][0] + 6, cab[0][1] + 3]])); // placa ósea de arriba
  pintarCabeza(c, g, cab.map(([x, y]) => [x, y + OY]) as Cabeza, k, f, p.borde);
  // cuernos hacia atrás y cresta de la cabeza
  const [a, b] = cab, hx = a[0], hy = a[1];
  L(p.cuerno, junto(linea([[hx + 2, hy], [hx - 8, hy - 7], [hx - 14, hy - 5]], 3), linea([[hx + 9, hy], [hx + 2, hy - 9]], 2.5)), 0.35, 0.2);
  L(p.cresta, poli([[hx + 12, hy], [hx + 16, hy - 4], [hx + 20, hy]]));
  // ojo, ceja y ollar
  const ex = b[0] - 10, ey = b[1] + 4;
  if (pose === 'enfadado') {
    px(p.borde, ex - 3, ey - 2, 8, 1.5); px(p.ojo, ex - 2, ey, 5, 2.5); px('#ffffff', ex - 1, ey, 1, 1); px('#2a0a0a', ex + 1, ey, 1, 2.5);
    px('#2a1a14', b[0] - 3, b[1] + 3, 2, 1.5);
    for (let n = 0; n < 4; n++) L('#fff4d0', poli([[128 + n * 5, 18 + n * 3.3], [131 + n * 5, 19.5 + n * 3.3], [131 + n * 5, 23.5 + n * 3.3]]), 0.2, 0); // colmillos de arriba
    // fuego por la boca
    L('#ff8a2a', poli([[148, 32], [158, 28], [160, 36], [158, 44], [148, 40]]), 0.4, 0.1);
    L('#ffe04a', poli([[146, 34], [155, 32], [156, 37], [146, 38]]), 0.3, 0);
    px('#ffffff', 147, 35, 3, 1.5);
  } else {
    px(p.borde, ex - 3, ey + 1, 6, 1.2); px(tonoHex(p.cuerpo, -0.4), ex - 2, ey + 2, 4, 1); // ojo cerrado
    px('#2a1a14', b[0] - 3, b[1] + 3, 2, 1.5);
    for (const [x, y, r] of [[154, 70, 2], [150, 63, 3], [156, 56, 2.5]] as [number, number, number][]) { g.fillStyle = 'rgba(220,220,230,0.65)'; g.beginPath(); g.arc(x * k, (y + OY) * k, r * k, 0, Math.PI * 2); g.fill(); }
  }
  return c;
}
function tonoHex(c: string, kk: number) { const [r, g, b] = hex(c); const f = (v: number) => Math.round(kk < 0 ? v * (1 + kk) : v + (255 - v) * kk).toString(16).padStart(2, '0'); return '#' + f(r) + f(g) + f(b); }

/** Pinta la cabeza según su calidad: del pico de la barbilla hacia la esquina de atrás, el % de `cob`, con el degradado del tinte. */
function pintarCabeza(c: HTMLCanvasElement, g: G, cab: Cabeza, k: number, f: FichaDragon, borde: string) {
  const stops = PINTURA[f.tinte]; if (!stops.length) return;
  const m = document.createElement('canvas'); m.width = c.width; m.height = c.height; const mg = m.getContext('2d')!;
  mg.scale(k, k); poli(cab)(mg);
  const md = mg.getImageData(0, 0, m.width, m.height).data, im = g.getImageData(0, 0, c.width, c.height), d = im.data, [br, bg, bb] = hex(borde);
  const [a, , ch] = cab, x0 = a[0] * k, x1 = ch[0] * k, y0 = a[1] * k, y1 = ch[1] * k, lim = f.cob / 100;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const i = (y * c.width + x) * 4; if (md[i + 3] < 110 || d[i + 3] === 0) continue;
    if (d[i] === br && d[i + 1] === bg && d[i + 2] === bb) continue; // el contorno no se pinta
    const t = 0.5 * (x1 - x) / Math.max(1, x1 - x0) + 0.5 * (y1 - y) / Math.max(1, y1 - y0);
    if (t > lim) continue;
    const col = gradiente(stops, t / Math.max(0.01, lim)), lum = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255, sh = 0.78 + 0.45 * (lum - 0.45);
    d[i] = Math.min(255, col[0] * sh); d[i + 1] = Math.min(255, col[1] * sh); d[i + 2] = Math.min(255, col[2] * sh);
  }
  g.putImageData(im, 0, 0);
}

/** Primer plano de la cabeza (para la jaula y el catálogo de calidades): solo la cabeza, grande. */
export function cabezaDragon(f: FichaDragon, tam = 40): HTMLCanvasElement {
  const big = dragonCaldera(f, 'enfadado', 1);
  const out = document.createElement('canvas'); out.width = tam; out.height = tam; const o = out.getContext('2d')!; o.imageSmoothingEnabled = false;
  o.drawImage(big, 110, 4, 44, 44, 0, 0, tam, tam); return out;
}

// ---------------- sprites del juego ----------------
/** Sprites de los dragones de los nidos (enfadados, aleteando). El albo es más grande. */
export function spritesDragonCaldera(): Record<'dragon_ascuas' | 'dragon_albo', HTMLCanvasElement[]> {
  const asc: FichaDragon = { esp: 'ascuas', tinte: 'rojizo', cob: 30 }, alb: FichaDragon = { esp: 'albo', tinte: 'rojo_naranja', cob: 30 };
  return { dragon_ascuas: [dragonCaldera(asc, 'enfadado', 0.34, 0), dragonCaldera(asc, 'enfadado', 0.34, 1)], dragon_albo: [dragonCaldera(alb, 'enfadado', 0.44, 0), dragonCaldera(alb, 'enfadado', 0.44, 1)] };
}

// ---------------- la sala de la caldera (fondo de la lámina grande) ----------------
let fondoCv: HTMLCanvasElement | null = null;
/** Interior de la Gran Caldera (320×150): muros de piedra azul, bóveda con vigas de latón, tuberías, manómetros, válvulas,
 *  montones de carbón, ventanas con ventisca y, en el centro, el foso de brasas con su rejilla donde duerme el dragón. */
export function fondoCaldera(): HTMLCanvasElement {
  if (fondoCv) return fondoCv;
  const W = 320, H = 150, suelo = 104, { c, g, R } = lienzo(W, H);
  let sem = 11; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  // muro de sillares de piedra azul
  R('#3a4a5e', 0, 0, W, suelo);
  for (let y = 0, f = 0; y < suelo; y += 10, f++) for (let x = (f % 2) * 12 - 12; x < W; x += 24) { R('#4a5c72', x + 1, y + 1, 22, 8); R('#566a82', x + 1, y + 1, 22, 1); R('#2e3c4e', x + 1, y + 8, 22, 1); }
  // bóveda: arco de latón con remaches
  for (let x = 0; x < W; x++) { const yy = Math.round(26 - Math.sqrt(Math.max(0, 160 * 160 - (x - 160) ** 2)) / 7); R('#7a5a26', x, 0, 1, Math.max(0, yy)); R('#c8962c', x, yy, 1, 3); if (x % 10 === 0) R('#f2d070', x, yy + 1, 1, 1); }
  // ventanas redondas con ventisca
  for (const wx of [40, 280]) {
    g.fillStyle = '#8a6a2a'; g.beginPath(); g.arc(wx, 40, 17, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c8d8ea'; g.beginPath(); g.arc(wx, 40, 14, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 18; i++) { const a = rnd() * Math.PI * 2, r = rnd() * 12; R('#ffffff', wx + Math.cos(a) * r, 40 + Math.sin(a) * r, 1, 1); }
    R('#8a6a2a', wx - 14, 39, 28, 2); R('#8a6a2a', wx - 1, 26, 2, 28);
  }
  // tuberías de cobre que suben del foso y recorren la pared
  for (const [x, w] of [[96, 8], [216, 8], [120, 5], [196, 5]] as [number, number][]) { R('#7a4a22', x, 20, w, suelo - 30); R('#c8783a', x + 1, 20, 2, suelo - 30); for (let y = 30; y < suelo - 10; y += 16) R('#5a3418', x - 1, y, w + 2, 3); }
  R('#7a4a22', 96, 20, 128, 7); R('#c8783a', 96, 21, 128, 2);
  // manómetros y válvulas
  for (const [x, y] of [[70, 62], [250, 62], [160, 14]] as P[]) {
    g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c8962c'; g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#b8322e'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y - 3); g.stroke();
    for (let a = 0; a < 8; a++) R('#3a2a1a', x + Math.cos(a * 0.8 - 2.4) * 5, y + Math.sin(a * 0.8 - 2.4) * 5, 1, 1);
  }
  for (const x of [24, 296]) { R('#3a2a1a', x - 6, 70, 12, 3); R('#b8322e', x - 7, 66, 14, 3); R('#3a2a1a', x - 1, 66, 2, 10); }
  // engranajes de latón
  for (const [x, y, r] of [[140, 50, 9], [182, 46, 6]] as [number, number, number][]) { g.fillStyle = '#a8801c'; for (let a = 0; a < 10; a++) { g.save(); g.translate(x, y); g.rotate(a * Math.PI / 5); g.fillRect(-2, -r - 2, 4, 4); g.restore(); } g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.fillStyle = '#5a4210'; g.beginPath(); g.arc(x, y, r / 3, 0, Math.PI * 2); g.fill(); }
  // suelo de losas con hollín
  for (let y = suelo; y < H; y += 8) for (let x = ((y - suelo) / 8 % 2) * 10; x < W; x += 20) { R('#4a4a52', x, y, 19, 7); R('#5a5a62', x, y, 19, 1); }
  // montones de carbón con palas
  for (const cx of [30, 290]) { for (let i = 0; i < 70; i++) { const a = rnd() * Math.PI, r = rnd() * 22; R(rnd() < 0.3 ? '#3a3a44' : '#1a1a20', cx + Math.cos(a) * r * 1.2, suelo + 18 - Math.sin(a) * r * 0.7, 2, 2); } R('#6a4a2a', cx - 2, suelo - 8, 2, 24); R('#8a92a0', cx - 5, suelo + 14, 8, 4); }
  // foso de brasas con rejilla (donde duerme el dragón)
  const fx = 160; g.fillStyle = '#2a1a14'; g.beginPath(); g.ellipse(fx, suelo + 22, 104, 18, 0, 0, Math.PI * 2); g.fill();
  const grd = g.createRadialGradient(fx, suelo + 22, 4, fx, suelo + 22, 100); grd.addColorStop(0, '#ffd060'); grd.addColorStop(0.35, '#ff7a2a'); grd.addColorStop(0.8, '#8a1a0a'); grd.addColorStop(1, '#2a1a14');
  g.fillStyle = grd; g.beginPath(); g.ellipse(fx, suelo + 22, 98, 15, 0, 0, Math.PI * 2); g.fill();
  for (let x = fx - 96; x < fx + 96; x += 8) R('#3a2a22', x, suelo + 8, 2, 28);
  R('#a8801c', fx - 106, suelo + 4, 212, 3); R('#f2d070', fx - 106, suelo + 4, 212, 1);
  // resplandor cálido
  const luz = g.createRadialGradient(fx, suelo, 10, fx, suelo, 170); luz.addColorStop(0, 'rgba(255,150,60,0.35)'); luz.addColorStop(1, 'rgba(255,150,60,0)');
  g.fillStyle = luz; g.fillRect(0, 0, W, H);
  // vapor
  for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(230,236,244,0.18)'; g.beginPath(); g.arc(90 + rnd() * 140, 20 + rnd() * 30, 6 + rnd() * 8, 0, Math.PI * 2); g.fill(); }
  fondoCv = c; return c;
}

/** La lámina grande: la sala de la caldera con el dragón (dormido o enfadado) en el centro, sobre la rejilla. */
export function laminaCaldera(f: FichaDragon | null, pose: Pose): HTMLCanvasElement {
  const W = 320, H = 150, out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d')!; o.imageSmoothingEnabled = false;
  o.drawImage(fondoCaldera(), 0, 0);
  if (f) {
    const k = (f.esp === 'albo' ? 1.0 : 0.84) * (pose === 'dormido' ? 1.3 : 1), d = dragonCaldera(f, pose, k);
    o.drawImage(d, Math.round(160 - d.width / 2), Math.round(126 - d.height + (pose === 'dormido' ? 4 : 2)));
    if (pose === 'enfadado') { o.fillStyle = 'rgba(255,60,20,0.12)'; o.fillRect(0, 0, W, H); }
  }
  return out;
}
