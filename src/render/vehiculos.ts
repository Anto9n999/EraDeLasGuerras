// v0.99.57 — VEHÍCULOS REHECHOS. Todos los transportes se pintan una vez (al cargar) en lienzos pequeños con el mismo
// tamaño de píxel que los edificios (16 px por casilla), con luz desde arriba a la izquierda y CONTORNO automático.
// Tema: fantasía de reptiles + steampunk (saurios de tiro, latón, remaches, calderas y éter azul).
// Todos miran a la DERECHA; main.ts los voltea. El ancla es abajo en el centro (donde tocan el suelo, la vía o el agua).
import { lienzo } from './sprites';

export type Ctx = CanvasRenderingContext2D;
export const CONTORNO = '#1c140c';
export const R = (c: Ctx, col: string, x: number, y: number, w: number, h: number) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
export const P = (c: Ctx, col: string, x: number, y: number) => R(c, col, x, y, 1, 1);
export const circ = (c: Ctx, col: string, x: number, y: number, r: number) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
export const elipse = (c: Ctx, col: string, x: number, y: number, rx: number, ry: number) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };

/** Contorno de 1 px alrededor de todo lo pintado (como en el resto del pixel art del juego). */
function contorno(cv: HTMLCanvasElement) {
  const g = cv.getContext('2d')!, w = cv.width, h = cv.height, im = g.getImageData(0, 0, w, h), d = im.data, out = new Uint8ClampedArray(d);
  const lleno = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 120;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (d[i + 3] > 120) continue;
    if (lleno(x - 1, y) || lleno(x + 1, y) || lleno(x, y - 1) || lleno(x, y + 1)) { out[i] = 0x1c; out[i + 1] = 0x14; out[i + 2] = 0x0c; out[i + 3] = 255; }
  }
  im.data.set(out); g.putImageData(im, 0, 0);
}
/** Pinta con `f` en un lienzo nuevo (dos fotogramas) y le pone contorno. */
export function hacer(w: number, h: number, f: (c: Ctx, fr: number) => void, sinContorno = false): HTMLCanvasElement[] {
  return [0, 1].map((fr) => { const { c, ctx } = lienzo(w, h); f(ctx, fr); if (!sinContorno) contorno(c); return c; });
}

// ---------------- piezas ----------------
/** Rueda de radios que gira (fotograma 0/1). */
export function rueda(c: Ctx, cx: number, cy: number, r: number, fr: number, llanta = '#3a2a1c', cubo = '#c8a050', radio = '#7a5432') {
  circ(c, llanta, cx, cy, r); circ(c, radio === 'hierro' ? '#4a4e56' : '#8a6038', cx, cy, r - 1);
  const col = radio === 'hierro' ? '#2c3038' : radio;
  for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI + (fr ? Math.PI / 8 : 0); c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); c.moveTo(cx - Math.cos(a) * (r - 1), cy - Math.sin(a) * (r - 1)); c.lineTo(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1)); c.stroke(); }
  R(c, cubo, Math.round(cx - 1), Math.round(cy - 1), 2, 2);
}
/** Rueda de tren (radios de hierro y pestaña). */
const ruedaTren = (c: Ctx, cx: number, cy: number, r: number, fr: number, color = '#3a3e46') => { rueda(c, cx, cy, r, fr, '#24262c', '#c8a050', 'hierro'); circ(c, color, cx, cy, 1.2); };
/** Ventanilla con un viajero (cabeza y sombrero). */
export function ventanilla(c: Ctx, x: number, y: number, w: number, h: number, luz: string, gente = true, n = 0) {
  R(c, '#2a2018', x, y, w, h); R(c, luz, x + 1, y + 1, w - 2, h - 2);
  if (gente && w >= 4) { const piel = ['#e8c09a', '#c88a5a', '#a8d07a'][n % 3]; R(c, piel, x + 1, y + h - 3, 2, 2); R(c, ['#5a3a22', '#2a2a30', '#8a2a2a'][n % 3], x + 1, y + h - 4, 2, 1); }
  R(c, 'rgba(255,255,255,0.35)', x + w - 2, y + 1, 1, Math.max(1, h - 3));
}
/** Chapa con remaches. */
export function remaches(c: Ctx, x0: number, x1: number, y: number, col = '#f0d078', paso = 3) { for (let x = x0; x <= x1; x += paso) P(c, col, x, y); }
/** Chimenea de vapor con boca acampanada. */
/** v0.99.157: si está encendido, cada chimenea que se pinta apunta su boca (para echar vapor desde ahí). */
export const registroChimeneas: { on: boolean; l: [number, number][] } = { on: false, l: [] };
export function chimenea(c: Ctx, x: number, y: number, h: number, cuerpo = '#3a3e46', aro = '#c8902c') {
  if (registroChimeneas.on && !registroChimeneas.l.some(([a, b]) => a === x + 1 && b === y - 2)) registroChimeneas.l.push([x + 1, y - 2]);
  R(c, cuerpo, x, y, 3, h); R(c, '#5a606a', x, y, 1, h); R(c, cuerpo, x - 1, y - 2, 5, 2); R(c, aro, x - 1, y - 2, 5, 1); R(c, aro, x, y + Math.floor(h / 2), 3, 1);
}
/** Saurio de tiro (lagarto grande) andando: fr cambia las patas. */
function saurio(c: Ctx, x: number, y: number, fr: number, piel = '#5a9a3a', luz = '#8ac860', vientre = '#c8d890') {
  // cola, cuerpo, cuello, cabeza
  R(c, piel, x - 6, y - 5, 7, 2); R(c, piel, x - 9, y - 4, 4, 1);
  R(c, piel, x, y - 8, 11, 5); R(c, luz, x + 1, y - 8, 9, 1); R(c, vientre, x + 1, y - 4, 9, 1);
  for (let k = 0; k < 4; k++) P(c, '#3a6a2a', x + 2 + k * 2, y - 7);
  R(c, piel, x + 10, y - 10, 3, 4); R(c, piel, x + 12, y - 11, 6, 4); R(c, luz, x + 12, y - 11, 5, 1); R(c, '#e8d8a0', x + 17, y - 9, 1, 1);
  P(c, '#ffe060', x + 14, y - 10); P(c, '#1a1a10', x + 15, y - 10); R(c, '#c8402a', x + 16, y - 8, 2, 1);
  // patas
  const a = fr ? 1 : 0, b = fr ? 0 : 1;
  R(c, piel, x + 1, y - 3, 2, 3 - a); R(c, piel, x + 8, y - 3, 2, 3 - b); R(c, '#3a6a2a', x + 4, y - 3, 2, 3 - b); R(c, '#3a6a2a', x + 10, y - 3, 1, 3 - a);
  // arnés
  R(c, '#7a4a24', x + 3, y - 9, 1, 6); R(c, '#c8902c', x + 3, y - 7, 1, 1);
}
/** Caballo al trote con crin. */
function caballo(c: Ctx, x: number, y: number, fr: number, pelo = '#9a5a30', luz = '#c07a44', crin = '#3a2414') {
  R(c, pelo, x, y - 10, 10, 5); R(c, luz, x + 1, y - 10, 8, 1);
  R(c, pelo, x + 8, y - 14, 3, 6); R(c, pelo, x + 10, y - 15, 4, 3); R(c, luz, x + 10, y - 15, 3, 1); P(c, '#1a1008', x + 12, y - 14);
  R(c, crin, x + 8, y - 15, 2, 5); R(c, crin, x - 1, y - 10, 2, 4); // crin y cola
  const a = fr ? 1 : 0;
  R(c, pelo, x + 1, y - 5, 1, 5 - a); R(c, pelo, x + 3 + a, y - 5, 1, 5); R(c, pelo, x + 7, y - 5, 1, 5 - (1 - a)); R(c, pelo, x + 9 - a, y - 5, 1, 5);
  R(c, '#2a1a10', x + 1, y - 1, 1, 1); R(c, '#2a1a10', x + 9 - a, y - 1, 1, 1);
  R(c, '#7a2a1a', x + 3, y - 10, 4, 2); R(c, '#c8902c', x + 4, y - 10, 2, 1); // silla y arnés
}
/** Cochero sentado: cuerpo y sombrero. */
function cochero(c: Ctx, x: number, y: number, ropa = '#3a4a7a', gorro = '#2a2018') { R(c, ropa, x, y - 4, 3, 4); R(c, '#e8c09a', x, y - 6, 3, 2); R(c, gorro, x - 1, y - 7, 5, 1); R(c, gorro, x, y - 9, 3, 2); }

// ---------------- VEHÍCULOS DE LÍNEA (dib 0-9, modelos.ts) · 48×32 ----------------
const LINEA: ((c: Ctx, fr: number) => void)[] = [
  (c, fr) => { // 0 carreta de lagarto: carro de tablas con toldo corto y viajeros
    saurio(c, 28, 29, fr); R(c, '#7a4a24', 22, 22, 7, 1);
    R(c, '#7a4e2a', 4, 18, 20, 7); R(c, '#a06a3a', 4, 18, 20, 1); for (let x = 8; x < 24; x += 5) R(c, '#55341a', x, 19, 1, 6);
    R(c, '#55341a', 4, 25, 20, 1);
    for (const [x, n] of [[7, 0], [12, 1], [17, 2]]) { R(c, ['#e8c09a', '#c88a5a', '#a8d07a'][n], x, 14, 3, 3); R(c, ['#b8402e', '#3a6a9a', '#d8a030'][n], x - 1, 17, 5, 2); }
    R(c, '#c8b080', 3, 10, 9, 2); R(c, '#7a4e2a', 3, 12, 1, 6); R(c, '#7a4e2a', 11, 12, 1, 6); // sombrajo
    rueda(c, 8, 26, 4, fr); rueda(c, 20, 26, 4, fr);
  },
  (c, fr) => { // 1 diligencia de caballos: caja roja con filetes dorados, baca con equipaje
    caballo(c, 34, 30, fr); R(c, '#5a3418', 28, 21, 7, 1);
    R(c, '#8a2a20', 4, 11, 24, 13); R(c, '#b8402e', 5, 12, 22, 2); R(c, '#6a1e16', 5, 22, 22, 1);
    R(c, '#d8b040', 4, 11, 24, 1); R(c, '#d8b040', 4, 20, 24, 1); R(c, '#d8b040', 16, 12, 1, 8);
    ventanilla(c, 7, 14, 6, 5, '#f0d890', true, 0); ventanilla(c, 19, 14, 6, 5, '#f0d890', true, 1);
    R(c, '#5a3a22', 6, 7, 20, 4); R(c, '#8a5a30', 8, 5, 7, 3); R(c, '#3a6a9a', 16, 6, 6, 2); R(c, '#c8902c', 9, 5, 1, 3); // baca
    cochero(c, 27, 13); R(c, '#5a3a22', 26, 13, 4, 2);
    R(c, '#f0d050', 28, 15, 2, 2); // farol
    rueda(c, 9, 26, 5, fr); rueda(c, 23, 26, 4, fr);
  },
  (c, fr) => { // 2 ómnibus de vapor: caldera delante, caja verde y chimenea de latón
    R(c, '#2e5a3e', 2, 9, 30, 15); R(c, '#4a8a5e', 3, 10, 28, 2); R(c, '#1e3e2a', 3, 22, 28, 1); R(c, '#d8b040', 2, 19, 30, 1);
    for (let i = 0; i < 4; i++) ventanilla(c, 4 + i * 7, 12, 5, 6, '#f0e0a0', true, i);
    R(c, '#c8b890', 1, 7, 32, 2); R(c, '#8a7a5a', 1, 8, 32, 1); // techo
    R(c, '#3a3e46', 32, 12, 9, 12); R(c, '#6a707a', 33, 13, 7, 2); remaches(c, 33, 40, 17); R(c, '#c8902c', 32, 20, 9, 1); // caldera
    circ(c, '#ffe08a', 41, 15, 1.5); chimenea(c, 36, 4, 8, '#3a3e46', '#d8b040');
    cochero(c, 30, 11, '#5a3a22', '#3a2a1a');
    rueda(c, 8, 26, 5, fr, '#2a2a30', '#d8b040', '#5a3a22'); rueda(c, 34, 26, 5, fr, '#2a2a30', '#d8b040', '#5a3a22');
  },
  (c, fr) => { // 3 tranvía de vapor: largo, crema y rojo, faroles y lucernario
    R(c, '#e8dcc0', 1, 9, 42, 9); R(c, '#a8322a', 1, 18, 42, 6); R(c, '#fff4dc', 2, 10, 40, 1); R(c, '#7a2018', 2, 23, 40, 1);
    for (let i = 0; i < 6; i++) ventanilla(c, 3 + i * 6, 11, 5, 6, '#f8e8a8', true, i);
    R(c, '#5a5048', 0, 7, 44, 2); R(c, '#3a3028', 10, 5, 24, 2); for (let x = 12; x < 34; x += 4) R(c, '#f0e0a0', x, 5, 2, 1); // lucernario
    R(c, '#d8b040', 2, 20, 40, 1); chimenea(c, 38, 1, 6, '#3a3e46', '#d8b040'); circ(c, '#ffe08a', 43, 14, 1.5);
    R(c, '#2a2a30', 0, 24, 44, 1);
    rueda(c, 6, 27, 3, fr, '#24262c', '#d8b040', 'hierro'); rueda(c, 14, 27, 3, fr, '#24262c', '#d8b040', 'hierro'); rueda(c, 30, 27, 3, fr, '#24262c', '#d8b040', 'hierro'); rueda(c, 38, 27, 3, fr, '#24262c', '#d8b040', 'hierro');
  },
  (c, fr) => { // 4 tranvía de latón: latón brillante, tubos de éter y engranaje
    R(c, '#b8862c', 1, 9, 42, 15); R(c, '#e8c060', 2, 10, 40, 2); R(c, '#7a5418', 2, 23, 40, 1); remaches(c, 3, 41, 20, '#fff0b0');
    for (let i = 0; i < 6; i++) ventanilla(c, 3 + i * 6, 13, 5, 5, '#bff4ff', true, i);
    R(c, '#7a5418', 0, 7, 44, 2); R(c, '#4e9a80', 6, 4, 32, 3); R(c, '#7fcab0', 6, 4, 32, 1); // techo verdín
    R(c, '#5fc8f0', 4, 22, 36, 1); circ(c, '#5fc8f0', 43, 15, 1.8); circ(c, '#c8f4ff', 43, 15, 0.8);
    circ(c, '#7a5418', 22, 5, 3); circ(c, '#e8c060', 22, 5, 2); P(c, '#7a5418', 22, 5); // engranaje
    rueda(c, 7, 27, 3, fr, '#5a4020', '#5fc8f0', '#7a5418'); rueda(c, 15, 27, 3, fr, '#5a4020', '#5fc8f0', '#7a5418'); rueda(c, 29, 27, 3, fr, '#5a4020', '#5fc8f0', '#7a5418'); rueda(c, 37, 27, 3, fr, '#5a4020', '#5fc8f0', '#7a5418');
    chimenea(c, 38, 1, 6, '#7a5418', '#e8c060'); // v0.99.153
  },
  (c, fr) => { // 5 carro largo de saurio: dos saurios y carro entoldado largo
    saurio(c, 30, 29, fr); saurio(c, 21, 29, 1 - fr, '#4a8a3a', '#7ab850'); R(c, '#7a4a24', 16, 22, 6, 1);
    R(c, '#7a4e2a', 0, 19, 19, 6); R(c, '#a06a3a', 0, 19, 19, 1);
    c.fillStyle = '#e8dcb8'; c.beginPath(); c.moveTo(0, 19); c.quadraticCurveTo(9.5, 4, 19, 19); c.fill();
    for (const x of [4, 9, 14]) R(c, '#c8b890', x, 10, 1, 9); R(c, '#fff8e0', 6, 9, 6, 1);
    rueda(c, 4, 26, 4, fr); rueda(c, 15, 26, 4, fr);
  },
  (c, fr) => { // 6 diligencia de postas: pequeña, azul, dos caballos al galope y sacas de correo
    caballo(c, 33, 30, fr, '#e8e0d0', '#ffffff', '#8a7a6a'); caballo(c, 24, 30, 1 - fr, '#5a3a22', '#7a5232'); R(c, '#2a1a10', 20, 21, 5, 1);
    R(c, '#2a4a8a', 3, 12, 16, 12); R(c, '#4a6aaa', 4, 13, 14, 2); R(c, '#d8b040', 3, 12, 16, 1); R(c, '#d8b040', 3, 21, 16, 1);
    ventanilla(c, 7, 15, 7, 5, '#f0d890', true, 2);
    R(c, '#8a5a30', 4, 8, 5, 4); R(c, '#c8a870', 10, 9, 6, 3); R(c, '#c8402a', 11, 9, 2, 1); // sacas
    cochero(c, 18, 13, '#8a2a20'); rueda(c, 7, 26, 4, fr); rueda(c, 16, 26, 4, fr);
  },
  (c, fr) => { // 7 ómnibus de dos pisos: escalera de caracol atrás y viajeros arriba
    R(c, '#2a6a8a', 2, 14, 34, 10); R(c, '#4a8aaa', 3, 15, 32, 1); R(c, '#e8dcc0', 2, 12, 34, 2);
    R(c, '#2a6a8a', 3, 5, 31, 7); R(c, '#4a8aaa', 4, 5, 29, 1); R(c, '#d8b040', 3, 4, 31, 1);
    for (let i = 0; i < 4; i++) { ventanilla(c, 5 + i * 7, 16, 5, 5, '#f0e0a0', true, i); ventanilla(c, 5 + i * 7, 6, 5, 5, '#f0e0a0', true, i + 1); }
    for (let x = 4; x < 33; x += 4) R(c, '#d8b040', x, 1, 1, 3); R(c, '#d8b040', 3, 1, 31, 1); // barandilla del piso de arriba
    for (const x of [8, 18, 27]) { R(c, '#e8c09a', x, 1, 2, 2); R(c, '#8a2a2a', x - 1, 0, 4, 1); }
    R(c, '#5a4a30', 0, 6, 2, 18); for (let y = 8; y < 24; y += 3) R(c, '#c8902c', 0, y, 2, 1); // escalera
    R(c, '#3a3e46', 36, 14, 7, 10); remaches(c, 37, 42, 18); chimenea(c, 39, 8, 6); circ(c, '#ffe08a', 43, 19, 1.3);
    rueda(c, 8, 26, 5, fr, '#2a2a30', '#d8b040', '#5a3a22'); rueda(c, 35, 26, 5, fr, '#2a2a30', '#d8b040', '#5a3a22');
  },
  (c, fr) => { // 8 autobús de carbón: morro redondeado, radiador y tolva de carbón en el techo
    R(c, '#c8382a', 2, 10, 32, 14); R(c, '#e85a44', 3, 11, 30, 2); R(c, '#8a2018', 3, 23, 30, 1); R(c, '#e8dcc0', 2, 18, 32, 1);
    c.fillStyle = '#c8382a'; c.beginPath(); c.moveTo(34, 12); c.quadraticCurveTo(42, 13, 42, 24); c.lineTo(34, 24); c.fill();
    R(c, '#5a5e6a', 39, 17, 3, 6); for (let y = 18; y < 23; y += 2) R(c, '#9aa0aa', 39, y, 3, 1); circ(c, '#ffe08a', 41, 15, 1.3);
    for (let i = 0; i < 4; i++) ventanilla(c, 4 + i * 7, 12, 5, 5, '#f0e0a0', true, i); R(c, '#bfe0f0', 34, 13, 4, 4);
    R(c, '#2a2a30', 8, 6, 14, 4); R(c, '#4a4a52', 9, 6, 12, 1); for (let x = 10; x < 20; x += 3) P(c, '#6a6a72', x, 5); // tolva
    chimenea(c, 3, 3, 7, '#2a2a30', '#c8902c');
    rueda(c, 8, 26, 5, fr, '#1a1a20', '#c8c8c8', 'hierro'); rueda(c, 33, 26, 5, fr, '#1a1a20', '#c8c8c8', 'hierro');
  },
  (c, fr) => { // 9 aerobús de éter: globo de latón, barquilla con hélice, flota (sin ruedas)
    const f = fr; elipse(c, '#d8b040', 22, 8 - f, 20, 7); elipse(c, '#f0d870', 18, 6 - f, 13, 3); for (const x of [10, 22, 34]) R(c, '#a8801c', x, 2 - f, 1, 12);
    R(c, '#7a5418', 2, 14 - f, 40, 1);
    for (const x of [8, 22, 36]) R(c, '#5a4020', x, 15 - f, 1, 4);
    R(c, '#8a5a2a', 4, 19 - f, 36, 7); R(c, '#c87a3a', 5, 19 - f, 34, 1); for (let i = 0; i < 5; i++) ventanilla(c, 6 + i * 7, 20 - f, 5, 4, '#bff4ff', true, i);
    R(c, '#5fc8f0', 6, 26 - f, 32, 1); R(c, '#3a3e46', 40, 21 - f, 2, 3); R(c, '#c8c0b0', 42, 18 - f + (fr ? 2 : 0), 1, 5); // hélice
    R(c, 'rgba(95,200,240,0.4)', 10, 30, 26, 1);
    chimenea(c, 35, 16 - f, 3, '#5a4020', '#e8c060'); // v0.99.153
  },
];

// ---------------- BARCOS MERCANTES (dib 0-5) · 56×44, línea de flotación en y=38 ----------------
function casco(c: Ctx, x0: number, x1: number, y: number, h: number, col: string, luz: string, sombra: string, borda = '#c8901c') {
  c.fillStyle = col; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.lineTo(x1 - 4, y + h); c.lineTo(x0 + 3, y + h); c.closePath(); c.fill();
  R(c, luz, x0 + 1, y, x1 - x0 - 2, 1); R(c, sombra, x0 + 4, y + h - 2, x1 - x0 - 8, 2); R(c, borda, x0, y - 1, x1 - x0, 1);
}
function vela(c: Ctx, x: number, y0: number, alto: number, ancho: number, tela = '#f4ecd8', franja = '#b8402e', panza = 2) {
  R(c, '#5a3a1e', x, y0 - 3, 1, alto + 4); // mástil
  c.fillStyle = tela; c.beginPath(); c.moveTo(x - ancho / 2, y0); c.lineTo(x + ancho / 2, y0); c.quadraticCurveTo(x + ancho / 2 + panza, y0 + alto / 2, x + ancho / 2, y0 + alto - 4); c.lineTo(x - ancho / 2, y0 + alto - 4); c.quadraticCurveTo(x - ancho / 2 + panza, y0 + alto / 2, x - ancho / 2, y0); c.fill();
  R(c, franja, Math.round(x - ancho / 2), Math.round(y0 + alto / 2 - 2), ancho, 2); R(c, '#8a6a40', Math.round(x - ancho / 2 - 1), y0 - 1, ancho + 2, 1);
}
const ola = (c: Ctx, fr: number, x0 = 4, x1 = 52) => { for (let x = x0 + fr * 2; x < x1; x += 6) R(c, 'rgba(255,255,255,0.45)', x, 39, 3, 1); };
const BARCO: ((c: Ctx, fr: number) => void)[] = [
  (c, fr) => { // 0 coca mercante: casco panzudo, una vela cuadrada y fardos
    casco(c, 12, 46, 32, 7, '#8a5a2a', '#b07a44', '#5a3a1a'); R(c, '#6a4220', 40, 27, 7, 5); R(c, '#8a5a2a', 41, 28, 5, 3);
    vela(c, 28, 8, 22, 18); R(c, '#d8b040', 27, 3, 3, 2); R(c, '#b8402e', 29, 1, 5, 3);
    R(c, '#c8a870', 15, 28, 5, 4); R(c, '#8a6a40', 21, 29, 4, 3); ola(c, fr);
  },
  (c, fr) => { // 1 carabela: dos palos con velas latinas y castillo de popa
    casco(c, 8, 50, 32, 6, '#a8743a', '#d09858', '#6a4a20'); R(c, '#8a5a2a', 8, 26, 10, 6); R(c, '#b07a44', 9, 26, 8, 1);
    for (const [x, h, w] of [[22, 22, 14], [36, 18, 12]] as const) {
      R(c, '#5a3a1e', x, 32 - h - 3, 1, h + 3);
      c.fillStyle = '#f4ecd8'; c.beginPath(); c.moveTo(x - w / 2, 32 - h + 2); c.lineTo(x + w / 2 + 2, 32 - h - 2); c.lineTo(x + w / 2 - 1, 30); c.lineTo(x - w / 2 + 2, 30); c.fill();
      R(c, '#3a7ac8', x - 3, 32 - h / 2 - 2, 7, 2);
    }
    R(c, '#c83a2a', 22, 6, 4, 2); ola(c, fr);
  },
  (c, fr) => { // 2 galeón: tres palos, castillo de popa alto con ventanas y cañoneras
    casco(c, 4, 52, 30, 9, '#5a3218', '#7a4a28', '#3a2010'); R(c, '#5a3218', 4, 20, 13, 10); R(c, '#7a4a28', 5, 20, 11, 1); for (const x of [6, 10, 14]) R(c, '#f2c230', x, 24, 2, 2);
    R(c, '#d8b040', 4, 33, 48, 1); for (let x = 18; x < 48; x += 6) R(c, '#1a1008', x, 34, 2, 2);
    vela(c, 22, 6, 24, 15); vela(c, 34, 4, 26, 16); vela(c, 45, 12, 18, 10); R(c, '#d8432e', 34, 0, 6, 3);
    ola(c, fr, 2, 54);
  },
  (c, fr) => { // 3 vapor de ruedas: casco blanco, cabina, chimenea roja y rueda de palas que gira
    casco(c, 6, 52, 31, 7, '#3a3a42', '#5a5a62', '#22222a', '#e8dcc0');
    R(c, '#e8dcc0', 16, 22, 26, 9); R(c, '#fff4dc', 17, 22, 24, 1); for (let x = 18; x < 40; x += 5) ventanilla(c, x, 24, 3, 3, '#5fa8d8', false);
    R(c, '#5a5048', 14, 20, 30, 2); R(c, '#e8dcc0', 30, 15, 10, 5); R(c, '#5fa8d8', 32, 16, 6, 2);
    R(c, '#2a2a30', 24, 4, 5, 16); R(c, '#c8382a', 24, 6, 5, 3); R(c, '#4a4a52', 24, 4, 1, 16);
    circ(c, '#5a3a22', 13, 30, 7); circ(c, '#8a5a30', 13, 30, 5); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4 + (fr ? Math.PI / 8 : 0); c.strokeStyle = '#3a2414'; c.beginPath(); c.moveTo(13 - Math.cos(a) * 7, 30 - Math.sin(a) * 7); c.lineTo(13 + Math.cos(a) * 7, 30 + Math.sin(a) * 7); c.stroke(); }
    R(c, '#3a3a42', 6, 23, 14, 3); ola(c, fr);
  },
  (c, fr) => { // 4 «Leviatán de carga»: casco de hierro remachado, mascarón de serpiente marina, dos chimeneas de latón y la carga bajo lonas
    casco(c, 3, 50, 29, 9, '#3a3e46', '#5a606a', '#24262c', '#c8902c'); remaches(c, 6, 46, 31, '#8a9098', 2); remaches(c, 8, 44, 35, '#6a7078', 2);
    R(c, '#c8902c', 4, 33, 45, 1); for (const x of [10, 22, 34]) { circ(c, '#c8902c', x, 32, 1.5); P(c, '#ffe08a', x, 32); } // ojos de buey de latón
    // mascarón de proa: cabeza de serpiente marina de bronce
    c.fillStyle = '#8a6420'; c.beginPath(); c.moveTo(48, 29); c.quadraticCurveTo(55, 26, 54, 20); c.lineTo(51, 21); c.quadraticCurveTo(52, 25, 46, 28); c.fill();
    R(c, '#c8902c', 51, 19, 4, 3); P(c, '#ffe060', 53, 20); R(c, '#e8d8a0', 54, 22, 1, 1); R(c, '#c8902c', 48, 23, 1, 2);
    // carga: fardos y barriles bajo lonas atadas
    for (const [x, w, col, luz] of [[22, 8, '#a8874a', '#c8a868'], [30, 6, '#6a7a4a', '#8a9a62']] as const) { R(c, col, x, 22, w, 7); R(c, col, x + 1, 21, w - 2, 1); R(c, luz, x + 1, 22, w - 2, 1); R(c, '#5a3a1e', x + Math.floor(w / 2), 21, 1, 8); R(c, '#5a3a1e', x, 25, w, 1); }
    for (const x of [37, 40]) { R(c, '#7a4a22', x, 24, 3, 5); R(c, '#3a3e46', x, 25, 3, 1); R(c, '#3a3e46', x, 27, 3, 1); }
    // superestructura a popa: caseta de madera y latón, chimeneas con aros
    R(c, '#6a4424', 3, 19, 9, 10); R(c, '#8a5a32', 4, 19, 7, 1); ventanilla(c, 5, 22, 3, 3, '#ffd27a', false); R(c, '#c8902c', 2, 18, 11, 1);
    for (const [x, h] of [[14, 15], [18, 13]]) { chimenea(c, x, 29 - h, h, '#3a3e46', '#c8902c'); R(c, '#b8402e', x, 29 - h + 2, 3, 2); }
    R(c, '#5a3a1e', 44, 8, 1, 21); R(c, '#5a3a1e', 36, 10, 9, 1); R(c, '#8a8f98', 36, 11, 1, 6 + fr); R(c, '#a8874a', 35, 17 + fr, 3, 2); // grúa de mástil con fardo
    R(c, '#b8402e', 45, 6, 5, 3); P(c, '#f2c230', 47, 7); ola(c, fr, 2, 54);
  },
];
/** 5 «Gran galeón de éter» (72×56): el último y el más espectacular. Línea de flotación en y=50. */
const BARCO_ETER = (c: Ctx, fr: number) => {
  const f = fr; // flota y cabecea un poco
  // estela brillante de éter sobre el agua
  for (let x = 4 + fr * 3; x < 62; x += 7) { R(c, 'rgba(95,200,240,0.45)', x, 51, 4, 1); R(c, 'rgba(200,244,255,0.35)', x + 2, 53, 2, 1); }
  // quilla con aletas y casco de latón en dos tonos
  c.fillStyle = '#7a5418'; c.beginPath(); c.moveTo(6, 38 - f); c.lineTo(66, 35 - f); c.lineTo(58, 48 - f); c.lineTo(14, 48 - f); c.fill();
  c.fillStyle = '#b8862c'; c.beginPath(); c.moveTo(6, 38 - f); c.lineTo(66, 35 - f); c.lineTo(62, 41 - f); c.lineTo(9, 43 - f); c.fill();
  R(c, '#f2d250', 7, 37 - f, 58, 1); remaches(c, 12, 58, 40 - f, '#fff0b0', 3); remaches(c, 16, 54, 46 - f, '#c8902c', 3);
  for (const x of [18, 28, 38, 48]) { circ(c, '#3a2a10', x, 44 - f, 2.2); circ(c, '#5fc8f0', x, 44 - f, 1.5); P(c, '#e8fbff', x - 1, 43 - f); } // portillas de éter
  // aletas laterales (como alas de dragón plegadas)
  c.fillStyle = '#4e9a80'; c.beginPath(); c.moveTo(20, 44 - f); c.lineTo(10, 52 - f); c.lineTo(28, 47 - f); c.fill();
  c.fillStyle = '#7fcab0'; c.beginPath(); c.moveTo(44, 44 - f); c.lineTo(38, 52 - f); c.lineTo(52, 46 - f); c.fill();
  // mascarón: dragón de latón con ojo de éter y cuernos
  c.fillStyle = '#c8902c'; c.beginPath(); c.moveTo(62, 36 - f); c.quadraticCurveTo(71, 32 - f, 70, 24 - f); c.lineTo(66, 25 - f); c.quadraticCurveTo(67, 31 - f, 60, 35 - f); c.fill();
  R(c, '#f2d250', 66, 22 - f, 5, 4); R(c, '#8a6420', 66, 20 - f, 1, 2); R(c, '#8a6420', 69, 20 - f, 1, 2); circ(c, '#5fc8f0', 69, 23 - f, 1.2); P(c, '#ffffff', 69, 23 - f); R(c, '#e8d8a0', 71, 25 - f, 1, 1);
  // castillo de popa con galería de ventanas iluminadas y farol de éter
  R(c, '#7a5418', 5, 26 - f, 15, 12); R(c, '#b8862c', 6, 26 - f, 13, 1); for (const x of [7, 11, 15]) ventanilla(c, x, 29 - f, 3, 4, '#bff4ff', false); R(c, '#f2d250', 4, 25 - f, 17, 1);
  R(c, '#3a2a10', 3, 18 - f, 1, 8); circ(c, '#5fc8f0', 3, 18 - f, 2); circ(c, '#e8fbff', 3, 18 - f, 0.8);
  // tres mástiles con velas de éter translúcidas (brillan en el fotograma 1) y vergas de latón
  const brillo = fr ? 'rgba(130,220,255,0.92)' : 'rgba(95,200,240,0.85)';
  for (const [x, h, w] of [[26, 30, 16], [40, 36, 20], [53, 26, 13]] as const) {
    const top = 36 - h - f;
    R(c, '#5a3a1e', x, top - 2, 2, h + 2); R(c, '#c8902c', x - w / 2, top + 2, w + 2, 1); R(c, '#c8902c', x - w / 2 + 2, top + h - 10, w - 2, 1);
    c.fillStyle = brillo; c.beginPath(); c.moveTo(x - w / 2, top + 3); c.lineTo(x + w / 2 + 2, top + 3); c.quadraticCurveTo(x + w / 2 + 5, top + h / 2 - 2, x + w / 2, top + h - 11); c.lineTo(x - w / 2 + 2, top + h - 11); c.quadraticCurveTo(x - w / 2 + 3, top + h / 2 - 2, x - w / 2, top + 3); c.fill();
    R(c, 'rgba(232,251,255,0.8)', x - w / 2 + 2, top + 5, 1, h - 18); R(c, '#2e7ea8', x - 3, top + h / 2 - 5, 8, 1); // costura
    circ(c, '#f2d250', x - 1, top + h / 2 - 2, 2); circ(c, '#5fc8f0', x - 1, top + h / 2 - 2, 1); // engranaje-emblema
  }
  // gallardetes del reino en lo alto
  R(c, '#b8402e', 42, -1 + 1 - f, 7, 2); R(c, '#f2c230', 42, 1 - f, 4, 1); R(c, '#b8402e', 28, 4 - f, 5, 2);
  // obenques y bauprés
  c.strokeStyle = 'rgba(58,42,16,0.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(55, 12 - f); c.lineTo(70, 26 - f); c.stroke();
  // hélice de popa girando
  R(c, '#3a2a10', 2, 40 - f, 4, 1); R(c, '#e8c060', 1, fr ? 37 - f : 39 - f, 1, fr ? 7 : 3);
    chimenea(c, 14, 18 - f, 7, '#7a5418', '#f2d250'); // v0.99.153
};

// ---------------- FERROCARRIL · locomotoras 40×28 y vagones 28×28, carril en y=26 ----------------
import type { TipoVagon } from '../juego/ferrocarril';
const LOCO: ((c: Ctx, fr: number) => void)[] = [
  (c, fr) => { // 0 «Salamandra»: locomotora de vapor clásica, caldera negra con aros de latón y quitapiedras
    R(c, '#2a2c32', 10, 11, 24, 10); R(c, '#4a4e58', 11, 12, 22, 2); for (const x of [16, 24, 31]) R(c, '#c8902c', x, 11, 1, 10);
    R(c, '#3a1e18', 0, 5, 11, 16); R(c, '#5a2e22', 1, 6, 9, 2); ventanilla(c, 3, 8, 5, 5, '#ffd27a', false); R(c, '#2a2018', -1, 4, 13, 2);
    chimenea(c, 29, 2, 9, '#2a2c32', '#c8902c'); circ(c, '#c8902c', 21, 10, 2); circ(c, '#ffe08a', 35, 15, 2); R(c, '#c8382a', 34, 20, 4, 1);
    c.fillStyle = '#8a3020'; c.beginPath(); c.moveTo(34, 21); c.lineTo(39, 25); c.lineTo(34, 25); c.fill(); // quitapiedras
    R(c, '#1a1a20', 2, 21, 34, 2); ruedaTren(c, 7, 23, 3, fr); ruedaTren(c, 16, 22, 4, fr); ruedaTren(c, 26, 22, 4, fr);
    R(c, '#9aa0aa', 16, 22, 11, 1);
  },
  (c, fr) => { // 1 «Lagartija»: expreso de una sola rueda motriz gigante, caldera fina de cobre y morro de lagarto de bronce
    R(c, '#2a2018', 0, 5, 10, 2); R(c, '#4e6a3a', 1, 7, 8, 13); R(c, '#6a8a4e', 2, 8, 6, 1); ventanilla(c, 2, 9, 5, 4, '#ffd27a', false); R(c, '#c8902c', 0, 7, 10, 1); // cabina abierta
    R(c, '#a85a2a', 10, 10, 20, 7); R(c, '#d8804a', 11, 11, 18, 1); for (const x of [14, 20, 26]) R(c, '#f2c230', x, 10, 1, 7); // caldera de cobre con aros
    circ(c, '#c8902c', 18, 9, 2); P(c, '#fff0b0', 17, 8);
    chimenea(c, 25, 1, 9, '#3a3e46', '#c8902c');
    // morro de lagarto: hocico de bronce con ojo-faro y dientes
    c.fillStyle = '#8a6420'; c.beginPath(); c.moveTo(29, 9); c.quadraticCurveTo(36, 9, 39, 15); c.lineTo(29, 18); c.fill();
    R(c, '#c8902c', 30, 10, 5, 1); circ(c, '#ffe08a', 33, 12, 1.4); P(c, '#ffffff', 33, 12); for (const x of [32, 34, 36]) P(c, '#e8d8a0', x, 16);
    R(c, '#1a1a20', 2, 19, 34, 2); R(c, '#4a2e1a', 1, 20, 36, 1);
    ruedaTren(c, 6, 23, 3, fr); circ(c, '#24262c', 19, 19, 7); rueda(c, 19, 19, 7, fr, '#24262c', '#f2c230', 'hierro'); R(c, '#c8902c', 18, 18, 2, 2); ruedaTren(c, 32, 23, 3, fr);
    R(c, '#9aa0aa', 19, fr ? 18 : 20, 12, 1); // biela
  },
  (c, fr) => { // 2 «Dragón de hierro»: locomotora pesada roja, dos domos y cuatro ejes
    R(c, '#2a2c32', 8, 9, 27, 12); R(c, '#4a4e58', 9, 10, 25, 2); for (const x of [13, 20, 27, 33]) R(c, '#c8902c', x, 9, 1, 12);
    R(c, '#7a2018', 0, 3, 10, 18); R(c, '#a8322a', 1, 4, 8, 2); ventanilla(c, 2, 7, 5, 5, '#ffd27a', false); R(c, '#2a2018', -1, 2, 12, 2);
    circ(c, '#c8902c', 17, 8, 2.5); circ(c, '#c8902c', 24, 8, 2); chimenea(c, 30, 0, 9, '#2a2c32', '#c8902c'); circ(c, '#ffe08a', 36, 14, 2);
    c.fillStyle = '#5a5e6a'; c.beginPath(); c.moveTo(35, 21); c.lineTo(40, 25); c.lineTo(35, 25); c.fill();
    R(c, '#1a1a20', 1, 21, 36, 2); for (const x of [6, 14, 22, 30]) ruedaTren(c, x, 22, 4, fr); R(c, '#9aa0aa', 6, 22, 25, 1);
  },
  (c, fr) => { // 3 «Wyvern»: locomotora de éter de latón con tubos azules y luz de éter
    R(c, '#b8862c', 9, 10, 26, 11); R(c, '#e8c060', 10, 11, 24, 2); remaches(c, 11, 33, 17, '#fff0b0'); for (const x of [14, 22, 30]) circ(c, '#5fc8f0', x, 15, 1.5);
    R(c, '#4e9a80', 0, 4, 10, 17); R(c, '#7fcab0', 1, 5, 8, 2); ventanilla(c, 2, 8, 5, 5, '#bff4ff', false); R(c, '#7a5418', -1, 3, 12, 2);
    R(c, '#7a5418', 28, 3, 4, 8); circ(c, '#5fc8f0', 30, 3, 2.2); circ(c, '#c8f4ff', 30, 3, 1); circ(c, '#c8f4ff', 36, 15, 2);
    R(c, '#5fc8f0', 9, 20, 27, 1); R(c, '#5a4020', 2, 21, 34, 2); ruedaTren(c, 8, 23, 3, fr, '#5fc8f0'); ruedaTren(c, 18, 22, 4, fr, '#5fc8f0'); ruedaTren(c, 28, 22, 4, fr, '#5fc8f0');
    chimenea(c, 22, 3, 7, '#7a5418', '#e8c060'); // v0.99.153
  },
];
const VAGON: Record<TipoVagon, (c: Ctx, fr: number) => void> = {
  carga: (c, fr) => { // vagón cerrado de mercancías con puertas correderas y oro asomando
    R(c, '#8a4a28', 1, 8, 26, 13); R(c, '#a8643a', 2, 9, 24, 1); for (let x = 4; x < 26; x += 3) R(c, '#6a3820', x, 10, 1, 10); R(c, '#5a5e6a', 1, 7, 26, 2);
    R(c, '#5a3018', 10, 11, 8, 9); R(c, '#c8902c', 13, 15, 2, 1); R(c, '#f2c230', 20, 5, 4, 2); R(c, '#ffe680', 21, 5, 2, 1);
    R(c, '#1a1a20', 0, 21, 28, 2); ruedaTren(c, 6, 23, 3, fr); ruedaTren(c, 22, 23, 3, fr);
  },
  tolva: (c, fr) => { // tolva abierta con mineral de hierro y carbón
    c.fillStyle = '#4a4e58'; c.beginPath(); c.moveTo(1, 9); c.lineTo(27, 9); c.lineTo(24, 21); c.lineTo(4, 21); c.fill(); R(c, '#6a707a', 2, 10, 24, 1); remaches(c, 4, 24, 15, '#9aa0aa');
    for (let x = 3; x < 25; x += 3) { R(c, x % 2 ? '#2a2a30' : '#8a5040', x, 6 + (x % 3), 3, 4); P(c, '#c8c8d0', x + 1, 7); }
    R(c, '#1a1a20', 0, 21, 28, 2); ruedaTren(c, 6, 23, 3, fr); ruedaTren(c, 22, 23, 3, fr);
  },
  granero: (c, fr) => { // vagón granero de tablas amarillas con sacos de trigo
    R(c, '#c8a040', 1, 9, 26, 12); R(c, '#e8c060', 2, 10, 24, 1); for (let x = 5; x < 26; x += 4) R(c, '#a07a28', x, 10, 1, 11);
    for (const x of [3, 10, 17]) { R(c, '#e8dcb8', x, 4, 7, 6); R(c, '#c8b890', x, 9, 7, 1); P(c, '#a07a28', x + 3, 5); }
    R(c, '#1a1a20', 0, 21, 28, 2); ruedaTren(c, 6, 23, 3, fr); ruedaTren(c, 22, 23, 3, fr);
  },
  pasajeros: (c, fr) => { // coche de viajeros verde con ventanillas encendidas y gente
    R(c, '#2e5a3e', 1, 7, 26, 14); R(c, '#4a8a5e', 2, 8, 24, 1); R(c, '#d8b040', 1, 17, 26, 1); R(c, '#c8b890', 0, 5, 28, 2);
    for (let i = 0; i < 4; i++) ventanilla(c, 3 + i * 6, 10, 4, 5, '#f8e8a8', true, i);
    R(c, '#1a1a20', 0, 21, 28, 2); ruedaTren(c, 6, 23, 3, fr); ruedaTren(c, 22, 23, 3, fr);
  },
  eter: (c, fr) => { // cisterna de éter: depósito de latón con ventana azul que brilla
    R(c, '#7a5418', 1, 18, 26, 3); elipse(c, '#b8862c', 14, 13, 13, 6); elipse(c, '#e8c060', 12, 10, 9, 2); remaches(c, 4, 24, 16, '#fff0b0');
    elipse(c, '#5fc8f0', 14, 13, 4, 3); elipse(c, '#c8f4ff', 13, 12, 1.5, 1); R(c, '#7a5418', 12, 5, 4, 3);
    R(c, '#1a1a20', 0, 21, 28, 2); ruedaTren(c, 6, 23, 3, fr, '#5fc8f0'); ruedaTren(c, 22, 23, 3, fr, '#5fc8f0');
  },
  blindado: (c, fr) => { // vagón blindado con torreta y cañón
    R(c, '#4a5a3a', 1, 9, 26, 12); R(c, '#6a7a4a', 2, 10, 24, 1); remaches(c, 3, 25, 13, '#9aa07a'); remaches(c, 3, 25, 18, '#9aa07a');
    for (const x of [5, 12, 19]) R(c, '#1a1a10', x, 15, 3, 1); R(c, '#3a4a2a', 8, 4, 11, 5); R(c, '#5a6a3a', 9, 4, 9, 1); R(c, '#2a2a30', 19, 5, 9, 2);
    R(c, '#1a1a20', 0, 21, 28, 2); ruedaTren(c, 6, 23, 3, fr); ruedaTren(c, 22, 23, 3, fr);
  },
  tropas: (c, fr) => { // v0.99.58: vagón de tropas: caja de madera abierta con soldados de casco y lanzas
    R(c, '#6a4424', 1, 11, 26, 10); R(c, '#8a5a32', 2, 12, 24, 1); for (let x = 4; x < 26; x += 5) R(c, '#4a2c14', x, 12, 1, 9); R(c, '#c8902c', 1, 11, 26, 1);
    for (let i = 0; i < 5; i++) { const x = 3 + i * 5; R(c, '#e8c09a', x, 7, 2, 2); R(c, i % 2 ? '#8a8f98' : '#b8402e', x - 1, 5, 4, 2); R(c, '#3a4a7a', x, 9, 2, 2); R(c, '#5a3a1e', x + 2, 1, 1, 9); P(c, '#d6dce4', x + 2, 0); }
    R(c, '#b8402e', 22, 2, 4, 2);
    R(c, '#1a1a20', 0, 21, 28, 2); ruedaTren(c, 6, 23, 3, fr); ruedaTren(c, 22, 23, 3, fr);
  },
  hospital: (c, fr) => { // v0.99.58: vagón hospital: coche blanco con la cruz del reino y ventanillas
    R(c, '#e8e0cc', 1, 7, 26, 14); R(c, '#fff8e8', 2, 8, 24, 1); R(c, '#8a6a40', 0, 5, 28, 2); R(c, '#b8402e', 1, 18, 26, 1);
    R(c, '#b8281e', 9, 8, 10, 10); R(c, '#ffffff', 13, 9, 2, 8); R(c, '#ffffff', 10, 12, 8, 2); // cruz blanca sobre rojo
    for (const x of [3, 21]) ventanilla(c, x, 10, 4, 4, '#f8e8a8', false);
    R(c, '#1a1a20', 0, 21, 28, 2); ruedaTren(c, 6, 23, 3, fr); ruedaTren(c, 22, 23, 3, fr);
  },
};

// ---------------- v0.99.156: TREN POLAR · locomotora 60×28 con caldera grande y vagones largos 46×28, cada uno CON y SIN nieve ----------------
import type { TipoVagonPolar } from '../juego/trenPolar';
import { pintarTier } from './paletaTier';
const NIEVE = '#eef6ff', NIEVE_S = '#b8cce0';
const clavos = (c: Ctx, cx: number, cy: number, r: number, fr: number) => { ruedaTren(c, cx, cy, r, fr, '#9ad8ff'); for (let a = 0; a < 4; a++) { const g = a * Math.PI / 2 + fr * 0.4; P(c, '#d8dce4', Math.round(cx + Math.cos(g) * (r + 0.6)), Math.round(cy + Math.sin(g) * (r + 0.6))); } };
/** Nieve sobre un techo (sólo en la versión con nieve). */
const techoNieve = (c: Ctx, nv: boolean, x: number, y: number, w: number) => { if (!nv) return; R(c, NIEVE, x, y, w, 2); R(c, NIEVE_S, x, y + 2, w, 1); for (let i = x + 2; i < x + w - 1; i += 5) P(c, NIEVE, i, y + 3); };
/** Bastidor y dos bogies de dos ejes (más estilizado que el vagón de dos ruedas). */
const bogies = (c: Ctx, w: number, fr: number) => {
  R(c, '#1a1a20', 2, 21, w - 4, 2); R(c, '#3a3e46', 0, 20, 3, 2); R(c, '#3a3e46', w - 3, 20, 3, 2); // topes
  for (const x of [6, w - 14]) { R(c, '#2a2c32', x - 1, 22, 10, 2); clavos(c, x + 1, 24, 2.4, fr); clavos(c, x + 7, 24, 2.4, fr); }
};
/** Techo de coche en bóveda con lucernario: la silueta larga y fina. */
const boveda = (c: Ctx, nv: boolean, x: number, y: number, w: number, col: string, luz: string) => {
  R(c, col, x + 1, y, w - 2, 2); R(c, col, x, y + 2, w, 1); R(c, luz, x + 2, y, w - 4, 1);
  R(c, col, x + 8, y - 2, w - 16, 2); for (let i = x + 10; i < x + w - 10; i += 4) P(c, '#ffe6a0', i, y - 1); // lucernario
  techoNieve(c, nv, x + 8, y - 4, w - 16); if (nv) { R(c, NIEVE, x + 1, y, 7, 1); R(c, NIEVE, x + w - 8, y, 7, 1); }
};
const LOCO_POLAR = (c: Ctx, fr: number, nv: boolean) => { // v0.99.156 «Mamut de vapor» 76×34: locomotora pesada blindada, caldera enorme, tres ruedas motrices gigantes, cabeza de mamut y gran quitanieves
  // ténder-cabina blindada con pelaje
  R(c, '#6a3020', 0, 5, 16, 22); R(c, '#8a4228', 1, 6, 14, 2); ventanilla(c, 2, 9, 5, 6, '#ffd27a', false); ventanilla(c, 9, 9, 5, 6, '#ffd27a', false);
  R(c, '#2a2018', -1, 3, 18, 3); R(c, '#c8902c', -1, 5, 18, 1); techoNieve(c, nv, -1, 1, 18);
  for (let x = 1; x < 15; x += 2) { P(c, '#c8b08a', x, 18); P(c, '#a88a62', x + 1, 19); } R(c, '#a88a62', 0, 20, 16, 3); remaches(c, 1, 15, 24, '#c8902c', 2);
  // caldera: cilindro enorme (18 px) con brillo, sombra, aros de latón y filas de remaches
  R(c, '#2e343e', 16, 8, 44, 17); R(c, '#20242c', 16, 21, 44, 4); R(c, '#4e5868', 16, 10, 44, 4); R(c, '#7a8696', 17, 11, 42, 1);
  P(c, '#2e343e', 16, 8); for (const x of [20, 28, 36, 44, 52]) { R(c, '#c8902c', x, 8, 2, 17); P(c, '#f2d250', x, 10); P(c, '#f2d250', x + 1, 11); }
  remaches(c, 18, 58, 16, '#8a929e', 3); remaches(c, 18, 58, 22, '#5a6270', 3);
  // caja de humos con puerta redonda y gran faro
  R(c, '#1c2028', 60, 8, 6, 17); R(c, '#363c46', 61, 9, 4, 15); circ(c, '#2a2e36', 63, 16, 3.5); circ(c, '#c8902c', 63, 16, 1.6);
  R(c, '#2e343e', 59, 3, 6, 5); circ(c, '#ffe08a', 64, 5, 2.4); circ(c, '#ffffff', 64, 5, 1); c.fillStyle = 'rgba(255,230,140,0.35)'; c.beginPath(); c.moveTo(66, 3); c.lineTo(76, 0); c.lineTo(76, 10); c.lineTo(66, 7); c.fill();
  // domos de arena y vapor, silbato y chimenea ancha con corona
  R(c, '#c8902c', 23, 4, 8, 4); R(c, '#f2d250', 24, 4, 6, 1); R(c, '#c8902c', 37, 4, 7, 4); R(c, '#f2d250', 38, 4, 5, 1); R(c, '#9aa0aa', 33, 3, 1, 5); R(c, '#e8e8e8', 32, 2, 3, 1);
  R(c, '#2e343e', 50, 0, 6, 8); R(c, '#4a5260', 51, 0, 2, 8); R(c, '#2e343e', 48, -1, 10, 2); R(c, '#c8902c', 48, 1, 10, 1); R(c, '#c8902c', 49, 6, 8, 1);
  if (nv) { R(c, NIEVE, 17, 7, 6, 1); R(c, NIEVE, 23, 3, 8, 1); R(c, NIEVE, 37, 3, 7, 1); R(c, NIEVE, 48, -2, 10, 1); R(c, NIEVE_S, 17, 8, 30, 1); }
  // faldón blindado sobre las ruedas
  R(c, '#3a404a', 16, 25, 44, 2); remaches(c, 17, 59, 25, '#c8902c', 4);
  // cabeza de mamut: frente peluda, ojo, orejas, trompa y colmillos enormes
  R(c, '#6a4a32', 66, 11, 6, 14); R(c, '#8a6a4a', 67, 11, 4, 2); R(c, '#5a3a24', 64, 12, 3, 7); circ(c, '#ffe08a', 69, 15, 1.2); P(c, '#1a1a20', 69, 15);
  R(c, '#5a3a24', 70, 20, 3, 7); R(c, '#5a3a24', 71, 27, 2, 2);
  c.strokeStyle = '#f0e8d0'; c.lineWidth = 2; c.beginPath(); c.moveTo(69, 22); c.quadraticCurveTo(79, 25, 76, 13); c.stroke();
  c.strokeStyle = '#c8bca0'; c.lineWidth = 1; c.beginPath(); c.moveTo(69, 23); c.quadraticCurveTo(78, 26, 76, 15); c.stroke();
  // quitanieves gigante en cuña con nervios de latón
  c.fillStyle = '#5a6270'; c.beginPath(); c.moveTo(62, 26); c.lineTo(76, 33); c.lineTo(60, 33); c.fill(); for (const x of [63, 67]) R(c, '#c8902c', x, 27 + (x - 63) / 2, 1, 6 - (x - 63) / 2);
  if (nv) { if (fr) { P(c, NIEVE, 75, 28); P(c, NIEVE, 74, 25); P(c, NIEVE, 76, 30); } else { P(c, NIEVE, 75, 30); P(c, NIEVE, 73, 27); P(c, NIEVE, 76, 26); } }
  // bastidor, ruedas: trasera, tres motrices gigantes, guía; cilindro de vapor, biela y cruceta
  R(c, '#1a1a20', 1, 27, 60, 2); clavos(c, 8, 30, 3, fr); clavos(c, 23, 27, 5.5, fr); clavos(c, 36, 27, 5.5, fr); clavos(c, 49, 27, 5.5, fr); clavos(c, 60, 30, 3, fr);
  R(c, '#5a6270', 53, 24, 7, 5); R(c, '#7a8696', 53, 24, 7, 1); R(c, '#c8902c', 53, 28, 7, 1);
  const by = fr ? 26 : 29; R(c, '#b8c0ca', 23, by, 27, 1); R(c, '#9aa0aa', 49, by - 1, 4, 3); P(c, '#f2d250', 23, by); P(c, '#f2d250', 36, by); P(c, '#f2d250', 49, by);
  if (fr) { P(c, '#ffffff', 61, 26); P(c, '#e8eef4', 62, 25); } // vapor de los cilindros
};
const VAGON_POLAR: Record<TipoVagonPolar, (c: Ctx, fr: number, nv: boolean) => void> = {
  mercancias: (c, fr, nv) => { // furgón largo de tablas oscuras con aros de hierro, dos puertas correderas y estufita
    R(c, '#5a3a22', 2, 9, 42, 12); R(c, '#7a5232', 3, 10, 40, 1); for (let x = 5; x < 43; x += 3) R(c, '#46301a', x, 11, 1, 9);
    R(c, '#5a6270', 2, 12, 42, 1); R(c, '#5a6270', 2, 18, 42, 1);
    for (const x of [9, 27]) { R(c, '#3e2814', x, 11, 9, 9); R(c, '#7a5232', x, 11, 9, 1); R(c, '#f2c230', x + 4, 15, 2, 2); }
    boveda(c, nv, 2, 6, 42, '#3a2a1a', '#5a4030'); chimenea(c, 38, 0, 4, '#2e343e', '#c8902c');
    bogies(c, 46, fr);
  },
  cisterna: (c, fr, nv) => { // cisterna larga: cilindro negro con aros, domo, escalerilla y huella de saurio ámbar
    R(c, '#3a2a1a', 3, 18, 40, 3);
    R(c, '#1e1e24', 5, 8, 36, 11); elipse(c, '#1e1e24', 5, 13.5, 3, 5.5); elipse(c, '#1e1e24', 41, 13.5, 3, 5.5);
    R(c, '#3a3a44', 5, 9, 36, 2); R(c, '#4a4a56', 6, 9, 34, 1); for (const x of [10, 20, 26, 36]) R(c, '#8a929e', x, 8, 1, 11);
    for (const [x, y] of [[21, 12], [23, 11], [25, 12], [23, 15]] as const) P(c, '#e8a030', x, y); R(c, '#e8a030', 22, 13, 3, 2);
    R(c, '#2e343e', 21, 5, 5, 3); R(c, '#c8902c', 21, 5, 5, 1); R(c, '#9aa0aa', 13, 9, 1, 9); for (let y = 10; y < 18; y += 2) P(c, '#9aa0aa', 14, y);
    if (nv) { R(c, NIEVE, 6, 7, 34, 1); R(c, NIEVE, 21, 4, 5, 1); }
    bogies(c, 46, fr);
  },
  colonos: (c, fr, nv) => { // coche de colonos rojo y largo: seis ventanillas, bóveda con lucernario y plataformas
    R(c, '#8a2e24', 3, 9, 40, 12); R(c, '#b84a3a', 4, 10, 38, 1); R(c, '#d8b040', 3, 17, 40, 1); R(c, '#5a1e18', 3, 19, 40, 2);
    for (let i = 0; i < 6; i++) ventanilla(c, 6 + i * 6, 11, 4, 5, '#ffe0a0', true, i);
    R(c, '#2a2018', 1, 10, 2, 11); R(c, '#2a2018', 43, 10, 2, 11); // plataformas de los extremos
    boveda(c, nv, 3, 6, 40, '#4a1a14', '#6a2a20'); chimenea(c, 6, 0, 4, '#2e343e', '#c8902c');
    bogies(c, 46, fr);
  },
  blindado: (c, fr, nv) => { // blindado polar: casamata de extremos inclinados, aspilleras, remaches y escudo del Rey
    c.fillStyle = '#5a6878'; c.beginPath(); c.moveTo(2, 21); c.lineTo(6, 8); c.lineTo(40, 8); c.lineTo(44, 21); c.fill();
    R(c, '#7a8a9a', 7, 9, 32, 1); remaches(c, 6, 40, 12, '#b8c8d8', 3); remaches(c, 4, 42, 19, '#b8c8d8', 3);
    for (const x of [9, 14, 30, 35]) R(c, '#14181e', x, 14, 3, 1); R(c, '#b8322e', 20, 11, 6, 7); R(c, '#f2c230', 22, 12, 2, 5);
    R(c, '#4a5868', 17, 5, 12, 3); R(c, '#14181e', 19, 6, 8, 1); // cúpula de vigía
    if (nv) { R(c, NIEVE, 7, 7, 32, 1); R(c, NIEVE_S, 7, 8, 32, 1); R(c, NIEVE, 17, 4, 12, 1); }
    bogies(c, 46, fr);
  },
  artillado: (c, fr, nv) => { // vagón artillado: plataforma blindada baja, torreta grande de dos cañones y otra pequeña a popa
    c.fillStyle = '#4a5260'; c.beginPath(); c.moveTo(2, 21); c.lineTo(4, 13); c.lineTo(42, 13); c.lineTo(44, 21); c.fill();
    R(c, '#6a7282', 4, 14, 38, 1); remaches(c, 5, 41, 18, '#c8902c', 3);
    R(c, '#3a4250', 18, 6, 16, 7); R(c, '#5a6270', 19, 6, 14, 1); R(c, '#14181e', 22, 9, 4, 1); c.fillStyle = '#3a4250'; c.beginPath(); c.arc(26, 7, 6, Math.PI, 0); c.fill();
    R(c, '#2a2e36', 33, 7, 13, 2); R(c, '#2a2e36', 33, 10, 12, 2); R(c, '#c8902c', 44, 7, 1, 2); R(c, '#c8902c', 43, 10, 1, 2);
    if (fr) { P(c, '#ffd060', 46, 8); P(c, '#c8c0b0', 46, 6); }
    R(c, '#3a4250', 5, 9, 8, 4); R(c, '#2a2e36', 1, 10, 5, 1); // torreta de popa
    if (nv) { R(c, NIEVE, 20, 0, 12, 1); R(c, NIEVE, 5, 8, 8, 1); R(c, NIEVE, 4, 12, 14, 1); }
    bogies(c, 46, fr);
  },
  tropas: (c, fr, nv) => { // coche de tropas verde y largo: ventanucos con soldados de gorro de piel, estufa
    R(c, '#4a5a3a', 3, 9, 40, 12); R(c, '#6a7a4a', 4, 10, 38, 1); R(c, '#c8902c', 3, 17, 40, 1); R(c, '#2e3a24', 3, 19, 40, 2);
    for (let i = 0; i < 6; i++) { const x = 6 + i * 6; R(c, '#2a2018', x, 11, 4, 5); R(c, '#ffd890', x + 1, 12, 2, 3); R(c, '#e8c09a', x + 1, 14, 2, 1); R(c, '#c8b08a', x + 1, 12, 2, 1); }
    boveda(c, nv, 3, 6, 40, '#2e3a24', '#4a5a3a'); chimenea(c, 38, 0, 5, '#2e343e', '#c8902c');
    bogies(c, 46, fr);
  },
};
export const ANCHO_LOCO_POLAR = 76, ALTO_LOCO_POLAR = 34, ANCHO_VAGON_POLAR = 46;
export const HUMO_LOCO_POLAR: [number, number] = [53, -1];
/** [nieve 0/1][fotograma] */
export let spriteLocoPolar: HTMLCanvasElement[][] = [];
/** [tipo][nieve 0/1][fotograma] */
export const spriteVagonPolar = {} as Record<TipoVagonPolar, HTMLCanvasElement[][]>;

// ---------------- CARAVANA (saurio de carga con fardos) · 36×26 ----------------
const CARAVANA = (c: Ctx, fr: number) => {
  saurio(c, 6, 24, fr, '#b8904a', '#d8b070', '#e8d8a8');
  R(c, '#8a5a2a', 7, 9, 6, 7); R(c, '#b8322e', 13, 9, 6, 7); R(c, '#3a6a9a', 9, 5, 7, 5); R(c, '#f2c230', 8, 12, 4, 1); R(c, '#e8dcb8', 14, 11, 4, 1);
  R(c, '#5a3418', 7, 16, 12, 1); R(c, '#5a3418', 18, 3, 1, 7); R(c, '#c8402a', 19, 3, 4, 2); // banderín
};

/** Boca de la chimenea de cada vehículo de línea (píxeles del lienzo 48×32) para el humo; null si no echa humo. */
export const HUMO_LINEA: ([number, number] | null)[] = [null, null, [37, 1], [39, -1], [39, -1], null, null, [40, 5], [4, 1], [36, 13]]; // v0.99.153: + tranvía de latón y aerobús
export const HUMO_LOCO: ([number, number] | null)[] = [[30, 0], [26, -1], [31, -2], [23, 1]];
export const HUMO_CARGA: ([number, number] | null)[] = [null, null, [36, 2], [31, 0], [29, 1]];
export const HUMO_BARCO: ([number, number] | null)[] = [null, null, null, [26, 3], [14, 6], [15, 16]];
// ---------------- CARROS DE MERCANCÍAS de la cochera (por era) y DIRIGIBLE de carga · 44×30 ----------------
function montonCarga(c: Ctx, x: number, w: number, y: number, mineral: boolean) {
  if (mineral) { for (let i = 0; i < w; i += 3) { R(c, i % 2 ? '#6a6460' : '#8a8480', x + i, y - 3 - (i % 4 ? 1 : 0), 3, 4); } P(c, '#e8b830', x + 2, y - 3); P(c, '#c8ccd4', x + w - 3, y - 2); }
  else { for (let i = 0; i + 5 <= w; i += 5) { R(c, '#e8dcb8', x + i, y - 5, 5, 5); R(c, '#c8b890', x + i, y - 1, 5, 1); P(c, '#a07a28', x + i + 2, y - 4); } }
}
const CARGA: ((c: Ctx, fr: number, mineral: boolean) => void)[] = [
  (c, fr, m) => { saurio(c, 24, 27, fr); R(c, '#7a4a24', 18, 21, 7, 1); R(c, '#7a4e2a', 2, 17, 18, 6); R(c, '#a06a3a', 2, 17, 18, 1); montonCarga(c, 3, 16, 17, m); rueda(c, 6, 24, 4, fr); rueda(c, 16, 24, 4, fr); },
  (c, fr, m) => { caballo(c, 28, 28, fr); R(c, '#5a3418', 22, 19, 7, 1); R(c, '#6a4424', 1, 18, 22, 5); c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(1, 18); c.quadraticCurveTo(12, 3, 23, 18); c.fill(); for (const x of [6, 12, 18]) R(c, '#c8b896', x, 9, 1, 9); if (m) R(c, '#6a6460', 19, 15, 4, 3); rueda(c, 5, 24, 4, fr); rueda(c, 19, 24, 4, fr); },
  (c, fr, m) => { // tractor de vapor con remolque
    R(c, '#3a3c42', 26, 11, 14, 11); R(c, '#5a5e6a', 27, 12, 12, 2); remaches(c, 27, 38, 16); chimenea(c, 35, 4, 7); R(c, '#6a4424', 26, 8, 6, 3); cochero(c, 29, 11, '#5a3a22');
    rueda(c, 30, 23, 6, fr, '#2a2a30', '#d8b040', 'hierro'); rueda(c, 39, 25, 3, fr, '#2a2a30', '#d8b040', 'hierro');
    R(c, '#5a4a3a', 1, 17, 22, 6); R(c, '#7a6a5a', 1, 17, 22, 1); R(c, '#2a2c32', 23, 20, 4, 1); montonCarga(c, 2, 20, 17, m); rueda(c, 6, 25, 3, fr, '#2a2a30', '#d8b040', 'hierro'); rueda(c, 18, 25, 3, fr, '#2a2a30', '#d8b040', 'hierro');
  },
  (c, fr, m) => { // camión de vapor industrial: cabina roja y caja de chapa
    R(c, '#a8322a', 29, 9, 12, 14); R(c, '#c84a3a', 30, 10, 10, 2); ventanilla(c, 33, 12, 6, 5, '#bfe0f0', true, 1); R(c, '#5a5e6a', 39, 18, 3, 5); circ(c, '#ffe08a', 41, 16, 1.2); chimenea(c, 30, 2, 7, '#2a2a30');
    R(c, '#5e646e', 1, 14, 27, 9); R(c, '#80868e', 2, 15, 25, 1); remaches(c, 3, 26, 19, '#a8aeb6'); montonCarga(c, 3, 22, 14, m);
    rueda(c, 7, 25, 4, fr, '#1a1a20', '#c8c8c8', 'hierro'); rueda(c, 20, 25, 4, fr, '#1a1a20', '#c8c8c8', 'hierro'); rueda(c, 35, 25, 4, fr, '#1a1a20', '#c8c8c8', 'hierro');
  },
  (c, fr, m) => { // carro de latón de éter: sin animales, flota un poco sobre ruedas luminosas
    R(c, '#b8862c', 26, 11, 15, 12); R(c, '#e8c060', 27, 12, 13, 2); remaches(c, 27, 39, 18, '#fff0b0'); ventanilla(c, 31, 13, 6, 4, '#bff4ff', true, 2); circ(c, '#5fc8f0', 40, 16, 1.6); R(c, '#4e9a80', 26, 8, 15, 3);
    R(c, '#7a5418', 1, 15, 24, 8); R(c, '#b8862c', 2, 16, 22, 1); R(c, '#5fc8f0', 2, 21, 22, 1); montonCarga(c, 3, 20, 15, m);
    for (const x of [7, 19, 33]) { rueda(c, x, 25, 3, fr, '#5a4020', '#5fc8f0', '#7a5418'); }
    chimenea(c, 28, 3, 5, '#7a5418', '#e8c060'); // v0.99.153
  },
];
const DIRIGIBLE = (c: Ctx, fr: number, eter: boolean) => {
  const lona = eter ? '#c8962c' : '#d8ccb0', luz = eter ? '#f2d250' : '#f4ecd8', sombra = eter ? '#8a6018' : '#a89878', cost = eter ? '#7a5418' : '#b8862c';
  elipse(c, lona, 22, 9, 20, 8); elipse(c, luz, 18, 6, 13, 3); c.fillStyle = sombra; c.fillRect(4, 11, 36, 4);
  for (const x of [10, 17, 24, 31]) R(c, cost, x, 2, 1, 14);
  c.fillStyle = sombra; c.beginPath(); c.moveTo(3, 4); c.lineTo(8, 8); c.lineTo(3, 14); c.fill(); // timón de cola
  for (const x of [13, 30]) R(c, '#5a4020', x, 17, 1, 4);
  R(c, '#6a4424', 10, 21, 24, 6); R(c, '#a06a3a', 11, 21, 22, 1); for (const [x, col] of [[16, '#c8a060'], [21, '#b07a44'], [26, '#c8a060']] as const) R(c, col, x, 22, 4, 4);
  R(c, '#3a3c42', 11, 22, 4, 4); R(c, '#2a2c32', 12, 18, 2, 4); if (eter) circ(c, '#5fc8f0', 34, 24, 1.5);
  R(c, '#2a2c32', 8, 22 + fr, 1, 4 - fr); R(c, '#c8c0b0', 7, 23, 1, 2); // hélice
    chimenea(c, 31, 18, 3, '#2a2c32', eter ? '#e8c060' : '#c8902c'); // v0.99.153
};
export const spriteCarga: HTMLCanvasElement[][][] = []; // [era-1][mineral 0/1][fotograma]
export const spriteDirigible: HTMLCanvasElement[][] = []; // [éter 0/1][fotograma]
export const spriteLinea: HTMLCanvasElement[][] = [];
export const spriteBarco: HTMLCanvasElement[][] = [];
export const spriteLoco: HTMLCanvasElement[][] = [];
export const spriteVagon = {} as Record<TipoVagon, HTMLCanvasElement[]>;
export let spriteCaravana: HTMLCanvasElement[] = [];
export function crearVehiculos() {
  if (spriteLinea.length) return;
  for (const f of LINEA) spriteLinea.push(hacer(48, 32, f));
  for (const f of BARCO) spriteBarco.push(hacer(56, 44, f));
  spriteBarco.push(hacer(72, 56, BARCO_ETER));
  for (const f of LOCO) spriteLoco.push(hacer(40, 28, f));
  for (const k of Object.keys(VAGON) as TipoVagon[]) spriteVagon[k] = hacer(28, 28, VAGON[k]);
  spriteCaravana = hacer(36, 26, CARAVANA);
  spriteLocoPolar = [false, true].map((nv) => hacer(ANCHO_LOCO_POLAR, ALTO_LOCO_POLAR, (c, fr) => LOCO_POLAR(c, fr, nv)).map((cv) => pintarTier(cv, 4))); // v0.99.157: paleta polar
  for (const k of Object.keys(VAGON_POLAR) as TipoVagonPolar[]) spriteVagonPolar[k] = [false, true].map((nv) => hacer(ANCHO_VAGON_POLAR, 28, (c, fr) => VAGON_POLAR[k](c, fr, nv)).map((cv) => pintarTier(cv, 4)));
  for (const f of CARGA) spriteCarga.push([hacer(44, 30, (c, fr) => f(c, fr, false)), hacer(44, 30, (c, fr) => f(c, fr, true))]);
  for (const e of [false, true]) spriteDirigible.push(hacer(44, 30, (c, fr) => DIRIGIBLE(c, fr, e)));
}
