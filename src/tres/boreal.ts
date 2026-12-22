// VISTA 3D: la Era Polar (era 6). Aquí solo sus siete edificios; los anteriores se montan con EPOCA = 6 (piedra azul con runas, lajas de
// pizarra, plata y fuego azul, sin nieve: ver `enEpoca` en vapor.ts). Solo se usa al hornear.
import { azar, liso, type Escena, type Tinta } from '../render/iso/modelo';
import { P, palo } from '../render/iso/tribal';
import { gema, mata, silleria } from '../render/iso/casas';
import { bandera, barril, caja, escudo, losas } from './aldea';
import { HUMOS, almenas, casona, engranaje, farol, sembrado, setos, torreon, yunque } from './medieval';
import { columnas, estatuilla, redonda } from './medieval2';
import { azul, caldera, canonazo, deposito, globo, manometro, patio, porton, tubo } from './vapor';
import { boveda } from './industrial';
import { aro, cupulon } from './etereo';

type E = Escena;
const brillo: Tinta = (u, v) => ({ m: P.eter, t: 4 + ((u + v) % 7 < 2 ? 1.6 : 0), fijo: true });
/** bloques de hielo prensado */
const hielo = (s: number): Tinta => (u, v) => { const r = Math.floor(v / 10), f = v % 10, d = u + (r & 1) * 8, g = d % 16; return f < 1 || g < 1 ? { m: P.eter, t: 3, fijo: true } : { m: P.eter, t: 4.5 + azar(Math.floor(d / 16), r, s) * 0.9 + (f < 2.4 ? 0.6 : 0) - (Math.abs((u + v * 1.4) % 37) < 1.4 ? 0.8 : 0), fijo: true }; };
/** cristal con costillas de plata y lo que crece dentro */
const vergel = (s: number): Tinta => (u, v) => { const q = azar(u >> 2, v >> 2, s); return u % 14 < 1.6 || v % 13 < 1 ? { m: P.plata, t: 0.2 } : q > 0.93 ? { m: P.flor, t: 0.6 } : q > 0.5 ? { m: P.hoja, t: q > 0.75 ? 0.9 : 0 } : { m: P.vidrio, t: 3.6 + q * 2, fijo: true }; };
/** poza de agua caliente con su borde de piedra y su vapor */
const poza = (e: E, x: number, y: number, r: number) => { e.objeto(); e.cilindro([x, y, 0], 2, 7, () => r, silleria(P.piedra, r, 5), (d) => (d > r - 4 ? { m: P.azulina, t: 0.8 } : { m: P.eter, t: 3 + (azar(d / 3, 1, r) > 0.6 ? 0.9 : 0) - (d > r - 6 ? 0.8 : 0), fijo: true })); HUMOS.push([x, y, 10]); };
const runas = (e: E, x: number, y: number, w: number, d: number, h: number, s: number) => { e.objeto(); e.caja([x - w, y - d, 0], [x + w, y + d, h], (c) => (u, v) => (c !== 'z' && azar(u >> 1, v >> 1, s) > 0.6 && Math.abs(u - (c === 'x' ? d : w)) < 3 && v > 5 && v < h - 8 ? { m: P.eter, t: 5, fijo: true } : { m: P.azulina, t: (azar(u / 4, v / 5, s) - 0.5) * 1.2 + (v < 2 ? 0.8 : 0) })); };

export const BOREAL: Record<string, (e: E) => void> = {
  bastion_nieve: (e) => {
    patio(e, 94, 70, 5); e.objeto(); e.cilindro([0, -6, 0], 2, 44, (t) => 56 - t * 3, hielo(5), (d) => (d > 48 ? { m: P.eter, t: 6, fijo: true } : { m: P.azulina, t: -0.8 })); almenas(e, 0, 45, 14, 40, 44);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; if (Math.abs(a - 1.57) < 0.5) continue; const x = Math.cos(a) * 50, y = Math.sin(a) * 50 - 6; e.objeto(); e.caja([x - 5, y - 5, 44], [x + 5, y + 5, 52], () => (_, v) => ({ m: P.eter, t: v < 2 ? 6 : 5, fijo: true })); }
    redonda(e, 0, -6, 31, 64, 171, null, 0, P.piedra); cupulon(e, 0, -6, 64, 30, 26, P.pizarra); for (const x of [-74, 74]) { redonda(e, x, 6, 15, 86, x + 172, P.azul, 32, P.piedra); azul(e, x, 34, 0, 1.2); } porton(e, 0, 51, 26, 36); escudo(e, 0, 52, 44, P.azul, 7); for (const x of [-34, 34]) canonazo(e, x, 46, 9, 20, 4); bandera(e, -74, 6, 128, P.azul, 1); bandera(e, 74, 6, 128, P.azul, 1); for (const [x, y] of [[-46, 60], [46, 60]]) barril(e, x, y);
  },
  invernadero_termal: (e) => {
    patio(e, 94, 46, 6); const X = 74, Y = 28, n = 10, H = 14, f = 1.15; e.objeto(); e.caja([-8 - X, -8 - Y, 0], [-8 + X, -8 + Y, H], () => silleria(P.piedra, 5, 6));
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI, b = ((i + 1) / n) * Math.PI, y0 = -Math.cos(a) * Y, y1 = -Math.cos(b) * Y, z0 = Math.sin(a) * Y * f, z1 = Math.sin(b) * Y * f; e.objeto(); e.cara([-8 - X, -8 + y0, H + z0], [2 * X, 0, 0], [0, y1 - y0, z1 - z0], [0, z0 - z1, y1 - y0], vergel(i + 3)); }
    e.objeto(); e.cara([-8 + X, -8 - Y, H + Y * f], [0, 2 * Y, 0], [0, 0, -Y * f], [1, 0, 0], (u, v) => (Math.hypot(u - Y, (Y * f - v) / f) > Y ? null : vergel(9)(u, v))); for (const x of [-60, -8, 44]) aro(e, x, -8, H, Y + 1, 1.6, liso(P.plata, 0.6));
    e.objeto(); e.caja([-20, 18, 0], [4, 28, 30], (c) => (c === 'z' ? liso(P.plata, 0.4) : vergel(12))); porton(e, -8, 28.8, 14, 24); caldera(e, 78, 24, 4, 8, 22, 1); tubo(e, [[78, 30, 10], [60, 30, 10], [60, 20, 10]], 2.6); tubo(e, [[-86, 34, 5], [44, 34, 5]], 2.2); for (const x of [-60, -40, 24]) tubo(e, [[x, 34, 5], [x, 22, 5]], 1.8); manometro(e, 40, 37, 11, 4); poza(e, 80, -30, 9); HUMOS.push([80, -30, 20]); sembrado(e, -66, 40, 11, 4, P.flor, 4);
  },
  banos_termales: (e) => {
    losas(e, 70, 6); e.objeto(); e.caja([-52, -62, 0], [52, -8, 6], () => silleria(P.piedra, 5, 6)); e.en([0, 0, 6], 0, () => { e.objeto(); e.caja([-48, -60, 0], [48, -46, 40], (c) => (c === 'z' ? liso(P.azulina) : silleria(P.piedra, 7, 7))); columnas(e, -44, 44, -14, 0, 38, 6, P.cal, 3.4); e.objeto(); e.caja([-50, -62, 38], [50, -9, 45], (c) => (c === 'z' ? liso(P.pizarra, 0) : liso(P.plata, 0))); cupulon(e, 0, -35, 45, 23, 22, P.vidrio); porton(e, 0, -45, 16, 28); });
    poza(e, -30, 24, 24); poza(e, 28, 14, 17); poza(e, 26, 48, 13); e.objeto(); for (const [x, y] of [[-38, 18], [-22, 34], [30, 10]]) { e.bola([x, y, 9], 3.6, liso(P.ocre, 0.8)); e.bola([x, y - 1, 11], 3.4, liso(P.madera, 0)); }
    e.objeto(); for (let x = -24; x <= 24; x += 12) palo(e, [x, 66, 0], [x, 66, 12], 1, liso(P.plata, 0)); palo(e, [-24, 66, 12], [24, 66, 12], 1, liso(P.plata, 0.6)); for (const x of [-60, 60]) farol(e, x, -2, 34); mata(e, [60, 34, 0], 6, 4, 5); mata(e, [-60, 48, 0], 6, 6, 5);
  },
  aeropuerto: (e) => {
    patio(e, 142, 70, 6); boveda(e, -46, -22, 86, 40, 46, 175, P.pizarra, P.ladrillo); for (const x of [-104, -46, 12]) { e.objeto(); e.caja([x - 3, 17, 0], [x + 3, 23, 50], () => silleria(P.piedra, 4, 7)); } porton(e, -78, 18.8, 38, 42); porton(e, -18, 18.8, 38, 42); globo(e, -40, 46, 46, 104, 15, P.plata, P.zafiro); e.objeto(); e.caja([-58, 41, 20], [-22, 51, 28], (c) => (u, v) => (c !== 'z' && v > 2 && v < 6 && u % 7 > 2 ? { m: P.oro, t: 5, fijo: true } : { m: P.plata, t: -0.6 }));
    torreon(e, 94, -14, 15, 96, 176, null, 0, P.piedra); e.objeto(); e.caja([72, -36, 98], [116, 8, 118], (c) => (c === 'z' ? liso(P.pizarra) : (u, v) => (u % 9 < 1.4 || v < 2 || v > 17 ? { m: P.plata, t: 0 } : { m: P.vidrio, t: 3.6 + azar(u / 9, 1, 3) * 1.4, fijo: true }))); cupulon(e, 94, -14, 118, 15, 12, P.zafiro); aro(e, 94, -14, 132, 25, 1.8, brillo, 0.2); e.objeto(); palo(e, [110, -30, 118], [110, -30, 152], 0.9, liso(P.plata, 0.6)); for (const z of [130, 140]) palo(e, [104, -30, z], [116, -30, z], 0.7, liso(P.plata, 0.6));
    deposito(e, 124, 34, 0, 11, 30, P.cobre); deposito(e, 98, 40, 0, 11, 30, P.cobre); tubo(e, [[124, 34, 24], [98, 40, 24]], 2.2); e.objeto(); palo(e, [58, 50, 0], [58, 50, 42], 1.4, liso(P.plata, 0)); e.cilindro([58, 50, 39], 0, 20, (t) => 5 - t * 2.4, (u, v) => ({ m: Math.floor(v / 5) & 1 ? P.cal : P.roja, t: 0.4 }), liso(P.roja, -1), 3); caja(e, 60, 28, 14, 13, 4); caja(e, 74, 32, 11, 10, 6); engranaje(e, 46, 0, 28, 1, P.metal); farol(e, -130, 58, 38);
  },
  santuario_norte: (e) => {
    losas(e, 70, 7); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.55, x = Math.cos(a) * 54, y = Math.sin(a) * 54; if (y > 48) continue; runas(e, x, y, 7, 5, 38 + (i % 3) * 7, i + 3); } e.objeto(); e.caja([-22, -22, 0], [22, 22, 6], () => silleria(P.piedra, 4, 6)); e.objeto(); e.caja([-15, -15, 6], [15, 15, 14], () => silleria(P.piedra, 6, 8));
    for (let i = 0; i < 5; i++) { const r = 9 - i * 1.2; e.objeto(); e.caja([-r, -r, 14 + i * 17], [r, r, 31 + i * 17], (c) => (c === 'z' ? liso(P.plata) : (u, v) => (v < 1.6 ? { m: P.plata, t: 0.6 } : Math.abs(u - r) < 2.4 && azar(u, v >> 1, i) > 0.5 ? { m: P.eter, t: 5, fijo: true } : { m: P.pizarra, t: 0.4 }))); } gema(e, 0, 0, 102, 8, 32); aro(e, 0, 0, 62, 20, 1.8, liso(P.plata, 0.6), 0.2); aro(e, 0, 0, 84, 16, 1.6, brillo, -0.25); for (const [x, y] of [[-30, 30], [30, 30], [30, -30]]) azul(e, x, y, 1, 1.5);
  },
  pabellon_princesas: (e) => {
    patio(e, 94, 70, 7); e.objeto(); e.cilindro([-28, -10, 0], 2, 18, () => 48, silleria(P.piedra, 5, 7), liso(P.plata)); e.objeto(); e.cilindro([-28, -10, 18], 2, 12, () => 46, vergel(5), liso(P.plata)); cupulon(e, -28, -10, 30, 44, 40, P.vidrio); e.objeto(); e.caja([-40, 30, 0], [-16, 44, 32], (c) => (c === 'z' ? liso(P.plata, 0.3) : silleria(P.piedra, 4, 6))); porton(e, -28, 44.8, 16, 26);
    redonda(e, 56, -26, 16, 118, 177, P.azul, 44, P.piedra); e.objeto(); e.cilindro([56, -26, 82], 2, 4, () => 25, liso(P.plata, 0), liso(P.azulina, 0.4)); e.objeto(); for (let i = 0; i < 14; i++) { const a = i * 0.449; palo(e, [56 + Math.cos(a) * 23, -26 + Math.sin(a) * 23, 86], [56 + Math.cos(a) * 23, -26 + Math.sin(a) * 23, 95], 0.9, liso(P.plata, 0.4)); } aro(e, 56, -26, 95, 23, 1.1, liso(P.plata, 0.8)); casona(e, 24, -46, 22, 12, { eje: 'x', sillar: true, tej: P.azul, hp: 30, s: 178, puerta: false });
    for (const [x, m] of [[26, P.flor], [56, P.roja], [84, P.amatista]] as const) sembrado(e, x, 30, 10, 9, m, x); setos(e, [[10, 58, 90, 64], [-90, 58, -46, 64]], 5); for (const x of [2, -58]) estatuilla(e, x, 54, 0, 1.2, P.plata); farol(e, -4, 34, 36); farol(e, 42, 8, 36);
  },
  forja_ascenso: (e) => {
    losas(e, 46, 5); casona(e, 0, -18, 38, 18, { eje: 'x', sillar: true, tej: P.azul, hp: 40, s: 179, puerta: false }); e.objeto(); e.cara([-16, 0.9, 36], [32, 0, 0], [0, 0, -36], [0, 1, 0], (u, v) => (Math.hypot(u - 16, Math.min(0, v - 16)) > 16 ? null : u < 2 || u > 30 ? { m: P.plata, t: 0.4 } : v > 20 && Math.abs(u - 16) < 11 ? { m: P.eter, t: 3 + (v - 20) / 7, fijo: true } : { m: P.metal, t: -3 })); e.objeto(); e.caja([22, -34, 40], [38, -18, 96], (c) => (c === 'z' ? liso(P.metal, -3) : silleria(P.piedra, 5, 6))); e.objeto(); e.caja([20, -36, 96], [40, -16, 101], () => liso(P.plata, 0)); HUMOS.push([30, -26, 104]);
    yunque(e, -14, 24); azul(e, 22, 20, 0, 1.6); for (const x of [-37, 37]) runas(e, x, 16, 4, 4, 30, x + 60); engranaje(e, -30, 0.8, 26, 8); caja(e, 4, 34, 11, 10, 4);
  },
};
