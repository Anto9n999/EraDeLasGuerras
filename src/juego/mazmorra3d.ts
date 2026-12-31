/** v0.99.410: MAZMORRAS Y CUEVAS DE VERDAD. Coge el plano de siempre (mazmorras.ts y cuevas.ts: salas, pasillos, llave, jefe, cofres, criaturas)
 *  y lo convierte en un sitio del mundo por el que anda el Rey: el doble de grande, con salas de formas distintas y con sus muebles.
 *  Solo lógica: main.ts lo monta en el hueco del subsuelo (src/mundo/hueco.ts). */
import * as CU from './cuevas';
import * as MZ from './mazmorras';
import type { DefU } from './combate';
import type { Capa } from '../mundo/hueco';

/** cuántas casillas del mundo ocupa cada una del plano */
export const ESCALA = 2;
export const SUELO = 1, SALIDA = 21, AGUA = 22, LAVA = 23;
/** bioma de la Z5 (en el orden de BIOMAS_Z5) que da suelo, roca y luz a cada tema, y si es obra de alguien o gruta */
export const AMBIENTE: Record<MZ.Tema, { bioma: number; obra: boolean }> = {
  cripta: { bioma: 5, obra: true }, templo: { bioma: 11, obra: true }, forja: { bioma: 10, obra: true }, nido: { bioma: 6, obra: false }, cubil: { bioma: 18, obra: false },
  mina_perdida: { bioma: 0, obra: true }, jardin_esporas: { bioma: 1, obra: false }, catacumba_real: { bioma: 5, obra: true }, pecio_hundido: { bioma: 7, obra: true }, gruta_coral: { bioma: 2, obra: false },
  faro_maldito: { bioma: 14, obra: true }, ciudadela_caida: { bioma: 16, obra: true }, laboratorio_vapor: { bioma: 10, obra: true }, palacio_hielo: { bioma: 4, obra: true }, abismo_aurora: { bioma: 17, obra: false },
};
/** piedra, segundo color y adorno de los muebles de cada tema */
export const TINTE: Record<MZ.Tema, [string, string, string]> = {
  cripta: ['#8f8778', '#5c5648', '#d8ccb0'], templo: ['#b0a484', '#6f8a40', '#e8c040'], forja: ['#8e6a4c', '#5a3a28', '#e0a040'], nido: ['#7e5450', '#4a3034', '#f0e4c4'], cubil: ['#74606a', '#4a3a42', '#f2c230'],
  mina_perdida: ['#8a7c74', '#6a4a2c', '#ffd070'], jardin_esporas: ['#6a68a0', '#4a4878', '#8af0ff'], catacumba_real: ['#a49c8a', '#6a2a3a', '#e8c040'], pecio_hundido: ['#7a5a3a', '#4a3420', '#d8b060'], gruta_coral: ['#5d8490', '#c85a7a', '#ffc0a0'],
  faro_maldito: ['#666e9c', '#3a4060', '#ffe080'], ciudadela_caida: ['#5a4a4e', '#8a2a2a', '#d8a040'], laboratorio_vapor: ['#8a6a4a', '#5a6a6a', '#e0b040'], palacio_hielo: ['#a8d0e8', '#6a9cc0', '#ffffff'], abismo_aurora: ['#4c4474', '#2e2848', '#80ffd0'],
};
/** muebles de cada tema: los de las salas y el del fondo de la sala del jefe */
const MUEBLES: Record<MZ.Tema, { sala: string[]; jefe: string }> = {
  cripta: { sala: ['sarcofago', 'estatua', 'huesos', 'velas'], jefe: 'trono' }, templo: { sala: ['estatua', 'altar', 'columnarota', 'velas'], jefe: 'altar' }, forja: { sala: ['caldera', 'yunque', 'engranaje', 'barriles'], jefe: 'caldera' },
  nido: { sala: ['capullo', 'huesos', 'capullo'], jefe: 'capullo' }, cubil: { sala: ['oro', 'huesos', 'oro'], jefe: 'oro' },
  mina_perdida: { sala: ['vagoneta', 'barriles', 'vagoneta'], jefe: 'vagoneta' }, jardin_esporas: { sala: ['huesos', 'columnarota'], jefe: 'altar' }, catacumba_real: { sala: ['sarcofago', 'sarcofago', 'estatua', 'velas'], jefe: 'trono' },
  pecio_hundido: { sala: ['barriles', 'barriles', 'huesos'], jefe: 'oro' }, gruta_coral: { sala: ['coral', 'coral', 'huesos'], jefe: 'oro' }, faro_maldito: { sala: ['farol', 'barriles', 'columnarota'], jefe: 'farol' },
  ciudadela_caida: { sala: ['estandarte', 'estatua', 'columnarota'], jefe: 'trono' }, laboratorio_vapor: { sala: ['engranaje', 'caldera', 'yunque'], jefe: 'caldera' }, palacio_hielo: { sala: ['estatua', 'columnarota', 'altar'], jefe: 'trono' },
  abismo_aurora: { sala: ['altar', 'huesos', 'columnarota'], jefe: 'altar' },
};
/** muebles que cortan el paso: medio lado del cuadro que ocupan, en casillas (0 = solo la suya) */
export const SOLIDO: Record<string, number> = { columna: 0, columnarota: 0, sarcofago: 1, estatua: 0, altar: 0, trono: 1, caldera: 1, yunque: 0, engranaje: 0, barriles: 0, vagoneta: 1, coral: 0, farol: 0, estandarte: 0, oro: 1, capullo: 0, brasero: 0, fuente: 1, cofre: 0, /* v0.99.415: los del castillo */ mesa: 1, cama: 1, estante: 0, armero: 0, chimenea: 0, lampara: 0 };

export interface Mueble { m: string; x: number; y: number; /** cuartos de vuelta */ r: number; /** colores propios (adornos) */ t?: [string, string, string]; /** v0.99.513: clave de lo que el jugador puede mover (castillo) */ k?: string }
export interface Cosa { x: number; y: number }
export interface Puerta extends Cosa { /** casillas que cierra */ c: [number, number][]; /** corta un pasillo que va de norte a sur */ ns: boolean }
export interface Bicho3 extends Cosa { tipo: string; mult: number; jefe?: boolean }
export interface Lugar { /** v0.99.530 (H107): parte del oro que hay en los cofres (menos de 1: vaciada hace poco) */ parteOro?: number; /** v0.99.531 (H110): y parte de la experiencia */ parteXp?: { jefe: number; bichos: number };
  clase: 'mazmorra' | 'cueva' | 'castillo'; clave: string; nombre: string; capa: Capa; tinte: [string, string, string]; ini: Cosa; salida: Cosa; muebles: Mueble[]; cofres: Cosa[]; menas: (Cosa & { mineral: string })[];
  llave: Cosa | null; puertas: Puerta[]; pinchos: [number, number][]; fuentes: Cosa[]; bichos: Bicho3[]; /** sala del jefe */ jefe: { x: number; y: number; w: number; h: number } | null; nivel: number; mult: number; /** defensa de una mina: hay que echar a todas */ defensa?: boolean;
  /** v0.99.415: sitios del castillo donde el Rey puede hacer algo */ puntos?: { x: number; y: number; r: number; id: string; texto: string }[];
}
function rng(sem: number) { let a = sem >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const VEC: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/** casillas a las que se llega andando desde un sitio */
export function alcanza(t: Uint8Array, w: number, desde: Cosa, tapa?: Set<number>): Uint8Array {
  const v = new Uint8Array(t.length), k0 = Math.floor(desde.y) * w + Math.floor(desde.x), cola = [k0], pasa = (k: number) => (t[k] === SUELO || t[k] === SALIDA) && !tapa?.has(k); if (!pasa(k0)) return v; v[k0] = 1;
  while (cola.length) { const k = cola.pop()!; for (const d of [1, -1, w, -w]) if (!v[k + d] && pasa(k + d)) { v[k + d] = 1; cola.push(k + d); } } return v; }
export const casillasDe = (q: Mueble): [number, number][] => { const n = SOLIDO[q.m]; if (n === undefined) return []; const o: [number, number][] = [], x = Math.floor(q.x), y = Math.floor(q.y); if (!n) return [[x, y]]; const an = q.m === 'sarcofago' || q.m === 'vagoneta' || q.m === 'mesa', a = an && q.r & 1 ? 1 : 2, b = an ? 3 - a : 2; for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) o.push([Math.round(q.x - a / 2) + i, Math.round(q.y - b / 2) + j]); return o; };

/** el suelo de casillas del plano, al doble */
function ampliar(m: CU.MapaCueva): { w: number; h: number; t: Uint8Array } {
  const w = m.w * ESCALA, h = m.h * ESCALA, t = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = m.t[(y >> 1) * m.w + (x >> 1)]; t[y * w + x] = c === CU.Pared || c === MZ.Antorcha || c === CU.Mena || c === CU.Salida ? 0 : c === CU.Lava ? LAVA : c === CU.Agua ? AGUA : SUELO; }
  return { w, h, t };
}
/** Una mazmorra lista para montarla en el mundo. Siempre sale igual con la misma mazmorra y nivel. */
export function deMazmorra(z: MZ.Mazmorra, nivel: number): Lugar {
  const p = MZ.generar(z, nivel), { w, h, t } = ampliar(p), r = rng(z.semilla + nivel * 131 + 7), amb = AMBIENTE[z.tema], tm = MZ.TEMAS[z.tema], mue = MUEBLES[z.tema], ini = { x: p.ini.x * 2, y: p.ini.y * 2 };
  const salas = p.salas.map((s) => ({ x: s.x * 2, y: s.y * 2, w: s.w * 2, h: s.h * 2 })), sj = salas[p.jefeSala], sl = salas[p.llaveSala], ent = salas.findIndex((s) => ini.x >= s.x && ini.x < s.x + s.w && ini.y >= s.y && ini.y < s.y + s.h), K = (x: number, y: number) => Math.floor(y) * w + Math.floor(x);
  const centros = () => { const v = alcanza(t, w, ini); return salas.every((s) => v[K(s.x + s.w / 2, s.y + s.h / 2)]); };
  // la escalera de salida: un hueco en la pared de la izquierda de la sala de entrada
  const sx = Math.floor(ini.x) - 2, sy = Math.floor(ini.y); for (let j = -1; j <= 0; j++) for (let i = 0; i < 2; i++) t[(sy + j) * w + sx - i + 1] = SALIDA; const salida = { x: sx + 1, y: sy };
  // cada sala, de una forma: redonda, ochavada, en cruz, con foso en medio…; si algo se queda sin paso, se deja como estaba
  const formas = salas.map((s, n) => {
    const f = n === ent ? 1 : n === p.jefeSala ? (r() < 0.5 ? 0 : 1) : Math.floor(r() * 6), copia = t.slice(), cx = s.x + s.w / 2, cy = s.y + s.h / 2;
    for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) { const a = Math.abs(x + 0.5 - cx) / (s.w / 2), b = Math.abs(y + 0.5 - cy) / (s.h / 2), k = y * w + x; let fuera = false;
      if (f === 0) fuera = a * a + b * b > 1.08; else if (f === 1) fuera = a + b > 1.62; else if (f === 2) fuera = a > 0.56 && b > 0.52; else if (f === 3 && a < 0.34 && b < 0.34) t[k] = amb.bioma === 18 || amb.bioma === 16 || amb.bioma === 10 ? LAVA : AGUA;
      if (fuera && t[k] === SUELO) t[k] = 0; }
    if (!centros() && f !== 3) { t.set(copia); return -1; } if (f === 3) { const v = alcanza(t, w, ini); let suelo = 0, llega = 0; for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) if (t[y * w + x] === SUELO) { suelo++; llega += v[y * w + x]; } const otras = salas.every((q, i) => { if (i === n) return true; for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) if (v[y * w + x]) return true; return false; }); if (llega < suelo || !otras || n === p.llaveSala) { t.set(copia); return -1; } } return f; });
  // las grutas naturales no tienen paredes rectas: se les muerden los bordes
  if (!amb.obra) for (let v = 0; v < 2; v++) { const c = t.slice(); for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) if (!c[y * w + x]) { let n = 0; for (const [i, j] of VEC) if (c[(y + j) * w + x + i] === SUELO) n++; const cerca = Math.abs(x - sx) < 4 && Math.abs(y - sy) < 5, jj = x >= sj.x - 4 && x <= sj.x + sj.w + 3 && y >= sj.y - 4 && y <= sj.y + sj.h + 3; if (n && !cerca && !jj && r() < 0.2 + n * 0.12) t[y * w + x] = SUELO; } }
  // puertas de la sala del jefe: las casillas de su borde que son paso, juntas de una en una
  const puertas: Puerta[] = [], visto = new Set<number>();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, es = (q: number) => p.t[((q / w) >> 1) * p.w + ((q % w) >> 1)] === MZ.Puerta; if (visto.has(k) || !es(k)) continue; const l: [number, number][] = [], cola = [k]; visto.add(k); while (cola.length) { const q = cola.pop()!; l.push([q % w, Math.floor(q / w)]); t[q] = SUELO; for (const d of [1, -1, w, -w]) if (!visto.has(q + d) && es(q + d)) { visto.add(q + d); cola.push(q + d); } }
    const xs = l.map((q) => q[0]), ys = l.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), ns = y1 < sj.y || y0 >= sj.y + sj.h; puertas.push({ x: (x0 + x1 + 1) / 2, y: (y0 + y1 + 1) / 2, c: l, ns }); }
  const cerradas = new Set(puertas.flatMap((q) => q.c.map(([x, y]) => y * w + x)));
  // muebles: se prueba cada uno y, si corta el camino a algo, no se pone
  const muebles: Mueble[] = [], ocupa = new Set<number>(), reserva = new Set<number>(), luz: Capa['luz'] = new Map();
  const alumbra = (x: number, y: number, v: number, frio = 0) => luz.set(Math.floor(y) * w + Math.floor(x), [v, frio]);
  const pared = (x: number, y: number) => VEC.findIndex(([i, j]) => !t[(y + j) * w + x + i]);
  const pasillo = (s: { x: number; y: number; w: number; h: number }, x: number, y: number) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = x + i, b = y + j; if ((a < s.x || b < s.y || a >= s.x + s.w || b >= s.y + s.h) && t[b * w + a]) return true; } return false; };
  const total = () => { const v = alcanza(t, w, ini, ocupa); let n = 0; for (const q of v) n += q; return n; };
  const libre = (c: [number, number][]) => c.every(([x, y]) => t[y * w + x] === SUELO && !ocupa.has(y * w + x) && !reserva.has(y * w + x) && !cerradas.has(y * w + x) && Math.hypot(x - ini.x, y - ini.y) > 3.5);
  const poner = (m: string, x: number, y: number, rr = 0): boolean => { const q = { m, x, y, r: rr }, c = casillasDe(q); if (!libre(c.length ? c : [[Math.floor(x), Math.floor(y)]])) return false; if (c.length) { const a = total(); for (const [i, j] of c) ocupa.add(j * w + i); if (total() < a - c.length) { for (const [i, j] of c) ocupa.delete(j * w + i); return false; } } muebles.push(q); return true; };
  // la llave, en su pedestal, y los cofres junto a una pared
  const v0 = alcanza(t, w, ini), cercano = (x: number, y: number, vale: (a: number, b: number) => boolean): Cosa | null => { let m: Cosa | null = null, d = 1e9; for (let b = Math.max(1, Math.floor(y) - 12); b < Math.min(h - 1, y + 12); b++) for (let a = Math.max(1, Math.floor(x) - 12); a < Math.min(w - 1, x + 12); a++) { const q = Math.hypot(a + 0.5 - x, b + 0.5 - y); if (q < d && t[b * w + a] === SUELO && v0[b * w + a] && !cerradas.has(b * w + a) && !reserva.has(b * w + a) && vale(a, b)) { d = q; m = { x: a + 0.5, y: b + 0.5 }; } } return m; };
  const llave = cercano(sl.x + sl.w / 2, sl.y + sl.h / 2, () => true); if (llave) { for (const [i, j] of [[0, 0], ...VEC]) reserva.add(K(llave.x + i, llave.y + j)); alumbra(llave.x, llave.y, 0.7); }
  const trono = { x: Math.round(sj.x + sj.w / 2), y: Math.round(sj.y + sj.h / 2) }; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) reserva.add(K(trono.x + i, trono.y + j)); // ahí duerme el jefe
  const cofres: Cosa[] = []; for (const k of p.tesoros) { const x = (k % p.w) * 2 + 1, y = Math.floor(k / p.w) * 2 + 1, s = salas.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h), c = cercano(x, y, (a, b) => pared(a, b) >= 0 && (!s || !pasillo(s, a, b)) && VEC.filter(([i, j]) => t[(b + j) * w + a + i] === SUELO).length >= 2); if (!c) continue; cofres.push(c); reserva.add(K(c.x, c.y)); ocupa.add(K(c.x, c.y)); }
  salas.forEach((s, n) => {
    const cx = s.x + s.w / 2, cy = s.y + s.h / 2, jefe = n === p.jefeSala, grande = s.w >= 14 && s.h >= 12;
    if (jefe) { // el sitio del jefe, contra la pared del fondo
      for (let y = s.y; y < cy - 3; y++) if (poner(mue.jefe, Math.round(cx), y + 1.5 - (SOLIDO[mue.jefe] ? 0.5 : 0), 0)) break; }
    if (amb.obra ? jefe || (grande && r() < 0.6) : jefe && grande) { // dos filas de columnas
      const paso = 4, y0 = s.h >= 14 ? 3 : 2; for (let x = s.x + 2; x < s.x + s.w - 1; x += paso) for (const y of [s.y + y0, s.y + s.h - 1 - y0]) if (!pasillo(s, x, y)) poner(amb.obra ? (r() < 0.2 ? 'columnarota' : 'columna') : 'columnarota', x + 0.5, y + 0.5); }
    // fuego junto a las paredes
    let fuegos = 0; for (let k = 0; k < 90 && fuegos < (jefe ? 7 : n === ent ? 4 : 3 + (s.w * s.h > 180 ? 1 : 0)); k++) { const x = s.x + Math.floor(r() * s.w), y = s.y + Math.floor(r() * s.h), q = pared(x, y); if (q < 0 || pasillo(s, x, y) || muebles.some((o) => o.m === 'brasero' && Math.hypot(o.x - x, o.y - y) < 5)) continue; if (poner('brasero', x + 0.5, y + 0.5, 0)) { fuegos++; alumbra(x, y, 0.9); } }
    if (n === ent) return;
    // muebles del tema
    const cnt = jefe ? 3 : 2 + Math.floor(r() * 3); for (let k = 0, hechos = 0; k < 30 && hechos < cnt; k++) { const m = mue.sala[Math.floor(r() * mue.sala.length)], g = SOLIDO[m] === 1, x = s.x + 1 + Math.floor(r() * (s.w - 2)), y = s.y + 1 + Math.floor(r() * (s.h - 2)); if (pasillo(s, x, y) || (Math.abs(x - cx) < 2.5 && Math.abs(y - cy) < 2.5)) continue; if (poner(m, x + (g ? 0 : 0.5), y + (g ? 0 : 0.5), m === 'sarcofago' || m === 'vagoneta' ? Math.floor(r() * 2) : 0)) { hechos++; if (m === 'velas' || m === 'farol') alumbra(x, y, 0.6); if (m === 'coral') alumbra(x, y, 0, 0.5); if (m === 'caldera') alumbra(x, y, 0.5); } } });
  // una fuente que cura, a medio camino: en una sala que no sea ni la entrada ni la del jefe
  const fuentes: Cosa[] = []; { const l = salas.map((_, i) => i).filter((i) => i !== ent && i !== p.jefeSala && i !== p.llaveSala && formas[i] !== 3); for (let k = 0; k < l.length && fuentes.length < 1 + Math.floor(salas.length / 14); k++) { const s = salas[l[Math.floor(r() * l.length)]], x = Math.round(s.x + s.w / 2), y = Math.round(s.y + s.h / 2); if (!fuentes.some((f) => f.x === x && f.y === y) && poner('fuente', x, y)) { fuentes.push({ x, y }); alumbra(x, y, 0, 0.9); } } }
  // pinchos: los del plano que han quedado sobre suelo libre (y nunca al salir de una puerta)
  const pinchos: [number, number][] = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p.t[(y >> 1) * p.w + (x >> 1)] === MZ.Pinchos && t[y * w + x] === SUELO && !ocupa.has(y * w + x) && !reserva.has(y * w + x)) pinchos.push([x, y]);
  // criaturas: donde decía el plano, o en el suelo libre más cercano
  const pin = new Set(pinchos.map(([x, y]) => y * w + x)), bichos: Bicho3[] = []; for (const b of p.bichos) { const jefe = b.id === p.jefeId, c = jefe ? { x: trono.x, y: trono.y } : cercano(b.x * 2, b.y * 2, (a, q) => !ocupa.has(q * w + a) && !pin.has(q * w + a) && !(a >= sj.x - 2 && a < sj.x + sj.w + 2 && q >= sj.y - 2 && q < sj.y + sj.h + 2) && Math.hypot(a - ini.x, q - ini.y) > 8); if (c) { bichos.push({ tipo: b.tipo, x: c.x, y: c.y, mult: p.mult, jefe }); if (!jefe) reserva.add(K(c.x, c.y)); } }
  alumbra(salida.x, salida.y, 0.5);
  return { clase: 'mazmorra', clave: z.clave, nombre: tm.nombre, capa: { w, h, t, bioma: amb.bioma, obra: amb.obra, piso: z.tema === 'pecio_hundido' ? 24 : z.tema === 'laboratorio_vapor' || z.tema === 'forja' ? 25 : 21, luz }, tinte: TINTE[z.tema], ini, salida, muebles, cofres, menas: [], llave, puertas, pinchos, fuentes, bichos, jefe: sj, nivel, mult: p.mult };
}
/** qué bioma de roca tiene una cueva según lo honda que sea */
const BIOMA_CUEVA = [0, 0, 1, 12, 2, 16];
/** Una cueva de las de siempre (con sus vetas para picar), al doble y con sus bichos. */
export const deCueva = (c: CU.Cueva, faltan: string[] = []): Lugar => dePlano(CU.generar(c, faltan), c);
/** La galería de una mina atacada (la misma pelea de siempre, en su sitio). */
export const deDefensa = (a: CU.Amenaza[], prof: number, semilla: number): Lugar => ({ ...dePlano(CU.arena(a, prof, semilla), { clave: 'defensa', x: 0, y: 0, prof, semilla }), nombre: 'Mina atacada', defensa: true });
function dePlano(p: CU.MapaCueva, c: CU.Cueva): Lugar {
  const { w, h, t } = ampliar(p), r = rng(c.semilla + 17), ini = { x: p.ini.x * 2, y: p.ini.y * 2 }, luz: Capa['luz'] = new Map(), muebles: Mueble[] = [];
  const sx = Math.floor(ini.x) - 3, sy = Math.floor(ini.y); for (let j = -1; j <= 0; j++) for (let i = 0; i < 2; i++) t[(sy + j) * w + sx + i] = SALIDA; const salida = { x: sx + 1, y: sy }; luz.set(sy * w + sx + 1, [0.5, 0]);
  for (let v = 0; v < 2; v++) { const q = t.slice(); for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { let n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!q[(y + j) * w + x + i]) n++; if (q[y * w + x] && q[y * w + x] < SALIDA && n >= 6) t[y * w + x] = 0; else if (!q[y * w + x] && n <= 3) t[y * w + x] = SUELO; } }
  const v0 = alcanza(t, w, ini), cerca = (x: number, y: number, R: number, vale: (a: number, b: number) => boolean) => { let m: Cosa | null = null, d = R; for (let b = Math.max(1, Math.floor(y - R)); b < Math.min(h - 1, y + R); b++) for (let a = Math.max(1, Math.floor(x - R)); a < Math.min(w - 1, x + R); a++) { const q = Math.hypot(a + 0.5 - x, b + 0.5 - y); if (q < d && v0[b * w + a] && t[b * w + a] === SUELO && vale(a, b)) { d = q; m = { x: a + 0.5, y: b + 0.5 }; } } return m as Cosa | null; };
  const menas: Lugar['menas'] = []; for (const [k, mineral] of Object.entries(p.mena)) { const q = cerca((+k % p.w) * 2 + 1, Math.floor(+k / p.w) * 2 + 1, 4, (a, b) => !menas.some((o) => Math.hypot(o.x - a - 0.5, o.y - b - 0.5) < 1.5) && Math.hypot(a - ini.x, b - ini.y) > 3); if (q) menas.push({ ...q, mineral }); }
  const usado = (a: number, b: number) => menas.some((o) => Math.floor(o.x) === a && Math.floor(o.y) === b), bichos: Bicho3[] = [];
  for (const b of p.bichos) { const q = cerca(b.x * 2, b.y * 2, 6, (a, c2) => !usado(a, c2) && Math.hypot(a - ini.x, c2 - ini.y) > 10); if (q) bichos.push({ tipo: b.tipo, ...q, mult: 1 + p.prof * 0.1 }); }
  for (let k = 0; k < 60 && muebles.length < 8 + c.prof * 3; k++) { const x = 4 + Math.floor(r() * (w - 8)), y = 4 + Math.floor(r() * (h - 8)); if (v0[y * w + x] && t[y * w + x] === SUELO && !usado(x, y) && !muebles.some((o) => Math.hypot(o.x - x, o.y - y) < 9) && Math.hypot(x - ini.x, y - ini.y) > 4) { muebles.push({ m: r() < 0.25 ? 'huesos' : 'farolmina', x: x + 0.5, y: y + 0.5, r: 0 }); luz.set(y * w + x, [0.8, 0]); } }
  return { clase: 'cueva', clave: c.clave, nombre: 'Cueva', capa: { w, h, t, bioma: BIOMA_CUEVA[Math.min(5, c.prof)], obra: false, luz }, tinte: ['#8a7c74', '#6a4a2c', '#ffd070'], ini, salida, muebles, cofres: [], menas, llave: null, puertas: [], pinchos: [], fuentes: [], bichos, jefe: null, nivel: c.prof, mult: 1 };
}

// ---------------- las criaturas, como soldados del combate de siempre ----------------
export const PREFIJO = 'mz_';
/** qué tamaño tiene una criatura respecto a su dibujo */
export const tamano = (c: CU.Criatura) => (c.vida > 300 ? 1.6 : c.vida > 120 ? 1.45 : c.vida < 15 ? 0.7 : 1);
/** Ficha de combate de cada criatura de cueva y de mazmorra (`flota` = se dibuja en el aire, pero no atraviesa paredes). */
export function fichas(): Record<string, DefU> {
  const o: Record<string, DefU> = {};
  for (const c of Object.values(CU.CRIATURAS)) { const lejos = c.conducta === 'escupe', jefe = c.vida > 300; o[PREFIJO + c.id] = { nombre: c.nombre, desc: c.desc, vida: Math.round(c.vida * (jefe ? 1.1 : 0.9)), ataque: Math.max(2, Math.round(c.dano * (jefe ? 0.6 : 0.7))), alcance: lejos ? 5 : jefe ? 1.9 : c.vida > 120 ? 1.5 : 1.1, vel: Math.min(5.4, c.vel * 1.55), cd: jefe ? 1.5 : lejos ? 1.9 : 1.2, distancia: lejos || undefined, flota: c.conducta === 'vuela' || c.forma === 'fantasma' || c.forma === 'ojo' || undefined }; }
  return o;
}
/** ¿se ve un punto desde otro? (ninguna pared en medio) */
export function seVe(cap: Capa, ax: number, ay: number, bx: number, by: number, cierra?: (x: number, y: number) => boolean): boolean { const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2); for (let k = 1; k < n; k++) { const x = Math.floor(ax + ((bx - ax) * k) / n), y = Math.floor(ay + ((by - ay) * k) / n); if (x === Math.floor(bx) && y === Math.floor(by)) break; if (!cap.t[y * cap.w + x] || cierra?.(x, y)) return false; } return true; }
