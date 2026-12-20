/** v0.99.308: LA CAPA SUBTERRÁNEA DE LA Z5 (lógica pura, sin dependencias del resto del mundo).
 *  Una rejilla de 5 x 4 zonas de 320 x 320 casillas, una por bioma subterráneo (20). Cada zona tiene una GRAN CAVERNA (suelo llano:
 *  se puede construir), varias salas pequeñas y túneles que las unen a todas (más enlaces extra: hay bucles). La sala de entrada de
 *  cada bioma tiene la escalera de SALIDA. Todo sale de la semilla (determinista) y se calcula una sola vez, al primer uso.
 *  Códigos de casilla: 0 pared · 1..20 suelo del bioma · 21 salida · 22 agua oscura · 23 lava. */
export const COLS = 5, FILAS = 4, CELDA = 320;
export const SUBT_W = COLS * CELDA, SUBT_H = FILAS * CELDA;
export const PARED = 0, SALIDA = 21, AGUA = 22, LAVA = 23;
/** Orden de los biomas en la rejilla (fila a fila). Tiene que coincidir con los ids de BIOMAS_Z5 (z5.ts): lo vigila un test. */
export const ORDEN_BIOMAS = [
  'galerias', 'hongos', 'lago', 'salinas', 'hielo',
  'catacumbas', 'nido', 'gusanos', 'selva', 'geiseres',
  'forja_enana', 'ruinas', 'cristales', 'luz_fria', 'tormenta',
  'humo', 'fundicion', 'abismo', 'osario_dragon', 'corazon',
] as const;
/** Biomas con lagos oscuros / con lava en su gran caverna. */
const CON_AGUA = new Set(['lago', 'geiseres', 'hielo', 'selva']);
const CON_LAVA = new Set(['fundicion', 'corazon', 'humo', 'osario_dragon']);

export interface Sala { x: number; y: number; rx: number; ry: number; bioma: number; grande: boolean }
export interface Subterraneo { t: Uint8Array; bioma: Uint8Array; salas: Sala[]; entradas: { x: number; y: number }[]; enlaces: [number, number][] }

function hash(x: number, y: number, s: number) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 982451653);
  h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function ruido(x: number, y: number, s: number) { // valor suave
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy, s), b = hash(ix + 1, iy, s), c = hash(ix, iy + 1, s), d = hash(ix + 1, iy + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function rng(sem: number) { let a = sem >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Índice (0..19) del bioma de una casilla: la rejilla con los bordes torcidos por ruido. */
export function biomaDeCasilla(x: number, y: number, s: number) {
  const wx = x + (ruido(x / 70, y / 70, s + 1) - 0.5) * 90, wy = y + (ruido(x / 70, y / 70, s + 2) - 0.5) * 90;
  const c = Math.max(0, Math.min(COLS - 1, Math.floor(wx / CELDA))), f = Math.max(0, Math.min(FILAS - 1, Math.floor(wy / CELDA)));
  return f * COLS + c;
}

export function generar(semilla: number): Subterraneo {
  const W = SUBT_W, H = SUBT_H, t = new Uint8Array(W * H), bioma = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) bioma[y * W + x] = biomaDeCasilla(x, y, semilla);
  const r = rng(semilla ^ 0x5eed), salas: Sala[] = [], entradas: { x: number; y: number }[] = [];
  const poner = (x: number, y: number, bi: number) => { if (x < 3 || y < 3 || x >= W - 3 || y >= H - 3) return; t[y * W + x] = bioma[y * W + x] + 1; void bi; };
  const elipse = (cx: number, cy: number, rx: number, ry: number, bi: number, tosca: number) => {
    for (let y = Math.floor(cy - ry - 4); y <= cy + ry + 4; y++) for (let x = Math.floor(cx - rx - 4); x <= cx + rx + 4; x++) {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry), ruidoB = (ruido(x / 9, y / 9, semilla + 7) - 0.5) * tosca;
      if (d + ruidoB < 1) poner(x, y, bi);
    }
  };
  // salas: una gran caverna por zona y varias pequeñas (la primera es la de entrada, junto a la gran caverna)
  for (let bi = 0; bi < COLS * FILAS; bi++) {
    const ci = bi % COLS, cj = Math.floor(bi / COLS), x0 = ci * CELDA, y0 = cj * CELDA;
    const gx = x0 + CELDA / 2 + (r() - 0.5) * 50, gy = y0 + CELDA / 2 + (r() - 0.5) * 50, grx = 62 + r() * 24, gry = 52 + r() * 22;
    salas.push({ x: gx, y: gy, rx: grx, ry: gry, bioma: bi, grande: true }); elipse(gx, gy, grx, gry, bi, 0.5);
    const n = 5 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      const ang = r() * Math.PI * 2, dist = 105 + r() * 45, sx = Math.max(x0 + 24, Math.min(x0 + CELDA - 24, gx + Math.cos(ang) * dist)), sy = Math.max(y0 + 24, Math.min(y0 + CELDA - 24, gy + Math.sin(ang) * dist));
      const rx = 6 + r() * 9, ry = 6 + r() * 9; salas.push({ x: sx, y: sy, rx, ry, bioma: bi, grande: false }); elipse(sx, sy, rx, ry, bi, 0.6);
    }
  }
  // túneles: árbol de expansión mínima (todo conectado) + enlaces extra (bucles)
  const nS = salas.length, dentro = new Array<boolean>(nS).fill(false), enlaces: [number, number][] = [];
  dentro[0] = true;
  for (let k = 1; k < nS; k++) {
    let mejor = Infinity, bi = -1, bj = -1;
    for (let i = 0; i < nS; i++) if (dentro[i]) for (let j = 0; j < nS; j++) if (!dentro[j]) { const d = Math.hypot(salas[i].x - salas[j].x, salas[i].y - salas[j].y); if (d < mejor) { mejor = d; bi = i; bj = j; } }
    dentro[bj] = true; enlaces.push([bi, bj]);
  }
  for (let k = 0; k < Math.floor(nS * 0.45); k++) {
    const i = Math.floor(r() * nS); let j = -1, mejor = Infinity;
    for (let q = 0; q < nS; q++) if (q !== i && !enlaces.some(([a, b]) => (a === i && b === q) || (a === q && b === i))) { const d = Math.hypot(salas[i].x - salas[q].x, salas[i].y - salas[q].y) * (0.7 + r() * 0.6); if (d < mejor && d < 260) { mejor = d; j = q; } }
    if (j >= 0) enlaces.push([i, j]);
  }
  for (const [i, j] of enlaces) {
    const a = salas[i], b = salas[j], L = Math.hypot(b.x - a.x, b.y - a.y), pasos = Math.ceil(L * 1.5), amp = 4 + r() * 10, fase = r() * 6.28, frec = 0.03 + r() * 0.05, ancho = 1.6 + r() * 1.4;
    const nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L;
    for (let p = 0; p <= pasos; p++) {
      const u = p / pasos, off = Math.sin(u * L * frec + fase) * amp * Math.sin(u * Math.PI), cx = a.x + (b.x - a.x) * u + nx * off, cy = a.y + (b.y - a.y) * u + ny * off;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= ancho * ancho) poner(Math.round(cx + dx), Math.round(cy + dy), 0);
    }
  }
  // agua y lava dentro de la gran caverna (nunca sobre el anillo de paso)
  for (const s of salas) {
    if (!s.grande) continue;
    const id = ORDEN_BIOMAS[s.bioma], cod = CON_AGUA.has(id) ? AGUA : CON_LAVA.has(id) ? LAVA : 0;
    if (!cod) continue;
    for (let y = Math.floor(s.y - s.ry); y <= s.y + s.ry; y++) for (let x = Math.floor(s.x - s.rx); x <= s.x + s.rx; x++) {
      const d = Math.hypot((x - s.x) / s.rx, (y - s.y) / s.ry);
      if (d < 0.55 && t[y * W + x] !== PARED && ruido(x / 14, y / 14, semilla + 11) > 0.58) t[y * W + x] = cod;
    }
  }
  // escalera de salida en la primera sala pequeña de cada zona (su entrada); el centro de la sala queda libre
  for (let bi = 0; bi < COLS * FILAS; bi++) {
    const s = salas.find((q) => q.bioma === bi && !q.grande)!, x = Math.round(s.x), y = Math.round(s.y);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) t[(y + dy) * W + x + dx] = bioma[(y + dy) * W + x + dx] + 1;
    t[y * W + x] = SALIDA; entradas.push({ x: x + 0.5, y: y + 1.5 });
  }
  return { t, bioma, salas, entradas, enlaces };
}

let cache: { semilla: number; s: Subterraneo } | null = null;
export function subterraneo(semilla: number): Subterraneo { if (!cache || cache.semilla !== semilla) cache = { semilla, s: generar(semilla) }; return cache.s; }
/** Código de la casilla (x, y) de la capa (0 si cae fuera). */
export const codigoEn = (semilla: number, x: number, y: number) => (x < 0 || y < 0 || x >= SUBT_W || y >= SUBT_H ? PARED : subterraneo(semilla).t[y * SUBT_W + x]);
