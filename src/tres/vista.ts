// VISTA 3D del juego: traduce el mundo de siempre (casillas, niveles, biomas, edificios) a trozos para el motor. Los menús, las reglas y
// los personajes son los mismos: main.ts dibuja cada personaje en 2D en su celda y aquí se coloca de pie dentro del mundo.
import * as M from '../mundo/mundo';
import * as MP from '../render/mapa';
import * as HU from '../juego/huella';
import { rectDeCastillo } from '../juego/escalas';
import { crearMotor, type Lamina, type Losa, type Motor, type Puesto, type Trozo, type V3 } from './motor';

const T = M.T, U = 48, ESC = 42, LADO = 16, RADIO = 2; // casilla, altura de un nivel, casillas por trozo y trozos alrededor del centro
interface Ed { id: number; tipo: string; x: number; y: number; nivel: number; obra: number; obraTotal: number; rot?: number }
interface Rincon { x: number; y: number; clase?: string; s: number }
interface Castillo { x: number; y: number; nivel: number; tam?: number }
const VERDES = new Set<number>([T.PRADERA, T.BOSQUE, T.SELVA, T.COLINA, T.SABANA, T.CIENAGA, T.TAIGA, T.ESTEPA, T.MANGLAR, T.SECUOYAS, T.PRADO_MARINO, T.ISLA_ACANTILADO]), HIERBA = new Set<number>([T.PRADERA, T.BOSQUE, T.COLINA, T.SECUOYAS, T.PRADO_MARINO]);

type Parte = [m: string, dx: number, dy: number, r?: number];
/** Modelo 3D de un edificio en cada era, en trozos colocados desde el centro de su huella; null = todavía sin modelo (sale con su dibujo 2D). */
export const MODELOS: Record<string, (era: number, id: number) => Parte[] | null> = {
  casa: (era, id) => (era > 1 ? null : [[id % 4 === 3 ? 'tienda' + (id % 3) : 'choza' + (id % 3), 0, 0]]),
  granja: (era, id) => (era > 1 ? null : [['granja' + (id % 2), 0, 0]]),
  aserradero: (era) => (era > 1 ? null : [['lenador', 0, 0]]),
  cantera: (era) => (era > 1 ? null : [['cantera', 0, 0]]),
  almacen: (era) => (era > 1 ? null : [['granero', -24, 0], ['fardos', 46, 0]]),
  farola: (era) => (era > 1 ? null : [['antorcha', 0, 0]]),
  // v0.99.388: el resto de la Era Tribal; cada uno es un modelo entero que se llama como el edificio
  ...Object.fromEntries(['pesqueria', 'ganaderia', 'despensa', 'mercado', 'cuartel', 'torre', 'trampa', 'foso', 'puesto', 'campo_tiro', 'establo', 'corral', 'criadero', 'domador', 'plaza', 'herbolario', 'oratorio', 'cementerio'].map((t) => [t, (era: number): Parte[] | null => (era > 1 ? null : [[t, 0, 0]])])),
};
/** tramos de muralla: poste central, brazo hacia cada vecino, puerta y torreón; empalizada en la Tribal y piedra después */
export interface Tramo { x: number; y: number; puerta?: boolean; torreon?: boolean; /** vecinos con muro: 1 sur, 2 oeste, 4 norte, 8 este */ v: number }
export const CASTILLO: Record<number, Parte[]> = { 1: [['salon', 0, -24], ['antorcha', -100, 76], ['antorcha', 100, 76]], 2: [['salon', 0, -24], ['totem', -98, 74], ['totem', 98, 74], ['antorcha', -56, 84], ['antorcha', 56, 84]], 3: [['salon', 24, -30], ['tienda0', -96, -60], ['totem', -70, 80], ['totem', 118, 80], ['antorcha', -20, 92], ['antorcha', 68, 92]] };
export const partesDe = (tipo: string, era: number, id: number): Parte[] | null => MODELOS[tipo]?.(era, id) ?? null;

export async function crearVista(lienzo: HTMLCanvasElement) {
  const motor: Motor = await crearMotor(lienzo, './mundo3d.bin'), hechos = new Map<string, { t: Trozo; f: string; cx: number; cy: number }>(), sucios = new Set<string>(), datos = new Uint8Array(128 * 128 * 4), nieb = new Uint8Array(128 * 128);
  let O: [number, number] = [1e9, 1e9], tNieb = 0, estacion = '', marcas = new Map<number, number>(), zSuave = 0;
  MP.alCambiar.f = (x, y) => { for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) sucios.add(Math.floor((x + a) / LADO) + ',' + Math.floor((y + b) / LADO)); tNieb = -1; };
  const esRampa = (x: number, y: number) => M.tipoEn(x, y) === T.ESCALERA && M.escaleraEn(x, y) > 0;
  /** altura del suelo en un punto (en las rampas, a media cuesta) */
  function altura(x: number, y: number): number { const n = M.nivelEn(x, y); if (!esRampa(x, y)) return n * ESC; const d = M.escaleraEn(x, y), u = x - Math.floor(x), v = y - Math.floor(y), f = d === 1 ? 1 - v : d === 3 ? v : d === 2 ? u : 1 - u; return (n - f) * ESC; }
  const local = (x: number, y: number): [number, number] => [(x - O[0]) * U, (y - O[1]) * U];
  const aPantalla = (x: number, y: number): [number, number] => { const [a, b] = local(x, y); return motor.aPantalla(a, b, altura(x, y)); };
  function aMundo(X: number, Y: number) { let q = { x: 0, y: 0 }; for (let n = 10; n >= 0; n--) { const [a, b] = motor.enPlano(X, Y, n * ESC); q = { x: a / U + O[0], y: b / U + O[1] }; const k = M.nivelEn(q.x, q.y); if (k === n || (k > n && n < 10)) return q; } return q; }

  function llenarMapa() { // qué suelo y qué altura tiene cada casilla de alrededor, para que la tarjeta pinte el terreno
    const R = 46; datos.fill(0); const est = String(MP.estacionMapa()); estacion = est;
    for (let j = 64 - R; j < 64 + R; j++) for (let i = 64 - R; i < 64 + R; i++) { const x = O[0] - 64 + i, y = O[1] - 64 + j, t = M.tipoEn(x, y), o = (j * 128 + i) * 4, n = M.nivelEn(x, y);
      if (M.esAgua(t)) { datos[o] = t === T.COSTA || t === T.LAGO || t === T.RIO || t === T.CASCADA ? motor.C.agua : motor.fila(MP.colorAgua(t), true); datos[o + 1] = n | 128; continue; }
      let s = M.sueloEn(x, y); if (M.esAgua(s)) s = T.ARENA; const verano = est === 'verano' || est === 'primavera'; datos[o] = HIERBA.has(s) && verano ? motor.C.hierba : s === T.ARENA ? motor.C.arena : motor.fila(MP.rgbSuelo(s, n), false); datos[o + 1] = n; datos[o + 2] = HIERBA.has(s) && est === 'primavera' ? 1 : 0; }
    motor.ponerMapa(O, [-64, -64], datos); }

  function hacer(cx: number, cy: number, eds: Ed[], era: number, cast: Castillo | null, libre: (x: number, y: number) => boolean, rin: Rincon[], mur: Tramo[], antes: Trozo | null): Trozo {
    const L: Puesto[] = [], S: Losa[] = [], F: Lamina[] = [], x0 = cx * LADO, y0 = cy * LADO, H = (LADO * U) / 2, X = (x: number) => (x - x0) * U - H, Y = (y: number) => (y - y0) * U - H;
    for (let y = y0; y < y0 + LADO; y++) { let ini = x0; for (let x = x0; x < x0 + LADO; x++) { const n = M.nivelEn(x, y), z = n * ESC, a = X(x), b = Y(y), t = M.tipoEn(x, y), ram = esRampa(x, y), corta = x + 1 >= x0 + LADO || M.nivelEn(x + 1, y) !== n || esRampa(x + 1, y);
      if (ram) { const d = M.escaleraEn(x, y), w = ESC; S.push(d === 3 ? { o: [a, b, z], u: [U, 0, 0], v: [0, U, -w], nivel: n } : d === 1 ? { o: [a, b, z - w], u: [U, 0, 0], v: [0, U, w], nivel: n } : d === 2 ? { o: [a, b, z], u: [U, 0, -w], v: [0, U, 0], nivel: n } : { o: [a, b, z - w], u: [U, 0, w], v: [0, U, 0], nivel: n }); ini = x + 1; }
      else if (corta) { S.push({ o: [X(ini), b, z], u: [(x + 1 - ini) * U, 0, 0], v: [0, U, 0], nivel: n }); ini = x + 1; }
      for (const [r, dx, dy, baja] of [[0, 0, 1, 3], [1, -1, 0, 4], [2, 0, -1, 1], [3, 1, 0, 2]]) { // paredes hacia lo que queda más bajo
        const k = M.nivelEn(x + dx, y + dy); let m = k; if (esRampa(x + dx, y + dy) && k >= n) { if (k > n || ram) continue; m = n - 1; } if (m >= n || (ram && M.escaleraEn(x, y) === baja && m >= n - 1)) continue; const s = M.sueloEn(x, y), g = VERDES.has(s) ? 'v' : 'r';
        for (let q = Math.max(m, n - 12); q < n; q++) L.push({ m: t === T.CASCADA ? 'cascada' : `pared${g}${q === n - 1 ? 1 : 0}${Math.floor(M.azar(x * 3 + dx, y * 3 + dy, 60 + q) * 3)}`, x: a + 24 + dx * 24, y: b + 24 + dy * 24, z: q * ESC, r }); }
      if (!libre(x, y)) continue; const c = MP.decoEn(x, y); if (!c) continue; const h = M.azar(x, y, 78), h2 = M.azar(x, y, 83), px = a + 24 + (h - 0.5) * 22, py = b + 24 + (h2 - 0.5) * 22;
      if (c.m) L.push({ m: c.m + Math.floor(M.azar(x, y, 84) * (c.m === 'roca' ? 2 : c.m === 'secuoya' ? 3 : 4)), x: px, y: py, z, r: Math.floor(M.azar(x, y, 85) * 4) }); else { const r = motor.lamina(c.s); if (r) { const w = Math.round(r[2] * c.e * 2), al = Math.round(r[3] * c.e * 2); F.push({ x: px, y: py, z, r, ax: w / 2, ay: al > 40 ? 3 : al / 2, w, h: al }); } } } }
    const pon = (l: Parte[], x: number, y: number, z: number, r: number, marca: number, extra: Partial<Puesto> = {}) => { for (const [m, dx, dy, rr] of l) { const [a, b] = r === 0 ? [dx, dy] : r === 1 ? [-dy, dx] : r === 2 ? [-dx, -dy] : [dy, -dx]; L.push({ m, x: X(x) + a, y: Y(y) + b, z, r: (r + (rr ?? 0)) & 3, marca, ...extra }); } };
    for (const b of eds) { const l = partesDe(b.tipo, era, b.id)!, [w, h] = HU.tam(b), marca = marcas.get(b.id) ?? 0, z = M.nivelEn(b.x, b.y) * ESC, cxE = b.x + w / 2, cyE = b.y + h / 2, r = b.rot ?? 0; if (b.obra > 0 && b.nivel === 1) { const f = Math.floor(Math.max(0, 1 - b.obra / b.obraTotal) * 8) / 8, [w0, h0] = HU.tam(b, 0); pon([[`obra${w0}${h0}`, 0, 0]], cxE, cyE, z, r, marca); if (f > 0) pon(l, cxE, cyE, z, r, marca, { corte: z + f * Math.max(...l.map((q) => motor.alto(q[0]))) }); } else pon(l, cxE, cyE, z, r, marca); }
    for (const q of rin) L.push({ m: q.clase!, x: X(q.x) + 24, y: Y(q.y) + 24, z: M.nivelEn(q.x, q.y) * ESC, r: q.s & 3 });
    for (const q of mur) { const n = era > 1 ? 'mura2' : 'mura1', p = { x: X(q.x) + 24, y: Y(q.y) + 24, z: M.nivelEn(q.x, q.y) * ESC }; if (q.puerta && !q.torreon) { L.push({ m: n + 'p', ...p, r: (q.v & 5) && !(q.v & 10) ? 1 : 0 }); continue; } L.push({ m: n + (q.torreon ? 't' : 'c'), ...p, r: 0 }); for (let r = 0; r < 4; r++) if (q.v & (1 << r)) L.push({ m: n + 'b', ...p, r }); }
    if (cast) { const tam = cast.tam ?? cast.nivel, r = rectDeCastillo(cast.x, cast.y, tam); pon(CASTILLO[tam], r.x + r.w / 2, r.y + r.h / 2, M.nivelEn(cast.x, cast.y) * ESC, 0, 249); }
    return motor.hacerTrozo(antes, [0, 0, 0], S, L, F, (((cx * 7 + cy * 13) % 15) + 15) % 15 * 1900);
  }

  /** ¿el castillo tiene ya modelo 3D? */
  const castillo3D = (c: Castillo) => c.nivel <= 3 && (c.tam ?? c.nivel) <= 3;
  /** prepara lo que se ve alrededor de (x, y): rehace como mucho unos pocos trozos por fotograma. Devuelve cuántos faltan. */
  function preparar(x: number, y: number, eds: Ed[], era: number, cast: Castillo | null, libre: (x: number, y: number) => boolean, visto: (x: number, y: number) => boolean, dt: number, firmaCalles: string, patios: Rincon[], muros: Tramo[] = []): number {
    const cx = Math.floor(x / LADO), cy = Math.floor(y / LADO), nuevo: [number, number] = [cx * LADO + LADO / 2, cy * LADO + LADO / 2], ms = performance.now(); let salto = false;
    if (nuevo[0] !== O[0] || nuevo[1] !== O[1]) { salto = Math.hypot(nuevo[0] - O[0], nuevo[1] - O[1]) > 40; O = nuevo; tNieb = -1; }
    if (tNieb < 0 || String(MP.estacionMapa()) !== estacion) { if (estacion && String(MP.estacionMapa()) !== estacion) for (const k of hechos.keys()) sucios.add(k); llenarMapa(); tNieb = 0; }
    if (ms > tNieb) { tNieb = ms + 1000; for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) nieb[j * 128 + i] = visto(O[0] - 64 + i, O[1] - 64 + j) ? 255 : 0; motor.ponerNiebla(nieb); }
    marcas = new Map(eds.map((b, n) => [b.id, 10 + (n % 238)])); const por = new Map<string, Ed[]>(); for (const b of eds) if (partesDe(b.tipo, era, b.id)) { const k = Math.floor((b.x + 1) / LADO) + ',' + Math.floor((b.y + 1) / LADO), l = por.get(k); if (l) l.push(b); else por.set(k, [b]); }
    const falta: { d: number; k: string; a: number; b: number; f: string; l: Ed[]; c: Castillo | null; p: Rincon[]; w: Tramo[] }[] = [], rin = new Map<string, Rincon[]>(); for (const q of patios) if (q.clase) { const k = Math.floor(q.x / LADO) + ',' + Math.floor(q.y / LADO), l = rin.get(k); if (l) l.push(q); else rin.set(k, [q]); }
    const mur = new Map<string, Tramo[]>(); for (const q of muros) { const k = Math.floor(q.x / LADO) + ',' + Math.floor(q.y / LADO), l = mur.get(k); if (l) l.push(q); else mur.set(k, [q]); }
    const kc = cast && castillo3D(cast) ? Math.floor(cast.x / LADO) + ',' + Math.floor(cast.y / LADO) : '';
    for (let b = cy - RADIO; b <= cy + RADIO; b++) for (let a = cx - RADIO; a <= cx + RADIO; a++) { const k = a + ',' + b, l = por.get(k) ?? [], c = k === kc ? cast : null, p = rin.get(k) ?? [], w = mur.get(k) ?? [], f = l.map((q) => [q.id, q.x, q.y, q.rot ?? 0, q.obra > 0 && q.nivel === 1 ? Math.floor((1 - q.obra / q.obraTotal) * 8) : 'x', marcas.get(q.id)].join()).join(';') + '|' + era + '|' + (c ? (c.tam ?? c.nivel) : '') + '|' + firmaCalles + p.map((q) => q.x * 7 + q.y * 3).join() + '|' + w.map((q) => q.x + '.' + q.y + '.' + q.v + (q.puerta ? 'p' : '') + (q.torreon ? 't' : '')).join(), h = hechos.get(k); if (!h || h.f !== f || sucios.has(k)) falta.push({ d: (h ? 100 : 0) + Math.hypot((a + 0.5) * LADO - x, (b + 0.5) * LADO - y), k, a, b, f, l, c, p, w }); }
    falta.sort((p, q) => p.d - q.d); let n = 0; for (const q of falta) { if (n && performance.now() - ms > (salto ? 200 : 9)) break; n++; sucios.delete(q.k); hechos.set(q.k, { t: hacer(q.a, q.b, q.l, era, q.c, libre, q.p, q.w, hechos.get(q.k)?.t ?? null), f: q.f, cx: q.a, cy: q.b }); }
    for (const [k, h] of hechos) if (Math.abs(h.cx - cx) > RADIO + 1 || Math.abs(h.cy - cy) > RADIO + 1) { motor.quitarTrozo(h.t); hechos.delete(k); } else h.t.pos = [(h.cx * LADO + LADO / 2 - O[0]) * U, (h.cy * LADO + LADO / 2 - O[1]) * U, 0];
    const z = altura(x, y) + 14; zSuave = salto ? z : zSuave + (z - zSuave) * (1 - Math.exp(-dt * 6)); const [a, b] = local(x, y); motor.cam.foco = [a, b, zSuave]; return falta.length - n;
  }
  /** edificio (id), 'castillo' o null en ese punto de la pantalla */
  const edificioEn = (X: number, Y: number): number | 'castillo' | null => { const m = motor.marcaEn(X, Y); if (m === 249) return 'castillo'; for (const [id, k] of marcas) if (k === m) return id; return null; };
  /** enseña el edificio que se va a colocar, con sus casillas en verde o rojo */
  function fantasma(q: { tipo: string; x: number; y: number; rot: number; mal: boolean; era: number } | null) { if (!q) { motor.ponExtra([]); return; } const r = HU.rectDe(q), l = partesDe(q.tipo, q.era, 0) ?? [], z = M.nivelEn(q.x, q.y) * ESC, [cx, cy] = local(q.x + r.w / 2, q.y + r.h / 2), L: Puesto[] = l.map(([m, dx, dy]) => { const [a, b] = q.rot === 0 ? [dx, dy] : q.rot === 1 ? [-dy, dx] : q.rot === 2 ? [-dx, -dy] : [dy, -dx]; return { m, x: cx + a, y: cy + b, z: z + 1, r: q.rot }; });
    for (const [x, y] of HU.casillas(q)) { const [a, b] = local(x + 0.5, y + 0.5); L.push({ m: q.mal ? 'no' : 'si', x: a, y: b, z: M.nivelEn(x, y) * ESC, r: 0 }); } motor.ponExtra(L); }
  const elegir = (s: number | 'castillo' | null) => motor.elegir(s === null ? 0 : s === 'castillo' ? 249 : marcas.get(s) ?? 0);
  const sitio = (x: number, y: number): V3 => [...local(x, y), altura(x, y)];
  const ponerCapa = (c: HTMLCanvasElement | null, x: number, y: number, w: number, h: number) => { const [a, b] = local(x, y); motor.ponerCapa(c, a, b, w * U, h * U); };
  return { motor, preparar, tieneModelo: (tipo: string, era: number) => !!partesDe(tipo, era, 0), aPantalla, aMundo, altura, sitio, edificioEn, fantasma, elegir, castillo3D, ponerCapa, medir: (W: number, H: number) => { if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; } } };
}
export type Vista = Awaited<ReturnType<typeof crearVista>>;
