// VISTA 3D: los modelos (Era Tribal). Solo se usa al hornear (scripts/hornear3d.mjs); no viaja en la página.
// Medidas: una casilla = 48 unidades. Cada modelo está centrado en (0,0), con la puerta hacia +y (el sur del mapa).
import { Escena, azar, liso } from '../render/iso/modelo';
import { FUEGOS, P, antorcha, arbol, cantera, choza, granero, hoguera, lenador, lenos, palo, ruido, salon, tipi, totem } from '../render/iso/tribal';
import { florecita, mata, tabla, viga } from '../render/iso/casas';
import { racimoDe } from '../render/iso/follaje';
import { ALDEA, CAMPOS, MURALLAS } from './aldea';
import { FORMACIONES, FORMAS3D, MENUDO, TINTES, conifera, derrubio, faldon, murete, pared, peldanos, sencillo } from './campo';
import { SITIOS } from './sitios';
import { HUMO_ORILLAS, MODULOS3D, ORILLAS } from './orillas';
import { MAZMORRA } from './mazmorraModelos';
import { INTERIOR, muro } from './casaModelos';
import { ADORNOS3D } from './adornosModelos';
import { MENUDENCIAS, PAISAJES, VAHO } from './paisajes';
import { AGRANDA, CUEVAS } from './cuevasModelos';
import { REINOS } from './reinos';
import { CIUDADES } from './ciudades';
import { podar } from './podar';
import { ALCAZAR } from './alcazar';
import { HUMOS, MEDIEVAL } from './medieval';
import { MEDIEVAL2 } from './medieval2';
import { VAPOR, enEpoca } from './vapor';
import { INDUSTRIAL } from './industrial';
import { ETEREO } from './etereo';
import { BOREAL } from './boreal';
export { P, TINTES };
const TRIBALES = ['granja0', 'granja1', 'pesqueria', 'almejero', 'ganaderia', 'despensa', 'mercado', 'cuartel', 'torre', 'trampa', 'foso', 'puesto', 'campo_tiro', 'plaza_armas', 'establo', 'corral', 'criadero', 'domador', 'plaza', 'herbolario', 'oratorio', 'cementerio'];
export const ESC = 52; // lo que sube cada nivel del terreno

const piedraRedonda = (e: Escena, x: number, y: number, i: number) => { e.objeto(); e.bola([x, y, 1.4], 3.2 + azar(i, 3) * 1.2, liso(P.piedra, 0.3)); };
export interface Modelo { n: string; e: Escena; fuegos: number[][]; humos: number[][] }
export function modelos(): Modelo[] {
  const L: Modelo[] = [], m = (n: string, f: (e: Escena) => void, humos: number[][] = []) => { FUEGOS.length = 0; const e = new Escena(); f(e); L.push({ n, e, fuegos: FUEGOS.map((q) => [...q]), humos }); };
  m('salon', (e) => salon(e, 3, 0)); m('hoguera', hoguera, [[0, 0, 24]]); m('granero', (e) => granero(e, 4)); m('lenador', (e) => lenador(e, 6)); m('cantera', (e) => cantera(e, 9)); m('totem', (e) => totem(e, 0)); m('antorcha', (e) => antorcha(e, 0, 0, 0));
  [5, 8, 11].forEach((s, i) => m('choza' + i, (e) => choza(e, s))); m('tienda0', (e) => tipi(e, 2)); m('tienda1', (e) => tipi(e, 7, P.cal, P.azul)); m('tienda2', (e) => tipi(e, 4, P.barro, P.verde));
  for (const [n, f] of Object.entries(CAMPOS)) m(n, f);
  m('fardos', (e) => { lenos(e, 0, -10, 26, 3); for (let i = 0; i < 5; i++) { e.objeto(); e.bola([-8 + (i % 3) * 8, 14 + (i > 2 ? 7 : 0), 5], 5.4, (u, v) => ({ m: i % 2 ? P.barro : P.cuero, t: v < 4 ? 0.8 : azar(u, v, i) > 0.8 ? -0.6 : 0 })); } });
  for (let k = 0; k < 4; k++) { m('pino' + k, (e) => conifera(e, k * 7 + 3, 8, 42 + k * 9, 14 + k * 1.6, 6 + (k >> 1), k === 2 ? P.hoja : P.pino, (u, v) => ({ m: P.madera, t: azar(u / 1.5, v / 6, k) > 0.6 ? -0.9 : 0 }), 2.3)); m('arbol' + k, (e) => arbol(e, 0, 0, 0, k * 11 + 5, 1.05 + k * 0.13)); m('mata' + k, (e) => mata(e, [0, 0, 0], 4.8 + k * 0.8, k * 5 + 1)); }
  for (let k = 0; k < 2; k++) m('roca' + k, (e) => { for (let i = 0; i < 4; i++) { const a = i * 1.7 + k, d = i ? 7 : 0, r = i ? 4 + azar(i, k, 7) * 3 : 9; e.objeto(); e.bola([Math.cos(a) * d, Math.sin(a) * d, r * 0.45], r, (u, v) => ({ m: P.piedra, t: azar(u >> 1, v >> 1, i + k) > 0.75 ? -0.6 : v > 13 && i % 2 === 0 ? 0.6 : 0.2 })); } });
  // acantilados: un tramo de una casilla de ancho y un nivel de alto que mira a +y; con remate de suelo arriba (1) o sin él (0)
  for (const est of ['s', 'e', 'c']) for (const rem of [0, 1]) for (let k = 0; k < 3; k++) m(`pared${est}${rem}${k}`, (e) => pared(e, est, rem, k, ESC));
  for (const [n, f] of Object.entries(FORMAS3D)) m(`a_${n}2`, (e) => { sencillo(() => f(e, 1)); e.escalar(0.72); }); // brote que acompaña a los árboles grandes
  m('peldanos', (e) => peldanos(e, ESC)); m('murete0', (e) => murete(e, ESC, true)); m('murete1', (e) => murete(e, ESC, false));
  m('faldon', faldon); for (let k = 0; k < 3; k++) m('derrubio' + k, (e) => derrubio(e, k));
  for (const [pre, l] of [['a_', FORMAS3D], ['p_', MENUDO], ['f_', FORMACIONES], ['p_', MENUDENCIAS], ['f_', PAISAJES]] as const) for (const [n, f] of Object.entries(l)) for (let k = 0; k < 2; k++) m(pre + n + k, (e) => { f(e, k); if (pre === 'a_') e.escalar(1.18 + k * 0.24); else if (pre === 'p_') e.escalar(1.1); }, n === 'fumarola' ? [[0, 0, 20]] : VAHO[n] ?? []);
  for (const [n, [v, f]] of Object.entries(CUEVAS)) for (let k = 0; k < v; k++) m('z_' + n + k, (e) => { f(e, k); const z = AGRANDA[n]; if (z) e.escalar(z * (1 + (k - (v - 1) / 2) * 0.16)); }, n === 'geiser' ? [[k ? 4 : -4, k ? -5 : -3, 16]] : []);
  for (const [n, f] of Object.entries(MAZMORRA)) m('q_' + n, f, n === 'caldera' ? [[12, 0, 122]] : []); // muebles de las mazmorras
  for (const [n, f] of Object.entries(INTERIOR)) m('en_' + n, f, n === 'caldera' ? [[6, 0, 63]] : []); // muebles del castillo
  for (const [n, f] of Object.entries(ADORNOS3D)) m('en_ad_' + n, f); // adornos del salón del trono
  for (const rem of [0, 1]) for (let k = 0; k < 3; k++) for (const est of ['k', 'l']) m(`pared${est}${rem}${k}`, (e) => muro(e, est === 'l', k, ESC));
  for (const [n, f] of Object.entries(SITIOS)) m('s_' + n, f, n === 'mz_forja' ? [[24, -14, 108]] : n === 'descanso' ? [[0, 14, 16]] : n === 'fortalezacaida' ? [[-60, 10, 20], [70, -30, 20]] : []);
  for (const [n, f] of Object.entries(ORILLAS)) m('w_' + n, f, HUMO_ORILLAS[n] ?? []);
  for (const [n, f] of Object.entries(REINOS)) m('r_' + n, f, n === 'f_fabrica' ? [[50, -34, 144], [24, -34, 122]] : n === 'm_forja' ? [[78, -46, 234], [-80, -50, 198]] : n === 'taberna' ? [[-30, 0, 72]] : []);
  const PRE = ['', '', '', 'v_', 'i_', 'e_', 'n_'], EPOCAS = [2, 3, 4, 5, 6];
  for (const [n, f] of Object.entries(MODULOS3D)) for (const v of EPOCAS) m(PRE[v] + 'mod_' + n, v > 2 ? enEpoca(v, 'mod_' + n, f) : f, n === 'fundicion' ? [[-30, -26, 98]] : []);
  for (const [n, f] of Object.entries(ALCAZAR)) for (const v of EPOCAS) m(PRE[v] + 'k_' + n, v > 2 ? enEpoca(v, 'k_' + n, f) : f, n === 'rd' ? [[-8, -2, 16]] : n === 'ra' ? [[8, 8, 11]] : []);
  const conHumo = (nom: string, f: (e: Escena) => void, sube = 0) => { const h: number[][] = []; HUMOS.length = 0; m(nom, f, h); h.push(...HUMOS.map(([x, y, z]) => [x, y, z + sube])); return h; };
  for (const [n, f] of Object.entries(CIUDADES)) { conHumo('r_' + n, f); podar(L[L.length - 1].e); } // las ciudades ajenas con estilo propio (Estilo.propio)
  for (const [n, f] of Object.entries({ ...MEDIEVAL, ...MEDIEVAL2 })) for (const v of EPOCAS) { const h = conHumo((PRE[v] || 'h_') + n, v > 2 ? enEpoca(v, n, f) : f, v > 2 && n.startsWith('casa') && !n.startsWith('casa_') ? 16 : 0); if (v === 5 && n !== 'lavadero') h.length = 0; /* el éter no echa humo: cristales en vez de chimeneas */ else if (n === 'herreria') h.push([28, -33, 90]); }
  for (const [n, f] of Object.entries(VAPOR)) for (const v of [3, 4, 5, 6]) conHumo(PRE[v] + n, enEpoca(v, n, f));
  for (const [n, f] of Object.entries(INDUSTRIAL)) for (const v of [4, 5, 6]) conHumo(PRE[v] + n, enEpoca(v, n, f));
  for (const [n, f] of Object.entries(ETEREO)) for (const v of [5, 6]) conHumo(PRE[v] + n, enEpoca(v, n, f));
  for (const [n, f] of Object.entries(BOREAL)) conHumo('n_' + n, enEpoca(6, n, f));
  m('cascada', (e) => { e.objeto(); e.marca = 2; e.cara([-24, 1.5, ESC], [48, 0, 0], [0, 0, -ESC], [0, 1, 0], (u, v) => { const q = ruido(u / 3.2, v / 40, 43); return { m: P.agua, t: v > ESC - 7 ? 6 : v < 3 ? 5 : q > 0.66 ? 5.6 : q > 0.4 ? 4.4 : 3.4, fijo: true }; }); e.marca = 0; });
  // marcas de las casillas al colocar un edificio, y flecha de la puerta
  for (const [n, p, t] of [['si', P.hierba, 6], ['no', P.roja, 4]] as const) m(n, (e) => { e.objeto(); e.cara([-24, -24, 0.9], [48, 0, 0], [0, 48, 0], [0, 0, 1], (u, v) => { const d = Math.min(u, v, 48 - u, 48 - v); return d < 1 ? null : d < 3 ? { m: p, t, fijo: true } : (Math.floor(u) + Math.floor(v)) % 2 ? null : { m: p, t: t - 1, fijo: true }; }, false); });
  m('flecha', (e) => { e.objeto(); e.cara([-24, -24, 1.2], [48, 0, 0], [0, 48, 0], [0, 0, 1], (u, v) => { const x = Math.abs(u - 24), d = v - 6; return d < 0 || d > 24 || (d < 11 ? x > 4 : x > 25 - d) ? null : { m: P.oro, t: d < 1.5 || (d < 11 ? x > 2.6 : x > 23.4 - d) ? 1 : 4, fijo: true }; }, false); });
  // secuoyas: tronco altísimo con contrafuertes y copas en pisos
  for (let k = 0; k < 3; k++) m('secuoya' + k, (e) => { const R = 9 + k, c = (u: number, v: number) => ({ m: P.parda, t: azar(u / 1.6, v / 16, k) > 0.62 ? -0.9 : azar(u / 2, v / 9, k + 5) > 0.8 ? 0.7 : 0.15 });
    e.objeto(); e.cilindro([0, 0, 0], 2, 52 + k * 8, (t) => R * (1 - t * 0.25) + Math.max(0, 0.2 - t) * 26, c, liso(P.clara), 10); conifera(e, k * 5 + 2, 40 + k * 8, 108 + k * 18, 29 + k * 2, 9, P.pino, c, R * 0.7); });
  // rincones de los patios (src/render/alrededores.ts reparte cuál va en cada sitio)
  m('banco', (e) => { e.objeto(); for (const x of [-13, 13]) for (const y of [-4, 4]) palo(e, [x, y, 0], [x, y, y < 0 ? 17 : 8], 1.2, viga(x)); e.caja([-16, -5, 8], [16, 6, 10], () => tabla(P.clara, 1, 4, false)); e.caja([-16, -6, 13], [16, -4.5, 18], () => tabla(P.clara, 2, 3, false)); });
  m('seto', (e) => { e.objeto(); e.caja([-22, -6, 0], [22, 6, 11], (c) => (u, v) => { const q = azar(u >> 1, v >> 1, 7); return { m: P.hoja, t: (c === 'z' ? 0.7 : 0) + (q > 0.72 ? 0.8 : q < 0.24 ? -0.8 : 0) }; }); for (let i = 0; i < 6; i++) racimoDe(e, -19 + i * 7.6, (i % 2) * 3 - 1.5, 10, 5.2, i, P.hoja, 0.1, true); });
  m('arbolillo', (e) => { arbol(e, 0, 0, 0, 8, 0.92); for (let i = 0; i < 6; i++) { const a = i * 1.047; piedraRedonda(e, Math.cos(a) * 11, Math.sin(a) * 11, i); } });
  m('cajas', (e) => { for (const [x, y, z, w] of [[-10, -4, 0, 15], [7, -6, 0, 13], [-9, -5, 15, 11], [6, 10, 0, 11]]) { e.objeto(); e.caja([x - w / 2, y - w / 2, z], [x + w / 2, y + w / 2, z + w * 0.85], () => (u, v) => (u < 1.6 || u > w - 1.6 || v < 1.6 || v > w * 0.85 - 1.6 || Math.abs(u - v * 1.15) < 1 ? { m: P.madera, t: 0.6 } : { m: P.clara, t: u % 4 < 0.8 ? -1 : 0 })); } });
  m('huerto', (e) => { e.objeto(); e.caja([-21, -18, 0], [21, 18, 3], (c) => (u, v) => (c === 'z' && u > 2 && u < 40 && v > 2 && v < 34 ? { m: P.barro, t: v % 9 < 3 ? -1.6 : -0.8 } : { m: P.madera, t: 0.5 })); for (let j = 0; j < 4; j++) { e.objeto(); for (let i = 0; i < 6; i++) { racimoDe(e, -16 + i * 6.4, -12 + j * 8.4, 4.4, 2.7, i + j * 7, P.hoja, 0.2, true); if (j % 2) e.bola([-15 + i * 6.4, -10.6 + j * 8.4, 6.4], 1.5, liso(j > 2 ? P.roja : P.oro, 1), false); } } });
  m('lena', (e) => lenos(e, 0, 0, 30, 3)); m('arbusto', (e) => mata(e, [0, 0, 0], 11, 4, 9));
  m('barriles', (e) => { for (const [x, y] of [[-9, -3], [5, 5], [8, -10]]) { e.objeto(); e.cilindro([x, y, 0], 2, 13, (t) => 4.6 + Math.sin(t * Math.PI) * 1.2, (u, v) => (Math.abs(v - 3) < 0.9 || Math.abs(v - 10) < 0.9 ? { m: P.metal, t: 0 } : { m: P.madera, t: u % 2.6 < 0.8 ? -0.9 : 0.6 }), (d, r) => ({ m: d > r - 1.2 ? P.madera : P.agua, t: 0.3 }), 8); } });
  m('tendedero', (e) => { e.objeto(); for (const x of [-20, 20]) palo(e, [x, 0, 0], [x, 0, 27], 1.3, viga(x)); palo(e, [-20, 0, 25], [20, 0, 25], 0.5, liso(P.hueso)); [[-15, 10, 14, P.cal], [-3, 8, 12, P.roja], [8, 9, 15, P.azul]].forEach(([x, w, h, c]) => { e.objeto(); for (const n of [1, -1]) e.cara([x as number, n * 0.5, 25 - (h as number)], [w as number, 0, 0], [0, 0, h as number], [0, n, 0], (u, v) => ({ m: c as string[], t: v < 1.4 ? -0.6 : (u >> 1) % 3 ? 0.3 : 0 })); }); });
  m('flores', (e) => { e.objeto(); for (let i = 0; i < 11; i++) { const x = (azar(i, 1, 5) - 0.5) * 34, y = (azar(i, 2, 5) - 0.5) * 34, h = 5 + azar(i, 3, 5) * 4; palo(e, [x, y, 0], [x, y, h], 0.5, liso(P.hoja)); florecita(e, x, y, h + 0.6, 2, [P.flor, P.oro, P.cal, P.azul, P.roja][i % 5]); florecita(e, x + 1.5, y, 1.4, 1.6, P.hoja); } });
  m('macetas', (e) => { for (const x of [-14, 0, 14]) { e.objeto(); e.cilindro([x, 0, 0], 2, 7, (t) => 3.4 + t * 1.4, liso(P.roja, 0.3), liso(P.barro, -1), 4); mata(e, [x, 0, 6], 4.4, x + 20, 4); } });
  // andamio de las obras, según lo que ocupa el edificio
  for (const [w, h] of [[2, 2], [3, 2], [3, 3], [4, 3], [4, 4], [5, 4], [6, 4], [6, 5], [5, 2], [4, 2], [5, 3], [6, 3]]) m(`obra${w}${h}`, (e) => { const X = w * 24 - 5, Y = h * 24 - 5, H = 44; e.objeto(); for (const x of [-X, X]) for (const y of [-Y, Y]) palo(e, [x, y, 0], [x, y, H], 1.6, viga(x + y)); for (const z of [20, 38]) { e.objeto(); for (const y of [-Y, Y]) palo(e, [-X - 3, y, z], [X + 3, y, z], 1.2, viga(z)); for (const x of [-X, X]) palo(e, [x, -Y - 3, z + 2], [x, Y + 3, z + 2], 1.2, viga(z + 1)); }
    e.objeto(); e.caja([-X, Y - 10, 21.5], [X, Y - 1, 23], (c) => (c === 'z' ? tabla(P.clara, 3, 5) : liso(P.madera))); lenos(e, -X + 4, Y + 6, 18, 1); });
  // solo los que el juego enseña ya: los demás bocetos de aldea.ts son de la Era del Hierro y entrarán con ella
  for (const [n, f] of Object.entries({ ...ALDEA, ...MURALLAS })) if (n in MURALLAS || TRIBALES.includes(n)) m(n, f);
  for (const [n, f] of Object.entries(MURALLAS)) if (n.startsWith('mura2')) for (const v of [3, 4, 5, 6]) m(n.replace('2', String(v)), enEpoca(v, n, f));
  return L;
}
