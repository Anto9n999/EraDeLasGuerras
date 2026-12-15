// v0.99.54 — BESTIAS Y MARAVILLAS rehechas con el kit: criadero, incubadora, domador, establo, corral y nido de dragones
// (cambian con la era), y las cuatro maravillas (fósil, coloso, gran reloj y faro), con un único dibujo cuidado
// porque no mejoran con la era.
import type { TipoEd } from '../juego/economia';
import { type Ctx, type Mat, O, R, suelo, pared, zocalo, tejado, ventana, puerta, chimenea, tubo, farol, banderin, cartel, valla, rueda, luzEter, mat } from './kit';
import type { Fachada } from './fachadas';

const px = (ctx: Ctx, c: string, x: number, y: number) => R(ctx, c, x, y, 1, 1);
const circ = (ctx: Ctx, c: string, x: number, y: number, r: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
const elipse = (ctx: Ctx, c: string, x: number, y: number, rx: number, ry: number) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };

/** Reptil pequeño de perfil (mirando a la izquierda o a la derecha). */
function lagarto(ctx: Ctx, x: number, y: number, c: string, dir = 1) {
  const X = (dx: number) => (dir > 0 ? x + dx : x - dx);
  R(ctx, O, Math.min(X(0), X(7)) - 0, y, 8, 4); R(ctx, c, Math.min(X(1), X(6)), y + 1, 6, 2);
  R(ctx, O, Math.min(X(6), X(9)), y - 2, 4, 4); R(ctx, c, Math.min(X(7), X(8)), y - 1, 2, 2); px(ctx, '#ffe07a', X(8), y - 1);
  R(ctx, O, Math.min(X(-3), X(0)), y + 1, 4, 2); R(ctx, O, X(2), y + 4, 1, 2); R(ctx, O, X(5), y + 4, 1, 2);
}
/** Raptor de pie (cabeza alta). */
function raptor(ctx: Ctx, x: number, y: number, c: string, l: string) {
  R(ctx, O, x, y, 9, 5); R(ctx, c, x + 1, y + 1, 7, 3); R(ctx, l, x + 1, y + 1, 7, 1);
  R(ctx, O, x + 6, y - 6, 4, 7); R(ctx, c, x + 7, y - 5, 2, 6);
  R(ctx, O, x + 7, y - 9, 6, 4); R(ctx, c, x + 8, y - 8, 4, 2); px(ctx, '#ffe07a', x + 10, y - 8);
  R(ctx, O, x - 4, y + 1, 5, 2); R(ctx, O, x + 2, y + 5, 1, 3); R(ctx, O, x + 6, y + 5, 1, 3); R(ctx, O, x + 6, y + 7, 2, 1); R(ctx, O, x + 2, y + 7, 2, 1);
}
/** Huevo moteado. */
function huevo(ctx: Ctx, x: number, y: number, c = '#f0e8d4', mancha = '#9a7a50') {
  elipse(ctx, O, x, y, 2.6, 3.4); elipse(ctx, c, x, y, 1.8, 2.6); px(ctx, '#ffffff', x - 1, y - 2); px(ctx, mancha, x, y); px(ctx, mancha, x + 1, y - 1);
}

export const FACHADAS_BESTIAS = {
  criadero(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    // caseta y cercado con crías de reptil
    const b = k.era >= 3 ? chimenea(ctx, k, 9, 3, 7) : undefined;
    pared(ctx, k, 1, 14, 14, 12); tejado(ctx, k, 0, 7, 16, 8); puerta(ctx, k, 6, 20, 4, 6);
    R(ctx, O, 0, 26, 32, 11); R(ctx, '#9a8a5a', 1, 27, 30, 9); for (let x = 3; x < 30; x += 4) px(ctx, '#b8a870', x, 29 + (x % 3) * 2);
    valla(ctx, k, 0, 26, 32);
    lagarto(ctx, 4, 30, '#6ab04a', 1); lagarto(ctx, 25, 32, '#4a9aa0', -1); lagarto(ctx, 16, 28, '#b0a04a', 1);
    // abrevadero
    R(ctx, O, 17, 18, 13, 5); R(ctx, k.era >= 3 ? k.metal[0] : k.madera[1], 18, 19, 11, 3); R(ctx, '#5aa8d8', 19, 19, 9, 1);
    if (k.era === 4) { R(ctx, O, 30, 8, 1, 19); R(ctx, '#ffe08a', 29, 7, 3, 2); }
    if (k.era === 5) { luzEter(ctx, 23, 13); }
    cartel(ctx, k, 18, 5, 'lagarto');
    return b;
  },
  incubadora(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    if (k.era === 1) { // nido de brasas entre piedras
      for (const [x, y, r] of [[5, 30, 4], [27, 30, 4], [9, 24, 3], [23, 24, 3]] as const) { circ(ctx, O, x, y, r + 1); circ(ctx, '#8a8072', x, y, r); }
      elipse(ctx, O, 16, 31, 12, 5); elipse(ctx, '#6a4a2a', 16, 31, 11, 4); elipse(ctx, '#d84a1a', 16, 32, 8, 2.5); elipse(ctx, '#ff9a2a', 16, 32, 5, 1.5);
      huevo(ctx, 12, 28, '#e8d8a0'); huevo(ctx, 17, 27, '#c8e0a0'); huevo(ctx, 21, 29, '#e0b8a0');
      cartel(ctx, k, 12, 8, 'huevo');
      return;
    }
    // horno o cámara con ventanal donde se ven los huevos
    const b = chimenea(ctx, k, 24, 2, 9);
    pared(ctx, k, 2, 14, 28, 22); zocalo(ctx, k, 2, 34, 28, 2);
    if (k.era === 2) { ctx.fillStyle = O; ctx.beginPath(); ctx.arc(16, 15, 15, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#b8643a'; ctx.beginPath(); ctx.arc(16, 15, 13.5, Math.PI, 0); ctx.fill(); }
    else tejado(ctx, k, 0, 6, 32, 9);
    R(ctx, O, 6, 19, 20, 12); R(ctx, k.era === 5 ? '#1e4a6a' : '#4a1e10', 7, 20, 18, 10);
    R(ctx, k.era === 5 ? 'rgba(127,224,255,0.4)' : 'rgba(255,140,40,0.45)', 7, 20, 18, 10);
    huevo(ctx, 11, 26, '#e8d8a0'); huevo(ctx, 16, 25, '#c8e0a0'); huevo(ctx, 21, 26, '#e0b8a0');
    R(ctx, k.vidrio[1], 7, 24, 18, 1);
    puerta(ctx, k, 14, 31, 4, 3);
    if (k.era === 3) { circ(ctx, O, 4, 24, 2.5); circ(ctx, '#f4ecd8', 4, 24, 1.8); px(ctx, O, 4, 23); tubo(ctx, k, 28, 16, 14); }
    if (k.era === 4) for (const x of [8, 16, 24]) { R(ctx, O, x - 1, 15, 3, 3); R(ctx, '#fff27a', x, 16, 1, 1); }
    if (k.era === 5) luzEter(ctx, 16, 17);
    cartel(ctx, k, 3, 3, 'huevo');
    return b;
  },
  domador(ctx: Ctx, k: Mat) {
    suelo(ctx, 1, 37, 30);
    const b = chimenea(ctx, k, 5, 3, 7);
    pared(ctx, k, 2, 14, 18, 22); if (k.era > 1) zocalo(ctx, k, 2, 34, 18, 2);
    tejado(ctx, k, 0, 7, 22, 8);
    puerta(ctx, k, 9, 28, 4, 6); ventana(ctx, k, 4, 20, 3, 3); ventana(ctx, k, 15, 20, 3, 3);
    // poste de doma con un raptor atado
    R(ctx, O, 22, 16, 2, 21); R(ctx, k.madera[1], 22, 17, 1, 19);
    raptor(ctx, 23, 29, k.era === 5 ? '#4a9aa0' : '#6a9a3a', k.era === 5 ? '#8ae0e0' : '#9ac860');
    ctx.strokeStyle = O; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(23, 19); ctx.quadraticCurveTo(28, 18, 31, 21); ctx.stroke(); // cuerda
    // látigo y silla de montar en la fachada
    R(ctx, O, 5, 26, 4, 3); R(ctx, '#8a4a2a', 6, 27, 2, 1);
    if (k.era === 4) R(ctx, '#7fe0ff', 31, 14, 1, 8);
    if (k.era === 5) luzEter(ctx, 26, 14);
    cartel(ctx, k, 8, 15, 'garra', false);
    return b;
  },
  establo(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 1, 15, 30, 21, k.era === 2 ? ['#b04a34', '#d0684c', '#7e2e1e'] : k.pared); if (k.era > 1) zocalo(ctx, k, 1, 34, 30, 2);
    tejado(ctx, k, -1, 6, 34, 10);
    // tres cuadras con medias puertas y raptores asomando
    for (const [i, c] of [[0, '#6a9a3a'], [1, '#a8783a'], [2, '#4a7ab0']] as const) {
      const x = 3 + i * 10;
      R(ctx, O, x, 21, 8, 14); R(ctx, '#2a1e14', x + 1, 22, 6, 7);
      R(ctx, k.madera[0], x + 1, 29, 6, 5); R(ctx, k.madera[2], x + 1, 31, 6, 1); px(ctx, O, x + 2, 30); px(ctx, O, x + 5, 32);
      R(ctx, O, x + 1, 24, 6, 4); R(ctx, c, x + 2, 25, 4, 2); px(ctx, '#ffe07a', x + 4, 25); R(ctx, O, x + 3, 27, 2, 3); R(ctx, c, x + 3, 27, 1, 2);
    }
    if (k.era === 3) { const b = chimenea(ctx, k, 27, 1, 7); tubo(ctx, k, 0, 20, 10); return b; }
    if (k.era === 4) { R(ctx, O, 0, 18, 32, 1); for (const x of [6, 16, 26]) R(ctx, '#ffe08a', x, 19, 2, 1); }
    if (k.era === 5) luzEter(ctx, 16, 18);
    cartel(ctx, k, 12, 7, 'herradura', false);
    return;
  },
  corral(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    R(ctx, O, 0, 18, 32, 19); R(ctx, '#8a7a4a', 1, 19, 30, 17); for (let x = 2; x < 31; x += 3) px(ctx, '#6a5a34', x, 21 + (x * 5) % 13);
    // un dinosaurio grande de cuello largo
    elipse(ctx, O, 17, 27, 9, 5.5); elipse(ctx, '#7a9a5a', 17, 27, 8, 4.5); elipse(ctx, '#9aba7a', 15, 25, 5, 2);
    R(ctx, O, 9, 7, 5, 20); R(ctx, '#7a9a5a', 10, 8, 3, 19); R(ctx, O, 5, 4, 8, 5); R(ctx, '#7a9a5a', 6, 5, 6, 3); px(ctx, '#2a1a0e', 7, 5);
    for (const x of [11, 15, 20, 23]) { R(ctx, O, x, 30, 3, 5); R(ctx, '#6a8a4a', x + 1, 30, 1, 4); }
    R(ctx, O, 25, 25, 7, 3); R(ctx, '#7a9a5a', 26, 26, 5, 1);
    // cercado según la era: troncos, piedra, grúa de vapor, alambre eléctrico o barrera de éter
    if (k.era === 1) for (let x = 0; x < 32; x += 3) { R(ctx, O, x, 30, 2, 7); R(ctx, k.madera[1], x, 31, 1, 6); }
    else if (k.era === 2) { R(ctx, O, 0, 32, 32, 5); R(ctx, k.zocalo[0], 1, 33, 30, 3); R(ctx, k.zocalo[1], 1, 33, 30, 1); }
    else if (k.era === 3) { valla(ctx, k, 0, 33, 32); R(ctx, O, 27, 2, 2, 31); R(ctx, O, 20, 2, 10, 2); R(ctx, k.metal[0], 21, 2, 8, 1); R(ctx, O, 21, 4, 1, 8); rueda(ctx, k, 28, 30, 2); }
    else if (k.era === 4) { valla(ctx, k, 0, 33, 32); for (let x = 1; x < 32; x += 4) px(ctx, '#7fe0ff', x, 32); }
    else { R(ctx, 'rgba(127,224,255,0.35)', 0, 31, 32, 5); for (const x of [1, 15, 29]) luzEter(ctx, x + 1, 33); }
    cartel(ctx, k, 21, 6, 'huella');
    return;
  },
  nido_dragones(ctx: Ctx, k: Mat) {
    suelo(ctx, 0, 37, 32);
    // peñasco con el nido arriba
    ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(1, 37); ctx.lineTo(6, 18); ctx.lineTo(12, 14); ctx.lineTo(22, 15); ctx.lineTo(27, 20); ctx.lineTo(31, 37); ctx.fill();
    ctx.fillStyle = '#7a6e62'; ctx.beginPath(); ctx.moveTo(3, 36); ctx.lineTo(7, 19); ctx.lineTo(12, 16); ctx.lineTo(21, 17); ctx.lineTo(26, 21); ctx.lineTo(29, 36); ctx.fill();
    R(ctx, '#9a8e80', 8, 20, 3, 8); R(ctx, '#5a5048', 22, 23, 2, 10);
    elipse(ctx, O, 16, 16, 11, 4); elipse(ctx, '#8a6a3a', 16, 16, 10, 3); for (let x = 7; x < 26; x += 2) px(ctx, '#5a4024', x, 15 + (x % 3));
    huevo(ctx, 11, 14, '#c83a3a', '#7a1e1e'); huevo(ctx, 21, 14, '#3a7ac8', '#1e3a7a');
    // dragón enroscado en el nido
    elipse(ctx, O, 16, 11, 6, 4); elipse(ctx, '#b83a2a', 16, 11, 5, 3); R(ctx, '#e06a4a', 13, 9, 6, 1);
    R(ctx, O, 19, 3, 4, 9); R(ctx, '#b83a2a', 20, 4, 2, 7); R(ctx, O, 19, 0, 7, 5); R(ctx, '#b83a2a', 20, 1, 5, 3); px(ctx, '#ffe07a', 23, 2); R(ctx, O, 26, 2, 2, 1);
    ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(14, 9); ctx.lineTo(7, 2); ctx.lineTo(11, 10); ctx.fill(); ctx.fillStyle = '#d86a4a'; ctx.beginPath(); ctx.moveTo(13, 9); ctx.lineTo(8.5, 4); ctx.lineTo(11, 9.5); ctx.fill(); // ala
    // lo que cambia con la era: calderas, vigas de acero o cristal de éter
    if (k.era === 3) { R(ctx, O, 2, 27, 8, 9); R(ctx, k.metal[0], 3, 28, 6, 7); R(ctx, k.metal[1], 3, 28, 1, 7); rueda(ctx, k, 6, 31, 1.5); }
    if (k.era === 4) { for (const x of [5, 26]) { R(ctx, O, x, 14, 2, 23); R(ctx, '#5a5f66', x, 15, 1, 21); } R(ctx, O, 5, 14, 23, 2); }
    if (k.era === 5) { luzEter(ctx, 6, 22); luzEter(ctx, 26, 24); }
    if (k.era === 2) banderin(ctx, k, 28, 14, 10);
    cartel(ctx, k, 10, 26, 'dragon', false);
    return k.era === 3 ? [6, 27] as [number, number] : undefined;
  },
  // --- MARAVILLAS: un solo dibujo (no mejoran con la era) ---
  fosil(ctx: Ctx) {
    const k = mat(2);
    suelo(ctx, 0, 37, 32);
    pared(ctx, k, 1, 18, 30, 18, k.zocalo); zocalo(ctx, k, 0, 34, 32, 2);
    // esqueleto gigante de saurio sobre el museo
    const h = '#f0e8d0', s = '#b8ac90';
    for (let i = 0; i < 9; i++) { const x = 6 + i * 2.2, y = 14 - Math.sin(i / 8 * Math.PI) * 5; R(ctx, O, x - 1, y - 1, 3, 3); R(ctx, h, x, y, 1, 1); R(ctx, O, x, y + 1, 1, 4); }
    for (let i = 1; i < 7; i++) { const x = 8 + i * 2.2; R(ctx, s, x, 13 - Math.sin(i / 8 * Math.PI) * 3, 1, 4); }
    R(ctx, O, 24, 3, 7, 6); R(ctx, h, 25, 4, 5, 4); R(ctx, O, 27, 5, 1, 1); for (let x = 25; x < 30; x += 2) px(ctx, O, x, 7);
    R(ctx, O, 0, 12, 7, 2); R(ctx, h, 1, 12, 5, 1);
    for (const x of [9, 20]) { R(ctx, O, x, 15, 2, 4); R(ctx, h, x, 15, 1, 3); }
    // fachada del museo
    for (const x of [4, 10, 19, 25]) { R(ctx, O, x - 1, 20, 4, 14); R(ctx, '#ece4d4', x, 20, 2, 14); }
    puerta(ctx, k, 14, 27, 4, 7);
    cartel(ctx, k, 12, 21, 'hueso', false);
    return;
  },
  coloso(ctx: Ctx) {
    const k = mat(3);
    suelo(ctx, 2, 37, 28);
    R(ctx, O, 5, 29, 22, 8); R(ctx, k.zocalo[0], 6, 30, 20, 6); R(ctx, k.zocalo[1], 6, 30, 20, 1); R(ctx, O, 7, 33, 18, 1);
    // gigante de bronce con espada alzada y escudo
    const b = ['#a8762e', '#e0a85a', '#6a4418'];
    R(ctx, O, 11, 9, 10, 21); R(ctx, b[0], 12, 10, 8, 19); R(ctx, b[1], 12, 10, 2, 19); R(ctx, b[2], 18, 10, 2, 19);
    R(ctx, O, 12, 2, 8, 8); R(ctx, b[0], 13, 3, 6, 6); R(ctx, b[1], 13, 3, 2, 6); R(ctx, O, 15, 5, 3, 1); R(ctx, O, 11, 1, 10, 2); R(ctx, '#c83a2a', 13, 0, 6, 1);
    R(ctx, O, 20, 3, 3, 11); R(ctx, b[0], 21, 4, 1, 9); R(ctx, O, 21, -1, 2, 5); R(ctx, '#e0e4ea', 21, -1, 1, 4); // brazo y espada
    circ(ctx, O, 9, 18, 5); circ(ctx, b[0], 9, 18, 4); circ(ctx, b[1], 8, 17, 1.5); // escudo
    R(ctx, O, 12, 24, 3, 6); R(ctx, O, 17, 24, 3, 6);
    cartel(ctx, k, 12, 30, 'escudo', false);
    return;
  },
  reloj(ctx: Ctx) {
    const k = mat(5);
    suelo(ctx, 4, 37, 24);
    pared(ctx, k, 8, 10, 16, 27); zocalo(ctx, k, 6, 34, 20, 2);
    R(ctx, O, 6, 8, 20, 3); R(ctx, k.metal[0], 7, 9, 18, 1);
    // gran esfera con engranajes a la vista
    circ(ctx, O, 16, 18, 7); circ(ctx, k.metal[0], 16, 18, 6); circ(ctx, '#f4ecd8', 16, 18, 5);
    for (let a = 0; a < 12; a++) px(ctx, O, 16 + Math.cos((a / 12) * 6.283) * 4, 18 + Math.sin((a / 12) * 6.283) * 4);
    R(ctx, O, 15.5, 14, 1, 4); R(ctx, O, 16, 17.5, 3, 1);
    rueda(ctx, k, 11, 28, 2.5); rueda(ctx, k, 20, 29, 3);
    // aguja de cobre verdín
    ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(7, 9); ctx.lineTo(16, -2); ctx.lineTo(25, 9); ctx.fill();
    ctx.fillStyle = k.tejado[0]; ctx.beginPath(); ctx.moveTo(9, 8); ctx.lineTo(16, 0); ctx.lineTo(23, 8); ctx.fill();
    luzEter(ctx, 16, 4); puerta(ctx, k, 14, 31, 4, 3);
    return;
  },
  faro(ctx: Ctx) {
    const k = mat(5);
    suelo(ctx, 4, 37, 24);
    R(ctx, O, 4, 31, 24, 6); R(ctx, '#7a6e62', 5, 32, 22, 4); R(ctx, '#9a8e80', 5, 32, 22, 1);
    // torre a franjas que se estrecha
    ctx.fillStyle = O; ctx.beginPath(); ctx.moveTo(9, 32); ctx.lineTo(12, 9); ctx.lineTo(20, 9); ctx.lineTo(23, 32); ctx.fill();
    for (let y = 10; y < 32; y += 6) { const t = (y - 9) / 23, a = 12 - 3 * t, w = 8 + 6 * t; R(ctx, '#f4ecd8', a + 1, y, w - 2, 3); R(ctx, '#c83a2a', a + 1, y + 3, w - 2, 3); }
    R(ctx, O, 10, 7, 12, 3); R(ctx, k.metal[0], 11, 8, 10, 1);
    R(ctx, O, 12, 1, 8, 7); R(ctx, '#bff4ff', 13, 2, 6, 5); R(ctx, '#7fe0ff', 15, 3, 2, 3); R(ctx, O, 11, -1, 10, 2);
    R(ctx, 'rgba(160,240,255,0.35)', 0, 2, 12, 4); R(ctx, 'rgba(160,240,255,0.35)', 20, 2, 12, 4);
    puerta(ctx, k, 14, 26, 4, 6); farol(ctx, k, 11, 28);
    void ventana;
    return;
  },
} satisfies Partial<Record<TipoEd, Fachada>>;
