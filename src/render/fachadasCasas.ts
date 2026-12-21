// v0.99.381 — CASAS CON SU PROPIA CARA: antes todas las casas de una era eran el mismo dibujo y una calle parecía un sello repetido.
// Ahora hay 6 formas por era (la de siempre, la del desván, la del cobertizo, la del porche, la de los dos tejados y la del huerto) y
// cada una con su color de tejado y de pared. La casa nº `id` siempre es la misma. Solo cambia el aspecto: valen lo mismo.
import { type Ctx, type Mat, type Tono, O, R, suelo, pared, zocalo, tejado, ventana, puerta, chimenea, farol, luzEter } from './kit';

export const FORMAS_CASA = 6;
/** centro de la puerta de cada forma (píxeles desde la izquierda), para el sendero que sale de ella */
export const PUERTA_CASA = [17, 17, 16, 17, 10, 17];
/** qué forma le toca a una casa (repartidas, sin dos iguales pegadas) */
export const formaCasa = (id: number) => (id < 0 ? 0 : ((id * 7 + (id >> 2) * 3) % FORMAS_CASA));
const px = (ctx: Ctx, c: string, x: number, y: number) => R(ctx, c, x, y, 1, 1);

/** Tejados y paredes por era y forma (los de la forma 0 son los de siempre). */
const TEJADOS: Tono[][] = [
  [['#d4ae4e', '#f0d27a', '#9a7a34'], ['#b8965a', '#d8b878', '#86683a'], ['#8f9a4e', '#b4c070', '#66702f'], ['#c89640', '#e8bc68', '#8e6826'], ['#a88454', '#c8a474', '#785a34'], ['#dcbc66', '#f6de94', '#a48844']],
  [['#b8402e', '#e2684e', '#842a1e'], ['#c8642e', '#ee8a4e', '#8e421a'], ['#7a4a34', '#9e6a4e', '#54301f'], ['#a8483c', '#cc6c5c', '#762c24'], ['#5a7088', '#7e96ae', '#3c4e62'], ['#c47a3a', '#e8a05c', '#8a5222']],
  [['#4c5668', '#6e7a8e', '#323a4a'], ['#5e4a4a', '#806868', '#3e2e2e'], ['#3e5e5a', '#5e827c', '#28403c'], ['#6a5668', '#8c768a', '#483846'], ['#7a4636', '#9e6450', '#522c20'], ['#46506e', '#687496', '#2e364e']],
  [['#868c94', '#b2b8c0', '#5a5f66'], ['#7e6a5a', '#a48e7a', '#54463a'], ['#6a7e7a', '#90a6a0', '#465652'], ['#93766a', '#b89a8c', '#644e44'], ['#707a90', '#98a2b8', '#4a5264'], ['#8e8a72', '#b4b094', '#5e5a48']],
  [['#4e9a80', '#7fcab0', '#2e6a56'], ['#b0642c', '#e0904a', '#7a3e1a'], ['#5a86a8', '#8ab4d0', '#38586e'], ['#8a6aa8', '#b494ce', '#5c4474'], ['#4e9a80', '#7fcab0', '#2e6a56'], ['#a88a3a', '#d8b85e', '#725a20']],
];
const PAREDES: (Tono | null)[][] = [
  [null, ['#a07448', '#c08e5c', '#74502e'], ['#84603e', '#a47c54', '#5c4028'], null, ['#8e6a4a', '#ae8862', '#644830'], ['#9a6e3e', '#ba8a52', '#6e4a26']],
  [null, ['#e8c8a0', '#fae0bc', '#bc9c76'], ['#d8dcc8', '#f0f4e2', '#aeb29c'], ['#e4bca8', '#f8d8c6', '#b89080'], null, ['#dcd0b0', '#f2e8cc', '#b0a484']],
  [null, ['#9c5a3e', '#c07a58', '#6e3a26'], ['#b45a3a', '#d87c56', '#803a22'], null, ['#c08a5a', '#dcaa7a', '#8c603a'], ['#94483a', '#b8685a', '#682e24']],
  [null, ['#7c4a3a', '#9e6654', '#543026'], null, ['#5e4640', '#7e625a', '#3e2c28'], ['#845640', '#a8745a', '#5a3828'], ['#66423e', '#885e58', '#442a28']],
  [null, ['#dcc4a0', '#f6e2c2', '#b09874'], ['#d8dcd8', '#f4f8f4', '#a8b0a8'], null, ['#e4ccb4', '#fce6d2', '#b8a088'], null],
];
/** los materiales de la era con los colores de esa forma */
export function matCasa(k: Mat, forma: number): Mat { const e = k.era - 1; return { ...k, tejado: TEJADOS[e][forma], pared: PAREDES[e][forma] ?? k.pared }; }

const FLORES = ['#e04a8a', '#f0c030', '#f4f0f0', '#d8483a'];
function jardinera(ctx: Ctx, x: number, y: number, w: number) { R(ctx, O, x, y, w, 2); R(ctx, '#7a4e2a', x + 1, y, w - 2, 1); for (let i = 0; i < w - 1; i++) px(ctx, i % 2 ? '#5aa83a' : FLORES[(x + i) % 4], x + i, y - 1); }
function lenera(ctx: Ctx, x: number, y: number) { for (const [dx, dy] of [[0, 0], [3, 0], [1.5, -3]]) { R(ctx, O, x + dx - 0.5, y + dy - 0.5, 4, 4); R(ctx, '#c89a5a', x + dx + 0.5, y + dy + 0.5, 2, 2); } }
/** frontón: tejado a dos aguas de cara, con su triángulo de pared (el desván) */
function fronton(ctx: Ctx, k: Mat, x: number, y: number, w: number, h: number) {
  const [b, l, s] = k.tejado, [pb, pl] = k.pared, m = x + w / 2;
  for (let i = 0; i < h; i++) {
    const q = ((i + 1) / h) * (w / 2), a = Math.round(m - q), z = Math.round(m + q);
    R(ctx, O, a - 1, y + i, z - a + 2, 1); R(ctx, i % 3 === 2 ? s : b, a, y + i, z - a, 1); px(ctx, l, a, y + i);
    if (i > 2) { const g = 2.5; if (z - a > 2 * g) { R(ctx, O, a + g, y + i, z - a - 2 * g, 1); if (z - a > 2 * g + 2) R(ctx, i === 4 ? pl : pb, a + g + 1, y + i, z - a - 2 * g - 2, 1); } }
  }
  R(ctx, O, x - 1, y + h, w + 2, 1);
}

/** Una casa de una planta con la forma pedida. Devuelve la boca del humo. */
export function casaForma(ctx: Ctx, k0: Mat, forma: number): [number, number] | null {
  const k = matCasa(k0, forma), e1 = k.era === 1;
  const remate = (x: number) => { if (k.era >= 3) farol(ctx, k, x, 28); if (k.era === 5) luzEter(ctx, 16, 18); };
  if (forma === 1) { // la del desván: frontón alto y estrecho con ventanuco redondo
    suelo(ctx, 5, 36, 24); pared(ctx, k, 7, 21, 20, 15); if (!e1) zocalo(ctx, k, 7, 34, 20, 2);
    const boca = chimenea(ctx, k, 23, 6, 12);
    fronton(ctx, k, 5, 6, 24, 15);
    R(ctx, O, 15, 14, 4, 4); R(ctx, e1 ? '#c47a2a' : k.vidrio[0], 16, 15, 2, 2);
    puerta(ctx, k, 15, 28, 4, e1 ? 7 : 6); ventana(ctx, k, 10, 26, 3, 4); ventana(ctx, k, 22, 26, 3, 4); if (k.era >= 2) jardinera(ctx, 9, 31, 5); remate(20);
    return e1 ? [17, 7] : boca;
  }
  if (forma === 2) { // la del cobertizo: cuerpo a la izquierda y tejadillo con la leña a la derecha
    suelo(ctx, 3, 36, 28); pared(ctx, k, 4, 21, 18, 15); if (!e1) zocalo(ctx, k, 4, 34, 18, 2);
    const boca = chimenea(ctx, k, 6, 5, 8);
    tejado(ctx, k, 3, 10, 20, 12);
    R(ctx, O, 23, 24, 8, 12); R(ctx, '#2e2018', 24, 26, 6, 9); R(ctx, k.madera[0], 24, 25, 1, 11); R(ctx, k.madera[0], 29, 25, 1, 11); lenera(ctx, 25, 32);
    R(ctx, O, 22, 21, 10, 4); R(ctx, k.madera[1], 23, 22, 8, 2); R(ctx, k.madera[2], 23, 23, 8, 1);
    puerta(ctx, k, 14, 28, 4, e1 ? 7 : 6); ventana(ctx, k, 7, 26, 4, 4); remate(20);
    return boca;
  }
  if (forma === 3) { // la del porche: alero sobre dos pilares y banco a la puerta
    suelo(ctx, 4, 36, 26); pared(ctx, k, 5, 19, 24, 14);
    const boca = chimenea(ctx, k, 8, 4, 8);
    tejado(ctx, k, 3, 8, 28, 11);
    puerta(ctx, k, 15, 26, 4, 7); ventana(ctx, k, 8, 26, 4, 3); ventana(ctx, k, 22, 26, 4, 3);
    R(ctx, O, 3, 21, 28, 4); R(ctx, k.tejado[0], 4, 22, 26, 2); R(ctx, k.tejado[1], 4, 22, 26, 1);
    R(ctx, O, 4, 33, 26, 4); R(ctx, k.madera[1], 5, 33, 24, 2); R(ctx, k.madera[2], 5, 35, 24, 1); // tarima
    for (const x of [4, 28]) { R(ctx, O, x - 0.5, 25, 3, 9); R(ctx, k.madera[1], x + 0.5, 25, 1, 9); }
    R(ctx, O, 21, 31, 7, 2); R(ctx, k.madera[0], 22, 31, 5, 1); if (k.era >= 3) farol(ctx, k, 12, 27); if (k.era === 5) luzEter(ctx, 16, 16);
    return boca;
  }
  if (forma === 4) { // la de los dos tejados: ala alta con frontón y ala baja
    suelo(ctx, 3, 36, 28); pared(ctx, k, 14, 24, 16, 12); if (!e1) zocalo(ctx, k, 14, 34, 16, 2);
    const boca = chimenea(ctx, k, 25, 8, 8);
    tejado(ctx, k, 13, 15, 18, 9);
    pared(ctx, k, 4, 19, 13, 17); if (!e1) zocalo(ctx, k, 4, 34, 13, 2); fronton(ctx, k, 3, 8, 15, 11);
    ventana(ctx, k, 9, 22, 3, 3); puerta(ctx, k, 8, 29, 4, 6); ventana(ctx, k, 21, 28, 4, 3); if (k.era >= 2) jardinera(ctx, 20, 32, 6); remate(14);
    return boca;
  }
  if (forma === 5) { // la del huerto: más pequeña, con valla y flores delante
    suelo(ctx, 3, 36, 28); pared(ctx, k, 7, 18, 20, 13); const boca = chimenea(ctx, k, 21, 3, 8);
    tejado(ctx, k, 5, 7, 24, 12); puerta(ctx, k, 15, 25, 4, 6); ventana(ctx, k, 10, 23, 3, 3); ventana(ctx, k, 22, 23, 3, 3);
    R(ctx, '#5a7a34', 3, 32, 28, 5); R(ctx, '#b89a68', 15, 31, 4, 6); // césped y senda
    for (let x = 4; x < 31; x += 2) if (x < 14 || x > 19) px(ctx, x % 4 ? '#8ac850' : FLORES[(x >> 1) % 4], x, 32 + ((x >> 1) % 2));
    for (let x = 3; x < 31; x += 3) if (x < 13 || x > 19) { R(ctx, O, x, 34, 1, 4); R(ctx, k.madera[1], x + 1, 34, 1, 3); }
    for (const [x, w] of [[3, 11], [20, 11]]) R(ctx, k.madera[1], x, 35, w, 1);
    if (k.era === 5) luzEter(ctx, 16, 15); return boca;
  }
  return null;
}

/** Nieve en lo alto de un dibujo: un colchón blanco (2 píxeles, con carámbanos sueltos) sobre todo lo que da al cielo. */
const cacheNieve = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
export function conNieve(src: HTMLCanvasElement): HTMLCanvasElement {
  let c = cacheNieve.get(src); if (c) return c;
  c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const g = c.getContext('2d')!; g.drawImage(src, 0, 0);
  const W = c.width, H = c.height, im = g.getImageData(0, 0, W, H), d = im.data, esc = Math.max(1, Math.round(H / 40)), pon = (x: number, y: number, r: number, gg: number, b: number) => { const i = (y * W + x) * 4; d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255; };
  const op = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) op[i] = d[i * 4 + 3] > 200 ? 1 : 0;
  for (let x = 0; x < W; x++) {
    let y = 0; while (y < H && !op[y * W + x]) y++;
    if (y > H * 0.66) continue; // lo que está a ras de suelo no
    let alto = 0; while (y + alto < H && op[(y + alto) * W + x]) alto++;
    if (alto < 5 * esc) continue; // banderas, alambres y humo pintado no cogen nieve
    const n = Math.min((3 + ((x * 5) % 7 < 2 ? 1 : 0) + ((x * 3) % 11 === 0 ? 1 : 0)) * esc, alto >> 1);
    for (let i = 0; i < n; i++) if (i < n - esc) pon(x, y + i, 250, 252, 255); else pon(x, y + i, 206, 220, 238);
  }
  g.putImageData(im, 0, 0); cacheNieve.set(src, c); return c;
}
