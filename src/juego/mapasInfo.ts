import * as RLJ from '../reloj';
/** v0.99.175: mapas de información de la ciudad y de TODAS las colonias, al estilo de Cities: Skylines.
 *  Seis capas que se pintan encima del mapa: temperatura, relieve, tráfico, calidad del aire, belleza y
 *  precio del suelo. Módulo puro: main.ts le pasa el terreno, los edificios y la carga de las calles, y
 *  aquí se calcula el valor de cada casilla de una ventana (por «sellos»: cada fuente suma en un círculo).
 *  El precio del suelo sí cuenta en el juego: las casas en suelo caro pagan algo más de impuestos. */

export type Capa = 'temperatura' | 'relieve' | 'trafico' | 'aire' | 'belleza' | 'precio' | 'gente' | 'servicios';
export const CAPAS: Capa[] = ['temperatura', 'relieve', 'trafico', 'aire', 'belleza', 'precio', 'gente', 'servicios'];

export interface InfoCapa { nombre: string; icono: string; bajo: string; alto: string; /** colores del degradado, de bajo a alto */ cols: [number, number, number][]; desc: string }
export const INFO: Record<Capa, InfoCapa> = {
  temperatura: { nombre: 'Temperatura', icono: '🌡', bajo: 'helado', alto: 'caluroso', cols: [[40, 70, 200], [110, 190, 255], [235, 235, 200], [255, 160, 60], [220, 40, 30]], desc: 'El clima de la zona más el calor de forjas, fábricas y la caldera del dragón. En la Z4, bajo cero los colonos se mueren de frío.' },
  relieve: { nombre: 'Relieve', icono: '⛰', bajo: 'llano', alto: 'alto', cols: [[40, 110, 60], [140, 170, 80], [200, 170, 100], [150, 110, 80], [245, 245, 250]], desc: 'La altura del terreno por terrazas: las rampas unen niveles.' },
  trafico: { nombre: 'Tráfico', icono: '🚦', bajo: 'vacía', alto: 'atascada', cols: [[60, 200, 90], [230, 220, 60], [240, 130, 40], [220, 30, 30]], desc: 'Las calles más usadas: rojo = atasco. Pon calzadas o líneas de transporte donde se atasque.' },
  aire: { nombre: 'Calidad del aire', icono: '💨', bajo: 'limpio', alto: 'humo', cols: [[70, 200, 230], [150, 210, 120], [200, 180, 80], [130, 90, 60], [70, 50, 50]], desc: 'El humo de forjas, fábricas y minas. Los bosques y parques lo limpian; el taller pone filtros.' },
  belleza: { nombre: 'Belleza', icono: '🌸', bajo: 'fea', alto: 'preciosa', cols: [[90, 80, 70], [160, 140, 110], [170, 210, 120], [80, 200, 120], [230, 120, 220]], desc: 'Parques, plazas, fuentes, templos, agua y bosques la suben; el ruido y el humo la bajan.' },
  precio: { nombre: 'Precio del suelo', icono: '💰', bajo: 'barato', alto: 'caro', cols: [[60, 60, 120], [80, 140, 170], [120, 200, 120], [240, 210, 70], [255, 240, 160]], desc: 'Belleza + aire limpio + calles cerca del castillo − ruido. Las casas en suelo caro pagan hasta un 30 % más de impuestos.' },
  gente: { nombre: 'Habitantes', icono: '👥', bajo: 'pocos', alto: 'muchos', cols: [[210, 230, 245], [120, 180, 225], [50, 120, 200], [30, 60, 140]], desc: 'Cuántos vecinos viven en cada casa.' },
  servicios: { nombre: 'Bomberos, guardia y sanidad', icono: '🚒', bajo: 'nadie llega', alto: 'bien atendido', cols: [[210, 50, 40], [235, 150, 60], [235, 220, 110], [90, 190, 90]], desc: 'Lo bien que llegan bomberos, guardia y sanidad a cada sitio. En rojo, casas sin nadie que las ayude.' },
};

/** Grados de cada bioma (índices de mundo.T). */
const TEMP_BIOMA: Record<number, number> = { 0: 12, 1: 14, 2: 12, 3: 12, 4: 24, 5: 16, 6: 13, 7: 27, 8: 11, 9: 5, 10: -6, 11: 34, 12: 28, 13: -4, 14: 18, 15: 38, 16: -15, 17: 24, 18: 8, 19: 10, 20: 10, 21: 2, 22: 14, 23: 25, 24: 26, 25: 30, 26: 30, 27: 15, 28: 6, 29: 22, 30: 18, 31: 15, 32: 10, 33: -22 };
/** Grados extra en el norte helado (y < 0): cuanto más al norte, más frío. */
export const tempNorte = (y: number) => (y >= 0 ? 0 : -18 - Math.min(20, -y / 400));
export const tempBioma = (tipo: number, y: number) => (TEMP_BIOMA[tipo] ?? 12) + tempNorte(y);

/** Calor que da cada edificio (grados en su centro, radio 5). */
export const CALOR: Record<string, number> = { forja: 10, fundicion: 12, aceria: 12, fabrica: 8, latoneria: 8, herreria: 6, horno: 6, panaderia: 4, banos: 5, estacion: 4, taberna: 2, castillo: 4 };
/** Humo (aire sucio) de cada edificio, radio 8. */
export const HUMO_MAPA: Record<string, number> = { forja: 4, fabrica: 6, latoneria: 5, aceria: 5, fundicion: 5, mina_carbon: 4, canon: 1, hangar: 3, estacion: 3, herreria: 2 };
/** Belleza que da cada edificio, radio 6. */
export const BELLO: Record<string, number> = { mansion: 6, parque: 8, plaza: 6, fuente: 5, templo: 7, banos: 5, teatro: 5, jardin: 7, estatua: 6, monumento: 8, lavadero: 1, palacio: 6, castillo: 4, taberna: 2 };
/** Ruido (de ambiente.ts) que quita belleza, radio 7. */
export const RUIDO_MAPA: Record<string, number> = { bloque_pisos: 1, fabrica: 3, forja: 3, fundicion: 3, aceria: 3, herreria: 2, taller: 2, latoneria: 2, aserradero: 2, cantera: 2, mina_carbon: 2, mina_cobre: 2, taberna: 2, hipodromo: 3, estacion: 3, puerto: 2, astillero: 2, arsenal: 2, campo_tiro: 2, tesla: 2 };

export interface Fuente { tipo: string; x: number; y: number; nivel: number }
export interface Entrada {
  x0: number; y0: number; w: number; h: number;
  tipoEn: (x: number, y: number) => number;
  nivelEn: (x: number, y: number) => number;
  edificios: readonly Fuente[];
  /** casilla de calle (clave x,y → «x,y») → personas que pasan */
  carga?: (x: number, y: number) => number;
  /** capacidad de una calle (para el color del tráfico) */
  capacidad?: number;
  /** calderas de dragón: centro y grados extra */
  calderas?: { x: number; y: number; grados: number }[];
  /** castillo (centro) para la accesibilidad del precio */
  castillo?: { x: number; y: number } | null;
  /** v0.99.382: solo hacen falta estas casillas (índices) del precio; las demás se quedan a 0 */
  solo?: readonly number[];
  /** v0.99.415: vecinos de un edificio (0 si no es una casa) y cobertura media de los servicios en un punto (0 a 1) */
  gente?: (b: Fuente) => number;
  servicio?: (x: number, y: number) => number;
  /** filtros del taller (0..1 que se quita al humo) */
  filtro?: number;
}

/** Suma `v·(1 − d/r)` en el círculo de radio r alrededor de (cx, cy). */
function sello(a: Float32Array, e: Entrada, cx: number, cy: number, r: number, v: number) {
  const xa = Math.max(0, Math.floor(cx - r - e.x0)), xb = Math.min(e.w - 1, Math.ceil(cx + r - e.x0));
  const ya = Math.max(0, Math.floor(cy - r - e.y0)), yb = Math.min(e.h - 1, Math.ceil(cy + r - e.y0));
  for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) {
    const d = Math.hypot(e.x0 + i + 0.5 - cx, e.y0 + j + 0.5 - cy);
    if (d < r) a[j * e.w + i] += v * (1 - d / r);
  }
}
const esAgua = (t: number) => t <= 3 || t === 17 || t === 32 || t === 33;
const esArbol = (t: number) => t === 6 || t === 7 || t === 21 || t === 23 || t === 27;

// ---------------- v0.99.343: SITIOS PREFERIDOS (lo que el terreno aporta a una vivienda) ----------------
export interface Rasgo { id: string; texto: string; v: number }
/** Rasgos del terreno cercano: tipos de casilla (números de mundo.ts T), a qué distancia cuentan y cuánto suman al precio. */
const RASGOS: { id: string; texto: string; tipos: number[]; r: number; v: number }[] = [
  { id: 'rio', texto: 'junto al río', tipos: [3, 20], r: 4, v: 10 }, // RIO, CASCADA
  { id: 'lago', texto: 'a la orilla de un lago', tipos: [2], r: 4, v: 9 }, // LAGO
  { id: 'mar', texto: 'con vistas al mar', tipos: [0, 1, 17, 32], r: 5, v: 8 }, // PROFUNDO, COSTA, ARRECIFE, MAR_BRAVO
  { id: 'bosque', texto: 'al lado del bosque', tipos: [6, 7, 21, 34, 49], r: 3, v: 3 }, // BOSQUE, SELVA, TAIGA, B. ESCARCHA, SECUOYAS
  { id: 'cienaga', texto: 'cerca de la ciénaga (mosquitos y mal olor)', tipos: [14, 23, 36], r: 3, v: -6 }, // CIENAGA, MANGLAR, TURBERA
  { id: 'volcan', texto: 'bajo un volcán', tipos: [15, 26, 29], r: 6, v: -6 }, // VOLCAN, CENIZA, BREA
  { id: 'desierto', texto: 'en pleno desierto', tipos: [11, 52], r: 0, v: -3 },
];
const ACANT = 18; // ACANTILADO
const RASGO_DE = new Int8Array(256).fill(-1); // tipo de casilla → rasgo (ninguno se repite)
RASGOS.forEach((r, i) => { for (const t of r.tipos) RASGO_DE[t] = i; });
/** Qué tiene de bueno y de malo vivir en (x, y): río, lago, mar, bosque, en lo alto de un acantilado (vistas), al pie
 *  (sombra), ciénaga, volcán, desierto. Cada rasgo cuenta una vez. Puro: recibe cómo leer el terreno y la altura. */
export function ventajasSitio(tipoEn: (x: number, y: number) => number, nivelEn: (x: number, y: number) => number, x: number, y: number): Rasgo[] {
  const cx = Math.floor(x), cy = Math.floor(y), n0 = nivelEn(cx, cy), out: Rasgo[] = [];
  const dmin = new Float32Array(RASGOS.length).fill(99);
  let acant = false, bajo = false, alto = false;
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
    const d = Math.hypot(dx, dy); if (d > 6.5) continue;
    const t = tipoEn(cx + dx, cy + dy);
    const ri = RASGO_DE[t & 255]; if (ri >= 0 && d < dmin[ri]) dmin[ri] = d;
    if (d <= 3.5) {
      if (t === ACANT) acant = true;
      const n = nivelEn(cx + dx, cy + dy);
      if (n <= n0 - 1) bajo = true; // hay terreno más bajo cerca: se ve desde arriba
      if (n >= n0 + 1 && d <= 2.5) alto = true; // hay una pared más alta al lado
    }
  }
  RASGOS.forEach((r, i) => { if (dmin[i] <= r.r + 0.5) out.push({ id: r.id, texto: r.texto, v: r.v }); });
  if (bajo && !alto) out.push(acant ? { id: 'acantilado', texto: 'en lo alto del acantilado, con vistas', v: 9 } : { id: 'alto', texto: 'en alto, con buenas vistas', v: 4 });
  else if (alto && acant) out.push({ id: 'pie', texto: 'al pie del acantilado (sombra todo el día)', v: -3 });
  return out;
}
export const sumaSitio = (r: Rasgo[]) => r.reduce((a, b) => a + b.v, 0);
/** Ajuste de categoría de una casa por su sitio: +1 en un sitio muy bueno (suma 8 o más), −1 en uno malo (−5 o menos). */
export const confortSitio = (suma: number) => (suma >= 8 ? 1 : suma <= -5 ? -1 : 0);

/** v0.99.382 (rendimiento): lo que no cambia de una ventana del mapa (árboles, agua y la belleza y el sitio que dan) se guarda 10 minutos:
 *  antes se leía el terreno entero (16.000 casillas × 169 vecinas) cada 10 s y daba un tirón en los móviles. */
interface Natural { t: number; tipo: Entrada['tipoEn']; nivel: Entrada['nivelEn']; x0: number; y0: number; w: number; h: number; arbol: Uint8Array; bel: Float32Array; sitio: Float32Array; tg: Int16Array; ng: Float32Array }
let natural: Natural | null = null;
const MARGEN = 7;
function naturalDe(e: Entrada): Natural {
  const n0 = natural, ahora = RLJ.ahora();
  if (n0 && n0.tipo === e.tipoEn && n0.nivel === e.nivelEn && n0.x0 === e.x0 && n0.y0 === e.y0 && n0.w === e.w && n0.h === e.h && ahora - n0.t < 600000) return n0;
  const n = e.w * e.h, W = e.w + 2 * MARGEN, H = e.h + 2 * MARGEN, tg = new Int16Array(W * H), ng = new Float32Array(W * H).fill(NaN), arbol = new Uint8Array(n), bel = new Float32Array(n);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) tg[j * W + i] = e.tipoEn(e.x0 - MARGEN + i, e.y0 - MARGEN + j);
  for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) {
    const t = tg[(j + MARGEN) * W + i + MARGEN];
    if (esAgua(t)) sello(bel, e, e.x0 + i + 0.5, e.y0 + j + 0.5, 3, 0.35); else if (esArbol(t)) { arbol[j * e.w + i] = 1; bel[j * e.w + i] += 1.5; }
  }
  return (natural = { t: ahora, tipo: e.tipoEn, nivel: e.nivelEn, x0: e.x0, y0: e.y0, w: e.w, h: e.h, arbol, bel, sitio: new Float32Array(n).fill(NaN), tg, ng });
}
/** lo que suma el sitio en una casilla de la ventana (se calcula la primera vez que hace falta) */
function sitioEn(N: Natural, k: number): number {
  let v = N.sitio[k]; if (v === v) return v;
  const W = N.w + 2 * MARGEN, ox = N.x0 - MARGEN, oy = N.y0 - MARGEN;
  v = sumaSitio(ventajasSitio((x, y) => N.tg[(y - oy) * W + x - ox], (x, y) => { const q = (y - oy) * W + x - ox, a = N.ng[q]; return a === a ? a : (N.ng[q] = N.nivel(x, y)); }, N.x0 + (k % N.w), N.y0 + Math.floor(k / N.w)));
  return (N.sitio[k] = v);
}
/** Valores crudos de una capa en la ventana (fila a fila). NaN = casilla sin dato (p. ej. sin calle en tráfico). */
export function calcular(capa: Capa, e: Entrada): Float32Array {
  const n = e.w * e.h, a = new Float32Array(n);
  const cen = (b: Fuente) => [b.x + 1, b.y + 1] as const;
  if (capa === 'relieve') { for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) a[j * e.w + i] = e.nivelEn(e.x0 + i, e.y0 + j); return a; }
  if (capa === 'trafico') {
    for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) { const c = e.carga?.(e.x0 + i, e.y0 + j) ?? -1; a[j * e.w + i] = c < 0 ? NaN : c; }
    return a;
  }
  if (capa === 'gente') {
    a.fill(NaN);
    for (const b of e.edificios) { const v = e.gente?.(b) ?? 0; if (v > 0) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const x = b.x + i - e.x0, y = b.y + j - e.y0; if (x >= 0 && y >= 0 && x < e.w && y < e.h) a[y * e.w + x] = v; } }
    return a;
  }
  if (capa === 'servicios') { // de 4 en 4 casillas: cambia despacio y así no pesa
    for (let j = 0; j < e.h; j += 4) for (let i = 0; i < e.w; i += 4) { const v = 100 * (e.servicio?.(e.x0 + i + 2, e.y0 + j + 2) ?? 0); for (let q = j; q < Math.min(e.h, j + 4); q++) for (let p = i; p < Math.min(e.w, i + 4); p++) a[q * e.w + p] = v; }
    return a;
  }
  if (capa === 'temperatura') {
    for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) a[j * e.w + i] = tempBioma(e.tipoEn(e.x0 + i, e.y0 + j), e.y0 + j);
    for (const b of e.edificios) { const g = CALOR[b.tipo]; if (g) { const [x, y] = cen(b); sello(a, e, x, y, 5, g * (0.6 + 0.4 * b.nivel)); } }
    for (const c of e.calderas ?? []) sello(a, e, c.x, c.y, 14, c.grados);
    return a;
  }
  const N = naturalDe(e);
  const aire = () => {
    const h = new Float32Array(n), f = 1 - Math.min(0.9, e.filtro ?? 0);
    for (const b of e.edificios) { const v = HUMO_MAPA[b.tipo]; if (v) { const [x, y] = cen(b); sello(h, e, x, y, 8, v * b.nivel * f); } }
    for (const b of e.edificios) if (b.tipo === 'parque' || b.tipo === 'jardin') { const [x, y] = cen(b); sello(h, e, x, y, 5, -3); }
    for (let k = 0; k < n; k++) { if (N.arbol[k]) h[k] -= 1; h[k] = Math.max(0, h[k]); }
    return h;
  };
  const belleza = (humo: Float32Array) => {
    const b2 = new Float32Array(n);
    for (const b of e.edificios) { const [x, y] = cen(b); const v = BELLO[b.tipo]; if (v) sello(b2, e, x, y, 6, v * (0.7 + 0.3 * b.nivel)); const r = RUIDO_MAPA[b.tipo]; if (r) sello(b2, e, x, y, 7, -r * 1.5); }
    for (let k = 0; k < n; k++) b2[k] += N.bel[k] - humo[k] * 0.6;
    return b2;
  };
  if (capa === 'aire') return aire();
  const humo = aire(), bel = belleza(humo);
  if (capa === 'belleza') return bel;
  // precio: belleza + aire limpio + cerca del castillo y de una calle (y, v0.99.343, lo que aporta el sitio: río, vistas, ciénaga…)
  const c = e.castillo, solo = e.solo;
  for (let q = 0, fin = solo ? solo.length : n; q < fin; q++) {
    const k = solo ? solo[q] : q, i = k % e.w, j = Math.floor(k / e.w), x = e.x0 + i, y = e.y0 + j;
    const dc = c ? Math.hypot(x - c.x, y - c.y) : 60;
    let calle = 0; if (e.carga) for (let dy = -2; dy <= 2 && !calle; dy++) for (let dx = -2; dx <= 2; dx++) if (e.carga(x + dx, y + dy) >= 0) { calle = 1; break; }
    a[k] = 10 + bel[k] * 1.2 - humo[k] * 1.5 + Math.max(0, 12 - dc * 0.25) + calle * 4 - (esAgua(e.tipoEn(x, y)) ? 40 : 0) + sitioEn(N, k);
  }
  return a;
}

/** Rango fijo de cada capa para el color (así el mismo valor tiene siempre el mismo color). */
export function rango(capa: Capa, capacidad = 12): [number, number] {
  switch (capa) {
    case 'temperatura': return [-30, 40];
    case 'relieve': return [0, 14];
    case 'trafico': return [0, capacidad * 1.2];
    case 'aire': return [0, 30];
    case 'belleza': return [-10, 25];
    case 'precio': return [0, 45];
    case 'gente': return [0, 16];
    case 'servicios': return [0, 100];
  }
}
/** Color de un valor (degradado entre los colores de la capa). */
export function color(capa: Capa, v: number, capacidad?: number): [number, number, number] {
  const [lo, hi] = rango(capa, capacidad), cols = INFO[capa].cols;
  const t = Math.max(0, Math.min(1, (v - lo) / (hi - lo))) * (cols.length - 1), i = Math.min(cols.length - 2, Math.floor(t)), f = t - i;
  return [0, 1, 2].map((q) => Math.round(cols[i][q] + (cols[i + 1][q] - cols[i][q]) * f)) as [number, number, number];
}
/** Texto del valor para la ventanita del ratón. */
export function texto(capa: Capa, v: number): string {
  if (Number.isNaN(v)) return capa === 'trafico' ? 'sin calle' : '—';
  switch (capa) {
    case 'temperatura': return `${Math.round(v)} °C`;
    case 'relieve': return `nivel ${Math.round(v)}`;
    case 'trafico': return `${Math.round(v)} personas`;
    case 'aire': return v < 2 ? 'limpio' : v < 8 ? 'algo de humo' : v < 18 ? 'humo' : 'irrespirable';
    case 'belleza': return v < 0 ? 'fea' : v < 6 ? 'normal' : v < 14 ? 'bonita' : 'preciosa';
    case 'precio': return `${Math.round(v * 2)} oro/casilla`;
    case 'gente': return `${Math.round(v)} vecinos`;
    case 'servicios': return `${Math.round(v)} %`;
  }
}
/** v0.99.415: el número que se escribe en el suelo (como en Cities: Skylines), corto. */
export function numero(capa: Capa, v: number): string { const n = Math.round(capa === 'precio' ? v * 2 : v); return capa === 'temperatura' ? `${n}°` : capa === 'servicios' ? `${n}%` : `${n}`; }
/** Los números que tocan en una ventana: uno por bloque de n×n casillas (alineados al mapa: no bailan al mover la cámara). En las capas con
 *  huecos (calles, casas) se pone en la casilla de más valor de su bloque; en las demás, en el centro y con la media. */
export function numeros(capa: Capa, vals: Float32Array, x0: number, y0: number, w: number, h: number, n: number): { x: number; y: number; v: number }[] {
  const out: { x: number; y: number; v: number }[] = [], suelto = capa === 'trafico' || capa === 'gente';
  for (let by = Math.ceil(y0 / n) * n; by + n <= y0 + h; by += n) for (let bx = Math.ceil(x0 / n) * n; bx + n <= x0 + w; bx += n) {
    let s = 0, c = 0, mx = -Infinity, px = 0, py = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = vals[(by + j - y0) * w + bx + i - x0]; if (v !== v) continue; if (capa === 'gente') { const k = (by + j - y0) * w + bx + i - x0; if (vals[k - 1] === vals[k - 1] || vals[k - w] === vals[k - w]) continue; } /* uno por casa: su esquina */ s += v; c++; if (v > mx) { mx = v; px = bx + i; py = by + j; } }
    if (!c || (suelto && mx <= 0)) continue;
    out.push(suelto ? { x: px + (capa === 'gente' ? 1 : 0.5), y: py + (capa === 'gente' ? 1 : 0.5), v: mx } : { x: bx + n / 2, y: by + n / 2, v: s / c });
  }
  return out;
}
/** Multiplicador de impuestos de una casa según el precio del suelo (1 a 1,3). */
export const multImpuesto = (precio: number) => 1 + Math.max(0, Math.min(0.3, (precio - 15) / 100));
