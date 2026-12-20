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
  const wx = x + (ruido(x / 70, y / 70, s + 1) - 0.5) * 50, wy = y + (ruido(x / 70, y / 70, s + 2) - 0.5) * 50;
  const c = Math.max(0, Math.min(COLS - 1, Math.floor(wx / CELDA))), f = Math.max(0, Math.min(FILAS - 1, Math.floor(wy / CELDA)));
  return f * COLS + c;
}

/** v0.99.326 (rehecha a pedido del usuario): cada bioma se ve como la SUPERFICIE: terreno irregular con zonas amplias (ruido), RÍOS con
 *  vados, LAGOS (o lava) y lo que en la superficie sería mar aquí es PARED de roca, que no se atraviesa. Cada zona de 320 x 320 está
 *  rodeada de roca y solo se une a las otras por TÚNELES ESTRECHOS (árbol mínimo entre las partes + bucles). Siempre hay una gran
 *  caverna sin agua en el centro de cada bioma (donde se puede construir) y una escalera de salida. Todo sale de la semilla. */
function fbm3(x: number, y: number, s: number) { return ruido(x, y, s) * 0.55 + ruido(x * 2.1, y * 2.1, s + 1) * 0.3 + ruido(x * 4.3, y * 4.3, s + 2) * 0.15; }
export function generar(semilla: number): Subterraneo {
  const W = SUBT_W, H = SUBT_H, t = new Uint8Array(W * H), bioma = new Uint8Array(W * H), abre = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) bioma[y * W + x] = biomaDeCasilla(x, y, semilla);
  const r = rng(semilla ^ 0x5eed), salas: Sala[] = [], entradas: { x: number; y: number }[] = [];
  const ID = ORDEN_BIOMAS;
  // 1) terreno abierto: ruido de escala media + margen de roca alrededor de cada zona + caverna central forzada
  const centros: { x: number; y: number; rx: number; ry: number }[] = [];
  for (let bi = 0; bi < COLS * FILAS; bi++) {
    const x0 = (bi % COLS) * CELDA, y0 = Math.floor(bi / COLS) * CELDA;
    centros.push({ x: x0 + CELDA / 2 + (r() - 0.5) * 40, y: y0 + CELDA / 2 + (r() - 0.5) * 40, rx: 46 + r() * 14, ry: 40 + r() * 12 });
  }
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
    const lx = x % CELDA, ly = y % CELDA, d = Math.min(lx, CELDA - 1 - lx, ly, CELDA - 1 - ly), m = Math.min(1, d / 60);
    const n = fbm3(x / 46, y / 46, semilla + 5) + (m - 0.5) * 0.5;
    if (d >= 9 && n > 0.545) abre[y * W + x] = 1;
  }
  centros.forEach((c, bi) => {
    for (let y = Math.floor(c.y - c.ry - 4); y <= c.y + c.ry + 4; y++) for (let x = Math.floor(c.x - c.rx - 4); x <= c.x + c.rx + 4; x++) {
      const d = Math.hypot((x - c.x) / c.rx, (y - c.y) / c.ry) + (ruido(x / 9, y / 9, semilla + 7) - 0.5) * 0.4;
      if (d < 1 && x > 3 && y > 3 && x < W - 3 && y < H - 3) abre[y * W + x] = 1;
    }
    salas.push({ x: c.x, y: c.y, rx: c.rx, ry: c.ry, bioma: bi, grande: true });
  });
  // 2) agua / lava: lagos, ríos con vados (nunca en el corazón de la gran caverna)
  const CON_AGUA_I = (id: string) => (CON_AGUA.has(id) ? 1 : 0), CON_LAVA_I = (id: string) => (CON_LAVA.has(id) ? 1 : 0);
  const liquido = new Uint8Array(W * H);
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
    const k = y * W + x; if (!abre[k]) continue;
    const bi = bioma[k], id = ID[bi], c = centros[bi], core = Math.hypot((x - c.x) / c.rx, (y - c.y) / c.ry) < 0.62;
    if (core) continue;
    const lava = CON_LAVA_I(id), agua = CON_AGUA_I(id), cod = lava ? LAVA : AGUA;
    const rio = Math.abs(ruido(x / 52, y / 52, semilla + 31) - 0.5), vado = ruido(x / 10, y / 10, semilla + 33) > 0.74;
    const anchoRio = 0.016 + (agua || lava ? 0.022 : 0.006), lago = ruido(x / 26, y / 26, semilla + 35) > (agua || lava ? 0.66 : 0.8);
    if ((rio < anchoRio && !vado) || lago) liquido[k] = cod;
  }
  // 3) partes (componentes) transitables; las minúsculas se rellenan de roca
  const pasa = (k: number) => abre[k] === 1 && liquido[k] === 0;
  const comp = new Int32Array(W * H).fill(-1), reps: { x: number; y: number }[] = [], tam: number[] = [];
  const cola = new Int32Array(W * H);
  for (let k0 = 0; k0 < W * H; k0++) {
    if (comp[k0] !== -1 || !pasa(k0)) continue;
    let ini = 0, fin = 0, sx = 0, sy = 0; const id = reps.length; cola[fin++] = k0; comp[k0] = id;
    while (ini < fin) { const k = cola[ini++], x = k % W, y = (k - x) / W; sx += x; sy += y; for (const nk of [k + 1, k - 1, k + W, k - W]) if (nk >= 0 && nk < W * H && comp[nk] === -1 && pasa(nk)) { comp[nk] = id; cola[fin++] = nk; } }
    // representante: la casilla de la parte más cercana a su centro
    const cx = sx / fin, cy = sy / fin; let mejor = Infinity, rx = 0, ry = 0;
    for (let q = 0; q < fin; q++) { const k = cola[q], x = k % W, y = (k - x) / W, dd = (x - cx) ** 2 + (y - cy) ** 2; if (dd < mejor) { mejor = dd; rx = x; ry = y; } }
    reps.push({ x: rx, y: ry }); tam.push(fin);
    if (fin < 60) for (let q = 0; q < fin; q++) { abre[cola[q]] = 0; comp[cola[q]] = -2; }
  }
  const vivas: number[] = []; for (let i = 0; i < reps.length; i++) if (tam[i] >= 60) vivas.push(i);
  // 4) túneles estrechos: árbol mínimo entre las partes + algunos bucles
  const enlaces: [number, number][] = [], dentro = new Array<boolean>(vivas.length).fill(false);
  if (vivas.length) {
    dentro[0] = true; const mejorD = vivas.map((v) => Math.hypot(reps[v].x - reps[vivas[0]].x, reps[v].y - reps[vivas[0]].y)), padre = vivas.map(() => 0);
    for (let n = 1; n < vivas.length; n++) {
      let bj = -1, bd = Infinity; for (let j = 0; j < vivas.length; j++) if (!dentro[j] && mejorD[j] < bd) { bd = mejorD[j]; bj = j; }
      dentro[bj] = true; enlaces.push([vivas[padre[bj]], vivas[bj]]);
      for (let j = 0; j < vivas.length; j++) if (!dentro[j]) { const d = Math.hypot(reps[vivas[j]].x - reps[vivas[bj]].x, reps[vivas[j]].y - reps[vivas[bj]].y); if (d < mejorD[j]) { mejorD[j] = d; padre[j] = bj; } }
    }
    for (let q = 0; q < Math.floor(vivas.length * 0.3); q++) {
      const a = vivas[Math.floor(r() * vivas.length)]; let b = -1, bd = Infinity;
      for (const v of vivas) if (v !== a && !enlaces.some(([i, j]) => (i === a && j === v) || (i === v && j === a))) { const d = Math.hypot(reps[v].x - reps[a].x, reps[v].y - reps[a].y); if (d < bd && d < 220) { bd = d; b = v; } }
      if (b >= 0) enlaces.push([a, b]);
    }
  }
  for (const [i, j] of enlaces) {
    const a = reps[i], b = reps[j], L = Math.hypot(b.x - a.x, b.y - a.y), pasos = Math.ceil(L * 1.5), amp = 3 + r() * 9, fase = r() * 6.28, frec = 0.03 + r() * 0.05, ancho = 1.1 + r() * 1.6;
    const nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L;
    for (let p = 0; p <= pasos; p++) {
      const u = p / pasos, off = Math.sin(u * L * frec + fase) * amp * Math.sin(u * Math.PI), cx = a.x + (b.x - a.x) * u + nx * off, cy = a.y + (b.y - a.y) * u + ny * off;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= ancho * ancho) { const x = Math.round(cx + dx), y = Math.round(cy + dy); if (x >= 3 && y >= 3 && x < W - 3 && y < H - 3) { abre[y * W + x] = 1; liquido[y * W + x] = 0; } }
    }
  }
  // 5) códigos de casilla
  for (let k = 0; k < W * H; k++) if (abre[k]) t[k] = liquido[k] || bioma[k] + 1;
  // 6) escalera de salida: una casilla con sitio libre a unas 55 casillas de la gran caverna de cada zona
  for (let bi = 0; bi < COLS * FILAS; bi++) {
    const c = centros[bi]; let puesta = false;
    for (let intento = 0; intento < 400 && !puesta; intento++) {
      const ang = r() * Math.PI * 2, dist = 50 + r() * 35 + intento * 0.1, x = Math.round(c.x + Math.cos(ang) * dist), y = Math.round(c.y + Math.sin(ang) * dist);
      if (x < 6 || y < 6 || x >= W - 6 || y >= H - 6 || bioma[y * W + x] !== bi) continue;
      let ok = true; for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2; dx++) { const q = t[(y + dy) * W + x + dx]; if (q < 1 || q > 20) { ok = false; break; } }
      if (!ok) continue;
      t[y * W + x] = SALIDA; entradas.push({ x: x + 0.5, y: y + 1.5 }); salas.push({ x, y, rx: 3, ry: 3, bioma: bi, grande: false }); puesta = true;
    }
    if (!puesta) { const x = Math.round(c.x + c.rx * 0.5), y = Math.round(c.y); t[y * W + x] = SALIDA; entradas.push({ x: x + 0.5, y: y + 1.5 }); salas.push({ x, y, rx: 3, ry: 3, bioma: bi, grande: false }); }
  }
  return { t, bioma, salas, entradas, enlaces };
}

let cache: { semilla: number; s: Subterraneo } | null = null;
export function subterraneo(semilla: number): Subterraneo { if (!cache || cache.semilla !== semilla) cache = { semilla, s: generar(semilla) }; return cache.s; }
/** Código de la casilla (x, y) de la capa (0 si cae fuera). */
export const codigoEn = (semilla: number, x: number, y: number) => (x < 0 || y < 0 || x >= SUBT_W || y >= SUBT_H ? PARED : subterraneo(semilla).t[y * SUBT_W + x]);
