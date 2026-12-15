// v0.99.57 — VEHÍCULOS REHECHOS. Todos los transportes se pintan una vez (al cargar) en lienzos pequeños con el mismo
// tamaño de píxel que los edificios (16 px por casilla), con luz desde arriba a la izquierda y CONTORNO automático.
// Tema: fantasía de reptiles + steampunk (saurios de tiro, latón, remaches, calderas y éter azul).
// Todos miran a la DERECHA; main.ts los voltea. El ancla es abajo en el centro (donde tocan el suelo, la vía o el agua).
import { lienzo } from './sprites';

type Ctx = CanvasRenderingContext2D;
export const CONTORNO = '#1c140c';
const R = (c: Ctx, col: string, x: number, y: number, w: number, h: number) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const P = (c: Ctx, col: string, x: number, y: number) => R(c, col, x, y, 1, 1);
const circ = (c: Ctx, col: string, x: number, y: number, r: number) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
const elipse = (c: Ctx, col: string, x: number, y: number, rx: number, ry: number) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };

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
function hacer(w: number, h: number, f: (c: Ctx, fr: number) => void, sinContorno = false): HTMLCanvasElement[] {
  return [0, 1].map((fr) => { const { c, ctx } = lienzo(w, h); f(ctx, fr); if (!sinContorno) contorno(c); return c; });
}

// ---------------- piezas ----------------
/** Rueda de radios que gira (fotograma 0/1). */
function rueda(c: Ctx, cx: number, cy: number, r: number, fr: number, llanta = '#3a2a1c', cubo = '#c8a050', radio = '#7a5432') {
  circ(c, llanta, cx, cy, r); circ(c, radio === 'hierro' ? '#4a4e56' : '#8a6038', cx, cy, r - 1);
  const col = radio === 'hierro' ? '#2c3038' : radio;
  for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI + (fr ? Math.PI / 8 : 0); c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); c.moveTo(cx - Math.cos(a) * (r - 1), cy - Math.sin(a) * (r - 1)); c.lineTo(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1)); c.stroke(); }
  R(c, cubo, Math.round(cx - 1), Math.round(cy - 1), 2, 2);
}
/** Rueda de tren (radios de hierro y pestaña). */
const ruedaTren = (c: Ctx, cx: number, cy: number, r: number, fr: number, color = '#3a3e46') => { rueda(c, cx, cy, r, fr, '#24262c', '#c8a050', 'hierro'); circ(c, color, cx, cy, 1.2); };
/** Ventanilla con un viajero (cabeza y sombrero). */
function ventanilla(c: Ctx, x: number, y: number, w: number, h: number, luz: string, gente = true, n = 0) {
  R(c, '#2a2018', x, y, w, h); R(c, luz, x + 1, y + 1, w - 2, h - 2);
  if (gente && w >= 4) { const piel = ['#e8c09a', '#c88a5a', '#a8d07a'][n % 3]; R(c, piel, x + 1, y + h - 3, 2, 2); R(c, ['#5a3a22', '#2a2a30', '#8a2a2a'][n % 3], x + 1, y + h - 4, 2, 1); }
  R(c, 'rgba(255,255,255,0.35)', x + w - 2, y + 1, 1, Math.max(1, h - 3));
}
/** Chapa con remaches. */
function remaches(c: Ctx, x0: number, x1: number, y: number, col = '#f0d078', paso = 3) { for (let x = x0; x <= x1; x += paso) P(c, col, x, y); }
/** Chimenea de vapor con boca acampanada. */
function chimenea(c: Ctx, x: number, y: number, h: number, cuerpo = '#3a3e46', aro = '#c8902c') {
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
  (c, fr) => { // 4 carguero de hélice: casco largo oscuro con cajas de colores y puente de mando a popa
    casco(c, 2, 54, 30, 8, '#2a3a4a', '#4a5a6a', '#1a2430', '#c8382a'); R(c, '#c8382a', 3, 35, 50, 1);
    [['#c8502a', 8], ['#3a8ad8', 15], ['#4aae4a', 22], ['#f2c230', 29], ['#c8502a', 15], ['#d8d0c0', 22]].forEach(([col, x], i) => { const y = i < 4 ? 24 : 18; R(c, col as string, +x, y, 6, 6); R(c, 'rgba(0,0,0,0.25)', +x, y + 4, 6, 2); R(c, 'rgba(255,255,255,0.35)', +x, y, 6, 1); });
    R(c, '#e8dcc0', 38, 16, 12, 14); R(c, '#fff4dc', 39, 16, 10, 1); for (const y of [19, 24]) R(c, '#5fa8d8', 40, y, 8, 2);
    R(c, '#2a2a30', 42, 6, 5, 10); R(c, '#c8382a', 42, 8, 5, 2); R(c, '#5a5e6a', 35, 10, 1, 20); R(c, '#5a5e6a', 30, 10, 6, 1); // grúa
    ola(c, fr, 2, 54);
  },
  (c, fr) => { // 5 nave de éter: casco de latón que planea, velas de éter y aletas
    const f = fr; R(c, 'rgba(95,200,240,0.4)', 8, 39, 40, 1); R(c, 'rgba(95,200,240,0.25)', 12, 40, 32, 1);
    c.fillStyle = '#b8862c'; c.beginPath(); c.moveTo(4, 26 - f); c.lineTo(54, 24 - f); c.lineTo(46, 34 - f); c.lineTo(10, 34 - f); c.fill();
    R(c, '#e8c060', 6, 26 - f, 46, 1); remaches(c, 10, 46, 30 - f, '#fff0b0'); for (const x of [14, 26, 38]) circ(c, '#5fc8f0', x, 31 - f, 1.5);
    for (const [x, h] of [[18, 20], [32, 24]]) { R(c, '#7a5418', x, 26 - h - f, 1, h); c.fillStyle = 'rgba(95,200,240,0.85)'; c.beginPath(); c.moveTo(x + 1, 26 - h - f); c.quadraticCurveTo(x + 13, 26 - h / 2 - f, x + 1, 24 - f); c.fill(); }
    R(c, '#4e9a80', 2, 30 - f, 6, 3); R(c, '#4e9a80', 48, 21 - f, 6, 3); circ(c, '#c8f4ff', 54, 25 - f, 1.2);
  },
];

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
  (c, fr) => { // 1 «Lagartija»: expreso aerodinámico verde con franja dorada
    c.fillStyle = '#2a6a4a'; c.beginPath(); c.moveTo(2, 7); c.lineTo(28, 7); c.quadraticCurveTo(40, 9, 39, 21); c.lineTo(2, 21); c.fill();
    R(c, '#4a9a6a', 3, 8, 26, 2); R(c, '#d8b040', 2, 16, 37, 1); R(c, '#1e4a34', 3, 19, 35, 1); ventanilla(c, 5, 10, 6, 4, '#ffd27a', false); ventanilla(c, 28, 10, 5, 4, '#bfe0f0', false);
    circ(c, '#ffe08a', 37, 14, 1.6); R(c, '#2a2a30', 20, 4, 4, 3);
    R(c, '#1a1a20', 3, 21, 34, 2); ruedaTren(c, 8, 23, 3, fr); ruedaTren(c, 18, 22, 4, fr); ruedaTren(c, 29, 22, 4, fr);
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
};

// ---------------- CARAVANA (saurio de carga con fardos) · 36×26 ----------------
const CARAVANA = (c: Ctx, fr: number) => {
  saurio(c, 6, 24, fr, '#b8904a', '#d8b070', '#e8d8a8');
  R(c, '#8a5a2a', 7, 9, 6, 7); R(c, '#b8322e', 13, 9, 6, 7); R(c, '#3a6a9a', 9, 5, 7, 5); R(c, '#f2c230', 8, 12, 4, 1); R(c, '#e8dcb8', 14, 11, 4, 1);
  R(c, '#5a3418', 7, 16, 12, 1); R(c, '#5a3418', 18, 3, 1, 7); R(c, '#c8402a', 19, 3, 4, 2); // banderín
};

/** Boca de la chimenea de cada vehículo de línea (píxeles del lienzo 48×32) para el humo; null si no echa humo. */
export const HUMO_LINEA: ([number, number] | null)[] = [null, null, [37, 1], [39, -1], null, null, null, [40, 5], [4, 1], null];
export const HUMO_LOCO: ([number, number] | null)[] = [[30, 0], [22, 3], [31, -2], null];
export const HUMO_CARGA: ([number, number] | null)[] = [null, null, [36, 2], [31, 0], null];
export const HUMO_BARCO: ([number, number] | null)[] = [null, null, null, [26, 3], [44, 5], null];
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
  for (const f of LOCO) spriteLoco.push(hacer(40, 28, f));
  for (const k of Object.keys(VAGON) as TipoVagon[]) spriteVagon[k] = hacer(28, 28, VAGON[k]);
  spriteCaravana = hacer(36, 26, CARAVANA);
  for (const f of CARGA) spriteCarga.push([hacer(44, 30, (c, fr) => f(c, fr, false)), hacer(44, 30, (c, fr) => f(c, fr, true))]);
  for (const e of [false, true]) spriteDirigible.push(hacer(44, 30, (c, fr) => DIRIGIBLE(c, fr, e)));
}
