// Dibujo del mapa con niveles de detalle según la cámara:
//  - Mundo      (muy lejos): una imagen del mundo entero (1 píxel = 16 casillas)
//  - Continente:             trozos de 256 casillas a 1 píxel = 4 casillas
//  - Región:                 trozos de 32 casillas a 1 píxel por casilla (ya con acantilados)
//  - Comarca:                4 píxeles por casilla
//  - Detalle (cerca):        pixel art completo, 16 píxeles por casilla: terrazas, paredes de roca, escaleras, cascadas
// Solo se genera lo que la cámara ve, por orden de cercanía y con un presupuesto por fotograma.
import * as M from '../mundo/mundo';
import { pocaMemoria } from './cargaTrozos';
import { T, LADO } from '../mundo/mundo';
import { deco, COLOR_TIPO, TS, lienzo, cristalesAltos, DOBLES } from './sprites';
import { ESCALA_DECO } from '../juego/escalas';
import { spriteArbol, escalaArbol, especie3D, estacionado } from './arboles';
import { especieEn } from '../mundo/arboles';
import { CLAVE_MODO } from '../juego/modos';

const RGB = COLOR_TIPO.map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const AGUA_PROFUNDA = [21, 58, 110];

export const PASO_VISTA = 32;
const CONT = 256, PASO_CONT = 4;
export const NIVEL = { MUNDO: 0, CONTINENTE: 1, REGION: 2, COMARCA: 3, DETALLE: 4 } as const;
export const NOMBRE_NIVEL = ['Mundo', 'Continente', 'Región', 'Comarca', 'Detalle'];
// v0.99.372: DETALLE SEGÚN LO LEJOS. Por defecto el mapa se simplifica al alejar (cada capa gasta mucho menos que la
// anterior). Con la ALTA FIDELIDAD (Ajustes) el pixel art completo y las capas finas se mantienen hasta mucho más lejos,
// reducidas con suavizado para que no parpadeen: se ve fiel, pero gasta más memoria y más tiempo en preparar el mapa.
export const UMBRALES = { normal: [0.22, 2, 5, 10], fiel: [0.22, 1.1, 2.6, 5] } as const;
let fiel = false;
export const fidelidad = () => fiel;
export function ponerFidelidad(f: boolean) { fiel = f; }
export function nivelPara(s: number) {
  const [m, c, r, d] = fiel ? UMBRALES.fiel : UMBRALES.normal;
  return s < m ? NIVEL.MUNDO : s < c ? NIVEL.CONTINENTE : s < r ? NIVEL.REGION : s < d ? NIVEL.COMARCA : NIVEL.DETALLE;
}

/** Tono por altura: las terrazas altas, algo más claras (solo en las vistas lejanas). */
const tonoNivel = (n: number) => 0.84 + n * 0.045;
// ---------------- v1.9: estaciones ----------------
export type EstMapa = 'primavera' | 'verano' | 'otono' | 'invierno';
let EST: EstMapa = 'verano';
export const estacionMapa = () => EST;
/** Cambia la estación del paisaje: se vacían los trozos dibujados para que se rehagan con los colores nuevos. */
// v0.99.4: ya no se vacían (se veía el mapa borroso un momento y luego «saltaba»): se marcan como viejos y se rehacen
// mientras se sigue viendo el dibujo anterior
export function ponerEstacion(e: EstMapa) { if (e === EST) return; EST = e; verEst++; }
const VERDES = new Set<number>([T.PRADERA, T.BOSQUE, T.COLINA, T.ESTEPA, T.TAIGA]);
/** suelos verdes que en invierno se cubren de nieve en la vista 3D */
const nieva = (t: number) => VERDES.has(t) || t === T.TUNDRA;
const CALIDOS = new Set<number>([T.GEISERES, T.ABISMO, T.DESIERTO, T.ARENA, T.VOLCAN, T.TIERRAS_ROJAS, T.SABANA, T.SELVA, T.MANGLAR]);
const mezcla = (c: [number, number, number], d: number[], k: number): [number, number, number] => [c[0] + (d[0] - c[0]) * k, c[1] + (d[1] - c[1]) * k, c[2] + (d[2] - c[2]) * k];
/** Tinte estacional del suelo: primavera fresca, otoño dorado, invierno con escarcha y nieve en las alturas. */
function estacional(t: number, nivel: number, c: [number, number, number]): [number, number, number] {
  if (M.esAgua(t) || EST === 'verano' || t === T.PRADO_UNICORNIO || t === T.HIELO_ROSA) return c; // v0.99.332: los biomas mágicos no cambian con la estación
  if (EST === 'primavera') return VERDES.has(t) ? mezcla(c, [126, 208, 88], 0.2) : c;
  if (EST === 'otono') {
    if (t === T.PRADERA || t === T.COLINA || t === T.ESTEPA) return mezcla(c, [200, 160, 66], 0.5);
    if (t === T.BOSQUE || t === T.TAIGA) return mezcla(c, [168, 112, 48], 0.38);
    if (t === T.SABANA) return mezcla(c, [190, 130, 60], 0.2);
    return c;
  }
  // invierno
  if (CALIDOS.has(t)) return nivel >= 4 && t !== T.VOLCAN && t !== T.ABISMO ? mezcla(c, [236, 243, 250], 0.55) : c;
  if (nivel >= 2) return mezcla(c, [238, 244, 250], Math.min(0.92, 0.7 + nivel * 0.06));
  if (t === T.TUNDRA || t === T.TAIGA) return mezcla(c, [238, 244, 250], 0.6);
  return mezcla(c, [214, 228, 240], nivel >= 1 ? 0.3 : 0.16);
}
function colorSuelo(t: number, nivel: number): [number, number, number] {
  const c = RGB[t];
  const k = M.esAgua(t) ? 1 : tonoNivel(nivel);
  return estacional(t, nivel, [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)]);
}

// ---------------- Paletas de roca ----------------
interface Roca { base: string; osc: string; cla: string; borde: string; rgb: number[] }
const mk = (base: string, osc: string, cla: string, borde: string): Roca => ({ base, osc, cla, borde, rgb: [parseInt(base.slice(1, 3), 16), parseInt(base.slice(3, 5), 16), parseInt(base.slice(5, 7), 16)] });
const ROCA_TIERRA = mk('#a8744e', '#6e4a32', '#cf9a6c', '#3b2a1f');
const ROCA_ARENISCA = mk('#c4955a', '#8f6538', '#e2bb80', '#4a3420');
const ROCA_GRIS = mk('#8f8579', '#5e554c', '#b9afa0', '#2f2a25');
const ROCA_NIEVE = mk('#9aa6b4', '#66707e', '#e6eef6', '#2f343c');
const ROCA_SIERRA = mk('#6a6258', '#3a342e', '#a09888', '#1a1612'); // v0.99.191: paredes oscuras de las cordilleras
const ROCA_VOLCAN = mk('#5a4640', '#3a2c28', '#7d655c', '#1e1513');
const ROCA_CANON = mk('#b4542e', '#7a3420', '#d8825a', '#3a1a10'); // v0.99.296
const ROCA_HIELO = mk('#9cc4dc', '#5a88a8', '#e4f4fc', '#2a4458');
const ROCA_ETER = mk('#565a88', '#30335a', '#8f98cc', '#1a1c38'); // biomas arcanos: piedra violeta
const ROCA_HERRUMBRE = mk('#7c5a48', '#4a3230', '#a88468', '#241618');
const ROCA_ROSA = mk('#e0a8cc', '#a8689a', '#fce4f2', '#4a2a44'); // v0.99.332: paredes del glaciar rosa
function rocaDe(suelo: number, nivel: number): Roca {
  if (suelo === T.CANON) return ROCA_CANON;
  if (suelo === T.ICEBERG || suelo === T.MONTANA_HIELO) return ROCA_HIELO;
  if (suelo === T.HIELO_ROSA) return ROCA_ROSA; // v0.99.332
  if (suelo === T.DESIERTO_NEVADO) return ROCA_NIEVE;
  if (suelo === T.ISLA_VOLCANICA || suelo === T.GRIETA_DRAGONES || suelo === T.CENIZA || suelo === T.BREA || suelo === T.GEISERES) return ROCA_VOLCAN;
  if (suelo === T.AGUJAS_HIELO || suelo === T.TURBERA_HELADA) return ROCA_HIELO;
  if (suelo === T.BOSQUE_ARCANO || suelo === T.CRISTALES) return ROCA_ETER;
  if (suelo === T.CHATARRAL) return ROCA_HERRUMBRE;
  if (suelo === T.PILAR || suelo === T.ISLA_ACANTILADO || suelo === T.BOSQUE_PILARES) return ROCA_GRIS;
  if (suelo === T.DESIERTO || suelo === T.ARENA || suelo === T.SABANA || suelo === T.TIERRAS_ROJAS) return ROCA_ARENISCA;
  if (suelo === T.CUMBRE || suelo === T.GLACIAR) return ROCA_NIEVE;
  if (suelo === T.VOLCAN) return ROCA_VOLCAN;
  if (suelo === T.ALTA_MONTANA) return ROCA_SIERRA;
  if (suelo === T.MONTANA || suelo === T.TUNDRA || nivel >= 4) return ROCA_GRIS;
  return ROCA_TIERRA;
}

// ---------------- Vista del mundo entero ----------------
export let vista: HTMLCanvasElement | undefined;
// v1.9.1: la imagen del mundo entero tarda unos segundos en calcularse; se guarda en el navegador (IndexedDB)
// y las siguientes veces se abre al instante. La clave incluye la semilla, la paleta y VISTA_V (súbela si cambia el generador).
const VISTA_V = 3;
const claveVista = () => `vista:${VISTA_V}:${M.SEMILLA}:${M.ANCHO}:${M.X_MIN}:${M.Y_MIN}:${M.Y_MAX}:${PASO_VISTA}:${COLOR_TIPO.join('')}`;
function bd(): Promise<IDBDatabase> {
  return new Promise((ok, mal) => {
    const rq = indexedDB.open('era-cache', 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore('v');
    rq.onsuccess = () => ok(rq.result); rq.onerror = () => mal(rq.error);
  });
}
async function leerVista(): Promise<Uint8ClampedArray | null> {
  try {
    const db = await bd();
    return await new Promise((ok) => {
      const g = db.transaction('v').objectStore('v').get(claveVista());
      g.onsuccess = () => ok(g.result instanceof ArrayBuffer ? new Uint8ClampedArray(g.result) : null); g.onerror = () => ok(null);
    });
  } catch { return null; }
}
async function guardarVista(datos: Uint8ClampedArray) {
  try {
    const db = await bd(), tx = db.transaction('v', 'readwrite'), st = tx.objectStore('v');
    st.put(datos.buffer.slice(0), claveVista());
  } catch { /* sin almacenamiento: se recalcula cada vez */ }
}

export const nuevoHilo = () => new Worker(new URL('./mundoWorker.ts', import.meta.url), { type: 'module' });
/** Lo que el mundo lee del almacenamiento (semilla y modo), para los otros hilos. */
export function copiaLS() {
  const ls: Record<string, string> = {};
  for (const k of [M.CLAVE_SEMILLA, CLAVE_MODO]) { const v = localStorage.getItem(k); if (v !== null) ls[k] = v; }
  return ls;
}
/** v0.99.370: si los ríos y lagos no estaban guardados, se calculan las dos regiones a la vez en dos hilos (antes, una tras otra
 *  en el hilo principal: varios segundos con la pantalla parada la primera vez). Si algo falla, se calculan aquí como siempre. */
export function hidroEnHilos(maxMs = 60000): Promise<void> {
  const faltan = [0, 1].filter((r) => !M.tieneHidro(r));
  if (!faltan.length || typeof Worker === 'undefined') return Promise.resolve();
  const ls = copiaLS();
  return new Promise((ok) => {
    const hilos: Worker[] = [];
    let quedan = faltan.length;
    const fin = () => { for (const t of hilos) t.terminate(); clearTimeout(tope); ok(); };
    const tope = setTimeout(fin, maxMs);
    for (const reg of faltan) {
      try {
        const t = nuevoHilo(); hilos.push(t);
        t.onerror = () => { if (--quedan <= 0) fin(); };
        t.onmessage = (e: MessageEvent<{ reg: number; hidro: M.HidroDatos }>) => { M.ponerHidro(e.data.reg, e.data.hidro, true); if (--quedan <= 0) fin(); };
        t.postMessage({ tipo: 'hidro', ls, reg });
      } catch { if (--quedan <= 0) fin(); }
    }
  });
}
interface MuestrasVista { tipo: Uint8Array; nivel: Int8Array; cont: Float32Array }
/** v0.99.370: tipo, nivel y continente de cada píxel de la vista del mundo, repartido entre varios hilos. */
function muestrearEnHilos(w: number, h: number, progreso: (f: number) => void): Promise<MuestrasVista> {
  if (typeof Worker === 'undefined') return Promise.reject(new Error('sin hilos'));
  const ls = copiaLS();
  // se hace de fondo y solo la primera vez: con 8 hilos la memoria subía a 2,4 GB justo al abrir el juego (v0.99.445)
  const nh = pocaMemoria() ? 1 : 2, partes = 24;
  const out: MuestrasVista = { tipo: new Uint8Array(w * h), nivel: new Int8Array(w * h), cont: new Float32Array(w * h) };
  return new Promise((ok, mal) => {
    let siguiente = 0, hechas = 0;
    const hilos: Worker[] = [];
    const acabar = (e?: unknown) => { for (const t of hilos) t.terminate(); if (e) mal(e); else ok(out); };
    const pedir = (t: Worker) => {
      if (siguiente >= partes) return;
      const y0 = Math.floor(siguiente * h / partes), y1 = Math.floor((siguiente + 1) * h / partes); siguiente++;
      t.postMessage({ tipo: 'vista', ls, w, y0, y1, paso: PASO_VISTA });
    };
    for (let i = 0; i < nh; i++) {
      const t = nuevoHilo();
      hilos.push(t);
      t.onerror = (e) => acabar(e);
      t.onmessage = (e: MessageEvent<{ y0: number } & MuestrasVista>) => {
        const d = e.data, o = d.y0 * w;
        out.tipo.set(d.tipo, o); out.nivel.set(d.nivel, o); out.cont.set(d.cont, o);
        progreso(++hechas / partes);
        if (hechas === partes) acabar(); else pedir(t);
      };
      pedir(t);
    }
  });
}
async function muestrearAqui(w: number, h: number, progreso: (f: number) => void): Promise<MuestrasVista> {
  const out: MuestrasVista = { tipo: new Uint8Array(w * h), nivel: new Int8Array(w * h), cont: new Float32Array(w * h) };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tx = M.X_MIN + x * PASO_VISTA + 8, ty = M.Y_MIN + y * PASO_VISTA + 8, m = M.muestra(tx, ty), j = y * w + x;
      out.tipo[j] = m.tipo; out.nivel[j] = m.nivel;
      if (m.tipo === T.PROFUNDO || m.tipo === T.MAR_HELADO || m.tipo === T.HIELO_GRUESO) out.cont[j] = M.continente(tx, ty);
    }
    if (y % 16 === 15) { progreso(y / h); await new Promise((r) => setTimeout(r, 0)); }
  }
  return out;
}

export async function generarVista(progreso: (f: number) => void) {
  const w = M.ANCHO_TOTAL / PASO_VISTA, h = M.ALTO_TOTAL / PASO_VISTA;
  const { c, ctx } = lienzo(w, h);
  const img = ctx.createImageData(w, h);
  const guardada = await leerVista();
  if (guardada && guardada.length === img.data.length) {
    img.data.set(guardada); ctx.putImageData(img, 0, 0); vista = c; progreso(1);
    return;
  }
  // v0.99.370: se muestrea en varios hilos; si no se puede, aquí mismo como antes
  const datos = await muestrearEnHilos(w, h, progreso).catch(() => null) ?? await muestrearAqui(w, h, progreso);
  let prev = new Int8Array(w), cur = new Int8Array(w);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const j = y * w + x, tipo = datos.tipo[j], nivel = datos.nivel[j];
      const tx = M.X_MIN + x * PASO_VISTA + 8, ty = M.Y_MIN + y * PASO_VISTA + 8;
      cur[x] = M.esAgua(tipo) && tipo !== T.RIO && tipo !== T.LAGO ? -1 : nivel;
      let [r, g, b] = colorSuelo(tipo, nivel);
      if (tipo === T.MAR_HELADO || tipo === T.HIELO_GRUESO) [r, g, b] = tonoHielo(tx, ty, 0.5, datos.cont[j]); // ya viene calculado: hacerlo aquí frenaba el juego recién abierto
      if (tipo === T.PROFUNDO) {
        const k = Math.min(1, Math.max(0, (0.45 - datos.cont[j]) * 5));
        r += (AGUA_PROFUNDA[0] - r) * k; g += (AGUA_PROFUNDA[1] - g) * k; b += (AGUA_PROFUNDA[2] - b) * k;
      }
      // línea de cortado donde sube la terraza (vista desde el sur)
      if (y > 0 && cur[x] >= 0 && prev[x] > cur[x]) { r *= 0.72; g *= 0.68; b *= 0.62; }
      const i = j * 4;
      img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = 255;
    }
    [prev, cur] = [cur, prev];
    if (y % 4 === 3) await new Promise((r) => setTimeout(r, 0)); // v0.99.371: a ratos, sin parar el juego
  }
  progreso(1);
  ctx.putImageData(img, 0, 0);
  vista = c; bocetos.clear();
  void guardarVista(img.data);
}

// ---------------- Trozos por nivel ----------------
const caches: Map<number, HTMLCanvasElement>[] = [new Map(), new Map(), new Map(), new Map(), new Map()];
/** v0.99.4: trozos que hay que rehacer (se sigue pintando el viejo hasta tener el nuevo) */
const sucios: Set<number>[] = [new Set(), new Set(), new Set(), new Set(), new Set()];
let verEst = 0;
const verDe = new WeakMap<HTMLCanvasElement, number>();
const viejo = (nivel: number, k: number, c: HTMLCanvasElement) => sucios[nivel].has(k) || (verDe.get(c) ?? 0) !== verEst;
const LIMITE = [0, 900, 2500, 400, 90];
const clave = (cx: number, cy: number) => cy * 8192 + cx + 2048;
const TAM = [0, CONT, M.CHUNK, M.CHUNK, M.CHUNK];

/** Un trozo se dibuja por partes: cada `yield` es un sitio donde se puede dejar para el fotograma siguiente (entero de golpe daba tirones al alejar) */
type Dibujo = Generator<undefined, HTMLCanvasElement, undefined>;
function* crearContinente(cx: number, cy: number): Dibujo {
  const N = CONT / PASO_CONT;
  const { c, ctx } = lienzo(N, N);
  const img = ctx.createImageData(N, N);
  let prev = new Int8Array(N), cur = new Int8Array(N);
  for (let j = -1; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const x = cx * CONT + i * PASO_CONT + 2, y = cy * CONT + j * PASO_CONT + 2;
      const m = M.muestra(x, y);
      cur[i] = M.esAgua(m.tipo) && m.tipo !== T.RIO && m.tipo !== T.LAGO ? -1 : m.nivel;
      if (j < 0) continue;
      let [r, g, b] = colorSuelo(m.tipo, m.nivel);
      if (cur[i] >= 0 && prev[i] > cur[i]) { const k = rocaDe(m.tipo, prev[i]).rgb; r = k[0] * 0.8; g = k[1] * 0.8; b = k[2] * 0.8; }
      const o = (j * N + i) * 4;
      img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255;
    }
    [prev, cur] = [cur, prev]; yield;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/** Color de una casilla ya con acantilados (vistas Región y Comarca). */
function colorCasilla(t: M.Trozo, k: number): [number, number, number] {
  const tipo = t.tipos[k];
  if (tipo === T.ACANTILADO) {
    const r = rocaDe(t.suelo[k], t.nivel[k]).rgb, f = t.forma[k] & LADO.S ? 0.78 : 1;
    return [r[0] * f, r[1] * f, r[2] * f];
  }
  if (tipo === T.ESCALERA) return [205, 198, 182];
  if (tipo === T.CASCADA) return [215, 238, 252];
  return colorSuelo(tipo, t.nivel[k]);
}

// eslint-disable-next-line require-yield
function* crearRegion(cx: number, cy: number): Dibujo {
  const t = M.trozo(cx, cy);
  const { c, ctx } = lienzo(M.CHUNK, M.CHUNK);
  const img = ctx.createImageData(M.CHUNK, M.CHUNK);
  for (let k = 0; k < M.CHUNK * M.CHUNK; k++) {
    const [r, g, b] = colorCasilla(t, k);
    img.data[k * 4] = r; img.data[k * 4 + 1] = g; img.data[k * 4 + 2] = b; img.data[k * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function crearComarca(cx: number, cy: number) { return crearOrganico(cx, cy, 4, 1, false); }
// ---------------- Detalle orgánico (v0.12) ----------------
// Cada casilla se pinta con N×N muestras. La altura se interpola entre las 4 esquinas de la casilla, así los
// bordes de las terrazas son curvas. Donde el terreno baja hacia el sur se ve la cara de roca (por encima del
// borde, en las casillas altas, que son las infranqueables); hacia los otros lados, un reborde de roca.
// Las rampas se pintan con el color del propio suelo. Suelo de un color liso por bioma.
const AGUA_COL: Record<number, number[]> = {
  [T.PROFUNDO]: [36, 92, 160], [T.MAR_BRAVO]: [22, 62, 110], [T.COSTA]: [58, 124, 196], [T.LAGO]: [62, 134, 204], [T.RIO]: [70, 144, 212], [T.ARRECIFE]: [80, 170, 196], [T.CASCADA]: [70, 144, 212], [T.MAR_HELADO]: [214, 232, 242], [T.HIELO_GRUESO]: [226, 238, 248], [T.AGUA_SUBT]: [20, 48, 62],
};
const hashP = (x: number, y: number) => M.azar(x, y, 909);
/** Material de las rampas según el suelo: tierra en la hierba, arena en el desierto, nieve arriba, grava en la roca. */
function materialRampa(suelo: number): number[] {
  if (suelo === T.DESIERTO || suelo === T.ARENA || suelo === T.SABANA) return [222, 190, 120];
  if (suelo === T.CANON) return [200, 130, 90];
  if (suelo === T.ICEBERG || suelo === T.MONTANA_HIELO || suelo === T.DESIERTO_NEVADO) return [228, 240, 248];
  if (suelo === T.CUMBRE || suelo === T.GLACIAR || suelo === T.TUNDRA || suelo === T.BOSQUE_ESCARCHA || suelo === T.AGUJAS_HIELO || suelo === T.ESTEPA_MAMUT) return [236, 240, 246];
  if (suelo === T.MONTANA || suelo === T.VOLCAN || suelo === T.ALTA_MONTANA) return [150, 138, 120];
  return [176, 138, 90];
}
/** v0.99.78: las muestras de un trozo (altura entera y con decimales, agua y casilla de cada muestra), compartidas
 *  por el dibujo del suelo y por la máscara de los caminos (para que el camino no pise nunca la roca). */
interface Muestras { t: M.Trozo; SPT: number; W: number; MG: number; F: number; lev: Int8Array; levF: Float32Array; agua: Uint8Array; til: Int32Array }
function muestras(cx: number, cy: number, SPT: number): Muestras {
  const t = M.trozo(cx, cy), N = M.CHUNK, NA = M.NP + 1, P = M.PAD;
  const F = Math.max(2, Math.round(SPT * 1.25)); // alto de la cara de roca, en muestras
  const MG = SPT * 2, W = N * SPT + MG * 2;
  const lev = new Int8Array(W * W), levF = new Float32Array(W * W), agua = new Uint8Array(W * W), til = new Int32Array(W * W);
  // agua en las esquinas = parte de las 4 casillas que la rodean que es agua (bordes redondeados)
  const esA = (i: number, j: number) => { const ii = Math.max(0, Math.min(M.NP - 1, i)), jj = Math.max(0, Math.min(M.NP - 1, j)); return M.esAgua(t.sueP[jj * M.NP + ii]) ? 1 : 0; };
  const cw = new Float32Array(NA * NA);
  for (let j = 0; j < NA; j++) for (let i = 0; i < NA; i++) cw[j * NA + i] = (esA(i - 1, j - 1) + esA(i, j - 1) + esA(i - 1, j) + esA(i, j)) / 4;
  for (let sy = 0; sy < W; sy++)
    for (let sx = 0; sx < W; sx++) {
      const gx = sx - MG, gy = sy - MG;
      const ti = Math.floor(gx / SPT) + P, tj = Math.floor(gy / SPT) + P;
      const fx = ((gx - (ti - P) * SPT) + 0.5) / SPT, fy = ((gy - (tj - P) * SPT) + 0.5) / SPT;
      const a = tj * NA + ti;
      const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
      const k = sy * W + sx, kt = tj * M.NP + ti;
      til[k] = kt;
      if (cw[a] * w00 + cw[a + 1] * w10 + cw[a + NA] * w01 + cw[a + NA + 1] * w11 >= 0.5) {
        // agua: tipo y nivel de la casilla de agua más cercana
        let wt = kt;
        if (!M.esAgua(t.sueP[kt])) {
          const dx = fx < 0.5 ? -1 : 1, dy = fy < 0.5 ? -1 : 1;
          for (const c of [kt + dx, kt + dy * M.NP, kt + dx + dy * M.NP]) if (c >= 0 && c < t.sueP.length && M.esAgua(t.sueP[c])) { wt = c; break; }
        }
        agua[k] = 1 + t.sueP[wt];
        lev[k] = t.nivP[wt]; levF[k] = lev[k];
      } else {
        const sue = t.sueP[kt], al = t.alt, h = (al[a] * (1 - fx) + al[a + 1] * fx) * (1 - fy) + (al[a + NA] * (1 - fx) + al[a + NA + 1] * fx) * fy;
        lev[k] = M.esAgua(sue) ? t.nivP[kt] : Math.max(0, Math.min(M.NIVEL_MAX, Math.floor(h)));
        levF[k] = h;
      }
    }
  return { t, SPT, W, MG, F, lev, levF, agua, til };
}
/** Rampa de la casilla bajo la muestra kk (0 ninguna, 1-4 dirección, -1 fuera del trozo: no se sabe). */
function escK(m: Muestras, kk: number) {
  const N = M.CHUNK;
  if (kk < 0 || kk >= m.til.length) return -1;
  const q = m.til[kk] - (M.PAD * M.NP + M.PAD), i = q % M.NP, j = Math.floor(q / M.NP);
  if (q < 0 || i < 0 || i >= N || j >= N) return -1;
  return m.t.esc[j * N + i];
}
/** v0.99.78: rampa en la muestra k, contando el trozo de la ladera que «se mete» en la casilla de abajo de la rampa
 *  (antes ahí se pintaba una franja de roca que cortaba la rampa por debajo). */
let rampaSrc = 0; // muestra cuya casilla tiene la rampa (la última que encontró rampaEn)
function rampaEn(m: Muestras, k: number): number {
  const e = escK(m, k);
  rampaSrc = k;
  if (e > 0) return e;
  if (m.agua[k] || m.lev[k] === m.t.nivP[m.til[k]]) return 0;
  const W = m.W;
  for (let d = 1; d <= m.SPT; d++) {
    if (escK(m, k - d * W) === 3) { rampaSrc = k - d * W; return 3; }
    if (escK(m, k + d * W) === 1) { rampaSrc = k + d * W; return 1; }
    if (escK(m, k - d) === 2) { rampaSrc = k - d; return 2; }
    if (escK(m, k + d) === 4) { rampaSrc = k + d; return 4; }
  }
  return 0;
}
/** v0.99.81: ¿la rampa de la muestra kk (casilla del trozo) la hizo un jugador? */
function hechaK(m: Muestras, kk: number) {
  const N = M.CHUNK, q = m.til[kk] - (M.PAD * M.NP + M.PAD), i = q % M.NP, j = Math.floor(q / M.NP);
  return M.rampaHecha(m.t.cx * N + i, m.t.cy * N + j);
}
/** ¿Muestra de cara de roca (hay suelo más bajo justo debajo)? Devuelve a cuántas muestras (0 = no). */
function caraEn(m: Muestras, k: number) { const L = m.lev[k]; for (let d = 1; d <= m.F; d++) if (m.lev[k + d * m.W] < L) return d; return 0; }
/** ¿Reborde de roca hacia el N, el E o el O? Devuelve a cuántas muestras (0 = no). */
function rebordeEn(m: Muestras, k: number) { const rb = m.SPT >= 6 ? 3 : 1, L = m.lev[k], W = m.W; for (let d = 1; d <= rb; d++) if (m.lev[k - d * W] < L || m.lev[k - d] < L || m.lev[k + d] < L) return d; return 0; }

/** v0.99.149: color del mar helado en una casilla: azul grisáceo junto al hielo roto del mundo, blanco hacia dentro y
 *  junto a las costas del continente helado (como el mar normal, que se aclara cerca de tierra). */
const tonosHielo = new Map<number, [number, number, number]>();
export function tonoHielo(x: number, y: number, g: number, cont = M.continente(x, y)): [number, number, number] {
  if (tonosHielo.size > 40000) tonosHielo.clear();
  const lejos = Math.min(1, Math.max(0, (y >= M.ALTO ? y - M.ALTO : -y) / (M.DESHIELO * 2.2)));
  const costa = Math.min(1, Math.max(0, (cont - 0.1) / 0.4));
  const k = Math.min(1, lejos * 0.75 + costa * 0.45), j = g * 10;
  return [150 + 80 * k + j, 186 + 52 * k + j, 214 + 30 * k + j];
}

/** Ruido suave (0-1) en dos tamaños para el suelo de un trozo que empieza en (x0, y0), en muestras de 1/8 de casilla. La red de puntos se calcula una vez por trozo. */
function ruidoSuelo(x0: number, y0: number, lado: number) {
  const capa = (P: number, s: number) => {
    const X0 = Math.floor(x0 / P), Y0 = Math.floor(y0 / P), n = Math.ceil(lado / P) + 3, red = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) red[j * n + i] = hashP(X0 + i, Y0 + j + s);
    const cu = new Float32Array(P); for (let i = 0; i < P; i++) { const u = i / P; cu[i] = u * u * (3 - 2 * u); }
    return (x: number, y: number) => { const X = Math.floor(x / P), Y = Math.floor(y / P), u = cu[x - X * P], v = cu[y - Y * P], q = (Y - Y0) * n + X - X0, a = red[q], c = red[q + n]; return (a + (red[q + 1] - a) * u) * (1 - v) + (c + (red[q + n + 1] - c) * u) * v; };
  };
  const g = capa(34, 5003), f = capa(9, 9011);
  return (x: number, y: number) => g(x, y) * 0.68 + f(x, y) * 0.32;
}
/** v0.99.385: el suelo ya no es un color liso: manchas grandes y suaves, y briznas o granos sueltos. Devuelve la luz de la muestra. */
function grano(wx: number, wy: number, luz: number, SPT: number, ESC: number, ruido: (x: number, y: number) => number) {
  const v = ruido(wx * ESC, wy * ESC); luz *= v > 0.62 ? 1.035 : v < 0.36 ? 0.95 : v < 0.42 && ((wx + wy) & 1) ? 0.972 : 1;
  if (SPT >= 8 && luz > 0.9) { const h = hashP(wx, wy ^ 911); if (h < 0.018) luz *= 0.9; else if (h > 0.985) luz *= 1.06; }
  return luz;
}
/** Casillas del trozo donde todo alrededor (1 a los lados y arriba, 2 abajo) es el mismo suelo seco, a la misma altura y sin rampas. */
function casillasLlanas(m: Muestras): Uint8Array {
  const N = M.CHUNK, NP = M.NP, P = M.PAD, NA = NP + 1, t = m.t, out = new Uint8Array(N * N), lisa = new Int16Array(NP * NP).fill(-1);
  if (P < 2) return out;
  for (let j = 1; j < NP - 1; j++) for (let i = 1; i < NP - 1; i++) {
    const k = j * NP + i, a = j * NA + i, L = t.nivP[k], su = t.sueP[k]; if (M.esAgua(su)) continue;
    let seco = true; for (let y = j - 1; y <= j + 1 && seco; y++) for (let x = i - 1; x <= i + 1; x++) if (M.esAgua(t.sueP[y * NP + x])) { seco = false; break; }
    if (!seco) continue;
    if (Math.floor(t.alt[a]) !== L || Math.floor(t.alt[a + 1]) !== L || Math.floor(t.alt[a + NA]) !== L || Math.floor(t.alt[a + NA + 1]) !== L) continue;
    const ii = i - P, jj = j - P; if (ii >= 0 && jj >= 0 && ii < N && jj < N && t.esc[jj * N + ii]) continue;
    lisa[k] = L * 256 + su;
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = (j + P) * NP + i + P, q = lisa[k]; if (q < 0) continue;
    let ok = 1; for (let y = -1; y <= 2 && ok; y++) for (let x = -1; x <= 1; x++) if (lisa[k + y * NP + x] !== q) { ok = 0; break; }
    out[j * N + i] = ok;
  }
  return out;
}
function* crearOrganico(cx: number, cy: number, SPT: number, PX: number, conDeco: boolean): Dibujo {
  const N = M.CHUNK, mu = muestras(cx, cy, SPT), { t, F, MG, W, lev, levF, agua, til } = mu; yield;
  const { c, ctx } = lienzo(N * SPT * PX, N * SPT * PX);
  const img = ctx.createImageData(N * SPT * PX, N * SPT * PX), dat = img.data, IW = N * SPT * PX;
  const d32 = new Uint32Array(dat.buffer), tinta = new Uint8ClampedArray(4), tinta32 = new Uint32Array(tinta.buffer); tinta[3] = 255;
  const put = (sx: number, sy: number, r: number, g: number, b: number) => { // v0.99.385: de cuatro en cuatro bytes
    tinta[0] = r; tinta[1] = g; tinta[2] = b;
    const v = tinta32[0], o = sy * PX * IW + sx * PX; d32[o] = v; if (PX === 2) { d32[o + 1] = v; d32[o + IW] = v; d32[o + IW + 1] = v; }
  };
  const ESC = 8 / SPT; // las manchas del suelo, en el mismo sitio a cualquier zoom
  const ox0 = cx * N * SPT, oy0 = cy * N * SPT, ruido = ruidoSuelo(ox0 * ESC, oy0 * ESC, N * 8); // coordenadas de muestra en el mundo (para el ruido)
  // v0.99.385 (rendimiento): las casillas de suelo llano rodeadas de lo mismo (casi todas) se pintan sin mirar rampas, paredes ni orillas
  const llana = casillasLlanas(mu);
  for (let tj = 0; tj < N; tj++) { if (tj % 8 === 0) yield; for (let ti = 0; ti < N; ti++) {
    if (!llana[tj * N + ti]) continue;
    const kt = (tj + M.PAD) * M.NP + ti + M.PAD, su = t.sueP[kt], [br, bg, bb] = estacional(su, t.nivP[kt], RGB[su] as [number, number, number]);
    for (let sy = tj * SPT; sy < (tj + 1) * SPT; sy++) for (let sx = ti * SPT; sx < (ti + 1) * SPT; sx++) {
      const f = grano(ox0 + sx, oy0 + sy, 1, SPT, ESC, ruido); put(sx, sy, Math.min(255, br * f), Math.min(255, bg * f), Math.min(255, bb * f));
    }
  } }
  for (let sy = 0; sy < N * SPT; sy++) { if (sy % (SPT * 4) === 0) yield;
    for (let sx = 0; sx < N * SPT; sx++) {
      if (sx % SPT === 0 && llana[Math.floor(sy / SPT) * N + sx / SPT]) { sx += SPT - 1; continue; }
      const k = (sy + MG) * W + sx + MG, L = lev[k];
      const wx = ox0 + sx, wy = oy0 + sy;
      // ¿hay terreno más bajo justo debajo? → cara de roca (o rampa, o cascada)
      const dF = caraEn(mu, k);
      if (agua[k]) {
        const tipo = agua[k] - 1, col = AGUA_COL[tipo] ?? AGUA_COL[T.COSTA];
        if (dF) { const blanco = hashP(wx, 7) < 0.4 ? 1 : 0.8; put(sx, sy, 200 * blanco + 40, 230 * blanco + 20, 255); continue; }
        // espuma junto a la orilla y brillos sueltos
        const orilla = !agua[k - 1] || !agua[k + 1] || !agua[k - W] || !agua[k + W];
        if (orilla) { put(sx, sy, 214, 236, 248); continue; }
        if (tipo === T.MAR_HELADO || tipo === T.HIELO_GRUESO) { // v0.99.149: placas de hielo y grietas, con degradado (más azul junto al mar abierto, más blanco hacia tierra)
          const tx = Math.floor(wx / SPT), ty = Math.floor(wy / SPT), kt = ty * 70000 + tx;
          let tono = tonosHielo.get(kt);
          if (!tono) { tono = tonoHielo(tx, ty, 0); tonosHielo.set(kt, tono); }
          const g = hashP(wx >> 2, wy >> 2), gr = hashP(wx, wy >> 1) < 0.03;
          if (gr) put(sx, sy, tono[0] - 64, tono[1] - 48, tono[2] - 38); else put(sx, sy, tono[0] + g * 18, tono[1] + g * 12, tono[2] + g * 8);
          continue;
        }
        if (tipo === T.MAR_BRAVO && hashP(wx >> 2, wy >> 1) < 0.06) { put(sx, sy, 226, 238, 250); continue; } // espuma de las olas
        const brillo = hashP(wx >> 1, wy) < 0.012 ? 1.25 : 1;
        put(sx, sy, col[0] * brillo, col[1] * brillo, col[2] * brillo);
        continue;
      }
      // suelo: el bioma de la casilla, con el borde entre biomas algo irregular
      const jx = Math.round((hashP(wx >> 2, wy >> 2) - 0.5) * SPT * 0.8), jy = Math.round((hashP(wy >> 2, wx >> 2) - 0.5) * SPT * 0.8);
      const kb = Math.max(0, Math.min(W * W - 1, k + jx + jy * W));
      let sueloT = t.sueP[til[kb]];
      if (M.esAgua(sueloT) || lev[kb] !== L) sueloT = t.sueP[til[k]];
      if (M.esAgua(sueloT)) sueloT = T.ARENA;
      const base = estacional(sueloT, L, RGB[sueloT] as [number, number, number]);
      const eR = rampaEn(mu, k);
      if (eR > 0 && !hechaK(mu, rampaSrc)) {
        // v0.99.81: rampa NATURAL (las del mapa): una ladera de tierra y hierba, sin peldaños ni muretes; los lados se
        // deshacen en pedregal irregular contra la roca, con calvas de tierra y piedras sueltas.
        const vertical = eR === 1 || eR === 3, along = vertical ? wy : wx;
        // posición a lo largo de la cuesta (0 abajo … 1 arriba), contada desde la casilla de la rampa hasta donde se mete abajo
        const src = rampaSrc, q = til[src] - (M.PAD * M.NP + M.PAD), ti = q % M.NP, tj = Math.floor(q / M.NP);
        const dd = eR === 3 ? sy - tj * SPT : eR === 1 ? (tj + 1) * SPT - sy : eR === 2 ? sx - ti * SPT : (ti + 1) * SPT - sx;
        const fr0 = Math.max(0, Math.min(1, 1 - (dd + 0.5) / (SPT * 1.6)));
        const anchoLado = Math.max(1, Math.round(SPT * (0.18 + 0.2 * hashP(along >> 1, vertical ? wx >> 3 : wy >> 3) + 0.3 * (1 - fr0)))); // pedregal más ancho abajo (derrubios)
        const ladoA = vertical ? rampaEn(mu, k - anchoLado) : rampaEn(mu, k - anchoLado * W), ladoB = vertical ? rampaEn(mu, k + anchoLado) : rampaEn(mu, k + anchoLado * W);
        const fr = fr0;
        const rr = rocaDe(sueloT, L).rgb, mt = materialRampa(sueloT);
        const n = hashP(wx >> 1, wy >> 1), mancha = hashP(wx >> 2, wy >> 2), lado = !ladoA || !ladoB;
        // la cuesta: el mismo suelo de alrededor, en sombra abajo y al sol arriba, con matas a lo largo de las curvas de nivel
        let f = 0.72 + 0.28 * fr; // en sombra abajo, como el suelo de arriba al llegar
        const curva = hashP(along >> 2, 31) < 0.5 && (vertical ? wy : wx) % 4 === 0 && n < 0.6;
        if (curva) f *= 0.9;
        let col: number[] = base;
        if (lado) { const roca = n < 0.4 + 0.3 * mancha; col = roca ? rr : base.map((v, i) => v * 0.7 + rr[i] * 0.3); if (roca) f = 0.85 + n * 0.25; } // pedregal contra la roca
        else if (mancha < 0.14) col = base.map((v, i) => v * 0.6 + mt[i] * 0.4); // calva de tierra
        else if (hashP(wx >> 1, wy >> 1 ^ 77) < 0.025) { col = rr; f = 1; } // piedra suelta
        f *= 0.97 + n * 0.06;
        put(sx, sy, Math.min(255, col[0] * f), Math.min(255, col[1] * f), Math.min(255, col[2] * f));
        continue;
      }
      if (eR > 0) {
        // RAMPA (v0.99.78, rehecha): tierra/grava del propio suelo, más oscura cuanto más abajo, con peldaños suaves
        // (labio claro y contrahuella oscura) y muretes de piedra a los lados con su remate iluminado.
        const vertical = eR === 1 || eR === 3, lat = Math.max(1, Math.round(SPT * 0.28));
        const ladoA = vertical ? rampaEn(mu, k - lat) : rampaEn(mu, k - lat * W), ladoB = vertical ? rampaEn(mu, k + lat) : rampaEn(mu, k + lat * W);
        const R0 = rocaDe(sueloT, L), rr = R0.rgb;
        if (!ladoA || !ladoB) { // murete
          const filo = vertical ? (!rampaEn(mu, k - 1) || !rampaEn(mu, k + 1)) : (!rampaEn(mu, k - W) || !rampaEn(mu, k + W));
          const piedra = ((vertical ? wy : wx) >> 1) % 2 === 0 ? 1 : 0.88, n = 0.92 + hashP(wx, wy) * 0.12;
          const f = (filo ? 0.62 : 1.02) * piedra * n;
          put(sx, sy, Math.min(255, rr[0] * f), Math.min(255, rr[1] * f), Math.min(255, rr[2] * f));
          continue;
        }
        const mt = materialRampa(sueloT), col = [base[0] * 0.55 + mt[0] * 0.45, base[1] * 0.55 + mt[1] * 0.45, base[2] * 0.55 + mt[2] * 0.45];
        const bajo = t.nivP[til[k]] - (escK(mu, k) > 0 ? 1 : 0), fr = Math.max(0, Math.min(1, levF[k] - bajo)); // 0 abajo … 1 arriba
        const u = ((eR === 1 || eR === 3) ? wy : wx) % 3;
        let f = 0.8 + 0.26 * fr; // arriba, más clara
        if (u === 0) f *= 0.84; else if (u === 1) f *= 1.08; // peldaño: contrahuella oscura y labio claro
        f *= 0.95 + hashP(wx >> 1, wy >> 1) * 0.08;
        put(sx, sy, Math.min(255, col[0] * f), Math.min(255, col[1] * f), Math.min(255, col[2] * f));
        continue;
      }
      if (dF) {
        {
          const R = rocaDe(sueloT, L), rr = R.rgb;
          const veta = hashP(wx, 3) < 0.28 ? 0.86 : 1, ruido = 0.92 + hashP(wx, wy) * 0.14;
          let f = (0.62 + 0.36 * (dF / F)) * veta * ruido;
          if (dF === F) f = 1.22; // labio iluminado
          if (dF === 1) f *= 0.8; // pie en sombra
          put(sx, sy, Math.min(255, rr[0] * f), Math.min(255, rr[1] * f), Math.min(255, rr[2] * f));
        }
        continue;
      }
      // reborde hacia el norte, el este o el oeste
      const rim = rebordeEn(mu, k);
      if (rim) {
        const rr = rocaDe(sueloT, L).rgb, f = rim === 1 ? 0.55 : rim === 2 ? (0.85 + hashP(wx, wy) * 0.15) : 1.12;
        put(sx, sy, rr[0] * f, rr[1] * f, rr[2] * f);
        continue;
      }
      // sombra al pie de una pared
      let sombra = 1;
      for (let d = 1; d <= 3; d++) if (lev[k - d * W] > L) { sombra = 0.74 + d * 0.06; break; }
      sombra = grano(wx, wy, sombra, SPT, ESC, ruido);
      put(sx, sy, Math.min(255, base[0] * sombra), Math.min(255, base[1] * sombra), Math.min(255, base[2] * sombra));
    } }
  ctx.putImageData(img, 0, 0); yield;
  if (conDeco) decorar(ctx, cx, cy, (SPT * PX) / TS);
  return c;
}

// ---------------- v0.99.78: máscara de los caminos ----------------
// Un camino solo se pinta donde se ve suelo llano de SU altura (o rampa): nunca encima de una cara de roca, de un
// reborde o de la ladera de otra altura que se mete en la casilla. Así no se sobrepone a los acantilados.
const SPT_MASC = 8;
const cacheMu = new Map<number, Muestras>();
/** 8×8 muestras de la casilla: 0 roca/agua/otra altura, 1 suelo, 2-5 rampa (2 + dirección - 1). */
export function mascaraSuelo(x: number, y: number): Uint8Array {
  const N = M.CHUNK, cx = Math.floor(x / N), cy = Math.floor(y / N), kc = clave(cx, cy);
  let mu = cacheMu.get(kc);
  if (!mu) { mu = muestras(cx, cy, SPT_MASC); cacheMu.set(kc, mu); if (cacheMu.size > 24) cacheMu.delete(cacheMu.keys().next().value!); }
  const out = new Uint8Array(SPT_MASC * SPT_MASC), lx = x - cx * N, ly = y - cy * N, Lt = M.nivelEn(x, y);
  for (let j = 0; j < SPT_MASC; j++) for (let i = 0; i < SPT_MASC; i++) {
    const k = (ly * SPT_MASC + j + mu.MG) * mu.W + lx * SPT_MASC + i + mu.MG;
    if (mu.agua[k]) continue;
    const e = rampaEn(mu, k);
    if (e > 0) { out[j * SPT_MASC + i] = 1 + e; continue; }
    if (mu.lev[k] !== Lt || caraEn(mu, k) || rebordeEn(mu, k)) continue;
    out[j * SPT_MASC + i] = 1;
  }
  return out;
}
/** Hay que olvidar las máscaras cuando cambia el terreno (rampas nuevas). */
export function olvidarMascaras() { cacheMu.clear(); }

const escalaCache = new Map<HTMLCanvasElement, number>();
/** Factor de escala de un dibujo del suelo: los árboles y cactus se agrandan (ESCALA_DECO), lo demás no. */
function escalaDe(s: HTMLCanvasElement) {
  let e = escalaCache.get(s);
  if (e === undefined) {
    e = escalaArbol(s) ?? 1;
    if (e === 1) for (const k in ESCALA_DECO) if ((deco as Record<string, HTMLCanvasElement>)[k] === s) { e = ESCALA_DECO[k] / (DOBLES.has(s) ? 2 : 1); break; }
    escalaCache.set(s, e);
  }
  return e;
}

/** Árboles, rocas, matas y flores según el bioma (incluye la fila de abajo y las columnas vecinas, que asoman). */
function decorar(ctx: CanvasRenderingContext2D, cx: number, cy: number, k: number) {
  const N = M.CHUNK;
  for (let j = 0; j <= N + 8; j++) // +2 filas: los árboles (v1.9.4, varias veces más altos que el Rey) asoman hacia arriba; +8 los cristales gigantes del glaciar rosa (v0.99.332)
    for (let i = -2; i <= N + 1; i++) {
      const x = cx * N + i, y = cy * N + j, tp = M.tipoEn(x, y);
      if (j > N + 2 && tp !== T.HIELO_ROSA) continue;
      const s = spriteDe(tp, x, y);
      if (!s) continue;
      const e = escalaDe(s), w = s.width * e, h = s.height * e;
      if (j > N && h <= TS) continue; // fuera del trozo y sin altura para asomar
      // el vado va encajado en su casilla; v0.99.385: las matas y piedras pequeñas se reparten por toda la casilla (antes se veía la cuadrícula)
      const suelto = h <= TS && s !== deco.vado && s !== deco.tocon, jit = s === deco.vado ? 0 : Math.round((M.azar(x, y, 78) - 0.5) * (suelto ? 12 : 4)), sube = suelto ? Math.round(M.azar(x, y, 83) * 8) : 0;
      ctx.drawImage(s, Math.round((i * TS + 8 - w / 2 + jit) * k), Math.round(((j + 1) * TS - h + 1 - sube) * k), Math.round(w * k), Math.round(h * k));
    }
}

function crearDetalle(cx: number, cy: number) { return crearOrganico(cx, cy, 8, 2, true); }

/** Árbol de hoja caduca según la estación (y la altura: arriba nieva en invierno). */
function arbolEst(h: number, x: number, y: number): HTMLCanvasElement {
  const r = M.azar(x, y, 91);
  switch (EST) {
    case 'primavera': return r < 0.35 ? deco.arbolCerezo : r < 0.55 ? deco.arbolBlanco : r < 0.8 ? deco.arbolFlorido : deco.arbol;
    case 'otono': return r < 0.3 ? deco.arbolOtonoN : r < 0.55 ? deco.arbolOtonoA : r < 0.72 ? deco.arbolOtonoR : r < 0.85 ? deco.arbolOtonoV : deco.arbol;
    case 'invierno': return M.nivelEn(x, y) >= 2 ? (r < 0.5 ? deco.arbolEscarcha : deco.arbolDesnudo) : deco.arbolDesnudo;
    default: return deco.arbol;
  }
}
const pinoEst = () => (EST === 'invierno' ? deco.pino : deco.pinoVerde);
/** Flores del suelo según la estación (primavera y verano, más y de otros colores; otoño, hojas y setas; invierno, nada). */
function floresEst(h: number, x: number, y: number): HTMLCanvasElement | null {
  const r = M.azar(x, y, 92);
  if (EST === 'primavera') return r < 0.4 ? deco.floresRosa : r < 0.7 ? deco.flores : deco.floresAzul;
  if (EST === 'verano') return r < 0.5 ? deco.floresVerano : r < 0.8 ? deco.flores : deco.floresRosa;
  if (EST === 'otono') return r < 0.6 ? deco.hojas : r < 0.8 ? deco.setasSuelo : null;
  return null;
}
/** Probabilidad extra de flores del suelo en la estación florida. */
const FLORIDO = () => (EST === 'primavera' ? 0.2 : EST === 'verano' ? 0.12 : 0);

/** lo que manda antes que el bioma: vados, ciudades, cañones, juncos y tocones (undefined = nada de eso) */
function antesDelBioma(tipo: number, x: number, y: number): HTMLCanvasElement | null | undefined {
  if (tipo === T.RIO) return M.esVado(x, y) ? deco.vado : null; // v0.60: vados
  if (M.estaDespejado(x, y) || M.esUrbano(x, y)) return null; // v0.55; v0.99.124: dentro de las ciudades NPC
  if ((tipo === T.DESIERTO || tipo === T.TIERRAS_ROJAS || tipo === T.SABANA || tipo === T.ESTEPA || tipo === T.COLINA) && M.azar(x, y, 81) < 0.14 && M.esCanon(x, y)) return M.azar(x, y, 82) < 0.5 ? deco.roca : deco.piedras; // v0.65: cañón
  if (tipo !== T.BOSQUE && tipo !== T.SELVA && tipo !== T.MANGLAR && tipo !== T.TAIGA && M.azar(x, y, 79) < 0.5 && M.esDelta(x, y)) return M.azar(x, y, 80) < 0.3 ? deco.charca : deco.juncos; // v0.63: juncos del delta
  // (fin delta): solar despejado por los obreros
  if (M.esTocon(x, y)) return deco.tocon;
  const suelta = PIEDRA_SUELTA[tipo]; if (suelta && M.azar(x, y, 407) < suelta && !M.hayArbol(tipo, x, y)) return M.azar(x, y, 408) < 0.45 ? deco.roca : deco.piedras; // U006 (v0.99.458): piedras repartidas para picar
  return undefined;
}
/** una casilla de cada cuántas lleva piedras sueltas donde el bioma casi no tiene */
const PIEDRA_SUELTA: Record<number, number> = { [T.PRADERA]: 0.008, [T.COLINA]: 0.016, [T.BOSQUE]: 0.007, [T.TAIGA]: 0.006, [T.SELVA]: 0.006, [T.SECUOYAS]: 0.006, [T.ESTEPA]: 0.012, [T.SABANA]: 0.01, [T.PRADO_MARINO]: 0.007, [T.PRADO_UNICORNIO]: 0.006, [T.CIENAGA]: 0.005, [T.DESIERTO]: 0.008, [T.DESIERTO_NEVADO]: 0.01, [T.ISLA_ACANTILADO]: 0.012, [T.BOSQUE_ARCANO]: 0.006, [T.BOSQUE_ESCARCHA]: 0.006, [T.GLACIAR]: 0.006, [T.BREA]: 0.01 };
/** ¿Hay un árbol en esta casilla? Lo mismo que mirar si decoEn da un modelo de árbol, pero sin pintar su dibujo (lo preguntan las rutas de la gente, miles de veces) */
export function esArbol(x: number, y: number): boolean {
  const t = M.tipoEn(x, y); if (antesDelBioma(t, x, y) !== undefined) return false;
  const i = especieEn(t, x, y); return (i >= 0 ? especie3D(i, EST).m : decoEn(x, y)?.m ?? '').startsWith('a_');
}
function spriteDe(tipo: number, x: number, y: number): HTMLCanvasElement | null {
  const q = spriteEntero(tipo, x, y); return q && M.esPicada(x, y) && (q === deco.roca || q === deco.piedras || q === deco.canchal || q === deco.monte || q === deco.mata || q === deco.hierbaSeca || q === deco.hierbaNieve || q === deco.cactus || q === deco.tocoCeniza) ? null : q; // lo picado y las matas cortadas (arbolSuelto.ts)
}
function spriteEntero(tipo: number, x: number, y: number): HTMLCanvasElement | null {
  const antes = antesDelBioma(tipo, x, y), h = M.azar(x, y, 77); if (antes !== undefined) return antes;
  const seca = EST === 'otono' || EST === 'invierno';
  const especie = especieEn(tipo, x, y, h); // v1.10: 100 especies de árbol según bioma, en arboledas
  if (especie >= 0) return spriteArbol(especie, EST);
  switch (tipo) {
    case T.BOSQUE: { // v1.9.6: ~17 % de casillas con árbol (grande), el resto sotobosque o claro
      if (M.hayArbol(tipo, x, y)) { const hh = (h - 0.83) / 0.17; return M.temperatura(x, y, 0) < 0.4 || hh > 0.85 ? pinoEst() : arbolEst(hh, x, y); }
      return h < 0.06 ? (EST === 'invierno' ? null : deco.helecho) : h < 0.14 ? deco.mata : null;
    }
    case T.SELVA: return M.hayArbol(tipo, x, y) ? deco.selva : h < 0.09 ? deco.helecho : h < 0.17 ? deco.mata : null;
    case T.TUNDRA: return h < 0.03 ? deco.pino : h < 0.12 ? deco.piedras : h < 0.2 ? deco.hierbaSeca : null;
    case T.MONTANA: return h < 0.05 ? deco.monte : h < 0.14 ? deco.roca : h < 0.22 ? deco.piedras : null;
    case T.CUMBRE: return h < 0.08 ? deco.cumbre : h < 0.2 ? deco.nieve : null;
    case T.GLACIAR: return h < 0.1 ? deco.nieve : null;
    // v0.99.190: biomas del norte
    case T.BOSQUE_ESCARCHA: return M.hayArbol(tipo, x, y) ? deco.arbolEscarcha : h < 0.08 ? deco.nieve : h < 0.12 ? deco.cristal : null;
    case T.GEISERES: return h < 0.04 ? deco.geiser : h < 0.12 ? deco.piedras : h < 0.16 ? deco.hierbaSeca : null;
    case T.TURBERA_HELADA: return h < 0.08 ? deco.charcoHelado : h < 0.16 ? deco.juncos : h < 0.2 ? deco.hierbaSeca : null;
    case T.AGUJAS_HIELO: return h < 0.06 ? deco.agujaHielo : h < 0.1 ? deco.cristal : h < 0.13 ? deco.nieve : null;
    // v0.99.296: biomas exclusivos por zona
    case T.ISLA_ACANTILADO: return h < 0.04 ? deco.pinoVerde : h < 0.14 ? deco.mata : h < 0.2 ? deco.piedras : h < 0.28 ? deco.hierba : null;
    case T.ISLA_VOLCANICA: return h < 0.03 ? deco.lavaGrieta : h < 0.09 ? deco.roca : h < 0.16 ? deco.piedras : h < 0.2 ? deco.tocoCeniza : null;
    case T.BOSQUE_SUMERGIDO: return M.hayArbol(tipo, x, y) ? deco.manglar : h < 0.3 ? deco.juncos : null;
    case T.PILAR: return h < 0.05 ? deco.roca : h < 0.12 ? deco.piedras : h < 0.17 ? deco.hierbaSeca : null;
    case T.GRIETA_DRAGONES: return h < 0.03 ? deco.hueso : h < 0.06 ? deco.lavaGrieta : h < 0.1 ? deco.roca : h < 0.16 ? deco.piedras : null;
    case T.CANON: return h < 0.02 ? deco.cactus : h < 0.08 ? deco.roca : h < 0.14 ? deco.piedras : h < 0.17 ? deco.hierbaSeca : null;
    case T.BOSQUE_PILARES: return M.hayArbol(tipo, x, y) ? deco.arbolDesnudo : h < 0.1 ? deco.piedras : h < 0.2 ? deco.hierbaSeca : null;
    case T.ICEBERG: return h < 0.08 ? deco.nieve : h < 0.12 ? deco.cristal : null;
    // v0.99.332: biomas únicos del sur de la Z5
    case T.PRADO_UNICORNIO: return h < 0.012 ? deco.arbolNacar : h < 0.08 ? deco.floresArcoiris : h < 0.12 ? deco.floresRosa : h < 0.26 ? deco.hierba : null;
    case T.HIELO_ROSA: { // cristales de todos los tamaños: gigantes (6 veces más altos), grandes, medianos y pequeños
      const col = Math.floor(M.azar(x, y, 333) * 3);
      if (h < 0.016) return cristalesAltos[2][col];
      if (h < 0.032) return cristalesAltos[1][col];
      if (h < 0.055) return cristalesAltos[0][col];
      return h < 0.075 ? deco.cristalRosa : h < 0.09 ? deco.cristalMorado : h < 0.105 ? deco.cristalAzul : h < 0.125 ? deco.cristal : null;
    }
    case T.MONTANA_HIELO: return h < 0.06 ? deco.nieve : h < 0.12 ? deco.roca : h < 0.16 ? deco.cristal : null;
    case T.SECUOYAS: return M.hayArbol(tipo, x, y) ? deco.secuoya : h < 0.08 ? deco.helecho : h < 0.16 ? deco.mata : null;
    case T.PRADO_MARINO: return h < 0.006 ? arbolEst(h * 2, x, y) : h < 0.04 ? deco.mata : h < 0.1 + FLORIDO() ? floresEst(h, x, y) : h < 0.24 + FLORIDO() ? (seca ? deco.hierbaSeca : deco.hierba) : null;
    case T.ALTA_MONTANA: return h < 0.04 ? deco.pinoTorcido : h < 0.09 ? deco.canchal : h < 0.14 ? deco.roca : h < 0.2 ? deco.piedras : null;
    case T.ESTEPA_MAMUT: return h < 0.14 ? deco.hierbaNieve : h < 0.16 ? deco.hueso : h < 0.2 ? deco.piedras : null;
    case T.COLINA: return h < 0.02 ? arbolEst(h * 2, x, y) : h < 0.1 ? deco.mata : h < 0.2 ? (seca ? deco.hierbaSeca : deco.hierba) : h < 0.24 + FLORIDO() ? floresEst(h, x, y) : null;
    case T.DESIERTO: return h < 0.015 ? deco.cactus : h < 0.05 ? deco.piedras : h < 0.07 ? deco.hierbaSeca : null;
    case T.TAIGA: return M.hayArbol(tipo, x, y) ? pinoEst() : h < 0.1 ? (EST === 'invierno' ? null : deco.helecho) : h < 0.16 ? (EST === 'invierno' ? null : deco.helecho) : h < 0.22 ? deco.piedras : null;
    case T.ESTEPA: return h < 0.008 ? arbolEst(h * 2, x, y) : h < 0.25 ? deco.hierbaSeca : h < 0.28 ? deco.mata : null;
    case T.MANGLAR: return M.hayArbol(tipo, x, y) ? deco.manglar : h < 0.3 ? deco.juncos : null;
    case T.TIERRAS_ROJAS: return h < 0.03 ? deco.cactus : h < 0.1 ? deco.roca : h < 0.16 ? deco.piedras : null;
    case T.SABANA: return h < 0.025 ? deco.acacia : h < 0.22 ? deco.hierbaSeca : h < 0.25 ? deco.mata : null;
    case T.CIENAGA: return h < 0.3 ? deco.juncos : h < 0.36 ? deco.mata : null;
    case T.VOLCAN: return h < 0.06 ? deco.roca : h < 0.14 ? deco.piedras : null;
    case T.PRADERA: return h < 0.006 ? arbolEst(h * 2, x, y) : h < 0.04 ? deco.mata : h < 0.1 + FLORIDO() ? floresEst(h, x, y) : h < 0.24 + FLORIDO() ? (seca ? deco.hierbaSeca : deco.hierba) : null;
    case T.ARENA: return h < 0.03 ? deco.piedras : null;
    case T.CENIZA: return h < 0.03 ? deco.tocoCeniza : h < 0.08 ? deco.roca : h < 0.14 ? deco.piedras : null;
    case T.BOSQUE_ARCANO: return h < 0.08 ? deco.arbolArcano : h < 0.12 ? deco.cristal : null;
    case T.CRISTALES: return h < 0.09 ? deco.cristal : h < 0.13 ? deco.piedras : null;
    case T.BREA: return h < 0.06 ? deco.burbujaBrea : h < 0.1 ? deco.tuberia : null;
    case T.CHATARRAL: return h < 0.06 ? deco.chatarra : h < 0.1 ? deco.tuberia : h < 0.14 ? deco.piedras : null;
    default: return null;
  }
}

/** BOCETOS: mientras un trozo sin nada debajo (juego recién abierto, el mapa del mundo aún en marcha) se dibuja por partes, se ve una muestra
 *  rápida de sus colores, más fina que la del mundo entero. Antes se hacía entero en el momento: hasta medio segundo parado al alejar. */
const N_BOCETO = 16, bocetos = new Map<string, HTMLCanvasElement>();
function boceto(tam: number, cx: number, cy: number, crear: boolean): HTMLCanvasElement | null {
  const k = verEst + '|' + tam + '|' + cx + '|' + cy, ya = bocetos.get(k); if (ya || !crear) return ya ?? null;
  const { c, ctx } = lienzo(N_BOCETO, N_BOCETO), img = ctx.createImageData(N_BOCETO, N_BOCETO), p = tam / N_BOCETO;
  for (let j = 0, o = 0; j < N_BOCETO; j++) for (let i = 0; i < N_BOCETO; i++, o += 4) { const m = M.muestra(Math.floor(cx * tam + (i + 0.5) * p), Math.floor(cy * tam + (j + 0.5) * p)), [r, g, b] = colorSuelo(m.tipo, m.nivel); img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255; }
  ctx.putImageData(img, 0, 0); if (bocetos.size > 1500) bocetos.delete(bocetos.keys().next().value!); bocetos.set(k, c); return c;
}

const CREAR = [null, crearContinente, crearRegion, crearComarca, crearDetalle];
/** trozos a medio dibujar (por nivel y sitio); si cambia el terreno o la estación, se empiezan otra vez */
const medios = new Map<string, { g: Dibujo; ver: number }>();
/** ¿Está ya calculado el terreno de un trozo (y el de sus vecinos, que asoman)? Si no, se lo pide a otro hilo. La pone el juego (main.ts); sin ella, se calcula aquí */
export const terreno: { listo: ((cx: number, cy: number, vecinos: boolean) => boolean) | null } = { listo: null };
/** desde cuándo se espera el terreno de cada trozo: si tarda demasiado, se hace aquí como siempre */
const esperas = new Map<string, number>(), ESPERA_MAX = 2500;
function esperaTerreno(nivel: number, cx: number, cy: number, id: string, max = ESPERA_MAX): boolean {
  if (nivel < NIVEL.REGION || !terreno.listo || terreno.listo(cx, cy, nivel === NIVEL.DETALLE)) return false;
  const t = performance.now(), d = esperas.get(id);
  if (d === undefined) { if (esperas.size > 3000) esperas.clear(); esperas.set(id, t); return true; }
  return t - d < max;
}
/** Sigue dibujando un trozo hasta la hora dada; null si aún no está acabado. */
function seguirTrozo(nivel: number, cx: number, cy: number, id: string, hasta: number): HTMLCanvasElement | null {
  let q = medios.get(id);
  if (!q || q.ver !== verEst) { if (medios.size > 12) medios.delete(medios.keys().next().value!); q = { g: CREAR[nivel]!(cx, cy), ver: verEst }; medios.set(id, q); }
  for (;;) { const p = q.g.next(); if (p.done) { medios.delete(id); esperas.delete(id); return p.value; } if (performance.now() > hasta) return null; }
}

function obtener(nivel: number, cx: number, cy: number) {
  const m = caches[nivel], k = clave(cx, cy);
  const c = m.get(k);
  if (c) { m.delete(k); m.set(k, c); }
  return c;
}

/** Borra los dibujos en caché del trozo de esa casilla (p. ej. al talar un árbol) para que se redibuje. */
/** VISTA 3D: avisa de que ha cambiado una casilla (talar, despejar, rampas). */
export const alCambiar = { f: null as ((x: number, y: number) => void) | null, /** la vista 3D de lejos (src/tres/lejos.ts) */ lejos: null as ((x: number, y: number) => void) | null };
/** VISTA 3D: modelo de cada adorno y sus colores (copa, tronco, fruto). Los que no están siguen saliendo con su dibujo. */
type Tres = [string, string, string];
const PARDO = '#6b4428', ARBOL3D: Record<string, Tres> = { arbol: ['#3f8f3a', PARDO, '#7ac050'], arbolFlorido: ['#5aa848', PARDO, '#f6a8c8'], arbolCerezo: ['#ee9ac0', '#5a3a2a', '#fff0f6'], arbolBlanco: ['#efe6ea', '#5a4a3a', '#ffffff'], arbolOtonoN: ['#b8682e', PARDO, '#d89a48'], arbolOtonoA: ['#c0943a', PARDO, '#e0c468'], arbolOtonoR: ['#a8442e', PARDO, '#d07848'], arbolOtonoV: ['#8a9a3a', PARDO, '#c0b040'], arbolEscarcha: ['#cfe4f2', '#6a5a5a', '#ffffff'], arbolNacar: ['#f2e2f4', '#c8b0d0', '#ffffff'], arbolArcano: ['#7a4ac8', '#3a2a5a', '#d0a0ff'], selva: ['#2f7a2f', '#7a6a50', '#5aa83a'] };
export const ADORNO3D: Record<string, [string, Tres]> = {
  arbolDesnudo: ['a_seco', ['#6b4428', '#6a5040', '#f4f8fb']], manglar: ['a_mangle', ['#3a7a3a', '#6a4a38', '#6aa050']], acacia: ['a_acacia', ['#6a9a3a', '#6a4a2a', '#8ab04a']], pinoTorcido: ['a_acacia', ['#3a6a48', '#5a4434', '#4a8a58']], pinoVerde: ['a_pino', ['#2f7048', '#5a3e2a', '#4a8a58']], pino: ['a_pino', ['#a8c8cc', '#5a3e2a', '#ffffff']],
  hierbaSeca: ['p_seca', ['#a88c4c', '#a88c4c', '#d2b872']], hierbaNieve: ['p_seca', ['#b8c4c8', '#e8f0f4', '#ffffff']], flores: ['p_flores', ['#4f8a44', '#4f8a44', '#f0d040']], floresRosa: ['p_flores', ['#4f8a44', '#4f8a44', '#f07ab0']], floresAzul: ['p_flores', ['#4f8a44', '#4f8a44', '#6a90f0']], floresVerano: ['p_flores', ['#4f8a44', '#4f8a44', '#f06030']], hojas: ['p_hojas', ['#c86a2a', '#c86a2a', '#e0a030']], setasSuelo: ['p_setas', ['#6aa848', '#6aa848', '#6aa848']],
  helecho: ['p_helechito', ['#2f7446', PARDO, '#5aa04c']], juncos: ['p_junco', ['#7a9a48', '#6a4428', '#a8b860']], tocon: ['p_tocon', ['#6b4428', '#6b4428', '#6b4428']], charca: ['p_charca', ['#6a9a48', '#6a4428', '#a8b860']], vado: ['p_vado', ['#8a8a90', '#8a8a90', '#8a8a90']], nieve: ['p_nieve', ['#eef6fc', '#eef6fc', '#eef6fc']], hueso: ['p_hueso', ['#e8e0c8', '#e8e0c8', '#e8e0c8']], cactus: ['p_cactus', ['#4a8a4a', '#4a8a4a', '#f0708a']],
  agujaHielo: ['f_carambanos', ['#8cc4e4', '#5a88a8', '#f2faff']], charcoHelado: ['p_piedras', ['#a8d0ec', '#a8d0ec', '#ffffff']], burbujaBrea: ['p_burbujas', ['#26263e', '#1a1a2c', '#6a6e82']], chatarra: ['p_tuercas', ['#8a5a44', '#5c6274', '#c08a3a']], tuberia: ['p_tuberia', ['#8a5a44', '#5c6274', '#c08a3a']], cristal: ['z_cristalito', ['#7ab8e8', '#4a70a8', '#e8faff']],
  cristalRosa: ['z_cristalito', ['#f090c8', '#a8689a', '#fff0fa']], cristalMorado: ['z_cristalito', ['#a078e0', '#5a3a90', '#f0e0ff']], cristalAzul: ['z_cristalito', ['#7ab0f0', '#3a5a9c', '#e8f8ff']], geiser: ['p_borboton', ['#d8ccb4', '#a89878', '#58d0d8']], lavaGrieta: ['p_brasas', ['#4a3c40', '#3a2c30', '#ffa030']], tocoCeniza: ['f_quemado', ['#4a4248', '#3c3438', '#ff9030']],
};
const TORRES: Tres[] = [['#f090c8', '#a8689a', '#fff0fa'], ['#a078e0', '#5a3a90', '#f0e0ff'], ['#7ab0f0', '#3a5a9c', '#e8f8ff']], ARCOIRIS = ['#f05a6a', '#f09a40', '#f0d84a', '#6ac8f0', '#b07af0', '#f08ac8'];
const DE_ROCA: Record<string, string> = { piedras: 'p_piedras', roca: 'p_penasco', canchal: 'p_penasco', monte: 'p_risco', cumbre: 'p_cresta' };
const hex3 = (c: number[]) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
let nombreDeco: Map<HTMLCanvasElement, string> | null = null;
/** VISTA 3D: adorno de la casilla: su modelo y colores, o su dibujo (y escala) si todavía no tiene modelo. */
export function decoEn(x: number, y: number): { s: HTMLCanvasElement; e: number; m: string; t: Tres | null } | null {
  const t = M.tipoEn(x, y), s = spriteDe(t, x, y); if (!s) return null; const q = (m: string, c: Tres | null) => ({ s, e: escalaDe(s), m, t: c });
  if (escalaArbol(s) !== undefined) { const i = especieEn(t, x, y); if (i >= 0) { const v = especie3D(i, EST); return q(v.m, v.t); } }
  nombreDeco ??= new Map(Object.entries(deco as Record<string, HTMLCanvasElement>).map(([k, v]) => [v, k])); const n = nombreDeco.get(s) ?? '';
  if (n === 'floresArcoiris') return q('p_flores', ['#5aa858', '#5aa858', ARCOIRIS[Math.floor(M.azar(x, y, 88) * 6)]]); if (!n) for (let i = 0; i < 9; i++) if (cristalesAltos[i % 3][Math.floor(i / 3)] === s) return q(i % 3 ? 'f_torrecristal' : 'z_cristal', TORRES[Math.floor(i / 3)]);
  if (n === 'secuoya' || n === 'mata') return q(n, null); if (n === 'hierba') { const c = colorMata(M.sueloEn(x, y), 0); return q('p_hierba', [c, c, c]); }
  if (DE_ROCA[n]) return q(DE_ROCA[n], coloresRoca(M.sueloEn(x, y), M.nivelEn(x, y))); if (ARBOL3D[n]) return q(M.azar(x, y, 86) < 0.3 ? 'a_frutal' : 'a_redondo', estacionado(ARBOL3D[n], EST)); const a = ADORNO3D[n]; if (!a) return q('', null);
  return q(n === 'cactus' && M.azar(x, y, 86) < 0.5 ? 'p_chumbera' : a[0], a[0] === 'p_seca' && EST === 'invierno' ? ['#8f8468', '#8f8468', '#c8bea0'] : a[0] === 'p_cactus' ? a[1] : estacionado(a[1], EST));
}
const ROCA_GRISACEA = new Set<number>([T.ESTEPA_MAMUT, T.PILAR, T.BOSQUE_PILARES, T.ISLA_ACANTILADO, T.PRADERA, T.BOSQUE, T.TAIGA, T.COLINA, T.SELVA, T.SECUOYAS, T.ESTEPA, T.CIENAGA, T.MANGLAR, T.PRADO_MARINO]);
const ROCA_NEGRA = new Set<number>([T.CENIZA, T.BREA, T.GEISERES, T.ISLA_VOLCANICA, T.GRIETA_DRAGONES]);
/** VISTA 3D: colores de un acantilado: su roca, el suelo que asoma arriba y un tono claro */
export const coloresRoca = (suelo: number, nivel: number): Tres => { const r = suelo === T.TIERRAS_ROJAS ? ROCA_CANON : rocaDe(suelo, nivel); if (ROCA_NEGRA.has(suelo)) return ['#4c4a60', hex3(rgbSuelo(suelo, nivel).map((v) => v * 0.9)), '#6e6c84']; if (ROCA_GRISACEA.has(suelo)) return ['#837f92', hex3(rgbSuelo(suelo, nivel).map((v, i) => v * [0.72, 0.86, 0.78][i])), '#b4afb4']; /* en lo verde, piedra gris violácea: la parda chillaba */ return [r.base, hex3(rgbSuelo(suelo, nivel)), r.cla]; };
/** VISTA 3D: color de las matas de hierba sueltas: el del suelo, más hondo; en invierno, hierba seca que asoma de la nieve */
export const colorMata = (suelo: number, nivel: number): string => (EST === 'invierno' && nieva(suelo) ? '#8f8d74' : hex3(rgbSuelo(suelo, nivel).map((v, i) => Math.round((v * [0.6, 0.76, 0.66][i]) / 8) * 8)));
export const rgbSuelo = (t: number, nivel: number): number[] => estacional(t, nivel, RGB[t] as [number, number, number]);
export const colorAgua = (t: number): number[] => AGUA_COL[t] ?? AGUA_COL[T.COSTA];
export function invalidar(x: number, y: number) {
  alCambiar.f?.(x, y); alCambiar.lejos?.(x, y);
  cacheMu.clear(); medios.clear(); bocetos.clear(); // v0.99.78: las máscaras de los caminos también
  // v0.99.4: una casilla se dibuja también en los trozos vecinos (las copas de los árboles asoman hacia arriba y a
  // los lados: ver decorar). Hay que rehacerlos todos o queda medio árbol «fantasma» en el trozo de al lado.
  const N = M.CHUNK;
  for (let cy = Math.floor((y - N - 2) / N); cy <= Math.floor(y / N); cy++)
    for (let cx = Math.floor((x - N - 1) / N); cx <= Math.floor((x + 2) / N); cx++)
      for (let n = 2; n < caches.length; n++) if (caches[n].has(clave(cx, cy))) sucios[n].add(clave(cx, cy));
}
export interface Camara { x: number; y: number; s: number; W: number; H: number }
/** VISTA 3D: cuando está puesta, la cámara del juego pasa de casillas a píxeles con esta función (ver src/tres/vista.ts). */
let proy: { cam: Camara; f: (x: number, y: number) => [number, number] } | null = null;
export const ponerProyeccion = (cam: Camara | null, f?: (x: number, y: number) => [number, number]) => { proy = cam && f ? { cam, f } : null; };
export const aPantalla = (cam: Camara, x: number, y: number): [number, number] => proy && proy.cam === cam ? proy.f(x, y) : [(x - cam.x) * cam.s + cam.W / 2, (y - cam.y) * cam.s + cam.H / 2];

export const stats = { generados: 0, pendientes: 0 };

/** Busca un trozo ya hecho de un nivel menos detallado que cubra (cx, cy) del nivel dado. */
function respaldo(nivel: number, cx: number, cy: number): [HTMLCanvasElement, number, number, number] | null {
  for (let n = nivel - 1; n >= 1; n--) {
    const r = TAM[n] / TAM[nivel];
    const ax = Math.floor(cx / r), ay = Math.floor(cy / r);
    const l = obtener(n, ax, ay);
    if (l) return [l, ax, ay, TAM[n]];
  }
  return null;
}

// v0.99.372: las capas que llevan un rato sin usarse (al alejar o acercar la vista) se van soltando de memoria, poco a poco
// (unos trozos por fotograma, los más viejos primero); si se vuelve, se rehacen.
const usoCapa = [0, 0, 0, 0, 0];
const SOLTAR_TRAS = 20000, QUEDAN = [0, 60, 120, 40, 12];
function soltarCapas(nivel: number) {
  const ahora = performance.now();
  usoCapa[nivel] = ahora;
  for (let n = 1; n < caches.length; n++) {
    if (n === nivel || ahora - usoCapa[n] < SOLTAR_TRAS) continue;
    const m = caches[n];
    for (let i = 0; i < 4 && m.size > QUEDAN[n]; i++) { const k = m.keys().next().value!; m.delete(k); sucios[n].delete(k); }
  }
}
export function dibujarMapa(ctx: CanvasRenderingContext2D, cam: Camara, presupuestoMs = 7) {
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = `rgb(${AGUA_PROFUNDA.join(',')})`;
  ctx.fillRect(0, 0, cam.W, cam.H);
  // 1) el mundo entero, siempre debajo
  const [vx, vy] = aPantalla(cam, M.X_MIN, M.Y_MIN);
  ctx.imageSmoothingEnabled = cam.s < 2 / PASO_VISTA;
  if (vista) ctx.drawImage(vista, vx, vy, M.ANCHO_TOTAL * cam.s, M.ALTO_TOTAL * cam.s); // v0.99.370: se calcula en segundo plano
  ctx.imageSmoothingEnabled = false;
  const nivel = nivelPara(cam.s);
  stats.pendientes = 0;
  soltarCapas(nivel);
  if (nivel === NIVEL.MUNDO) return;
  // 2) trozos visibles
  const tam = TAM[nivel];
  const x0 = Math.max(Math.floor(M.X_MIN / tam), Math.floor((cam.x - cam.W / 2 / cam.s) / tam));
  const x1 = Math.min(M.ANCHO / tam - 1, Math.floor((cam.x + cam.W / 2 / cam.s) / tam));
  const y0 = Math.max(Math.floor(M.Y_MIN / tam), Math.floor((cam.y - cam.H / 2 / cam.s) / tam));
  const y1 = Math.min(M.Y_MAX / tam - 1, Math.floor((cam.y + cam.H / 2 / cam.s) / tam));
  const falta: [number, number, number][] = [], huecos = new Set<number>(), tBoc = performance.now(), /** de lejos, un boceto para cada 4 × 4 trozos */ jB = nivel <= NIVEL.REGION && nivel > NIVEL.CONTINENTE ? 4 : 1; let gasto = 0; // huecos: sin nada debajo (recién abierto el juego) ni tiempo para su boceto; esos se hacen aquí y enteros
  const pintar = (l: HTMLCanvasElement, ax: number, ay: number, t: number, sx0 = 0, sy0 = 0, sw = l.width, sh = l.height, wx = ax * t, wy = ay * t, ww = t, wh = t) => {
    const [sx, sy] = aPantalla(cam, wx, wy);
    const [ex, ey] = aPantalla(cam, wx + ww, wy + wh);
    const rx = Math.round(sx), ry = Math.round(sy), w = Math.round(ex) - rx;
    // alta fidelidad: una capa fina dibujada más pequeña que su tamaño se reduce con suavizado (sin parpadeo)
    ctx.imageSmoothingEnabled = fiel && w < sw * 0.95;
    ctx.drawImage(l, sx0, sy0, sw, sh, rx, ry, w, Math.round(ey) - ry);
  };
  for (let cy = y0; cy <= y1; cy++)
    for (let cx = x0; cx <= x1; cx++) {
      const lienzoT = obtener(nivel, cx, cy);
      if (lienzoT) { pintar(lienzoT, cx, cy, tam); if (viejo(nivel, clave(cx, cy), lienzoT)) falta.push([-1, cx, cy]); continue; }
      const d = Math.hypot((cx + 0.5) * tam - cam.x, (cy + 0.5) * tam - cam.y);
      falta.push([d, cx, cy]);
      const r = respaldo(nivel, cx, cy);
      if (!r && !vista) { const t = performance.now(), b = boceto(tam * jB, Math.floor(cx / jB), Math.floor(cy / jB), t - tBoc < 14); gasto += performance.now() - t; const q = N_BOCETO / jB; if (b) pintar(b, 0, 0, 0, (cx - Math.floor(cx / jB) * jB) * q, (cy - Math.floor(cy / jB) * jB) * q, q, q, cx * tam, cy * tam, tam, tam); else huecos.add(clave(cx, cy)); }
      if (r) {
        // recortar del trozo grande solo la parte de este trozo
        const [l, ax, ay, T2] = r, k = l.width / T2;
        const ox = cx * tam - ax * T2, oy = cy * tam - ay * T2;
        pintar(l, 0, 0, 0, ox * k, oy * k, tam * k, tam * k, cx * tam, cy * tam, tam, tam);
      }
    }
  ctx.imageSmoothingEnabled = false;
  // 3) generar lo que falta, empezando por el centro
  falta.sort((a, b) => a[0] - b[0]);
  stats.pendientes = falta.length;
  const t0 = performance.now() - gasto;
  let vez = 0; for (const [, cx, cy] of falta) {
    if (vez++ && performance.now() - t0 > presupuestoMs) break;
    const m = caches[nivel], k = clave(cx, cy), id = nivel + '|' + k;
    const hueco = huecos.has(k);
    if (!hueco && esperaTerreno(nivel, cx, cy, id, vista ? ESPERA_MAX : 600)) continue; // mientras llega, se ve la capa de debajo
    const nuevo = seguirTrozo(nivel, cx, cy, id, hueco ? Infinity : t0 + presupuestoMs);
    if (!nuevo) break;
    verDe.set(nuevo, verEst); sucios[nivel].delete(k);
    m.delete(k); m.set(k, nuevo);
    stats.generados++;
    // nunca se tiran trozos que están a la vista (en pantallas grandes se rehacían sin parar y el mapa parpadeaba)
    const tope = Math.max(LIMITE[nivel], Math.ceil((x1 - x0 + 1) * (y1 - y0 + 1) * 1.5));
    while (m.size > tope) { const viejoK = m.keys().next().value!; m.delete(viejoK); sucios[nivel].delete(viejoK); }
  }
}
