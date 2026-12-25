// MUESTRA (estética isométrica): generador de casas. Con una semilla y unas pocas opciones monta la casa entera; cualquiera se ve por sus 4 lados.
import { racimoDe } from './follaje';
import { Escena, azar, liso, type Punto, type Tinta, type V3 } from './modelo';

// paletas cortas, de sombra (tira a violeta) a luz (tira a crema)
export const P = {
  roja: ['#3d1530', '#6b1d35', '#972a36', '#bf3f38', '#dd5d42', '#f08a5c', '#ffc08a'], azul: ['#17184a', '#222c70', '#2b479c', '#3a6bc6', '#5792e4', '#86bdf6', '#c4e6ff'], parda: ['#2c1730', '#4c2536', '#70373c', '#945040', '#b46f4c', '#d2966a', '#efc79a'], verde: ['#12283c', '#18444a', '#21675a', '#348c66', '#59b078', '#90d194', '#cdeebb'],
  cal: ['#54496c', '#7f6f88', '#ac9a9f', '#d2c0b0', '#eadcc2', '#f8efd8', '#fffbee'], ocre: ['#54365a', '#80525e', '#ad7760', '#d09f6e', '#e8c186', '#f6dca6', '#fff2cc'],
  madera: ['#26152a', '#40222f', '#613634', '#84503d', '#a87049', '#cb965f', '#ecc58c'], clara: ['#3c2434', '#66403c', '#906044', '#b98650', '#d9ab66', '#f0cf8c', '#fff0be'],
  piedra: ['#2b2947', '#454263', '#66627e', '#8b8796', '#b0aba9', '#d2ccc0', '#f0eadb'], hierba: ['#123640', '#1a5144', '#2a7446', '#46984a', '#70b850', '#a2d65e', '#d8f084'], hoja: ['#0f2c3c', '#164a42', '#216b46', '#38904a', '#62b350', '#9ad460', '#d4ee88'],
  vidrio: ['#161c46', '#223a74', '#3464a4', '#5596cc', '#8cc8e8', '#c8ecf6', '#ffffff'], metal: ['#1e1c34', '#34344e', '#50526c', '#747890', '#a0a6b4', '#ccd2d6', '#ffffff'], humo: ['#8d88a4', '#a9a5ba', '#c4c1ce', '#dad8de', '#ebeaea', '#f8f6f2', '#ffffff'],
  arena: ['#5a4458', '#8a6a68', '#b8926e', '#dcb87c', '#f0d494', '#fae6b0', '#fff6d4'], agua: ['#142a68', '#1a4090', '#2060b8', '#2a84d8', '#46a8ec', '#7cd0f6', '#d8f6ff'], pino: ['#0e2240', '#12384c', '#175254', '#1f6e58', '#35905c', '#5cb466', '#9cd878'],
  paja: ['#3a2236', '#5e3a3a', '#8a5f3c', '#b48a48', '#d6b05c', '#eed488', '#fff2c4'], cuero: ['#34182c', '#5a2c34', '#84493c', '#ac6c4a', '#cc9262', '#e6b886', '#f8dcb4'], barro: ['#3e2234', '#64383c', '#8c5644', '#b07a56', '#cc9c70', '#e2bc90', '#f4dcb8'], hueso: ['#4c405c', '#7a6c7c', '#a89a94', '#d0c4ac', '#ebe2c8', '#f8f3e0', '#fffdf4'],
  flor: ['#6a1a48', '#9a2850', '#d03c5c', '#f0607a', '#ff94a0', '#ffc4c4', '#fff0ea'], oro: ['#5a2c30', '#94522c', '#cc8428', '#f0b434', '#ffd860', '#fff0a0', '#ffffe0'],
  // Era del Vapor
  cobre: ['#34182a', '#642c30', '#964634', '#c0683e', '#e0925a', '#f4be86', '#ffe6bc'], patina: ['#12303c', '#1d4c50', '#2e6f68', '#489884', '#74bda0', '#a6dcc0', '#dcf6e4'], pizarra: ['#1c1d38', '#2d3252', '#434c70', '#5d6a8e', '#8090b0', '#a9b8d0', '#d8e2ee'],
  ladrillo: ['#351a2c', '#5c2a34', '#87403c', '#ac5a48', '#c87a5c', '#e0a07c', '#f4ccaa'], laton: ['#3e2222', '#6e421f', '#a06a28', '#cc983a', '#ecc460', '#fbe69a', '#fffbe0'],
  // Era Industrial
  hormigon: ['#34304a', '#565064', '#7a7480', '#a09a9a', '#c2bab0', '#dcd4c4', '#f4eee0'], oxido: ['#2c1428', '#54202e', '#7e2f30', '#a44534', '#c4633e', '#de8a58', '#f6be8c'], asfalto: ['#17162c', '#26263e', '#383a52', '#4e5268', '#6a6e82', '#8c909e', '#b8bcc4'],
  botella: ['#0c1f30', '#123644', '#1c5050', '#2c6c5a', '#48896a', '#76ab84', '#b4d4a8'],
  // Era del Éter
  marfil: ['#3a3a5c', '#686c90', '#989ebc', '#bcc4d8', '#d8dee8', '#eef0f2', '#ffffff'], zafiro: ['#101440', '#1c2a6c', '#2a489c', '#3c6cc8', '#5c96e4', '#92c4f4', '#d4ecfc'], amatista: ['#22103c', '#40206a', '#643498', '#8a50be', '#ae7cda', '#d0aeee', '#f0dcfc'],
  turquesa: ['#082c40', '#0c4c5c', '#14747c', '#249c9c', '#4cc4b8', '#90e4d4', '#d8fcf0'], eter: ['#0c3c6c', '#1468a0', '#1c98d0', '#34c4f0', '#70e4fc', '#b4f8ff', '#f0ffff'],
  // Era Polar
  azulina: ['#1c2440', '#2f4060', '#44607e', '#5e7e9e', '#7e9eba', '#a6c0d4', '#d6e6f0'], plata: ['#2c3448', '#566278', '#8494a8', '#aebccc', '#d0dce8', '#eaf2fa', '#ffffff'],
};
/** en la Industrial (4) los colores del Vapor se cambian por hormigón, óxido, asfalto y verde botella (ver `enEpoca` en vapor.ts) */
export const INDUSTRIA = new Map([[P.cobre, P.oxido], [P.pizarra, P.asfalto], [P.patina, P.botella], [P.laton, P.metal], [P.piedra, P.hormigon]]);
/** en la del Éter (5): mármol claro y tejados de cristal de colores, con el latón pulido */
export const ETER = new Map([[P.cobre, P.amatista], [P.oxido, P.amatista], [P.pizarra, P.zafiro], [P.asfalto, P.zafiro], [P.patina, P.turquesa], [P.botella, P.turquesa], [P.piedra, P.marfil], [P.hormigon, P.marfil], [P.ladrillo, P.cal]]);
/** en la Polar (6): piedra azul, pizarra oscura y plata, sin nieve (pedido del usuario) */
export const POLAR = new Map([[P.cobre, P.zafiro], [P.oxido, P.zafiro], [P.asfalto, P.pizarra], [P.patina, P.botella], [P.turquesa, P.botella], [P.piedra, P.azulina], [P.hormigon, P.azulina], [P.ladrillo, P.azulina], [P.marfil, P.azulina], [P.cal, P.marfil], [P.ocre, P.marfil], [P.laton, P.plata]]);
/** era que se está modelando: con 3 (Vapor) los mismos edificios salen con chapa, ladrillo y hierro. Se lee al montar el modelo. */
export const EPOCA = { n: 2 };
const CHAPAS = new Map([[P.roja, P.cobre], [P.azul, P.pizarra], [P.parda, P.pizarra], [P.verde, P.patina]]);
export const tejado = (m: string[]) => (EPOCA.n === 4 && m === P.parda ? P.patina : EPOCA.n >= 3 ? CHAPAS.get(m) ?? m : m); // en la Industrial, lo pardo va de cobre verde para no repetir la pizarra del Vapor
/** chapa de metal en bandas verticales con junta levantada y remaches */
const uralita = (m: string[], s: number): Tinta => { const luz = m !== P.metal && m !== P.vidrio; return (u, v) => { const k = Math.floor(u / 13), r = Math.floor(v / 21), f = u % 4; if (luz && v > 7 && v < 25 && k % 4 === 2) return (u % 13 < 1.2 || u % 13 > 11.6 || v < 8.4 || v > 23.6 ? { m: P.metal, t: 0.8 } : { m: P.vidrio, t: Math.floor(v / 6) & 1 ? 4 : 3.2, fijo: true }); return { m, t: (f < 1 ? -0.9 : f < 2 ? 0.7 : 0) + (v % 21 < 1 ? -1 : 0) + (azar(k, r, s) - 0.5) * 0.6 + (azar(u / 5, v / 9, s + 4) > 0.9 ? -0.7 : 0) }; }; };
export const chapa = (m: string[], s: number): Tinta => (EPOCA.n === 6 ? lajas(m, s) : EPOCA.n === 5 ? cristal(m, s) : EPOCA.n === 4 ? uralita(m, s) : plancha(m, s));
/** tejado de cristal en rombos con nervios de latón; algún rombo brilla */
const cristal = (m: string[], s: number): Tinta => (u, v) => { if (u % 36 < 1.6) return { m: P.laton, t: 0.8 }; const a = (u + v) / 11, b = (u - v) / 11 + 400, f = a - Math.floor(a), g = b - Math.floor(b), k = azar(Math.floor(a), Math.floor(b), s); return f < 0.12 || g < 0.12 ? { m, t: 1.3 } : k > 0.94 ? { m: P.eter, t: 4 + f, fijo: true } : { m, t: (k - 0.5) * 1.1 + (f + g > 1.25 ? -0.6 : f + g < 0.7 ? 0.6 : 0) }; };
/** lajas de pizarra al tresbolillo, con una hilada de plata cada tanto */
const lajas = (m: string[], s: number): Tinta => (u, v) => { const r = Math.floor(v / 7), f = v % 7, d = u + (r & 1) * 5, k = Math.floor(d / 10), g = d % 10, q = azar(k, r, s); if (r % 6 === 5 && f > 1.6 && f < 3.6) return { m: P.plata, t: -1 }; return f > 5.8 ? { m, t: -1.9 } : g < 1 ? { m, t: -1.3 } : { m, t: -0.7 + (q - 0.5) * 1.3 + (f < 1.4 ? 0.9 : 0) }; };
const plancha = (m: string[], s: number): Tinta => (u, v) => { const k = Math.floor(u / 9), f = u - k * 9, r = Math.floor((v + azar(k, 1, s) * 26) / 26), g = v + azar(k, 1, s) * 26 - r * 26; if (f < 1.1) return { m, t: 1.1 }; if (f < 2.1) return { m, t: -1.3 }; if (g < 1) return { m, t: -1.2 }; if (g > 2 && g < 3.2 && (f < 4 || f > 7.4)) return { m, t: 1.5 }; return { m, t: (azar(k, r, s) - 0.5) * 0.9 + (azar(u >> 1, v / 5, s + 3) > 0.9 ? -0.5 : 0) }; };
export type Tejado = 'roja' | 'azul' | 'parda' | 'verde';
export interface OpcionesCasa { semilla?: number; tejado?: Tejado; pared?: 'cal' | 'ocre'; plantas?: 1 | 2; ancho?: number; largo?: number; ala?: boolean; entramado?: boolean; buhardilla?: boolean; parcela?: boolean; humo?: boolean }
export const mod = (a: number, b: number) => ((a % b) + b) % b;

// ---------------- Texturas ----------------
/** tejas curvas en hileras, cada una con su tono; alguna suelta, alguna con musgo */
export const tejas = (m0: string[], s: number): Tinta => { const m = tejado(m0); return EPOCA.n >= 3 ? chapa(m, s) : teja(m, s); };
const teja = (m: string[], s: number): Tinta => (u, v) => {
  const A = 7, B = 6; let r = Math.floor(v / A), f = v - r * A, d = mod(u + (r % 2) * (B / 2), B) - B / 2; const lim = A - 0.6 - (d * d) / 4.2; let bajo = false;
  if (f > lim) { bajo = true; r++; f -= A; d = mod(u + mod(r, 2) * (B / 2), B) - B / 2; }
  const c = Math.floor((u + mod(r, 2) * (B / 2)) / B), q = azar(c, r, s), tono = q < 0.1 ? -0.8 : q > 0.88 ? 0.8 : (q - 0.5) * 0.7, gr = azar(c, r, s + 9) > 0.965;
  if (bajo) return { m, t: -1.9 + tono * 0.4 };
  return { m: gr ? P.parda : m, t: tono + (f > lim - 1.3 ? 0.95 : f < 1.2 ? -0.75 : 0) + (d > 2 ? -0.5 : d < -1.4 && f > 2 ? 0.3 : 0) };
};
/** piedras de tamaños distintos, con junta */
/** muro de hormigón en grandes paños, con las marcas del encofrado */
const hormigon = (s: number): Tinta => (u, v) => { const a = u % 24, b = v % 17, k = azar(u / 24, v / 17, s); if (a < 1 || b < 1) return { m: P.hormigon, t: -1 }; if ((a < 5 || a > 20) && a > 3 && a < 22 && (Math.abs(b - 4) < 0.8 || Math.abs(b - 13) < 0.8)) return { m: P.hormigon, t: -1.2 }; return { m: P.hormigon, t: (k - 0.5) * 0.7 + (azar(u >> 1, v / 7, s + 2) > 0.88 ? -0.5 : 0) + (b < 2 ? 0.5 : 0) }; };
export const silleria = (m: string[], s: number, alto = 6, junta = -1.7): Tinta => (EPOCA.n === 4 && m === P.piedra ? hormigon(s) : EPOCA.n === 5 && (m === P.piedra || m === P.ladrillo || m === P.cal) ? marmol(m, s) : EPOCA.n === 6 && (m === P.piedra || m === P.ladrillo) ? glaciar(s) : sillar(m, s, alto, junta));
/** bloques grandes de piedra azul; algunos llevan una runa que brilla */
const glaciar = (s: number): Tinta => (u, v) => { const r = Math.floor(v / 11), f = v % 11, d = u + azar(r, 4, s) * 18, k = Math.floor(d / 18), g = d % 18, q = azar(k, r, s); if (f < 1 || g < 1) return { m: P.azulina, t: -1.8 }; if (q > 0.95 && f > 3 && f < 9 && (Math.abs(g - 8) < 0.8 || (Math.abs(g - 8) < 3 && Math.abs(f - 4 - Math.abs(g - 8) * 0.8) < 0.8))) return { m: P.eter, t: 4.6, fijo: true }; return { m: P.azulina, t: (q - 0.5) * 1.4 + (f < 2.2 ? 0.8 : f > 9.6 ? -0.5 : 0) + (azar(u >> 1, v >> 1, s) > 0.9 ? -0.5 : 0) }; };
/** mármol pulido en piezas grandes, con vetas y una hilada de latón de vez en cuando */
const marmol = (m: string[], s: number): Tinta => (u, v) => { const r = Math.floor(v / 13), f = v % 13, g = (u + (r & 1) * 13) % 26; if (r % 4 === 3 && f > 10.6) return { m: P.laton, t: 0.4 }; if (f < 1 || g < 1) return { m, t: -0.9 }; return { m, t: (azar(Math.floor((u + (r & 1) * 13) / 26), r, s) - 0.5) * 0.5 + (f < 2 ? 0.5 : 0) + (Math.abs((u * 0.7 + v + azar(u >> 2, r, s) * 3) % 31) < 1 ? -0.6 : 0) }; };
const sillar = (m: string[], s: number, alto: number, junta: number): Tinta => (u, v) => {
  const r = Math.floor(v / alto), f = v - r * alto; let x = -azar(r, 7, s) * 9, i = 0, w = 0; while (x + (w = 7 + azar(i, r, s) * 7) < u) { x += w; i++; }
  const g = u - x, q = azar(i, r, s + 3); if (f < 1 || g < 1) return { m, t: junta }; if ((f < 2 || f > alto - 1) && (g < 2 || g > w - 1)) return { m, t: junta * 0.6 };
  return { m, t: (q - 0.5) * 1.3 + (f < 2 ? 0.7 : f > alto - 1.2 ? -0.6 : 0) + (azar(u * 1, v * 1, s) > 0.93 ? -0.5 : 0) };
};
export const tabla = (m: string[], s: number, ancho = 5, vert = true): Tinta => (u, v) => { const a = vert ? u : v, b = vert ? v : u, k = Math.floor(a / ancho), f = a - k * ancho; return { m, t: f < 1 ? -1.4 : (azar(k, 1, s) - 0.5) * 0.7 + (azar(a, b / 6, s) > 0.8 ? -0.7 : 0) + (f < 2 ? 0.5 : 0) }; };
export const viga = (s = 1): Tinta => { const m = EPOCA.n >= 3 ? P.metal : P.madera; return (u, v) => ({ m, t: -0.1 + (azar(u + v * 3, 2, s) > 0.8 ? -0.6 : 0) }); };

interface Muro { largo: number; alto: number; s: number; m: string[]; entramado: boolean; plantas: number; hp: number; pico?: (u: number) => number }
/** enlucido con manchas, desconchones que enseñan el ladrillo y, si toca, vigas de madera; `pico` = altura extra del piñón */
export const enlucido = (q: Muro): Tinta => { const ladr = silleria(P.parda, q.s + 5, 3.4, -1); return (u, v0) => {
  const extra = q.pico ? q.pico(u) : 0, total = q.pico ? q.pico(q.largo / 2) : 0, v = v0 - total; if (v < -extra) return null; // v: 0 en el alero, hacia abajo
  if (q.entramado || q.pico) { const B = 3.4, L = q.largo, enV = (c: number) => Math.abs(v - c) < B / 2, borde = (d: number) => ({ m: P.madera, t: d < -0.8 ? 0.7 : d > 0.8 ? -0.7 : azar(u, v, q.s) > 0.85 ? -0.5 : 0 });
    if (enV(1.7)) return borde(v - 1.7);
    if (q.entramado) { for (let p = 1; p < q.plantas; p++) if (enV(q.alto - p * q.hp)) return borde(v - q.alto + p * q.hp);
      if (u < B || u > L - B) return borde(u < B ? u - B / 2 : u - L + B / 2);
      const f = mod(v, q.hp); for (const [c, s] of [[B, 1], [L - B, -1]]) { const d = (u - c) * s - (q.hp - f) * 0.45 ; if (f > q.hp * 0.35 && Math.abs(d) < 1.6) return borde(d * 0.8); } }
    if (q.pico && v < 0 && (Math.abs(u - L / 2) < 1.7 && v < -total * 0.62)) return borde(u - L / 2); }
  const mancha = azar(Math.floor(u / 9 + azar(u / 3, v / 3, q.s) * 0.8), Math.floor(v / 7 + azar(v / 3, u / 3, q.s) * 0.8), q.s);
  if (mancha > 0.955 && v > 3) { const l = ladr(u, v)!; return { m: l.m, t: l.t + 0.5 }; }
  const abajo = q.alto - v; return { m: q.m, t: 0.95 + (mancha < 0.16 ? -0.45 : mancha > 0.8 ? 0.35 : 0) - (abajo < 3 + azar(u / 2, 3, q.s) * 5 ? 0.8 : 0) - (azar(u, v / 2, q.s + 1) > 0.975 ? 0.7 : 0) }; }; };

// ---------------- Piezas ----------------
/** una fachada: punto de arranque, hacia dónde corre y hacia dónde mira; `en` da un punto a u de lado, z de alto y d hacia fuera */
interface Fachada { largo: number; en: (u: number, z: number, d: number) => V3 }
export const fachada = (a: [number, number], dir: [number, number], n: [number, number], largo: number): Fachada => ({ largo, en: (u, z, d) => [a[0] + dir[0] * u + n[0] * d, a[1] + dir[1] * u + n[1] * d, z] });

/** una florecita con pétalos, tumbada mirando arriba (antes eran bolitas de color) */
export function florecita(e: Escena, x: number, y: number, z: number, r: number, m: string[]) {
  const R = r * 1.9; e.cara([x - R, y - R, z], [2 * R, 0, 0], [0, 2 * R, 0], [0, 0, 1], (u, v) => { const a = (u - R) / R, b = (v - R) / R, d = Math.hypot(a, b); return d < 0.3 ? { m: m === P.oro ? P.clara : P.oro, t: 1 } : d < 1 && (Math.abs(a) < 0.4 || Math.abs(b) < 0.4) ? { m, t: 1.1 } : null; }, false);
}
export function mata(e: Escena, c: V3, r: number, s: number, flores = 0, m = P.hoja) {
  racimoDe(e, c[0], c[1], c[2] + r * 0.62, r * 0.92, s, m, 0, r < 9); if (r > 7) for (const k of [1, -1]) racimoDe(e, c[0] + k * r * 0.7, c[1] + r * 0.35, c[2] + r * 0.4, r * 0.55, s + k + 3, m, -0.2, true);
  for (let i = 0; i < flores; i++) { const a = azar(i, 3, s) * 6.3, d = r * (0.3 + azar(i, 4, s) * 0.6), col = [P.flor, P.oro, P.cal][Math.floor(azar(i, 5, s) * 3)]; florecita(e, c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d, c[2] + r * (1.85 - d / r * 0.75), 1.25, col); }
}
export function ventana(e: Escena, f: Fachada, u: number, z: number, w: number, h: number, s: number, post: string[], jardinera: boolean) {
  const C = (u0: number, z0: number, d0: number, u1: number, z1: number, d1: number, t: Tinta) => e.caja(f.en(u0, z0, d0), f.en(u1, z1, d1), () => t);
  e.objeto(); C(u - w / 2 - 2, z - 2, -1, u + w / 2 + 2, z + h + 2, 1.1, viga(s));
  if (EPOCA.n >= 3) post = P.laton;
  const cuadros: Tinta = (a, b) => (a < 0.8 || b < 0.8 || Math.abs((a % (w / 3)) - 0.4) < 0.5 || b % 4.6 < 0.9 ? { m: P.metal, t: 0 } : { m: s % 3 ? P.vidrio : P.oro, t: s % 3 ? 2.6 + (azar(a / 3, b / 5, s) > 0.6 ? 1.2 : 0) : 5, fijo: true }); if (EPOCA.n === 4) jardinera = false;
  const eter: Tinta = (a, b) => (a < 1 || b < 1 || a > w - 1 || Math.abs(a - w / 2) < 0.5 || (Math.abs(a - w / 2) + b) % 6 < 0.7 ? { m: P.laton, t: 0.5 } : { m: s % 3 ? P.eter : P.oro, t: 5 - (b / h) * 2, fijo: true });
  const luz: Tinta = (a, b) => { const cx = Math.abs(a - w / 2) < 0.75, cy = Math.abs(b - h * 0.45) < 0.7; if (cx || cy) return { m: P.clara, t: -0.6 }; if (a < 1 || b < 1.3) return { m: P.vidrio, t: 0.6, fijo: true }; const r = mod(a + b * 0.8, w); return { m: P.vidrio, t: r > w * 0.62 && r < w * 0.86 ? 4 : b > h * 0.7 ? 1.3 : 2.1, fijo: true }; };
  const calida: Tinta = (a, b) => (a < 1 || b < 1 || a > w - 1 || Math.abs(a - w / 2) < 0.5 || Math.abs(b - h / 2) < 0.5 ? { m: P.plata, t: 0 } : { m: s % 4 ? P.oro : P.vidrio, t: s % 4 ? 5 - (b / h) * 1.4 : 3, fijo: true });
  C(u - w / 2 - (EPOCA.n === 4 ? 1.4 : 0), z, 0, u + w / 2 + (EPOCA.n === 4 ? 1.4 : 0), z + h, 1.3, EPOCA.n === 6 ? calida : EPOCA.n === 5 ? eter : EPOCA.n === 4 ? cuadros : luz);
  if (EPOCA.n >= 3) { e.objeto(); C(u - w / 2 - 3, z + h - 1, 0, u + w / 2 + 3, z + h + 1.4, 2.2, liso(post, 0.4)); } // sin contraventanas: dintel de latón
  else for (const k of [-1, 1]) { const a = u + k * (w / 2 + 1.6), an = w * 0.52; e.objeto(); C(a, z - 1, 0, a + k * an, z + h + 1, 2, (x, y) => ({ m: post, t: mod(y, 3) < 1 ? -1 : x < 1 || x > an - 1 || y < 1 || y > h + 1 ? 0.5 : 0 })); }
  e.objeto(); C(u - w / 2 - 3, z - 3.4, 0, u + w / 2 + 3, z - 1.8, 3, liso(P.piedra, 0.6));
  if (jardinera) { e.objeto(); C(u - w / 2 - 1.5, z - 5, 1, u + w / 2 + 1.5, z - 0.8, 5, tabla(P.madera, s, 4)); e.objeto(); C(u - w / 2 - 1, z - 1, 1.4, u + w / 2 + 1, z + 1.2, 4.6, (a, b) => ({ m: P.hoja, t: azar(a >> 1, b, s) > 0.6 ? 0.8 : -0.3 })); for (let i = 0; i <= w; i += 3.2) if (azar(i * 5, 3, s) > 0.2) { const p = f.en(u - w / 2 + i, z + 1.6 + azar(i, 1, s) * 0.8, 3); florecita(e, p[0], p[1], p[2], 1.1, [P.flor, P.oro, P.cal][Math.floor(azar(i * 7, 4, s) * 3)]); } }
}
export function puerta(e: Escena, f: Fachada, u: number, z: number, w: number, h: number, s: number, tej: string[]) {
  const C = (u0: number, z0: number, d0: number, u1: number, z1: number, d1: number, t: Tinta) => e.caja(f.en(u0, z0, d0), f.en(u1, z1, d1), () => t), arco = (a: number, b: number, W: number, k: number) => { const r = W / 2; return b < r * k ? Math.hypot(a - r, (r * k - b) / k) <= r : true; };
  e.objeto(); C(u - w / 2 - 3, z, -1, u + w / 2 + 3, z + h + 3, 1.2, (a, b) => (arco(a, b, w + 6, 0.55) ? silleria(P.piedra, s, 4.6, -1.3)(a, b) : null));
  e.objeto(); C(u - w / 2, z, 0, u + w / 2, z + h, 1.6, (a, b) => { if (!arco(a, b, w, 0.55)) return null; if (Math.abs(b - h * 0.32) < 0.9 || Math.abs(b - h * 0.78) < 0.9) return { m: P.metal, t: mod(a, 3) < 1 ? 0.6 : -0.6 }; const q = tabla(P.madera, s, 3.2)(a, b)!; return { m: P.madera, t: q.t + 0.5 }; });
  e.objeto(); e.bola(f.en(u + w * 0.3, z + h * 0.45, 2), 1.1, liso(P.oro, 1), false);
  for (const [i, d] of [[0, 9], [1, 5]]) { e.objeto(); C(u - w / 2 - 4 + i, 0, 0, u + w / 2 + 4 - i, (z * (i + 1)) / 2, d, (a, b) => ({ m: P.piedra, t: 0.2 + (azar(a / 5, b / 4, s + i) - 0.5) })); }
  // tejadillo sobre dos tornapuntas
  const zt = z + h + 12, sal = 8, cae = 7, A = f.en(u - w / 2 - 6, zt, 0), B = f.en(u + w / 2 + 6, zt, 0), D = f.en(u - w / 2 - 6, zt - cae, sal), n = f.en(0, 0, 1), o = f.en(0, 0, 0), sub = (p: V3, q: V3): V3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], fu = sub(n, o);
  e.objeto(); e.cara(A, sub(B, A), sub(D, A), [fu[0] * cae, fu[1] * cae, sal], tejas(tej, s)); C(u - w / 2 - 6, zt - cae - 2, sal - 1.5, u + w / 2 + 6, zt - cae, sal, viga(s));
  for (const k of [-1, 1]) { e.objeto(); for (let i = 0; i < 9; i++) C(u + k * (w / 2 + 3.5) - 1, zt - cae - 9 + i, i * 0.75, u + k * (w / 2 + 3.5) + 1, zt - cae - 6.5 + i, i * 0.75 + 1.6, viga(s)); }
  // farol
  e.objeto(); const lu = u + w / 2 + 9; C(lu - 0.6, z + h - 4, 0, lu + 0.6, z + h - 3, 4, liso(P.metal, -0.5)); C(lu - 1.7, z + h - 10, 2.2, lu + 1.7, z + h - 5, 5.6, (a, b) => (a < 0.8 || a > 2.6 || b < 0.8 || b > 4.2 ? { m: P.metal, t: 0, fijo: true } : { m: P.oro, t: 5, fijo: true }));
}

/** cubiertas de la Era Industrial: dientes de sierra con cristal, azotea con pretil, bóveda de chapa o las dos aguas de siempre (iglesias) */
export type Cubierta = 'sierra' | 'plana' | 'boveda' | 'aguas';
interface Cuerpo { eje: 'x' | 'y'; c: [number, number]; a: number; l0: number; l1: number; z0: number; alto: number; pend: number; vuelo: number; cubierta?: Cubierta }
/** muro de fábrica: ladrillo menudo entre pilares y vigas de hormigón */
const fabrica = (m: string[], s: number, largo: number, hp: number, alto: number): Tinta => { const n = Math.max(1, Math.round(largo / 30)), paso = largo / n; return (u, v) => {
  const w = alto - v, k = mod(u + 2.4, paso), h = mod(w, hp); if (v > 0 && (k < 4.8 || u > largo - 2.4)) return { m: P.hormigon, t: k < 1 || u > largo - 1 ? 0.9 : k > 3.8 ? -0.7 : 0.3 }; if (v >= 0 && (h > hp - 3 || v < 3)) return { m: P.hormigon, t: h > hp - 1 || v < 1 ? 1 : 0.2 };
  const f = Math.floor(v / 3), c = mod(u + mod(f, 2) * 3, 6), q = azar((u + mod(f, 2) * 3) / 6, f, s); return { m, t: mod(v, 3) < 0.9 || c < 0.9 ? -1.1 : -0.1 + (q - 0.5) * 1.1 }; }; };
/** cuerpo de casa: cuatro muros y tejado a dos aguas. eje = hacia dónde corre la cumbrera; a = medio ancho */
export function cuerpo(e: Escena, q: Cuerpo, mu: { m: string[]; s: number; entramado: boolean; plantas: number; /** muros de piedra en vez de enlucido */ sillar?: boolean }, tej: string[]) {
  tej = tejado(tej); if (EPOCA.n >= 3 && !mu.sillar) mu = { ...mu, sillar: true, entramado: false, m: mu.m === P.cal ? P.ladrillo : mu.m };
  const muro = (q: Muro): Tinta => { const f = enlucido(q), g = silleria(q.m, q.s, 6); return mu.sillar ? (u, v) => f(u, v) && g(u, v) : f; };
  const { a, l0, l1, z0, alto, pend, vuelo } = q, W = (p: number, t: number, z: number): V3 => (q.eje === 'y' ? [q.c[0] + t, q.c[1] + p, z] : [q.c[0] + p, q.c[1] + t, z]), D = (p: number, t: number, z: number): V3 => (q.eje === 'y' ? [t, p, z] : [p, t, z]);
  const zA = z0 + alto, zC = zA + a * pend, L = l1 - l0, hp = alto / mu.plantas;
  if (EPOCA.n === 4) { const cub = q.cubierta ?? (pend > 1.05 ? 'aguas' : L > a * 2.6 ? (mu.plantas > 1 && (mu.s % 2 === 0 || mu.m === P.cal) ? 'plana' : 'sierra') : mu.plantas > 1 || mu.s % 2 ? 'plana' : 'boveda'); if (cub !== 'aguas') return nave4(e, q, mu, tej, cub, W, D); }
  e.objeto(); // zócalo de piedra
  e.caja(W(l0 - 1.6, -a - 1.6, 0), W(l1 + 1.6, a + 1.6, z0), () => silleria(P.piedra, mu.s + 2, 5));
  e.objeto(); const base = { alto, m: mu.m, entramado: mu.entramado, plantas: mu.plantas, hp };
  for (const k of [-1, 1]) e.cara(W(l0, a * k, zA), D(L, 0, 0), [0, 0, -alto], D(0, k, 0), muro({ ...base, largo: L, s: mu.s + k }));
  for (const [p, k] of [[l0, -1], [l1, 1]]) e.cara(W(p, -a, zC), D(0, 2 * a, 0), [0, 0, z0 - zC], D(k, 0, 0), muro({ ...base, largo: 2 * a, s: mu.s + 4 + k, pico: (u) => (a - Math.abs(u - a)) * pend }));
  // faldones, con vuelo, canto de madera y hilera de cumbrera
  const G = 3.2, av = a + vuelo, zF = zC + G, baja = av * pend;
  for (const k of [-1, 1]) {
    e.objeto(); e.cara(W(l0 - vuelo, 0, zF), D(L + 2 * vuelo, 0, 0), D(0, av * k, -baja), D(0, pend * k, 1), tejas(tej, mu.s + k + 20));
    e.cara(W(l0 - vuelo, av * k, zF - baja), D(L + 2 * vuelo, 0, 0), [0, 0, -G], D(0, k, 0), (u, v) => (v > 1.6 + Math.cos((u / 6) * 2 * Math.PI) * 1.1 ? { m: P.madera, t: -0.6 } : { m: tej, t: 0.4 }));
    for (const [p, n] of [[l0 - vuelo, -1], [l1 + vuelo, 1]]) { e.objeto(); const lar = Math.hypot(av, baja); e.cara(W(p + n * 0.6, 0, zF + 0.6), D(0, av * k, -baja), [0, 0, -5.2], D(n, 0, 0), (u, v) => ({ m: P.madera, t: v < 1.2 ? 1.5 : v > 4.2 ? -0.7 : 0.6 + (Math.abs(u - lar * 0.5) < 0.8 ? -0.8 : 0) })); }
  }
  e.objeto(); for (let y = l0 - vuelo - 0.6, i = 0; y < l1 + vuelo; y += 6.2, i++) { const fin = Math.min(6.2, l1 + vuelo + 0.6 - y); e.cilindro(W(y, 0, zF - 0.6), q.eje === 'y' ? 1 : 0, fin, (t) => 2.5 + (t > 0.7 ? 0.5 : 0), (_, v) => ({ m: tej, t: 0.3 + (azar(i, 1, mu.s) - 0.5) * 0.8 + (v % 6.2 > fin - 1.2 ? 0.7 : v % 6.2 < 1 ? -1.4 : 0) }), liso(tej, -0.3), 3); }
  return { zA, zC, techo: (t: number) => zF - Math.abs(t) * pend, W, cubierta: 'aguas' as Cubierta };
}
type Lugar = (p: number, t: number, z: number) => V3;
/** el mismo cuerpo en la Industrial, con cubierta de fábrica. Devuelve la misma cumbrera que el de dos aguas: chimeneas y humos no se mueven. */
function nave4(e: Escena, q: Cuerpo, mu: { m: string[]; s: number; plantas: number }, tej: string[], cub: Cubierta, W: Lugar, D: Lugar) {
  const { a, l0, l1, z0, alto, pend } = q, zA = z0 + alto, L = l1 - l0, hp = alto / mu.plantas, s = mu.s, H = P.hormigon, caja = (p0: number, t0: number, za: number, p1: number, t1: number, zb: number, f: (c: 'x' | 'y' | 'z') => Tinta) => e.caja(W(p0, t0, za), W(p1, t1, zb), f);
  const muro = (largo: number, k: number): Tinta => (mu.m === P.piedra ? silleria(P.piedra, s + k, 6) : fabrica(mu.m, s + k, largo, hp, alto)), h = cub === 'boveda' ? a * 0.68 : Math.min(19, a * 0.8), arco = (t: number) => h * Math.sqrt(Math.max(0, 1 - (t / a) ** 2));
  e.objeto(); caja(l0 - 1.6, -a - 1.6, 0, l1 + 1.6, a + 1.6, z0, () => silleria(P.piedra, s + 2, 5));
  e.objeto(); for (const k of [-1, 1]) { e.cara(W(l0, a * k, zA), D(L, 0, 0), [0, 0, -alto], D(0, k, 0), muro(L, k)); const m = muro(2 * a, 4 + k), o = cub === 'boveda' ? h : 0; e.cara(W(k < 0 ? l0 : l1, -a, zA + o), D(0, 2 * a, 0), [0, 0, -alto - o], D(k, 0, 0), (u, v) => (v < o - arco(u - a) ? null : m(u, v - o))); }
  if (cub === 'boveda') { // media caña de chapa ondulada con aros de hierro
    const N = 9, r = (i: number, x = 0): [number, number] => { const g = Math.PI * (i / N); return [-Math.cos(g) * (a + 3 + x), zA + Math.sin(g) * (h + 3 + x)]; }, tinta = chapa(tej, s); let de = 0; e.objeto();
    for (let i = 0; i < N; i++) { const [t0, y0] = r(i), [t1, y1] = r(i + 1), lar = Math.hypot(t1 - t0, y1 - y0), d = de; de += lar; e.cara(W(l0 - 4, t0, y0), D(L + 8, 0, 0), D(0, t1 - t0, y1 - y0), D(0, -(y1 - y0), t1 - t0), (u, v) => (mod(u, 26) < 2.4 || u > L + 5.6 ? { m: P.metal, t: mod(u, 26) < 1 ? 1.2 : 0 } : tinta(u, v + d + 26))); }
    for (const [p, k] of [[l0 - 4, -1], [l1 + 4, 1]]) for (let i = 0; i < N; i++) { const [t0, y0] = r(i), [t1, y1] = r(i + 1); e.cara(W(p, Math.min(t0, t1), Math.max(y0, y1)), D(0, Math.abs(t1 - t0), 0), [0, 0, -Math.abs(y1 - y0) - 4], D(k, 0, 0), (u, v) => { const sube = t0 + t1 < 0, x = u / Math.abs(t1 - t0), z = Math.abs(y1 - y0) * (sube ? 1 - x : x); return v < z || v > z + 3.6 ? null : { m: P.metal, t: v < z + 1.2 ? 1.4 : -0.2 }; }); }
    e.objeto(); for (let p = l0 + L * 0.28; p < l1 - 6; p += L * 0.44) { e.cilindro(W(p, 0, zA + h + 1), 2, 6, () => 3.4, liso(P.metal, 0), liso(P.metal, 0.8)); e.cilindro(W(p, 0, zA + h + 7), 2, 4, (t) => 6 - t * 4, liso(P.metal, 0.8), liso(P.metal, 0.4), 2); }
  } else {
    e.objeto(); caja(l0 - 2.4, -a - 2.4, zA - 1, l1 + 2.4, a + 2.4, zA + 2.4, (c) => liso(H, c === 'z' ? 0 : 0.8));
    if (cub === 'sierra') { const n = Math.max(2, Math.round(L / 26)), d = L / n, z = zA + 2.4, tinta = chapa(tej, s); for (let i = 0; i < n; i++) { const p = l0 + i * d; e.objeto();
      e.cara(W(p - 1, -a - 2, z), D(0, 2 * a + 4, 0), D(d + 1, 0, h), D(-h, 0, d), (u, v) => (v > Math.hypot(d, h) - 2 ? { m: P.metal, t: 1.2 } : tinta(u, v + 27)));
      e.cara(W(p + d, -a, z + h), D(0, 2 * a, 0), [0, 0, -h], D(1, 0, 0), (u, v) => (v < 2 || v > h - 1.6 || u < 1.6 || u > 2 * a - 1.6 || mod(u, 7) < 1 || Math.abs(v - h * 0.55) < 0.6 ? { m: P.metal, t: v < 2 ? 0.8 : -0.4 } : { m: azar(u / 7, i, s) > 0.8 ? P.oro : P.vidrio, t: v < h * 0.5 ? 3.4 : 2.4 + azar(u / 7, v / 9, s + i), fijo: true }));
      for (const k of [-1, 1]) e.cara(W(p, a * k, z + h), D(d, 0, 0), [0, 0, -h], D(0, k, 0), (u, v) => (v < h * (1 - u / d) ? null : v < h * (1 - u / d) + 2.2 ? { m: P.metal, t: 0.8 } : fabrica(mu.m === P.piedra ? P.ladrillo : mu.m, s + i, 999, 99, 99)(u + 9, v + 9))); } }
    else { const z = zA + 9, g = 3.4; e.objeto(); caja(l0, -a, zA + 1, l1, a, zA + 3, () => (u, v) => ({ m: P.asfalto, t: (azar(u >> 1, v >> 1, s) > 0.82 ? 0.8 : 0.1) + (mod(u, 22) < 1 ? -0.8 : 0) }));
      const pr = (c: string): Tinta => (c === 'z' ? liso(H, 1.1) : (u, v) => ({ m: H, t: v < 2.4 ? 0.9 : mod(u, 10) < 1 ? -0.8 : 0 })); e.objeto(); for (const k of [-1, 1]) { caja(l0 - 1.4, k * (a + 1.4), zA + 2, l1 + 1.4, k * (a + 1.4 - g), z, pr); caja(k < 0 ? l0 - 1.4 : l1 + 1.4 - g, -a, zA + 2, k < 0 ? l0 - 1.4 + g : l1 + 1.4, a, z, pr); }
      const m = (l0 + l1) / 2, zt = zA + 3; // en la azotea: claraboya a un lado y depósito de agua sobre patas al otro
      e.objeto(); caja(m + L * 0.06, -a * 0.5, zt, m + L * 0.34, a * 0.2, zt + 6, (c) => (u, v) => (c !== 'z' ? { m: P.metal, t: 0 } : mod(u, 6) < 1 || mod(v, 7) < 1 ? { m: P.metal, t: 0.8 } : { m: P.vidrio, t: 2.6 + azar(u / 6, v / 7, s) * 1.6, fijo: true }));
      if (a > 21) { const R = Math.min(9, a * 0.3), [x, y] = W(m - L * 0.26, -a * 0.42, 0); e.objeto(); for (const i of [-1, 1]) for (const j of [-1, 1]) palo(e, [x + i * R * 0.62, y + j * R * 0.62, zt], [x + i * R * 0.62, y + j * R * 0.62, zt + 10]); e.objeto(); e.cilindro([x, y, zt + 10], 2, 15, () => R, (u, v) => ({ m: P.madera, t: v % 6 < 1.2 ? 1.6 : u % 3 < 0.9 ? -0.9 : 0.4 }), liso(P.metal, 0.3)); e.objeto(); e.cilindro([x, y, zt + 25], 2, 7, (t) => (R + 1.6) * (1 - t) + 0.6, liso(P.cobre, 0.3), liso(P.cobre), 5); } }
  }
  return { zA, zC: zA + a * pend, techo: (t: number) => (cub === 'boveda' ? zA + arco(t) + 3 : zA + 2), W, cubierta: cub };
}
/** cristal que flota: ocho caras planas, cada una con su brillo */
export const gema = (e: Escena, x: number, y: number, z: number, r: number, h: number, m: string[] = P.eter) => { const zm = z + h * 0.4; e.objeto(); for (const [nx, ny] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (const [zp, b] of [[z + h, 0], [z, 1]]) { const H = Math.hypot(r, zm - zp), px = -ny, py = nx; e.cara([x - px * r, y - py * r, zp], [px * 2 * r, py * 2 * r, 0], [nx * r, ny * r, zm - zp], [nx * Math.abs(zm - zp), ny * Math.abs(zm - zp), b ? -r : r], (u, v) => (Math.abs(u - r) > (r * v) / H + 0.3 ? null : { m, t: (nx > 0 ? 3 : 4.4) - b * 0.9 + (Math.abs(u - r) > (r * v) / H - 1 ? 1.2 : 0), fijo: true })); } };
const palo = (e: Escena, a: V3, b: V3) => e.caja([a[0] - 1, a[1] - 1, a[2]], [b[0] + 1, b[1] + 1, b[2]], () => liso(P.metal, -1));
export function chimenea(e: Escena, x: number, y: number, z0: number, z1: number, s: number, humo: boolean) {
  if (EPOCA.n === 4) { e.objeto(); e.cilindro([x, y, z0], 2, z1 + 16 - z0, () => 3.6, (_, v) => ({ m: P.metal, t: v % 13 < 1.4 ? 1.2 : 0 }), liso(P.metal, -2)); e.objeto(); e.cilindro([x, y, z1 + 18], 2, 4, (t) => 6 - t * 4, liso(P.metal, 0.6), liso(P.metal), 2); palo(e, [x, y, z1 + 14], [x, y, z1 + 19]); return; }
  if (EPOCA.n === 5) { e.objeto(); e.cilindro([x, y, z0], 2, z1 + 5 - z0, () => 4.6, silleria(P.piedra, s), liso(P.laton, 0.6)); gema(e, x, y, z1 + 7, 4.4, 18); return; }
  const r = 5.5; if (EPOCA.n >= 3) { z1 += 16; e.objeto(); e.caja([x - r - 1, y - r - 1, z1 - 12], [x + r + 1, y + r + 1, z1 - 9], () => liso(P.laton, 0.3)); }
  e.objeto(); e.caja([x - r, y - r, z0], [x + r, y + r, z1], () => silleria(EPOCA.n >= 3 ? P.ladrillo : P.piedra, s, 4.4)); e.objeto(); e.caja([x - r - 1.6, y - r - 1.6, z1], [x + r + 1.6, y + r + 1.6, z1 + 3], () => (u, v) => ({ m: P.piedra, t: 0.7 + (azar(u / 5, v, s) - 0.5) * 0.6 }));
  e.objeto(); e.cilindro([x, y, z1 + 3], 2, 6, (t) => 3 - t * 0.5, liso(P.parda, 0.4), (d, R) => ({ m: P.parda, t: d < R - 1 ? -4 : 1 }), 3);
  if (humo) { e.objeto(); for (let i = 0; i < 11; i++) { const t = i / 10, k = 0.7 + 0.5 * azar(i, 2, s); e.bola([x + Math.sin(i * 0.9) * 2 + t * 12, y - t * 12 + (i % 2) * 3 * t, z1 + 11 + t * 30], (1.8 + t * 4.4) * k, (i, j) => ({ m: P.humo, t: azar(i >> 1, j >> 1, s) > 0.8 ? 0 : 0.8 }), false); } }
}
function buhardilla(e: Escena, x: number, y: number, zt: (t: number) => number, tej: string[], m: string[], s: number, k: 1 | -1) {
  if (EPOCA.n >= 3 && m === P.cal) m = P.ladrillo;
  // caseta con ventana que sale del faldón: cumbrera hacia fuera
  const a = 8.5, z0 = zt(x) - 2, alto = 13, p0 = 0, fu = fachada([x, y - a], [0, 1], [k, 0], 2 * a), pend = 0.85, zA = z0 + alto, zC = zA + a * pend;
  e.objeto(); e.cara([x, y - a, zC], [0, 2 * a, 0], [0, 0, z0 - zC], [k, 0, 0], enlucido({ largo: 2 * a, alto, s, m, entramado: false, plantas: 1, hp: alto, pico: (u) => (a - Math.abs(u - a)) * pend }));
  for (const j of [-1, 1]) e.cara([x, y + a * j, zA], [-22 * k, 0, 0], [0, 0, -alto], [0, j, 0], (u, v) => (zA - v < zt(x - u * k) - 1 ? null : { m, t: 0.6 }));
  for (const j of [-1, 1]) { e.objeto(); const av = a + 3; e.cara([x + 4 * k, y, zC + 2.6], [-30 * k, 0, 0], [0, av * j, -av * pend], [0, pend * j, 1], (u, v) => { const X = x + (4 - u) * k; return X * k < 0 || zC + 2.6 - v * 0.65 < zt(X) - 0.5 ? null : tejas(tej, s + j)(u, v); }); e.objeto(); e.cara([x + 4.5 * k, y, zC + 3], [0, av * j, -av * pend], [0, 0, -3.8], [k, 0, 0], (_, v) => ({ m: P.madera, t: v < 1 ? 1.4 : 0.4 })); }
  ventana(e, { ...fu, en: (u, z, d) => fu.en(u + p0, z, d) }, a, z0 + 5.5, 6, 8, s, P.verde, false);
}

/** Monta una casa entera. Medidas en píxeles de dibujo. */
export function casaIso(o: OpcionesCasa = {}, e = new Escena()): Escena {
  const s = o.semilla ?? 1, tej = P[o.tejado ?? 'roja'], m = P[o.pared ?? 'cal'], pl = o.plantas ?? 1, a = (o.ancho ?? 66) / 2, b = (o.largo ?? 82) / 2, z0 = 7, hp = 40, alto = hp * pl + (pl > 1 ? 0 : 1), ent = o.entramado ?? true, post = o.tejado === 'azul' ? P.parda : o.tejado === 'verde' ? P.roja : P.verde;
  const mu = { m, s, entramado: ent, plantas: pl }, C = cuerpo(e, { eje: 'y', c: [0, 0], a, l0: -b, l1: b, z0, alto, pend: 0.94, vuelo: 5 }, mu, tej);
  const F = { frente: fachada([-a, b], [1, 0], [0, 1], 2 * a), atras: fachada([-a, -b], [1, 0], [0, -1], 2 * a), der: fachada([a, -b], [0, 1], [1, 0], 2 * b), izq: fachada([-a, -b], [0, 1], [-1, 0], 2 * b) };
  const ala = o.ala ? { l1: a + 30, c: -b + 26, a: 22 } : null;
  if (ala) { cuerpo(e, { eje: 'x', c: [0, ala.c], a: ala.a, l0: 2, l1: ala.l1, z0, alto: hp + 1, pend: 1, vuelo: 5 }, { ...mu, s: s + 40, plantas: 1 }, tej); ventana(e, fachada([ala.l1, ala.c - ala.a], [0, 1], [1, 0], 2 * ala.a), ala.a, z0 + 14, 10, 15, s + 41, post, true); ventana(e, fachada([a, ala.c + ala.a], [1, 0], [0, 1], 30), 17, z0 + 14, 8, 15, s + 42, post, false); }
  // huecos: puerta en el piñón de delante; ventanas repartidas en cada planta
  puerta(e, F.frente, a * 0.7, z0, 14, 25, s, tej); ventana(e, F.frente, a * 1.52, z0 + 14, 8, 15, s + 1, post, true);
  if (C.cubierta === 'aguas') { ventana(e, F.frente, a, C.zA + 6, 7, 9, s + 2, post, pl > 1); ventana(e, F.atras, a, C.zA + 6, 7, 9, s + 3, post, false); }
  for (let p = 0; p < pl; p++) { const z = z0 + 14 + p * hp, n = b > 46 ? 3 : 2;
    for (let i = 0; i < n; i++) { const u = 2 * b * ((i + 0.5) / n); if (!(ala && p === 0 && u < 52)) ventana(e, F.der, u, z, 10, 15, s + 10 + i + p * 5, post, (i + p) % 2 === 0 || azar(i, p, s) > 0.5); ventana(e, F.izq, u, z, 10, 15, s + 20 + i + p * 5, post, i === 1); }
    for (const u of [a * 0.55, a * 1.45]) ventana(e, F.atras, u, z, 9, 13, s + 30 + p, post, false); if (p) for (const u of [a * 0.5, a * 1.5]) ventana(e, F.frente, u, z, 9, 13, s + 33 + p, post, u < a); }
  if (o.buhardilla && C.cubierta === 'aguas') buhardilla(e, a * 0.62, 8, C.techo, tej, m, s + 60, 1);
  chimenea(e, a * 0.42, -b * 0.52, C.techo(a * 0.42) - 12, C.zC + 9, s + 6, o.humo !== false);

  // alrededor: barril, leña, matas
  const pie = a + 1.6, X = ala ? ala.l1 + 2 : pie;
  const barril = (x: number, y: number) => { e.objeto(); e.cilindro([x, y, 0], 2, 13, (t) => 4.4 + Math.sin(t * Math.PI) * 1.1, (u, v) => { const f = v / 13; return Math.abs(f - 0.22) < 0.06 || Math.abs(f - 0.78) < 0.06 ? { m: P.metal, t: 0 } : { m: P.madera, t: mod(u, 2.6) < 0.8 ? -0.9 : 0.6 }; }, (d, r) => ({ m: d > r - 1.2 ? P.madera : P.vidrio, t: d > r - 1.2 ? 0.8 : -1 }), 8); };
  barril(pie + 6, b - 4);
  if (!ala) { for (let f = 0; f < 3; f++) for (let i = 0; i < 5 - f; i++) { e.objeto(); e.cilindro([pie + 1, -7 + i * 5 + f * 2.5, 2.6 + f * 4.4], 0, 11, () => 2.5, (u, v) => ({ m: P.madera, t: azar(u, v / 4, s + i) > 0.7 ? -0.8 : 0.2 }), (d, r) => ({ m: P.clara, t: d > r - 0.9 ? -2 : Math.abs(d - 1.2) < 0.4 ? -0.6 : 0.6 })); } }
  mata(e, [-a - 3 + 2, b + 8, 0], 6.5, s + 7, 5); mata(e, [a - 4, b + 7, 0], 5, s + 8, 4); mata(e, [X + 7, -b + 6, 0], 7, s + 9, 0); mata(e, [-a - 8, 6, 0], 6.5, s + 11, 4); mata(e, [-10, -b - 9, 0], 7, s + 12, 3);
  if (o.parcela !== false) parcela(e, a + 21 + (ala ? 30 : 0), a + 21, b + 27, -a + a * 0.7, s);
  return e;
}
/** el trozo de tierra: hierba, camino de losas, cerca y borde de piedra (como las terrazas) */
function parcela(e: Escena, ax: number, ix: number, ay: number, camino: number, s: number) {
  e.objeto(); const H = 11, x0 = -ix, W = ax + ix, sil = silleria(P.piedra, s + 70, 5.5);
  const suelo: Tinta = (u, v) => { const x = u + x0, y = v - ay, on = Math.abs(x - camino + Math.sin(y / 9) * 1.5) < 9.5 && y > 0;
    if (on) { const f = Math.floor(v / 8), c = u + (f % 2) * 6, g = mod(c, 12), h = mod(v, 8); if (g > 1.2 && h > 1.2) { const q = azar(c / 12, f, s); if (q > 0.08) return { m: P.piedra, t: -0.1 + (q - 0.5) * 1.1 + (h < 2.4 ? 0.4 : 0) }; } return { m: P.hierba, t: -1.6 }; }
    const q = azar(u / 11 + azar(u / 4, v / 4, s) * 0.9, v / 11 + azar(v / 4, u / 4, s) * 0.9, s + 1), p = azar(u / 2, v / 2, s + 2); return { m: P.hierba, t: -0.35 + (q > 0.72 ? 0.55 : q < 0.25 ? -0.5 : 0) + (p > 0.94 ? 0.9 : p < 0.05 ? -0.9 : 0) }; };
  e.cara([x0, -ay, 0], [W, 0, 0], [0, 2 * ay, 0], [0, 0, 1], suelo);
  const canto = (k: number): Tinta => (u, v): Punto => (v < 2.2 + azar(u / 2, k, s) * 2.6 ? { m: P.hierba, t: v < 1 ? 1.2 : 0 } : sil(u, v));
  for (const k of [-1, 1]) { e.cara([k > 0 ? ax : x0, -ay, 0], [0, 2 * ay, 0], [0, 0, -H], [k, 0, 0], canto(k)); e.cara([x0, ay * k, 0], [W, 0, 0], [0, 0, -H], [0, k, 0], canto(k + 5)); }
  const V = viga(s), poste = (x: number, y: number) => { e.objeto(); e.caja([x - 1.3, y - 1.3, 0], [x + 1.3, y + 1.3, 11], () => (u, v) => ({ m: P.madera, t: V(u, v)!.t + 0.9 })); }, tr = (p: V3, q: V3) => { e.objeto(); for (const z of [4, 8]) e.caja([p[0] - 0.5, p[1] - 0.5, z], [q[0] + 0.5, q[1] + 0.5, z + 1.8], () => (u, v) => ({ m: P.madera, t: V(u, v)!.t + 0.8 })); };
  const X = ax - 5, x1 = x0 + 5, y1 = -ay + 5, n = 6; // cerca por detrás, por la derecha y un trozo por la izquierda
  for (let i = 0; i <= n; i++) { const x = x1 + ((X - x1) * i) / n; poste(x, y1); if (i < n) tr([x, y1, 0], [x1 + ((X - x1) * (i + 1)) / n, y1, 0]); }
  for (const [xx, k] of [[X, 5], [x1, 3]]) for (let i = 1; i <= k; i++) { const p = (j: number) => y1 + (ay * 2 - 14) * (j / 6); poste(xx, p(i)); tr([xx, p(i - 1), 0], [xx, p(i), 0]); }
  for (let i = 0; i < 26; i++) { const x = x0 + 5 + azar(i, 1, s + 80) * (W - 10), y = -ay + 5 + azar(i, 2, s + 80) * (2 * ay - 10); if (Math.abs(x - camino) < 12 && y > 0) continue; e.objeto(); if (i % 3) for (const d of [-1.2, 0, 1.2]) e.caja([x + d, y - d, 0], [x + d + 0.7, y - d + 0.7, d ? 2.4 : 3.6], () => liso(P.hierba, 0.9)); else { e.caja([x, y, 0], [x + 0.7, y + 0.7, 3], () => liso(P.hoja, 0)); florecita(e, x + 0.4, y + 0.4, 3.4, 1.2, [P.flor, P.oro, P.cal][i % 9 / 3]); } }
}
/** Casa al azar a partir de una semilla */
export function casaAlAzar(s: number, extra: OpcionesCasa = {}): Escena {
  const r = (k: number) => azar(s, k, 77), t: Tejado[] = ['roja', 'azul', 'parda', 'verde'];
  return casaIso({ semilla: s, tejado: t[Math.floor(r(1) * 4)], pared: r(2) > 0.7 ? 'ocre' : 'cal', plantas: r(3) > 0.55 ? 2 : 1, ancho: 60 + Math.floor(r(4) * 5) * 3, largo: 72 + Math.floor(r(5) * 5) * 7, ala: r(6) > 0.6, entramado: r(7) > 0.35, buhardilla: r(8) > 0.5, ...extra });
}
/** La casa con la que se empieza */
export const CASA_INICIAL: OpcionesCasa = { semilla: 3, tejado: 'roja', pared: 'cal', plantas: 1, buhardilla: false, entramado: true };
