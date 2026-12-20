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
export interface Subterraneo { t: Uint8Array; bioma: Uint8Array; salas: Sala[]; entradas: { x: number; y: number }[]; enlaces: [number, number][];
  camaras: Camara[]; imperio: { capital: { x: number; y: number; rx: number; ry: number }; pueblos: { x: number; y: number; anillo: number }[] } }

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

/** v0.99.327 (rehecha a pedido del usuario): CÁMARAS PEQUEÑAS de forma irregular (como la superficie: zonas amplias, ríos, lagos o lava,
 *  y la roca hace de mar), cada una de un bioma escogido AL AZAR; los biomas se repiten por todo el mapa. Las cámaras se unen por
 *  TÚNELES ESTRECHOS (árbol mínimo + bucles). En el centro, la GRAN CAVERNA DEL IMPERIO TOPO (su capital amurallada) y, alrededor,
 *  tres anillos de cámaras con PUEBLOS FORTÍN: la única forma de llegar a la capital es atravesar un pueblo de cada anillo. */
function fbm3(x: number, y: number, s: number) { return ruido(x, y, s) * 0.55 + ruido(x * 2.1, y * 2.1, s + 1) * 0.3 + ruido(x * 4.3, y * 4.3, s + 2) * 0.15; }
export const CENTRO_IMP = { x: SUBT_W / 2, y: SUBT_H / 2 };
/** Radios de los anillos de pueblos fortín (2.ª, 3.ª y 4.ª muralla) y radio de la zona del imperio (solo roca, pueblos y capital). */
export const ANILLOS = [150, 215, 280], PUEBLOS_ANILLO = [4, 5, 6], RADIO_IMPERIO = 318;
/** v0.99.327: ¿está la casilla (coordenadas de la capa) en la zona del Imperio Topo? (capital, pueblos fortín y sus túneles: sin relieve) */
export const enImperio = (x: number, y: number) => Math.hypot(x - CENTRO_IMP.x, y - CENTRO_IMP.y) < RADIO_IMPERIO + 20;
export interface Camara { x: number; y: number; rx: number; ry: number; bioma: number; tipo: 'cueva' | 'capital' | 'pueblo'; anillo: number }
export function generar(semilla: number): Subterraneo {
  const W = SUBT_W, H = SUBT_H, t = new Uint8Array(W * H), bioma = new Uint8Array(W * H), abre = new Uint8Array(W * H), duena = new Int32Array(W * H).fill(-1);
  const r = rng(semilla ^ 0x5eed), salas: Sala[] = [], entradas: { x: number; y: number }[] = [];
  const ID = ORDEN_BIOMAS, CX = CENTRO_IMP.x, CY = CENTRO_IMP.y, BI_GAL = ID.indexOf('galerias'), BI_FORJA = ID.indexOf('forja_enana');
  // 1) cámaras: rejilla con temblor (fuera de la zona del imperio) + capital + pueblos fortín en anillos
  const cam: Camara[] = [], CEL = 96, GC = Math.ceil(W / CEL), GF = Math.ceil(H / CEL), rejilla: number[][] = [];
  for (let f = 0; f < GF; f++) for (let c = 0; c < GC; c++) {
    const x = c * CEL + CEL / 2 + (r() - 0.5) * 36, y = f * CEL + CEL / 2 + (r() - 0.5) * 36, alarga = r() < 0.3 ? 1.5 : 1, rx = (24 + r() * 20) * alarga, ry = (20 + r() * 16) / Math.sqrt(alarga);
    if (x - rx < 6 || y - ry < 6 || x + rx > W - 6 || y + ry > H - 6) { r(); continue; }
    if (Math.hypot(x - CX, y - CY) < RADIO_IMPERIO + 28) { r(); continue; }
    (rejilla[f * GC + c] ??= []).push(cam.length); cam.push({ x, y, rx, ry, bioma: 0, tipo: 'cueva', anillo: 0 });
  }
  // biomas al azar, todos repetidos varias veces (lista barajada)
  const nCuevas = cam.length, lista: number[] = []; while (lista.length < nCuevas) for (let b = 0; b < ID.length; b++) lista.push(b);
  for (let i = lista.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [lista[i], lista[j]] = [lista[j], lista[i]]; }
  cam.forEach((c, i) => { c.bioma = lista[i]; });
  const iCap = cam.length; cam.push({ x: CX, y: CY, rx: 88, ry: 70, bioma: BI_FORJA, tipo: 'capital', anillo: 0 });
  const iniAnillo: number[] = [];
  ANILLOS.forEach((R, k) => {
    iniAnillo.push(cam.length); const n = PUEBLOS_ANILLO[k], fase = r() * 6.28;
    for (let q = 0; q < n; q++) { const a = fase + (q / n) * Math.PI * 2 + (r() - 0.5) * 0.3; cam.push({ x: CX + Math.cos(a) * R, y: CY + Math.sin(a) * R * 0.82, rx: 23 + r() * 4, ry: 19 + r() * 3, bioma: BI_GAL, tipo: 'pueblo', anillo: k + 1 }); }
  });
  iniAnillo.push(cam.length);
  // 2) terreno abierto: cada casilla es de la cámara más cercana (en su escala); entre cámaras queda siempre roca
  const especiales = cam.slice(iCap).map((_, q) => iCap + q);
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
    const f = Math.floor(y / CEL), c = Math.floor(x / CEL); let d1 = 9, d2 = 9, i1 = -1;
    const mira = (i: number) => { const m = cam[i], d = Math.hypot((x - m.x) / m.rx, (y - m.y) / m.ry); if (d < d1) { d2 = d1; d1 = d; i1 = i; } else if (d < d2) d2 = d; };
    for (let df = -1; df <= 1; df++) for (let dc = -1; dc <= 1; dc++) { const lst = rejilla[(f + df) * GC + c + dc]; if (lst && f + df >= 0 && c + dc >= 0 && c + dc < GC) for (const i of lst) mira(i); }
    if (Math.hypot(x - CX, y - CY) < RADIO_IMPERIO + 90) for (const i of especiales) mira(i);
    if (i1 < 0) continue;
    const k = y * W + x, m = cam[i1]; duena[k] = i1; bioma[k] = m.bioma;
    const borde = (fbm3(x / 18, y / 18, semilla + 5) - 0.5) * (m.tipo === 'cueva' ? 0.6 : 0.2);
    if (d1 + borde < 1 && d2 - d1 > 0.14) {
      // islas de roca (columnas) dentro de las cuevas, nunca en el centro
      if (m.tipo === 'cueva' && d1 > 0.45 && fbm3(x / 6, y / 6, semilla + 9) > 0.7) continue;
      abre[k] = 1;
    }
  }
  // 3) agua / lava: ríos con vados y lagos (nunca en el corazón de la cámara ni en la ciudad o los pueblos)
  const liquido = new Uint8Array(W * H);
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
    const k = y * W + x; if (!abre[k]) continue;
    const m = cam[duena[k]]; if (m.tipo !== 'cueva') continue;
    if (Math.hypot((x - m.x) / m.rx, (y - m.y) / m.ry) < 0.5) continue;
    const id = ID[m.bioma], lava = CON_LAVA.has(id), agua = CON_AGUA.has(id), cod = lava ? LAVA : AGUA;
    const rio = Math.abs(ruido(x / 40, y / 40, semilla + 31) - 0.5), vado = ruido(x / 8, y / 8, semilla + 33) > 0.74;
    const anchoRio = 0.018 + (agua || lava ? 0.03 : 0.008), lago = ruido(x / 16, y / 16, semilla + 35) > (agua || lava ? 0.62 : 0.78);
    if ((rio < anchoRio && !vado) || lago) liquido[k] = cod;
  }
  // túnel estrecho y torcido entre dos puntos (abre roca y hace vado sobre el líquido)
  const tunel = (a: { x: number; y: number }, b: { x: number; y: number }, ancho: number, amp: number) => {
    const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, pasos = Math.ceil(L * 1.5), fase = r() * 6.28, frec = 0.04 + r() * 0.05, nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L;
    for (let p = 0; p <= pasos; p++) {
      const u = p / pasos, off = Math.sin(u * L * frec + fase) * amp * Math.sin(u * Math.PI), cx = a.x + (b.x - a.x) * u + nx * off, cy = a.y + (b.y - a.y) * u + ny * off;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= ancho * ancho) { const x = Math.round(cx + dx), y = Math.round(cy + dy); if (x >= 3 && y >= 3 && x < W - 3 && y < H - 3) { abre[y * W + x] = 1; liquido[y * W + x] = 0; } }
    }
  };
  // 4) dentro de cada cámara, las partes sueltas (cortadas por agua o columnas): las pequeñas se rellenan, las grandes se unen al centro
  const pasa = (k: number) => abre[k] === 1 && liquido[k] === 0;
  const vis = new Uint8Array(W * H), cola = new Int32Array(W * H);
  const llenar = (k0: number) => { let ini = 0, fin = 0; cola[fin++] = k0; vis[k0] = 1; const yo = duena[k0];
    while (ini < fin) { const k = cola[ini++]; for (const nk of [k + 1, k - 1, k + W, k - W]) if (!vis[nk] && pasa(nk) && duena[nk] === yo) { vis[nk] = 1; cola[fin++] = nk; } } return fin; };
  cam.forEach((m) => { const k = Math.round(m.y) * W + Math.round(m.x); abre[k] = 1; liquido[k] = 0; if (!vis[k]) llenar(k); });
  for (let k0 = 0; k0 < W * H; k0++) {
    if (vis[k0] || !pasa(k0)) continue;
    const n = llenar(k0);
    if (n < 50) { for (let q = 0; q < n; q++) abre[cola[q]] = 0; continue; }
    const k = cola[0], x = k % W, m = cam[duena[k]]; tunel({ x, y: (k - x) / W }, m, 1.2, 0);
  }
  // 5) túneles entre cuevas: árbol mínimo (vecinas de rejilla, sin entrar en la zona del imperio) + bucles
  const distSegCentro = (a: Camara, b: Camara) => { const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy, u = Math.max(0, Math.min(1, ((CX - a.x) * dx + (CY - a.y) * dy) / L2)); return Math.hypot(a.x + dx * u - CX, a.y + dy * u - CY); };
  const cand: [number, number, number][] = [];
  for (let i = 0; i < nCuevas; i++) for (let j = i + 1; j < nCuevas; j++) {
    const d = Math.hypot(cam[i].x - cam[j].x, cam[i].y - cam[j].y);
    if (d < 175 && distSegCentro(cam[i], cam[j]) > RADIO_IMPERIO + 6) cand.push([i, j, d * (1 + r() * 0.35)]);
  }
  cand.sort((p, q) => p[2] - q[2]);
  const padre = cam.map((_, i) => i), raiz = (i: number): number => (padre[i] === i ? i : (padre[i] = raiz(padre[i])));
  const enlaces: [number, number][] = [];
  for (const [i, j] of cand) { const a = raiz(i), b = raiz(j); if (a !== b) { padre[a] = b; enlaces.push([i, j]); } else if (r() < 0.12 && cam[i].x !== cam[j].x) enlaces.push([i, j]); }
  // 6) el imperio: capital <-> pueblos del 1.er anillo; cada pueblo se une al más cercano del anillo de dentro; los de fuera, a la cueva más cercana
  const cercano = (m: Camara, de: number, a: number) => { let b = de, bd = Infinity; for (let i = de; i < a; i++) { const d = Math.hypot(cam[i].x - m.x, cam[i].y - m.y); if (d < bd) { bd = d; b = i; } } return b; };
  for (let i = iniAnillo[0]; i < iniAnillo[1]; i++) enlaces.push([iCap, i]);
  for (let k = 1; k < 3; k++) for (let i = iniAnillo[k]; i < iniAnillo[k + 1]; i++) enlaces.push([cercano(cam[i], iniAnillo[k - 1], iniAnillo[k]), i]);
  for (let k = 0; k < 3; k++) { const n = iniAnillo[k + 1] - iniAnillo[k]; for (let q = 0; q < n; q++) enlaces.push([iniAnillo[k] + q, iniAnillo[k] + ((q + 1) % n)]); } // el anillo: cada pueblo con sus dos vecinos
  for (let i = iniAnillo[2]; i < iniAnillo[3]; i++) enlaces.push([i, cercano(cam[i], 0, nCuevas)]);
  for (const [i, j] of enlaces) { const imp = cam[i].tipo !== 'cueva' || cam[j].tipo !== 'cueva'; tunel(cam[i], cam[j], imp ? 1.9 : 1.1 + r() * 1.5, imp ? 2 : 3 + r() * 8); }
  // 7) códigos de casilla
  for (let k = 0; k < W * H; k++) if (abre[k]) t[k] = liquido[k] || bioma[k] + 1;
  cam.forEach((m) => salas.push({ x: m.x, y: m.y, rx: m.rx, ry: m.ry, bioma: m.bioma, grande: m.tipo !== 'cueva' || m.rx >= 32 }));
  // 8) una escalera de salida por bioma, en una cueva de ese bioma (cerca de su centro, con sitio libre)
  for (let bi = 0; bi < ID.length; bi++) {
    const mias = cam.filter((m) => m.tipo === 'cueva' && m.bioma === bi); let puesta = false;
    for (let intento = 0; intento < 600 && !puesta; intento++) {
      const m = mias[Math.floor(r() * mias.length)], ang = r() * Math.PI * 2, dist = r() * m.rx * 0.6, x = Math.round(m.x + Math.cos(ang) * dist), y = Math.round(m.y + Math.sin(ang) * dist * 0.8);
      let ok = true; for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2; dx++) { const q = t[(y + dy) * W + x + dx]; if (q < 1 || q > 20) { ok = false; break; } }
      if (!ok) continue;
      t[y * W + x] = SALIDA; entradas.push({ x: x + 0.5, y: y + 1.5 }); puesta = true;
    }
    if (!puesta) { const m = mias[0], x = Math.round(m.x), y = Math.round(m.y); t[y * W + x] = SALIDA; t[(y + 1) * W + x] = bi + 1; entradas.push({ x: x + 0.5, y: y + 1.5 }); }
  }
  const imperio = { capital: { x: CX + 0.5, y: CY + 0.5, rx: 88, ry: 70 }, pueblos: cam.slice(iniAnillo[0]).map((m) => ({ x: m.x, y: m.y, anillo: m.anillo })) };
  return { t, bioma, salas, entradas, enlaces, camaras: cam, imperio };
}

let cache: { semilla: number; s: Subterraneo } | null = null;
export function subterraneo(semilla: number): Subterraneo { if (!cache || cache.semilla !== semilla) cache = { semilla, s: generar(semilla) }; return cache.s; }
/** Código de la casilla (x, y) de la capa (0 si cae fuera). */
export const codigoEn = (semilla: number, x: number, y: number) => (x < 0 || y < 0 || x >= SUBT_W || y >= SUBT_H ? PARED : subterraneo(semilla).t[y * SUBT_W + x]);
