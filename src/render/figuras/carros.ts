// FIGURAS: carros de la cochera (uno por era), camiones de la industria y lo que la gente lleva en la mano al volver de un recado.
// Mismas medidas que las personas (figuras/lapiz.ts): 16 unidades de alto una persona, el suelo en y = 0. dir: 0 de frente, 1 de espaldas, 2 derecha, 3 izquierda.
import { tono } from '../criaturas';
import { hereda } from '../hd';
import { Lapiz, ZF, conEscala, type Px, type V2 } from './lapiz';

export const CARRO_W = 28, CARRO_H = 19;
const U = 1 / 3, MAD = '#9a6a3c', LAT = '#d8a040', GOMA = '#2e2a2c', CRIS = '#a8def0';
type Dets = ((p: Px) => void)[];
/** caja con luz: cara al frente, canto de arriba claro y tablas o juntas */
function caja(l: Lapiz, d: Dets, x0: number, y0: number, x1: number, y1: number, c: string, z: number, juntas = 0, canto = 0.8) {
  l.cuad([x0, y0], [x1, y0], [x1, y1], [x0, y1], c, z, 0.05); l.cuad([x0, y1 - canto], [x1, y1 - canto], [x1, y1], [x0, y1], tono(c, 0.2), z + 0.1, 0.35);
  l.cuad([x0, y0], [x1, y0], [x1, y0 + 0.7], [x0, y0 + 0.7], tono(c, -0.3), z + 0.1);
  d.push((p) => { p(x0, y1 - canto, tono(c, 0.12), U, y1 - y0 - canto); for (let k = 1; k <= juntas; k++) p(x0 + ((x1 - x0) * k) / (juntas + 1), y1 - canto, tono(c, -0.24), U, y1 - y0 - canto); });
}
/** rueda de radios (o de goma, con tapacubos) que gira con `fr` */
function rueda(l: Lapiz, d: Dets, x: number, r: number, fr: number, goma = false, z = 3) {
  if (goma) { l.bola(x, r, r, GOMA, z); l.bola(x, r, r * 0.55, '#a8b0bc', z + 1); }
  else for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; l.bola(x + Math.cos(a) * (r - 0.4), r + Math.sin(a) * (r - 0.4), 0.5, k % 2 ? '#6a4424' : '#7a5230', z); }
  if (!goma) { for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI + fr * 0.4; l.cap(x - Math.cos(a) * (r - 0.6), r - Math.sin(a) * (r - 0.6), 0.24, x + Math.cos(a) * (r - 0.6), r + Math.sin(a) * (r - 0.6), 0.24, '#a87a48', z - 0.2); } l.bola(x, r, 0.62, LAT, z + 0.6); }
  else d.push((p) => { const a = fr * 0.8; for (const s of [0, 2.09, 4.19]) p(x - U / 2 + Math.cos(a + s) * r * 0.32, r + U / 2 + Math.sin(a + s) * r * 0.32, '#4a5260', U, U); });
}
/** la carga que asoma: sacos, cajas o género del color de la mercancía */
function carga(l: Lapiz, d: Dets, x0: number, x1: number, y: number, c: string, z: number) {
  const n = Math.max(2, Math.round((x1 - x0) / 2.6)), w = (x1 - x0) / n; for (let k = 0; k < n; k++) { const x = x0 + (k + 0.5) * w; l.cap(x - w * 0.18, y + 0.8, w * 0.46, x + w * 0.18, y + 0.8 + (k % 2) * 0.5, w * 0.44, k % 2 ? c : tono(c, -0.1), z); d.push((p) => p(x - 0.3, y + 1.9 + (k % 2) * 0.5, tono(c, 0.3), 2 * U, U)); }
}
function humo(l: Lapiz, x: number, y: number, fr: number, c = '#e4e6ea') { for (let k = 0; k < 3; k++) { const q = (k + (fr % 4) / 4) / 3; l.bola(x - q * 3.4, y + 0.6 + q * 3, 0.5 + q * 0.75, tono(c, -q * 0.12), -1 - k * 0.1); } }
const ojo = (p: Px, x: number, y: number) => { p(x, y, '#22140f', 2 * U, 2 * U); p(x, y, '#ffffff', U, U); };

// ---------------- de lado, hacia la derecha ----------------
const LADO: Record<string, (l: Lapiz, d: Dets, fr: number, c: string | null) => void> = {
  // carretilla de porteador: alguien tira de las varas
  mano(l, d, fr, c) {
    const s = Math.sin((fr / 4) * Math.PI * 2), co = Math.cos((fr / 4) * Math.PI * 2); rueda(l, d, -4.5, 2.6, fr); caja(l, d, -9.4, 2.8, 0.4, 6, MAD, 1, 3); carga(l, d, -8.6, -0.4, 5.6, c ?? '#c8a870', 0.4); l.cap(0, 4, 0.42, 6.6, 5.4, 0.36, '#7a5230', 3.2);
    for (const [q, z] of [[1, -1], [-1, 0.6]] as const) { const pie = 5.4 + q * co * 1.4, al = Math.max(0, q * s) * 0.9; l.cap(5.4, 4.6, 0.95, pie, 1.4 + al, 0.75, q > 0 ? '#5a4632' : '#6a543c', z); l.cap(pie, 0.75 + al, 0.62, pie + 0.8, 0.65 + al, 0.52, '#4a2e1c', z + 0.1); }
    l.cap(5.5, 5.2, 1.4, 6.2, 8, 1.45, '#b85a3a', 1); l.cap(6, 8, 0.7, 6.4, 5.6, 0.62, '#a04a2e', 3); l.bola(6.5, 5.4, 0.66, '#e8b890', 3.6); l.cap(6.8, 10.9, 1.9, 7.3, 10.7, 1.85, '#e8b890', 2); l.cap(6.4, 12.1, 1.5, 7.2, 12.2, 1.4, '#5a3a22', 2.4, { textura: 'pelo' }); l.cap(5.1, 11.4, 0.7, 5.2, 10.6, 0.6, '#5a3a22', 2.2, { textura: 'pelo' }); d.push((p) => { ojo(p, 7.1, 11.3); ojo(p, 8.3, 11.3); p(4.5, 6, LAT, 2.7, U); });
  },
  // carreta de bueyes, con toldo de lona
  buey(l, d, fr, c) {
    const s = Math.sin((fr / 4) * Math.PI * 2); for (const x of [-10, -3.2]) rueda(l, d, x, 2.5, fr); caja(l, d, -12.6, 3, -0.6, 6, MAD, 1, 4); if (c) carga(l, d, -11.8, -1.4, 5.6, c, 0.4); l.cap(-10.6, 8.2, 2.4, -2.8, 8.2, 2.4, '#efe4cc', 0); d.push((p) => { for (const x of [-10.2, -7, -3.8]) p(x, 10.4, '#c8b48c', U, 4); }); l.cap(-0.6, 4.2, 0.36, 4, 5, 0.34, '#7a5230', 1);
    const B = '#b0835a'; for (const [x, q, z] of [[4, 1, -1], [8.4, -1, -1], [3.4, -1, 0.5], [7.8, 1, 0.5]] as const) { const al = Math.max(0, q * s) * 0.7, dx = q * Math.cos((fr / 4) * Math.PI * 2) * 0.5; l.cap(x, 3.4, 0.85, x + dx, 1 + al, 0.6, z < 0 ? tono(B, -0.18) : B, z); l.bola(x + dx + 0.1, 0.62 + al, 0.6, '#3a2a22', z + 0.1); }
    l.cap(3.8, 4.8, 1.9, 8.2, 5, 2, B, 0.8); l.cap(9.2, 5.8, 1.35, 10.8, 5.6, 1.25, tono(B, 0.06), 1.6); l.cap(11.3, 5, 0.85, 11.8, 4.9, 0.8, '#e0c0a0', 1.9); for (const z of [2.6, 0.6]) l.curva([[10, 6.8], [10.4, 8], [11.6, 8.3]], 0.42, 0.15, '#f4ead0', z, {}, 7); l.cap(9.3, 6.6, 0.4, 8.5, 6.4, 0.32, tono(B, -0.15), 2.4); l.cap(7.6, 7, 0.5, 8.9, 3.8, 0.5, '#6a4424', 2.4); l.curva([[2, 5.4], [1.3, 4], [1.5, 2.6]], 0.3, 0.45, tono(B, -0.2), 0, {}, 7); d.push((p) => { ojo(p, 10.9, 6.4); p(12.1, 5, '#5a3a2a', U, U); });
  },
  // carro de vapor: caldera de cobre y chimenea
  vapor(l, d, fr, c) {
    humo(l, 7, 11.6, fr); for (const x of [-6.4, 5.4]) rueda(l, d, x, 2.4, fr); caja(l, d, -9.6, 3.2, 1, 6.4, MAD, 1, 3); if (c) carga(l, d, -8.8, 0.2, 6, c, 0.4); l.cap(3, 5.6, 2.3, 7.4, 5.6, 2.3, '#c87a42', 1.2); l.cap(8.6, 5.6, 1.7, 9, 5.6, 1.6, '#8a5230', 1); for (const x of [3.6, 6.4]) l.cap(x, 3.6, 0.34, x, 7.7, 0.34, LAT, 3.4); l.cap(7, 7.6, 0.72, 7, 10.8, 0.68, '#4a4650', 0.6); l.cap(6.5, 11.2, 0.55, 7.5, 11.2, 0.55, LAT, 0.8); l.bola(4.6, 8.4, 0.75, LAT, 0.8);
    d.push((p) => { p(8, 6.3, '#3a2018', 1.4, 1.2); p(8.2, 6, fr % 2 ? '#ffb040' : '#ff8a2a', 1, 2 * U); p(4.2, 6.2, '#f4e8c8', 1, 1); p(4.5, 5.9, '#c83028', U, U); });
  },
  // camioneta de motor
  motor(l, d, fr, c) {
    for (const x of [-6.2, 6]) rueda(l, d, x, 2.2, fr, true); caja(l, d, -10.4, 2.6, 1.6, 6.6, '#5f7a5a', 1, 3); if (c) carga(l, d, -9.6, 0.8, 6.2, c, 0.4); l.cap(3.6, 4, 1.5, 9, 3.9, 1.45, '#4f6a8a', 1.4); caja(l, d, 1.8, 3, 6.2, 10, '#4f6a8a', 1.6); l.cap(9.9, 4.2, 0.85, 10.1, 4.2, 0.8, '#ffe9a0', 2.4); l.cap(9.6, 2.4, 0.42, 10.8, 2.4, 0.42, '#b8c0cc', 2.6);
    d.push((p) => { p(3, 9, CRIS, 2.6, 2.6); p(3, 9, '#e8fbff', U, 2.6); p(3.7, 8.4, '#ffffff', U, 1); p(3.2, 5.6, tono('#4f6a8a', -0.4), 1, U); p(7, 4.6, tono('#4f6a8a', -0.4), 1.8, U); p(7, 4, tono('#4f6a8a', -0.4), 1.8, U); });
  },
  // vagoneta de éter: flota
  eter(l, d, fr, c) {
    const b = [0, 0.33, 0.66, 0.33][fr & 3]; for (const x of [-6, 0, 6]) l.cap(x - 1.1, 1 + b * 0.5, 0.42, x + 1.1, 1 + b * 0.5, 0.42, '#7fe0ff', -0.5); l.cap(-8.4, 3 + b, 1.35, 7.6, 3 + b, 1.35, '#5a4a8a', 1); if (c) carga(l, d, -8, 1, 4 + b, c, 0.4); else l.cap(-7, 4.4 + b, 0.7, 0.6, 4.4 + b, 0.7, '#8a7ad0', 0.8); l.cap(4.2, 5 + b, 2, 6.8, 4.4 + b, 1.7, '#a8e4f4', 1.4); l.cap(-9.4, 4 + b, 0.8, -10.8, 6.6 + b, 0.35, LAT, 0.8);
    d.push((p) => { p(-8.6, 3.5 + b, LAT, 17, U); for (const x of [-6, -2, 2]) p(x, 2.9 + b, '#c8f4ff', 2 * U, 2 * U); p(4.2, 6.3 + b, '#ffffff', 1, U); p(8.2, 3.3 + b, '#fff6c8', 2 * U, 2 * U); });
  },
  // camión de la industria: caja cerrada con toldo, cabina roja y chimenea de latón
  camion(l, d, fr, c) {
    humo(l, 2.2, 13, fr, '#c4c8ce'); for (const x of [-8, -3.4, 7.4]) rueda(l, d, x, 2.2, fr, true); caja(l, d, -12, 2.8, 2, 9.4, '#7a5a3c', 1, 4); l.cuad([-12, 3.5], [2, 3.5], [2, 4], [-12, 4], LAT, 1.2); l.cap(-10.4, 9.8, 1.35, 0.4, 9.8, 1.35, c ?? '#8a7c68', 0.8); l.cap(2.4, 6, 0.5, 2.4, 12.2, 0.48, LAT, 1.2);
    caja(l, d, 3, 2.8, 8, 10, '#b8322e', 1.6); l.cap(8.4, 4.4, 1.55, 10.4, 4.2, 1.45, '#b8322e', 1.4); l.cap(11.4, 4.6, 0.75, 11.6, 4.6, 0.7, '#ffe9a0', 2.4); l.cap(11, 2.4, 0.42, 12.2, 2.4, 0.42, '#b8c0cc', 2.6);
    d.push((p) => { p(4.2, 8.8, CRIS, 3, 2.6); p(4.2, 8.8, '#e8fbff', U, 2.6); p(5.2, 8.4, '#ffffff', U, 1); p(4.4, 5.6, '#6a1a18', 1, U); p(9, 5, '#6a1a18', 1.8, U); p(9, 4.4, '#6a1a18', 1.8, U); p(-7, 7.4, c ?? '#a89878', 4, 2.4); p(-7, 7.4, tono(c ?? '#a89878', 0.35), 4, U); });
  },
};
// ---------------- de frente y de espaldas ----------------
function recto(l: Lapiz, d: Dets, tipo: string, fr: number, c: string | null, F: boolean) {
  const s = Math.sin((fr / 4) * Math.PI * 2), C = { mano: MAD, buey: MAD, vapor: MAD, motor: '#5f7a5a', eter: '#5a4a8a', camion: '#7a5a3c' }[tipo]!, alto = tipo === 'camion' ? 9.6 : 6.6, b = tipo === 'eter' ? [0, 0.33, 0.66, 0.33][fr & 3] : 0, goma = tipo === 'motor' || tipo === 'camion', cab = tipo === 'camion' ? '#b8322e' : '#4f6a8a';
  if (tipo === 'eter') for (const x of [-2.4, 2.4]) l.cap(x - 0.6, 1, 0.42, x + 0.6, 1, 0.42, '#7fe0ff', -0.5);
  else for (const x of [-3.9, 3.9]) { l.cap(x, 0.9, 0.85, x, goma ? 3.2 : 4, 0.85, goma ? GOMA : '#6a4424', 2); d.push((p) => { for (let k = 0; k < 3; k++) p(x - 0.5, 1.2 + ((k * 1.2 + fr * 0.3) % 3.2), goma ? '#5a5458' : '#a87a48', 1, U); }); }
  const y = F ? 5.4 : 0, detras = tipo === 'motor' || tipo === 'camion' || tipo === 'vapor' ? y : 0; // de frente, la caja queda más atrás (más arriba)
  if (tipo === 'eter') { l.cap(-2.4, 3 + b, 1.5, 2.4, 3 + b, 1.5, C, 1); if (F) l.cap(-1, 5.6 + b, 2, 1, 5.6 + b, 2, '#a8e4f4', 1.4); }
  else caja(l, d, -3.7, (F ? 2.6 : 2.6) + detras * 0.35, 3.7, alto + detras * 0.35, C, F ? 0 : 1.4, 2);
  if (tipo === 'camion') l.cap(-2.4, alto + 0.6 + detras * 0.35, 1.3, 2.4, alto + 0.6 + detras * 0.35, 1.3, c ?? '#8a7c68', -0.2); else if (tipo === 'buey') l.cap(-1.6, 8.4, 2.5, 1.6, 8.4, 2.5, '#efe4cc', F ? -0.4 : 0.6); else if (c) carga(l, d, -3.3, 3.3, (tipo === 'eter' ? 3.6 : alto - 0.4) + detras * 0.35 + b, c, F ? -0.4 : 0.6);
  if (goma) { if (F) { caja(l, d, -3.3, 3.2, 3.3, alto + 0.6, cab, 2.4); l.cap(-2, 3.6, 1.2, 2, 3.6, 1.2, cab, 3); for (const x of [-2.6, 2.6]) l.bola(x, 4.2, 0.72, '#ffe9a0', 4); l.cap(-3, 2.2, 0.42, 3, 2.2, 0.42, '#b8c0cc', 4); d.push((p) => { p(-2.6, alto - 0.6, CRIS, 5.2, 2.4); p(-2.6, alto - 0.6, '#e8fbff', 5.2, U); p(-1.4, alto - 1.1, '#ffffff', U, 1); for (const q of [-1, 0, 0.9]) p(q - U / 2, 4.4, '#3a3a42', U, 1.6); }); } else d.push((p) => { p(-3.4, 3.2, '#ff5a40', 1, 2 * U); p(2.4, 3.2, '#ff5a40', 1, 2 * U); p(-U / 2, alto - 1, tono(C, -0.4), U, alto - 3.6); }); }
  if (tipo === 'vapor') { if (F) { l.cap(-0.5, 5, 2.5, 0.5, 5, 2.5, '#c87a42', 2.4); l.cap(0, 7.8, 0.7, 0, 10.8, 0.66, '#4a4650', 1); l.cap(-0.6, 11.2, 0.55, 0.6, 11.2, 0.55, LAT, 1.2); d.push((p) => { p(-1.2, 5.8, '#3a2018', 2.4, 1.7); p(-0.8, 5.4, fr % 2 ? '#ffb040' : '#ff8a2a', 1.6, 1); }); } humo(l, 0, F ? 11.6 : 9.4, fr); }
  if (tipo === 'mano') { const y0 = F ? 0 : 3.4, z = F ? 4 : -2; for (const q of [-1, 1]) l.cap(q * 0.8, 4.4 + y0, 0.95, q * 0.9, 1.2 + y0 + Math.max(0, q * s), 0.85, '#6a543c', z); l.cap(-0.6, 5.4 + y0, 1.5, 0.6, 5.4 + y0, 1.5, '#b85a3a', z + 0.5); l.cap(-0.7, 7.6 + y0, 1.5, 0.7, 7.6 + y0, 1.5, '#b85a3a', z + 0.5); for (const q of [-1, 1]) { l.cap(q * 2, 7.8 + y0, 0.75, q * 2.7, 5.2 + y0, 0.65, '#a04a2e', z + 0.4); l.bola(q * 2.7, 4.9 + y0, 0.62, '#e8b890', z + 0.8); } l.cap(-0.4, 10.8 + y0, 2.05, 0.4, 10.8 + y0, 2.05, '#e8b890', z + 1); l.cap(-0.6, F ? 12.2 + y0 : 11.2 + y0, F ? 1.5 : 2.1, 0.6, F ? 12.2 + y0 : 11.2 + y0, F ? 1.5 : 2.1, '#5a3a22', z + 1.6, { textura: 'pelo' }); if (F) d.push((p) => { ojo(p, -1.2, 11.2); ojo(p, 0.6, 11.2); p(-0.3, 10, '#a05a48', 2 * U, U); }); }
  if (tipo === 'buey') { const y0 = F ? 0 : 4.6, z = F ? 4 : -2, B = '#b0835a'; for (const q of [-1, 1]) { l.cap(q * 1.1, 3.4 + y0, 0.85, q * 1.1, 1 + y0 + Math.max(0, q * s) * 0.7, 0.65, B, z); l.bola(q * 1.1, 0.7 + y0 + Math.max(0, q * s) * 0.7, 0.62, '#3a2a22', z + 0.2); } l.cap(-0.6, 5 + y0, 2, 0.6, 5 + y0, 2, B, z); if (F) { l.cap(0, 6.2, 1.5, 0, 5, 1.25, tono(B, 0.06), z + 1.5); l.cap(-0.4, 4.3, 0.85, 0.4, 4.3, 0.85, '#e0c0a0', z + 2); for (const q of [-1, 1]) { l.curva([[q * 1.2, 7], [q * 2.6, 7.3], [q * 2.9, 8.7]], 0.42, 0.15, '#f4ead0', z + 1.6, {}, 7); l.cap(q * 1.5, 6.3, 0.45, q * 2.4, 6, 0.32, tono(B, -0.15), z + 1.4); } d.push((p) => { ojo(p, -1.1, 6.3); ojo(p, 0.5, 6.3); p(-0.6, 4.4, '#5a3a2a', U, U); p(0.3, 4.4, '#5a3a2a', U, U); }); } }
}
const cache = new Map<string, HTMLCanvasElement>();
const guarda = (k: string, f: () => HTMLCanvasElement) => { let c = cache.get(k); if (!c) { if (cache.size > 500) cache.clear(); cache.set(k, (c = f())); } return c; };
export type TipoCarro = 'mano' | 'buey' | 'vapor' | 'motor' | 'eter' | 'camion';
/** el carro de la cochera según la era (1 a 5) */
export const carroEra = (era: number): TipoCarro => (['mano', 'buey', 'vapor', 'motor', 'eter'] as const)[Math.max(0, Math.min(4, era - 1))];
/** el dibujo de un carro: `color` = el de su mercancía (null, vacío); 4 fotogramas */
export function carro(tipo: TipoCarro, dir: number, fr: number, color: string | null): HTMLCanvasElement {
  fr &= 3; return guarda(`${tipo}|${dir}|${fr}|${color}`, () => {
    if (dir === 3) { const s = carro(tipo, 2, fr, color), c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const g = c.getContext('2d')!; g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(s, 0, 0); return hereda(s, c); }
    return conEscala(1, ZF, () => { const l = new Lapiz(CARRO_W, CARRO_H), d: Dets = []; if (dir === 2) LADO[tipo](l, d, fr, color); else recto(l, d, tipo, fr, color, dir === 0); l.px((p) => { for (const f of d) f(p); }); return l.acabar(); });
  });
}
/** el carro fúnebre de cada era: el de la cochera, de negro y con el ataúd encima si va cargado */
export function funebre(era: number, dir: number, fr: number, lleno: boolean): HTMLCanvasElement {
  fr &= 3; return guarda(`funebre|${era}|${dir}|${fr}|${lleno}`, () => {
    const s = carro(carroEra(era), dir, fr, null), c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const g = c.getContext('2d')!, z = s.width / CARRO_W; g.drawImage(s, 0, 0);
    const q = g.getImageData(0, 0, c.width, c.height), d = q.data; for (let i = 0; i < d.length; i += 4) { const v = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) * 0.5; d[i] = v + 6; d[i + 1] = v; d[i + 2] = v + 14; } g.putImageData(q, 0, 0);
    const R = (k: string, x: number, y: number, w: number, h: number) => { g.fillStyle = k; g.fillRect(Math.round(x * z), Math.round(y * z), Math.max(1, Math.round(w * z)), Math.max(1, Math.round(h * z))); }, lado = dir >= 2, w = lado ? 9 : 5, x = CARRO_W / 2 - (lado ? (dir === 2 ? 7.5 : 1.5) : 2.5), y = CARRO_H - (lado ? 11.4 : 12.4);
    if (lleno) { R('#1c0f08', x - 0.5, y - 0.5, w + 1, 4); R('#7a4a26', x, y, w, 3); R('#a06a3a', x, y, w, 0.9); R('#f2c230', x + w / 2 - 0.4, y + 0.4, 0.8, 2.2); R('#f2c230', x + w / 2 - 1.2, y + 1, 2.4, 0.7); }
    return hereda(s, c);
  });
}
// ---------------- lo que se lleva en la mano ----------------
export type Objeto = 'cubo' | 'cesta' | 'jarra' | 'farol' | 'vela' | 'cubo_vacio';
export const OBJ = 8;
export function objeto(q: Objeto): HTMLCanvasElement {
  return guarda('o|' + q, () => conEscala(1, ZF, () => {
    const l = new Lapiz(OBJ, OBJ), asa = (r: number, y: number, h: number, c: string) => l.curva([[-r, y], [-r * 0.8, y + h], [r * 0.8, y + h], [r, y]] as V2[], 0.26, 0.26, c, -0.3, {}, 10);
    if (q === 'cubo' || q === 'cubo_vacio') { asa(1.5, 3.3, 2, '#9aa4b0'); l.cap(0, 1.1, 1.25, 0, 2.8, 1.6, '#9a6a3c', 0); l.px((p) => { p(-1.6, 3.4, q === 'cubo' ? '#5ab4e8' : '#4a2e1c', 3.2, 2 * U); if (q === 'cubo') p(-1, 3.4, '#d0f0ff', 1, U); p(-1.6, 2.3, '#8a92a0', 3.2, U); p(-1.3, 1, '#8a92a0', 2.6, U); }); }
    else if (q === 'cesta') { asa(2, 2.6, 2.4, '#8a5c30'); l.cap(-1, 1.4, 1.2, 1, 1.4, 1.2, '#c08a4a', 0.4); l.bola(-1.3, 2.9, 0.85, '#d8402e', 0); l.bola(1.3, 2.9, 0.8, '#7ab648', 0); l.cap(-0.3, 3.2, 0.62, 0.7, 4, 0.55, '#e0b060', -0.1); l.px((p) => { for (let k = 0; k < 5; k++) p(-1.9 + k * 0.85, 1.9 - (k % 2) * U, '#8a5c30', U, 2 * U); p(-1.7, 3.2, '#ffb0a0', U, U); }); }
    else if (q === 'jarra') { l.curva([[1.2, 2.8], [2.5, 2.6], [2.3, 1.2], [1.2, 1.1]], 0.32, 0.32, '#8a5c30', -0.2, {}, 10); l.cap(0, 1.2, 1.25, 0, 2.6, 1.25, '#b87a3c', 0); for (const x of [-0.8, 0, 0.8]) l.bola(x, 3.5 + (x ? 0 : 0.3), 0.62, '#fff6dc', 0.5); l.px((p) => { p(-1.2, 1, LAT, 2.5, U); p(-0.7, 2.6, '#e8b060', U, 1.4); }); }
    else if (q === 'farol') { asa(0.8, 4, 1.2, '#5a4a3a'); l.cap(-0.8, 0.8, 0.45, 0.8, 0.8, 0.45, '#5a4a3a', 0.2); l.cap(0, 1.8, 1.05, 0, 2.8, 1.05, '#ffd668', 0); l.cap(-0.7, 3.8, 0.5, 0.7, 3.8, 0.5, '#5a4a3a', 0.2); l.px((p) => { p(-0.5, 3, '#fffbe0', 1, 1.4); p(-1.1, 3.4, '#4a3a2c', U, 2.4); p(0.8, 3.4, '#4a3a2c', U, 2.4); }); }
    else { l.cap(0, 0.8, 0.7, 0, 3, 0.6, '#f4ead0', 0); l.cap(0, 4.1, 0.55, 0, 4.9, 0.2, '#ffb83a', 0.4); l.px((p) => p(-U / 2, 4.3, '#fff6c8', U, 2 * U)); }
    return l.acabar();
  }));
}
