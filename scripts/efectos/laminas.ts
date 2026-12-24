// BANCO DE PRUEBAS de los efectos de combate: hace láminas con todos los fotogramas de cada efecto, ampliados sin suavizar.
//   node scripts/efectos/banco.mjs carpeta_de_salida [filtro]     (no hace falta abrir el juego)
// Cada fila es un efecto y cada columna un fotograma; el muñeco gris marca dónde está quien pega y el rojo quien recibe.
import { Trama, rampaDe, tono } from '../../src/efectos/trama';
import * as F from '../../src/efectos/formas';
import * as T from '../../src/efectos/tablas';
import { TIPOS_GUERRA, GOLPE_BASE, type IdTipoGuerra } from '../../src/juego/armasGuerra';
import { COLOR_RAREZA_ARS } from '../../src/juego/arsenalRey';
import { CLASES } from '../../src/juego/clasesRey';

export const V: F.Vista = { ux: 22, uy: 16.5, vx: -22, vy: 15.5 }; // la cámara 3D del juego
type Fila = { txt: string; n: number; f: (p: number, i: number) => Trama; rey?: boolean; malo?: [number, number] };
type Lamina = { nombre: string; w: number; h: number; oy: number; zoom: number; filas: Fila[] };
const L: Lamina[] = [];
const FRAMES = 7;
const ACERO: T.Rampa = rampaDe('#b8c4d0', '#eef6ff');
export function golpeArma(tipo: string, cal: number, dir: number, espejo = false, elem?: T.Elem, R?: T.Rampa): Fila {
  const ge = T.gestoArma(tipo)!, g = TIPOS_GUERRA[tipo as IdTipoGuerra]?.g ?? { ...GOLPE_BASE }, C = COLOR_RAREZA_ARS[cal], el = elem ?? ge.elem;
  return { txt: `${tipo} ${cal}${elem ? ' ' + elem : ''}`, n: FRAMES, rey: true, f: (p, i) => F.tajo(V, { forma: g.forma, alcance: g.alcance, min: g.min, ancho: g.ancho, dir, espejo, gesto: ge, cal, R: R ?? ACERO, E: el && el !== 'fisico' ? T.RAMPA[el] : rampaDe(C, C), hayElem: !!el, elem: el }, p, i) };
}
const D = -0.75; // hacia la derecha de la pantalla
L.push({ nombre: 'calidades', w: 184, h: 112, oy: 62, zoom: 2, filas: [0, 1, 2, 3, 4, 5].map((c) => golpeArma('espada_larga', c, D)) });
L.push({ nombre: 'calidades_mazo', w: 180, h: 96, oy: 52, zoom: 2, filas: [0, 1, 2, 3, 4, 5].map((c) => golpeArma('martillo_pesado', c, D)) });
L.push({ nombre: 'calidades_lanza', w: 200, h: 70, oy: 44, zoom: 2, filas: [0, 1, 2, 3, 4, 5].map((c) => golpeArma('pica', c, D)) });
const cerca = Object.entries(T.GESTO_ARMA).filter(([, g]) => !g.proy).map(([k]) => k), lejos = Object.entries(T.GESTO_ARMA).filter(([, g]) => g.proy).map(([k]) => k);
for (let k = 0; k < cerca.length; k += 11) L.push({ nombre: `cuerpo_${k / 11 + 1}`, w: 190, h: 100, oy: 56, zoom: 2, filas: cerca.slice(k, k + 11).map((t, j) => golpeArma(t, 2 + (j % 3), j % 2 ? D : 2.2, j % 2 > 0)) });
for (let k = 0; k < lejos.length; k += 12) L.push({ nombre: `distancia_${k / 12 + 1}`, w: 190, h: 90, oy: 54, zoom: 2, filas: lejos.slice(k, k + 12).map((t, j) => golpeArma(t, 2 + (j % 3), D)) });
L.push({ nombre: 'elementos_arma', w: 190, h: 112, oy: 60, zoom: 2, filas: (['fuego', 'frio', 'rayo', 'veneno', 'sangre', 'eter', 'sombra', 'luz'] as T.Elem[]).map((e) => golpeArma('espada_larga', 4, D, false, e)) });
L.push({ nombre: 'elementos_lanza', w: 200, h: 70, oy: 44, zoom: 2, filas: (['fuego', 'frio', 'rayo', 'veneno', 'sangre', 'luz'] as T.Elem[]).map((e) => golpeArma('pica', 3, D, false, e)) });
L.push({ nombre: 'remates', w: 86, h: 78, oy: 62, zoom: 3, filas: Object.entries(T.REMATE).map(([k, r]) => ({ txt: k, n: FRAMES, malo: [0, 0] as [number, number], f: (p, i) => F.remate(r.remate, T.RAMPA[r.elem], p, i, 22, 0.9, 3, 0.9, 0.3) })) });
L.push({ nombre: 'impactos', w: 80, h: 64, oy: 46, zoom: 3, filas: (Object.keys(T.MATERIA) as T.Materia[]).map((m, k) => ({ txt: m + (k % 5 === 4 ? ' critico' : ''), n: 6, malo: [0, 0] as [number, number], f: (p, i) => F.impacto(m, p, i, 22, 0.5, k % 5 === 4, 3 + k, 0.9, 0.2, k % 5 === 4 ? T.RAMPA.luz : undefined) })) });
const proy = Object.keys(T.PROY) as T.Proy[];
L.push({ nombre: 'proyectiles', w: 74, h: 40, oy: 22, zoom: 3, filas: proy.filter((k) => T.PROY[k].largo).map((k, j) => ({ txt: k, n: 6, f: (p, i) => { const a = (i % 6) * 0.42 - 0.6; return F.proyectil(k, Math.cos(a), Math.sin(a), i, k === 'orbe_vacio' ? T.RAMPA.sombra : k === 'bola_fuego' ? T.RAMPA.fuego : k === 'escupitajo' || k === 'espora' ? T.RAMPA.veneno : k === 'orbe' || k === 'esquirla' ? T.RAMPA.eter : k === 'bala' ? T.RAMPA.polvora : T.RAMPA.fisico, i); } })) });
L.push({ nombre: 'llegadas', w: 110, h: 90, oy: 60, zoom: 2, filas: ([['clavada', 'fisico', 9], ['chispa', 'fisico', 10], ['explosion', 'fuego', 22], ['explosion', 'eter', 30], ['salpica', 'veneno', 13], ['elemento', 'frio', 14], ['elemento', 'sombra', 14], ['polvo', 'tierra', 10]] as const).map(([q, e, s]) => ({ txt: `${q} ${e}`, n: FRAMES, f: (p, i) => F.llegada(q, p, i, s, T.RAMPA[e], 4) })) });
L.push({ nombre: 'uniones', w: 130, h: 50, oy: 34, zoom: 2, filas: ([['rayo', 'rayo', 1], ['rayo', 'eter', 4], ['haz', 'luz', 1], ['haz', 'eter', 4], ['lengua', 'sangre', 1], ['cadena', 'fisico', 1]] as const).map(([q, e, c]) => ({ txt: `${q} ${e}`, n: FRAMES, f: (p, i) => mueve(F.union(q, 90, -14, p, i, T.RAMPA[e], c), -45, 0) })) });
const ga: T.Garra[] = ['mordisco', 'garras', 'cornada', 'coletazo', 'pisoton', 'picotazo', 'aguijon', 'tentaculo', 'pinza', 'placaje', 'aletazo', 'punetazo', 'grito', 'absorber', 'taladro', 'llamarada', 'vaporazo', 'tajo', 'cuchillada', 'hachazo', 'mazazo', 'lanzada', 'bastonazo'];
const elg: Partial<Record<T.Garra, T.Elem>> = { mordisco: 'sangre', garras: 'sangre', cornada: 'tierra', coletazo: 'planta', pisoton: 'tierra', picotazo: 'viento', aguijon: 'veneno', tentaculo: 'agua', pinza: 'sangre', placaje: 'polvora', grito: 'sombra', absorber: 'sombra', llamarada: 'fuego', vaporazo: 'vapor', cuchillada: 'veneno', bastonazo: 'luz', aletazo: 'viento' };
for (let k = 0; k < 2; k++) L.push({ nombre: `enemigos_${k + 1}`, w: 90, h: 74, oy: 44, zoom: 2, filas: ga.slice(k * 12, k * 12 + 12).map((g, j) => ({ txt: g, n: FRAMES, malo: [0, 9] as [number, number], f: (p, i) => F.garra(g, p, i, 0.93, 0.36, T.RAMPA[elg[g] ?? 'fisico'], 1 + (j % 3) * 0.5, V) })) });
L.push({ nombre: 'especiales', w: 232, h: 140, oy: 84, zoom: 2, filas: Object.entries(T.ESPECIAL).map(([k, e]) => ({ txt: k, n: FRAMES, rey: true, f: (p, i) => F.especial(e.que, V, D, CLASES[k as T_Clase].especial.golpe.alcance, p, i, rampaDe(CLASES[k as T_Clase].especial.color, CLASES[k as T_Clase].especial.color)) })) });
type T_Clase = keyof typeof CLASES;
L.push({ nombre: 'jefe_avisos', w: 160, h: 120, oy: 60, zoom: 2, filas: ([['fuego', 2], ['tierra', 2.2], ['veneno', 1.4]] as const).map(([e, r]) => ({ txt: `aviso ${e}`, n: FRAMES, f: (p, i) => F.aviso(V, r, p, i, T.RAMPA[e]) })) });
const go = Object.entries(T.ATAQUE_JEFE); for (let k = 0; k < 2; k++) L.push({ nombre: `jefe_golpes_${k + 1}`, w: 160, h: 170, oy: 110, zoom: 2, filas: go.slice(k * 6, k * 6 + 6).map(([id, a]) => ({ txt: id, n: FRAMES, f: (p, i) => F.golpazo(a.golpe, V, 1.9, p, i, T.RAMPA[a.elem ?? 'fuego'], 5) })) });
L.push({ nombre: 'jefe_muertes', w: 190, h: 210, oy: 160, zoom: 2, filas: Object.entries(T.MUERTE_JEFE).map(([k, m]) => ({ txt: k, n: FRAMES, f: (p, i) => F.muerteJefe(p, i, 44, T.RAMPA[m.elem], m.trozos, 4) })) });
L.push({ nombre: 'muertes', w: 70, h: 70, oy: 50, zoom: 3, filas: (['carne', 'escama', 'metal', 'espectro'] as T.Materia[]).map((m, k) => ({ txt: m, n: FRAMES, f: (p, i) => F.muerte(p, i, 22, T.RAMPA[(['sangre', 'planta', 'vapor', 'sombra'] as T.Elem[])[k]], m, k) })) });
L.push({ nombre: 'gestos', w: 128, h: 100, oy: 66, zoom: 2, filas: (Object.keys(T.GESTO) as T.Gesto[]).map((g) => ({ txt: g, n: FRAMES, rey: true, f: (p, i) => F.gesto(g, p, i, 0.9, 0.3, T.RAMPA[T.GESTO[g]], V) })) });
L.push({ nombre: 'auras', w: 44, h: 48, oy: 38, zoom: 4, filas: ([['llamas', 'fuego'], ['hielo', 'frio'], ['burbujas', 'veneno'], ['goteo', 'sangre'], ['estrellas', 'luz'], ['chispazos', 'rayo'], ['furia', 'sangre'], ['piedra', 'tierra'], ['brillo', 'luz']] as const).map(([q, e]) => ({ txt: q, n: 8, malo: [0, 0] as [number, number], f: (_p, i) => F.aura(q, i, 22, 16, T.RAMPA[e]) })) });
function mueve(t: Trama, dx: number, dy: number): Trama { const o = new Trama(t.x0 + dx, t.y0 + dy, t.x0 + dx + t.w - 1, t.y0 + dy + t.h - 1); o.d.set(t.d); return o; }

const LETRA: Record<string, string> = { A: '757555', B: '656556', C: '344443', D: '655556', E: '746447', F: '746444', G: '345553', H: '557555', I: '722227', J: '111156', K: '556555', L: '444447', M: '577555', N: '775555', O: '755557', P: '757444', Q: '755573', R: '756555', S: '747117', T: '722222', U: '555557', V: '555552', W: '555775', X: '552255', Y: '557222', Z: '712447', _: '000007', 0: '755557', 1: '262227', 2: '717447', 3: '717117', 4: '557111', 5: '747117', 6: '747557', 7: '711222', 8: '757557', 9: '757117' };
/** la casilla sale del fotograma más grande de cada fila (y el ancho, del más grande de la lámina): nada se recorta */
export function laminas(filtro = '') {
  return L.filter((l) => l.nombre.includes(filtro)).map((l) => {
    const z = l.zoom, cols = Math.max(...l.filas.map((f) => f.n)); let ms = 0, nn = 0, izq = 14, der = 14;
    const filas = l.filas.map((f) => { let sub = 24, baj = 6; const ts: Trama[] = []; for (let c = 0; c < f.n; c++) { const t0 = performance.now(), t = f.f((c + 0.35) / f.n, c); ms += performance.now() - t0; nn++; t.ajusta(); ts.push(t); if (t.puntos()) { sub = Math.max(sub, -t.y0); baj = Math.max(baj, t.y0 + t.h); izq = Math.max(izq, -t.x0); der = Math.max(der, t.x0 + t.w); } } izq = Math.max(izq, f.txt.length * 2); der = Math.max(der, f.txt.length * 2); return { f, ts, oy: sub + 12, h: sub + baj + 16, y: 0 }; });
    let Y = 0; for (const f of filas) { f.y = Y; Y += f.h; }
    const w = izq + der + 8, ox = izq + 4, W = w * cols * z, H = Y * z, o = new Uint32Array(W * H);
    for (const { f, ts, oy, h, y: y0 } of filas) for (let c = 0; c < cols; c++) {
      const pon = (x: number, y: number, v: number) => { if (x < 0 || y < 0 || x >= w || y >= h) throw new Error(`recortado: ${l.nombre} ${f.txt}`); for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) o[((y0 + y) * z + a) * W + (c * w + x) * z + b] = v; };
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) pon(x, y, tono(x === 0 || y === 0 ? '#38502c' : (x * 7 + y * 13) % 29 === 0 ? '#5c8442' : '#4e7438'));
      const mu = (x: number, y: number, a: string, b: string) => { for (let j = 0; j < 20; j++) for (let i = -5; i <= 5; i++) { const cab = j < 8, an = cab ? 4 : j < 15 ? 5 : 3; if (Math.abs(i) <= an && !(j > 15 && i === 0)) pon(ox + x + i, oy + y - 20 + j, tono(Math.abs(i) === an || j === 0 ? '#1c1820' : cab ? '#d8a888' : i < 0 ? a : b)); } };
      if (f.rey) mu(0, 0, '#9a9aa4', '#6c6c78'); if (f.malo) mu(f.malo[0], Math.min(f.malo[1], h - oy), '#a85040', '#783428');
      const t = ts[c]; if (t) for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) { const v = t.d[y * t.w + x]; if (v) pon(ox + t.x0 + x, oy + t.y0 + y, v); }
      if (c === 0) [...f.txt.toUpperCase()].forEach((ch, k) => { const s = LETRA[ch]; if (s) for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) if ((+s[j] >> (2 - i)) & 1) pon(3 + k * 4 + i, 3 + j, 0xffffffff); });
    }
    return { nombre: l.nombre, W, H, d: o, ms: ms / nn };
  });
}
