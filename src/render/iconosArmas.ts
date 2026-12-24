// v0.99.73 — ICONOS DE ARMAS a 32×32 (antes 16×16). Cada arma se dibuja por PIEZAS en un eje propio (puño abajo,
// punta arriba) y se gira en diagonal: hoja con bisel claro y acanaladura, guarda, puño con tiras de cuero y pomo,
// astas de la madera que toque (con veta), cabezas de hacha con filo brillante, cañones con anillas de latón…
// Al final se «pixela» (sin medios tonos) y se le pone un contorno oscuro, para que se lea bien en cualquier fondo.
import { lienzo } from './sprites';
import { tono } from './criaturas';

type C2 = CanvasRenderingContext2D;
export interface ColArma { M: string; L: string; W: string }

/** Kit de dibujo en el eje del arma (y crece hacia el puño; la punta está en y negativa). */
function kit(x: C2, col: ColArma) {
  const M = col.M, L = col.L, D = tono(col.M, -0.38), W = col.W, Wd = tono(col.W, -0.35), Wl = tono(col.W, 0.25);
  const G = '#c8902c', Gl = '#f2d060', CU = '#4a2a18', NEG = '#1a120c';
  const poly = (c: string, ...p: number[]) => { x.fillStyle = c; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); x.fill(); };
  const rect = (c: string, x0: number, y0: number, w: number, h: number) => { x.fillStyle = c; x.fillRect(x0, y0, w, h); };
  const circ = (c: string, cx: number, cy: number, r: number) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
  const anillo = (c: string, cx: number, cy: number, r: number, g = 2) => { x.strokeStyle = c; x.lineWidth = g; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke(); };
  const linea = (c: string, g: number, ...p: number[]) => { x.strokeStyle = c; x.lineWidth = g; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
  /** Hoja de y0 hacia arriba: anchos de base y de punta, curva (+ = hacia el filo), largo de la punta y acanaladura. */
  const hoja = (y0: number, largo: number, w0: number, w1: number, curva = 0, punta = 3, canal = true, dientes = false) => {
    const n = 10, izq: number[] = [], der: number[] = [], cen: number[] = [];
    for (let i = 0; i <= n; i++) { const t = i / n, y = y0 - t * largo, h = (w0 + (w1 - w0) * t) / 2, o = curva * t * t; izq.push(o - h, y); der.push(o + h, y); cen.push(o, y); }
    const ox = curva, yt = y0 - largo - punta;
    const todo = [...izq, ox + (curva > 0 ? 1 : 0), yt]; for (let i = der.length - 2; i >= 0; i -= 2) todo.push(der[i], der[i + 1]);
    poly(M, ...todo);
    const mitad = [...izq, ox, yt]; for (let i = cen.length - 2; i >= 0; i -= 2) mitad.push(cen[i], cen[i + 1]);
    poly(L, ...mitad); // bisel claro
    if (canal && largo > 10) linea(D, 1, cen[0], cen[1] - 1, ...cen.slice(2, cen.length - 4)); // acanaladura
    if (dientes) for (let i = 1; i < n; i += 2) { const k = i * 2; poly(L, der[k], der[k + 1], der[k] + 2, der[k + 1] - 1, der[k], der[k + 1] - 2); }
  };
  /** Puño desde y0 (abajo) hacia arriba, con guarda de ancho gw y pomo. */
  const puno = (y0: number, largo: number, gw: number, gc = G, pomo = true) => {
    rect(CU, -1.5, y0 - largo, 3, largo); for (let y = y0 - largo + 1; y < y0; y += 2) rect(tono(CU, 0.3), -1.5, y, 3, 1);
    if (pomo) { circ(gc, 0, y0 + 1, 2.2); rect(tono(gc, 0.4), -1, y0, 1, 1); }
    if (gw) { rect(gc, -gw / 2, y0 - largo - 2, gw, 2); rect(tono(gc, 0.35), -gw / 2, y0 - largo - 2, gw, 1); circ(gc, -gw / 2, y0 - largo - 1, 1.2); circ(gc, gw / 2, y0 - largo - 1, 1.2); }
  };
  /** Asta de madera de y0 a y1 (y1 < y0) con veta. */
  const asta = (y0: number, y1: number, g = 3) => { rect(W, -g / 2, y1, g, y0 - y1); rect(Wl, -g / 2, y1, 1, y0 - y1); for (let y = y1 + 3; y < y0; y += 5) rect(Wd, -g / 2 + 1, y, 1, 2); rect(D, -g / 2 - 0.5, y0 - 2, g + 1, 2); };
  /** Cabeza de hacha a la derecha del asta, centrada en y. */
  const hachaCab = (y: number, alto: number, ancho: number, doble = false) => {
    const lado = (s: number) => { poly(M, 0, y - 3, s * ancho, y - alto / 2 - 1, s * (ancho + 1), y, s * ancho, y + alto / 2 + 1, 0, y + 3); poly(L, s * (ancho - 1), y - alto / 2, s * (ancho + 1), y, s * (ancho - 1), y + alto / 2, s * (ancho - 2), y); rect(D, s > 0 ? 1 : -3, y - 2, 2, 4); };
    lado(1); if (doble) lado(-1);
  };
  /** Punta de lanza en y (base) hacia arriba. */
  const punta = (y: number, largo: number, ancho: number) => { poly(M, -ancho / 2, y, 0, y - largo, ancho / 2, y); poly(L, -ancho / 2, y, 0, y - largo, 0, y); rect(G, -2, y, 4, 2); };
  /** Cañón de arma de fuego de y0 a y1 con anillas. */
  const canon = (y0: number, y1: number, g = 4, anillas = 3) => { rect(D, -g / 2, y1, g, y0 - y1); rect(M, -g / 2, y1, g - 1, y0 - y1); rect(L, -g / 2, y1, 1, y0 - y1); for (let i = 0; i < anillas; i++) rect(G, -g / 2 - 0.5, y1 + 2 + ((y0 - y1 - 4) * i) / Math.max(1, anillas - 1), g + 1, 1.5); rect(NEG, -g / 2 + 1, y1 - 1, g - 2, 1); };
  return { x, M, L, D, W, Wd, Wl, G, Gl, CU, NEG, poly, rect, circ, anillo, linea, hoja, puno, asta, hachaCab, punta, canon };
}
type Kit = ReturnType<typeof kit>;

/** Cómo se dibuja cada tipo. `rot`: ángulo del eje (por defecto en diagonal, punta arriba a la derecha). */
const DIB: Record<string, { rot?: number; f: (k: Kit) => void }> = {
  // ---- espadas ----
  espada: { f: (k) => { k.puno(18, 6, 10); k.hoja(10, 22, 5, 4); } },
  espada_larga: { f: (k) => { k.puno(19, 7, 12); k.hoja(10, 25, 5, 3.5); } },
  espada_bastarda: { f: (k) => { k.puno(19, 9, 13); k.hoja(8, 23, 6, 4); k.circ(k.G, 0, 8, 1.4); } },
  mandoble: { f: (k) => { k.puno(20, 10, 16); k.hoja(8, 25, 7, 5); k.rect(k.M, -4, 5, 8, 2); } },
  espada_dentada: { f: (k) => { k.puno(19, 7, 11); k.hoja(10, 23, 6, 4, 0, 3, true, true); } },
  hoja_tesla: { f: (k) => { k.puno(19, 7, 12, '#8a6a3a'); k.hoja(10, 23, 5, 4); for (let y = 6; y > -12; y -= 4) { k.rect('#c8902c', -3.5, y, 7, 1.5); } k.linea('#9ae8ff', 1, 2, -14, 5, -16, 3, -18, 6, -21); k.linea('#9ae8ff', 1, -2, -6, -5, -8, -3, -10); } },
  sable: { f: (k) => { k.puno(18, 6, 0); k.linea(k.G, 1.5, 1, 18, 4, 14, 3, 11); k.hoja(11, 22, 5, 4, 4); } },
  sable_caballeria: { f: (k) => { k.puno(19, 7, 0); k.linea(k.G, 1.5, 1, 19, 5, 15, 3, 11); k.hoja(11, 24, 5, 3, 5); } },
  cimitarra: { f: (k) => { k.puno(19, 6, 8); k.hoja(12, 22, 5, 8, 7, 2); } },
  katana: { f: (k) => { k.rect('#1a1a24', -1.5, 11, 3, 9); for (let y = 12; y < 20; y += 2) k.poly('#e8e0d0', -1.5, y, 0, y + 1, 1.5, y); k.circ(k.G, 0, 20, 1.6); k.rect(k.G, -3, 9, 6, 2); k.hoja(9, 25, 3.5, 3, 3, 2); } },
  falcata: { f: (k) => { k.puno(19, 6, 0); k.linea(k.G, 1.5, 1, 19, 4, 15, 2, 13); k.hoja(12, 18, 5, 8, -4, 3); } },
  florete: { f: (k) => { k.puno(19, 6, 0); k.anillo(k.G, 0, 12, 4, 1.5); k.hoja(12, 29, 2, 1, 0, 2, false); } },
  ropera: { f: (k) => { k.puno(19, 6, 12); k.linea(k.G, 1.5, -5, 12, -4, 16, 0, 18); k.anillo(k.G, 2, 11, 3, 1.2); k.hoja(11, 29, 2.5, 1.5, 0, 2, false); } },
  estoque: { f: (k) => { k.puno(19, 7, 10); k.hoja(10, 28, 3, 2, 0, 3); } },
  daga: { f: (k) => { k.puno(16, 6, 9); k.hoja(8, 13, 5, 3, 0, 3); } },
  rompeespadas: { f: (k) => { k.puno(17, 6, 10); k.hoja(9, 16, 6, 5, 0, 3, false); for (let y = 6; y > -6; y -= 3) k.rect(k.NEG, 1, y, 2, 1); } },
  garras: { rot: 0, f: (k) => { k.rect(k.CU, -7, 6, 14, 8); k.rect(tono(k.CU, 0.3), -7, 6, 14, 2); for (const dx of [-5, 0, 5]) { k.poly(k.M, dx - 1.5, 6, dx + 3, -12, dx + 1.5, 6); k.poly(k.L, dx - 1.5, 6, dx + 3, -12, dx, 6); } } },
  cuchillas: { f: (k) => { k.x.save(); k.x.translate(-5, 0); k.puno(16, 5, 7); k.hoja(9, 13, 4, 2, 2); k.x.restore(); k.x.save(); k.x.translate(5, 2); k.puno(16, 5, 7); k.hoja(9, 13, 4, 2, 2); k.x.restore(); } },
  // ---- hachas, mazas y martillos ----
  hacha: { f: (k) => { k.asta(20, -14); k.hachaCab(-8, 12, 9); } },
  hacha_batalla: { f: (k) => { k.asta(21, -18); k.hachaCab(-10, 14, 10); k.punta(-18, 5, 3); } },
  hacha_doble: { f: (k) => { k.asta(21, -16); k.hachaCab(-9, 13, 9, true); } },
  hacha_arrojadiza: { f: (k) => { k.asta(16, -8); k.hachaCab(-4, 10, 8); for (let i = 0; i < 3; i++) k.rect('#e8e0c8', -10 + i * 4, 14 + i, 2, 1); } },
  bisarma: { f: (k) => { k.asta(22, -14); k.hachaCab(-12, 10, 7); k.punta(-16, 6, 3); k.linea(k.M, 2, -1, -6, -5, -9); } },
  alabarda: { f: (k) => { k.asta(22, -12); k.hachaCab(-8, 9, 8); k.punta(-12, 9, 4); k.poly(k.M, -1, -9, -6, -5, -1, -6); } },
  maza: { f: (k) => { k.asta(19, -8); k.circ(k.M, 0, -11, 5); k.circ(k.L, -1.5, -12.5, 2); for (const [a, b] of [[0, -18], [-7, -11], [7, -11], [0, -4]]) k.poly(k.M, a - 1.5, b + (b < -11 ? 2 : b > -11 ? -2 : 0), a, b, a + 1.5, b + (b < -11 ? 2 : b > -11 ? -2 : 0)); } },
  maza_armas: { f: (k) => { k.asta(20, -6, 3); k.rect(k.D, -2, 4, 4, 2); k.rect(k.M, -4, -16, 8, 11); for (let i = 0; i < 3; i++) { k.poly(k.M, -4, -15 + i * 4, -8, -13 + i * 4, -4, -12 + i * 4); k.poly(k.L, 4, -15 + i * 4, 8, -13 + i * 4, 4, -12 + i * 4); } k.rect(k.L, -4, -16, 2, 11); k.poly(k.M, -2, -16, 0, -20, 2, -16); } },
  maza_estrella: { f: (k) => { k.asta(20, -8); k.circ(k.M, 0, -12, 6); k.circ(k.L, -2, -14, 2.5); for (let a = 0; a < 8; a++) { const c = Math.cos((a * Math.PI) / 4), s = Math.sin((a * Math.PI) / 4); k.poly('#e8e8f0', c * 5 - s * 1.5, -12 + s * 5 + c * 1.5, c * 9.5, -12 + s * 9.5, c * 5 + s * 1.5, -12 + s * 5 - c * 1.5); } } },
  martillo: { f: (k) => { k.asta(20, -10); k.rect(k.M, -8, -16, 16, 7); k.rect(k.L, -8, -16, 16, 2); k.rect(k.D, -8, -11, 16, 2); } },
  martillo_pesado: { f: (k) => { k.asta(21, -10, 4); k.rect(k.M, -9, -18, 18, 10); k.rect(k.L, -9, -18, 18, 2); k.rect(k.D, -9, -10, 18, 2); k.rect(k.G, -10, -15, 2, 4); k.rect(k.G, 8, -15, 2, 4); } },
  martillo_vapor: { f: (k) => { k.asta(21, -8, 4); k.rect(k.M, -10, -19, 20, 12); k.rect(k.L, -10, -19, 20, 2); k.rect(k.G, -10, -15, 20, 2); k.rect(k.NEG, -3, -13, 6, 4); k.circ('#ff8a2a', 0, -11, 1.4); k.rect(k.D, 10, -17, 3, 8); for (let i = 0; i < 3; i++) k.circ('#e8e8f0', 12 + i * 2, -21 - i * 2, 1.3 + i * 0.3); } },
  mangual: { f: (k) => { k.asta(20, 2); k.rect(k.D, -2, 0, 4, 3); for (let i = 0; i < 6; i++) k.circ('#8a8f98', 1 + i * 1.4, -1 - i * 2.2, 1); k.circ(k.M, 8, -17, 5); k.circ(k.L, 6.5, -18.5, 2); for (let a = 0; a < 6; a++) k.circ('#e8e8f0', 8 + Math.cos(a) * 6, -17 + Math.sin(a) * 6, 1); } },
  // ---- astas ----
  lanza: { f: (k) => { k.asta(22, -12); k.punta(-12, 11, 5); } },
  pica: { f: (k) => { k.asta(23, -14, 2.5); k.punta(-14, 10, 4); } },
  partesana: { f: (k) => { k.asta(22, -10); k.punta(-10, 13, 7); k.poly(k.M, -3, -10, -6, -13, -3, -12); k.poly(k.M, 3, -10, 6, -13, 3, -12); k.rect('#b8322e', -1, -8, 2, 5); } },
  lanza_justa: { f: (k) => { k.asta(22, 8, 3); k.poly(k.M, -7, 8, 7, 8, 4, 12, -4, 12); k.rect(k.L, -7, 8, 14, 1.5); k.poly(k.M, -4, 8, 0, -24, 4, 8); k.poly(k.L, -4, 8, 0, -24, 0, 8); k.linea(k.G, 1, -3, 2, 3, -2); k.linea(k.G, 1, -2, -6, 2, -10); } },
  lanza_ignea: { f: (k) => { k.asta(22, -8); k.rect(k.G, -3, -11, 6, 5); k.rect(k.D, -3, -8, 6, 1); k.punta(-11, 9, 5); k.circ('#ff8a2a', 0, -22, 2.4); k.circ('#ffe060', 0, -22, 1.2); } },
  tridente: { f: (k) => { k.asta(22, -8); k.rect(k.M, -7, -10, 14, 3); k.rect(k.L, -7, -10, 14, 1); k.punta(-10, 13, 3); for (const dx of [-6, 6]) { k.x.save(); k.x.translate(dx, 0); k.poly(k.M, -1.5, -10, 0, -20, 1.5, -10); k.poly(k.L, -1.5, -10, 0, -20, 0, -10); k.x.restore(); } } },
  guadana: { f: (k) => { k.asta(22, -16, 2.5); k.rect(k.W, -3, 4, 4, 2); k.poly(k.M, 0, -16, 3, -18, -10, -17, -19, -10, -12, -13, 0, -13); k.poly(k.L, 0, -16, 3, -18, -10, -17, -19, -10, -10, -16); } },
  hoz_guerra: { f: (k) => { k.asta(20, -8, 2.5); k.poly(k.M, 0, -8, 2, -10, 0, -17, -5, -21, -10, -20, -6, -18, -3, -14, -1, -8); k.poly(k.L, 2, -10, 0, -17, -5, -21, -10, -20, -4, -19, -1, -15); } },
  kusarigama: { f: (k) => { k.asta(20, 6, 3); k.poly(k.M, 0, 6, -8, 2, -9, 4, -2, 8); k.poly(k.L, 0, 6, -8, 2, -6, 4); for (let i = 0; i < 9; i++) k.circ('#8a8f98', 2 + Math.sin(i * 0.9) * 3, 4 - i * 3, 1); k.circ(k.D, 2, -24, 2.8); k.circ(k.M, 1.5, -24.5, 1.6); } },
  baston_guerra: { f: (k) => { k.asta(23, -23, 3); for (const y of [-23, -3, 17]) { k.rect(k.M, -2, y, 4, 3); k.rect(k.L, -2, y, 1, 3); } } },
  // ---- arcos y ballestas ----
  arco: { f: (k) => { k.linea(k.W, 2.5, 0, 20, 5, 10, 6, 0, 5, -10, 0, -20); k.linea(k.L, 1, 1, 18, 5.5, 8); k.linea('#e8e0c8', 1, 0, 20, -1, 0, 0, -20); k.rect(k.CU, 4, -2, 3, 5); } },
  arco_largo: { f: (k) => { k.linea(k.W, 2.5, 0, 23, 6, 12, 7, 0, 6, -12, 0, -23); k.linea(k.Wl, 1, 1, 21, 6.5, 10); k.linea('#e8e0c8', 1, 0, 23, -2, 0, 0, -23); k.rect(k.CU, 5, -2, 3, 5); k.linea(k.W, 1, -2, 4, 12, -4); k.poly(k.M, 11, -6, 15, -6, 12, -3); } },
  arco_compuesto: { f: (k) => { k.linea(k.M, 3, -1, 20, 4, 14, 6, 6, 5, 0, 6, -6, 4, -14, -1, -20); k.linea(k.L, 1, 0, 18, 4, 13); k.linea(k.W, 3, 5, 4, 6, -4); k.linea('#e8e0c8', 1, -1, 20, -2, 0, -1, -20); k.circ(k.G, -1, 20, 1.3); k.circ(k.G, -1, -20, 1.3); } },
  ballesta: { f: (k) => { k.rect(k.W, -2, -8, 4, 28); k.rect(k.Wl, -2, -8, 1, 28); k.linea(k.M, 3, -13, -4, -6, -10, 0, -11, 6, -10, 13, -4); k.linea('#e8e0c8', 1, -13, -4, 0, 2, 13, -4); k.rect(k.D, -1, -14, 2, 18); k.punta(-14, 4, 3); k.rect(k.G, -3, 10, 6, 2); } },
  ballesta_repeticion: { f: (k) => { k.rect(k.W, -2, -6, 4, 26); k.linea(k.M, 3, -11, -2, -5, -8, 0, -9, 5, -8, 11, -2); k.linea('#e8e0c8', 1, -11, -2, 0, 3, 11, -2); k.rect(k.CU, -4, -14, 8, 9); k.rect(tono(k.CU, 0.3), -4, -14, 8, 2); for (let i = 0; i < 3; i++) k.rect(k.L, -3 + i * 2.5, -18, 1, 4); k.rect(k.G, -4, 4, 8, 2); } },
  honda_guerra: { rot: 0, f: (k) => { k.linea(k.CU, 1.5, -8, -16, -4, 6); k.linea(k.CU, 1.5, 8, -16, 4, 6); k.poly('#6a4424', -5, 4, 5, 4, 3, 10, -3, 10); k.circ(k.M, 0, 7, 3.2); k.circ(k.L, -1, 6, 1.2); k.rect(k.CU, -9, -18, 3, 3); } },
  // ---- arrojadizas ----
  jabalinas: { f: (k) => { k.x.save(); k.x.translate(-4, 2); k.asta(21, -10, 2); k.punta(-10, 9, 4); k.x.restore(); k.x.save(); k.x.translate(4, 0); k.asta(21, -10, 2); k.punta(-10, 9, 4); k.x.restore(); } },
  boomerang: { rot: 0, f: (k) => { k.linea(k.W, 5, -14, -2, -2, -12, 4, 2, 14, 10); k.linea(k.Wl, 1.5, -13, -4, -3, -13); k.linea(k.M, 1.5, 4, 0, 13, 8); for (const [a, b] of [[-8, -7], [8, 6]]) k.rect(k.G, a, b, 2, 2); } },
  chakram: { rot: 0, f: (k) => { k.anillo(k.M, 0, 0, 12, 4); k.anillo(k.L, 0, 0, 13, 1); for (let a = 0; a < 8; a++) k.poly(k.L, Math.cos(a * 0.785) * 13, Math.sin(a * 0.785) * 13, Math.cos(a * 0.785 + 0.25) * 15.5, Math.sin(a * 0.785 + 0.25) * 15.5, Math.cos(a * 0.785 + 0.4) * 13, Math.sin(a * 0.785 + 0.4) * 13); k.rect(k.CU, -3, -12.5, 6, 3); } },
  abanico_guerra: { rot: 0, f: (k) => { for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.36; k.linea(k.M, 2, 0, 12, Math.cos(a) * 20, 12 + Math.sin(a) * 20); } k.x.fillStyle = '#8a2a3a'; k.x.beginPath(); k.x.moveTo(0, 12); k.x.arc(0, 12, 18, -2.6, -0.44); k.x.closePath(); k.x.fill(); for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.36; k.linea(k.L, 1, Math.cos(a) * 8, 12 + Math.sin(a) * 8, Math.cos(a) * 20, 12 + Math.sin(a) * 20); } k.circ(k.G, 0, 12, 2.2); } },
  tonfas: { rot: 0, f: (k) => { for (const dx of [-7, 7]) { k.rect(k.M, dx - 2, -16, 4, 30); k.rect(k.L, dx - 2, -16, 1, 30); k.rect(k.CU, dx + (dx < 0 ? 2 : -7), -6, 5, 3); } } },
  // ---- armas de fuego y de vapor ----
  mosquete: { f: (k) => { k.canon(4, -22, 3, 2); k.poly(k.W, -2, 4, 3, 4, 5, 22, -3, 20); k.rect(k.Wl, -2, 4, 1, 16); k.rect(k.G, -1, 6, 4, 2); } },
  mosquete_largo: { f: (k) => { k.canon(2, -25, 3, 3); k.poly(k.W, -2, 2, 3, 2, 5, 23, -3, 21); k.rect(k.Wl, -2, 2, 1, 18); k.rect(k.G, 1, 5, 4, 3); k.rect(k.D, 3, -18, 2, 3); } },
  trabuco: { f: (k) => { k.canon(4, -14, 4, 2); k.poly(k.M, -2, -14, 2, -14, 5, -21, -5, -21); k.poly(k.L, -2, -14, -5, -21, -3, -21); k.poly(k.W, -2, 4, 3, 4, 6, 20, -3, 18); k.rect(k.G, 1, 6, 4, 2); } },
  pistola_eter: { f: (k) => { k.canon(2, -14, 5, 2); k.circ('#9ae8ff', 0, -9, 2.5); k.circ('#ffffff', -0.5, -9.5, 1); k.poly(k.W, -2, 2, 3, 2, 7, 13, 2, 15); k.rect(k.G, -3, 0, 6, 2); } },
  pistola_vapor: { f: (k) => { k.canon(2, -14, 4, 3); k.circ(k.G, 3, -4, 3); k.circ(k.Gl, 2.5, -4.5, 1.2); k.poly(k.W, -2, 2, 3, 2, 7, 13, 2, 15); k.rect('#e8e8f0', 5, -9, 2, 2); } },
  canon_mano: { f: (k) => { k.canon(10, -18, 8, 3); k.rect(k.NEG, -3, -19, 6, 2); k.poly(k.W, -4, 10, 4, 10, 6, 20, -6, 20); k.rect(k.CU, 4, -2, 4, 6); } },
  lanzallamas: { f: (k) => { k.rect(k.M, -6, 4, 6, 14); k.rect(k.L, -6, 4, 2, 14); k.rect(k.G, -6, 8, 6, 2); k.canon(6, -12, 3, 2); k.circ('#ff8a2a', 0, -16, 3.5); k.circ('#ffe060', 0, -16, 1.8); k.circ('#ff4a1a', 2, -20, 1.6); } },
  arpon_vapor: { f: (k) => { k.canon(8, -8, 5, 2); k.poly(k.W, -2, 8, 3, 8, 6, 20, -2, 19); k.asta(-8, -18, 2); k.poly(k.M, -4, -16, 0, -24, 4, -16); k.poly(k.L, -4, -16, 0, -24, 0, -16); k.poly(k.M, -4, -16, -6, -13, -2, -16); k.poly(k.M, 4, -16, 6, -13, 2, -16); for (let i = 0; i < 5; i++) k.circ('#8a8f98', 5 + i * 1.5, 10 + i * 2, 0.9); } },
  sierra_vapor: { f: (k) => { k.rect(k.W, -2, 4, 4, 16); k.rect(k.M, -5, -3, 10, 8); k.rect(k.G, -5, -3, 10, 2); k.circ(k.M, 0, -13, 9); k.circ(k.L, -2, -15, 4); for (let a = 0; a < 12; a++) { const c = Math.cos(a * 0.524), s = Math.sin(a * 0.524); k.poly('#e8e8f0', c * 8.5, -13 + s * 8.5, c * 11.5 - s * 1.5, -13 + s * 11.5 + c * 1.5, c * 9 - s * 3, -13 + s * 9 + c * 3); } k.circ(k.NEG, 0, -13, 2); k.circ('#e8e8f0', -6, 2, 1.4); } },
  canon_vapor: { f: (k) => { k.canon(6, -22, 7, 4); k.rect(k.NEG, -2.5, -23, 5, 2); k.circ('#3a3229', -5, 10, 5); k.circ(k.G, -5, 10, 2); k.circ('#3a3229', 5, 10, 5); k.circ(k.G, 5, 10, 2); k.rect(k.D, -2, 5, 4, 14); k.rect(k.G, -8, -2, 3, 6); k.circ('#e8e8f0', -9, -6, 1.6); k.circ('#e8e8f0', -11, -9, 2); } },
  canon_vapor_metralla: { f: (k) => { k.canon(8, -12, 7, 3); k.poly(k.M, -3.5, -12, 3.5, -12, 7, -22, -7, -22); k.poly(k.L, -3.5, -12, -7, -22, -5, -22); k.rect(k.NEG, -6, -22, 12, 1.5); k.circ('#ff8a2a', -3, -25, 1.5); k.circ('#ffe060', 2, -26, 1.3); k.circ('#ff4a1a', 5, -24, 1); k.poly(k.W, -3, 8, 3, 8, 5, 20, -5, 20); } },
  canon_vapor_rotativo: { f: (k) => { for (const dx of [-3.5, 0, 3.5]) { k.rect(k.D, dx - 1.5, -22, 3, 24); k.rect(dx === 0 ? k.L : k.M, dx - 1.5, -22, 2, 24); } for (const y of [-20, -10, 0]) k.rect(k.G, -6, y, 12, 2); k.rect(k.M, -7, 2, 14, 8); k.rect(k.L, -7, 2, 14, 2); k.circ(k.G, 0, 6, 2.5); k.poly(k.W, -3, 10, 3, 10, 5, 21, -4, 21); k.rect('#e8e8f0', 7, 4, 2, 2); } },
  // ---- varas de éter ----
  vara_eter: { f: (k) => { varas(k, '#7fe0ff'); } },
  vara_escarcha: { f: (k) => { varas(k, '#c8f4ff'); for (const [a, b] of [[-7, -20], [7, -24], [-3, -27]]) { k.linea('#e8f8ff', 1, a - 2, b, a + 2, b); k.linea('#e8f8ff', 1, a, b - 2, a, b + 2); } } },
  vara_vacio: { f: (k) => { varas(k, '#2a0e3a', '#c47aff'); for (let a = 0; a < 5; a++) k.circ('#c47aff', Math.cos(a * 1.3) * 8, -18 + Math.sin(a * 1.3) * 7, 0.9); } },
  vara_tormenta: { f: (k) => { varas(k, '#f2e04a'); k.linea('#fff8a0', 1, 5, -20, 9, -23, 7, -25, 11, -28); k.linea('#fff8a0', 1, -5, -16, -9, -18, -7, -21); } },
  vara_luz: { f: (k) => { varas(k, '#ffffff', '#fff4c0'); k.linea('#fff4c0', 1, 0, -26, 0, -30); k.linea('#fff4c0', 1, -6, -18, -10, -18); k.linea('#fff4c0', 1, 6, -18, 10, -18); } },
};
/** Vara de éter: asta de metal con espiral y un orbe engastado en un aro. */
function varas(k: Kit, orbe: string, aura?: string) {
  k.rect(k.M, -1.5, -10, 3, 32); k.rect(k.L, -1.5, -10, 1, 32); for (let y = -8; y < 20; y += 4) k.linea(k.G, 1, -1.5, y, 1.5, y + 2);
  k.circ(k.G, 0, 21, 2);
  k.poly(k.M, -2, -10, -6, -14, -5, -21, -2, -16); k.poly(k.M, 2, -10, 6, -14, 5, -21, 2, -16); k.poly(k.L, -2, -10, -6, -14, -5.5, -17);
  if (aura) k.circ(aura, 0, -18, 6);
  k.circ(orbe, 0, -18, 4.2); k.circ(tono(orbe, 0.6), -1.4, -19.6, 1.4);
}

/** Pone el contorno oscuro y quita los medios tonos (pixel art limpio). */
export function pixelar(ctx: C2, w: number, h: number, borde: string) {
  const im = ctx.getImageData(0, 0, w, h), d = im.data, sol = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { if (d[i * 4 + 3] >= 110) { d[i * 4 + 3] = 255; sol[i] = 1; } else d[i * 4 + 3] = 0; }
  const [r, g, b] = [parseInt(borde.slice(1, 3), 16), parseInt(borde.slice(3, 5), 16), parseInt(borde.slice(5, 7), 16)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (sol[i]) continue;
    if ((x > 0 && sol[i - 1]) || (x < w - 1 && sol[i + 1]) || (y > 0 && sol[i - w]) || (y < h - 1 && sol[i + w])) { d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; }
  }
  ctx.putImageData(im, 0, 0);
}

/** Dibuja el arma de tipo `tipo` en 32×32, o null si no hay diseño para ese tipo. */
/** El arma, a cualquier tamaño y en cualquier ángulo (0 = punta arriba), agarrada en (x, y) por el punto (gx, gy) de su eje: la que lleva el Rey en la mano (figuras/rey.ts).
 *  `corto` la acorta cuando apunta hacia quien mira; `espejo` pone el filo al otro lado. */
export function armaEjeEn(ctx: C2, tipo: string, col: ColArma, x: number, y: number, ang: number, esc: number, gx = 0, gy = 0, corto = 1, espejo = false) {
  const d = DIB[tipo] ?? (tipo === 'latigo' ? { f: (k: Kit) => DIB_MAZ.latigo.f(k, 0) } : DIB.espada); ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(espejo ? -esc : esc, esc * corto); ctx.translate(-gx, -gy); d.f(kit(ctx, col)); ctx.restore();
}
/** el pico de minar, en el mismo eje */
export function picoEn(ctx: C2, col: ColArma, x: number, y: number, ang: number, esc: number, gy: number, corto = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(esc, esc * corto); ctx.translate(0, -gy); const k = kit(ctx, col); k.asta(20, -12);
  k.poly(k.M, -13, -5, -8, -12, 0, -15, 8, -12, 13, -5, 7, -9, 0, -11, -7, -9); k.poly(k.L, -13, -5, -8, -12, 0, -15, 8, -12, 7, -11.5, 0, -13.5, -7, -11.5); k.rect(k.D, -2.5, -15, 5, 5); ctx.restore();
}
export function iconoArma32(tipo: string, col: ColArma, giro?: number): HTMLCanvasElement | null {
  const d = DIB[tipo];
  if (!d) return null;
  const { c, ctx } = lienzo(32, 32);
  ctx.imageSmoothingEnabled = false;
  ctx.save(); ctx.translate(16, 16); ctx.rotate(giro !== undefined ? giro + (d.rot ?? Math.PI / 4) - Math.PI / 4 : d.rot ?? Math.PI / 4); ctx.scale(0.62, 0.62);
  d.f(kit(ctx, col));
  ctx.restore();
  pixelar(ctx, 32, 32, '#140c08');
  return c;
}
export const TIPOS_CON_DIBUJO = Object.keys(DIB);

// ---------------- v0.99.274: las 10 armas de mazmorra, 5 modelos cada una, con el mismo kit ----------------
type DibMaz = { rot?: number; f: (k: Kit, m: number) => void };
const DIB_MAZ: Record<string, DibMaz> = {
  latigo: { f: (k, m) => { k.puno(21, 8, 0, k.G); let px = 0, py = 13; for (let i = 0; i < 12; i++) { const nx = Math.sin(i * 0.7) * (3 + i * 0.5), ny = 13 - i * 3.4; k.linea(i % 2 ? k.D : k.L, 3.2 - i * 0.12, px, py, nx, ny); px = nx; py = ny; }
    if (m === 0) k.circ(k.M, px, py, 2.4); else if (m === 1) k.poly(k.L, px - 2, py, px + 1, py - 7, px + 2, py); else if (m === 2) { for (const d of [-3, 0, 3]) k.linea(k.M, 1.2, px, py, px + d, py - 6); } else if (m === 3) { k.circ(k.M, px, py - 2, 3.4); for (let a = 0; a < 6; a++) k.poly(k.L, px + Math.cos(a) * 3, py - 2 + Math.sin(a) * 3, px + Math.cos(a) * 6, py - 2 + Math.sin(a) * 6, px + Math.cos(a + 0.4) * 3, py - 2 + Math.sin(a + 0.4) * 3); } else { k.circ('#ff8a2a', px, py - 2, 3); k.circ('#ffe060', px, py - 2, 1.5); } } },
  guadana: { f: (k, m) => { k.asta(22, -16, 2.5); k.rect(k.W, -3, 4, 4, 2); const L = [22, 25, 20, 27, 24][m];
    k.poly(k.M, 0, -16, 3, -18, -L * 0.5, -17 - m % 2, -L, -10 + (m === 3 ? -3 : 0), -L * 0.6, -13, 0, -13); k.poly(k.L, 0, -16, 3, -18, -L * 0.5, -17 - m % 2, -L, -10 + (m === 3 ? -3 : 0), -L * 0.5, -16);
    if (m === 2) k.poly(k.M, 0, -14, 3, -15, 12, -10, 2, -12); if (m === 4) for (let i = 0; i < 4; i++) k.poly(k.L, -4 - i * 4, -13, -6 - i * 4, -10, -8 - i * 4, -13); if (m >= 3) k.circ(k.G, 0, -15, 1.6); } },
  mangual: { f: (k, m) => { k.asta(20, 2); k.rect(k.D, -2, 0, 4, 3); const bolas = m === 4 ? 3 : m >= 2 ? 2 : 1;
    for (let b = 0; b < bolas; b++) { const ex = [8, -7, 1][b], ey = [-17, -15, -22][b]; for (let i = 0; i < 6; i++) k.circ('#8a8f98', ex * i / 6, -i * (-ey) / 6.5, 0.9); k.circ(k.M, ex, ey, m === 1 ? 4 : 5); k.circ(k.L, ex - 1.5, ey - 1.5, 1.8);
      for (let a = 0; a < 6; a++) { const c = Math.cos(a * 1.05), s = Math.sin(a * 1.05); k.poly(m === 3 ? k.G : '#e8e8f0', ex + c * 4, ey + s * 4 - 1, ex + c * 8, ey + s * 8, ex + c * 4 + 1, ey + s * 4 + 1); } } } },
  arpon: { f: (k, m) => { k.asta(22, -10, 2.5); k.rect(k.G, -2, -10, 4, 2); k.punta(-10, 12, 5); const n = m === 2 ? 2 : 1;
    for (let i = 0; i < n; i++) { const y = -12 - i * 5; k.poly(k.M, -2, y, -6, y + 5, -2, y + 2); k.poly(k.M, 2, y, 6, y + 5, 2, y + 2); }
    if (m === 1 || m === 4) { k.anillo('#c8a878', 0, 8, 3, 1.2); k.linea('#c8a878', 1, 3, 8, 9, 14, 6, 20); } if (m === 3) { k.poly(k.M, -6, -10, -9, -18, -5, -11); k.poly(k.M, 6, -10, 9, -18, 5, -11); } if (m === 4) k.circ('#4ae8ff', 0, -16, 1.3); } },
  ancla: { rot: 0, f: (k, m) => { k.rect(k.M, -2, -18, 4, 32); k.rect(k.L, -2, -18, 1, 32); k.anillo(k.G, 0, -21, 3.5, 2); k.rect(m === 2 ? k.W : k.D, -9, -13, 18, 3);
    k.linea(k.M, 4, -13, 6, -9, 12, 0, 14, 9, 12, 13, 6); k.linea(k.L, 1, -12, 5, -8, 11); for (const s of [-1, 1]) k.poly(k.M, s * 13, 6, s * 17, 1, s * 11, 2);
    if (m === 1) k.linea('#c8a878', 1.4, 2, -18, 8, -10, 4, 0, 9, 8); if (m === 3) for (const y of [-6, 0]) k.rect(k.G, -3, y, 6, 2); if (m === 4) { k.circ('#4ae8ff', 0, 13, 2); k.circ('#d8ffff', -0.5, 12.5, 0.8); } } },
  sable_pistola: { f: (k, m) => { k.puno(19, 7, 0); k.linea(k.G, 1.5, 1, 19, 5, 15, 3, 11); k.hoja(11, 22 - (m === 3 ? 4 : 0), 5, 4, [4, 2, 5, 3, 6][m]); k.canon(14, -2 - m * 2, 3, 2); k.rect(k.W, -6, 13, 4, 7); k.rect(k.G, -4, 10, 2, 3);
    if (m === 2) k.canon(14, -6, 2, 1); if (m === 4) k.circ('#ff8a2a', 0, -8, 1.6); } },
  lanza_canon: { f: (k, m) => { k.asta(23, -2, 3); k.canon(6, -10, 6, 3); k.rect(k.NEG, -2, -11, 4, 2); k.punta(-12, 12 + m, 5 + (m % 2)); k.rect(k.G, -4, 6, 8, 2);
    if (m >= 2) { k.circ(k.M, 5, 0, 2.2); k.circ(k.G, 5, 0, 1); } if (m === 3) k.poly(k.M, -3, -12, -7, -16, -3, -15); if (m === 4) { k.circ('#ff8a2a', 0, -26, 2.2); k.circ('#ffe060', 0, -26, 1); } } },
  guantelete: { rot: 0, f: (k, m) => { k.rect(k.D, -8, 2, 16, 14); k.rect(k.M, -8, 2, 15, 13); k.rect(k.L, -8, 2, 15, 2); for (let i = 0; i < 4; i++) { k.rect(k.M, -8 + i * 4, -8, 3, 10); k.rect(k.L, -8 + i * 4, -8, 1, 10); k.rect(k.D, -8 + i * 4, -3, 3, 1); }
    k.rect(k.M, 7, -2, 4, 8); k.rect(k.G, -9, 13, 18, 2); for (let p = 0; p < 1 + (m % 3); p++) { k.rect('#8a8f98', -12, 4 + p * 4, 4, 3); k.rect(k.G, -13, 4 + p * 4, 1, 3); }
    if (m >= 3) { k.circ('#3a3a42', 0, 9, 3); k.circ(m === 4 ? '#4ae8ff' : '#ff8a2a', 0, 9, 1.6); } if (m === 1) k.rect(k.NEG, 9, 6, 3, 6); } },
  chakram: { rot: 0, f: (k, m) => { const r = 11 + (m % 2); k.anillo(k.M, 0, 0, r, 4); k.anillo(k.L, 0, 0, r + 1, 1); const n = [8, 6, 10, 12, 8][m];
    for (let a = 0; a < n; a++) { const t = a * Math.PI * 2 / n; k.poly(k.L, Math.cos(t) * (r + 1), Math.sin(t) * (r + 1), Math.cos(t + 0.25) * (r + 4.5), Math.sin(t + 0.25) * (r + 4.5), Math.cos(t + 0.35) * (r + 1), Math.sin(t + 0.35) * (r + 1)); }
    k.rect(k.CU, -3, -2, 6, 4); if (m >= 3) for (let a = 0; a < 4; a++) k.circ('#bfe8ff', Math.cos(a * 1.57) * r, Math.sin(a * 1.57) * r, 1.4); } },
  baculo_aurora: { f: (k, m) => { const orbe = ['#6affc8', '#8a6aff', '#ff6ae8', '#6ac8ff', '#ffe86a'][m]; k.rect(k.W, -1.5, -8, 3, 30); k.rect(k.Wl, -1.5, -8, 1, 30); for (let y = -6; y < 20; y += 5) k.linea(k.G, 1, -1.5, y, 1.5, y + 2);
    if (m % 2) { k.poly(k.M, -2, -8, -7, -13, -6, -22, -2, -15); k.poly(k.M, 2, -8, 7, -13, 6, -22, 2, -15); } else { k.anillo(k.M, 0, -17, 6, 2); }
    k.circ(orbe, 0, -17, 4.2); k.circ(tono(orbe, 0.6), -1.4, -18.6, 1.4); if (m >= 3) { k.linea(orbe, 1, 0, -23, 0, -28); k.linea(orbe, 1, -6, -17, -9, -17); k.linea(orbe, 1, 6, -17, 9, -17); } } },
};
/** Icono 32x32 de un arma de mazmorra (tipo, modelo 0..4). */
export function iconoArmaMaz32(tipo: string, modelo: number, col: ColArma): HTMLCanvasElement | null {
  const d = DIB_MAZ[tipo]; if (!d) return null;
  const { c, ctx } = lienzo(32, 32);
  ctx.imageSmoothingEnabled = false;
  ctx.save(); ctx.translate(d.rot === 0 ? 16 : 14.5, d.rot === 0 ? 16 : 17.5); ctx.rotate(d.rot ?? Math.PI / 4); ctx.scale(d.rot === 0 ? 0.72 : 0.7, d.rot === 0 ? 0.72 : 0.7);
  d.f(kit(ctx, col), modelo);
  ctx.restore();
  pixelar(ctx, 32, 32, '#140c08');
  return c;
}
