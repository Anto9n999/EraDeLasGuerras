/** v0.99.125: escena del interior de un castillo NPC (cambio de escena, como las mazmorras). El Rey camina por el
 *  castillo del reino, que tiene sus colores, su guardia y su emblema; se juega el guion de la gran decisión de la
 *  historia (diálogos con retrato, actores que caminan, objetivos de «ve aquí / habla con», efectos) y al final se elige
 *  delante de todos. Las pistas escondidas por las salas dan relación extra. */
import { an as anS, al as alS } from './render/hd';
import * as EM from './juego/emociones';
import { globoAnimo, LADO } from './render/globoAnimo';
import * as ANM from './render/animar';
import * as EC from './juego/escenasCastillo';
import * as CN from './juego/ciudadesNpc';
import { spritePieza } from './render/ciudadesNpc';
import * as RT from './render/retratos';
import { spriteDama } from './render/acompanante';
import { cortesano } from './render/figuras/cortesanos';
import { spriteMueble } from './render/muebles';
import { spriteAdorno, miniatura } from './render/adornos';
import * as DCO from './juego/decoracion';
import * as SR from './juego/salonRey';
import * as PE from './juego/pasoEscena';
type IdMueble = string;
/** v0.99.272: sprite de cualquier pieza (mueble ganado o adorno fabricado) */
const spritePiezaDeco = (id: string, adorno: string) => (DCO.existe(id) && !(DCO.IDS_MUEBLE as string[]).includes(id) ? spriteAdorno(id) : spriteMueble(id as DCO.IdMueble, adorno));

export interface OpcionCastillo { texto: string; efecto: string }
export interface ContextoCastillo {
  escena: EC.Escena; faccion: string; reino: string;
  dama: { nombre: string; retrato: string; titulo: string };
  opciones: { a: OpcionCastillo; b: OpcionCastillo };
  /** Sprite del Rey: dirección (0 abajo, 1 arriba, 2 derecha, 3 izquierda) y paso. */
  rey(dir: number, fr: number): HTMLCanvasElement;
  /** Sprite de la guardia de élite de ese reino (sus soldados exclusivos). */
  guardia(): HTMLCanvasElement | null;
  sonar(n: string, v?: number): void;
  /** Aplica la decisión en el motor de historias: devuelve un motivo si no se puede (p. ej. falta oro). */
  elegir(c: 'a' | 'b', pistas: number): string | null;
  salir(r: { eligio: 'a' | 'b' | null; pistas: number; cumplio: boolean }): void;
  /** v0.99.133: escenas sin decisión (taberna): se ha cumplido el objetivo del capítulo */
  cumplir?(pistas: number): void;
  /** v0.99.180: muebles de TU castillo (se ven en todas las escenas de tu salón). Con `poner`, hay botón «Decorar». */
  deco?: {
    piezas(): { id: IdMueble; x: number; y: number; e?: 1 }[];
    reservadas?: ReadonlySet<number>;
    catalogo?(): ItemDeco[];
    poner?(id: IdMueble, x: number, y: number): string | null;
    quitar?(x: number, y: number): string | null;
    /** v0.99.478: que mire al otro lado */
    girar?(x: number, y: number): string | null;
    /** v0.99.272: fabricar un adorno (paga y lo guarda); devuelve el motivo si no se puede */
    fabricar?(id: string): string | null;
    /** v0.99.272: el plano de tu castillo (crece con el nivel) */
    planta?: EC.Planta;
    /** texto de cabecera: piezas puestas / máximo, alas abiertas… */
    resumen?(): string;
  };
}

export interface ItemDeco { id: string; nombre: string; n: number; como: string; cat: string; /** se puede fabricar ya */ sabe?: boolean; coste?: string; paga?: boolean }
const P = 16;
type Piso = 'marmol' | 'tatami' | 'metal' | 'ceniza' | 'obsidiana' | 'cristal' | 'piedra';
const PISO: Record<string, Piso> = { marfil: 'marmol', escudo: 'piedra', jade: 'tatami', sal: 'marmol', vapor: 'metal', ambar: 'marmol', ceniza: 'ceniza', tormenta: 'piedra',
  draconis: 'obsidiana', 'reino:laton': 'metal', 'reino:eter': 'cristal', 'reino:brea': 'obsidiana', 'reino:ceniza': 'ceniza', 'reino:corona': 'marmol' };
type Dir = 0 | 1 | 2 | 3;
interface ActorV { def: EC.Actor | null; id: string; x: number; y: number; ruta: { x: number; y: number }[]; gesto: EC.Gesto | null; fuera: boolean; saltoT: number; dir: Dir; paso: number }

// ---------------- dibujo ----------------
const aclarar = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16), c = (v: number) => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))));
  return '#' + [c(n >> 16), c((n >> 8) & 255), c(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
};
function lz(w: number, h: number) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; return { c, g, R: (col: string, x: number, y: number, ww: number, hh: number) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); } }; }


/** Plano del castillo pintado una vez a 16 px por casilla. */
/** v0.99.148: sonido suave de cada interior (gente en la taberna y el almacén, fuego en el castillo y la tienda, campana lejana en el templo). */
const AMBIENTE: Partial<Record<EC.Lugar, string>> = { taberna: 'gente', almacen: 'gente', castillo: 'fuego', tienda: 'fuego', templo: 'campana' };
/** la luz de la hora que sea entra por las ventanas de los castillos (la pone main.ts) */
export const luzSalon: { f: () => { dia: number; vidrio: string; haz: string | null } } = { f: () => ({ dia: 0.9, vidrio: '#d8f0ff', haz: '1' }) };
const mezcla = (a: string, b: string, k: number) => { const n = parseInt(a.slice(1), 16), m = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map((s) => Math.round(((n >> s) & 255) * (1 - k) + ((m >> s) & 255) * k).toString(16).padStart(2, '0')).join(''); };
/** paredes del castillo con ventana: las que dan a la calle, cada tres casillas (donde no hay tapiz) */
const conTapiz = (lx: number, ly: number) => (ly === 0 && lx % 3 === 1 && lx > 7 && lx < 19) || (ly === 1 && (lx === 3 || lx === 23)) || (ly === 15 && (lx === 4 || lx === 21));
function ventanaEn(pl: EC.Planta, x: number, y: number): boolean {
  const t = (a: number, b: number) => (a < 0 || b < 0 || a >= pl.w || b >= pl.h ? EC.MURO : pl.t[b * pl.w + a]);
  return t(x, y) === EC.MURO && t(x, y + 1) !== EC.MURO && t(x, y + 1) !== EC.CESPED && t(x, y - 1) === EC.MURO && t(x, y - 2) === EC.MURO && x % 3 === 0 && !conTapiz(x - (pl.ox ?? 0), y - (pl.oy ?? 0));
}
function pintarPlanta(pl: EC.Planta, f: string, lugar: EC.Lugar = 'castillo') {
  const tab = lugar === 'taberna', cas = lugar === 'castillo', tie = lugar === 'tienda', alm = lugar === 'almacen', tem = lugar === 'templo';
  const conMadera = tab || alm;
  const est = CN.estiloDe(f), { c, g, R } = lz(pl.w * P, pl.h * P);
  const yeso = mezcla(est.muroL, '#f6ead2', 0.72), canto = mezcla(est.muro, '#d8c8a8', 0.6), piedra = cas ? mezcla(est.muro, '#c49a6c', 0.8) : aclarar(est.muro, -0.45), piedraL = cas ? mezcla(est.muroL, '#d8b488', 0.8) : aclarar(est.muro, -0.35), madera = aclarar(est.madera, 0.15), maderaL = aclarar(est.madera, 0.3);
  const firma = spritePieza(f, 'firma', 0), tipoPiso = PISO[f] ?? 'marmol', ox = pl.ox ?? 0, oy = pl.oy ?? 0; // v0.99.272: plano ampliado
  /** v0.99.126: cada reino tiene su suelo. */
  const piso = (X: number, Y: number, x: number, y: number) => {
    const h = ((x * 73856093) ^ (y * 19349663)) >>> 0;
    switch (tipoPiso) {
      case 'marmol': { const a = (x + y) % 2 ? aclarar(est.muroL, -0.04) : aclarar(est.muroL, -0.14); R(aclarar(a, -0.15), X, Y, P, P); R(aclarar(a, -0.05), X + 1, Y + 1, P - 2, P - 2); if (h % 5 === 0) R(aclarar(a, -0.25), X + 3 + (h % 7), Y + 4, 5, 1); R('#ffffff22', X + 2, Y + 2, 4, 1); break; }
      case 'tatami': R('#a8a070', X, Y, P, P); R('#c8c090', X + 1, Y + 1, P - 2, P - 2); for (let k = 2; k < P; k += 2) R('#b8b080', X + 1, Y + k, P - 2, 1); R('#2a4a2a', X, Y, P, 1); R('#2a4a2a', X, Y, 1, P); break;
      case 'metal': R('#4a4a52', X, Y, P, P); R('#5a5a62', X + 1, Y + 1, P - 2, P - 2); for (const [a, b] of [[2, 2], [13, 2], [2, 13], [13, 13]]) R('#8a8a92', X + a, Y + b, 1, 1); if (h % 4 === 0) { R('#3a3a42', X + 4, Y + 6, 8, 4); for (let k = 5; k < 12; k += 2) R('#2a2a30', X + k, Y + 6, 1, 4); } break;
      case 'ceniza': R(piedra, X, Y, P, P); R(piedraL, X + 1, Y + 1, 6, 6); R(piedraL, X + 9, Y + 8, 6, 7); if (h % 3 === 0) for (let k = 0; k < 6; k++) R('#00000040', X + 4 + k, Y + 9 + (k % 2), 1, 1); if (h % 7 === 0) R('#ff6a2a55', X + 7, Y + 7, 2, 2); break;
      case 'obsidiana': R('#1a1214', X, Y, P, P); R('#241a1c', X + 1, Y + 1, P - 2, P - 2); if (h % 3 === 0) for (let k = 0; k < 10; k++) R('#8a1a10', X + 3 + k, Y + 4 + Math.round(Math.sin(k + h) * 2), 1, 1); break;
      case 'cristal': R('#2a2244', X, Y, P, P); R((x + y) % 2 ? '#3a2e5a' : '#342a52', X + 1, Y + 1, P - 2, P - 2); if (h % 4 === 0) R('#bfa8ff', X + 7, Y + 7, 2, 2); R('#ffffff18', X + 1, Y + 1, P - 2, 1); break;
      default: R((x + y) % 2 ? piedra : piedraL, X, Y, P, P); R('#00000022', X, Y + 15, P, 1);
    }
  };
  for (let y = 0; y < pl.h; y++) for (let x = 0; x < pl.w; x++) {
    const t = pl.t[y * pl.w + x], X = x * P, Y = y * P, suelo = (y > 0 && pl.t[(y - 1) * pl.w + x] !== EC.MURO) || t !== EC.MURO;
    const base = () => { if (tie) { const h = ((x * 73856093) ^ (y * 19349663)) >>> 0; R('#6a5a3a', X, Y, P, P); R('#7a6a44', X + 1, Y + 1, P - 2, P - 2); if (h % 3 === 0) R('#5a7a32', X + 2 + (h % 9), Y + 3 + (h % 7), 2, 3); if (h % 5 === 1) R('#4a3a22', X + 6, Y + 9, 3, 2); return; } const lx = x - ox, ly = y - oy, m = conMadera || t === EC.MADERA || (cas && lx >= 0 && lx < 27 && ly < 24 && t !== EC.SUELO && t !== EC.ALFOMBRA && t !== EC.CESPED && ((lx < 7 || lx > 19) && ly < 13 || lx > 17 && ly > 15)); if (m) { R(madera, X, Y, P, P); R(maderaL, X, Y + 7, P, 1); R(maderaL, X + ((y % 2) * 8), Y, 1, 7); } else { piso(X, Y, x, y); if (cas) R('#ffe2b455', X, Y, P, P); } };
    switch (t) {
      case EC.MURO: {
        const abajoSuelo = y + 1 < pl.h && pl.t[(y + 1) * pl.w + x] !== EC.MURO;
        if (tie) { R('#4a3e2a', X, Y, P, P); if (abajoSuelo) { R('#c8b48a', X, Y + 2, P, 14); R('#e0d0a8', X, Y + 2, P, 2); R('#a8946a', X + (x % 2 ? 15 : 0), Y + 2, 1, 14); R('#8a7a52', X, Y + 14, P, 2); } else { R('#b8a47a', X + 2, Y + 2, P - 4, P - 4); } break; }
        R(cas ? canto : aclarar(est.muro, -0.6), X, Y, P, P);
        if (cas && !abajoSuelo) { const cerca = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => { const t2 = pl.t[(y + dy) * pl.w + x + dx]; return t2 !== undefined && t2 !== EC.MURO; }); const osc = aclarar(canto, -0.14); if (cerca || x === 0 || y === 0) { R(canto, X, Y, P, P); R(osc, X, Y + 7, P, 1); R(osc, X + (y % 2) * 8, Y, 1, 7); R(osc, X + ((y + 1) % 2) * 8, Y + 8, 1, 8); } else { const h = ((x * 73856093) ^ (y * 19349663)) >>> 0; R('#5a9048', X, Y, P, P); R('#68a052', X + (h % 6), Y + (h % 9), 7, 4); for (let k = 0; k < 3; k++) R('#7cb45e', X + ((h >> k) % 14), Y + ((h >> (k + 3)) % 14), 1, 2); if (h % 5 === 0) { R('#2f6a34', X + 3, Y + 4, 10, 8); R('#478a44', X + 4, Y + 3, 7, 6); } } }
        if (cas && abajoSuelo && ventanaEn(pl, x, y)) { const v = luzSalon.f().vidrio; R(yeso, X, Y + 2, P, 10); R(madera, X, Y + 12, P, 4); R(maderaL, X, Y + 12, P, 1); R(aclarar(est.madera, 0.2), X + 2, Y + 1, 12, 11); R(v, X + 3, Y + 2, 10, 9); R('#ffffff66', X + 4, Y + 2, 2, 9); R(aclarar(est.madera, 0.2), X + 7, Y + 2, 2, 9); R(aclarar(est.madera, 0.2), X + 3, Y + 6, 10, 1); R(est.techoL, X, Y + 1, 3, 11); R(est.techoL, X + 13, Y + 1, 3, 11); R(est.adorno, X, Y, P, 1); break; }
        if (abajoSuelo) { R(est.muro, X, Y + 4, P, 12); R(est.muroL, X, Y + 4, P, 2); if (cas && (((y - oy) === 0 && (x - ox) % 3 === 1 && (x - ox) > 7 && (x - ox) < 19) || ((y - oy) === 1 && ((x - ox) === 3 || (x - ox) === 23)) || ((y - oy) === 15 && ((x - ox) === 4 || (x - ox) === 21)))) { R(est.techo, X + 3, Y + 3, 10, 12); R(est.adorno, X + 3, Y + 3, 10, 2); R(est.adorno, X + 6, Y + 7, 4, 4); R(aclarar(est.techo, -0.3), X + 3, Y + 13, 2, 2); R(aclarar(est.techo, -0.3), X + 11, Y + 13, 2, 2); R('#e8c84a', X + 2, Y + 3, 12, 1); continue; } if (cas) { R(yeso, X, Y + 2, P, 9); if (x % 4 === 1) { R(est.adorno, X + 4, Y + 3, 8, 7); R('#8ab8d8', X + 5, Y + 4, 6, 3); R('#5a9048', X + 5, Y + 7, 6, 2); } R('#e8c84a', X, Y + 11, P, 1); R(madera, X, Y + 12, P, 4); R(maderaL, X, Y + 12, P, 1); R('#00000040', X + (x % 2 ? 0 : 8), Y + 12, 1, 4); } else { for (let k = 0; k < 2; k++) R('#00000030', X + (k * 8 + (y % 2) * 4) % 16, Y + 6, 1, 10); R('#00000030', X, Y + 10, P, 1); } }
        void suelo; break;
      }
      case EC.SUELO: base(); if (cas && y > 0 && pl.t[(y - 1) * pl.w + x] === EC.MURO) R('#00000038', X, Y, P, 3); break;
      case EC.ALFOMBRA: R(piedra, X, Y, P, P); R(est.adorno, X + 1, Y, 14, P); R(aclarar(est.adorno, -0.35), X + 1, Y, 1, P); R(aclarar(est.adorno, -0.35), X + 14, Y, 1, P); if (y % 3 === 0) R(aclarar(est.adorno, 0.4), X + 7, Y + 7, 2, 2); break;
      case EC.COLUMNA: base(); R('#00000040', X + 2, Y + 12, 13, 4); R(est.muroL, X + 3, Y - 10, 10, 24); R(est.muro, X + 9, Y - 10, 4, 24); R(est.adorno, X + 2, Y - 12, 12, 3); R(est.adorno, X + 2, Y + 12, 12, 2); break;
      case EC.TRONO: R(est.adorno, X, Y, P, P); R(aclarar(est.madera, -0.2), X + 1, Y - 12, 14, 26); R(est.techoL, X + 3, Y - 9, 10, 14); R('#e8c84a', X + 1, Y - 14, 14, 3); R('#e8c84a', X + 7, Y - 16, 2, 3); R(est.adorno, X + 2, Y + 4, 12, 5); break;
      case EC.PUERTA: R(aclarar(est.muro, -0.6), X, Y, P, P); R(est.madera, X + 1, Y, 14, P); R(aclarar(est.madera, 0.3), X + 7, Y, 2, P); R('#e8c84a', X + 10, Y + 7, 2, 2); break;
      case EC.MESA: if (tab || alm) { base(); R('#00000050', X + 1, Y + 12, 14, 4); R(aclarar(est.madera, -0.1), X, Y + 1, P, 10); R(maderaL, X, Y + 1, P, 2); R(aclarar(est.madera, -0.45), X + 2, Y + 11, 2, 4); R(aclarar(est.madera, -0.45), X + 12, Y + 11, 2, 4);
          const hh = ((x * 31 + y * 17) % 3); R('#c8c8b0', X + 3 + hh, Y - 2, 4, 5); R('#f2e8c0', X + 3 + hh, Y - 3, 4, 1); R('#8a6a3a', X + 7 + hh, Y - 1, 1, 3); if (hh !== 1) { R('#3a6a2a', X + 10, Y - 4, 3, 7); R('#2a4a1a', X + 11, Y - 6, 1, 2); } break; }
        base(); R('#00000040', X + 1, Y + 12, 14, 3); R(madera, X, Y + 2, P, 9); R(maderaL, X, Y + 2, P, 2); R('#e8dcc0', X + 3, Y + 4, 6, 4); R('#c83a2a', X + 10, Y + 4, 2, 2); break;
      case EC.ESTANTE: if (tab || alm) { R(aclarar(est.muro, -0.6), X, Y, P, P); R(madera, X, Y - 8, P, 24); for (let k = 0; k < 3; k++) { R(maderaL, X, Y - 8 + k * 8 + 7, P, 1); for (let b = 0; b < 4; b++) { const col = ['#3a6a2a', '#8a2a2a', '#c8a24a', '#2a4a6a'][(b + k + x) % 4]; R(col, X + 1 + b * 4, Y - 6 + k * 8, 3, 6); R(col, X + 2 + b * 4, Y - 8 + k * 8, 1, 2); } } break; }
        R(aclarar(est.muro, -0.6), X, Y, P, P); R(madera, X, Y - 8, P, 24); for (let k = 0; k < 3; k++) { R(maderaL, X, Y - 8 + k * 8 + 7, P, 1); for (let b = 0; b < 5; b++) R(['#8a2a2a', '#2a4a8a', '#3a6a2a', '#8a6a2a', '#5a2a6a'][(b + k + x) % 5], X + 1 + b * 3, Y - 6 + k * 8, 2, 6); } break;
      case EC.ARMERO: base(); R(madera, X + 1, Y - 6, 14, 3); R(madera, X + 1, Y + 9, 14, 3); for (let k = 0; k < 3; k++) { R('#c8c8d0', X + 3 + k * 5, Y - 10, 1, 22); R('#8a8a92', X + 2 + k * 5, Y - 10, 3, 3); } break;
      case EC.BRASERO: base(); R('#2a2a2a', X + 4, Y + 6, 8, 8); R('#4a4a4a', X + 3, Y + 4, 10, 3); break;
      case EC.FIRMA: base(); R('#00000040', X - 4, Y + 10, 24, 6); g.drawImage(firma, X + 8 - 14, Y + 16 - 28, 28, 28 * firma.height / firma.width); break;
      case EC.ESTANDARTE: R(cas ? canto : aclarar(est.muro, -0.6), X, Y, P, P); R(cas ? yeso : est.muro, X, Y + 4, P, 12); R(est.adorno, X + 3, Y + 2, 10, 13); R(aclarar(est.adorno, -0.3), X + 3, Y + 13, 10, 2); R(est.techoL, X + 6, Y + 5, 4, 4); break;
      case EC.VENTANA: if (cas) { const v = luzSalon.f().vidrio; R(canto, X, Y, P, P); R(yeso, X, Y + 2, P, 10); R(madera, X, Y + 12, P, 4); R(aclarar(est.madera, 0.2), X + 2, Y + 1, 12, 11); R(v, X + 3, Y + 2, 10, 9); R('#ffffff66', X + 4, Y + 2, 2, 9); R(aclarar(est.madera, 0.2), X + 7, Y + 2, 2, 9); R(aclarar(est.madera, 0.2), X + 3, Y + 6, 10, 1); break; }
        if (tem) { R(aclarar(est.muro, -0.6), X, Y, P, P); R(est.muro, X, Y + 2, P, 14); R('#2a1a3a', X + 4, Y + 2, 8, 13); for (let k = 0; k < 6; k++) R(['#c83a3a', '#3a6ac8', '#e8c84a', '#3a9a5a', '#9a3ac8', '#e87a2a'][(k + x) % 6], X + 5 + (k % 2) * 3, Y + 4 + Math.floor(k / 2) * 4, 3, 3); R('#e8c84a', X + 4, Y + 1, 8, 1); break; }
        R(aclarar(est.muro, -0.6), X, Y, P, P); R(est.muro, X, Y + 4, P, 12); R('#8ab8e8', X + 4, Y + 5, 8, 9); R('#c8e0ff', X + 4, Y + 5, 3, 9); R(est.madera, X + 7, Y + 5, 2, 9); break;
      case EC.MADERA: base(); break;
      case EC.CESPED: { const hh = ((x * 73856093) ^ (y * 19349663)) >>> 0; R('#3a7a32', X, Y, P, P); R('#4a8a3a', X + (hh % 5), Y + (hh % 7), 6, 4); for (let k = 0; k < 4; k++) R('#5aa04a', X + ((hh >> k) % 14), Y + ((hh >> (k + 3)) % 14), 1, 2); if (hh % 6 === 0) { R(['#f2e04a', '#e84a6a', '#f8f8f8'][hh % 3], X + 6, Y + 6, 2, 2); } break; }
      case EC.ESTANQUE: { R('#6a6a72', X, Y, P, P); const bor = (dx: number, dy: number) => pl.t[(y + dy) * pl.w + x + dx] !== EC.ESTANQUE; R('#2a5a8a', X + (bor(-1, 0) ? 3 : 0), Y + (bor(0, -1) ? 3 : 0), P - (bor(-1, 0) ? 3 : 0) - (bor(1, 0) ? 3 : 0), P - (bor(0, -1) ? 3 : 0) - (bor(0, 1) ? 3 : 0)); R('#4a8ac8', X + 4, Y + 6, 6, 1); R('#8ac8f8', X + 9, Y + 10, 3, 1); if ((x + y) % 3 === 0) { R('#3a8a3a', X + 5, Y + 9, 4, 3); R('#f2a8c8', X + 6, Y + 9, 2, 1); } break; }
      case EC.ARRIATE: R('#3a7a32', X, Y, P, P); R('#00000040', X + 1, Y + 12, 15, 4); R('#8a8a86', X + 1, Y + 4, 14, 10); R('#a8a8a4', X + 1, Y + 4, 14, 2); R('#4a3a2a', X + 2, Y + 6, 12, 3); R('#2a6a2a', X + 2, Y - 4, 12, 10); R('#3a8a3a', X + 4, Y - 6, 8, 6); for (const [a, b, c] of [[4, -3, '#e84a6a'], [9, -5, '#f2d24a'], [11, -1, '#a86ae8'], [6, 0, '#f8f8f8']] as [number, number, string][]) R(c, X + a, Y + b, 2, 2); break;
      case EC.TESORO: base(); R('#00000050', X, Y + 11, P, 5); R('#a8822a', X + 1, Y + 4, 14, 9); R('#f2c84a', X + 2, Y + 1, 12, 9); R('#f2c84a', X + 5, Y - 3, 6, 5); R('#fff0a0', X + 4, Y + 2, 2, 2); R('#fff0a0', X + 9, Y - 1, 2, 2); R('#e82a3a', X + 11, Y + 5, 2, 2); R('#2a8ae8', X + 3, Y + 7, 2, 2); break;
      case EC.VITRINA: base(); R('#00000050', X + 1, Y + 12, 15, 4); R(aclarar(est.madera, -0.2), X + 1, Y + 6, 14, 8); R('#e8c84a', X + 1, Y + 6, 14, 1); R('#bfe8ff40', X + 2, Y - 8, 12, 14); R('#ffffff70', X + 3, Y - 7, 1, 12); R(est.madera, X + 2, Y - 9, 12, 1); R(['#e82a3a', '#2a8ae8', '#2ac86a', '#f2c84a'][(x + y) % 4], X + 6, Y - 2, 4, 4); break;
      case EC.CAJA: { base(); const hh = (x * 7 + y * 13) % 3; R('#00000040', X + 1, Y + 12, 15, 4); R('#8a6a3a', X + 1, Y - 2, 14, 15); R('#a8844a', X + 1, Y - 2, 14, 2); R('#6a4a22', X + 1, Y + 5, 14, 1); R('#6a4a22', X + 7, Y - 2, 1, 15);
        if (hh === 0) { R('#7a5a2a', X + 3, Y - 12, 10, 10); R('#9a7a42', X + 3, Y - 12, 10, 2); R('#5a3a1a', X + 7, Y - 12, 1, 10); } else if (hh === 1) { R('#d8c8a0', X + 3, Y - 7, 9, 6); R('#b8a880', X + 3, Y - 7, 9, 1); } break; }
      case EC.ALTAR: base(); R('#00000050', X, Y + 12, P, 4); R(est.muroL, X, Y - 2, P, 14); R(aclarar(est.muroL, 0.2), X, Y - 3, P, 3); R(est.adorno, X, Y + 2, P, 6); R('#e8c84a', X, Y + 2, P, 1);
        if (x % 2 === 1) { R('#e8c84a', X + 6, Y - 12, 4, 9); R('#e8c84a', X + 3, Y - 10, 10, 2); } else { R('#f2ecd8', X + 6, Y - 9, 3, 6); R('#ffd070', X + 7, Y - 11, 1, 2); } break;
      case EC.CATRE: base(); R('#00000040', X, Y + 11, P, 4); R('#6a4a2a', X, Y + 2, P, 10); R('#8a7a5a', X, Y + 1, P, 8); R('#a8987a', X, Y + 1, P, 2); if (x % 2 === 0) R('#e8e0c8', X + 1, Y + 2, 6, 5); break;
      case EC.BARRA: base(); R('#00000050', X, Y + 12, P, 4); R(aclarar(est.madera, -0.15), X, Y - 2, P, 14); R(maderaL, X, Y - 3, P, 3); R(aclarar(est.madera, -0.4), X, Y + 4, P, 1); if (x % 3 === 0) { R('#c8a24a', X + 5, Y - 8, 4, 5); R('#ffffff', X + 5, Y - 9, 4, 1); } break;
      case EC.BARRIL: base(); R('#00000040', X + 2, Y + 12, 12, 4); R('#6a4022', X + 2, Y - 4, 12, 17); R('#8a5a30', X + 4, Y - 4, 3, 17); R('#3a3a3a', X + 2, Y - 1, 12, 2); R('#3a3a3a', X + 2, Y + 8, 12, 2); R('#4a2a12', X + 4, Y - 5, 8, 2); break;
      case EC.CHIMENEA: R(aclarar(est.muro, -0.6), X, Y, P, P); R(aclarar(est.muro, -0.2), X, Y - 12, P, 28); R(est.muroL, X, Y - 12, P, 2); R('#1a1010', X + (x % 2 ? 0 : 3), Y + 2, 13, 12); R('#3a2a20', X, Y + 13, P, 3); break;
      case EC.BANCO: if (tab) { base(); for (const ox of [1, 9]) { R('#00000040', X + ox, Y + 10, 6, 3); R(madera, X + ox, Y + 4, 6, 3); R(maderaL, X + ox, Y + 4, 6, 1); R(aclarar(est.madera, -0.4), X + ox + 1, Y + 7, 1, 5); R(aclarar(est.madera, -0.4), X + ox + 4, Y + 7, 1, 5); } break; }
        base(); R('#00000040', X + 1, Y + 11, 14, 3); R(madera, X, Y + 4, P, 6); R(maderaL, X, Y + 4, P, 2); break;
    }
  }
  return c;
}

/** v0.99.496 (H019): ramos de flores sobre el suelo y los bancos. */
function ponerFlores(c: HTMLCanvasElement, l: { x: number; y: number }[] = []) {
  const g = c.getContext('2d')!, R = (col: string, x: number, y: number, w: number, h: number) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  l.forEach((f, k) => { const X = f.x * P, Y = f.y * P; R('#00000040', X + 3, Y + 12, 11, 3); R('#8a6a4a', X + 4, Y + 8, 8, 6); R('#a8845c', X + 4, Y + 8, 8, 1); R('#2f6a34', X + 2, Y + 1, 12, 8); R('#4a8f48', X + 3, Y, 10, 5);
    [[2, 2], [6, 0], [10, 2], [4, 5], [8, 5], [11, 6]].forEach(([a, b], i) => { R(['#f6eee6', '#f0a0b8', '#e8c84a'][(i + k) % 3], X + a, Y + b, 3, 3); R('#fff8e8', X + a + 1, Y + b + 1, 1, 1); }); });
}
/** v0.99.496 (H019): el Rey de incógnito: los colores vivos de su ropa y la corona, en pardo (la piel, y lo que ya es pardo, no cambia). */
const pardos = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
export function deIncognito(s: HTMLCanvasElement): HTMLCanvasElement {
  let c = pardos.get(s); if (c) return c;
  c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const g = c.getContext('2d')!; g.drawImage(s, 0, 0); const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const [r, v, a] = [d[i], d[i + 1], d[i + 2]], mx = Math.max(r, v, a), mn = Math.min(r, v, a), tono = r === mx && mx > mn ? 60 * (v - a) / (mx - mn) : 99, piel = tono >= 9 && tono <= 38; if (piel || mx - mn < mx * 0.3) continue; const l = 0.25 + (r * 0.4 + v * 0.45 + a * 0.15) / 255; d[i] = Math.min(255, 118 * l * 1.25); d[i + 1] = Math.min(255, 90 * l * 1.25); d[i + 2] = Math.min(255, 62 * l * 1.25); }
  g.putImageData(im, 0, 0); pardos.set(s, c); return c;
}
/** v0.99.135: gente que pasea por cada interior. */
const CORTESANOS: Record<EC.Lugar, string[]> = { castillo: ['Cortesano', 'Criado', 'Escriba'], taberna: ['Parroquiano', 'Moza', 'Juglar'], tienda: ['Soldado', 'Mensajero', 'Explorador'],
  almacen: ['Estibador', 'Mozo', 'Contable'], templo: ['Fiel', 'Novicio', 'Peregrino'] };
// ---------------- escena ----------------
/** v0.99.437: la letra de la interfaz también en los diálogos de las escenas */
const LETRA = "'Atkinson Hyperlegible', 'Segoe UI', sans-serif";
export function iniciarCastillo(cx: ContextoCastillo) {
  let ambT = 3;
  const e = cx.escena, lugar = e.lugar ?? 'castillo', NL = EC.NOMBRE_LUGAR[lugar];
  const pl = cx.deco?.planta ?? EC.planta(lugar), PT = cx.deco?.planta ? SR.puntosEn(pl) : EC.puntos(lugar), est = CN.estiloDe(cx.faccion), fondo = pintarPlanta(pl, cx.faccion, lugar); ponerFlores(fondo, e.flores);
  const sprAct = new Map<string, HTMLCanvasElement>(), guardiaS = cx.guardia();
  // v0.99.272: ventanas y fuegos del plano (para los rayos de luz y la iluminación)
  const VENT0: [number, number][] = cx.deco?.planta ? pl.t.flatMap((t, k) => (t === EC.VENTANA ? [[k % pl.w, Math.floor(k / pl.w)] as [number, number]] : [])) : EC.VENTANAS[lugar];
  const VENT = lugar === 'castillo' ? [...VENT0, ...pl.t.flatMap((_t, k) => (ventanaEn(pl, k % pl.w, Math.floor(k / pl.w)) ? [[k % pl.w, Math.floor(k / pl.w)] as [number, number]] : []))] : VENT0;
  const FUEGOS = pl.t.flatMap((t, k) => (t === EC.BRASERO || t === EC.CHIMENEA ? [{ x: k % pl.w + 0.5, y: Math.floor(k / pl.w) + 0.4, r: t === EC.CHIMENEA ? 5 : 3.6 }] : []));
  const luzC = document.createElement('canvas');
  const esLuz = (id: string) => /^(candelabro|farol_pie|brasero_deco|candil_pared)_/.test(id);
  /** v0.99.180: casillas con muebles (se recalcula cada fotograma) */
  let ocupadas = new Set<number>();
  const solido = (x: number, y: number) => { const tx = Math.floor(x), ty = Math.floor(y); return tx < 0 || ty < 0 || tx >= pl.w || ty >= pl.h || EC.SOLIDOS.has(pl.t[ty * pl.w + tx]) || ocupadas.has(ty * pl.w + tx); };
  const actores = new Map<string, ActorV>();
  const nuevo = (id: string, def: EC.Actor | null, p: { x: number; y: number }): ActorV => ({ def, id, x: p.x, y: p.y, ruta: [], gesto: null, fuera: false, saltoT: 0, dir: 0, paso: 0 });
  if (!e.sinDama) actores.set('dama', nuevo('dama', { id: 'dama', nombre: cx.dama.nombre, retrato: cx.dama.retrato, aspecto: 'dama', en: e.damaEn ?? 'vestibulo' }, e.damaEn ? PT[e.damaEn] : { x: PT.vestibulo.x - 1, y: PT.vestibulo.y }));
  for (const a of e.actores) { actores.set(a.id, nuevo(a.id, a, PT[a.en])); }
  /** v0.99.126: cortesanos que pasean por el castillo (dan vida; no intervienen en el guion). */
  const PASEO: EC.Punto[] = ['izq2', 'der2', 'biblio', 'mapas', 'capilla', 'armeria', 'vestibulo', 'fuera_izq', 'fuera_der'];
  const cortesanos: ActorV[] = ((lugar === 'tienda' ? ['guardia', 'criado', 'guardia'] : ['noble', 'criado', 'consejero']) as EC.Aspecto[]).map((asp, k) => { const a = nuevo('cort' + k, { id: 'cort' + k, nombre: CORTESANOS[lugar][k], retrato: '🙂', aspecto: asp, en: PASEO[k * 3], color: k === 0 ? aclarar(est.techoL, -0.2) : undefined }, PT[PASEO[k * 3]]); a.saltoT = -(2 + k * 3); return a; });
  for (const c of cortesanos) actores.set(c.id, c);
  let separado = false;
  const rey = { x: PT.puerta.x as number, y: PT.puerta.y as number, dir: 1 as Dir, paso: 0, mov: false };
  const encontradas = new Set<number>();
  let i = 0, fase: 'guion' | 'elige' | 'tras' | 'salida' = 'guion', tras: EC.Paso[] = [], eligio: 'a' | 'b' | null = null, cumplio = false;
  let texto: { q: string; x: string; t: number } | null = null, espera = 0, temblor = 0, oscuro = 0, luz = 0, aviso = '', avisoT = 0, fin = false, ult = performance.now(), anim = 0;
  const parts: { x: number; y: number; vx: number; vy: number; t: number; col: string }[] = [];
  const ondas: { t: number }[] = [];

  // ---- interfaz ----
  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:50;background:#000';
  document.body.appendChild(cv);
  let altoCaja = 0, subeCaja = 0; // v0.99.496 (H019): mientras se habla, la cámara sube lo que ocupa el cuadro de texto (antes tapaba al Rey)
  const g = cv.getContext('2d')!;
  const rs = () => { cv.width = innerWidth; cv.height = innerHeight; g.imageSmoothingEnabled = false; }; rs(); addEventListener('resize', rs);
  const ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;z-index:51;pointer-events:none;touch-action:none;user-select:none;-webkit-user-select:none;font-family:inherit';
  document.body.appendChild(ui);
  const tactil = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  let joy = { x: 0, y: 0 };
  const mandos: HTMLElement[] = []; // v0.99.182: se esconden al decorar (tapan la barra de muebles)
  if (tactil) {
    const base = document.createElement('div'), knob = document.createElement('div');
    base.style.cssText = 'position:absolute;left:max(18px,env(safe-area-inset-left));bottom:max(24px,env(safe-area-inset-bottom));width:140px;height:140px;border-radius:50%;background:rgba(255,255,255,0.10);border:2px solid rgba(255,255,255,0.3);pointer-events:auto;touch-action:none';
    knob.style.cssText = 'position:absolute;left:45px;top:45px;width:50px;height:50px;border-radius:50%;background:rgba(255,232,160,0.55);border:2px solid #fff6';
    base.appendChild(knob); ui.appendChild(base); mandos.push(base);
    const mover = (ev: PointerEvent) => { const b = base.getBoundingClientRect(); let dx = ev.clientX - (b.left + 70), dy = ev.clientY - (b.top + 70); const l = Math.hypot(dx, dy), m = 55; if (l > m) { dx = dx / l * m; dy = dy / l * m; } knob.style.left = 45 + dx + 'px'; knob.style.top = 45 + dy + 'px'; joy = Math.hypot(dx, dy) > 12 ? { x: dx / m, y: dy / m } : { x: 0, y: 0 }; };
    base.addEventListener('pointerdown', (ev) => { base.setPointerCapture(ev.pointerId); mover(ev); });
    base.addEventListener('pointermove', (ev) => { if (base.hasPointerCapture(ev.pointerId)) mover(ev); });
    const suelta = () => { joy = { x: 0, y: 0 }; knob.style.left = knob.style.top = '45px'; };
    base.addEventListener('pointerup', suelta); base.addEventListener('pointercancel', suelta);
    const b = document.createElement('button'); b.textContent = '🔍'; b.style.cssText = 'position:absolute;right:calc(24px + env(safe-area-inset-right));bottom:calc(30px + env(safe-area-inset-bottom));width:76px;height:76px;border-radius:50%;font-size:32px;background:rgba(251,246,234,0.92);color:#33281a;border:3px solid #c8a24a;pointer-events:auto;touch-action:none';
    b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); accion(); }); ui.appendChild(b); mandos.push(b);
  }
  const btnSalir = document.createElement('button'); btnSalir.textContent = '🚪 Salir';
  btnSalir.style.cssText = 'position:absolute;right:calc(12px + env(safe-area-inset-right));top:calc(12px + env(safe-area-inset-top));padding:6px 12px;font-size:15px;background:#fbf6ea;color:#8a3a1e;font-weight:600;border:2px solid #c8a24a;border-radius:8px;pointer-events:auto';
  btnSalir.addEventListener('click', () => salir()); ui.appendChild(btnSalir);
  // v0.99.180: modo decorar (solo en tu castillo)
  let decorando = false, girando = false, selMueble: IdMueble | null = null, camUlt = { cxm: 0, cym: 0, T: 32 };
  const barraDeco = document.createElement('div');
  barraDeco.style.cssText = 'position:absolute;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);display:none;flex-wrap:wrap;justify-content:center;gap:6px;width:min(96vw,900px);padding:8px;background:rgba(251,246,234,0.97);border:2px solid #c8a040;border-radius:10px;pointer-events:auto;color:#33281a;font-size:13px';
  ui.appendChild(barraDeco);
  let catDeco = 'ganados';
  const pintarBarra = () => {
    const cat = cx.deco?.catalogo?.() ?? [], estrecho = innerWidth < 600;
    // v0.99.272: pestañas por tipo, miniaturas pixel art y botón de fabricar
    const cats = [...new Set(cat.map((m) => m.cat))];
    if (!cats.includes(catDeco)) catDeco = cats[0] ?? 'ganados';
    const NOMC: Record<string, string> = { ganados: 'Trofeos ganados', muebles: 'Muebles', arte: 'Arte', plantas: 'Plantas', trofeos: 'Armas y trofeos', luces: 'Luces', tesoros: 'Tesoros', pared: 'Pared', alfombras: 'Alfombras' };
    const enCat = cat.filter((m) => m.cat === catDeco), vis = enCat.filter((m) => m.n > 0 || m.sabe || catDeco === 'ganados'), ocultos = enCat.length - vis.length;
    const sel = cat.find((m) => m.id === selMueble);
    barraDeco.style.flexWrap = 'wrap'; barraDeco.style.justifyContent = 'center';
    barraDeco.innerHTML = `<div style="width:100%;display:flex;flex-wrap:${estrecho ? 'nowrap' : 'wrap'};overflow-x:auto;gap:4px;justify-content:${estrecho ? 'flex-start' : 'center'}">${cats.map((c) => `<button data-cat="${c}" style="flex:none;padding:3px 8px;border-radius:5px;border:1px solid #8a6a3a;background:${c === catDeco ? '#e8c874' : '#fffdf6'};color:#33281a;font-size:12px;cursor:pointer">${NOMC[c] ?? c}</button>`).join('')}</div>`
      + `<div style="width:100%;font-size:12px;text-align:center;color:#5a4a32">${cx.deco?.resumen?.() ?? ''}${sel ? ` · <b>${sel.nombre}</b> x${sel.n}${sel.coste ? ` · fabricar: ${sel.coste}` : ''}${sel.n || !sel.coste ? '' : sel.sabe ? '' : ` · ${sel.como}`}` : ' · Elige una pieza y toca el suelo (o un muro, si es de pared); toca una puesta para quitarla.'} <button data-girar style="margin-left:6px;padding:4px 12px;border-radius:5px;border:1px solid #8a6a3a;background:${girando ? '#8a3a1e' : '#fffdf6'};color:${girando ? '#fff' : '#33281a'};cursor:pointer;font-size:13px">${girando ? 'Toca lo que quieras girar' : 'Girar'}</button>${sel?.sabe && cx.deco?.fabricar ? ` <button data-fab="${sel.id}" style="margin-left:6px;padding:2px 10px;border-radius:5px;border:1px solid #ffd24a;background:${sel.paga ? '#3a7a2a' : '#e8dfc8'};color:${sel.paga ? '#fff' : '#75654c'};cursor:pointer;font-size:12px">Fabricar</button>` : ''}</div>`
      + `<div style="width:100%;display:flex;flex-wrap:${estrecho ? 'nowrap' : 'wrap'};overflow-x:auto;gap:4px;justify-content:${estrecho ? 'flex-start' : 'center'};max-height:${estrecho ? 'none' : '132px'};overflow-y:auto">`
      + vis.map((m) => { const sp = spritePiezaDeco(m.id, est.adorno); return `<button data-m="${m.id}" title="${(m.nombre + ' · ' + (m.coste ? 'fabricar: ' + m.coste : m.como)).replace(/"/g, '&quot;')}" style="position:relative;flex:none;width:44px;height:48px;padding:0;border-radius:6px;border:2px solid ${m.id === selMueble ? '#c8842a' : m.n ? '#c8a874' : '#ddd2b8'};background:${m.n ? '#fffdf6' : '#efe7d4'};cursor:pointer"><img src="${miniatura(sp, m.id + est.adorno, 40)}" width="40" height="40" style="image-rendering:pixelated;opacity:${m.n || m.sabe ? 1 : 0.4}"><span style="position:absolute;right:2px;bottom:0;font-size:10px;color:${m.n ? '#fff' : '#a89878'}">${m.n}</span></button>`; }).join('')
      + (ocultos ? `<div style="flex:none;align-self:center;font-size:11px;color:#75654c;padding:0 6px">+${ocultos} planos por aprender (mejora el castillo)</div>` : '') + '</div>';
  };
  barraDeco.addEventListener('click', (ev) => {
    const t = ev.target as HTMLElement; ev.stopPropagation();
    const c = t.closest<HTMLElement>('[data-cat]'); if (c) { catDeco = c.dataset.cat!; cx.sonar('clic', 0.3); pintarBarra(); return; }
    const f = t.closest<HTMLElement>('[data-fab]'); if (f) { const no = cx.deco?.fabricar?.(f.dataset.fab!); if (no) { dice(no); cx.sonar('derrota', 0.25); } else cx.sonar('construir', 0.5); pintarBarra(); return; }
    if (t.closest('[data-girar]')) { girando = !girando; cx.sonar('clic', 0.3); pintarBarra(); return; }
    const b = t.closest<HTMLElement>('[data-m]'); if (!b) return; girando = false; selMueble = b.dataset.m as IdMueble; cx.sonar('clic', 0.3); pintarBarra();
  });
  if (cx.deco?.poner) {
    const bd = document.createElement('button'); bd.textContent = 'Decorar';
    bd.style.cssText = 'position:absolute;right:calc(110px + env(safe-area-inset-right));top:calc(12px + env(safe-area-inset-top));padding:6px 12px;font-size:15px;background:#fbf6ea;color:#8a3a1e;font-weight:600;border:2px solid #c8a040;border-radius:8px;cursor:pointer;pointer-events:auto';
    bd.addEventListener('click', (ev) => { ev.stopPropagation(); decorando = !decorando; bd.textContent = decorando ? 'Hecho' : 'Decorar'; barraDeco.style.display = decorando ? 'flex' : 'none'; for (const m of mandos) m.style.display = decorando ? 'none' : ''; if (decorando) pintarBarra(); });
    ui.appendChild(bd);
  }
  function tocarDeco(ev: MouseEvent) {
    const r = cv.getBoundingClientRect(), px = (ev.clientX - r.left) * (cv.width / r.width), py = (ev.clientY - r.top) * (cv.height / r.height);
    const tx = Math.floor((px + camUlt.cxm) / camUlt.T), en = (y: number) => cx.deco?.piezas().some((q) => q.x === tx && q.y === y);
    let ty = Math.floor((py + camUlt.cym) / camUlt.T); if (girando && !en(ty) && en(ty + 1)) ty++; // las piezas altas se tocan por arriba, no solo por los pies
    const hay = en(ty);
    const no = girando ? (hay ? cx.deco?.girar?.(tx, ty) ?? null : 'Ahí no hay nada que girar.') : hay ? cx.deco?.quitar?.(tx, ty) ?? null : selMueble ? cx.deco?.poner?.(selMueble, tx, ty) ?? null : 'Elige primero un mueble de la barra.';
    if (no) { dice(no); cx.sonar('derrota', 0.25); } else cx.sonar(hay ? 'clic' : 'construir', 0.4);
    pintarBarra();
  }
  const cartas = document.createElement('div');
  cartas.style.cssText = 'position:absolute;left:50%;bottom:6%;transform:translateX(-50%);display:none;gap:14px;width:min(94vw,760px);pointer-events:auto';
  ui.appendChild(cartas);
  const teclas = new Set<string>();
  const kd = (ev: KeyboardEvent) => {
    if (fin) return; ev.stopImmediatePropagation(); ev.preventDefault();
    if (ev.code === 'Escape') return salir();
    if (fase === 'elige' && (ev.code === 'Digit1' || ev.code === 'Digit2')) return elegir(ev.code === 'Digit1' ? 'a' : 'b');
    teclas.add(ev.code); if (['Space', 'Enter', 'KeyE'].includes(ev.code)) accion();
  };
  const ku = (ev: KeyboardEvent) => { teclas.delete(ev.code); if (!fin) ev.stopImmediatePropagation(); };
  addEventListener('keydown', kd, true); addEventListener('keyup', ku, true);
  /** tocar o pinchar el suelo: el Rey anda hasta allí; si se toca una pista, la mira al llegar */
  let camino: { x: number; y: number }[] = [], miraAlLlegar = false, haAndado = 0;
  cv.addEventListener('mousedown', (ev) => {
    if (decorando) return tocarDeco(ev);
    if (bloqueado()) return accion();
    const r = cv.getBoundingClientRect(), x = ((ev.clientX - r.left) * (cv.width / r.width) + camUlt.cxm) / camUlt.T, y = ((ev.clientY - r.top) * (cv.height / r.height) + camUlt.cym) / camUlt.T;
    const pi = e.pistas.findIndex((p, k) => !encontradas.has(k) && Math.hypot(PT[p.en].x - x, PT[p.en].y - y) < 1.3), c = pistaCerca();
    if (c >= 0 && (pi === c || Math.hypot(rey.x - x, rey.y - y) < 1.2)) { camino = []; return accion(); }
    miraAlLlegar = pi >= 0; camino = PE.caminoA(solido, pl.w, pl.h, rey, pi >= 0 ? PT[e.pistas[pi].en] : { x, y });
  });

  function salir() {
    if (fin) return; fin = true;
    removeEventListener('keydown', kd, true); removeEventListener('keyup', ku, true); removeEventListener('resize', rs); cv.remove(); ui.remove();
    cx.sonar('puerta', 0.6);
    cx.salir({ eligio, pistas: encontradas.size, cumplio });
  }
  const dice = (t: string) => { aviso = t; avisoT = 3.5; };
  const nombreDe = (q: string) => q === 'narr' ? '' : q === 'rey' ? 'Tú' : actores.get(q)?.def?.nombre ?? q;
  const retratoDe = (q: string) => q === 'narr' ? '📜' : q === 'rey' ? '👑' : actores.get(q)?.def?.retrato ?? '❔';
  /** v0.99.126: retrato grande en pixel art (null para el narrador). */
  const retratoImg = (q: string): HTMLCanvasElement | null => {
    if (q === 'narr') return null;
    if (q === 'rey') return RT.retrato(RT.REY, 'rey');
    if (q === 'dama') return RT.DAMAS[e.id] ? RT.retrato(RT.DAMAS[e.id], 'dama:' + e.id) : null;
    const f = RT.ACTORES[`${e.id}:${q}`] ?? RT.fichaGenerica(actores.get(q)?.def?.aspecto ?? 'criado', est.techo, est.adorno, aclarar(est.muro, -0.4));
    return RT.retrato(f, `${e.id}:${q}`);
  };

  /** Camino por casillas (BFS) para que los actores no atraviesen muros. */
  function ruta(de: { x: number; y: number }, a: { x: number; y: number }) {
    const ini = Math.floor(de.y) * pl.w + Math.floor(de.x), obj = Math.floor(a.y) * pl.w + Math.floor(a.x), prev = new Map<number, number>([[ini, -1]]), cola = [ini];
    const libre = (j: number) => j === obj || (!EC.SOLIDOS.has(pl.t[j]) && !ocupadas.has(j));
    while (cola.length) {
      const k = cola.shift()!; if (k === obj) break;
      const x = k % pl.w, y = Math.floor(k / pl.w);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= pl.w || ny >= pl.h) continue; const j = ny * pl.w + nx; if (!prev.has(j) && libre(j)) { prev.set(j, k); cola.push(j); } }
    }
    if (!prev.has(obj)) return [{ x: a.x, y: a.y }];
    const r: { x: number; y: number }[] = []; for (let k = obj; k !== ini && k >= 0; k = prev.get(k)!) r.unshift({ x: (k % pl.w) + 0.5, y: Math.floor(k / pl.w) + 0.5 });
    if (r.length) r[r.length - 1] = { x: a.x, y: a.y };
    return r;
  }
  const quietos = () => [...actores.values()].every((a) => !a.ruta.length || a.id.startsWith('cort'));
  const pasoActual = (): EC.Paso | null => fase === 'guion' ? e.guion[i] ?? null : fase === 'tras' ? tras[i] ?? null : null;
  function siguiente() { i++; texto = null; empezarPaso(); }
  function empezarPaso() {
    const p = pasoActual();
    if (!p) { if (fase === 'tras') { fase = 'salida'; cx.sonar('objetivo', 0.4); } return; }
    switch (p.t) {
      case 'dice': texto = null; break;
      case 'mueve': { const a = actores.get(p.q); if (a) { a.ruta = ruta(a, PT[p.a]); a.gesto = a.gesto === 'rodilla' ? null : a.gesto; } siguiente(); break; }
      case 'gesto': {
        const a = actores.get(p.q);
        if (a) {
          if (p.g === 'sale') { a.gesto = null; a.ruta = ruta(a, PT.puerta); a.fuera = true; }
          else if (p.g === 'levanta') a.gesto = null;
          else if (p.g === 'salta') a.saltoT = 0.8;
          else { a.gesto = p.g; if (p.g === 'cae') cx.sonar('golpe', 0.5); }
        }
        espera = 0.6; break;
      }
      case 'efecto': {
        espera = 0.9;
        if (p.e === 'temblor') { temblor = 1; cx.sonar(cx.faccion === 'tormenta' || cx.faccion === 'draconis' ? 'trueno' : 'obra', 0.6); }
        else if (p.e === 'oscuro') oscuro = 1.6;
        else if (p.e === 'luz') { luz = 1.4; cx.sonar('objetivo', 0.4); }
        else if (p.e === 'campanas') { ondas.push({ t: 0 }, { t: -0.35 }); cx.sonar('campana', 0.7); }
        else { const c = PT.centro, cols = p.e === 'fuego' ? ['#ff6a2a', '#ffb43a', '#ff3a1a'] : ['#ffe680', '#ffffff', '#8ad8ff']; for (let k = 0; k < 70; k++) parts.push({ x: c.x + (Math.random() - 0.5) * 8, y: c.y + (Math.random() - 0.5) * 9, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 3, t: 0.6 + Math.random(), col: cols[k % 3] }); cx.sonar(p.e === 'fuego' ? 'fuego' : 'maquina', 0.6); }
        break;
      }
      case 'elige': fase = 'elige'; mostrarCartas(); break;
      case 'cumple': cumplio = true; cx.cumplir?.(encontradas.size); cx.sonar('victoria', 0.5); fase = 'salida'; break;
      case 'ir': case 'habla': cx.sonar('clic', 0.3); break;
    }
  }
  function mostrarCartas() {
    cartas.style.display = 'flex'; cartas.innerHTML = '';
    // v0.99.182: en el móvil las dos cartas van una encima de otra y por encima de los mandos táctiles
    cartas.style.flexDirection = innerWidth < 600 ? 'column' : 'row'; cartas.style.bottom = '6%';
    for (const c of ['a', 'b'] as const) {
      const o = cx.opciones[c], b = document.createElement('button');
      b.style.cssText = `flex:1;text-align:left;padding:12px 14px;border-radius:10px;border:3px solid ${est.adorno};background:#fbf6ea;color:#33281a;font-size:15px;cursor:pointer`;
      b.innerHTML = `<div style="font-size:12px;opacity:.7">${c === 'a' ? '1' : '2'} · decisión</div><div style="font-weight:bold;font-size:17px;margin:4px 0">${o.texto.replace(/</g, '&lt;')}</div><div style="font-size:13px;opacity:.85;font-style:italic">${o.efecto.replace(/</g, '&lt;')}</div>`;
      b.addEventListener('click', (ev) => { ev.stopPropagation(); elegir(c); });
      cartas.appendChild(b);
    }
  }
  function elegir(c: 'a' | 'b') {
    if (fase !== 'elige') return;
    const no = cx.elegir(c, encontradas.size);
    if (no) { dice(no); cx.sonar('derrota', 0.3); return; }
    eligio = c; cartas.style.display = 'none'; cx.sonar('victoria', 0.5); cx.sonar('aplauso', 0.35);
    fase = 'tras'; tras = e.tras[c]; i = 0; empezarPaso();
  }
  const pistaCerca = () => e.pistas.findIndex((p, k) => !encontradas.has(k) && Math.hypot(PT[p.en].x - rey.x, PT[p.en].y - rey.y) < 1.6);
  function accion() {
    if (fin) return;
    const p = pasoActual();
    if (p?.t === 'dice') { if (texto && texto.t < p.x.length) texto.t = p.x.length; else if (texto) siguiente(); return; }
    if (pistaAbierta && texto) { if (texto.t < texto.x.length) texto.t = texto.x.length; else { texto = null; pistaAbierta = false; } return; }
    const k = pistaCerca();
    if (k >= 0 && fase !== 'elige') { encontradas.add(k); const pi = e.pistas[k]; texto = { q: 'narr', x: `🔍 ${pi.nombre}: ${pi.x}`, t: 0 }; cx.sonar('pagina', 0.6); pistaAbierta = true; }
  }
  let pistaAbierta = false, pasoT = 0;

  // ---- bucle ----
  function mueveActor(a: ActorV, dt: number) {
    if (a.saltoT > 0 && !a.id.startsWith('cort')) a.saltoT -= dt;
    if (!a.ruta.length) return;
    const o = a.ruta[0], dx = o.x - a.x, dy = o.y - a.y, d = Math.hypot(dx, dy), v = (a.id.startsWith('cort') ? 1.4 : 3) * dt;
    if (Math.abs(dx) > Math.abs(dy)) a.dir = dx > 0 ? 2 : 3; else a.dir = dy > 0 ? 0 : 1;
    a.paso += dt;
    if (d <= v) { a.x = o.x; a.y = o.y; a.ruta.shift(); } else { a.x += dx / d * v; a.y += dy / d * v; }
  }
  const bloqueado = () => { const p = pasoActual(); return fase === 'elige' || p?.t === 'dice' || p?.t === 'gesto' || p?.t === 'efecto' || (pistaAbierta && !!texto); };
  function tick(dt: number) {
    if (cx.deco) ocupadas = new Set(cx.deco.piezas().filter((q) => DCO.bloquea(q.id)).map((q) => q.y * pl.w + q.x));
    anim += dt; if (avisoT > 0) avisoT -= dt; temblor = Math.max(0, temblor - dt); oscuro = Math.max(0, oscuro - dt); luz = Math.max(0, luz - dt);
    for (const a of actores.values()) mueveActor(a, dt);
    for (const c of cortesanos) if (!c.ruta.length) { c.saltoT += dt; if (c.saltoT > 0) { c.saltoT = -(3 + Math.random() * 5); c.ruta = ruta(c, PT[PASEO[Math.floor(Math.random() * PASEO.length)]]); } }
    for (const pa of parts) { pa.x += pa.vx * dt; pa.y += pa.vy * dt; pa.vy += 2 * dt; pa.t -= dt; }
    for (let k = parts.length - 1; k >= 0; k--) if (parts[k].t <= 0) parts.splice(k, 1);
    for (const o of ondas) o.t += dt; while (ondas.length && ondas[0].t > 1.6) ondas.shift();
    // el Rey
    if (bloqueado()) { joy = { x: 0, y: 0 }; camino = []; }
    if (tactil && !decorando) for (const m of mandos) { const v = bloqueado() ? 'hidden' : ''; if (m.style.visibility !== v) { m.style.visibility = v; if (v) m.dispatchEvent(new Event('pointercancel')); } }
    let mx = joy.x, my = joy.y;
    if (teclas.has('KeyA') || teclas.has('ArrowLeft')) mx -= 1; if (teclas.has('KeyD') || teclas.has('ArrowRight')) mx += 1;
    if (teclas.has('KeyW') || teclas.has('ArrowUp')) my -= 1; if (teclas.has('KeyS') || teclas.has('ArrowDown')) my += 1;
    rey.mov = false;
    ambT -= dt; if (ambT <= 0) { ambT = 7 + Math.random() * 5; const amb = AMBIENTE[lugar]; if (amb) cx.sonar(amb, 0.22); } // v0.99.148: sonido de ambiente
    if (mx || my) { camino = []; miraAlLlegar = false; }
    let v = 4.2 * dt;
    if (!mx && !my && camino.length) { mx = camino[0].x - rey.x; my = camino[0].y - rey.y; const d = Math.hypot(mx, my); if (d <= v) { v = d; camino.shift(); if (!camino.length && miraAlLlegar) { miraAlLlegar = false; accion(); } } }
    if (!bloqueado() && (mx || my)) {
      const q = PE.pasoRey(solido, rey.x, rey.y, mx, my, v); if (q.x === rey.x && q.y === rey.y) camino = []; else haAndado += dt;
      rey.x = q.x; rey.y = q.y;
      rey.dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 2 : 3) : (my > 0 ? 0 : 1); rey.paso += dt; rey.mov = true;
      pasoT -= dt; if (pasoT <= 0) { pasoT = 0.36; cx.sonar('paso', 0.35); }
    }
    // el guion
    if (espera > 0) { espera -= dt; if (espera <= 0) siguiente(); return; }
    const p = pasoActual();
    if (p?.t === 'dice') { if (!texto) { if (!quietos()) return; texto = { q: p.q, x: p.x, t: 0 }; } texto.t = Math.min(p.x.length, texto.t + dt * 45); }
    else if (pistaAbierta && texto) texto.t = Math.min(texto.x.length, texto.t + dt * 45);
    else if (p?.t === 'ir') { const o = PT[p.a]; if (Math.hypot(o.x - rey.x, o.y - rey.y) < 1.3) { cx.sonar('objetivo', 0.3); siguiente(); } }
    else if (p?.t === 'habla') { const a = actores.get(p.q); if (a && Math.hypot(a.x - rey.x, a.y - rey.y) < 1.6) { rey.dir = Math.abs(a.x - rey.x) > Math.abs(a.y - rey.y) ? (a.x > rey.x ? 2 : 3) : (a.y > rey.y ? 0 : 1); siguiente(); } }
    // solo sale por la puerta si antes se ha separado de ella (al entrar está justo al lado: si no, el salón se cerraba solo y no se podía decorar)
    const aPuerta = Math.hypot(PT.puerta.x - rey.x, PT.puerta.y - rey.y); if (aPuerta > 1.8) separado = true;
    if (fase === 'salida' && separado && !decorando && aPuerta < 1.1) salir();
  }
  function objetivo(): { x: string; a?: { x: number; y: number } } | null {
    const p = pasoActual();
    if (fase === 'salida') return { x: `Sal ${NL.de} por la puerta.`, a: PT.puerta };
    if (p?.t === 'ir') return { x: p.x, a: PT[p.a] };
    if (p?.t === 'habla') { const a = actores.get(p.q); return { x: p.x, a: a ? { x: a.x, y: a.y - 0.6 } : undefined }; }
    if (fase === 'elige') return { x: 'Decide: elige una de las dos cartas.' };
    return null;
  }
  /** parte un texto en líneas que caben en `w` con la letra actual */
  function partir(t: string, w: number) { const r: string[] = []; let l = ''; for (const p of t.split(' ')) { const q = l ? l + ' ' + p : p; if (l && g.measureText(q).width > w) { r.push(l); l = p; } else l = q; } r.push(l); return r; }
  function dibujar() {
    const W = cv.width, H = cv.height, Z = decorando ? Math.max(1.5, Math.min(W / (pl.w * P), (H - barraDeco.offsetHeight - 70) / (pl.h * P))) : Math.max(2, Math.floor(Math.min(W / (17 * P), H / (12 * P)))), T = P * Z; // v0.99.180: al decorar se ve la sala entera
    const HV = H - (decorando ? 0 : subeCaja); let cxm = rey.x * T - W / 2, cym = rey.y * T - HV / 2;
    cxm = Math.max(Math.min(cxm, pl.w * T - W), 0) - Math.max(0, (W - pl.w * T) / 2); cym = Math.max(Math.min(cym, pl.h * T - HV), 0) - Math.max(0, (HV - pl.h * T) / 2);
    if (decorando && pl.h * T <= H - barraDeco.offsetHeight - 60) cym = -Math.max(56, (H - barraDeco.offsetHeight - pl.h * T) / 2);
    else if (decorando) cym = Math.max(-56, Math.min(rey.y * T - (H - barraDeco.offsetHeight) / 2, pl.h * T - H + barraDeco.offsetHeight + 20));
    if (temblor > 0) { cxm += (Math.random() - 0.5) * 10 * temblor; cym += (Math.random() - 0.5) * 10 * temblor; }
    g.fillStyle = '#0a0806'; g.fillRect(0, 0, W, H);
    g.imageSmoothingEnabled = false;
    g.drawImage(fondo, -cxm, -cym, pl.w * T, pl.h * T);
    const sx = (x: number) => x * T - cxm, sy = (y: number) => y * T - cym;
    camUlt = { cxm, cym, T };
    if (decorando) { const res = cx.deco?.reservadas; for (let k = 0; k < pl.t.length; k++) { if (pl.t[k] !== EC.SUELO) continue; const x = k % pl.w, y = Math.floor(k / pl.w); if (res?.has(k)) { g.fillStyle = 'rgba(200,40,30,0.38)'; g.fillRect(sx(x) + 1, sy(y) + 1, T - 2, T - 2); } else { g.strokeStyle = 'rgba(120,255,120,0.75)'; g.lineWidth = 2; g.strokeRect(sx(x) + 2, sy(y) + 2, T - 4, T - 4); } } }
    // fuego de braseros
    for (let k = 0; k < pl.t.length; k++) if (pl.t[k] === EC.BRASERO || pl.t[k] === EC.CHIMENEA) { const x = k % pl.w, y = Math.floor(k / pl.w), fl = Math.sin(anim * 9 + k) * 2; g.fillStyle = '#ff8a2a'; g.fillRect(sx(x) + 5 * Z, sy(y) + (1 - fl * 0.2) * Z, 6 * Z, 4 * Z); g.fillStyle = '#ffe070'; g.fillRect(sx(x) + 7 * Z, sy(y) + (2 - fl * 0.3) * Z, 2 * Z, 2 * Z); g.fillStyle = 'rgba(255,170,80,0.10)'; g.beginPath(); g.arc(sx(x + 0.5), sy(y + 0.5), 2.2 * T, 0, Math.PI * 2); g.fill(); }
    // pistas sin encontrar: un brillo
    e.pistas.forEach((p, k) => { if (encontradas.has(k)) return; const q = PT[p.en], a = 0.5 + 0.5 * Math.sin(anim * 4 + k); g.fillStyle = `rgba(255,240,160,${0.35 + a * 0.5})`; g.fillRect(sx(q.x) - Z, sy(q.y) - 6 * Z - a * 2 * Z, 2 * Z, 2 * Z); g.fillRect(sx(q.x) - 3 * Z, sy(q.y) - 5 * Z - a * 2 * Z, 6 * Z, Z * 0.6); });
    // rayos de luz de las ventanas
    g.save(); g.globalCompositeOperation = 'lighter';
    const ls = luzSalon.f(), enCas = lugar === 'castillo';
    if (!enCas || ls.haz) for (const [wx, wy] of VENT) {
      const a = (0.05 + 0.02 * Math.sin(anim * 0.8 + wx)) * (enCas ? 1.7 : 1), x0 = sx(wx), y0 = sy(wy + 1), dir = enCas ? (ls.haz === '0' ? 0.45 : ls.haz === '1' ? 0.12 : -0.3) : wx > pl.w * 0.75 ? -1 : 0.35;
      g.fillStyle = `rgba(255,240,200,${a})`; g.beginPath(); g.moveTo(x0 + 3 * Z, y0); g.lineTo(x0 + 13 * Z, y0); g.lineTo(x0 + 13 * Z + dir * 5 * T, y0 + 6 * T); g.lineTo(x0 + 3 * Z + dir * 5 * T - 2 * T, y0 + 6 * T); g.closePath(); g.fill();
    }
    g.restore();
    // motas de polvo
    g.fillStyle = 'rgba(255,240,200,0.35)';
    for (let k = 0; k < 26; k++) { const mx = (k * 97.3 + anim * (3 + k % 4)) % (pl.w * 1.0), my = (k * 41.7 + Math.sin(anim * 0.5 + k) * 2) % pl.h; g.fillRect(sx(mx), sy(my), Z, Z); }
    // personajes por profundidad
    const lista: { y: number; f: () => void }[] = [];
    for (const a of actores.values()) {
      if (a.fuera && !a.ruta.length) continue;
      lista.push({ y: a.y, f: () => {
        const asp = a.def?.aspecto ?? 'criado';
        let sp: HTMLCanvasElement | null = asp === 'guardia' && guardiaS ? guardiaS : null;
        if (a.id === 'dama') { const sd = spriteDama(e.id); if (sd) sp = ANM.fotograma(sd[a.ruta.length ? a.dir : 0], a.ruta.length ? 'andar' : 'reposo', a.ruta.length ? Math.floor(a.paso * 8) % 4 : ANM.fotogramaReposo(anim, 2)); } // v0.99.143: la protagonista con su aspecto
        if (!sp) { const k = a.id + asp; sp = sprAct.get(k) ?? cortesano(a.id, asp, est, a.def?.color); sprAct.set(k, sp); }
        if (a.id !== 'dama' && a.gesto !== 'cae' && a.gesto !== 'rodilla') sp = ANM.fotograma([sp], a.ruta.length ? 'andar' : 'reposo', a.ruta.length ? Math.floor(a.paso * 8) % 4 : ANM.fotogramaReposo(anim, a.id.length + a.x)); // v0.99.278: andan y respiran
        const w = anS(sp) * Z, h = alS(sp) * Z, salto = a.saltoT > 0 && !a.id.startsWith('cort') ? Math.abs(Math.sin(a.saltoT * 12)) * 5 * Z : 0, bob = a.ruta.length ? Math.abs(Math.sin(a.paso * 10)) * Z : 0;
        const X = sx(a.x) - w / 2, Y = sy(a.y) - h + 2 * Z - salto - bob;
        g.save();
        if (a.gesto === 'cae' && ANM.tienePoses(sp)) { const q = ANM.fotograma([sp], 'muerte', 3); if (a.dir === 3) { g.translate(X + w, Y); g.scale(-1, 1); g.drawImage(q, 0, 0, w, h); } else g.drawImage(q, X, Y, w, h); }
        else if (a.gesto === 'cae') { g.translate(sx(a.x), sy(a.y)); g.rotate(Math.PI / 2); g.globalAlpha = 0.85; g.drawImage(sp, -h / 2, -w / 2 - 2 * Z, w, h); }
        else if (a.gesto === 'rodilla') g.drawImage(sp, 0, 0, sp.width, sp.height * 0.75, X, Y + h * 0.3, w, h * 0.7);
        else { if (a.dir === 3 && a.id !== 'dama') { g.translate(X + w, Y); g.scale(-1, 1); g.drawImage(sp, 0, 0, w, h); } else g.drawImage(sp, X, Y, w, h); }
        g.restore();
      } });
    }
    (e.publico ?? []).forEach((q, k) => lista.push({ y: q.y, f: () => { // H019: los invitados de los bancos
      const asp = (['noble', 'criado', 'noble', 'consejero'] as EC.Aspecto[])[(k * 7) % 4], cl = 'pub' + k; let sp = sprAct.get(cl) ?? cortesano(cl, asp, est, ['#7a4a8a', '#3f6a8a', '#8a5a3a', '#4a7a52', '#a8506a'][k % 5]); sprAct.set(cl, sp); sp = ANM.fotograma([sp], 'reposo', ANM.fotogramaReposo(anim, k * 1.7));
      const w = anS(sp) * Z, h = alS(sp) * Z; g.drawImage(sp, sx(q.x) - w / 2, sy(q.y) - h + 2 * Z, w, h); } }));
    for (const q of cx.deco?.piezas() ?? []) { const co = DCO.colocacion(q.id); lista.push({ y: co === 'plano' ? -999 + q.y : co === 'pared' ? q.y + 0.4 : q.y + 0.6, f: () => { const sp = spritePiezaDeco(q.id, est.adorno), an = sp.width * Z, yy = sy(q.y + 1) - sp.height * Z; if (!q.e) return void g.drawImage(sp, sx(q.x), yy, an, sp.height * Z); g.save(); g.translate(sx(q.x) + an, yy); g.scale(-1, 1); g.drawImage(sp, 0, 0, an, sp.height * Z); g.restore(); } }); }
    lista.push({ y: rey.y, f: () => { const sp = rey.mov ? cx.rey(rey.dir, [0, 2, 1, 3][Math.floor(rey.paso * 8) % 4]) : ANM.fotograma([cx.rey(rey.dir, 0)], 'reposo', ANM.fotogramaReposo(anim, 0)), w = 16 * Z, h = 16 * Z; /* v0.99.237: el Rey HD (32 px) ocupa lo mismo */ g.drawImage(sp, sx(rey.x) - w / 2, sy(rey.y) - h + 2 * Z, w, h); } });
    lista.sort((a, b) => a.y - b.y).forEach((o) => o.f());
    // efectos
    for (const pa of parts) { g.fillStyle = pa.col; g.fillRect(sx(pa.x), sy(pa.y), 2 * Z, 2 * Z); }
    for (const o of ondas) if (o.t > 0) { g.strokeStyle = `rgba(255,230,150,${1 - o.t / 1.6})`; g.lineWidth = 3 * Z; g.beginPath(); g.arc(sx(PT.trono.x), sy(PT.trono.y), o.t * 9 * T, 0, Math.PI * 2); g.stroke(); }
    // luz de ventanas y velo general
    if (lugar === 'castillo' && !decorando) { // v0.99.272: luz de verdad: penumbra con huecos de luz cálida en fuegos, velas y ventanas
      if (luzC.width !== W || luzC.height !== H) { luzC.width = W; luzC.height = H; }
      const lg = luzC.getContext('2d')!; lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, W, H); lg.fillStyle = `rgba(14,8,24,${Math.max(0.04, 1.05 - luzSalon.f().dia * 1.12).toFixed(2)})`; lg.fillRect(0, 0, W, H);
      lg.globalCompositeOperation = 'destination-out';
      const hueco = (x: number, y: number, r: number, f = 1) => { const q = lg.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(0,0,0,${f})`); q.addColorStop(1, 'rgba(0,0,0,0)'); lg.fillStyle = q; lg.fillRect(x - r, y - r, r * 2, r * 2); };
      const fuentes = [...FUEGOS, ...(cx.deco?.piezas() ?? []).filter((q) => esLuz(q.id)).map((q) => ({ x: q.x + 0.5, y: q.y + 0.3, r: 3.2 }))];
      for (const f of fuentes) hueco(sx(f.x), sy(f.y), f.r * T * (1 + 0.04 * Math.sin(anim * 7 + f.x)));
      if (ls.haz) for (const [wx, wy] of VENT) hueco(sx(wx + 0.5), sy(wy + 3), 5 * T, 0.8);
      hueco(sx(rey.x), sy(rey.y), 4 * T, 0.7);
      g.drawImage(luzC, 0, 0);
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const f of fuentes) { const x = sx(f.x), y = sy(f.y), r = f.r * T * 0.8, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,150,60,0.10)'); q.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
      g.restore();
    } else { const vg = g.createRadialGradient(sx(rey.x), sy(rey.y), T * 2, sx(rey.x), sy(rey.y), Math.max(W, H) * 0.75);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, decorando ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
    if (oscuro > 0) { g.fillStyle = `rgba(0,0,0,${Math.min(0.7, oscuro * 0.5)})`; g.fillRect(0, 0, W, H); }
    if (luz > 0) { g.fillStyle = `rgba(255,248,220,${Math.min(0.55, luz * 0.4)})`; g.fillRect(0, 0, W, H); }
    // objetivo: marca y flecha
    const ob = objetivo();
    if (ob?.a) {
      const bx = sx(ob.a.x), by = sy(ob.a.y) - T * 0.9 + Math.sin(anim * 5) * 4, m = 34, qx = Math.max(m, Math.min(W - m, bx)), qy = Math.max(m + H * 0.1, Math.min(H - m, by)), fuera = Math.abs(qx - bx) > 6 || Math.abs(qy - by) > 6, an = fuera ? Math.atan2(by - qy, bx - qx) : Math.PI / 2;
      g.save(); g.translate(qx, qy); g.rotate(an); const k = fuera ? 1.7 : 1; g.fillStyle = '#ffd24a'; g.beginPath(); g.moveTo(-10 * k, -8 * k); g.lineTo(-10 * k, 8 * k); g.lineTo(0, 0); g.closePath(); g.fill(); g.strokeStyle = '#3a2a10'; g.lineWidth = 2; g.stroke(); g.restore(); // si el sitio no se ve, la flecha se queda en el borde y señala hacia allí
    }
    // franjas de cine durante el guion
    const cine = bloqueado() && fase !== 'elige' && !pistaAbierta, fr = cine ? Math.round(H * 0.07) : 0;
    if (fr) { g.fillStyle = '#000'; g.fillRect(0, 0, W, fr); g.fillRect(0, H - fr, W, fr); }
    // cabecera: sala y objetivo
    g.textAlign = 'left'; g.textBaseline = 'top';
    let yc = fr + 8; const libre = W - 16 - (cx.deco?.poner ? 220 : 120);
    const rotulo = (t: string, tam: number, col: string, negrita = false) => {
      g.font = `${negrita ? 'bold ' : ''}${tam}px ${LETRA}`; const ls = partir(t, Math.max(140, Math.min(libre, 620) - 20)), w = Math.max(...ls.map((l) => g.measureText(l).width)) + 20, h = ls.length * (tam + 4) + 10;
      g.fillStyle = 'rgba(251,246,234,0.94)'; g.fillRect(8, yc, w, h); g.fillStyle = col; ls.forEach((l, k) => g.fillText(l, 18, yc + 6 + k * (tam + 4))); yc += h + 6;
    };
    const tam = Math.max(13, Math.round(H * 0.022));
    rotulo(e.sala.includes(cx.reino) ? `${NL.icono} ${e.sala}` : `${NL.icono} ${e.sala} · ${cx.reino}`, tam, '#8a3a1e', true);
    if (ob) rotulo(`🎯 ${ob.x}`, tam, '#33281a');
    if (e.pistas.length) rotulo(`🔍 ${e.cap < -1 ? 'Recuerdos' : 'Pistas'} ${encontradas.size}/${e.pistas.length}`, Math.max(12, Math.round(H * 0.019)), '#75654c');
    if (ob?.a && haAndado < 1.5 && !bloqueado()) { const t = tactil ? 'Toca el suelo o usa la palanca para andar' : W < 600 || H < 420 ? 'Toca el suelo para andar' : 'Flechas, WASD o clic en el suelo para andar · E para mirar'; g.font = `${tam}px ${LETRA}`; const ls = partir(t, W - 48), w = Math.max(...ls.map((l) => g.measureText(l).width)) + 24, h = ls.length * (tam + 4) + 10, y = H - h - 20 - (tactil && W < 640 ? 170 : 0); g.fillStyle = 'rgba(251,246,234,0.94)'; g.fillRect((W - w) / 2, y, w, h); g.fillStyle = '#33281a'; ls.forEach((l, k) => g.fillText(l, (W - w) / 2 + 12, y + 7 + k * (tam + 4))); } // v0.99.498: en el móvil no habla de teclas, y si no cabe va en dos líneas
    const pc = pistaCerca(); if (pc >= 0 && !texto && fase !== 'elige') { const q = PT[e.pistas[pc].en]; g.font = `bold ${Math.max(13, Math.round(H * 0.022))}px ${LETRA}`; g.textAlign = 'center'; const t = tactil || W < 600 || H < 420 ? `🔍 ${e.pistas[pc].nombre}` : `🔍 ${e.pistas[pc].nombre} (E)`; const w = g.measureText(t).width + 16; g.fillStyle = 'rgba(251,246,234,0.94)'; g.fillRect(sx(q.x) - w / 2, sy(q.y) - T * 1.9, w, 24); g.fillStyle = '#33281a'; g.fillText(t, sx(q.x), sy(q.y) - T * 1.9 + 5); g.textAlign = 'left'; }
    altoCaja = 0;
    // caja de diálogo (no al decorar: la barra de muebles ocupa ese sitio)
    if (texto && !decorando) {
      // v0.99.182: en el móvil la caja crece con el texto y se pone encima del joystick y del botón de acción
      const estrecho = W < 600, fs = Math.max(14, Math.min(19, Math.round(H * 0.026))), rp0 = texto.q === 'narr' ? 0 : estrecho ? 56 : 128, bw = Math.min(W - 24, 900), tw = bw - Math.min(rp0, 132) - (rp0 ? 44 : 32);
      g.font = `${texto.q === 'narr' ? 'italic ' : ''}${fs}px ${LETRA}`;
      let nl = 1; { let l = ''; for (const p of texto.x.split(' ')) { const pr = l ? l + ' ' + p : p; if (g.measureText(pr).width > tw) { nl++; l = p; } else l = pr; } }
      const nom0 = nombreDe(texto.q), bh = Math.max(estrecho ? 80 : 120, Math.min(H * 0.5, 28 + (nom0 ? fs + 8 : 0) + nl * (fs + 5))), bx = (W - bw) / 2, by = H - bh - fr - 14; altoCaja = bh + fr + 14;
      g.fillStyle = '#fbf6ea'; g.fillRect(bx, by, bw, bh); g.strokeStyle = est.adorno; g.lineWidth = 3; g.strokeRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);
      const rp = Math.min(rp0, bh - 24), ri = retratoImg(texto.q), animo = texto.q === 'narr' ? 'normal' : EM.emocionDe(texto.x);
      if (ri) { g.imageSmoothingEnabled = false; g.drawImage(ri, bx + 12, by + 12, rp, rp); g.strokeStyle = est.adorno; g.strokeRect(bx + 12, by + 12, rp, rp); }
      else if (rp) { g.fillStyle = aclarar(est.muro, -0.3); g.fillRect(bx + 12, by + 12, rp, rp); g.strokeStyle = est.adorno; g.strokeRect(bx + 12, by + 12, rp, rp); g.font = `${Math.round(rp * 0.5)}px ${LETRA}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(retratoDe(texto.q), bx + 12 + rp / 2, by + 12 + rp / 2 + 2); }
      if (rp && animo !== 'normal') { const k = estrecho ? 1 : 2, l = LADO * k; g.imageSmoothingEnabled = false; g.drawImage(globoAnimo(animo), Math.round(bx + 12 + rp - l * 0.55), Math.round(by + 12 - l * 0.55 + Math.sin(anim * 3) * k), l, l); } // v0.99.460
      g.textAlign = 'left'; g.textBaseline = 'top';
      const tx = bx + (rp ? rp + 28 : 16);
      const nom = nombreDe(texto.q); if (nom) { g.font = `bold ${fs}px ${LETRA}`; const sobra = g.measureText(nom).width / (bx + bw - 12 - tx); if (sobra > 1) g.font = `bold ${Math.max(9, Math.floor(fs / sobra))}px ${LETRA}`; g.fillStyle = '#8a3a1e'; g.fillText(nom, tx, by + 14); }
      g.font = `${texto.q === 'narr' ? 'italic ' : ''}${fs}px ${LETRA}`; g.fillStyle = '#33281a';
      const palabras = texto.x.slice(0, Math.floor(texto.t)).split(' '); let lin = '', yy = by + 14 + (nom ? fs + 8 : 0);
      for (const p of palabras) { const prueba = lin ? lin + ' ' + p : p; if (g.measureText(prueba).width > tw) { g.fillText(lin, tx, yy); yy += fs + 5; lin = p; } else lin = prueba; }
      g.fillText(lin, tx, yy);
      if (texto.t >= texto.x.length && Math.sin(anim * 6) > 0) { g.fillStyle = '#8a3a1e'; g.fillText('▼', bx + bw - 28, by + bh - fs - 10); }
    }
    if (avisoT > 0) { g.font = `bold ${Math.max(14, Math.round(H * 0.024))}px ${LETRA}`; g.textAlign = 'center'; const fa = Math.max(14, Math.round(H * 0.024)), ls = partir(aviso, Math.min(W - 48, 700)), w = Math.max(...ls.map((l) => g.measureText(l).width)) + 24; g.fillStyle = 'rgba(251,246,234,0.97)'; g.fillRect(W / 2 - w / 2, H * 0.42, w, ls.length * (fa + 5) + 16); g.strokeStyle = '#b8322e'; g.lineWidth = 2; g.strokeRect(W / 2 - w / 2, H * 0.42, w, ls.length * (fa + 5) + 16); g.fillStyle = '#8a1e16'; ls.forEach((l, k) => g.fillText(l, W / 2, H * 0.42 + 9 + k * (fa + 5))); g.textAlign = 'left'; }
  }
  function bucle(t: number) {
    if (fin) return;
    const dt = Math.min(0.05, (t - ult) / 1000); ult = t;
    subeCaja += (altoCaja - subeCaja) * Math.min(1, dt * 7); tick(dt); dibujar(); requestAnimationFrame(bucle);
  }
  cx.sonar('puerta', 0.7);
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__castillo = { ver: () => ({ fase, i, paso: pasoActual(), obj: objetivo(), rey: { ...rey }, pistas: encontradas.size, pistasPos: e.pistas.map((q) => PT[q.en]) }), ir: (x: number, y: number) => { rey.x = x; rey.y = y; }, pant: (x: number, y: number) => [(x * camUlt.T - camUlt.cxm) * innerWidth / cv.width, (y * camUlt.T - camUlt.cym) * innerHeight / cv.height] };
  empezarPaso();
  requestAnimationFrame(bucle);
  return { salir };
}
