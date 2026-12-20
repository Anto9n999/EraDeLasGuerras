// v0.99.58 — MÁQUINAS DE GUERRA REHECHAS con el estilo de los vehículos (render/vehiculos.ts): contorno automático,
// luz de arriba a la izquierda, hierro remachado, latón, calderas y éter azul. Steampunk, nunca futurista.
// Todas miran a la DERECHA y tocan el suelo abajo; los voladores llevan su sombra aparte (la pone main.ts al subirlos).
// Dos fotogramas: orugas/ruedas/alas/hélices que se mueven.
import type { TipoU } from '../juego/combate';
import { type Ctx, R, P, circ, elipse, hacer, rueda, remaches, chimenea, ventanilla, registroChimeneas } from './vehiculos';
import { tierMaquina } from '../juego/tiers';
import { pintarTier } from './paletaTier';

const HIERRO = '#4a4e58', HIERRO_L = '#6a707c', HIERRO_O = '#2c3038', LATON = '#c8902c', LATON_L = '#f2c230', LATON_O = '#8a6420';
const ETER = '#5fc8f0', ETER_L = '#c8f4ff', MADERA = '#7a4a24', MADERA_L = '#a8703a', MADERA_O = '#4a2c14', LONA = '#d8ccb0';

/** v0.99.153: espolón rompehielos de hierro meteórico con púas escarchadas, en la proa (x = punta del casco). */
function espolon(c: Ctx, x: number, y0: number, y1: number, fr: number) {
  c.fillStyle = '#5a606a'; c.beginPath(); c.moveTo(x - 6, y0 + 2); c.lineTo(x + 3, Math.round((y0 + y1) / 2) + 2); c.lineTo(x - 5, y1 - 1); c.closePath(); c.fill();
  R(c, '#9aa0aa', x - 5, y0 + 3, 6, 1); for (let y = y0 + 4; y < y1 - 2; y += 3) { P(c, '#c8d0dc', x - 2 + ((y / 3) % 2), y); P(c, '#e8f4ff', x - 1 + ((y / 3) % 2), y); }
  if (fr) R(c, '#ffffff', x + 1, y1 - 3, 3, 1);
}
/** Palo con la vela recogida (para no engancharse en la ventisca), verga de latón y gallardete azul hielo. */
function mastilPolar(c: Ctx, x: number, y: number, h: number, fr: number) {
  R(c, MADERA_O, x, y, 1, h); R(c, LATON, x - 4, y + 3, 9, 1); R(c, LONA, x - 4, y + 4, 9, 2); R(c, '#b8a888', x - 4, y + 5, 9, 1); R(c, '#e8f4ff', x - 3, y + 3, 7, 1);
  R(c, LATON, x - 3, y + Math.floor(h * 0.55), 7, 1); R(c, '#9ad8ff', x + 1, y + fr, 4, 2);
}
/** Mascarón de proa: cabeza de bestia del norte (oso, lobo, mamut o sierpe) mirando a la derecha. */
function mascaron(c: Ctx, x: number, y: number, col: string, luz: string, fr: number, cuernos = false) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x - 4, y + 2); c.quadraticCurveTo(x + 2, y - 1, x + 2, y - 7); c.lineTo(x - 1, y - 7); c.quadraticCurveTo(x - 1, y - 2, x - 6, y + 1); c.fill();
  R(c, col, x - 1, y - 10, 5, 4); R(c, luz, x - 1, y - 10, 5, 1); P(c, '#1a1008', x + 2, y - 9); R(c, luz, x + 4, y - 8, 1, 1);
  if (cuernos) { R(c, '#e8f4ff', x - 1, y - 13, 1, 3); R(c, '#e8f4ff', x + 2, y - 13, 1, 3); P(c, '#ffffff', x + 4, y - 7 + fr); }
}
/** Oruga con ruedas de rodadura; los tacos avanzan con el fotograma. */
function oruga(c: Ctx, x: number, y: number, w: number, h: number, fr: number) {
  R(c, '#24262c', x, y, w, h); R(c, '#3a3e46', x + 1, y + 1, w - 2, h - 2);
  for (let i = x + 1 + fr; i < x + w - 1; i += 2) P(c, '#6a707c', i, y);
  for (let i = x + 2 - fr; i < x + w - 1; i += 2) P(c, '#1a1c20', i, y + h - 1);
  const n = Math.max(2, Math.floor((w - 2) / 4));
  for (let k = 0; k < n; k++) { const cx = x + 2 + Math.round((k * (w - 4)) / Math.max(1, n - 1)); circ(c, '#5a606a', cx, y + h / 2, 1.5); P(c, LATON, cx, Math.floor(y + h / 2)); }
}
/** Cañón con brocal de latón. */
const canon = (c: Ctx, x: number, y: number, l: number, g = 2) => { R(c, HIERRO_O, x, y, l, g); R(c, HIERRO_L, x, y, l, 1); R(c, LATON, x + l - 1, y - (g > 2 ? 1 : 0), 2, g + (g > 2 ? 2 : 0)); };
/** Hélice de dos palas vista de lado (gira). */
const helice = (c: Ctx, x: number, y: number, fr: number, l = 3) => { R(c, LATON_O, x, y, 1, 1); if (fr) R(c, '#c8c0b0', x, y - l, 1, 2 * l + 1); else R(c, '#c8c0b0', x, y - 1, 1, 3); };
/** Envoltura de dirigible con costillas y franja. */
function globo(c: Ctx, cx: number, cy: number, rx: number, ry: number, tela: string, luz: string, sombra: string, costilla: string, franja?: string) {
  elipse(c, tela, cx, cy, rx, ry); elipse(c, luz, cx - rx * 0.2, cy - ry * 0.35, rx * 0.65, ry * 0.35);
  c.fillStyle = sombra; c.fillRect(Math.round(cx - rx * 0.85), Math.round(cy + ry * 0.45), Math.round(rx * 1.7), Math.max(1, Math.round(ry * 0.4)));
  for (let k = -2; k <= 2; k++) { const x = Math.round(cx + (k * rx) / 3); const h = Math.round(ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2))); R(c, costilla, x, Math.round(cy - h + 1), 1, Math.max(1, 2 * h - 2)); }
  if (franja) R(c, franja, Math.round(cx - rx + 2), Math.round(cy), Math.round(rx * 2 - 4), 1);
}
/** Timones de cola de un dirigible (a la izquierda). */
function cola(c: Ctx, x: number, cy: number, h: number, col: string, luz: string) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x + 5, cy); c.lineTo(x, cy - h); c.lineTo(x + 2, cy); c.lineTo(x, cy + h); c.closePath(); c.fill(); R(c, luz, x + 1, cy - h + 2, 1, 2 * h - 4);
}

/** v0.99.60: casco de buque de guerra mirando a la derecha (proa en punta), con línea de flotación y espuma que se mueve. */
function casco(c: Ctx, x0: number, x1: number, y0: number, y1: number, col: string, luz: string, quilla: string, fr: number) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1 - 4, y1); c.lineTo(x0 + 2, y1); c.closePath(); c.fill();
  R(c, luz, x0 + 1, y0, x1 - x0 - 2, 1); R(c, quilla, x0 + 2, y1 - 2, x1 - x0 - 6, 2);
  for (let x = x0 + 2 + fr * 2; x < x1 - 4; x += 4) P(c, '#d8f0ff', x, y1); // espuma
  R(c, '#d8f0ff', x1 - 5 + fr, y1 - 1, 2, 1);
}
/** Mástil con vela cuadrada (los barcos de tier 1). */
function mastil(c: Ctx, x: number, y: number, h: number, vela: string, fr: number) {
  R(c, MADERA_O, x, y, 1, h); R(c, vela, x - 3 + fr, y + 2, 7, Math.floor(h * 0.45)); R(c, '#f0e8d0', x - 3 + fr, y + 2, 7, 1); R(c, '#b8402e', x, y - 2, 3, 2);
}
/** Torreta naval con uno o dos cañones. */
function torreta(c: Ctx, x: number, y: number, w: number, l: number, dos = false) {
  R(c, HIERRO_O, x, y, w, 4); R(c, HIERRO_L, x + 1, y, w - 2, 1); R(c, LATON, x, y + 3, w, 1);
  canon(c, x + w - 1, y + 1, l, 1); if (dos) canon(c, x + w - 1, y + 2, l - 1, 1);
}

/** v0.99.157: casco de los cruceros boreales (carga y artillado): envoltura acorazada larguísima, cola, cuchilla y tres motores. */
function cruceroBoreal(c: Ctx, fr: number) {
  c.fillStyle = '#3a4654'; c.beginPath(); c.moveTo(16, 16); c.lineTo(0, 2); c.lineTo(6, 16); c.lineTo(0, 30); c.closePath(); c.fill(); R(c, '#9ad8ff', 2, 6, 1, 20);
  elipse(c, '#5a6a7c', 58, 16, 46, 13); elipse(c, '#8a9aab', 55, 11, 38, 6); elipse(c, '#c8d4e0', 50, 8, 24, 2);
  R(c, '#3a4654', 14, 24, 88, 3); for (let x = 16; x < 102; x += 7) { R(c, '#3a4654', x, 5, 1, 21); P(c, '#e8f4ff', x + 1, 6); }
  R(c, '#9ad8ff', 12, 16, 92, 1); R(c, '#2a3440', 12, 17, 92, 1); for (let x = 30; x < 90; x += 4) P(c, '#ffffff', x, 3 + (x % 2));
  c.fillStyle = '#2a3440'; c.beginPath(); c.moveTo(102, 8); c.lineTo(116, 16); c.lineTo(102, 25); c.closePath(); c.fill(); R(c, '#e8f4ff', 103, 12, 8, 1);
  for (const x of [32, 58, 84]) R(c, '#2a3440', x, 26, 1, 6);
  for (const [x, y] of [[20, 28], [96, 28]] as const) { R(c, '#4a5868', x - 4, y, 8, 4); R(c, '#9aaabb', x - 4, y, 8, 1); helice(c, x - 5, y + 2, fr, 4); }
  chimenea(c, 44, 27, 3, '#2a3440', '#9ad8ff'); chimenea(c, 72, 27, 3, '#2a3440', '#9ad8ff');
}
const M: Partial<Record<TipoU, [number, number, (c: Ctx, fr: number) => void]>> = {
  // ---------------- blindados ----------------
  tanque: [28, 19, (c, fr) => { // carro de vapor: casco remachado, torreta con cañón y chimenea trasera
    oruga(c, 1, 13, 25, 6, fr);
    R(c, HIERRO, 2, 8, 23, 6); R(c, HIERRO_L, 3, 8, 21, 1); R(c, LATON, 2, 12, 23, 1); remaches(c, 4, 23, 10, '#9aa0aa', 3);
    c.fillStyle = HIERRO; c.beginPath(); c.moveTo(25, 8); c.lineTo(27, 11); c.lineTo(25, 14); c.fill(); // frontal inclinado
    R(c, HIERRO_O, 8, 3, 10, 6); R(c, HIERRO_L, 9, 3, 8, 1); R(c, LATON, 8, 7, 10, 1); P(c, ETER, 15, 5); // torreta con mirilla
    canon(c, 17, 5, 10); R(c, LATON_O, 11, 1, 3, 2); // escotilla
    chimenea(c, 3, 2, 6, HIERRO_O, LATON);
  }],
  tanque_ligero: [24, 16, (c, fr) => { // carro ligero: casco bajo verde bronce y cañoncito
    oruga(c, 1, 11, 21, 5, fr);
    R(c, '#4a5a3a', 2, 7, 19, 5); R(c, '#6a7a52', 3, 7, 17, 1); R(c, LATON, 2, 10, 19, 1); remaches(c, 4, 19, 9, '#c8d0a0', 3);
    R(c, '#3a4a2e', 8, 3, 7, 5); R(c, '#6a7a52', 9, 3, 5, 1); P(c, ETER, 13, 5); canon(c, 14, 5, 9, 1);
    chimenea(c, 3, 2, 5, HIERRO_O, LATON);
  }],
  tanque_pesado: [36, 25, (c, fr) => { // fortaleza de latón con dos torretas, barbeta lateral y dos chimeneas
    oruga(c, 1, 17, 33, 8, fr);
    R(c, LATON_O, 2, 10, 31, 8); R(c, LATON, 3, 10, 29, 2); R(c, LATON_L, 3, 10, 29, 1); remaches(c, 4, 31, 14, '#fff0b0', 3); R(c, HIERRO_O, 2, 16, 31, 1);
    c.fillStyle = LATON_O; c.beginPath(); c.moveTo(33, 10); c.lineTo(35, 14); c.lineTo(33, 18); c.fill();
    R(c, HIERRO, 13, 4, 13, 7); R(c, HIERRO_L, 14, 4, 11, 1); R(c, LATON, 13, 9, 13, 1); P(c, ETER, 23, 6); canon(c, 25, 5, 11, 3); canon(c, 25, 8, 9);
    R(c, HIERRO, 5, 6, 7, 5); R(c, HIERRO_L, 6, 6, 5, 1); canon(c, 11, 8, 4, 1); // torreta trasera
    for (const x of [3, 7]) chimenea(c, x, 0, 6, HIERRO_O, LATON);
    R(c, HIERRO_O, 27, 12, 4, 3); canon(c, 30, 13, 3, 1); // barbeta frontal con ametralladora
  }],
  coche_blindado: [26, 17, (c, fr) => { // autoblindado: caldera, ruedas de radios y ametralladora de tambor
    R(c, '#3a4a3a', 3, 5, 19, 7); R(c, '#5a6a5a', 4, 5, 17, 1); R(c, LATON, 3, 10, 19, 1); remaches(c, 5, 20, 8, '#c8d0b8', 3);
    c.fillStyle = '#3a4a3a'; c.beginPath(); c.moveTo(22, 5); c.lineTo(25, 9); c.lineTo(22, 12); c.fill(); ventanilla(c, 17, 6, 4, 2, '#ffd27a', false);
    R(c, HIERRO_O, 7, 2, 7, 4); R(c, HIERRO_L, 8, 2, 5, 1); canon(c, 13, 3, 9, 1); circ(c, LATON, 12, 3, 1.5); // ametralladora de tambor
    chimenea(c, 3, 1, 4, HIERRO_O, LATON);
    for (const x of [6, 13, 20]) rueda(c, x, 13, 3, fr, '#24262c', LATON, 'hierro');
  }],
  // ---------------- artillería ----------------
  artilleria: [26, 16, (c, fr) => { // cañón de campaña con escudo y ruedas de radios
    R(c, MADERA, 1, 10, 12, 2); R(c, MADERA_L, 1, 10, 12, 1); // mástil de arrastre
    canon(c, 8, 6, 17, 3); R(c, HIERRO, 8, 5, 6, 5); R(c, LATON, 9, 5, 4, 1);
    R(c, HIERRO, 14, 3, 2, 9); R(c, HIERRO_L, 14, 3, 1, 9); remaches(c, 15, 15, 4, LATON_L, 2); // escudo
    rueda(c, 11, 12, 4, fr, MADERA_O, LATON);
    if (fr) { R(c, '#c8c0b0', 24, 5, 2, 1); }
  }],
  obus: [24, 18, (c, fr) => { // obús de asedio: tubo corto y grueso apuntando al cielo
    R(c, MADERA, 1, 13, 10, 2); R(c, MADERA_L, 1, 13, 10, 1);
    c.save(); c.translate(11, 11); c.rotate(-0.75); R(c, HIERRO_O, -2, -3, 14, 6); R(c, HIERRO_L, -2, -3, 14, 1); R(c, LATON, 10, -4, 3, 8); R(c, LATON, 3, -3, 1, 6); c.restore();
    R(c, HIERRO, 7, 9, 8, 5); R(c, LATON, 8, 9, 6, 1); remaches(c, 8, 14, 12, '#9aa0aa', 2);
    rueda(c, 11, 14, 4, fr, MADERA_O, LATON);
    if (fr) circ(c, '#e8e0d0', 21, 2, 1.5);
  }],
  catapulta: [24, 21, (c, fr) => { // catapulta: bastidor de madera, brazo con cazo y piedra; el brazo se arma
    R(c, MADERA_O, 2, 14, 19, 3); R(c, MADERA, 2, 14, 19, 1); R(c, MADERA, 14, 6, 2, 9); R(c, MADERA, 6, 8, 2, 7); R(c, MADERA_L, 6, 8, 10, 1); // bastidor
    R(c, '#c8b080', 7, 12, 8, 1); // cuerdas de torsión
    c.save(); c.translate(15, 12); c.rotate(fr ? -1.15 : -0.45); R(c, MADERA_L, -1, -14, 2, 15); R(c, MADERA_O, -3, -16, 5, 3); circ(c, '#8a8478', -1, -17, 2); c.restore();
    rueda(c, 5, 17, 3, fr, MADERA_O, LATON); rueda(c, 18, 17, 3, fr, MADERA_O, LATON);
  }],
  ariete: [28, 17, (c, fr) => { // ariete: cobertizo con pieles, tronco con cabeza de saurio de hierro
    c.fillStyle = '#8a6a44'; c.beginPath(); c.moveTo(2, 9); c.lineTo(9, 2); c.lineTo(17, 2); c.lineTo(24, 9); c.fill(); // tejadillo de pieles
    R(c, '#a8845a', 8, 3, 10, 1); for (const x of [6, 11, 16, 20]) R(c, '#6a4e30', x, 4, 1, 4); R(c, MADERA, 3, 9, 21, 5); R(c, MADERA_L, 3, 9, 21, 1);
    const dx = fr ? 2 : 0; R(c, MADERA_L, 4 + dx, 10, 19, 3); R(c, MADERA_O, 4 + dx, 12, 19, 1);
    R(c, HIERRO, 22 + dx, 9, 4, 5); R(c, HIERRO_L, 22 + dx, 9, 3, 1); P(c, '#ff6a2a', 24 + dx, 10); R(c, '#e8d8a0', 26 + dx, 12, 1, 1); // cabeza de saurio
    for (const x of [6, 13, 20]) rueda(c, x, 14, 3, 0, MADERA_O, LATON);
  }],
  lanzallamas_vapor: [28, 18, (c, fr) => { // carro lanzallamas: caldera roja sobre ruedas y boquilla de bronce
    R(c, '#8a3020', 3, 6, 13, 7); R(c, '#b8402e', 4, 6, 11, 1); for (const x of [6, 10, 14]) R(c, LATON, x, 6, 1, 7); circ(c, LATON, 9, 5, 2);
    R(c, HIERRO, 15, 7, 4, 5); canon(c, 18, 8, 4); chimenea(c, 3, 1, 5, HIERRO_O, LATON);
    const l = fr ? 7 : 4; R(c, '#ff7a2a', 22, 7, l, 3); R(c, '#ffd040', 22, 8, l - 1, 1); if (fr) P(c, '#ffe8a0', 27, 6);
    R(c, HIERRO_O, 2, 12, 17, 2); for (const x of [5, 15]) rueda(c, x, 14, 3, fr, '#24262c', LATON, 'hierro');
  }],
  mecha: [22, 26, (c, fr) => { // andador de vapor: caldera-torso, cabina de cristal con piloto, cañón en el brazo y patas articuladas
    const pa = fr ? 1 : -1;
    R(c, HIERRO_O, 6 + pa, 17, 3, 7); R(c, HIERRO_O, 13 - pa, 17, 3, 7); R(c, HIERRO, 5 + pa, 23, 5, 2); R(c, HIERRO, 12 - pa, 23, 5, 2); // patas y pies
    circ(c, LATON, 7 + pa, 18, 1.5); circ(c, LATON, 14 - pa, 18, 1.5);
    R(c, HIERRO, 4, 7, 14, 11); R(c, HIERRO_L, 5, 7, 12, 1); R(c, LATON, 4, 15, 14, 1); remaches(c, 5, 16, 16, '#9aa0aa', 2);
    R(c, '#2a2018', 9, 8, 7, 5); R(c, '#9ad8f0', 10, 9, 5, 3); R(c, '#e8c09a', 12, 10, 2, 2); R(c, '#5a3a22', 12, 9, 2, 1); // cabina con piloto
    R(c, HIERRO_O, 16, 10, 3, 3); canon(c, 18, 11, 4); // brazo cañón
    R(c, HIERRO_O, 1, 9, 4, 5); R(c, LATON, 1, 12, 3, 1); // brazo pinza
    chimenea(c, 5, 2, 5, HIERRO_O, LATON); P(c, ETER, 7, 13);
  }],
  // ---------------- voladores ----------------
  ornitoptero: [28, 20, (c, fr) => { // ornitóptero: cuerpo de latón de libélula, alas de lona con varillas que baten y piloto con gafas
    const ala = (arriba: boolean) => { const y0 = 10, yp = arriba ? 0 : 19; c.fillStyle = LONA; c.beginPath(); c.moveTo(8, y0); c.lineTo(4, yp); c.lineTo(22, arriba ? 2 : 17); c.lineTo(17, y0); c.fill(); c.strokeStyle = MADERA; c.lineWidth = 1; for (const x of [9, 14, 19]) { c.beginPath(); c.moveTo(12, y0); c.lineTo(x, arriba ? 2 : 17); c.stroke(); } };
    ala(fr === 1);
    R(c, LATON_O, 4, 9, 18, 4); R(c, LATON, 5, 9, 16, 1); R(c, LATON_L, 5, 9, 6, 1); R(c, LATON_O, 0, 10, 5, 1); R(c, LATON, 0, 9, 2, 3); // cuerpo y cola
    R(c, '#2a2018', 13, 7, 5, 3); R(c, '#e8c09a', 14, 7, 2, 2); R(c, ETER, 15, 7, 2, 1); // piloto con gafas
    P(c, ETER, 9, 11); helice(c, 23, 11, fr, 3);
    chimenea(c, 6, 5, 4, HIERRO_O, LATON); // v0.99.153: chimenea (no lo mueve ningún animal)
  }],
  submarino: [28, 13, (c, fr) => { // submarino de latón: ojos de buey de éter, periscopio y hélice
    elipse(c, LATON_O, 14, 8, 12, 4); elipse(c, LATON, 13, 7, 10, 2.5); R(c, LATON_L, 6, 5, 12, 1); remaches(c, 5, 23, 10, '#fff0b0', 3);
    R(c, LATON_O, 11, 2, 7, 4); R(c, LATON, 12, 2, 5, 1); R(c, HIERRO_O, 15, 0, 1, 3); R(c, HIERRO_O, 15, 0, 3, 1);
    for (const x of [8, 13, 18]) { circ(c, '#3a2a10', x, 8, 1.4); P(c, ETER, x, 8); }
    R(c, LATON_O, 25, 7, 2, 2); // espolón
    helice(c, 1, 8, fr, 2);
    R(c, 'rgba(255,255,255,0.45)', 4 + fr, 12, 3, 1); R(c, 'rgba(255,255,255,0.45)', 14 - fr, 12, 4, 1);
    chimenea(c, 8, 2, 3, HIERRO_O, LATON); // v0.99.153: chimenea (no lo mueve ningún animal)
  }],
  fortaleza: [34, 28, (c, fr) => { // fortaleza voladora: castillo de hierro con almenas, torres y motores de éter
    R(c, HIERRO, 3, 9, 28, 11); R(c, HIERRO_L, 4, 9, 26, 1); remaches(c, 5, 29, 18, '#9aa0aa', 3); R(c, LATON, 3, 15, 28, 1);
    for (let x = 3; x < 31; x += 4) R(c, HIERRO, x, 7, 2, 2); // almenas
    R(c, HIERRO_O, 13, 2, 8, 8); R(c, HIERRO_L, 14, 2, 6, 1); for (let x = 13; x < 21; x += 3) R(c, HIERRO_O, x, 0, 2, 2); R(c, '#b8402e', 16, -1 + 1, 3, 2); // torre del homenaje
    for (const x of [8, 17, 25]) { R(c, '#1a1008', x, 11, 2, 3); P(c, '#ffd27a', x, 11); } // troneras iluminadas
    canon(c, 29, 11, 4); canon(c, 29, 16, 3, 1);
    c.fillStyle = HIERRO_O; c.beginPath(); c.moveTo(3, 20); c.lineTo(31, 20); c.lineTo(24, 25); c.lineTo(10, 25); c.fill(); // quilla
    for (const x of [8, 17, 25]) { circ(c, LATON_O, x, 22, 2); circ(c, ETER, x, 22, 1.3); P(c, ETER_L, x, 23 + fr); } // motores de éter
    for (const x of [2, 31]) { R(c, LATON_O, x - 1, 12, 2, 2); helice(c, x === 2 ? 0 : 33, 13, fr, 3); }
    chimenea(c, 5, 2, 5, HIERRO_O, LATON); chimenea(c, 26, 3, 4, HIERRO_O, LATON); // v0.99.153: chimenea (no lo mueve ningún animal)
  }],
  dirigible: [30, 21, (c, fr) => { // dirigible de guerra del reino: globo blindado con costillas de latón y barquilla artillada
    cola(c, 1, 7, 5, '#5a6a7a', '#8a9aaa');
    globo(c, 16, 7, 13, 6, '#7a8a9a', '#a8b8c8', '#5a6a7a', LATON, '#b8402e');
    for (const x of [11, 20]) R(c, '#3a2a10', x, 12, 1, 4);
    R(c, MADERA_O, 9, 15, 14, 5); R(c, MADERA_L, 10, 15, 12, 1); for (const x of [12, 16]) ventanilla(c, x, 16, 2, 2, '#ffd27a', false);
    canon(c, 22, 17, 5, 1); canon(c, 7, 17, 3, 1); helice(c, 8, 17, fr, 2);
    chimenea(c, 10, 13, 2, HIERRO_O, LATON); // v0.99.153: chimenea (no lo mueve ningún animal)
  }],
  dirigible_guerra: [34, 23, (c, fr) => { // dirigible enemigo: lona negra y roja, barquilla de hierro con bombas
    cola(c, 1, 8, 6, '#5a1a14', '#8a2a20');
    globo(c, 18, 8, 15, 7, '#3a3030', '#5a4a48', '#241c1c', '#8a2a20', '#c8402a');
    for (const x of [12, 23]) R(c, '#1a1008', x, 14, 1, 4);
    R(c, HIERRO_O, 10, 17, 16, 5); R(c, HIERRO, 11, 17, 14, 1); for (const x of [13, 18, 23]) { R(c, '#1a1008', x, 19, 2, 2); P(c, '#ff6a2a', x, 19); }
    canon(c, 25, 19, 5, 1); helice(c, 9, 19, fr, 2);
    chimenea(c, 11, 15, 2, HIERRO_O, '#8a2a20'); // v0.99.153: chimenea (no lo mueve ningún animal)
  }],
  // ---------------- v0.99.157: VOLADORES POLARES (tier 4): acero plateado, azul hielo y calderas selladas ----------------
  rompevientos: [76, 40, (c, fr) => { // Rompevientos: dirigible ACORAZADO enorme de placas de acero, cuchilla en el morro, aletas, barquilla con dos torretas
    // timones de cola en cruz, grandes
    c.fillStyle = '#3a4654'; c.beginPath(); c.moveTo(14, 13); c.lineTo(0, 1); c.lineTo(5, 13); c.lineTo(0, 25); c.closePath(); c.fill(); R(c, '#9ad8ff', 2, 5, 1, 16); R(c, '#6a7a8c', 3, 12, 9, 2);
    // envoltura acorazada: placas solapadas con remaches
    elipse(c, '#5a6a7c', 38, 13, 29, 10); elipse(c, '#8a9aab', 36, 9, 24, 5); elipse(c, '#c8d4e0', 33, 7, 15, 2);
    R(c, '#3a4654', 11, 19, 54, 3); for (let x = 14; x < 64; x += 6) { R(c, '#3a4654', x, 4, 1, 16); P(c, '#e8f4ff', x + 1, 5); P(c, '#9aaabb', x + 3, 15); }
    R(c, '#9ad8ff', 10, 13, 56, 1); R(c, '#2a3440', 10, 14, 56, 1); // franja azul hielo
    R(c, '#4a5868', 24, 1, 26, 3); R(c, '#6a7a8c', 25, 1, 24, 1); for (let x = 26; x < 48; x += 4) P(c, '#e8f4ff', x, 0); // cresta dorsal con escarcha
    // cuchilla rompevientos en el morro
    c.fillStyle = '#2a3440'; c.beginPath(); c.moveTo(64, 4); c.lineTo(76, 13); c.lineTo(64, 22); c.closePath(); c.fill(); R(c, '#e8f4ff', 65, 8, 7, 1); R(c, '#c8d4e0', 66, 13, 8, 1); R(c, '#9ad8ff', 65, 18, 5, 1);
    // aletas estabilizadoras laterales que se mueven con las turbulencias
    c.fillStyle = '#4a5868'; c.beginPath(); c.moveTo(28, 19); c.lineTo(40, 19); c.lineTo(31, 27 + fr); c.closePath(); c.fill(); R(c, '#9ad8ff', 29, 20, 8, 1);
    // barquilla blindada larga con calderas selladas y dos torretas
    for (const x of [22, 36, 50]) R(c, '#2a3440', x, 21, 1, 6);
    R(c, '#3a4654', 16, 27, 44, 8); R(c, '#6a7a8c', 17, 27, 42, 1); R(c, '#2a3440', 18, 34, 40, 1);
    for (const x of [20, 26, 32, 38]) { circ(c, '#1a2028', x, 31, 1.8); P(c, fr ? '#ffb040' : '#ff8a30', x, 31); }
    R(c, '#2a3440', 44, 25, 9, 4); R(c, '#6a7a8c', 45, 25, 7, 1); canon(c, 52, 26, 9, 2); // torreta de proa
    R(c, '#2a3440', 18, 35, 8, 3); canon(c, 25, 36, 5, 1); // torreta ventral
    R(c, '#1a2028', 40, 35, 6, 2); P(c, '#ffb040', 42, 36); // bodega de bombas
    chimenea(c, 30, 23, 3, '#2a3440', '#9ad8ff'); chimenea(c, 41, 23, 3, '#2a3440', '#9ad8ff');
    helice(c, 14, 31, fr, 4); helice(c, 10, 10, fr, 4); helice(c, 10, 17, fr ? 0 : 1, 3);
  }],
  halcon_escarcha: [46, 26, (c, fr) => { // Halcón de escarcha: ornitóptero polar con forma de ave de presa, alas de plumas de acero que baten
    const ala = fr ? -1 : 1;
    // ala lejana
    c.fillStyle = '#6a7a8c'; c.beginPath(); c.moveTo(18, 11); c.lineTo(30, 11); c.lineTo(24 + ala * 2, 2 + (fr ? 0 : 14)); c.closePath(); c.fill();
    // cola en abanico
    c.fillStyle = '#4a5868'; c.beginPath(); c.moveTo(10, 12); c.lineTo(0, 7); c.lineTo(2, 13); c.lineTo(0, 19); c.closePath(); c.fill(); for (const y of [9, 13, 17]) R(c, '#c8d4e0', 2, y, 5, 1);
    // fuselaje de ave: cuerpo plateado, pecho blanco, cabina-cúpula
    elipse(c, '#8a9aab', 22, 14, 13, 4); elipse(c, '#c8d4e0', 21, 12, 10, 1.6); R(c, '#e8f4ff', 14, 16, 14, 1); remaches(c, 12, 32, 15, '#5a6a7c', 3);
    elipse(c, '#9ad8ff', 26, 10, 3.5, 2.5); P(c, '#ffffff', 25, 9); R(c, '#e8c09a', 25, 10, 2, 2); // piloto en la cúpula
    // cabeza con pico de acero y ojo-faro, cañón bajo el pico
    elipse(c, '#6a7a8c', 36, 12, 4, 3); c.fillStyle = '#2a3440'; c.beginPath(); c.moveTo(39, 11); c.lineTo(46, 13); c.lineTo(39, 15); c.fill(); circ(c, '#ffe08a', 37, 11, 1); canon(c, 36, 16, 8, 1);
    // ala cercana grande con plumas
    c.fillStyle = '#9aaabb'; c.beginPath(); c.moveTo(14, 13); c.lineTo(30, 13); c.lineTo(20 + ala * 3, fr ? 0 : 26); c.closePath(); c.fill();
    for (let k = 0; k < 4; k++) R(c, '#e8f4ff', 16 + k * 3, fr ? 12 - k * 3 : 14 + k * 3, 3, 1);
    R(c, '#9ad8ff', 15, 13, 14, 1);
    chimenea(c, 17, 9, 2, '#2a3440', '#9ad8ff');
  }],
  autogiro_ventisca: [46, 34, (c, fr) => { // Autogiro de ventisca: girocóptero blindado con rotor triple, cabina acorazada y dos ametralladoras de vapor
    // rotor triple sobre el mástil (gira)
    R(c, '#2a3440', 22, 4, 2, 9); R(c, '#4a5868', 19, 3, 8, 2);
    if (fr) { R(c, '#c8d4e0', 0, 2, 46, 1); R(c, '#9aaabb', 8, 3, 30, 1); } else { R(c, '#c8d4e0', 6, 2, 34, 1); R(c, '#9aaabb', 14, 1, 18, 1); R(c, '#9aaabb', 2, 3, 12, 1); }
    // cola larga con hélice y deriva
    R(c, '#4a5868', 2, 16, 14, 3); R(c, '#6a7a8c', 2, 16, 14, 1); c.fillStyle = '#3a4654'; c.beginPath(); c.moveTo(2, 16); c.lineTo(4, 8); c.lineTo(8, 16); c.fill(); R(c, '#9ad8ff', 4, 11, 1, 4);
    helice(c, 1, 17, fr, 4);
    // cabina acorazada en cuña
    c.fillStyle = '#6a7a8c'; c.beginPath(); c.moveTo(14, 12); c.lineTo(34, 12); c.lineTo(40, 19); c.lineTo(36, 26); c.lineTo(14, 26); c.closePath(); c.fill();
    R(c, '#9aaabb', 15, 13, 18, 2); R(c, '#3a4654', 14, 22, 22, 4); remaches(c, 15, 35, 24, '#c8d4e0', 3);
    R(c, '#9ad8ff', 30, 14, 5, 4); R(c, '#e8f4ff', 31, 14, 2, 1); R(c, '#e8c09a', 32, 16, 2, 2); // parabrisas y piloto
    for (const x of [18, 23]) { circ(c, '#1a2028', x, 18, 1.5); P(c, fr ? '#ffb040' : '#ff8a30', x, 18); }
    R(c, '#9ad8ff', 14, 21, 22, 1);
    // ametralladoras de vapor dobles
    canon(c, 36, 22, 9, 1); canon(c, 36, 24, 8, 1); if (fr) { P(c, '#ffd060', 45, 22); P(c, '#ffd060', 44, 24); }
    // patines de aterrizaje
    R(c, '#2a3440', 16, 26, 1, 5); R(c, '#2a3440', 32, 26, 1, 5); R(c, '#4a5868', 12, 31, 26, 1); R(c, '#4a5868', 37, 30, 2, 1);
    chimenea(c, 27, 9, 2, '#2a3440', '#9ad8ff');
  }],
  crucero_carga: [116, 50, (c, fr) => { // Crucero de carga boreal: casco larguísimo y barquilla-almacén con contenedores, grúas y carga colgando
    cruceroBoreal(c, fr);
    R(c, '#3a4654', 26, 32, 64, 10); R(c, '#6a7a8c', 27, 32, 62, 1); R(c, '#2a3440', 28, 41, 60, 1); R(c, '#9ad8ff', 26, 36, 64, 1);
    for (const [x, col] of [[30, '#b8322e'], [40, '#4a6a8a'], [50, '#c8a040'], [60, '#4a7a4a'], [70, '#b8322e']] as const) { R(c, col, x, 33, 9, 7); R(c, '#e8f4ff', x, 33, 9, 1); R(c, '#1a2028', x + 4, 34, 1, 6); } // contenedores
    for (const x of [38, 66]) { R(c, '#2a3440', x, 42, 1, 4 + fr); R(c, '#7a5232', x - 3, 46 + fr, 7, 4); R(c, '#c8b890', x - 3, 46 + fr, 7, 1); } // fardos colgando de las grúas
    R(c, '#4a5868', 80, 26, 10, 6); R(c, '#9ad8ff', 82, 27, 6, 2); // puente de mando
  }],
  crucero_artillado: [116, 50, (c, fr) => { // Crucero artillado boreal: el mismo casco gigante con una barquilla-batería de cuatro torretas y cohetes
    cruceroBoreal(c, fr);
    R(c, '#2a3440', 24, 32, 68, 10); R(c, '#5a6a7c', 25, 32, 66, 1); remaches(c, 26, 90, 40, '#c8d4e0', 3); R(c, '#9ad8ff', 24, 37, 68, 1);
    for (const x of [30, 46, 62, 78]) { R(c, '#3a4654', x, 29, 9, 4); R(c, '#8a9aab', x + 1, 29, 7, 1); canon(c, x + 8, 30, 7, 1); canon(c, x + 8, 32, 6, 1); }
    for (let x = 28; x < 88; x += 5) { R(c, '#1a2028', x, 42, 2, 2); P(c, '#ff8a30', x, 43); } // tubos de cohetes
    if (fr) { P(c, '#ffd060', 45, 30); P(c, '#ffd060', 93, 30); }
  }],
  ciudadela_boreal: [104, 66, (c, fr) => { // Ciudadela boreal: una ciudad fortificada de acero que vuela bajo TRES envolturas acorazadas
    // tres envolturas: la del fondo, la central (enorme) y la de delante
    const env = (cx: number, cy: number, rx: number, ry: number, osc: string) => {
      elipse(c, osc, cx, cy, rx, ry); elipse(c, '#8a9aab', cx - 2, cy - ry * 0.35, rx * 0.8, ry * 0.45); elipse(c, '#c8d4e0', cx - 4, cy - ry * 0.55, rx * 0.45, ry * 0.18);
      R(c, '#9ad8ff', cx - rx + 3, cy, rx * 2 - 6, 1); for (let x = cx - rx + 5; x < cx + rx - 4; x += 6) { R(c, '#3a4654', x, cy - ry + 2, 1, ry * 2 - 3); P(c, '#e8f4ff', x + 1, cy - ry + 3); }
    };
    env(30, 12, 22, 8, '#4a5868'); env(74, 12, 22, 8, '#4a5868'); env(52, 16, 34, 12, '#5a6a7c');
    for (let x = 26; x < 80; x += 4) P(c, '#ffffff', x, 3 + (x % 3)); // escarcha
    // timones de cola y cuchilla de proa
    c.fillStyle = '#3a4654'; c.beginPath(); c.moveTo(12, 16); c.lineTo(0, 4); c.lineTo(4, 16); c.lineTo(0, 28); c.closePath(); c.fill(); R(c, '#9ad8ff', 1, 9, 1, 14);
    c.fillStyle = '#2a3440'; c.beginPath(); c.moveTo(92, 30); c.lineTo(104, 40); c.lineTo(92, 54); c.closePath(); c.fill(); R(c, '#e8f4ff', 93, 36, 8, 1); R(c, '#c8d4e0', 94, 41, 9, 1);
    // cables y pilares hasta la plataforma
    for (const x of [24, 40, 56, 72, 84]) R(c, '#2a3440', x, 24, 1, 10);
    // plataforma fortificada: muralla con almenas, aspilleras y calderas
    R(c, '#3a4654', 8, 38, 86, 16); R(c, '#6a7a8c', 9, 38, 84, 2); R(c, '#2a3440', 10, 52, 82, 2);
    for (let x = 8; x < 94; x += 4) R(c, '#6a7a8c', x, 35, 2, 3);
    for (let x = 12; x < 90; x += 6) { circ(c, '#1a2028', x, 46, 1.6); P(c, (x / 6 + fr) % 2 ? '#ffb040' : '#ff8a30', x, 46); }
    remaches(c, 10, 92, 50, '#c8d4e0', 3); R(c, '#9ad8ff', 8, 42, 86, 1);
    // casco inferior en quilla con luces
    c.fillStyle = '#2a3440'; c.beginPath(); c.moveTo(12, 54); c.lineTo(90, 54); c.lineTo(80, 62); c.lineTo(22, 62); c.closePath(); c.fill();
    for (let x = 26; x < 80; x += 8) P(c, '#9ad8ff', x, 58); R(c, '#1a2028', 48, 62, 8, 2); P(c, '#ffb040', 51, 63); // bodega de bombas
    // torres: dos laterales con torreta y la del homenaje con bandera
    for (const [x, h] of [[16, 10], [76, 10]] as const) { R(c, '#4a5868', x, 38 - h, 10, h); R(c, '#6a7a8c', x, 38 - h, 10, 1); for (let k = 0; k < 10; k += 3) R(c, '#6a7a8c', x + k, 36 - h, 2, 2); R(c, '#9ad8ff', x + 3, 32 - h + 6, 3, 2); }
    canon(c, 86, 31, 12, 2); canon(c, 26, 30, 8, 1);
    R(c, '#5a6a7c', 44, 22, 14, 16); R(c, '#8a9aab', 45, 22, 12, 2); for (let k = 0; k < 14; k += 3) R(c, '#8a9aab', 44 + k, 20, 2, 2);
    for (const y of [26, 31]) { R(c, '#1a2028', 47, y, 3, 3); P(c, '#ffd27a', 48, y + 1); R(c, '#1a2028', 52, y, 3, 3); P(c, '#ffd27a', 53, y + 1); }
    R(c, '#2a3440', 50, 10, 1, 10); R(c, '#b8322e', 51, 10, 7, 4); R(c, '#f2c230', 51, 12, 7, 1); // estandarte del Rey
    // calderas con chimeneas (echan vapor)
    for (const x of [32, 38, 64, 70]) chimenea(c, x, 31, 4, '#2a3440', '#9ad8ff');
    // hélices a los lados
    helice(c, 6, 44, fr, 5); helice(c, 6, 33, fr ? 0 : 1, 4); helice(c, 96, 26, fr, 4);
  }],
  globo_bombas: [22, 27, (c, fr) => { // globo de bombas: globo de lona a parches, barquilla de mimbre y bomba colgando
    circ(c, '#c8a868', 11, 9, 9); elipse(c, '#e8d0a0', 9, 6, 5, 3); R(c, '#b8402e', 3, 9, 17, 2); for (const [x, y] of [[6, 4], [14, 12], [5, 13]]) R(c, '#a8874a', x, y, 3, 2); // parches
    c.fillStyle = '#a8874a'; c.beginPath(); c.moveTo(5, 15); c.lineTo(17, 15); c.lineTo(13, 18); c.lineTo(9, 18); c.fill();
    for (const x of [7, 15]) R(c, '#5a3a1e', x, 17, 1, 4); R(c, '#ff8a2a', 10, 17, 2, 1 + fr); // fuego del quemador
    R(c, '#8a5a2a', 6, 20, 10, 5); R(c, '#b07a44', 6, 20, 10, 1); for (let x = 7; x < 16; x += 2) R(c, '#6a4220', x, 21, 1, 4); // mimbre
    R(c, '#e8c09a', 8, 18, 2, 2); R(c, '#3a2a1e', 8, 17, 2, 1); // artillero
    circ(c, '#24262c', 14, 25 + fr, 1.5); P(c, '#ff6a2a', 15, 24 + fr); // bomba
  }],
  zepelin_cazador: [34, 18, (c, fr) => { // zepelín cazador: estrecho, rojo y latón, con ametralladoras en la barquilla
    cola(c, 1, 6, 5, '#8a2a20', '#b8402e');
    globo(c, 18, 6, 15, 4.5, '#b8402e', '#e06a50', '#7a2418', LATON_L);
    R(c, LATON, 4, 6, 28, 1);
    for (const x of [12, 22]) R(c, '#3a2a10', x, 10, 1, 3);
    R(c, LATON_O, 10, 12, 15, 4); R(c, LATON, 11, 12, 13, 1); ventanilla(c, 19, 13, 3, 2, '#ffd27a', false);
    canon(c, 24, 13, 7, 1); canon(c, 24, 15, 6, 1); helice(c, 9, 14, fr, 2); helice(c, 33, 6, fr, 3);
    chimenea(c, 11, 10, 2, HIERRO_O, LATON); // v0.99.153: chimenea (no lo mueve ningún animal)
  }],
  zepelin_bombardero: [36, 24, (c, fr) => { // zepelín bombardero: panza ancha, góndola con escotilla de bombas abierta
    cola(c, 1, 8, 7, '#4a5a3a', '#6a7a52');
    globo(c, 19, 8, 16, 7.5, '#6a7a52', '#9aaa7a', '#4a5a3a', LATON);
    for (const x of [12, 26]) R(c, '#3a2a10', x, 15, 1, 3);
    R(c, MADERA_O, 9, 17, 20, 5); R(c, MADERA_L, 10, 17, 18, 1); for (const x of [12, 16]) ventanilla(c, x, 18, 2, 2, '#ffd27a', false);
    R(c, HIERRO_O, 20, 21, 6, 1); for (const x of [21, 24]) { circ(c, '#24262c', x, 22 + fr, 1.3); } // bombas cayendo
    canon(c, 28, 19, 4, 1); helice(c, 8, 19, fr, 2);
    chimenea(c, 10, 15, 2, HIERRO_O, LATON); // v0.99.153: chimenea (no lo mueve ningún animal)
  }],
  acorazado_celeste: [46, 34, (c, fr) => { // acorazado celeste: tres globos de latón sobre un buque con baterías y mascarón de dragón
    for (const [x, y, r] of [[11, 7, 7], [33, 7, 7], [22, 6, 9]] as const) globo(c, x, y, r + 2, r * 0.75, '#c8962c', '#f2d250', '#8a6018', '#7a5418');
    for (const x of [9, 16, 28, 35]) R(c, '#3a2a10', x, 12, 1, 6);
    c.fillStyle = '#5a3218'; c.beginPath(); c.moveTo(3, 18); c.lineTo(41, 18); c.lineTo(36, 28); c.lineTo(8, 28); c.fill(); // casco
    R(c, '#7a4a28', 4, 18, 37, 2); R(c, LATON_L, 3, 18, 39, 1); R(c, LATON, 6, 24, 32, 1); for (let x = 9; x < 36; x += 5) { R(c, '#1a1008', x, 21, 2, 2); canon(c, x + 1, 21, 2, 1); }
    R(c, '#5a3218', 3, 13, 8, 5); R(c, '#7a4a28', 4, 13, 6, 1); ventanilla(c, 5, 14, 2, 2, '#bff4ff', false); // castillo de popa
    R(c, HIERRO, 20, 14, 8, 4); R(c, HIERRO_L, 21, 14, 6, 1); canon(c, 27, 15, 7, 2); // torreta de cubierta
    c.fillStyle = LATON; c.beginPath(); c.moveTo(40, 19); c.quadraticCurveTo(46, 16, 45, 11); c.lineTo(42, 12); c.quadraticCurveTo(43, 15, 38, 19); c.fill(); R(c, LATON_L, 42, 9, 4, 3); P(c, ETER, 44, 10); // mascarón de dragón
    for (const x of [12, 22, 32]) { circ(c, LATON_O, x, 29, 2); circ(c, ETER, x, 29, 1.2); P(c, ETER_L, x, 30 + fr); } // motores de éter
    helice(c, 1, 22, fr, 3); R(c, '#b8402e', 21, 0, 4, 2);
    chimenea(c, 13, 12, 6, HIERRO_O, LATON); // v0.99.153: chimenea (no lo mueve ningún animal)
  }],
  // ---------------- v0.99.60: armada de guerra (3 tiers) ----------------
  patrulla: [30, 18, (c, fr) => { // tier 1 · patrullera: lancha de madera con una vela y un cañoncito a proa
    casco(c, 1, 29, 11, 17, MADERA, MADERA_L, MADERA_O, fr);
    mastil(c, 12, 1, 10, LONA, fr); canon(c, 22, 9, 6, 1); R(c, MADERA_O, 20, 9, 3, 2);
    R(c, LATON, 3, 13, 24, 1); P(c, ETER, 5, 9); R(c, MADERA_O, 3, 8, 4, 3);
    chimenea(c, 17, 4, 7, HIERRO_O, LATON); // v0.99.153: chimenea (no lo mueve ningún animal)
  }],
  corbeta: [38, 24, (c, fr) => { // tier 1 · corbeta: dos palos, banda de cañones y chimenea de vapor
    casco(c, 1, 37, 15, 23, '#2c3a52', '#4a5c7a', '#1a2232', fr);
    R(c, '#e8e0c8', 2, 17, 32, 2); for (let x = 6; x < 32; x += 5) R(c, '#1a1008', x, 17, 2, 2);
    mastil(c, 10, 2, 13, LONA, fr); mastil(c, 22, 1, 14, LONA, fr); chimenea(c, 16, 8, 7, HIERRO_O, LATON);
    canon(c, 29, 13, 7, 1); R(c, '#2c3a52', 2, 11, 6, 4); ventanilla(c, 3, 12, 2, 2, '#ffd890', false);
  }],
  transporte: [44, 26, (c, fr) => { // tier 1 · transporte: barcaza ancha con rampa a proa, tropas y un carro de vapor en cubierta
    casco(c, 1, 43, 15, 25, '#5a4a3a', '#7a6a52', '#3a2e22', fr);
    R(c, '#3a3e46', 3, 12, 30, 3); R(c, '#6a707c', 4, 12, 28, 1);
    R(c, HIERRO, 8, 8, 9, 4); R(c, HIERRO_L, 9, 8, 7, 1); canon(c, 16, 9, 4, 1); // un carro a bordo
    for (const x of [20, 23, 26, 29]) { R(c, '#c8a070', x, 8, 2, 2); R(c, '#8a2a2a', x, 10, 2, 2); } // tropas
    c.fillStyle = '#6a707c'; c.beginPath(); c.moveTo(36, 15); c.lineTo(43, 7 + fr); c.lineTo(44, 9 + fr); c.lineTo(38, 16); c.fill(); // rampa
    chimenea(c, 4, 4, 8, HIERRO_O, LATON); R(c, LATON, 3, 19, 36, 1);
  }],
  fragata_guerra: [48, 30, (c, fr) => { // tier 2 · fragata acorazada de vapor: casco de hierro, dos chimeneas y torretas
    casco(c, 1, 47, 18, 29, HIERRO, HIERRO_L, HIERRO_O, fr);
    R(c, LATON, 3, 22, 40, 1); remaches(c, 4, 42, 24, '#9aa0aa', 3);
    R(c, '#3a3e46', 12, 12, 18, 6); R(c, '#5a606a', 13, 12, 16, 1); for (let x = 14; x < 29; x += 4) ventanilla(c, x, 14, 2, 2, '#ffd890', false);
    chimenea(c, 15, 4, 8, HIERRO_O, LATON); chimenea(c, 22, 5, 7, HIERRO_O, LATON);
    torreta(c, 33, 14, 6, 8, true); torreta(c, 4, 14, 6, 5); R(c, MADERA_O, 27, 2, 1, 10); R(c, '#b8402e', 28, 2, 3, 2);
  }],
  crucero: [54, 32, (c, fr) => { // tier 2 · crucero de guerra: largo, puente alto de latón, tres torretas y cuatro chimeneas
    casco(c, 1, 53, 20, 31, '#3a4252', '#5a6478', '#20242e', fr);
    R(c, LATON, 3, 24, 46, 1); remaches(c, 4, 48, 26, '#c8d0dc', 3);
    R(c, '#4a5262', 14, 14, 22, 6); R(c, '#6a7282', 15, 14, 20, 1);
    R(c, '#5a3a22', 28, 8, 8, 6); R(c, LATON_L, 28, 8, 8, 1); for (let x = 29; x < 35; x += 2) P(c, ETER, x, 10); // puente
    for (const x of [15, 19, 23]) chimenea(c, x, 7, 7, HIERRO_O, LATON);
    torreta(c, 40, 16, 7, 10, true); torreta(c, 3, 16, 7, 6, true); torreta(c, 30, 15, 5, 6);
    R(c, MADERA_O, 32, 1, 1, 7); R(c, '#b8402e', 33, 1, 3, 2);
  }],
  portazepelines: [56, 34, (c, fr) => { // tier 2 · portazepelines: cubierta corrida, torre de amarre y un zepelín despegando
    casco(c, 1, 55, 22, 33, '#4a4e58', '#6a707c', '#2c3038', fr);
    R(c, '#7a6a52', 2, 20, 50, 3); R(c, '#a8946a', 3, 20, 48, 1); for (let x = 6; x < 50; x += 6) R(c, '#f0e8d0', x, 21, 3, 1); // cubierta
    R(c, HIERRO_O, 40, 6, 2, 14); R(c, LATON, 39, 6, 4, 1); R(c, LATON, 39, 12, 4, 1); // torre de amarre
    globo(c, 22, 9 - fr, 12, 5, '#b8402e', '#e07050', '#7a2a1e', '#5a1e14', LATON); cola(c, 7, 9 - fr, 4, '#7a2a1e', '#e07050');
    R(c, HIERRO_O, 18, 14 - fr, 8, 2); R(c, LATON, 18, 14 - fr, 8, 1); // barquilla
    R(c, '#4a4e58', 44, 16, 6, 4); ventanilla(c, 45, 17, 3, 2, '#ffd890', false); chimenea(c, 46, 9, 7, HIERRO_O, LATON);
    canon(c, 50, 19, 5, 1);
  }],
  acorazado: [62, 38, (c, fr) => { // tier 3 · acorazado: mole de acero, cuatro torretas dobles, superestructura y humo
    casco(c, 1, 61, 24, 37, '#3a3e46', '#5a606a', '#1a1c20', fr);
    R(c, '#b8402e', 3, 34, 52, 1); R(c, LATON, 3, 27, 54, 1); remaches(c, 4, 56, 29, '#9aa0aa', 2);
    R(c, '#4a4e58', 18, 16, 24, 8); R(c, '#6a707c', 19, 16, 22, 1); for (let x = 20; x < 40; x += 3) ventanilla(c, x, 18, 2, 2, '#ffd890', false);
    R(c, '#4a4e58', 25, 8, 10, 8); R(c, LATON_L, 25, 8, 10, 1); for (let x = 26; x < 34; x += 2) P(c, ETER, x, 11); // puente de mando
    chimenea(c, 21, 6, 10, HIERRO_O, LATON); chimenea(c, 37, 7, 9, HIERRO_O, LATON);
    torreta(c, 47, 20, 8, 11, true); torreta(c, 42, 17, 6, 8, true); torreta(c, 4, 20, 8, 7, true); torreta(c, 10, 17, 6, 6, true);
    R(c, HIERRO_O, 30, 0, 1, 8); R(c, '#b8402e', 31, 0, 4, 2); R(c, LATON, 28, 3, 5, 1);
  }],
  leviatan_eter: [72, 44, (c, fr) => { // tier 3 · leviatán de éter: acorazado de latón con cristales de éter, mascarón de dragón y zepelín de escolta
    globo(c, 40, 6 - fr, 11, 4, '#c8962c', '#f2d250', '#8a6018', '#7a5418'); R(c, '#3a2a10', 37, 10 - fr, 6, 2); // zepelín de escolta
    casco(c, 1, 69, 28, 43, '#5a3a22', '#8a5a32', '#2a1a0e', fr);
    R(c, LATON_L, 3, 28, 64, 1); R(c, LATON, 3, 32, 62, 1); R(c, LATON, 3, 38, 58, 1); remaches(c, 4, 62, 35, '#f0d078', 3);
    for (let x = 8; x < 60; x += 7) { circ(c, '#1a3040', x, 35, 1.5); P(c, fr ? ETER_L : ETER, x, 35); } // portillas de éter
    R(c, '#6a4a28', 16, 18, 32, 10); R(c, LATON_L, 17, 18, 30, 1); for (let x = 18; x < 46; x += 4) ventanilla(c, x, 21, 2, 3, '#bff4ff', false);
    R(c, '#6a4a28', 26, 10, 14, 8); R(c, LATON_L, 26, 10, 14, 1); circ(c, ETER, 33, 14, 2.5); circ(c, ETER_L, 32, 13, 1); // cúpula de éter
    for (const x of [19, 44]) { R(c, LATON_O, x, 9, 3, 9); circ(c, ETER, x + 1, 8, 2); P(c, ETER_L, x + 1, 7 - fr); } // pilones de éter
    torreta(c, 54, 23, 9, 12, true); torreta(c, 48, 20, 7, 9, true); torreta(c, 4, 23, 9, 8, true); torreta(c, 11, 20, 7, 7, true);
    c.fillStyle = LATON; c.beginPath(); c.moveTo(66, 29); c.quadraticCurveTo(72, 24, 70, 18); c.lineTo(67, 19); c.quadraticCurveTo(68, 24, 63, 29); c.fill(); R(c, LATON_L, 67, 16, 5, 3); P(c, ETER, 70, 17); // mascarón
    R(c, '#b8402e', 33, 3, 5, 2); R(c, LATON_O, 33, 3, 1, 7);
    chimenea(c, 12, 12, 8, LATON_O, LATON_L); // v0.99.153: chimenea (no lo mueve ningún animal)
  }],
  // ---------------- v0.99.153: vehículos de vapor para la nieve y barcos rompehielos de la Z4 ----------------
  trineo_vapor: [28, 16, (c, fr) => { // patines largos, caldera pequeña, conductor con gorro de piel y ametralladora
    R(c, HIERRO_O, 1, 14, 25, 1); R(c, '#c8d0dc', 2, 14, 23, 1); R(c, HIERRO_O, 25, 12, 1, 2); R(c, HIERRO_O, 26, 11, 1, 1); // patín con punta curva
    for (const x of [5, 12, 19]) R(c, HIERRO_O, x, 11, 1, 3);
    R(c, '#7a2a1e', 3, 7, 20, 5); R(c, '#b8402e', 4, 7, 18, 1); R(c, LATON, 3, 10, 20, 1); remaches(c, 5, 21, 9, '#f0d078', 4);
    circ(c, LATON_O, 7, 6, 3); R(c, LATON, 5, 4, 4, 1); chimenea(c, 6, 0, 4, HIERRO_O, LATON); // caldera
    R(c, '#5a3a22', 14, 2, 4, 5); R(c, '#e8dcc0', 13, 1, 6, 2); R(c, '#e0b898', 15, 3, 2, 2); // conductor con gorro de piel
    canon(c, 19, 5, 7, 1); R(c, HIERRO, 18, 4, 2, 3);
    if (fr) { P(c, '#ffffff', 0, 13); P(c, '#e8f4ff', 1, 12); } else P(c, '#ffffff', 0, 12); // nieve que salta
  }],
  oruga_vapor: [36, 22, (c, fr) => { // transporte acorazado: orugas muy anchas, caja remachada con troneras y soldados asomando
    oruga(c, 1, 15, 33, 7, fr);
    R(c, '#5a5e4a', 2, 6, 31, 10); R(c, '#7a7e62', 3, 6, 29, 1); R(c, LATON, 2, 13, 31, 1); remaches(c, 4, 31, 8, '#c8d0a0', 3);
    for (let x = 6; x < 28; x += 6) ventanilla(c, x, 9, 3, 2, '#ffd890', true);
    c.fillStyle = '#5a5e4a'; c.beginPath(); c.moveTo(33, 6); c.lineTo(35, 10); c.lineTo(33, 15); c.fill();
    R(c, '#3a3e30', 20, 2, 9, 4); R(c, '#e0b898', 22, 1, 2, 2); R(c, '#e0b898', 26, 1, 2, 2); R(c, '#5a3a22', 22, 0, 2, 1); R(c, '#5a3a22', 26, 0, 2, 1); // escotilla con dos soldados
    chimenea(c, 4, 0, 6, HIERRO_O, LATON); canon(c, 29, 4, 5, 1);
  }],
  rompenieves: [42, 26, (c, fr) => { // tanque pesado con una pala en cuña delante y nieve apartada a los lados
    oruga(c, 1, 18, 31, 8, fr);
    R(c, HIERRO, 2, 10, 29, 9); R(c, HIERRO_L, 3, 10, 27, 1); R(c, LATON, 2, 16, 29, 1); remaches(c, 4, 29, 13, '#9aa0aa', 3);
    R(c, HIERRO_O, 10, 4, 12, 7); R(c, HIERRO_L, 11, 4, 10, 1); R(c, LATON, 10, 9, 12, 1); P(c, ETER, 19, 6); canon(c, 21, 6, 10, 2);
    chimenea(c, 3, 2, 8, HIERRO_O, LATON); chimenea(c, 7, 4, 6, HIERRO_O, LATON);
    // la pala: cuña de acero con el filo brillante, sujeta con dos brazos
    R(c, HIERRO_O, 30, 14, 4, 2); R(c, HIERRO_O, 30, 20, 4, 2);
    c.fillStyle = '#8a929e'; c.beginPath(); c.moveTo(33, 10); c.lineTo(40, 18); c.lineTo(33, 26); c.lineTo(35, 18); c.closePath(); c.fill();
    R(c, '#e8eef4', 36, 13, 1, 10); R(c, '#e8eef4', 37, 15, 1, 6); P(c, '#ffffff', 39, 18);
    R(c, '#ffffff', 38 + fr, 22, 3, 2); R(c, '#e8f4ff', 39 - fr, 9, 2, 2); // nieve apartada
  }],
  obus_orugas: [34, 24, (c, fr) => { // cañón de asedio inclinado sobre un chasis de orugas
    oruga(c, 1, 17, 29, 7, fr);
    R(c, '#4a4e58', 2, 11, 27, 7); R(c, HIERRO_L, 3, 11, 25, 1); R(c, LATON, 2, 15, 27, 1); remaches(c, 4, 26, 13, '#9aa0aa', 3);
    R(c, HIERRO_O, 9, 8, 10, 4); R(c, LATON, 9, 8, 10, 1); // cuna
    c.strokeStyle = HIERRO_O; c.lineWidth = 4; c.beginPath(); c.moveTo(14, 9); c.lineTo(30, 1); c.stroke();
    c.strokeStyle = HIERRO_L; c.lineWidth = 1; c.beginPath(); c.moveTo(14, 8); c.lineTo(29, 0.5); c.stroke();
    R(c, LATON, 29, 0, 3, 3); chimenea(c, 3, 4, 7, HIERRO_O, LATON);
    if (fr) R(c, '#c8c0b0', 31, 0, 2, 1);
  }],
  // Barcos de la Z4 (tier 4, el máximo): madera oscura y hierro remachado como los de siempre, latón, chimeneas de vapor,
  // mascarones de bestias del norte y ESPOLONES DE HIERRO METEÓRICO con púas escarchadas para partir la banquisa.
  corbeta_polar: [64, 40, (c, fr) => { // corbeta rompehielos: casco de madera forrado de hierro, dos palos, chimenea y mascarón de oso
    casco(c, 1, 59, 25, 39, MADERA, MADERA_L, MADERA_O, fr);
    R(c, HIERRO, 2, 33, 54, 3); R(c, HIERRO_L, 3, 33, 52, 1); remaches(c, 4, 54, 34, '#c8d0dc', 3); // forro de hierro en la flotación
    R(c, LATON, 2, 27, 56, 1); for (let x = 8; x < 50; x += 6) { R(c, '#1a1008', x, 29, 2, 2); P(c, '#ffd27a', x, 29); } // troneras
    espolon(c, 57, 27, 39, fr);
    R(c, MADERA_O, 6, 19, 12, 6); R(c, MADERA_L, 6, 19, 12, 1); for (const x of [8, 12]) ventanilla(c, x, 21, 2, 2, '#ffd890', false); // camareta de popa
    mastilPolar(c, 22, 3, 22, fr); mastilPolar(c, 42, 6, 19, fr);
    chimenea(c, 31, 12, 13, HIERRO_O, LATON); torreta(c, 47, 21, 6, 8, true); torreta(c, 7, 15, 5, 4);
    mascaron(c, 59, 25, '#f0f0ea', '#c8d0dc', fr); // oso blanco
  }],
  destructor_polar: [78, 40, (c, fr) => { // destructor furtivo: casco en cuña (la proa se mete hacia dentro), superestructura en pirámide, cañón largo y celdas de cohetes
    c.fillStyle = '#2a2a30'; c.beginPath(); c.moveTo(2, 26); c.lineTo(66, 26); c.lineTo(76, 39); c.lineTo(5, 39); c.closePath(); c.fill(); // la cuña
    R(c, '#4a4a54', 3, 26, 62, 1); R(c, '#14141a', 6, 36, 66, 2);
    for (let x = 8 + fr * 2; x < 70; x += 4) P(c, '#d8f0ff', x, 39);
    R(c, LATON_O, 4, 31, 64, 1); remaches(c, 6, 64, 33, '#8a6420', 4);
    c.fillStyle = '#3a3a44'; c.beginPath(); c.moveTo(20, 26); c.lineTo(26, 8); c.lineTo(44, 8); c.lineTo(50, 26); c.closePath(); c.fill(); // pirámide
    c.fillStyle = '#4a4a56'; c.beginPath(); c.moveTo(22, 26); c.lineTo(27, 10); c.lineTo(32, 10); c.lineTo(28, 26); c.closePath(); c.fill();
    R(c, '#1a1a20', 28, 12, 14, 2); for (let x = 29; x < 41; x += 3) P(c, ETER, x, 12); // ventanal del puente
    R(c, LATON, 26, 8, 18, 1); R(c, HIERRO_O, 34, 0, 1, 8); R(c, LATON_L, 32, 2, 5, 1); // mástil con antena
    R(c, '#3a3a44', 52, 22, 8, 4); R(c, LATON, 52, 22, 8, 1); canon(c, 59, 23, 16, 2); // cañón de vapor de largo alcance
    for (let x = 8; x < 18; x += 3) { R(c, '#1a1a20', x, 23, 2, 3); P(c, '#ff9a3c', x, 23); } // celdas de cohetes
    R(c, '#3a3a44', 10, 18, 8, 5); P(c, ETER, 12, 20); P(c, ETER, 15, 20); // torre de popa
    if (fr) R(c, '#c8c0b0', 46, 5, 2, 2);
  }],
  crucero_rapido: [74, 38, (c, fr) => { // crucero de batalla rápido: casco largo y bajo de hierro y cobre, tres chimeneas inclinadas, dos torretas, hélice grande y ola de proa
    casco(c, 1, 69, 24, 37, '#3a3e46', '#5a606a', '#1a1c20', fr);
    R(c, '#b87333', 2, 27, 66, 2); R(c, '#e09a5a', 2, 27, 66, 1); remaches(c, 4, 64, 31, '#9aa0aa', 3); // banda de cobre
    espolon(c, 67, 25, 37, fr);
    R(c, '#4a4e58', 18, 17, 30, 7); R(c, '#6a707c', 19, 17, 28, 1); for (let x = 20; x < 46; x += 4) ventanilla(c, x, 19, 2, 2, '#ffd890', false);
    R(c, MADERA_O, 38, 11, 9, 6); R(c, LATON_L, 38, 11, 9, 1); for (let x = 39; x < 46; x += 2) P(c, ETER, x, 13); // puente de madera
    for (const x of [22, 28, 34]) { c.fillStyle = HIERRO_O; c.beginPath(); c.moveTo(x, 17); c.lineTo(x - 3, 6); c.lineTo(x + 1, 6); c.lineTo(x + 4, 17); c.fill(); R(c, LATON, x - 3, 6, 4, 1); R(c, LATON, x - 1, 11, 3, 1); }
    torreta(c, 52, 19, 8, 11, true); torreta(c, 5, 19, 7, 7, true);
    R(c, HIERRO_O, 43, 3, 1, 8); R(c, '#b8402e', 44, 3, 4, 2);
    R(c, LATON_O, 0, 33, 2, 1); helice(c, 0, 34, fr, 3); // hélice de popa
    R(c, '#ffffff', 68 + fr, 34, 4, 2); R(c, '#d8f0ff', 64 - fr, 36, 8, 1); // ola de proa
    mascaron(c, 69, 24, LATON, LATON_L, fr); // lobo de latón
  }],
  carguero_polar: [76, 46, (c, fr) => { // carguero rompehielos: casco de hierro remachado, fardos bajo lonas y cajas, grúas de madera, castillo de popa y dos chimeneas
    casco(c, 1, 71, 30, 45, '#4a3a2a', '#6a5440', '#2a1e14', fr);
    R(c, HIERRO, 2, 38, 66, 3); R(c, HIERRO_L, 3, 38, 64, 1); remaches(c, 4, 66, 39, '#c8d0dc', 3); R(c, LATON, 2, 32, 68, 1);
    espolon(c, 69, 31, 45, fr);
    for (const [x, w, h] of [[22, 10, 8], [34, 9, 6], [45, 11, 9], [58, 8, 5]] as const) { R(c, '#a8946a', x, 30 - h, w, h); R(c, '#d8ccb0', x + 1, 30 - h, w - 2, 1); R(c, '#7a6a4a', x, 30 - Math.ceil(h / 2), w, 1); R(c, '#5a3a1e', x + Math.floor(w / 2), 30 - h, 1, h); } // fardos bajo lonas
    for (const x of [32, 55]) { R(c, MADERA, x, 25, 4, 5); R(c, MADERA_L, x, 25, 4, 1); P(c, MADERA_O, x + 1, 27); } // cajas
    for (const x of [29, 52]) { R(c, MADERA_O, x, 8, 2, 22); c.strokeStyle = MADERA_O; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 1, 9); c.lineTo(x + 12, 14); c.stroke(); R(c, '#3a2a10', x + 11, 14, 1, 5 + fr); R(c, LATON, x + 10, 19 + fr, 3, 2); } // grúas
    R(c, MADERA_O, 3, 14, 16, 16); R(c, MADERA_L, 3, 14, 16, 1); R(c, LATON, 3, 21, 16, 1); for (const x of [5, 10, 15]) { ventanilla(c, x, 17, 2, 2, '#ffd890', false); ventanilla(c, x, 24, 2, 3, '#ffd890', false); } // castillo de popa
    chimenea(c, 7, 4, 10, HIERRO_O, LATON); chimenea(c, 13, 6, 8, HIERRO_O, LATON);
    R(c, HIERRO_O, 20, 1, 1, 13); R(c, '#9ad8ff', 21, 1, 5, 2);
    mascaron(c, 71, 30, '#8a6040', '#f0e8d0', fr); // mamut con colmillos
  }],
  // ---------------- v0.99.323: vehículos de mina de la Era Subterránea (Z5) ----------------
  vagoneta_blindada: [32, 18, (c, fr) => { // vagoneta sobre raíles: caja de chapa remachada, linterna delante y cañón de remaches
    R(c, HIERRO_O, 0, 15, 32, 1); R(c, '#8a6a42', 1, 16, 30, 1); for (let x = 3 + fr; x < 31; x += 5) R(c, '#5a3a22', x, 16, 2, 2); // raíles y traviesas
    R(c, HIERRO_O, 3, 5, 24, 9); R(c, '#5a6270', 4, 5, 22, 8); R(c, '#8a929e', 4, 5, 22, 1); R(c, LATON, 4, 11, 22, 1); remaches(c, 5, 21, 8, '#c8d0dc', 3);
    R(c, HIERRO_O, 9, 1, 8, 5); R(c, '#e0b898', 11, 0, 3, 2); R(c, '#e8c030', 10, 0, 5, 1); // minero con casco
    for (const x of [7, 14, 21]) { circ(c, '#24262c', x, 15, 2.5); circ(c, LATON, x, 15, 1); if (fr) P(c, '#c8d0dc', x + 1, 14); else P(c, '#c8d0dc', x, 13); }
    canon(c, 26, 7, 6, 2); R(c, '#ffe890', 29, 4, 3, 2); P(c, '#ffffff', 31, 4); // linterna
  }],
  taladro_vapor: [42, 24, (c, fr) => { // tanque con una broca cónica a rosca que gira, caldera y chimenea
    oruga(c, 1, 17, 30, 7, fr);
    R(c, HIERRO, 2, 8, 28, 10); R(c, HIERRO_L, 3, 8, 26, 1); R(c, LATON, 2, 15, 28, 1); remaches(c, 4, 27, 12, '#9aa0aa', 3);
    R(c, '#7a2a1e', 5, 3, 12, 6); R(c, '#b8402e', 6, 3, 10, 1); circ(c, LATON_O, 11, 3, 3); chimenea(c, 6, 0, 3, HIERRO_O, LATON);
    R(c, HIERRO_O, 29, 11, 4, 4); // eje de la broca
    c.fillStyle = '#9aa0aa'; c.beginPath(); c.moveTo(32, 7); c.lineTo(41, 13); c.lineTo(32, 19); c.closePath(); c.fill();
    for (let k = 0; k < 4; k++) { const x = 33 + k * 2 + (fr ? 1 : 0); if (x < 40) R(c, '#e8eef4', x, 11 + (k % 2), 1, 5 - k); } // rosca que gira
    P(c, '#ffffff', 40, 13); P(c, '#c8a060', 38 + fr, 20); P(c, '#8a6a42', 41, 17 - fr); // chispas y polvo de roca
  }],
  arana_laton: [28, 22, (c, fr) => { // araña de seis patas de latón, cuerpo ovalado con cristal rojo y lanzadardos
    const pata = (x0: number, x1: number, alza: number) => { R(c, LATON_O, x0, 8, 1, 4 - alza); R(c, LATON, Math.min(x0, x1), 11 - alza, Math.abs(x1 - x0) + 1, 1); R(c, LATON_O, x1, 12 - alza, 1, 9 - alza); P(c, LATON_L, x1, 20); };
    pata(7, 3, fr); pata(11, 8, 1 - fr); pata(15, 17, fr); pata(19, 24, 1 - fr); pata(9, 5, 1 - fr); pata(17, 21, fr);
    circ(c, '#6a4a20', 13, 8, 6); circ(c, LATON, 13, 7, 5); R(c, LATON_L, 9, 4, 8, 1); circ(c, '#c0302a', 13, 8, 2); P(c, '#ffb0a0', 12, 7);
    R(c, HIERRO_O, 17, 5, 4, 3); canon(c, 20, 6, 6, 1); P(c, '#ffe890', 26, 6);
    circ(c, LATON_O, 8, 4, 2); P(c, '#ffe890', 7, 3); // cabecita con ojo luminoso
  }],
  oruga_cristal: [38, 24, (c, fr) => { // tanque con una torreta de lente de cristal violeta y racimos de cristal en el casco
    oruga(c, 1, 17, 32, 7, fr);
    R(c, '#4a3a68', 2, 9, 30, 9); R(c, '#7a62a8', 3, 9, 28, 1); R(c, LATON, 2, 15, 30, 1); remaches(c, 4, 29, 13, '#c8b8e8', 3);
    for (const [x, h] of [[5, 5], [8, 3], [24, 4], [27, 6]] as const) { c.fillStyle = '#b890f0'; c.beginPath(); c.moveTo(x, 9); c.lineTo(x + 1, 9 - h); c.lineTo(x + 2, 9); c.fill(); P(c, '#f0e0ff', x + 1, 9 - h + 1); }
    R(c, '#2e2448', 12, 3, 14, 7); R(c, '#5a4a88', 13, 3, 12, 1); R(c, LATON, 12, 8, 14, 1);
    canon(c, 25, 5, 8, 2); circ(c, '#d8b8ff', 34, 6, 2.5); circ(c, '#ffffff', 34, 6, 1); if (fr) { R(c, '#e8d0ff', 36, 6, 2, 1); P(c, '#ffffff', 37, 5); }
    circ(c, '#9a70e0', 19, 5, 2); P(c, '#f0e0ff', 18, 4);
  }],
  coloso_fundicion: [36, 38, (c, fr) => { // gigante andante de hierro: torso con horno brillante, chimeneas y dos brazos con martillo
    R(c, HIERRO_O, 8, 26, 6, 10); R(c, HIERRO, 9, 26, 4, 9); R(c, HIERRO_O, 20, 26, 6, 10); R(c, HIERRO, 21, 26, 4, 9); // piernas
    R(c, '#24262c', 6 - fr, 35, 9, 3); R(c, '#24262c', 19 + fr, 35, 9, 3); // pies que se alternan
    R(c, HIERRO_O, 5, 9, 24, 18); R(c, HIERRO, 6, 10, 22, 16); R(c, HIERRO_L, 6, 10, 22, 2); R(c, LATON, 6, 22, 22, 2); remaches(c, 8, 18, 13, '#9aa0aa', 4);
    R(c, '#1a1008', 12, 14, 10, 7); R(c, '#e8601a', 13, 15, 8, 5); R(c, '#ffb040', 14, 16, 6, 3); P(c, '#fff0b0', 17, 17); if (fr) P(c, '#ffffff', 16, 16); // horno de la panza
    R(c, HIERRO_O, 12, 3, 10, 7); R(c, HIERRO_L, 13, 3, 8, 1); R(c, '#e8601a', 14, 5, 2, 1); R(c, '#e8601a', 18, 5, 2, 1); // cabeza con ojos de brasa
    chimenea(c, 7, 4, 6, HIERRO_O, LATON); chimenea(c, 25, 4, 6, HIERRO_O, LATON);
    R(c, HIERRO_O, 27, 12, 4, 10); R(c, HIERRO, 28, 12, 2, 9); R(c, HIERRO_O, 30 + fr, 8, 2, 12); R(c, HIERRO_O, 28 + fr, 4, 7, 5); R(c, '#8a929e', 29 + fr, 4, 5, 1); P(c, '#ffb040', 34 + fr, 6); // brazo con martillo
    R(c, HIERRO_O, 1, 12, 4, 10); R(c, HIERRO, 2, 12, 2, 9); R(c, '#4a4e58', 0, 21, 5, 4);
  }],
};

/** Crea los sprites nuevos de las máquinas (2 fotogramas cada una). */
export function crearMaquinas(): Partial<Record<TipoU, HTMLCanvasElement[]>> {
  const out: Partial<Record<TipoU, HTMLCanvasElement[]>> = {};
  for (const [t, [w, h, f]] of Object.entries(M) as [TipoU, [number, number, (c: Ctx, fr: number) => void]][]) {
    registroChimeneas.on = true; registroChimeneas.l = [];
    out[t] = hacer(w, h, f);
    registroChimeneas.on = false;
    if (registroChimeneas.l.length) CHIMENEAS_U[t] = registroChimeneas.l;
    const tier = tierMaquina(t); // v0.99.157: la paleta de su tier (bronce, cobre, latón o polar)
    if (tier) out[t]!.forEach((cv) => pintarTier(cv, tier));
  }
  return out;
}
/** v0.99.157: bocas de chimenea de cada máquina (píxeles del sprite) para echar vapor. */
export const CHIMENEAS_U: Partial<Record<TipoU, [number, number][]>> = {};
