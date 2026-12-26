// EL MUNDO PROCEDURAL
// Una semilla fija → el mismo mundo exacto para todos los jugadores (nada se guarda: se recalcula).
// Relieve por TERRAZAS al estilo de los RPG clásicos: cada casilla tiene un nivel entero de altura.
// Donde una terraza baja a otra hay un ACANTILADO (pared de roca si cae hacia el sur, borde de roca
// si cae hacia los lados o el norte). Solo se cambia de nivel por las ESCALERAS. Los ríos que bajan
// de nivel forman CASCADAS.

import * as RLJ from '../reloj';
import { esForma2, leerModo, semillaDe } from '../juego/modos';
import { SUBT_W, SUBT_H, codigoEn as codigoSubt, enImperio, subterraneo } from './subterraneo';
import * as HUECO from './hueco';

export const SEMILLA_ORIGINAL = 20261212;
export const CLAVE_SEMILLA = 'era-de-las-guerras.semilla';
/** La semilla: en el modo Mundial, la original o la que diga la nube / el administrador (guardada en este navegador);
 *  v0.99.293: en Un jugador y en Privado, la del mapa elegido (el actual = la original, o una procedural). */
export const SEMILLA = (() => {
  let mundial = SEMILLA_ORIGINAL;
  try { const v = Number(globalThis.localStorage?.getItem(CLAVE_SEMILLA)); if (Number.isFinite(v) && v > 0) mundial = v; } catch { /* nada */ }
  try { return semillaDe(leerModo(globalThis.localStorage), mundial, SEMILLA_ORIGINAL); } catch { return mundial; }
})();

// ---------------- Tipos de casilla ----------------
export const T = {
  PROFUNDO: 0, COSTA: 1, LAGO: 2, RIO: 3, ARENA: 4, PRADERA: 5, BOSQUE: 6, SELVA: 7, COLINA: 8,
  MONTANA: 9, CUMBRE: 10, DESIERTO: 11, SABANA: 12, TUNDRA: 13, CIENAGA: 14, VOLCAN: 15, GLACIAR: 16, ARRECIFE: 17,
  ACANTILADO: 18, ESCALERA: 19, CASCADA: 20,
  // v1.4: biomas nuevos (solo lejos del inicio del jugador)
  TAIGA: 21, ESTEPA: 22, MANGLAR: 23, TIERRAS_ROJAS: 24,
  // v0.66: grietas sin fondo en la tierra volcánica (solo se cruzan volando)
  ABISMO: 25,
  // v0.99.13: biomas de las Tierras Reinadas (solo en la mitad este del mundo) y las calzadas que cruzan el Estrecho
  CENIZA: 26, BOSQUE_ARCANO: 27, CRISTALES: 28, BREA: 29, CHATARRAL: 30, CALZADA: 31,
  // v0.99.16: mar abierto del Poniente (olas enormes: solo barcos de vapor)
  MAR_BRAVO: 32,
  // v0.99.149: Z4, la banquisa del océano helado del norte (solo la cruzan los rompehielos)
  MAR_HELADO: 33,
  // v0.99.190: biomas nuevos del continente helado (Z4)
  BOSQUE_ESCARCHA: 34, GEISERES: 35, TURBERA_HELADA: 36, AGUJAS_HIELO: 37, ESTEPA_MAMUT: 38,
  // v0.99.191: alta montaña de las cordilleras (terrazas de roca con muchos acantilados seguidos)
  ALTA_MONTANA: 39,
  // v0.99.296: biomas EXCLUSIVOS de cada zona. Z2 (Poniente): islas de acantilado, islas volcánicas, bosque hundido, pilares, prado marino.
  ISLA_ACANTILADO: 40, ISLA_VOLCANICA: 41, BOSQUE_SUMERGIDO: 42, PILAR: 43, PRADO_MARINO: 50,
  // Z3 (Reinadas): grieta de dragones, cañones y bosque de pilares. Z4 (Norte): icebergs y montañas de hielo. Z1: secuoyas.
  GRIETA_DRAGONES: 44, CANON: 45, BOSQUE_PILARES: 46, ICEBERG: 47, MONTANA_HIELO: 48, SECUOYAS: 49,
  // v0.99.306: Z5 (Sur): el hielo grueso que rodea su costa (solo lo rompe el rompehielos pesado) y su desierto nevado
  HIELO_GRUESO: 51, DESIERTO_NEVADO: 52,
  // v0.99.308: la capa subterránea de la Z5: pared de roca, 20 suelos (uno por bioma, de 54 a 73), la escalera de salida, agua oscura y lava
  PARED_SUBT: 53, SALIDA_SUBT: 74, AGUA_SUBT: 75, LAVA_SUBT: 76,
  // v0.99.332: dos biomas ÚNICOS (solo uno de cada en todo el mapa) en el extremo sur de la Z5: el prado de los unicornios y el glaciar de cristal rosa
  PRADO_UNICORNIO: 77, HIELO_ROSA: 78,
} as const;
export const NUM_TIPOS = 79;
/** Primer tipo de suelo subterráneo (el del primer bioma). */
export const SUELO_SUBT = 54;
export const esSueloSubt = (t: number) => t >= SUELO_SUBT && t < SUELO_SUBT + 20;
/** v0.99.190: los cinco biomas propios del norte. */
export const BIOMAS_POLARES: readonly number[] = [T.BOSQUE_ESCARCHA, T.GEISERES, T.TURBERA_HELADA, T.AGUJAS_HIELO, T.ESTEPA_MAMUT];

export const NOMBRE_TIPO = [
  'Océano', 'Aguas costeras', 'Lago', 'Río', 'Playa', 'Pradera', 'Bosque', 'Selva', 'Colinas',
  'Montaña', 'Cumbre', 'Desierto', 'Sabana', 'Tundra', 'Ciénaga', 'Tierra volcánica', 'Glaciar', 'Arrecife',
  'Acantilado', 'Rampa', 'Cascada', 'Taiga', 'Estepa', 'Manglar', 'Tierras rojas', 'Abismo',
  'Yermo de ceniza', 'Bosque arcano', 'Campos de cristal', 'Ciénaga de brea', 'Chatarral', 'Calzada de latón', 'Mar bravo', 'Mar helado',
  'Bosque de escarcha', 'Campos de géiseres', 'Turbera helada', 'Agujas de hielo', 'Estepa del mamut', 'Alta montaña',
  'Isla de acantilados', 'Isla volcánica', 'Bosque hundido', 'Cima de pilar', 'Grieta de dragones', 'Cañones', 'Bosque de pilares', 'Iceberg', 'Montaña de hielo', 'Secuoyas', 'Prado marino', 'Hielo grueso', 'Desierto nevado',
  'Roca de la cueva', 'Galerías de piedra', 'Bosque de hongos', 'Lago subterráneo', 'Salinas blancas', 'Cavernas de hielo eterno', 'Catacumbas', 'Nido de insectos', 'Túneles de gusanos', 'Selva bajo la roca', 'Géiseres subterráneos',
  'Ciudades-mina enanas', 'Ruinas hundidas', 'Cristales vivos', 'Jardín de luz fría', 'Cavernas de tormenta', 'Pozos de gas y humo', 'Fundición profunda', 'Abismo', 'Cementerio de dragones', 'Corazón de la Tierra',
  'Escalera de salida', 'Agua oscura', 'Lava',
  'Prado de los unicornios', 'Glaciar de cristal rosa',
];
/** Multiplicador de velocidad a pie (0 = infranqueable). */
export const VELOCIDAD = [0, 0, 0, 0.35, 0.9, 1, 0.75, 0.6, 0.85, 0.6, 0.45, 0.8, 0.95, 0.8, 0.5, 0.7, 0, 0, 0, 0.75, 0, 0.7, 0.95, 0.55, 0.8, 0, 0.8, 0.65, 0.6, 0.4, 0.7, 1.05, 0, 0, 0.7, 0.75, 0.5, 0.55, 0.9, 0.6, 0.8, 0.7, 0.45, 0.9, 0.7, 0.8, 0.65, 0.6, 0.45, 0.7, 1, 0, 0.7, 0, ...new Array(20).fill(0.9), 1, 0, 0, 1, 0.8];
export const esAgua = (t: number) => t <= 3 || t === T.ARRECIFE || t === T.CASCADA || t === T.MAR_BRAVO || t === T.MAR_HELADO || t === T.HIELO_GRUESO || t === T.AGUA_SUBT;

// ---------------- Dimensiones ----------------
export const BASE = 16384; // el mundo original (aprobado): el cuadrante noroeste de hoy, SIN CAMBIOS
/** v0.99.13: el mundo de antes (0..32768), que NO cambia: las Tierras Reinadas se añaden al este (el doble de superficie). */
export const ANCHO_VIEJO = 32768;
export const ANCHO = 65536;
export const ALTO = 32768;
/** ¿Está en las Tierras Reinadas (la mitad nueva, al este del Estrecho)? Allí no se puede fundar la ciudad principal. */
export const enReinadas = (x: number) => x >= ANCHO_VIEJO;
/** v0.99.16: el Mar del Poniente, al OESTE del mundo viejo (x negativas, de X_MIN a 0): islas muy separadas
 *  entre sí por un mar bravo que solo cruzan los barcos de vapor. Tampoco se puede fundar allí. */
export const OESTE = 16384;
export const X_MIN = -OESTE;
/** Ancho total del mundo, de X_MIN a ANCHO. */
export const ANCHO_TOTAL = ANCHO - X_MIN;
export const enPoniente = (x: number) => x < 0;
/** v0.99.149: la Z4, el CONTINENTE HELADO, al NORTE de todo el mundo (y negativas, de Y_MIN a 0): primero un gran océano
 *  helado (banquisa, `MAR_HELADO`) que solo cruzan los rompehielos y, detrás, tierra de glaciares, tundra y taiga. */
export const NORTE = 12288;
export const Y_MIN = -NORTE;
/** Ancho de la banquisa que separa el mundo del continente helado (casillas). */
export const BANQUISA = 5000;
/** Franja de hielo roto que hace de degradado entre el mar normal y el mar helado (casillas). */
export const DESHIELO = 900;
/** Alto total del mundo, de Y_MIN a ALTO. */
export const enNorte = (y: number) => y < 0;
/** v0.99.306: la Z5, el DESIERTO NEVADO DEL SUR (y de ALTO a Y_MAX): una banquisa de hielo grueso (que el rompehielos normal no
 *  rompe) y, detrás, un desierto de nieve lleno de bocas de cueva selladas. Solo hay mundo para x >= 0. */
export const SUR = 12288;
/** Fin de la superficie del sur. Debajo (y de Y_SUP a Y_MAX, x de 0 a SUBT_W) está la capa subterránea de la Z5: 20 biomas de cuevas
 *  (mundo/subterraneo.ts), con su propio suelo, sin cielo. Se llega por las bocas de cueva abiertas con bombas. */
export const Y_SUP = ALTO + SUR;
export const Y_MAX = Y_SUP + SUBT_H;
export const ALTO_TOTAL = Y_MAX - Y_MIN;
export { SUBT_W, SUBT_H };
export const enSubt = (x: number, y: number) => y >= Y_SUP && x >= 0 && x < SUBT_W && y < Y_MAX;
/** v0.99.332: los dos biomas únicos del extremo sur de la Z5 (pegados el uno al otro). Círculos deformados con ruido. */
export const PRADO_UNI = { x: 30000, y: Y_SUP - 2700, r: 360 } as const;
export const GLACIAR_ROSA = { x: 30000 + 690, y: Y_SUP - 2640, r: 330 } as const;
/** < 1 dentro de la zona (0 en el centro). */
export function distZona(z: { x: number; y: number; r: number }, x: number, y: number, sem: number) {
  const dx = x - z.x, dy = y - z.y; if (Math.abs(dx) > z.r * 1.6 || Math.abs(dy) > z.r * 1.6) return 9;
  return Math.hypot(dx, dy) / z.r + (fbm(x / 90, y / 90, S + sem, 3) - 0.5) * 0.4;
}
export const enPradoUni = (x: number, y: number) => y >= ALTO && y < Y_SUP && distZona(PRADO_UNI, x, y, 331) < 1;
export const enGlaciarRosa = (x: number, y: number) => y >= ALTO && y < Y_SUP && !enPradoUni(x, y) && distZona(GLACIAR_ROSA, x, y, 332) < 1;
/** Código de casilla subterránea → tipo del mundo (0 pared, 1..20 suelos, 21 salida, 22 agua oscura, 23 lava). */
export const tipoSubt = (x: number, y: number) => 53 + (x >= SUBT_W ? HUECO.codigo(Math.floor(x), Math.floor(y - Y_SUP)) : codigoSubt(SEMILLA, Math.floor(x), Math.floor(y - Y_SUP)));
/** v0.99.410: ¿está en el hueco del subsuelo donde se levanta la mazmorra o cueva en la que ha entrado el Rey? (hueco.ts) */
export const enMaz = (x: number, y: number) => y >= Y_SUP && x >= SUBT_W;
/** v0.99.310: relieve de las cavernas de la Z5. Solo donde hay suelo abierto en 4 casillas a la redonda (el interior de las
 *  cavernas grandes) salen terrazas de 1 a 3 niveles, con sus acantilados y escaleras; túneles y salas pequeñas quedan llanos. */
export function nivelSubt(x: number, y: number): number {
  if (x >= SUBT_W - 4) return 0;
  for (const q of rellanos()) if (x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3]) return 0;
  return nivelSubt0(x, y);
}
/** v0.99.496 (H039): la escalera de salida agujereaba la terraza a su alrededor y el Rey caía en un hoyo sin salida (13 de las 20).
 *  Ahora cada una tiene un rellano llano y un paso ancho, en línea recta, hasta el suelo bajo de la caverna (que une todas las galerías). */
let rellanosDe: { s: number; l: [number, number, number, number][] } | null = null;
function rellanos() {
  if (rellanosDe?.s === SEMILLA) return rellanosDe.l;
  const l: [number, number, number, number][] = [];
  for (const e of subterraneo(SEMILLA).entradas) {
    const x = Math.floor(e.x), y = Y_SUP + Math.floor(e.y) - 1; let mejor: [number, number, number] | null = null;
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) for (let d = 5; d < (mejor?.[2] ?? 200); d++) {
      const t = tipoSubt(x + dx * d, y + dy * d); if (!esSueloSubt(t)) break;
      if (!nivelSubt0(x + dx * d, y + dy * d)) { mejor = [dx, dy, d + 2]; break; }
    }
    l.push([x - 3, y - 3, x + 3, y + 3]); if (!mejor) continue;
    const fx = x + mejor[0] * mejor[2], fy = y + mejor[1] * mejor[2], w = mejor[0] ? 0 : 2, h = mejor[0] ? 2 : 0;
    l.push([Math.min(x, fx) - w, Math.min(y, fy) - h, Math.max(x, fx) + w, Math.max(y, fy) + h]);
  }
  rellanosDe = { s: SEMILLA, l }; return l;
}
function nivelSubt0(x: number, y: number): number {
  const v = fbm(x / 38, y / 38, S + 400, 3);
  if (v < 0.46 || enImperio(x, y - Y_SUP)) return 0; // v0.99.327: la ciudad y los pueblos del Imperio Topo, llanos
  for (let dy = -4; dy <= 4; dy += 2) for (let dx = -4; dx <= 4; dx += 2) { const t = tipoSubt(x + dx, y + dy); if (!esSueloSubt(t) && t !== T.SALIDA_SUBT) return 0; } // v0.99.326: más relieve (zonas anchas, 4 casillas de suelo alrededor)
  return v > 0.6 ? 3 : v > 0.53 ? 2 : 1;
}
/** Ancho de la banquisa de hielo grueso (casillas, contadas desde ALTO). */
export const BANQUISA_SUR = 5000;
export const enSur = (y: number) => y >= ALTO;
/** Clave numérica única de una casilla (las de x ≥ 0, como siempre; las del Poniente, negativas). */
const BASE_N = ALTO * OESTE + OESTE + 1; // v0.99.149: las claves del norte, por debajo de las del Poniente
export const claveXY = (x: number, y: number) => (y < 0 ? -(BASE_N + (-y - 1) * ANCHO_TOTAL + (x - X_MIN)) : x >= 0 ? y * ANCHO + x : -(y * OESTE + (-x)));
export const deClaveXY = (k: number): [number, number] => {
  if (k >= 0) return [k % ANCHO, Math.floor(k / ANCHO)];
  const q = -k;
  if (q >= BASE_N) { const r = q - BASE_N; return [(r % ANCHO_TOTAL) + X_MIN, -(Math.floor(r / ANCHO_TOTAL) + 1)]; }
  const xx = q % OESTE || OESTE; return [-xx, Math.round((q - xx) / OESTE)];
};
export const CHUNK = 32;
export const NIVEL_MAX = 10;

// ---------------- Ruido determinista ----------------
function hash(x: number, y: number, s: number) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 982451653);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export const azar = hash;
function vnoise(x: number, y: number, s: number) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x: number, y: number, s: number, oct: number) {
  let sum = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * vnoise(x * f + i * 31.7, y * f - i * 17.3, s + i * 17);
    norm += amp;
    amp *= 0.5;
    f *= 2;
  }
  return sum / norm;
}
const S = SEMILLA % 100000;
/** v0.99.440: FORMA NUEVA DEL MUNDO (continentes de costa natural). Va en la propia semilla: las de este rango la usan y todas las de antes
 *  siguen dando exactamente el mundo de siempre, así ninguna partida guardada cambia. */
export const FORMA2 = esForma2(SEMILLA);
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const suave = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------------- Geografía a gran escala ----------------
/** v0.99.412: SEPARACIÓN MÍNIMA ENTRE ZONAS (pedido del usuario). Ninguna tierra de una zona llega a menos de MARGEN_ZONA casillas de su
 *  frontera, así que entre dos zonas siempre hay al menos SEPARACION_ZONAS casillas de mar (con test). Además, la costa del borde no es una
 *  regla: `orla` la recorta con bahías y penínsulas, y las esquinas van redondeadas. */
export const MARGEN_ZONA = 1200, SEPARACION_ZONAS = MARGEN_ZONA * 2;
/** distancia al borde de un rectángulo con las esquinas redondeadas (radio r) */
function alBorde(x: number, y: number, x0: number, y0: number, x1: number, y1: number, r: number) {
  const a = Math.min(x - x0, x1 - x), b = Math.min(y - y0, y1 - y);
  return a < r && b < r ? r - Math.hypot(r - a, r - b) : Math.min(a, b);
}
/** bahías: cuánto se mete el mar por el borde en este punto (0 a 1) */
const orla = (x: number, y: number, sem: number) => clamp(fbm(x / 3300, y / 3300, S + sem, 3) * 2.1 - 0.62, 0, 1);
/** aplica el borde de una zona: d = distancia recortada, d0 = distancia de verdad a la frontera */
function conBorde(c: number, d: number, d0: number) {
  const b = (d - MARGEN_ZONA) / 800;
  if (b < 1) c -= (1 - Math.max(b, -0.4)) ** 2 * 0.7;
  return d0 < MARGEN_ZONA + 300 ? Math.min(c, 0.42 + 0.25 * Math.max(0, d0 - MARGEN_ZONA) / 300) : c;
}
/** v0.99.415: CONTINENTES MARCADOS (pedido del usuario: «la z1 debería de haber continentes marcados y no ser un mega continente, lo mismo con
 *  el z3, pero cuidado de no joder los reynos»). Cada continente es un grupo de puntos; la frontera entre dos grupos (torcida por el ruido) es un
 *  mar abierto. En la Z1: el del inicio, el del noreste, el del suroeste y dos al sureste; en la Z3, un continente por reino (mismas semillas y pesos que
 *  `reinoEn` de reinos.ts, así cada reino se queda entero en el suyo). */
export const CONTINENTES_Z1: [number, number][][] = [
  [[8200, 8200], [4600, 5200], [11600, 5200], [5200, 11600], [11800, 11200]], [[20480, 4096], [28150, 4000], [21700, 12000], [28000, 11500]],
  [[4100, 19400], [4500, 27000], [12300, 28700], [12000, 21500]], [[20480, 20480], [28650, 20500]], [[20000, 28800], [28700, 28700]]];
export const CONTINENTES_Z3: [number, number][] = [[ANCHO_VIEJO + 7000, Math.floor(ALTO * 0.17)], [ANCHO_VIEJO + 21000, Math.floor(ALTO * 0.28)], [ANCHO_VIEJO + 8000, Math.floor(ALTO * 0.78)], [ANCHO_VIEJO + 22000, Math.floor(ALTO * 0.72)], [ANCHO - 6000, Math.floor(ALTO * 0.5)]];
/** casillas (más o menos) que faltan hasta la frontera con el continente de al lado */
function aFrontera(d1: number, d2: number) { return (d2 - d1) / 2; }
function fronteraZ1(x: number, y: number) {
  let a = 1e9, b = 1e9; for (const g of CONTINENTES_Z1) { let d = 1e9; for (const p of g) d = Math.min(d, (x - p[0]) ** 2 + (y - p[1]) ** 2); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
  return aFrontera(Math.sqrt(a), Math.sqrt(b));
}
function fronteraZ3(x: number, y: number) {
  let a = 1e9, b = 1e9; CONTINENTES_Z3.forEach((p, i) => { const d = Math.hypot(x - p[0], (y - p[1]) * 1.1) * (i === 4 ? 0.8 : 1); if (d < a) { b = a; a = d; } else if (d < b) b = d; });
  return aFrontera(a, b);
}
/** abre el mar entre continentes: medio ancho `m` de agua segura y una costa en rampa; dentro, algo más de tierra firme */
const abrirMar = (c: number, f: number, m: number) => (f < m ? Math.min(c, 0.34) - 0.1 * (1 - Math.max(0, f) / m) : f < m + 1100 ? Math.min(c, 0.34 + 0.5 * ((f - m) / 1100)) : c);
// ---------------- v0.99.440: la forma nueva ----------------
/** cada continente son varias masas de tierra [x, y, radio] que se funden entre sí; entre continentes siempre queda mar */
type Masas = [number, number, number][];
const MASAS_Z1: Masas[] = [
  [[8200, 8200, 3700], [4900, 5400, 2500], [11400, 5000, 2700], [5600, 11600, 2600], [11300, 11000, 2600]], [[20480, 4300, 2300], [24600, 6300, 2600], [28000, 4300, 2300], [22300, 11600, 2700], [27600, 11300, 2700]],
  [[4500, 19400, 2300], [8300, 22000, 2700], [5000, 26600, 2500], [12000, 27900, 2700], [12200, 21700, 2500]], [[20480, 20000, 2800], [24800, 20600, 2000], [28300, 20000, 2500]], [[20000, 28200, 2300], [24400, 27300, 1700], [28400, 28300, 2300]]];
const MASAS_Z3: Masas[] = CONTINENTES_Z3.map(([x, y], i) => { const g = i * 1.9 + 0.6, r = i === 4 ? 2900 : 3500; return [[x, y, r + 700], [x + Math.cos(g) * r, y + Math.sin(g) * r, r * 0.8], [x + Math.cos(g + 2.5) * r * 0.9, y + Math.sin(g + 2.5) * r, r * 0.72]]; });
function continente2(x: number, y: number, masas: Masas[], x0: number, x1: number, sem: number) {
  // dos torceduras: la grande curva los continentes; la pequeña abre bahías y saca cabos
  const gx = (fbm(x / 5200, y / 5200, S + sem + 40, 2) - 0.5) * 7600 + (fbm(x / 1500, y / 1500, S + sem + 42, 2) - 0.5) * 1700, gy = (fbm(x / 5200, y / 5200, S + sem + 41, 2) - 0.5) * 7600 + (fbm(x / 1500, y / 1500, S + sem + 43, 2) - 0.5) * 1700, px = x + gx, py = y + gy;
  let a = -1e9, b = -1e9; for (const g of masas) { let t = 0; for (const [mx, my, r] of g) { const dx = px - mx, dy = py - my, d2 = dx * dx + dy * dy; if (d2 < (r + 6300) ** 2) t += Math.exp((r - Math.sqrt(d2)) / 900); } const d = (t > 0 ? Math.log(t) * 900 : -9e3); if (d > a) { b = a; a = d; } else if (d > b) b = d; }
  a -= -250 + 3600 * (1 - suave(300, 5200, Math.min(px - x0, x1 - px, py, ALTO - py))) ** 1.5; // hacia el borde de la zona la tierra se va estrechando, sin cortarse a regla
  if (a < -3600) return 0.3; // mar abierto: sin más cuentas
  const costa = fbm(x / 1150, y / 1150, S + sem + 44, 5) - 0.5, fondo = fbm(px / 3400, py / 3400, S + 3, 4) - 0.5, dentro = suave(-400, 2600, a);
  let c = 0.5 + clamp(a / 2600, -1, 1) * 0.2 + costa * 0.42 * (1 - dentro * 0.6) + fondo * (0.3 + 1.1 * dentro) + 0.06 * dentro;
  if (a > 1500) c = Math.max(c, 0.5 + 0.03 * suave(1500, 2300, a)); // el corazón no se llena de agujeros
  // archipiélagos junto a las costas, no por todo el mar
  if (c < 0.5 && a > -2600) { const isl = fbm(x / 620 + 9.3, y / 620 - 4.1, S + 12, 4); if (isl > 0.63) c = Math.max(c, Math.min(0.6, 0.5 + (isl - 0.655) * 2.2)); }
  c = abrirMar(c, (a - b) / 2 + 260 * costa, 520); // siempre hay mar entre dos continentes
  const m = Math.min(x - x0, x1 - x, y, ALTO - y); return m > 2500 ? c : conBorde(c, 1e9, m - 900 * orla(x, y, sem));
}
/** "Continentalidad" de un punto: < 0.5 es mar. Lisa (sin detalle fino): sirve para niveles y vistas lejanas. */
export function continente(x: number, y: number) {
  if (y < 0) return continenteNorte(x, y);
  if (y >= Y_SUP) return 0;
  if (y >= ALTO) return continenteSur(x, y);
  if (FORMA2 && x >= 0) return x >= ANCHO_VIEJO ? continente2(x, y, MASAS_Z3, ANCHO_VIEJO, ANCHO, 602) : continente2(x, y, MASAS_Z1, 0, ANCHO_VIEJO, 601);
  if (x >= ANCHO_VIEJO) return continenteReinado(x, y);
  if (x < 0) return continentePoniente(x, y);
  const qx = fbm(x / 2600, y / 2600, S + 1, 3), qy = fbm(x / 2600, y / 2600, S + 2, 3);
  const wx = x + (qx - 0.5) * 2600, wy = y + (qy - 0.5) * 2600;
  let c = (fbm(wx / 3400, wy / 3400, S + 3, 6) - 0.5) * 2.7 + 0.53;
  // v1.4: canales y estrechos que separan los continentes (no tocan el entorno del inicio del jugador)
  const dI = Math.hypot(x - BASE / 2, y - BASE / 2), wI = suave(3500, 7500, dI);
  if (wI > 0) {
    const rr = Math.abs(fbm(wx / 2100, wy / 2100, S + 40, 3) * 2 - 1);
    c -= wI * 0.8 * Math.max(0, 1 - rr / 0.13);
  }
  // archipiélagos: islas sueltas por los mares (no tocan el continente)
  const isl = fbm(x / 520 + 9.3, y / 520 - 4.1, S + 12, 3) + (fbm(x / 140, y / 140, S + 13, 2) - 0.5) * 0.12;
  if (c < 0.5 && isl > 0.68) c = Math.max(c, Math.min(0.62, 0.5 + (isl - 0.75) * 2.4));
  c = abrirMar(tierraNueva(x, y, wx, wy, c), fronteraZ1(x + (qx - 0.5) * 7000, y + (qy - 0.5) * 7000), 620);
  // el borde de la zona es océano
  return conBorde(c, alBorde(wx, wy, 0, 0, ANCHO_VIEJO, ALTO, 4600) - 2300 * orla(x, y, 601), Math.min(x, ANCHO_VIEJO - x, y, ALTO - y));
}
/** v0.99.409: el continente se AMPLÍA (pedido del usuario: «la Z1 es demasiado pequeña»). La tierra que ya había se queda igual; el mar
 *  que la rodeaba pasa a ser tierra nueva donde lo dice un ruido propio, y quedan golfos y mares interiores para la pesca y los barcos.
 *  Cuanto más mar adentro estaba, más alta es la tierra nueva: así la costa vieja queda como un valle suave, sin escalón. */
const GOLFO = [[10300, 7300], [10900, 9000], [10500, 11000], [11600, 13200], [12000, 14600], [8000, 14000], [4000, 14300], [-1500, 14300]]; // se conserva un golfo cerca del inicio, con salida al mar abierto
function tierraNueva(x: number, y: number, wx: number, wy: number, c: number) {
  const dI = Math.hypot(x - 10500, y - 11500); let e = (fbm(wx / 2900 + 5.7, wy / 2900 - 8.3, S + 501, 5) - 0.5) * 1.5 + 0.5 + 0.13 * (1 - suave(3000, 11000, dI)) + 0.025; // v0.99.412: algo más de tierra
  let g = 1e9; if (x < 15500 && y > 4500 && y < 18000) for (let i = 1; i < GOLFO.length; i++) { const [ax, ay] = GOLFO[i - 1], ux = GOLFO[i][0] - ax, uy = GOLFO[i][1] - ay, t = clamp(((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy), 0, 1); g = Math.min(g, Math.hypot(x - ax - ux * t, y - ay - uy * t)); }
  if (g < 1500) e -= 0.45 * (1 - suave(450, 1500, g));
  return Math.max(c, Math.min(e, 0.53 + Math.max(0, 0.5 - c) * 0.7, 0.68));
}
/** v0.99.13: las Tierras Reinadas siguen el mismo relieve de fondo, con más tierra firme; las separa del mundo viejo
 *  el Estrecho del Confín (mar estrecho que solo cruzan las calzadas de latón) y el océano rodea su borde. */
function continenteReinado(x: number, y: number) {
  const qx = fbm(x / 2600, y / 2600, S + 1, 3), qy = fbm(x / 2600, y / 2600, S + 2, 3);
  const wx = x + (qx - 0.5) * 2600, wy = y + (qy - 0.5) * 2600;
  let c = (fbm(wx / 3400, wy / 3400, S + 3, 6) - 0.5) * 2.7 + 0.6;
  const rr = Math.abs(fbm(wx / 2100, wy / 2100, S + 40, 3) * 2 - 1); // fiordos y canales
  c -= 0.5 * Math.max(0, 1 - rr / 0.08);
  const isl = fbm(x / 520 + 9.3, y / 520 - 4.1, S + 12, 3);
  if (c < 0.5 && isl > 0.7) c = Math.max(c, 0.56);
  const f = fronteraZ3(x + (qx - 0.5) * 6000, y + (qy - 0.5) * 6000); if (c < 0.62) c = Math.min(0.62, c + 0.2 * suave(1300, 3400, f)); // el corazón de cada reino, más entero
  c = abrirMar(c, f, 560);
  // el Estrecho del Confín al oeste y océano alrededor
  return conBorde(c, alBorde(wx, wy, ANCHO_VIEJO, 0, ANCHO, ALTO, 4600) - 2300 * orla(x, y, 602), Math.min(x - ANCHO_VIEJO, ANCHO - x, y, ALTO - y));
}

/** v0.99.149: el continente helado del norte (Z4). Al sur, la banquisa (BANQUISA casillas de mar helado); al norte y a
 *  los lados, océano. El relieve es el mismo ruido de fondo (con otra semilla): costas, fiordos y cordilleras. */
function continenteNorte(x: number, y: number) {
  const d = -y;
  const qx = fbm(x / 2600, y / 2600, S + 201, 3), qy = fbm(x / 2600, y / 2600, S + 202, 3);
  const wx = x + (qx - 0.5) * 2600, wy = y + (qy - 0.5) * 2600;
  let c = (fbm(wx / 3400, wy / 3400, S + 203, 6) - 0.5) * 2.7 + 0.62;
  const rr = Math.abs(fbm(wx / 1800, wy / 1800, S + 204, 3) * 2 - 1); // fiordos
  c -= 0.45 * Math.max(0, 1 - rr / 0.07);
  const bq = BANQUISA + 1700 * orla(x, y, 603);
  c = Math.min(c, 1.2) - (1 - suave(bq, bq + 900, d)) * 0.95; // la banquisa (con bahías: la costa no es una línea recta)
  const b = (Math.min(wx - X_MIN - 2000, ANCHO - wx, NORTE - d) - 1300 * orla(x, y, 604)) / 2200; // océano helado en los bordes
  if (b < 1) c -= (1 - Math.max(0, b)) * (1 - Math.max(0, b)) * 1.3;
  // islitas de decoración sueltas por la banquisa (lejos del hielo roto y del continente)
  if (d > DESHIELO + 300 && d < BANQUISA - 300 && c < 0.4) {
    const isl = fbm(x / 110, y / 110, S + 205, 3), zona = fbm(x / 1500, y / 1500, S + 206, 2);
    if (zona > 0.42 && isl > 0.7) return 0.5 + (isl - 0.7) * 2.6; // v0.99.296: icebergs
  }
  return c;
}

/** v0.99.306: el desierto nevado del sur (Z5). Al norte, la banquisa de hielo grueso (BANQUISA_SUR casillas); detrás, tierra
 *  de nieve con costas, cordilleras y mar helado en los bordes. */
function continenteSur(x: number, y: number) {
  const d = y - ALTO;
  const qx = fbm(x / 2600, y / 2600, S + 301, 3), qy = fbm(x / 2600, y / 2600, S + 302, 3);
  const wx = x + (qx - 0.5) * 2600, wy = y + (qy - 0.5) * 2600;
  let c = (fbm(wx / 3400, wy / 3400, S + 303, 6) - 0.5) * 2.7 + 0.74;
  const rr = Math.abs(fbm(wx / 1800, wy / 1800, S + 304, 3) * 2 - 1);
  c -= 0.4 * Math.max(0, 1 - rr / 0.06);
  const bq = BANQUISA_SUR + 1700 * orla(x, y, 605);
  c -= (1 - suave(bq, bq + 900, d)) * 0.95; if (d < BANQUISA_SUR) c = Math.min(c, 0.4);
  const b = (Math.min(wx - 2000, ANCHO - wx, SUR - d) - 1300 * orla(x, y, 606)) / 2200;
  if (b < 1) c -= (1 - Math.max(0, b)) * (1 - Math.max(0, b)) * 1.3;
  // v0.99.440: icebergs sueltos por el hielo grueso, como en la banquisa del norte
  if (enBandaIceberg(y) && c < 0.4) { const isl = fbm(x / 110, y / 110, S + 305, 3), zona = fbm(x / 1500, y / 1500, S + 306, 2); if (zona > 0.42 && isl > 0.7) return 0.5 + (isl - 0.7) * 2.6; }
  // v0.99.332: tierra firme bajo los dos biomas únicos (con un borde suave hasta la costa de alrededor)
  const zu = Math.min(distZona(PRADO_UNI, x, y, 331), distZona(GLACIAR_ROSA, x, y, 332));
  if (zu < 1.3) { const w = 1 - suave(1, 1.3, zu); c = c * (1 - w) + 0.66 * w; }
  return c;
}

// ---------------- v0.99.16: islas del Mar del Poniente ----------------
export type TipoIsla = 'fortaleza' | 'mazmorra' | 'pirata' | 'virgen' | 'salvaje' | 'santuario';
/** v0.99.250: pueblos de las islas: aldea costera, fortín-pueblo o nido de piratas agresivos (con la guarida, la mitad de las islas está habitada) */
export type PuebloIsla = 'aldea' | 'fortin' | 'nido';
export interface Isla { clave: string; i: number; j: number; x: number; y: number; rx: number; ry: number; tipo: TipoIsla; nombre: string; pueblo?: PuebloIsla }
export const CELDA_ISLA = 1500;
const cacheIsla = new Map<number, Isla | null>();
/** Junta dos trozos de nombre sin que salgan cosas imposibles de leer («Coralllera», «Anclbla», «Gavvela»). */
export const unirSilabas = (a: string, b: string) => {
  if (a.endsWith('l') && b.startsWith('ll')) return a + b.slice(1);
  return a + (/(v|cl)$/.test(a) && /^[^aeiouáéíóú]/.test(b) ? 'a' : '') + b;
};
const SIL_ISLA = [['Tor', 'Mar', 'Esco', 'Gav', 'Nie', 'Cal', 'Bru', 'Pel', 'Ancl', 'Coral'], ['tuga', 'vela', 'llera', 'iota', 'bla', 'cala', 'ma', 'ícano', 'ada', 'ina']];
const NOMBRE_ISLA: Record<TipoIsla, string> = { fortaleza: 'Bastión de', mazmorra: 'Cripta de', pirata: 'Guarida de', virgen: 'Isla', salvaje: 'Isla salvaje de', santuario: 'Santuario de' };
/** La isla de una celda (o null). Deterministas: islas pequeñas y medianas, cada una en su celda, lejos de las demás. */
export function islaDeCelda(i: number, j: number): Isla | null {
  const k = j * 64 + (i + 32);
  if (cacheIsla.has(k)) return cacheIsla.get(k)!;
  let isla: Isla | null = null;
  const x0 = i * CELDA_ISLA, y0 = j * CELDA_ISLA;
  if (x0 >= X_MIN + 700 && x0 + CELDA_ISLA <= -500 && y0 >= 600 && y0 + CELDA_ISLA <= ALTO - 600 && hash(i, j, 8801) < 0.78) {
    const r = hash(i, j, 8802), tipo: TipoIsla = r < 0.17 ? 'fortaleza' : r < 0.33 ? 'mazmorra' : r < 0.5 ? 'pirata' : r < 0.58 ? 'santuario' : r < 0.78 ? 'salvaje' : 'virgen';
    const tam = tipo === 'fortaleza' ? 1.3 : tipo === 'virgen' ? 1.2 : tipo === 'santuario' ? 0.7 : 1;
    const rx = Math.floor((55 + hash(i, j, 8803) * 110) * tam), ry = Math.floor(rx * (0.6 + hash(i, j, 8804) * 0.5));
    const x = Math.floor(x0 + 260 + hash(i, j, 8805) * (CELDA_ISLA - 520)), y = Math.floor(y0 + 260 + hash(i, j, 8806) * (CELDA_ISLA - 520));
    const nombre = `${NOMBRE_ISLA[tipo]} ${unirSilabas(SIL_ISLA[0][Math.floor(hash(i, j, 8807) * 10)], SIL_ISLA[1][Math.floor(hash(i, j, 8808) * 10)])}`;
    isla = { clave: `isla:${i},${j}`, i, j, x, y, rx, ry, tipo, nombre };
    if ((tipo === 'virgen' || tipo === 'salvaje') && hash(i, j, 8809) < 0.8) { const p = hash(i, j, 8810); isla.pueblo = p < 0.45 ? 'aldea' : p < 0.78 ? 'fortin' : 'nido'; }
  }
  cacheIsla.set(k, isla);
  return isla;
}
/** Todas las islas del Poniente (unas 170). */
export function islas(): Isla[] {
  const out: Isla[] = [];
  for (let j = 0; j < ALTO / CELDA_ISLA; j++) for (let i = Math.floor(X_MIN / CELDA_ISLA); i < 0; i++) { const l = islaDeCelda(i, j); if (l) out.push(l); }
  return out;
}
/** La isla más cercana a un punto del Poniente y lo lejos que está de su orilla (en «radios»: < 1 = dentro). */
export function islaCerca(x: number, y: number): { isla: Isla; d: number } | null {
  const ci = Math.floor(x / CELDA_ISLA), cj = Math.floor(y / CELDA_ISLA);
  let mejor: { isla: Isla; d: number } | null = null;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    const l = islaDeCelda(ci + di, cj + dj);
    if (!l) continue;
    const d = Math.hypot((x - l.x) / l.rx, (y - l.y) / l.ry);
    if (!mejor || d < mejor.d) mejor = { isla: l, d };
  }
  return mejor;
}
// ---------------- v0.99.296: biomas exclusivos del Poniente (Z2) ----------------
export type SaborIsla = 'acantilado' | 'volcanica' | 'hundida';
/** Algunas islas vírgenes y salvajes tienen un carácter propio: acantilados, volcán o bosque hundido. */
export function saborIsla(i: Isla): SaborIsla | null {
  if (i.tipo !== 'virgen' && i.tipo !== 'salvaje') return null;
  const r = hash(i.i, i.j, 8820);
  return r < 0.34 ? 'acantilado' : r < 0.67 ? 'volcanica' : i.pueblo ? 'acantilado' : 'hundida';
}
/** Distancia a la isla en «radios» con el borde irregular (< 1 = dentro). */
function dIsla(x: number, y: number, q: { isla: Isla; d: number }) {
  const ang = Math.atan2(y - q.isla.y, x - q.isla.x), borde = 1 + (fbm(Math.cos(ang) * 2 + q.isla.i * 7, Math.sin(ang) * 2 + q.isla.j * 7, S + 70, 3) - 0.5) * 0.7;
  return q.d / borde;
}
export interface Pilar { d: number; alto: number; r: number }
const pilarOk = new Map<number, boolean>();
/** Pilares: columnas estrechas de roca en medio del mar, con terrazas y una explanada arriba. Hay un archipiélago de ellos
 *  (zona densa) y algunos sueltos. Tamaños distintos: radio 3 a 9, altura de 3 a 9 terrazas. */
export function pilarPoniente(x: number, y: number): Pilar | null {
  if (x >= -1200 || x < X_MIN + 1500 || y < 1500 || y > ALTO - 1500) return null;
  const densa = fbm(x / 1600, y / 1600, S + 264, 2) > 0.5, celda = densa ? 44 : 120, prob = densa ? 0.55 : 0.07, sem = densa ? 8830 : 8840;
  const ci = Math.floor(x / celda), cj = Math.floor(y / celda);
  if (hash(ci, cj, sem) >= prob) return null;
  const r = 3 + hash(ci, cj, sem + 1) * 6;
  const px = ci * celda + r + 1 + hash(ci, cj, sem + 2) * (celda - 2 * r - 2), py = cj * celda + r + 1 + hash(ci, cj, sem + 3) * (celda - 2 * r - 2);
  const d = Math.hypot(x + 0.5 - px, y + 0.5 - py) / r * (1 + (fbm(x / 4, y / 4, S + 265, 2) - 0.5) * 0.3);
  if (d >= 1) return null;
  const k = cj * 100003 + ci * 2 + (densa ? 1 : 0);
  let ok = pilarOk.get(k);
  if (ok === undefined) { const q = islaCerca(px, py); ok = !q || q.d > 1.5; pilarOk.set(k, ok); }
  if (!ok) return null;
  return { d, r, alto: 3 + (r - 3) / 6 * 4 + hash(ci, cj, sem + 4) * 2.4 };
}
/** Los pilares (centro, radio y altura) que caen en un rectángulo: para los nidos de sus aves y para el mapa. */
export function pilaresEn(x0: number, y0: number, x1: number, y1: number): { clave: string; x: number; y: number; r: number; alto: number }[] {
  const out: { clave: string; x: number; y: number; r: number; alto: number }[] = [];
  if (x0 >= -1200 || y1 < 1500 || y0 > ALTO - 1500) return out;
  for (const [celda, sem] of [[44, 8830], [120, 8840]] as const) {
    for (let cj = Math.floor(y0 / celda) - 1; cj <= Math.floor(y1 / celda) + 1; cj++) for (let ci = Math.floor(x0 / celda) - 1; ci <= Math.floor(x1 / celda) + 1; ci++) {
      const prob = celda === 44 ? 0.55 : 0.07;
      if (hash(ci, cj, sem) >= prob) continue;
      const r = 3 + hash(ci, cj, sem + 1) * 6;
      const px = ci * celda + r + 1 + hash(ci, cj, sem + 2) * (celda - 2 * r - 2), py = cj * celda + r + 1 + hash(ci, cj, sem + 3) * (celda - 2 * r - 2);
      if (px < x0 || px > x1 || py < y0 || py > y1) continue;
      const p = pilarPoniente(Math.floor(px), Math.floor(py));
      if (p && p.d < 0.35) out.push({ clave: `${celda}:${ci},${cj}`, x: px, y: py, r, alto: p.alto });
    }
  }
  return out;
}
/** Altura de un pilar en un punto: la ladera sube en terrazas y arriba queda una explanada llana (d < 0,28). */
export const alturaPilar = (p: Pilar) => p.alto * Math.min(1, (1 - p.d) / 0.72) + 0.2;
function continentePoniente(x: number, y: number) {
  const q = islaCerca(x, y);
  let c = 0.25;
  if (q) {
    const d = dIsla(x, y, q);
    c = Math.max(c, 0.5 + (1 - d) * (q.isla.tipo === 'fortaleza' || q.isla.tipo === 'mazmorra' ? 0.5 : 0.3));
  }
  const pil = pilarPoniente(x, y);
  if (pil) c = Math.max(c, 0.53 + (1 - pil.d) * 0.1);
  const b = Math.min(x - X_MIN, y, ALTO - y) / 1200; // el borde del mundo es océano
  if (b < 1) c -= (1 - b) * (1 - b) * 0.7;
  return Math.min(-x, y, ALTO - y) < MARGEN_ZONA ? Math.min(c, 0.4) : c;
}
/** ¿Mar bravo? Mar abierto del Poniente lejos de las islas (los barcos de vela no lo cruzan). */
export function esMarBravo(x: number, y: number) {
  if (x >= -600) return false;
  const q = islaCerca(x, y);
  if (!q) return true;
  return Math.hypot(x - q.isla.x, y - q.isla.y) > Math.max(q.isla.rx, q.isla.ry) + 70;
}

/** Altura continua (0 = nivel del mar) en un punto de tierra. */
function altura(x: number, y: number, c: number) {
  const tierra = Math.max(0, c - 0.5);
  const wx = x + (fbm(x / 900, y / 900, S + 8, 2) - 0.5) * 700, wy = y + (fbm(x / 900, y / 900, S + 9, 2) - 0.5) * 700;
  const cresta = 1 - Math.abs(fbm(wx / 1300, wy / 1300, S + 4, 4) * 2 - 1);
  const zona = suave(0.42, 0.62, fbm(x / 2300, y / 2300, S + 5, 2));
  const tierraAdentro = suave(0.0, 0.08, tierra);
  const terrazas = (fbm(x / 110, y / 110, S + 10, 3) - 0.5) * 4.2 + (fbm(x / 420, y / 420, S + 6, 2) - 0.5) * 1.4;
  return Math.max(0, tierra * 3 + Math.pow(cresta, 4) * zona * tierraAdentro * 4 + terrazas * tierraAdentro);
}

/** v0.99.412: las zonas altas ya no son mesetas planas cortadas por el tope: la altura se va frenando y un ruido propio excava valles
 *  y deja aristas, así salen sierras con picos nevados sueltos, collados y valles por donde pasar. */
function sierra(x: number, y: number, h: number) {
  if (h <= 5) return h;
  const alto = h <= 6 ? h : 6 + 6 * (1 - Math.exp((6 - h) / 4)), arista = 1 - Math.abs(fbm(x / 330, y / 330, S + 610, 4) * 2 - 1);
  return Math.min(NIVEL_MAX + 0.99, alto - suave(5, 8.5, h) * Math.pow(1 - arista, 0.8) * 9);
}
/** Altura en niveles del relieve «en bruto», antes de que los ríos excaven su valle (la usa la hidrografía). */
function alturaBase(x: number, y: number, c = continente(x, y)) {
  if (c < 0.5) return 0;
  let h = sierra(x, y, altura(x, y, c) * 2.3);
  if (y < 0 || y >= ALTO) h = alturaNorte(x, y, h);
  else if (x < 0) h = alturaPoniente(x, y, h);
  else if (x >= ANCHO_VIEJO) h = alturaReinado(x, y, h);
  return h;
}
/** v0.99.296: el relieve propio del Poniente: pilares, islas de acantilado, volcanes y bosque hundido (llano). */
function alturaPoniente(x: number, y: number, h: number) {
  const pil = pilarPoniente(x, y);
  if (pil) return Math.min(NIVEL_MAX + 0.99, Math.max(h, alturaPilar(pil)));
  const q = islaCerca(x, y);
  if (!q || q.d > 1.4) return h;
  const sabor = saborIsla(q.isla);
  if (!sabor) return h;
  const d = dIsla(x, y, q);
  if (sabor === 'hundida') return Math.min(h, 0.85);
  if (sabor === 'acantilado') return Math.min(NIVEL_MAX + 0.99, h + 4.4 * suave(0.95, 0.82, d)); // meseta con paredes casi verticales
  const cono = 6 * Math.pow(Math.max(0, 1 - d / 0.8), 1.25), crater = 2.6 * suave(0.16, 0.05, d); // volcán con cráter
  return Math.min(NIVEL_MAX + 0.99, Math.max(0.6, h + cono - crater));
}
/** v0.99.296: relieve de las Reinadas: cañones (mesetas de paredes rectas), bosque de pilares y las grietas de dragones. */
function alturaReinado(x: number, y: number, h: number) {
  const g = grietaDragones(x, y);
  if (g < 1) h += 4.2 * suave(0.55, 0.8, g) * (1 - suave(0.9, 1, g)); // un anillo de roca alrededor de la hondonada
  const cn = canonRegion(x, y);
  if (cn > 0) h += 2.8 * suave(0.5, 0.52, fbm(x / 90, y / 90, S + 262, 3)) * cn + 2.6 * suave(0.6, 0.62, fbm(x / 140, y / 140, S + 266, 3)) * cn;
  if (bosquePilaresRegion(x, y) > 0) { const p = pilarReinado(x, y); if (p) h = Math.max(h, 1 + alturaPilar(p)); }
  return Math.min(NIVEL_MAX + 0.99, h);
}
/** Z3: fuerza (0 a 1) de la zona de cañones. */
export const canonRegion = (x: number, y: number) => suave(0.58, 0.64, fbm(x / 900, y / 900, S + 261, 3));
export const bosquePilaresRegion = (x: number, y: number) => fbm(x / 800, y / 800, S + 263, 3) > 0.6 ? 1 : 0;
/** Pilares del bosque de pilares: más pequeños y juntos (radio 2 a 4,5). */
export function pilarReinado(x: number, y: number): Pilar | null {
  const celda = 20, ci = Math.floor(x / celda), cj = Math.floor(y / celda);
  if (hash(ci, cj, 8850) >= 0.5) return null;
  const r = 2 + hash(ci, cj, 8851) * 2.5;
  const px = ci * celda + r + 1 + hash(ci, cj, 8852) * (celda - 2 * r - 2), py = cj * celda + r + 1 + hash(ci, cj, 8853) * (celda - 2 * r - 2);
  const d = Math.hypot(x + 0.5 - px, y + 0.5 - py) / r;
  return d >= 1 ? null : { d, r, alto: 3 + hash(ci, cj, 8854) * 4, };
}
/** Z3: las grietas de dragones. Cada una es una hondonada enorme (radio 260 a 420) rodeada de roca, con simas dentro.
 *  Devuelve la distancia al centro en radios (< 1 = dentro). */
const CELDA_GRIETA = 6000;
const grietaCentros = new Map<number, { x: number; y: number; r: number } | null>();
/** El centro de la grieta de una celda (o null si no hay o cae en el mar). */
function grietaDeCelda(a: number, b: number) {
  const k = b * 1000 + a;
  if (grietaCentros.has(k)) return grietaCentros.get(k)!;
  let g: { x: number; y: number; r: number } | null = null;
  if (hash(a, b, 8860) < 0.85) {
    const x = a * CELDA_GRIETA + 700 + hash(a, b, 8862) * (CELDA_GRIETA - 1400), y = b * CELDA_GRIETA + 700 + hash(a, b, 8863) * (CELDA_GRIETA - 1400);
    if (x >= ANCHO_VIEJO + 1800 && x <= ANCHO - 1800 && y >= 1800 && y <= ALTO - 1800 && continente(x, y) > 0.58) g = { x: Math.round(x), y: Math.round(y), r: Math.round(260 + hash(a, b, 8861) * 160) };
  }
  grietaCentros.set(k, g);
  return g;
}
export function grietaDragones(x: number, y: number): number {
  if (x < ANCHO_VIEJO + 1000 || x > ANCHO - 1000 || y < 1000 || y > ALTO - 1000) return 9;
  const ci = Math.floor(x / CELDA_GRIETA), cj = Math.floor(y / CELDA_GRIETA);
  let mejor = 9;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    const a = ci + di, b = cj + dj, g = grietaDeCelda(a, b);
    if (!g) continue;
    const ang = Math.atan2(y - g.y, x - g.x), borde = 1 + (fbm(Math.cos(ang) * 1.6 + a * 5, Math.sin(ang) * 1.6 + b * 5, S + 267, 3) - 0.5) * 0.5;
    const d = Math.hypot((x - g.x) / 1.35, y - g.y) / g.r / borde; // alargadas de oeste a este
    if (d < mejor) mejor = d;
  }
  return mejor;
}
export const centrosGrietas = (): { x: number; y: number; r: number }[] => {
  const out: { x: number; y: number; r: number }[] = [];
  for (let b = 0; b < ALTO / CELDA_GRIETA; b++) for (let a = Math.floor(ANCHO_VIEJO / CELDA_GRIETA); a < ANCHO / CELDA_GRIETA; a++) { const g = grietaDeCelda(a, b); if (g) out.push(g); }
  return out;
};
/** v0.99.296: relieve del Norte: los icebergs (islotes de hielo con paredes) en la banquisa. */
function alturaNorte(x: number, y: number, h: number) {
  return enBandaIceberg(y) ? Math.min(NIVEL_MAX + 0.99, h + 1.4) : h;
}
/** franja con icebergs: la banquisa del norte (Z4) y, desde la v0.99.440, la del sur (Z5) */
export const enBandaIceberg = (y: number) => { const d = y < 0 ? -y : y - ALTO; return d > DESHIELO + 300 && d < BANQUISA - 300; };
/** Altura continua medida en niveles (la terraza de un punto es su parte entera). Bajo el mar, 0. Con los valles de los ríos. */
export function alturaNiveles(x: number, y: number, c = continente(x, y)) {
  if (y >= Y_SUP) return 0; // la capa subterránea es llana
  const h = c < 0.5 ? alturaBase(x, y, c) : conAlza(alturaBase(x, y, c), alzaCordillera(x, y, c));
  return c < 0.5 ? h : Math.min(orillaLago(x, y, h), techoRio(x, y));
}
/** v0.99.412: la cordillera levanta más lo bajo que lo alto (así no se aplana contra el tope) */
const conAlza = (h: number, a: number) => Math.min(NIVEL_MAX + 0.99, h + a * clamp((NIVEL_MAX + 2 - h) / NIVEL_MAX, 0, 1));
const nivelDe = (h: number) => clamp(Math.floor(h), 0, NIVEL_MAX);
// ---------------- v0.99.191: cordilleras (bioma de montaña) ----------------
// Zonas grandes, siempre fuera del mundo original aprobado, donde el relieve sube en escalones estrechos hasta una cresta:
// muchos acantilados seguidos, pocas rampas, ibones (lagos pequeños) en las terrazas y glaciares en las del norte.
// No toca la hidrografía (los ríos que cruzan una cordillera la cortan en cañones).
/** Capitales de los imperios NPC (juego/imperios.ts): sus tierras no se levantan (sus poblados no se mueven). */
const CAPITALES_NPC = [[21627, 12388], [28153, 3996], [4096, 19424], [28648, 20521], [20563, 20528], [20480, 4096], [12312, 28713], [19677, 28821], [28672, 28672]];
export function fuerzaCordillera(x: number, y: number) {
  if (x < 0) return 0;
  let lejos = 1;
  // v0.99.193: también en el mundo original, salvo junto al inicio (donde nacen las ciudades nuevas)
  if (y >= 0 && x < BASE && y < BASE) lejos = suave(2500, 3500, Math.hypot(x - BASE / 2, y - BASE / 2));
  if (lejos <= 0) return 0;
  if (y >= 0) for (const [px, py] of CAPITALES_NPC) { const d = Math.hypot(x - px, y - py); if (d < 1100) lejos *= suave(600, 1100, d); }
  if (lejos <= 0) return 0;
  const v = fbm(x / 2000, y / 2000, S + 240, 2); if (v < 0.58) return 0;
  return suave(0.63, 0.69, v + (fbm(x / 190, y / 190, S + 613, 3) - 0.5) * 0.1) * lejos; // v0.99.412: el pie de la sierra ya no es una curva lisa
}
// v0.99.193: terreno protegido: donde ya había estructuras de una partida antes de las cordilleras, el suelo no se levanta
const CELDA_PROT = 256, protegidos = new Map<number, [number, number][]>();
const clavePro = (cx: number, cy: number) => (cy + 100) * 1000 + cx + 100;
export function protegerTerreno(pts: Iterable<readonly [number, number]>) {
  for (const [x, y] of pts) {
    const k = clavePro(Math.floor(x / CELDA_PROT), Math.floor(y / CELDA_PROT));
    const l = protegidos.get(k) ?? []; if (!l.some(([a, b]) => Math.abs(a - x) < 16 && Math.abs(b - y) < 16)) l.push([Math.round(x), Math.round(y)]); protegidos.set(k, l);
  }
  trozos.clear(); versionTerreno++;
}
/** v0.99.371: sube cada vez que cambia algo que entra en el cálculo de los trozos (los otros hilos se ponen al día). */
export let versionTerreno = 0;
export const protegidosLista = () => [...protegidos.values()].flat();
function lejosDeProtegidos(x: number, y: number) {
  if (!protegidos.size) return 1;
  const cx = Math.floor(x / CELDA_PROT), cy = Math.floor(y / CELDA_PROT);
  let d = Infinity;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const [a, b] of protegidos.get(clavePro(cx + i, cy + j)) ?? []) d = Math.min(d, Math.hypot(x - a, y - b));
  return suave(60, 160, d);
}
function alzaCordillera(x: number, y: number, c: number) {
  const z = fuerzaCordillera(x, y) * lejosDeProtegidos(x, y);
  if (z <= 0) return 0;
  // v0.99.192: casi siempre escalones apretados (cresta pequeña); a ratos, zonas de terrazas anchas como antes
  const ancho = suave(0.56, 0.64, fbm(x / 700, y / 700, S + 244, 2));
  const apretada = ancho >= 1 ? 0 : 1 - Math.abs(fbm(x / 85, y / 85, S + 245, 3) * 2 - 1);
  const amplia = ancho <= 0 ? 0 : 1 - Math.abs(fbm(x / 150, y / 150, S + 241, 3) * 2 - 1);
  const cresta = apretada + (amplia - apretada) * ancho;
  return z * suave(0.5, 0.58, c) * (Math.pow(cresta, 1.8) * 9 + 0.5);
}
export const CELDA_IBON = 44;
/** ¿Hay un ibón (lago de montaña pequeño) en esta casilla? Solo en las terrazas de una cordillera; el agua no pasa de su terraza. */
function ibonEn(x: number, y: number, nivel: number) {
  if (nivel < 2 || nivel >= NIVEL_NIEVE) return false;
  const cx = Math.floor(x / CELDA_IBON), cy = Math.floor(y / CELDA_IBON);
  if (azar(cx, cy, 260) > 0.5) return false;
  const ox = cx * CELDA_IBON + 8 + azar(cx, cy, 261) * (CELDA_IBON - 16), oy = cy * CELDA_IBON + 8 + azar(cx, cy, 262) * (CELDA_IBON - 16);
  const r = 1.8 + azar(cx, cy, 263) * 2.6 + (fbm(x / 3, y / 3, S + 264, 2) - 0.5) * 1.6;
  if (Math.hypot(x + 0.5 - ox, y + 0.5 - oy) > r) return false;
  if (fuerzaCordillera(ox, oy) < 0.4) return false;
  return nivelDe(alturaNiveles(ox, oy)) === nivel;
}

// ---------------- Hidrografía: ríos que bajan por la ladera y lagos en las hondonadas ----------------
// Rejilla gruesa (1 celda = 32 casillas): cada celda vierte a una vecina y el agua siempre acaba en el mar.
// Reglas (v0.18, pedidas por el usuario):
//  · un río NACE en una zona montañosa (nivel ≥ FUENTE_MONTE), en un lago o en otro río (afluente);
//  · su nivel NUNCA sube: si el terreno sube por delante, el río excava su valle (cañón) y sigue al mismo nivel;
//  · siempre ACABA EN EL MAR (atravesando los lagos que encuentre);
//  · lagos solo en hondonadas hondas, pocos y separados entre sí.
const CR = 32, GW = ANCHO_VIEJO / CR, GH = ALTO / CR; // v0.99.13: una rejilla por región (vieja y Reinadas), del mismo tamaño
/** Tramo de río: de A a B, ancho w; lv = nivel del agua en n+1 puntos repartidos de A a B (nunca sube). */
interface SegRio { ax: number; ay: number; bx: number; by: number; w: number; lv: Int8Array }
interface Lago { x: number; y: number; r: number; h: number; celdas: number }
/** Cauce de una celda de río (para los tests): de qué celda a cuál vierte y a qué nivel entra y sale. */
export interface Cauce { k: number; d: number; ini: number; fin: number; fuente: 'monte' | 'lago' | 'afluente' }
type Hidro = { porChunk: Map<number, SegRio[]>; superficie: Float32Array; lagos: Lago[]; cauces: Cauce[]; mar: Uint8Array };
const hidros: (Hidro | null)[] = [null, null];
const regionDe = (x: number) => (x >= ANCHO_VIEJO ? 1 : 0);
export const FUENTE_MONTE = 5;
const PROF_LAGO = 2.2, SEP_LAGOS = 12, UMBRAL_RIO = 30, PENDIENTE_VALLE = 0.25, BANDA_VALLE = 12;
// v1.9.1: toda la hidrografía (ríos y lagos: lo más caro del arranque) se guarda en el navegador (IndexedDB, que
// admite Map y arrays tal cual) y se recupera con `precargarHidrografia()` antes de generar el mundo. Subir HID_V si cambia el relieve.
const HID_V = 3
const claveHid = (r = 0) => (r ? `hidro:${HID_V}:${SEMILLA}:reinadas:${ANCHO_VIEJO}:${ALTO}` : `hidro:${HID_V}:${SEMILLA}:${ANCHO_VIEJO}:${ALTO}`);
function abrirBD(): Promise<IDBDatabase> {
  return new Promise((ok, mal) => {
    const rq = indexedDB.open('era-cache', 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore('v');
    rq.onsuccess = () => ok(rq.result); rq.onerror = () => mal(rq.error);
  });
}
export async function precargarHidrografia() {
  if (typeof indexedDB === 'undefined') return;
  for (const reg of [0, 1]) {
    if (hidros[reg]) continue;
    try {
      const db = await abrirBD();
      const r = await new Promise<unknown>((ok) => { const g = db.transaction('v').objectStore('v').get(claveHid(reg)); g.onsuccess = () => ok(g.result); g.onerror = () => ok(null); });
      const o = r as Hidro | null;
      if (!hidros[reg] && o && o.porChunk instanceof Map && o.superficie instanceof Float32Array && Array.isArray(o.lagos) && Array.isArray(o.cauces) && o.mar instanceof Uint8Array) hidros[reg] = o;
    } catch { /* sin almacenamiento: se calcula */ }
  }
}
/** v0.99.370: la hidrografía calculada en otro hilo (o la que pide ese hilo para pasarla). */
export type HidroDatos = Hidro;
export const hidroDe = (reg: number): Hidro => hidrografia(reg);
export const tieneHidro = (reg: number) => !!hidros[reg];
export function ponerHidro(reg: number, h: Hidro, guardar = false) { if (hidros[reg]) return; hidros[reg] = h; if (guardar) void guardarHidro(h, reg); }
async function guardarHidro(h: Hidro, reg: number) {
  if (typeof indexedDB === 'undefined') return;
  try { (await abrirBD()).transaction('v', 'readwrite').objectStore('v').put(h, claveHid(reg)); } catch { /* nada */ }
}
/**
 * Relleno por prioridad desde el mar («priority-flood»): cada celda sabe a qué vecina vierte y el agua siempre acaba
 * en el mar. Las hondonadas se llenan hasta su punto de desbordamiento: las hondas (y separadas) son LAGOS.
 */
function hidrografia(reg = 0): Hidro {
  const ya = hidros[reg];
  if (ya) return ya;
  const X0 = reg ? ANCHO_VIEJO : 0; // la región nueva es igual de grande, desplazada al este
  const n = GW * GH, hc = new Float32Array(n), mar = new Uint8Array(n), hum = new Float32Array(n);
  for (let j = 0; j < GH; j++)
    for (let i = 0; i < GW; i++) {
      const x = X0 + i * CR + CR / 2, y = j * CR + CR / 2, c = continente(x, y);
      mar[j * GW + i] = c < 0.5 ? 1 : 0;
      hc[j * GW + i] = c < 0.5 ? -1 : alturaBase(x, y, c);
      if (c >= 0.5) hum[j * GW + i] = humedad(x, y);
    }
  const lleno = new Float32Array(n).fill(Infinity), recibe = new Int32Array(n).fill(-1), hecho = new Uint8Array(n);
  // montón binario por altura rellenada
  const heap: number[] = [];
  const menor = (p: number, q: number) => lleno[heap[p]] < lleno[heap[q]];
  const push = (k: number) => { heap.push(k); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (!menor(i, p)) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const t = heap[0], l = heap.pop()!; if (heap.length) { heap[0] = l; let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; if (a < heap.length && menor(a, m)) m = a; if (b < heap.length && menor(b, m)) m = b; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
  for (let k = 0; k < n; k++) if (mar[k]) { lleno[k] = hc[k]; hecho[k] = 1; push(k); }
  const orden: number[] = [];
  while (heap.length) {
    const k = pop();
    orden.push(k);
    const i = k % GW, j = (k / GW) | 0;
    for (let dj = -1; dj <= 1; dj++)
      for (let di = -1; di <= 1; di++) {
        const a = i + di, b = j + dj;
        if ((!di && !dj) || a < 0 || b < 0 || a >= GW || b >= GH) continue;
        const kk = b * GW + a;
        if (hecho[kk]) continue;
        hecho[kk] = 1;
        lleno[kk] = Math.max(hc[kk], lleno[k] + 0.0005);
        recibe[kk] = k;
        push(kk);
      }
  }
  // LAGOS: hondonadas de más de PROF_LAGO niveles, agrupadas en cuencas; de las grandes a las pequeñas,
  // solo se queda una cuenca si no hay otro lago a menos de SEP_LAGOS celdas (así no se amontonan).
  const superficie = new Float32Array(n).fill(NaN), lagos: Lago[] = [];
  {
    const hondo = new Uint8Array(n), visto = new Uint8Array(n);
    for (let k = 0; k < n; k++) if (!mar[k] && lleno[k] - hc[k] > PROF_LAGO) hondo[k] = 1;
    const cuencas: number[][] = [];
    for (let k = 0; k < n; k++) {
      if (!hondo[k] || visto[k]) continue;
      const cel: number[] = [k], pila = [k];
      visto[k] = 1;
      while (pila.length) {
        const q = pila.pop()!, i = q % GW, j = (q / GW) | 0;
        for (let dj = -1; dj <= 1; dj++)
          for (let di = -1; di <= 1; di++) {
            const a = i + di, b = j + dj, qq = b * GW + a;
            if (a < 0 || b < 0 || a >= GW || b >= GH || visto[qq] || !hondo[qq]) continue;
            visto[qq] = 1; cel.push(qq); pila.push(qq);
          }
      }
      cuencas.push(cel);
    }
    cuencas.sort((a, b) => b.length - a.length || a[0] - b[0]);
    for (const cel of cuencas) {
      let sx = 0, sy = 0;
      for (const q of cel) { sx += q % GW; sy += (q / GW) | 0; }
      sx /= cel.length; sy /= cel.length;
      if (lagos.some((l) => Math.hypot((l.x - X0) / CR - 0.5 - sx, l.y / CR - 0.5 - sy) < SEP_LAGOS + Math.sqrt(cel.length))) continue;
      let h = 0;
      for (const q of cel) { superficie[q] = lleno[q]; h = Math.max(h, lleno[q]); }
      lagos.push({ x: X0 + sx * CR + CR / 2, y: sy * CR + CR / 2, r: Math.sqrt(cel.length) * CR * 0.6, h, celdas: cel.length });
    }
  }
  const esLago = (k: number) => !Number.isNaN(superficie[k]);
  // CAUDAL: lluvia de lo más alto a lo más bajo (orden inverso al de relleno). `fuente` = solo el agua que viene
  // de la montaña o de un lago (decide si hay río); `total` = toda la lluvia (decide lo ancho que es).
  const fuente = new Float32Array(n), total = new Float32Array(n), mayor = new Int32Array(n).fill(-1);
  for (let o = orden.length - 1; o >= 0; o--) {
    const k = orden[o];
    if (mar[k]) continue;
    const lluvia = 0.5 + hum[k];
    total[k] += lluvia;
    if (hc[k] >= FUENTE_MONTE) fuente[k] += lluvia;
    if (esLago(k)) fuente[k] += UMBRAL_RIO; // un lago siempre desagua por un río
    if (recibe[k] >= 0) {
      const d = recibe[k];
      total[d] += total[k]; fuente[d] += fuente[k];
      if (fuente[k] > 0 && (mayor[d] < 0 || fuente[k] > fuente[mayor[d]])) mayor[d] = k; // su afluente principal
    }
  }
  const rio = new Uint8Array(n), tieneArriba = new Uint8Array(n);
  for (let k = 0; k < n; k++) if (!mar[k] && recibe[k] >= 0 && fuente[k] >= UMBRAL_RIO) { rio[k] = 1; tieneArriba[recibe[k]] = 1; }
  // el agua se junta ladera abajo: cada río que empieza por debajo de la montaña se alarga hacia arriba por su
  // afluente principal hasta la zona montañosa, para que se le vea nacer allí
  for (let k = 0; k < n; k++) {
    if (!rio[k] || tieneArriba[k] || esLago(k)) continue;
    let q = k;
    while (hc[q] < FUENTE_MONTE && mayor[q] >= 0) { q = mayor[q]; rio[q] = 1; }
  }
  const esRioCelda = (k: number) => rio[k] === 1;
  // nivel del agua en un punto, para ir bajando el río: el del lago si está dentro, si no el del terreno en bruto
  const nivelAgua = (x: number, y: number) => {
    const c = continente(x, y);
    if (c < 0.5) return 0;
    const kk = clamp(Math.floor(y / CR), 0, GH - 1) * GW + clamp(Math.floor((x - X0) / CR), 0, GW - 1);
    const hb = alturaBase(x, y, c);
    return esLago(kk) && hb < superficie[kk] ? nivelDe(superficie[kk]) : nivelDe(hb);
  };
  const porChunk = new Map<number, SegRio[]>();
  const indexar = (v: SegRio, x0: number, y0: number, x1: number, y1: number) => {
    for (let cy = Math.floor(y0 / CHUNK); cy <= Math.floor(y1 / CHUNK); cy++)
      for (let cx = Math.floor(x0 / CHUNK); cx <= Math.floor(x1 / CHUNK); cx++) {
        const kk = cy * 4096 + cx;
        if (!porChunk.has(kk)) porChunk.set(kk, []);
        porChunk.get(kk)!.push(v);
      }
  };
  const punto = (k: number): [number, number] => {
    const i = k % GW, j = Math.floor(k / GW);
    return [X0 + i * CR + CR / 2 + (hash(i + (reg ? GW : 0), j, S + 71) - 0.5) * CR * 0.7, j * CR + CR / 2 + (hash(i, j, S + 72) - 0.5) * CR * 0.7];
  };
  /** Recorre un tramo de casilla en casilla bajando el nivel (mínimo acumulado): nunca sube. */
  const tramo = (ax: number, ay: number, bx: number, by: number, w: number, desde: number): [SegRio, number] => {
    const pasos = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay))), lv = new Int8Array(pasos + 1);
    let r = desde;
    for (let s = 0; s <= pasos; s++) {
      r = Math.min(r, nivelAgua(ax + ((bx - ax) * s) / pasos, ay + ((by - ay) * s) / pasos));
      lv[s] = r;
    }
    return [{ ax, ay, bx, by, w, lv }, r];
  };
  // de las fuentes hacia el mar: cada celda recibe el nivel más bajo con el que le llega el agua
  const nivelEntra = new Float32Array(n).fill(Infinity), cauces: Cauce[] = [], llega = new Uint8Array(n);
  for (let o = orden.length - 1; o >= 0; o--) {
    const k = orden[o];
    if (!esRioCelda(k)) continue;
    const d = recibe[k];
    const w = Math.min(7, 1.4 + Math.log(Math.max(1, total[k] / UMBRAL_RIO)) * 1.4);
    const [ax, ay] = punto(k);
    let [bx, by] = punto(d);
    if (mar[d]) { bx += (bx - ax) * 0.6; by += (by - ay) * 0.6; }
    const mx = (ax + bx) / 2 + (hash(k, d, S + 73) - 0.5) * CR * 0.6, my = (ay + by) / 2 + (hash(d, k, S + 74) - 0.5) * CR * 0.6;
    const ini = Math.min(nivelEntra[k], nivelAgua(ax, ay));
    const [s1, r1] = tramo(ax, ay, mx, my, w, ini);
    const [s2, fin] = tramo(mx, my, bx, by, w, r1);
    if (fin < nivelEntra[d]) nivelEntra[d] = fin;
    cauces.push({ k, d, ini, fin, fuente: llega[k] ? 'afluente' : esLago(k) ? 'lago' : 'monte' });
    llega[d] = 1;
    // el lago tapa su propio río: solo se dibuja desde la orilla
    if (esLago(k) && esLago(d)) continue;
    for (const sg of [s1, s2]) {
      const m = w / 2 + BANDA_VALLE + 2;
      indexar(sg, Math.min(sg.ax, sg.bx) - m, Math.min(sg.ay, sg.by) - m, Math.max(sg.ax, sg.bx) + m, Math.max(sg.ay, sg.by) + m);
    }
  }
  const h: Hidro = { porChunk, superficie, lagos, cauces, mar };
  hidros[reg] = h;
  void guardarHidro(h, reg);
  return h;
}
/** Para los tests y las vistas: los lagos del mundo. */
export const lagosDelMundo = () => hidrografia().lagos;
/** Para los tests: los cauces de río (celda a celda) y si una celda gruesa es mar. */
export const caucesDelMundo = () => hidrografia().cauces;
export const celdaEsMar = (k: number) => hidrografia().mar[k] === 1;
/** Para los tests: todos los tramos de río (cada uno con su nivel de agua a lo largo). */
export function tramosDeRio(): SegRio[] {
  const set = new Set<SegRio>();
  for (const l of hidrografia().porChunk.values()) for (const s of l) set.add(s);
  return [...set];
}

/** Proyección de un punto sobre un tramo: distancia al eje y nivel del agua en ese punto del río. */
function sobreTramo(sg: SegRio, px: number, py: number): [number, number] {
  const dx = sg.bx - sg.ax, dy = sg.by - sg.ay, l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((px - sg.ax) * dx + (py - sg.ay) * dy) / l)) : 0;
  const ex = sg.ax + t * dx - px, ey = sg.ay + t * dy - py;
  return [Math.sqrt(ex * ex + ey * ey), sg.lv[Math.round(t * (sg.lv.length - 1))]];
}
/** Valle del río: el terreno cerca de un río no puede quedar muy por encima del agua (sube 1 nivel cada 4 casillas). */
function techoRio(x: number, y: number) {
  if (x < 0 || y < 0) return Infinity;
  const segs = hidrografia(regionDe(x)).porChunk.get(Math.floor(y / CHUNK) * 4096 + Math.floor(x / CHUNK));
  if (!segs) return Infinity;
  let techo = Infinity;
  for (const sg of segs) {
    const [d, lv] = sobreTramo(sg, x, y);
    const fuera = d - sg.w / 2 - 1.5;
    if (fuera > BANDA_VALLE) continue;
    const t = lv + 0.999 + Math.max(0, fuera) * PENDIENTE_VALLE;
    if (t < techo) techo = t;
  }
  return techo;
}

/** Temperatura 0 (polo) – 1 (ecuador), contando la altura. */
export function temperatura(x: number, y: number, nivel: number) {
  const lat = Math.abs(y / ALTO - 0.5) * 2; // v0.99.412: un solo ecuador, en el centro: frío junto a la Z4 (norte) y a la Z5 (sur)
  return 1.14 - lat * 1.24 + (fbm(x / 1500, y / 1500, S + 20, 3) - 0.5) * 0.55 - nivel * 0.032;
}
const humedad = (x: number, y: number) => clamp((fbm(x / 1300, y / 1300, S + 21, 4) - 0.5) * 2.4 + 0.5, 0, 1);

/** Nivel del agua del río que pasa por esta casilla (-1 si no hay río). Si se cruzan dos, el más bajo. */
function rioEn(x: number, y: number) {
  if (x < 0 || y < 0) return -1;
  const segs = hidrografia(regionDe(x)).porChunk.get(Math.floor(y / CHUNK) * 4096 + Math.floor(x / CHUNK));
  if (!segs) return -1;
  const px = x + 0.5 + (fbm(x / 18, y / 18, S + 32, 2) - 0.5) * 3, py = y + 0.5 + (fbm(x / 18, y / 18, S + 33, 2) - 0.5) * 3;
  let nivel = -1;
  for (const sg of segs) {
    const [d, lv] = sobreTramo(sg, px, py);
    if (d <= sg.w / 2 && (nivel < 0 || lv < nivel)) nivel = lv;
  }
  return nivel;
}
/** Nivel del último río encontrado por clasificar() (para no calcularlo dos veces). */
let nivelRio = 0;
/** Superficie del lago que cubre este punto (NaN si no hay lago): agua donde el suelo queda por debajo. */
/** v0.99.412: lagos de orilla redondeada. Celdas de la rejilla con un lago a menos de 2 celdas (para no mirar donde no hay). */
const cercaDeLago: (Uint8Array | undefined)[] = [];
const ultLago = { d: 1e9, sup: 0 };
/** Deja en `ultLago` la distancia al lago más cercano (con la orilla ondulada) y la altura de su agua. */
function buscaLago(x: number, y: number): boolean {
  if (x < 0 || y < 0 || y >= ALTO) return false;
  const reg = regionDe(x), X0 = reg ? ANCHO_VIEJO : 0, sup = hidrografia(reg).superficie; let cer = cercaDeLago[reg];
  if (!cer) { cer = cercaDeLago[reg] = new Uint8Array(GW * GH); for (let k = 0; k < sup.length; k++) if (!Number.isNaN(sup[k])) for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const i = (k % GW) + a, j = ((k / GW) | 0) + b; if (i >= 0 && j >= 0 && i < GW && j < GH) cer[j * GW + i] = 1; } }
  const i = Math.floor((x - X0) / CR), j = Math.floor(y / CR); if (!cer[j * GW + i]) return false;
  const px = x + (fbm(x / 26, y / 26, S + 611, 2) - 0.5) * 34, py = y + (fbm(x / 26, y / 26, S + 612, 2) - 0.5) * 34; ultLago.d = 1e9;
  for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
    const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= GW || b >= GH) continue; const v = sup[b * GW + a]; if (Number.isNaN(v)) continue;
    const d = Math.hypot(px - (X0 + a * CR + CR / 2), py - (b * CR + CR / 2)); if (d < ultLago.d) { ultLago.d = d; ultLago.sup = v; }
  }
  return ultLago.d < CR * 2.1;
}
const R_LAGO = CR * 0.86;
export function lagoEn(x: number, y: number, h: number) { return buscaLago(x, y) && ultLago.d < R_LAGO && h < ultLago.sup - 0.05 ? ultLago.sup : NaN; }
/** La orilla: el suelo de alrededor queda a la altura del agua y baja poco a poco (sin él, el lago tendría bordes por encima del terreno). */
const orillaLago = (x: number, y: number, h: number) => (buscaLago(x, y) && ultLago.d >= R_LAGO - 6 ? Math.max(h, ultLago.sup + 0.02 - Math.max(0, (ultLago.d - CR * 1.1) / CR) * 2.4) : h);

/** v1.4: cada bioma nuevo hereda la vida (fauna, flora, nidos) de sus biomas «hermanos». */
export const HERMANOS: Record<number, number[]> = {
  [T.TAIGA]: [T.BOSQUE, T.TUNDRA], [T.ESTEPA]: [T.PRADERA, T.SABANA], [T.MANGLAR]: [T.CIENAGA, T.SELVA], [T.TIERRAS_ROJAS]: [T.DESIERTO, T.COLINA],
  [T.CENIZA]: [T.VOLCAN, T.DESIERTO], [T.BOSQUE_ARCANO]: [T.BOSQUE, T.SELVA], [T.CRISTALES]: [T.COLINA, T.MONTANA], [T.BREA]: [T.CIENAGA, T.MANGLAR], [T.CHATARRAL]: [T.ESTEPA, T.SABANA], [T.CALZADA]: [T.ARENA],
  // v0.99.190: los biomas del norte solo heredan la vida del frío (nada de bichos del sur en el hielo)
  [T.BOSQUE_ESCARCHA]: [T.TAIGA], [T.GEISERES]: [T.TUNDRA], [T.TURBERA_HELADA]: [T.TUNDRA], [T.AGUJAS_HIELO]: [T.CUMBRE], [T.ESTEPA_MAMUT]: [T.TUNDRA],
  [T.ALTA_MONTANA]: [T.MONTANA, T.CUMBRE],
  // v0.99.296: los biomas exclusivos heredan la vida de sus parecidos
  [T.ISLA_ACANTILADO]: [T.COLINA, T.MONTANA], [T.ISLA_VOLCANICA]: [T.VOLCAN], [T.BOSQUE_SUMERGIDO]: [T.MANGLAR, T.CIENAGA], [T.PILAR]: [T.MONTANA, T.CUMBRE], [T.PRADO_MARINO]: [T.PRADERA, T.COLINA],
  [T.GRIETA_DRAGONES]: [T.CENIZA, T.VOLCAN], [T.CANON]: [T.TIERRAS_ROJAS, T.DESIERTO], [T.BOSQUE_PILARES]: [T.BOSQUE_ARCANO, T.BOSQUE],
  [T.ICEBERG]: [T.GLACIAR], [T.MONTANA_HIELO]: [T.CUMBRE, T.GLACIAR], [T.SECUOYAS]: [T.BOSQUE],
};
export function ampliarTerreno(l: number[]): number[] {
  const out = [...l];
  for (const [nuevo, base] of Object.entries(HERMANOS)) if (!out.includes(+nuevo) && base.some((b) => l.includes(b))) out.push(+nuevo);
  return out;
}
export function heredarDensidad(d: Record<number, number>) {
  for (const [nuevo, base] of Object.entries(HERMANOS)) { const v = base.map((b) => d[b]).filter((x) => x !== undefined); if (v.length) d[+nuevo] = v.reduce((a, b) => a + b, 0) / v.length; }
}
/** Bioma de una casilla de tierra. */
// NIEVE (v0.18): solo en los POLOS (glaciar y tundra, por latitud) y en las cumbres MUY altas (nivel ≥ NIVEL_NIEVE).
export const NIVEL_NIEVE = 10;
/** v1.4: biomas nuevos, solo a más de 5200 casillas del inicio (el mapa aprobado del jugador no cambia). */
function bioma(x: number, y: number, nivel: number, c: number): number {
  if (y < 0) return biomaNorte(x, y, nivel);
  if (y >= ALTO) return biomaSur(x, y, nivel);
  const b = biomaBase(x, y, nivel, c);
  if (x >= ANCHO_VIEJO && grietaDragones(x, y) < 1.02) return biomaReinado(x, y, nivel, b);
  if (nivel >= 4 && b !== T.CUMBRE && b !== T.GLACIAR && fuerzaCordillera(x, y) > 0.3) {
    const r = nivel <= 5 && fbm(x / 60, y / 60, S + 242, 2) > 0.58 ? (Math.hypot(x - BASE / 2, y - BASE / 2) < 5200 ? T.BOSQUE : T.TAIGA) : T.ALTA_MONTANA;
    return x >= ANCHO_VIEJO ? (r === T.ALTA_MONTANA ? T.CANON : T.BOSQUE_ARCANO) : r; // v0.99.296: en las Reinadas, la sierra son cañones
  }
  if (x >= ANCHO_VIEJO) return biomaReinado(x, y, nivel, b);
  if (x < 0) return biomaPoniente(x, y, nivel, b);
  if (Math.hypot(x - BASE / 2, y - BASE / 2) < 5200) return b;
  if (b === T.BOSQUE && nivel <= 4 && fbm(x / 500, y / 500, S + 260, 3) > 0.6) return T.SECUOYAS; // v0.99.296: secuoyas gigantes
  const t = temperatura(x, y, nivel), h = humedad(x, y), n2 = fbm(x / 90, y / 90, S + 50, 2);
  if (b === T.BOSQUE && t < 0.42) return T.TAIGA;
  if (b === T.TUNDRA && n2 > 0.62) return T.TAIGA;
  if (b === T.PRADERA && h < 0.5 && t > 0.3 && t < 0.7) return T.ESTEPA;
  if (b === T.CIENAGA || (nivel <= 1 && b === T.SELVA && n2 > 0.45)) return T.MANGLAR;
  if ((b === T.DESIERTO && n2 > 0.5) || (b === T.COLINA && t > 0.6 && h < 0.4)) return T.TIERRAS_ROJAS;
  return b;
}
/** v0.99.296: Z2. Todo el suelo del Poniente es suyo: pilares, islas de acantilado, islas volcánicas, bosque hundido y prado marino. */
function biomaPoniente(x: number, y: number, nivel: number, b: number): number {
  if (pilarPoniente(x, y)) return nivel >= 1 ? T.PILAR : b === T.ARENA ? T.ARENA : T.PILAR;
  if (b === T.ARENA) return b;
  const q = islaCerca(x, y), ti = q?.isla.tipo, sabor = q && q.d < 1.4 ? saborIsla(q.isla) : null;
  if (sabor === 'volcanica' || (ti === 'mazmorra' && nivel >= 1)) return T.ISLA_VOLCANICA;
  if (sabor === 'acantilado' && nivel >= 1) return T.ISLA_ACANTILADO;
  if (sabor === 'hundida' || b === T.SELVA || b === T.CIENAGA || b === T.MANGLAR || ((b === T.BOSQUE || b === T.TAIGA) && nivel <= 1)) return T.BOSQUE_SUMERGIDO;
  if (b === T.MONTANA || b === T.ALTA_MONTANA || b === T.VOLCAN) return T.ISLA_ACANTILADO;
  if (b === T.CUMBRE || b === T.GLACIAR) return b;
  return T.PRADO_MARINO;
}
/** v0.99.306: Z5. Desierto de nieve (más helado que la Z4), con cumbres y glaciares en lo alto. */
function biomaSur(x: number, y: number, nivel: number): number {
  if (enBandaIceberg(y)) return T.ICEBERG; // v0.99.440
  if (enPradoUni(x, y)) return T.PRADO_UNICORNIO; // v0.99.332
  if (enGlaciarRosa(x, y)) return T.HIELO_ROSA;
  if (nivel >= NIVEL_NIEVE - 1) return T.CUMBRE;
  if (nivel >= 5) return T.MONTANA_HIELO;
  if (fbm(x / 500, y / 500, S + 310, 3) > 0.66) return T.GLACIAR;
  return T.DESIERTO_NEVADO;
}
/** v0.99.149: biomas del continente helado: glaciares, tundra, taiga y cumbres (sin playas: la costa es hielo). */
function biomaNorte(x: number, y: number, nivel: number): number {
  if (nivel >= NIVEL_NIEVE - 1) return T.CUMBRE;
  const n = fbm(x / 13, y / 13, S + 223, 2), g = fbm(x / 420, y / 420, S + 224, 3), bosque = fbm(x / 260, y / 260, S + 225, 3);
  // v0.99.191: cordilleras del norte: lenguas de glaciar que bajan por las terrazas altas
  if (enBandaIceberg(y)) return T.ICEBERG; // v0.99.296
  if (nivel >= 4 && fuerzaCordillera(x, y) > 0.3) return fbm(x / 70, y / 70, S + 243, 3) > 0.44 - (nivel - 4) * 0.04 ? T.GLACIAR : T.MONTANA_HIELO;
  if (nivel >= 6) return n < 0.3 ? T.GLACIAR : T.MONTANA_HIELO;
  if (g > 0.6 || -y > NORTE - 1800) return T.GLACIAR; // casquetes de hielo y el extremo norte
  // v0.99.190: biomas propios del norte (ampliación: salen de la tundra, la taiga y las colinas de antes)
  const fuego = fbm(x / 340, y / 340, S + 226, 3), agua = fbm(x / 300, y / 300, S + 227, 3), pasto = fbm(x / 480, y / 480, S + 228, 3);
  if (g > 0.53 && nivel >= 3) return T.AGUJAS_HIELO; // borde de los casquetes: agujas de hielo azul
  if (fuego > 0.68 && nivel <= 4) return T.GEISERES; // calor de la tierra: el único sitio sin nieve del norte
  if (bosque > 0.56 && nivel <= 4) return T.BOSQUE_ESCARCHA;
  if (agua > 0.62 && nivel <= 2) return T.TURBERA_HELADA;
  if (pasto > 0.6 && nivel <= 3) return T.ESTEPA_MAMUT;
  return n > 0.82 ? T.MONTANA_HIELO : T.ESTEPA_MAMUT;
}
/** v0.99.13: biomas de las Tierras Reinadas: hostiles, steampunk y arcanos. Las montañas y el agua se quedan. */
function biomaReinado(x: number, y: number, nivel: number, b: number): number {
  if (b === T.CUMBRE) return b;
  if (b === T.GLACIAR) return T.CRISTALES;
  // v0.99.296: Z3 solo tiene biomas propios (nada de pradera ni bosque del mundo viejo)
  const gr = grietaDragones(x, y);
  if (gr < 1.02) return T.GRIETA_DRAGONES;
  if (b === T.ARENA) return b;
  if (b === T.MONTANA) return T.CANON;
  const n2 = fbm(x / 90, y / 90, S + 50, 2);
  if (bosquePilaresRegion(x, y) && nivel <= 6) return T.BOSQUE_PILARES;
  if (canonRegion(x, y) > 0.5) return T.CANON;
  const arcano = fbm(x / 700, y / 700, S + 90, 3), chatarra = fbm(x / 520, y / 520, S + 91, 3), cristal = fbm(x / 380, y / 380, S + 92, 3);
  if (b === T.VOLCAN || b === T.DESIERTO || b === T.SABANA || b === T.TIERRAS_ROJAS) return b === T.TIERRAS_ROJAS || n2 > 0.55 ? T.CANON : T.CENIZA;
  if (b === T.CIENAGA || b === T.MANGLAR || (nivel <= 1 && n2 > 0.66)) return T.BREA;
  if (cristal > 0.63 && nivel >= 2) return T.CRISTALES;
  if ((b === T.BOSQUE || b === T.SELVA || b === T.TAIGA) && arcano > 0.4) return T.BOSQUE_ARCANO;
  if (chatarra > 0.5 && b !== T.BOSQUE && b !== T.SELVA) return T.CHATARRAL;
  if (b === T.BOSQUE || b === T.SELVA || b === T.TAIGA) return T.BOSQUE_ARCANO;
  if (b === T.TUNDRA || b === T.COLINA) return n2 > 0.5 ? T.CRISTALES : T.CENIZA;
  return arcano > 0.55 ? T.BOSQUE_ARCANO : n2 > 0.5 ? T.CHATARRAL : T.CENIZA; // pradera, estepa…
}
// ---------------- v0.99.13: calzadas de latón sobre el Estrecho del Confín ----------------
/** Cada calzada cruza el mar de oeste a este a una latitud: empieza en la última tierra del mundo viejo. */
const CALZADAS_F = [0.18, 0.37, 0.55, 0.74, 0.88];
/** v0.99.412: cada una busca, cerca de su sitio, la latitud donde el mar es más estrecho */
let calzadasY: number[] | null = null;
function yCalzadas() {
  if (calzadasY) return calzadasY;
  return (calzadasY = CALZADAS_F.map((f) => { let mejor = Math.floor(ALTO * f), men = 1e9; for (let y = Math.floor(ALTO * f) - 2400; y <= ALTO * f + 2400; y += 160) { let a = 0, b = 0; while (a < 9000 && continente(ANCHO_VIEJO - a, y) < 0.53) a += 120; while (b < 9000 && continente(ANCHO_VIEJO + b, y) < 0.53) b += 120; if (a + b < men && a < 9000 && b < 9000) { men = a + b; mejor = y; } } return mejor; }));
}
let calzadasIni: number[] | null = null, calzadasFin: number[] | null = null;
function inicioCalzadas() {
  if (calzadasIni) return calzadasIni;
  return (calzadasIni = yCalzadas().map((y) => { // de la orilla del Estrecho hacia el oeste, hasta dar con tierra
    for (let x = ANCHO_VIEJO - 1400; x > ANCHO_VIEJO - 9000; x -= 24) if (continente(x, y) >= 0.53) return x;
    return ANCHO_VIEJO - 1600;
  }));
}
const CALZADA_LEJOS = ANCHO_VIEJO + 9000;
/** v0.99.412: cada calzada acaba en la primera tierra de las Reinadas (la separación entre zonas ya no es fija) */
function finCalzadas() {
  if (calzadasFin) return calzadasFin;
  return (calzadasFin = yCalzadas().map((y) => { for (let x = ANCHO_VIEJO + 1000; x < CALZADA_LEJOS; x += 24) if (continente(x, y) >= 0.53) return x; return ANCHO_VIEJO + 1600; }));
}
/** Desvío suave de la calzada (no es una regla recta). */
const vueltaCalzada = (i: number, x: number) => (fbm(x / 400, i * 13.7, S + 95, 2) - 0.5) * 60;
export function enCalzada(x: number, y: number) {
  if (x < ANCHO_VIEJO - 9000 || x > CALZADA_LEJOS) return false;
  const ini = inicioCalzadas(), fin = finCalzadas(), ys = yCalzadas();
  for (let i = 0; i < ys.length; i++) if (x >= ini[i] - 4 && x <= fin[i] + 4 && Math.abs(y + 0.5 - ys[i] - vueltaCalzada(i, x)) < 2.2) return true;
  return false;
}
/** Las calzadas (puntos de paso a las Tierras Reinadas), para el mapa y los carteles. */
export const calzadas = () => yCalzadas().map((y, i) => ({ x0: inicioCalzadas()[i], x1: finCalzadas()[i], y }));
function biomaBase(x: number, y: number, nivel: number, c: number): number {
  const polar = temperatura(x, y, 0); // frío solo por latitud
  if (polar < -0.06) return T.GLACIAR;
  if (nivel >= NIVEL_NIEVE) return T.CUMBRE;
  const n = fbm(x / 13, y / 13, S + 23, 2);
  if (nivel >= 6) return n < 0.24 ? T.COLINA : T.MONTANA;
  const temp = Math.max(temperatura(x, y, nivel), Math.min(polar, 0.4)) + (n - 0.5) * 0.09; // v0.99.412: los biomas se mezclan en la frontera; la altura enfría, pero sin llegar a nevar
  if (nivel >= 3 && temp > 0.7 && fbm(x / 260, y / 260, S + 22, 2) + (n - 0.5) * 0.09 > 0.76) return T.VOLCAN;
  if (nivel === 0 && temp > 0.22 && c < 0.512 + (fbm(x / 30, y / 30, S + 24, 2) - 0.5) * 0.01) return T.ARENA;
  const hum = humedad(x, y) + (n - 0.5) * 0.16;
  if (polar < 0.16) return n > 0.74 ? T.BOSQUE : T.TUNDRA;
  if (temp < 0.38) return hum > 0.5 ? (n < 0.45 ? T.COLINA : T.BOSQUE) : n > 0.76 ? T.BOSQUE : n < 0.3 ? T.COLINA : T.PRADERA;
  if (temp < 0.68) {
    if (nivel <= 1 && hum > 0.8) return n < 0.35 ? T.PRADERA : T.CIENAGA;
    if (nivel >= 3 && hum < 0.6) return n < 0.3 ? T.PRADERA : n > 0.8 ? T.BOSQUE : T.COLINA;
    if (hum > 0.64) return n < 0.48 ? T.PRADERA : T.BOSQUE;
    return n > 0.7 ? T.BOSQUE : T.PRADERA;
  }
  if (hum < 0.34) return n > 0.85 ? T.SABANA : T.DESIERTO;
  if (hum < 0.54) return n > 0.8 ? T.PRADERA : T.SABANA;
  return n < 0.4 ? T.PRADERA : T.SELVA;
}

/** Agua de mar según la continentalidad. */
function mar(x: number, y: number, c: number) {
  if (c > 0.46 && temperatura(x, y, 0) > 0.72 && fbm(x / 40, y / 40, S + 40, 2) > 0.72) return T.ARRECIFE;
  return c < 0.45 ? T.PROFUNDO : T.COSTA;
}

/** Tipo de suelo de una casilla sabiendo su altura continua h (en niveles). */
function clasificar(x: number, y: number, h: number, c: number): number {
  const cf = c + (fbm(x / 22, y / 22, S + 7, 3) - 0.5) * 0.045;
  if (cf < 0.5 && y < 0) {
    // v0.99.149: degradado: cerca del mundo el hielo está roto (placas de hielo entre agua abierta) y se va cerrando
    if (-y < DESHIELO && fbm(x / 30, y / 30, S + 207, 3) > 0.3 + 0.45 * (-y / DESHIELO)) return T.PROFUNDO;
    return T.MAR_HELADO;
  }
  if (cf < 0.5 && y >= ALTO) {
    // v0.99.306: junto al mundo el hielo está roto (placas entre agua abierta); más al sur es hielo grueso
    const d = y - ALTO;
    if (d < DESHIELO && fbm(x / 30, y / 30, S + 307, 3) > 0.3 + 0.45 * (d / DESHIELO)) return T.PROFUNDO;
    return d < DESHIELO ? T.MAR_HELADO : T.HIELO_GRUESO;
  }
  if (cf < 0.5) return x < 0 ? (esMarBravo(x, y) ? T.MAR_BRAVO : mar(x, y, c)) : enCalzada(x, y) ? T.CALZADA : mar(x, y, c);
  const nivel = nivelDe(h);
  if (!Number.isNaN(lagoEn(x, y, h))) return T.LAGO;
  const r = rioEn(x, y);
  if (r >= 0 && r <= nivel) { nivelRio = r; return T.RIO; }
  if (ibonEn(x, y, nivel)) return T.LAGO;
  const b = bioma(x, y, nivel, cf);
  return (b === T.VOLCAN || b === T.CENIZA || b === T.GRIETA_DRAGONES) && enAbismo(x, y) ? T.ABISMO : b;
}
/** v0.66: ¿cae en una grieta de abismo? En celdas de 36×36, a veces, una grieta recta de ~2 casillas de ancho. */
const CELDA_ABISMO = 36;
function enAbismo(x: number, y: number) {
  const cx = Math.floor(x / CELDA_ABISMO), cy = Math.floor(y / CELDA_ABISMO);
  if (azar(cx, cy, 201) >= 0.35) return false;
  const ox = cx * CELDA_ABISMO, oy = cy * CELDA_ABISMO, L = CELDA_ABISMO;
  const ax = ox + 4 + azar(cx, cy, 202) * (L - 8), ay = oy + 4 + azar(cx, cy, 203) * (L - 8);
  const bx = ox + 4 + azar(cx, cy, 204) * (L - 8), by = oy + 4 + azar(cx, cy, 205) * (L - 8);
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy) / l2));
  const ancho = 0.8 + azar(Math.floor(x / 4), Math.floor(y / 4), 206) * 0.7; // la grieta se ensancha y estrecha
  return Math.hypot(x + 0.5 - ax - t * dx, y + 0.5 - ay - t * dy) < ancho;
}
/** Nivel de una casilla ya clasificada (el agua del mar a 0, los lagos a su superficie, los ríos a su cauce). */
function nivelClasificado(t: number, x: number, y: number, h: number) {
  // I058: el mar bravo y el helado también son mar: con nivel propio asomaban cubos de agua más altos que el mar al pie de las islas
  return t <= 1 || t === T.ARRECIFE || t === T.MAR_BRAVO || t === T.MAR_HELADO || t === T.HIELO_GRUESO ? 0 : t === T.LAGO ? nivelDe(Number.isNaN(lagoEn(x, y, h)) ? h : lagoEn(x, y, h)) : t === T.RIO ? nivelRio : nivelDe(h);
}
/** Casilla "en bruto" (sin acantilados): tipo de suelo y nivel. Para vistas lejanas. */
export function muestra(x: number, y: number): { tipo: number; nivel: number } {
  if (y >= Y_SUP && y < Y_MAX && x >= 0 && x < SUBT_W + HUECO.ANCHO) return { tipo: tipoSubt(x, y), nivel: nivelSubt(x, y) };
  if (x < X_MIN || y < Y_MIN || x >= ANCHO || y >= Y_MAX || (y >= ALTO && x < 0)) return { tipo: y < 0 ? T.MAR_HELADO : y >= Y_SUP ? T.PARED_SUBT : T.PROFUNDO, nivel: 0 };
  const c = continente(x, y);
  const h = alturaNiveles(x + 0.5, y + 0.5, c);
  const tipo = clasificar(x, y, h, c);
  return { tipo, nivel: nivelClasificado(tipo, x, y, h) };
}

// ---------------- Trozos (32×32) con acantilados y rampas ----------------
// forma: bits de vecinos MÁS BAJOS: N 1, E 2, S 4, O 8, NE 16, SE 32, SO 64, NO 128.
export const LADO = { N: 1, E: 2, S: 4, O: 8, NE: 16, SE: 32, SO: 64, NO: 128 } as const;
/** esc (rampa): 0 ninguna, 1 baja al N, 2 al E, 3 al S, 4 al O */
export interface Trozo {
  cx: number; cy: number; tipos: Uint8Array; suelo: Uint8Array; nivel: Int8Array; forma: Uint16Array; esc: Uint8Array;
  /** Para el dibujo orgánico: alturas en las esquinas de las casillas y suelo/nivel con un margen de PAD casillas. */
  alt: Float32Array; sueP: Uint8Array; nivP: Int8Array;
  /** v0.99.371: última vez que se usó (para olvidar primero los menos usados) */ u?: number;
}
export const PAD = 4, NP = CHUNK + PAD * 2;
const VEC: [number, number, number][] = [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8], [1, -1, 16], [1, 1, 32], [-1, 1, 64], [-1, -1, 128]];
const PERIODO_ESC = [10, 10, 9, 10]; // N, E, S, O (una rampa por tramo). v0.99.412: casi el doble de rampas y más anchas
const ANCHO_RAMPA = 4;
const DIAG = [16 | 128, 16 | 32, 32 | 64, 64 | 128];

function calcularTrozo(cx: number, cy: number): Trozo {
  const x0 = cx * CHUNK - PAD, y0 = cy * CHUNK - PAD;
  const sue = new Uint8Array(NP * NP), niv = new Int8Array(NP * NP), frm = new Uint16Array(NP * NP);
  // alturas en las esquinas: la de cada casilla es la media de sus 4 esquinas (así el dibujo y el juego coinciden)
  const NA = NP + 1, alt = new Float32Array(NA * NA);
  for (let j = 0; j < NA; j++) for (let i = 0; i < NA; i++) alt[j * NA + i] = alturaNiveles(x0 + i, y0 + j);
  for (let j = 0; j < NP; j++)
    for (let i = 0; i < NP; i++) {
      const x = x0 + i, y = y0 + j, k = j * NP + i;
      if (y >= Y_SUP && y < Y_MAX && x >= 0 && x < SUBT_W + HUECO.ANCHO) { sue[k] = tipoSubt(x, y); niv[k] = nivelSubt(x, y); continue; } // v0.99.308: la capa subterránea; v0.99.310: con relieve
      if (x < X_MIN || y < Y_MIN || x >= ANCHO || y >= Y_MAX || (y >= ALTO && x < 0)) { sue[k] = y < 0 ? T.MAR_HELADO : y >= Y_SUP ? T.PARED_SUBT : T.PROFUNDO; continue; }
      const h = (alt[j * NA + i] + alt[j * NA + i + 1] + alt[(j + 1) * NA + i] + alt[(j + 1) * NA + i + 1]) / 4;
      const t = clasificar(x, y, h, continente(x, y));
      sue[k] = t;
      niv[k] = nivelClasificado(t, x, y, h);
    }
  // bordes: vecinos más bajos (en el anillo exterior se mira solo lo que hay dentro)
  for (let j = 0; j < NP; j++)
    for (let i = 0; i < NP; i++) {
      const k = j * NP + i, n = niv[k];
      if (n === 0) continue;
      let f = 0;
      for (const [dx, dy, b] of VEC) {
        const a = i + dx, c = j + dy;
        if (a < 0 || c < 0 || a >= NP || c >= NP) continue;
        if (niv[c * NP + a] < n) f |= b;
      }
      frm[k] = f;
    }
  // v0.99.415: en 3D las paredes son verticales: ya no hay «fila de arriba» al sur (hacía rampas dobles con un agujero en medio y una franja
  // llana por la que no se podía andar)
  const agua = (k: number) => esAgua(sue[k]);
  const llano = (k: number) => frm[k] === 0 && !agua(k);
  /** ¿La casilla k (índice con margen) es el pie de una escalera? Devuelve 1-4 o 0. */
  const escaleraEn = (k: number) => {
    if (agua(k)) return 0;
    const ort = frm[k] & 15;
    const d = ort === 1 ? 0 : ort === 2 ? 1 : ort === 4 ? 2 : ort === 8 ? 3 : -1;
    if (d < 0 || (frm[k] & 0xf0) !== DIAG[d]) return 0;
    const [dx, dy] = VEC[d];
    const abajo = k + dy * NP + dx;
    const arriba = k - dy * NP - dx;
    const l1 = k + dx * NP + dy, l2 = k - dx * NP - dy; // vecinos a lo largo del borde
    const i = k % NP, j = (k / NP) | 0;
    const u = dx === 0 ? x0 + i : y0 + j, v = dx === 0 ? y0 + j : x0 + i;
    const P = PERIODO_ESC[d] * (fuerzaCordillera(x0 + i, y0 + j) > 0.3 ? 2 : 1), bloque = Math.floor(u / P);
    const off = Math.floor(hash(bloque, v * 4 + d, S + 50) * (P - ANCHO_RAMPA));
    const pos = u - bloque * P;
    if (pos >= off && pos < off + ANCHO_RAMPA && llano(abajo) && llano(arriba) && niv[arriba] === niv[k] &&
      (frm[l1] & 15) === ort && (frm[l2] & 15) === ort) return d + 1;
    return 0;
  };
  const tipos = new Uint8Array(CHUNK * CHUNK), suelo = new Uint8Array(CHUNK * CHUNK), nivel = new Int8Array(CHUNK * CHUNK);
  const forma = new Uint16Array(CHUNK * CHUNK), esc = new Uint8Array(CHUNK * CHUNK);
  for (let j = 0; j < CHUNK; j++)
    for (let i = 0; i < CHUNK; i++) {
      const k = (j + PAD) * NP + i + PAD, o = j * CHUNK + i;
      suelo[o] = sue[k]; nivel[o] = niv[k]; forma[o] = frm[k];
      let t = sue[k];
      if (frm[k]) {
        t = agua(k) ? T.CASCADA : T.ACANTILADO;
        const e = escaleraEn(k);
        if (e) { t = T.ESCALERA; esc[o] = e; }
      }
      tipos[o] = t;
    }
  return { cx, cy, tipos, suelo, nivel, forma, esc, alt, sueP: sue, nivP: niv };
}

const claveChunk = (cx: number, cy: number) => cy * 4096 + cx;
// v0.99.371: CARGA POR TROZOS. El terreno solo depende de la semilla: lo que cambia el jugador (rampas, talas, edificios…)
// se guarda aparte y se pone encima, así que un trozo se puede olvidar y rehacer sin perder nada. Se guardan en memoria
// hasta MAX_TROZOS; al pasarse se olvidan los menos usados (antes, los más antiguos aunque se estuvieran usando),
// nunca los de las zonas fijas (la ciudad y las colonias). Los otros hilos los adelantan (cargaTrozos.ts) con ponerTrozo.
const trozos = new Map<number, Trozo>();
export const MAX_TROZOS = 4000;
let relojTrozo = 0;
let zonasFijas: { x: number; y: number; r: number }[] = [];
/** Zonas cuyo terreno no se olvida nunca (ciudad, colonias…): x, y y radio en casillas. */
export function fijarZonas(z: { x: number; y: number; r: number }[]) { zonasFijas = z; }
const esFija = (cx: number, cy: number) => zonasFijas.some((z) => Math.abs((cx + 0.5) * CHUNK - z.x) < z.r + CHUNK && Math.abs((cy + 0.5) * CHUNK - z.y) < z.r + CHUNK);
function podarTrozos() {
  const quitar = Math.ceil(trozos.size * 0.15), lista: [number, number][] = [];
  for (const [k, t] of trozos) if (!esFija(t.cx, t.cy)) lista.push([t.u ?? 0, k]);
  lista.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < quitar && i < lista.length; i++) trozos.delete(lista[i][1]);
}
function meterTrozo(k: number, t: Trozo) {
  if (rampas.size) aplicarRampas(t);
  t.u = ++relojTrozo; trozos.set(k, t);
  if (trozos.size > MAX_TROZOS) podarTrozos();
  return t;
}
export function trozo(cx: number, cy: number): Trozo {
  const k = claveChunk(cx, cy);
  const t = trozos.get(k);
  if (t) { t.u = relojTrozo; return t; }
  statsTrozo.aqui++;
  return meterTrozo(k, calcularTrozo(cx, cy));
}
/** Trozos calculados en el hilo principal (los que no llegaron adelantados). */
export const statsTrozo = { aqui: 0 };
/** ¿Está ya en memoria? */
export const tieneTrozo = (cx: number, cy: number) => trozos.has(claveChunk(cx, cy));
/** Mete un trozo calculado en otro hilo (si no estaba ya). */
export function ponerTrozo(t: Trozo) { const k = claveChunk(t.cx, t.cy); if (trozos.has(k) || enMaz((t.cx + 1) * CHUNK, t.cy * CHUNK + CHUNK - 1)) return false; /* los otros hilos no saben qué hay en el hueco */ meterTrozo(k, t); return true; }
/** El cálculo puro de un trozo (para los otros hilos). */
export const calcularTrozoSolo = (cx: number, cy: number) => calcularTrozo(cx, cy);
export const trozosEnMemoria = () => trozos.size;
const fuera = (x: number, y: number) => x < X_MIN || y < Y_MIN || x >= ANCHO || y >= Y_MAX || (y >= ALTO && x < 0) || (y >= Y_SUP && x >= SUBT_W + HUECO.ANCHO);
/** Pone (o quita, con null) la mazmorra del hueco y olvida los trozos que lo ocupaban. */
export function ponerHueco(c: HUECO.Capa | null) { HUECO.poner(c); const c0 = Math.floor(SUBT_W / CHUNK), c1 = Math.ceil((SUBT_W + HUECO.ANCHO) / CHUNK); for (const [k, t] of trozos) if (t.cx >= c0 && t.cx <= c1 && t.cy >= Math.floor(Y_SUP / CHUNK)) trozos.delete(k); }
export const hueco = HUECO.actual;
export const HUECO_XY = { x: HUECO.X, y: Y_SUP + HUECO.Y } as const;
// ---------------- Talar ----------------
/** Árboles talados: casilla → cuándo (ms). Un bosque talado es un claro hasta que rebrota. */
export const REBROTE = 20 * 60 * 1000;
const talados = new Map<number, number>();
const claveCasilla = claveXY;
export const esArbolado = (t: number) => t === T.BOSQUE || t === T.SELVA || t === T.TAIGA || t === T.MANGLAR || t === T.BOSQUE_ESCARCHA || t === T.BOSQUE_SUMERGIDO || t === T.BOSQUE_PILARES || t === T.SECUOYAS;
/** v1.9.6: fracción de casillas de cada bioma con árbol (los árboles miden ~2 casillas: así el bosque tiene claros y no es un manto). */
export const FRAC_ARBOL: Record<number, number> = { [T.BOSQUE]: 0.17, [T.SELVA]: 0.2, [T.TAIGA]: 0.07, [T.MANGLAR]: 0.1, [T.BOSQUE_ESCARCHA]: 0.12, [T.BOSQUE_SUMERGIDO]: 0.2, [T.BOSQUE_PILARES]: 0.07, [T.SECUOYAS]: 0.045,
  // v0.99.347: árboles propios del Poniente y las Reinadas (arboles.ts)
  [T.ISLA_ACANTILADO]: 0.05, [T.PRADO_MARINO]: 0.035, [T.PILAR]: 0.025, [T.ISLA_VOLCANICA]: 0.03, [T.BOSQUE_ARCANO]: 0.14, [T.CRISTALES]: 0.035, [T.CENIZA]: 0.02, [T.GRIETA_DRAGONES]: 0.015, [T.BREA]: 0.05, [T.CHATARRAL]: 0.03, [T.CANON]: 0.02 };
/** ¿Hay un árbol dibujado en esta casilla? (mismo azar que el dibujo del mapa; solo se tala donde se ve un árbol). */
export const hayArbol = (t: number, x: number, y: number) => { const f = FRAC_ARBOL[t]; return f !== undefined && azar(Math.floor(x), Math.floor(y), 77) >= 1 - f; };
/** Tala la casilla (si es bosque o selva con árbol). Devuelve true si había árbol. */
/** `suelto`: es uno de los árboles de adorno de la vista 3D (arbolSuelto en tres/vista.ts), que no están en el mapa */
export function talar(x: number, y: number, ahora = RLJ.ahora(), suelto = false) {
  x = Math.floor(x); y = Math.floor(y);
  if (suelto ? talados.has(claveCasilla(x, y)) : !hayArbol(tipoEn(x, y), x, y)) return false;
  talados.set(claveCasilla(x, y), ahora);
  return true;
}
/** Quita los talados que ya han rebrotado; devuelve sus casillas (para redibujarlas). */
export function rebrotar(ahora = RLJ.ahora(), tiempo?: (x: number, y: number, perdido: boolean) => number): [number, number][] {
  const out: [number, number][] = [];
  for (const [k, t] of talados) {
    if (!tiempo) { if (t >= 0 && ahora - t > REBROTE) { talados.delete(k); out.push(deClaveXY(k)); } continue; }
    if (t >= 0 && ahora - t <= REBROTE * 0.5) continue;
    const [x, y] = deClaveXY(k), tt = tiempo(x, y, t < 0);
    // v0.99.181: un claro PERDIDO (t < 0) solo vuelve si alguien replanta: entonces el reloj empieza de nuevo
    if (t < 0) { if (tt < Infinity) talados.set(k, ahora); continue; }
    if (tt === Infinity) { talados.set(k, -1); continue; }
    if (ahora - t > tt) { talados.delete(k); out.push([x, y]); }
  }
  return out;
}
/** v0.99.181: tocones y árboles vivos en un radio (para saber si el bosque se recupera o se pierde). */
export function talaAlrededor(cx: number, cy: number, r: number): { tocones: number; vivos: number } {
  let tocones = 0, vivos = 0; cx = Math.floor(cx); cy = Math.floor(cy);
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
    if (fuera(x, y)) continue;
    const t = trozo(Math.floor(x / CHUNK), Math.floor(y / CHUNK)).tipos[(y & (CHUNK - 1)) * CHUNK + (x & (CHUNK - 1))];
    if (!hayArbol(t, x, y) || despejados.has(claveCasilla(x, y))) continue;
    if (talados.has(claveCasilla(x, y))) tocones++; else vivos++;
  }
  return { tocones, vivos };
}
/** Para guardar y cargar la partida. */
/** U006 (v0.99.458): piedras que el Rey ha picado: casilla → cuándo (ms). Asoman otras al cabo de dos días */
export const REPIEDRA = 48 * 60 * 60 * 1000;
const picadas = new Map<number, number>();
export const esPicada = (x: number, y: number) => picadas.size > 0 && picadas.has(claveCasilla(Math.floor(x), Math.floor(y)));
export function picar(x: number, y: number, ahora = RLJ.ahora()): boolean { const k = claveCasilla(Math.floor(x), Math.floor(y)); if (picadas.has(k)) return false; picadas.set(k, ahora); return true; }
/** las que ya han vuelto a asomar (para redibujarlas) */
export function repiedra(ahora = RLJ.ahora()): [number, number][] { const out: [number, number][] = []; for (const [k, t] of picadas) if (ahora - t > REPIEDRA) { picadas.delete(k); out.push(deClaveXY(k)); } return out; }
export const picadasLista = () => [...picadas.entries()];
export function cargarPicadas(l: [number, number][] | undefined) { picadas.clear(); for (const [k, t] of l ?? []) picadas.set(k, t); }
export const taladosLista = () => [...talados.entries()];
export function cargarTalados(l: [number, number][]) { talados.clear(); for (const [k, t] of l ?? []) talados.set(k, t); }

// ---------------- Vados (v0.60) ----------------
/** Tamaño de la rejilla de vados: en cada celda de 28×28 puede haber un vado (un tramo de 6×6 casillas del río, poco hondo). */
export const CELDA_VADO = 28;
/** ¿Es un vado? Tramo de río poco hondo con piedras: se cruza casi a paso normal y admite caminos sin puente. */
export function esVado(x: number, y: number) {
  x = Math.floor(x); y = Math.floor(y);
  if (tipoEn(x, y) !== T.RIO) return false;
  const cx = Math.floor(x / CELDA_VADO), cy = Math.floor(y / CELDA_VADO);
  if (azar(cx, cy, 155) >= 0.4) return false;
  // un tramo cuadrado de 6×6 en el centro de la celda: si el río pasa por ahí, ese trozo es poco hondo
  const u = x % CELDA_VADO, v = y % CELDA_VADO;
  if (u < 11 || u >= 17 || v < 11 || v >= 17) return false;
  // solo en tramos estrechos (en un río muy ancho o en la desembocadura no se hace pie)
  let fila = 0, col = 0;
  for (let d = -3; d <= 3; d++) { if (tipoEn(x + d, y) === T.RIO) fila++; if (tipoEn(x, y + d) === T.RIO) col++; }
  return Math.min(fila, col) <= 4;
}
/** Velocidad al andar por una casilla (los vados casi como tierra firme). */
export const VEL_VADO = 0.85;
/** v0.99.109: en pleno invierno los ríos se hielan y se cruzan casi como tierra (también los enemigos). Lo pone main.ts. */
export let HIELO = false;
export const ponerHielo = (h: boolean) => { HIELO = h; };
export const velEn = (x: number, y: number) => { const t = tipoEn(x, y); return t === T.RIO && (HIELO || esVado(x, y)) ? Math.max(VEL_VADO, HIELO ? 0.9 : 0) : VELOCIDAD[t]; };

// ---------------- Deltas (v0.63) ----------------
/** Celdas de 24×24 en las que se buscan desembocaduras (casillas de río pegadas al mar). */
const CELDA_DELTA = 24;
/** Radio de la tierra de delta alrededor de una desembocadura. */
export const RADIO_DELTA = 7;
const bocas = new Map<number, [number, number][]>();
const esMar = (t: number) => t === T.PROFUNDO || t === T.COSTA;
/** ¿Pasa algún río por los trozos que toca este cuadrado? (mira la lista de ríos, sin generar terreno) */
function hayRioCerca(x: number, y: number, lado: number) {
  for (let b = Math.floor(y / CHUNK); b <= Math.floor((y + lado - 1) / CHUNK); b++) for (let a = Math.floor(x / CHUNK); a <= Math.floor((x + lado - 1) / CHUNK); a++) if (hidrografia(regionDe(a * CHUNK)).porChunk.get(b * 4096 + a)?.length) return true;
  return false;
}
function bocasDe(cx: number, cy: number): [number, number][] {
  const k = cy * 4096 + cx;
  let l = bocas.get(k);
  if (l) return l;
  l = [];
  if (hayRioCerca(cx * CELDA_DELTA, cy * CELDA_DELTA, CELDA_DELTA)) for (let y = cy * CELDA_DELTA; y < (cy + 1) * CELDA_DELTA; y += 2)
    for (let x = cx * CELDA_DELTA; x < (cx + 1) * CELDA_DELTA; x += 2)
      if (tipoEn(x, y) === T.RIO && (esMar(tipoEn(x + 2, y)) || esMar(tipoEn(x - 2, y)) || esMar(tipoEn(x, y + 2)) || esMar(tipoEn(x, y - 2)))) {
        if (!l.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 6)) l.push([x, y]);
      }
  if (bocas.size > 20000) bocas.delete(bocas.keys().next().value!);
  bocas.set(k, l);
  return l;
}
/** ¿Tierra de delta? Tierra firme (no agua) a ≤ RADIO_DELTA de donde un río llega al mar: muy fértil. */
export function esDelta(x: number, y: number) {
  x = Math.floor(x); y = Math.floor(y);
  if (esAgua(tipoEn(x, y))) return false;
  // v0.99.385: solo las celdas que llegan a estar a ese radio, y sin río en la celda no hay boca que buscar (antes se generaban a la fuerza trozos lejanos)
  for (let j = Math.floor((y - RADIO_DELTA) / CELDA_DELTA), jf = Math.floor((y + RADIO_DELTA) / CELDA_DELTA); j <= jf; j++) for (let i = Math.floor((x - RADIO_DELTA) / CELDA_DELTA), f = Math.floor((x + RADIO_DELTA) / CELDA_DELTA); i <= f; i++)
    for (const [a, b] of bocasDe(i, j)) if ((a - x) ** 2 + (b - y) ** 2 <= RADIO_DELTA * RADIO_DELTA) return true;
  return false;
}

// ---------------- Mesetas (v0.64) ----------------
const mesetas = new Map<number, boolean>();
/** ¿Meseta? Terreno alto (nivel ≥ 2), firme y llano: todo lo de alrededor (hasta 5 casillas) está a la misma altura.
 *  Desde arriba se ve más lejos y las torres disparan más lejos. */
export function esMeseta(x: number, y: number) {
  x = Math.floor(x); y = Math.floor(y);
  const k = claveXY(x, y), c = mesetas.get(k);
  if (c !== undefined) return c;
  const n = nivelEn(x, y), t = tipoEn(x, y);
  let ok = n >= 2 && VELOCIDAD[t] > 0 && !esAgua(t);
  for (const r of [3, 5]) for (let q = 0; q < 16 && ok; q++) {
    const xx = Math.round(x + Math.cos((q / 16) * Math.PI * 2) * r), yy = Math.round(y + Math.sin((q / 16) * Math.PI * 2) * r), tt = tipoEn(xx, yy);
    ok = nivelEn(xx, yy) === n && VELOCIDAD[tt] > 0 && !esAgua(tt) && tt !== T.ESCALERA;
  }
  if (mesetas.size > 50000) mesetas.delete(mesetas.keys().next().value!);
  mesetas.set(k, ok);
  return ok;
}
// ---------------- Cañones (v0.65) ----------------
const canones = new Map<number, boolean>();
const ARIDO = new Set<number>([T.DESIERTO, T.SABANA, T.COLINA, T.TIERRAS_ROJAS, T.ESTEPA]);
/** ¿Fondo de cañón? Suelo firme y seco con paredes a los dos lados (2-5 casillas): terreno 2 niveles más alto o
 *  acantilado. La roca queda a la vista: minas y canteras rinden más. */
export function esCanon(x: number, y: number) {
  x = Math.floor(x); y = Math.floor(y);
  const k = claveXY(x, y), c = canones.get(k);
  if (c !== undefined) return c;
  const t = tipoEn(x, y), n = nivelEn(x, y);
  let ok = false;
  if (ARIDO.has(t)) {
    const pared = (xx: number, yy: number) => tipoEn(xx, yy) === T.ACANTILADO || nivelEn(xx, yy) >= n + 2;
    for (const [ax, ay] of [[1, 0], [0, 1]]) {
      let a = false, b = false;
      for (let d = 2; d <= 5; d++) { a ||= pared(x + ax * d, y + ay * d); b ||= pared(x - ax * d, y - ay * d); }
      if (a && b) { ok = true; break; }
    }
  }
  if (canones.size > 50000) canones.delete(canones.keys().next().value!);
  canones.set(k, ok);
  return ok;
}
/** Bono de minas y canteras en el fondo de un cañón. */
export const BONO_CANON = 1.25;

/** Alcance extra de una torre en una meseta y multiplicador de vista del Rey. */
export const ALCANCE_MESETA = 3, VISTA_MESETA = 1.5;

// ---------------- Despejar (v0.55) ----------------
/** Casillas que los obreros han despejado para construir: sin árboles, matas ni flores y no rebrotan. */
const despejados = new Set<number>();
/** Casillas despejadas que hay que volver a dibujar (main.ts las vacía). */
export const porRedibujar: [number, number][] = [];
/** v0.99.124: recintos de las ciudades de los reinos NPC: dentro de sus murallas no se dibujan árboles ni matas (sólo decorado). */
const urbanos: [number, number, number, number][] = [];
export const esUrbano = (x: number, y: number) => urbanos.length > 0 && urbanos.some((r) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3]);
export function marcarUrbano(x0: number, y0: number, x1: number, y1: number) {
  x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
  if (urbanos.some((r) => r[0] === x0 && r[1] === y0)) return;
  urbanos.push([x0, y0, x1, y1]);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) porRedibujar.push([x, y]);
}
export const estaDespejado = (x: number, y: number) => despejados.size > 0 && despejados.has(claveCasilla(Math.floor(x), Math.floor(y)));
export function despejar(x: number, y: number) {
  x = Math.floor(x); y = Math.floor(y);
  if (fuera(x, y) || despejados.has(claveCasilla(x, y))) return;
  despejados.add(claveCasilla(x, y)); talados.delete(claveCasilla(x, y)); porRedibujar.push([x, y]);
}
/** ¿Tiene vegetación esta casilla? (árbol de bosque, o el azar de decoración que da matas, flores, hierba o arbolitos) */
export function tieneMaleza(x: number, y: number) {
  x = Math.floor(x); y = Math.floor(y);
  if (estaDespejado(x, y)) return false;
  const t = tipoEn(x, y);
  if (t === T.PROFUNDO || t === T.COSTA || t === T.LAGO || t === T.RIO) return false;
  return hayArbol(t, x, y) || azar(x, y, 77) < 0.3;
}
/** Casillas con vegetación que hay que limpiar para un edificio de 2×2 en (x, y): el solar y un margen alrededor
 *  (también las dos filas de abajo, porque los árboles crecen hacia arriba y taparían el edificio). */
export function malezaDe(x: number, y: number): [number, number][] {
  const l: [number, number][] = [];
  for (let yy = y - 1; yy <= y + 3; yy++) for (let xx = x - 1; xx <= x + 2; xx++) if (tieneMaleza(xx, yy)) l.push([xx, yy]);
  return l;
}

/** Tipo jugable de la casilla (acantilado, escalera y cascada incluidos). */
/** v0.99.150: el índice dentro del trozo usa `& (CHUNK - 1)` (antes `%`, que con x o y negativas daba la casilla equivocada o nada). */
export function tipoEn(x: number, y: number) {
  x = Math.floor(x); y = Math.floor(y);
  if (fuera(x, y)) return y < 0 ? T.MAR_HELADO : y >= Y_SUP ? T.PARED_SUBT : T.PROFUNDO;
  const t = trozo(Math.floor(x / CHUNK), Math.floor(y / CHUNK)).tipos[(y & (CHUNK - 1)) * CHUNK + (x & (CHUNK - 1))];
  if (talados.size && esArbolado(t) && talados.has(claveCasilla(x, y))) return T.PRADERA;
  if (despejados.size && esArbolado(t) && despejados.has(claveCasilla(x, y))) return T.PRADERA;
  return t;
}
/** ¿Es un tocón (bosque talado)? */
export const esTocon = (x: number, y: number) => talados.size > 0 && talados.has(claveCasilla(Math.floor(x), Math.floor(y)));
/** Tipo de suelo (el bioma, aunque la casilla sea un acantilado). */
export function sueloEn(x: number, y: number) {
  x = Math.floor(x); y = Math.floor(y);
  if (fuera(x, y)) return y < 0 ? T.MAR_HELADO : y >= Y_SUP ? T.PARED_SUBT : T.PROFUNDO;
  return trozo(Math.floor(x / CHUNK), Math.floor(y / CHUNK)).suelo[(y & (CHUNK - 1)) * CHUNK + (x & (CHUNK - 1))];
}
export function nivelEn(x: number, y: number) {
  x = Math.floor(x); y = Math.floor(y);
  if (fuera(x, y)) return 0;
  return trozo(Math.floor(x / CHUNK), Math.floor(y / CHUNK)).nivel[(y & (CHUNK - 1)) * CHUNK + (x & (CHUNK - 1))];
}
/** Compatibilidad: la casilla calculada. */
export const casilla = tipoEn;

// ---------------- Nombres de lugares (también procedurales) ----------------
const SIL_A = ['Ar', 'Bel', 'Cor', 'Dra', 'Es', 'Fal', 'Gor', 'Har', 'Ix', 'Kal', 'Lor', 'Mar', 'Nor', 'Or', 'Pyr', 'Quel', 'Ral', 'Ser', 'Tor', 'Ul', 'Var', 'Zel', 'Bra', 'Cal', 'Mel', 'Ven', 'Sau', 'Dur'];
const SIL_B = ['a', 'e', 'i', 'o', 'u', 'ae', 'ia', 'eo', '', ''];
const SIL_C = ['dor', 'mir', 'nas', 'ria', 'thal', 'gón', 'vel', 'sar', 'ka', 'lis', 'nor', 'dra', 'zul', 'mar', 'ten', 'quia', 'bar', 'lón'];
export function nombreProcedural(a: number, b: number, s: number) {
  const r = (k: number) => hash(a, b, s * 7 + k);
  const pick = <V>(l: V[], k: number) => l[Math.floor(r(k) * l.length)];
  return pick(SIL_A, 1) + pick(SIL_B, 2) + pick(SIL_C, 3);
}
const PREFIJO: Partial<Record<number, string>> = {
  [T.PRADERA]: 'Llanos de', [T.BOSQUE]: 'Bosque de', [T.SELVA]: 'Selva de', [T.DESIERTO]: 'Desierto de', [T.SABANA]: 'Sabana de',
  [T.TUNDRA]: 'Tundra de', [T.MONTANA]: 'Montes de', [T.CUMBRE]: 'Picos de', [T.COLINA]: 'Colinas de', [T.CIENAGA]: 'Ciénaga de',
  [T.VOLCAN]: 'Volcanes de', [T.GLACIAR]: 'Hielos de', [T.ARENA]: 'Costa de', [T.LAGO]: 'Lago', [T.RIO]: 'Vega de',
  [T.TAIGA]: 'Taiga de', [T.ESTEPA]: 'Estepa de', [T.MANGLAR]: 'Manglar de', [T.TIERRAS_ROJAS]: 'Tierras rojas de',
  [T.CENIZA]: 'Yermo de', [T.BOSQUE_ARCANO]: 'Bosque arcano de', [T.CRISTALES]: 'Cristales de', [T.BREA]: 'Brea de', [T.CHATARRAL]: 'Chatarral de',
  [T.BOSQUE_ESCARCHA]: 'Bosque blanco de', [T.GEISERES]: 'Fumarolas de', [T.TURBERA_HELADA]: 'Turbera de', [T.AGUJAS_HIELO]: 'Agujas de', [T.ESTEPA_MAMUT]: 'Pastos de', [T.ALTA_MONTANA]: 'Sierra de',
  [T.ISLA_ACANTILADO]: 'Acantilados de', [T.ISLA_VOLCANICA]: 'Volcán de', [T.BOSQUE_SUMERGIDO]: 'Bosque hundido de', [T.PILAR]: 'Pilares de', [T.PRADO_MARINO]: 'Prados de',
  [T.PRADO_UNICORNIO]: 'Prado de los unicornios de', [T.HIELO_ROSA]: 'Glaciar rosa de',
  [T.GRIETA_DRAGONES]: 'Grieta de', [T.CANON]: 'Cañones de', [T.BOSQUE_PILARES]: 'Bosque de pilares de', [T.ICEBERG]: 'Iceberg de', [T.MONTANA_HIELO]: 'Cordillera helada de', [T.SECUOYAS]: 'Secuoyas de',
};
export interface Nombre { texto: string; x: number; y: number; tipo: 'mar' | 'lugar' }
let nombresCache: Nombre[] | null = null;
/** Un nombre por cada región grande del mundo (rejilla de 1280 casillas con un punto al azar dentro). */
let nombresMedio: Generator<undefined, Nombre[], undefined> | null = null;
export function nombres(): Nombre[] {
  if (nombresCache) return nombresCache;
  for (nombresMedio ??= hacerNombres(); ;) { const q = nombresMedio.next(); if (q.done) { nombresMedio = null; return (nombresCache = q.value); } }
}
/** va haciendo los nombres del mapa poco a poco: todos de golpe, la primera vez que se aleja la vista, daban un tirón */
export function adelantarNombres(ms: number) {
  if (nombresCache) return;
  for (const t0 = performance.now(); performance.now() - t0 < ms;) { const q = (nombresMedio ??= hacerNombres()).next(); if (q.done) { nombresMedio = null; nombresCache = q.value; return; } }
}
function* hacerNombres(): Generator<undefined, Nombre[], undefined> {
  const out: Nombre[] = [];
  const R = 1280;
  for (const l of islas()) out.push({ texto: l.nombre, x: l.x, y: l.y - l.ry - 20, tipo: 'lugar' }); // v0.99.16
  for (let j = 0; j < ALTO / R; j += 6) out.push({ texto: 'Mar del Poniente', x: -OESTE / 2, y: j * R + R * 3, tipo: 'mar' });
  for (let j = 0; j < ALTO / R; j++)
    for (let i = 0; i < ANCHO / R; i++) {
      yield;
      const x = Math.floor((i + 0.2 + hash(i, j, S + 60) * 0.6) * R), y = Math.floor((j + 0.2 + hash(i, j, S + 61) * 0.6) * R);
      const c = continente(x, y);
      const m = muestra(x, y);
      if (c < 0.4) {
        if ((i + j) % 2 === 0) out.push({ texto: 'Mar de ' + nombreProcedural(i, j, 2), x, y, tipo: 'mar' });
      } else if (c > 0.5) {
        const p = PREFIJO[m.tipo];
        if (p) out.push({ texto: `${p} ${nombreProcedural(i, j, 1)}`, x, y, tipo: 'lugar' });
      }
    }
  return out;
}

// ---------------- Punto de inicio ----------------
let inicioCache: [number, number] | null = null;
/** Casilla de inicio: pradera llana y bien comunicada, la más cercana al centro del mundo. Igual para todos. */
export function inicio(): [number, number] {
  if (inicioCache) return inicioCache;
  const cx = BASE / 2, cy = BASE / 2, PASO = 64;
  for (let r = 0; r < 120; r++)
    for (let a = 0; a < Math.max(1, r * 6); a++) {
      const ang = (a / Math.max(1, r * 6)) * Math.PI * 2;
      const x = Math.floor(cx + Math.cos(ang) * r * PASO), y = Math.floor(cy + Math.sin(ang) * r * PASO);
      const m = muestra(x, y);
      if (m.tipo !== T.PRADERA || m.nivel > 2) continue;
      let ok = true;
      for (let j = -5; j <= 5 && ok; j++) for (let i = -5; i <= 5 && ok; i++) ok = tipoEn(x + i, y + j) === T.PRADERA || tipoEn(x + i, y + j) === T.BOSQUE;
      if (!ok || alcanzables(x, y, 90, 5000) < 5000) continue;
      return (inicioCache = [x, y]);
    }
  return (inicioCache = [cx, cy]);
}

/** Casillas a las que se llega andando desde (x, y) sin salir de un radio (para elegir sitios y para los tests). */
export function alcanzables(x: number, y: number, radio: number, tope = Infinity) {
  const w = radio * 2 + 1, visto = new Uint8Array(w * w);
  const ok = (t: number) => VELOCIDAD[t] > 0;
  const cola = [radio * w + radio];
  visto[cola[0]] = 1;
  let n = 0;
  while (cola.length && n < tope) {
    const k = cola.pop()!;
    n++;
    const i = k % w, j = (k / w) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = i + dx, b = j + dy;
      if (a < 0 || b < 0 || a >= w || b >= w) continue;
      const nk = b * w + a;
      if (visto[nk]) continue;
      visto[nk] = 1;
      if (ok(tipoEn(x - radio + a, y - radio + b))) cola.push(nk);
    }
  }
  return n;
}
/** Bits de vecinos más bajos de la casilla (ver LADO). */
export function formaEn(x: number, y: number) {
  x = Math.floor(x); y = Math.floor(y);
  if (fuera(x, y)) return 0;
  return trozo(Math.floor(x / CHUNK), Math.floor(y / CHUNK)).forma[(y & (CHUNK - 1)) * CHUNK + (x & (CHUNK - 1))];
}
/** Dirección de la escalera de la casilla (0 ninguna, 1 N, 2 E, 3 S, 4 O). */
export function escaleraEn(x: number, y: number) {
  x = Math.floor(x); y = Math.floor(y);
  if (fuera(x, y)) return 0;
  return trozo(Math.floor(x / CHUNK), Math.floor(y / CHUNK)).esc[(y & (CHUNK - 1)) * CHUNK + (x & (CHUNK - 1))];
}

// ---------------- Rampas hechas por el jugador (v0.99.53) ----------------
/** Casilla de acantilado → dirección de bajada (1 N, 2 E, 3 S, 4 O), como las rampas naturales. */
const rampas = new Map<number, number>();
export const COSTE_RAMPA = { madera: 40, piedra: 60 };
function aplicarRampas(t: Trozo) {
  for (const [k, d] of rampas) {
    const [x, y] = deClaveXY(k);
    if (Math.floor(x / CHUNK) !== t.cx || Math.floor(y / CHUNK) !== t.cy) continue;
    const o = (((y % CHUNK) + CHUNK) % CHUNK) * CHUNK + (((x % CHUNK) + CHUNK) % CHUNK);
    t.tipos[o] = T.ESCALERA; t.esc[o] = d;
  }
}
const andable = (x: number, y: number) => VELOCIDAD[tipoEn(x, y)] > 0 && !esAgua(tipoEn(x, y));
/** ¿Se puede hacer una rampa en esta casilla de acantilado? Devuelve las casillas que ocupa y la dirección, o el motivo. */
export function rampaPosible(x: number, y: number): { celdas: [number, number][]; d: number } | string {
  x = Math.floor(x); y = Math.floor(y);
  if (fuera(x, y)) return 'Fuera del mundo.';
  const t = tipoEn(x, y);
  if (t === T.ESCALERA) return 'Ya hay una rampa.';
  if (t !== T.ACANTILADO) return 'Las rampas van en un acantilado (el borde de roca entre dos alturas).';
  const f = formaEn(x, y), cx = x, cy = y;
  const ort = f & 15, d = ort === 1 ? 0 : ort === 2 ? 1 : ort === 4 ? 2 : ort === 8 ? 3 : -1;
  if (d < 0) return 'Aquí el acantilado hace esquina: busca un tramo recto.';
  const [dx, dy] = VEC[d];
  const celdas: [number, number][] = [[cx, cy]];
  const ax = cx - dx, ay = cy - dy;
  if (!andable(cx + dx, cy + dy)) return 'Abajo no se puede andar (agua o más roca).';
  if (!andable(ax, ay) || nivelEn(ax, ay) !== nivelEn(cx, cy)) return 'Arriba no se puede andar.';
  return { celdas, d: d + 1 };
}
/** Hace la rampa (sin cobrar: eso lo hace el juego). */
export function hacerRampa(x: number, y: number): boolean {
  const r = rampaPosible(x, y);
  if (typeof r === 'string') return false;
  for (const [cx, cy] of r.celdas) {
    rampas.set(claveCasilla(cx, cy), r.d);
    const t = trozos.get(claveChunk(Math.floor(cx / CHUNK), Math.floor(cy / CHUNK)));
    if (t) aplicarRampas(t);
    porRedibujar.push([cx, cy]);
  }
  return true;
}
export const rampasLista = () => [...rampas.entries()];
/** v0.99.81: ¿la rampa de esta casilla la hizo un jugador? (las del mapa se dibujan como laderas naturales). */
export const rampaHecha = (x: number, y: number) => rampas.has(claveCasilla(Math.floor(x), Math.floor(y)));
/** v0.99.56: rampas de otros jugadores (de la nube). Solo se aceptan sobre acantilados de verdad. */
export function unirRampas(l: [number, number, number][]) {
  let n = 0;
  for (const [x, y, d] of l) {
    const k = claveCasilla(x, y);
    if (rampas.has(k) || d < 1 || d > 4 || fuera(x, y)) continue;
    if (tipoEn(x, y) !== T.ACANTILADO) continue;
    rampas.set(k, d); n++;
    const t = trozos.get(claveChunk(Math.floor(x / CHUNK), Math.floor(y / CHUNK)));
    if (t) aplicarRampas(t);
    porRedibujar.push([x, y]);
  }
  return n;
}
/** Las casillas de la última rampa hecha (para subirla a la nube). */
export function celdasRampa(x: number, y: number) { const r = rampaPosible(x, y); return typeof r === 'string' ? null : r; }
export function cargarRampas(l: [number, number][] | undefined) {
  for (const k of rampas.keys()) { // los trozos con rampas viejas se vuelven a calcular
    const [x, y] = deClaveXY(k);
    trozos.delete(claveChunk(Math.floor(x / CHUNK), Math.floor(y / CHUNK)));
    porRedibujar.push([x, y]);
  }
  rampas.clear();
  for (const [k, d] of l ?? []) { rampas.set(k, d); porRedibujar.push(deClaveXY(k)); }
  for (const t of trozos.values()) aplicarRampas(t);
}
