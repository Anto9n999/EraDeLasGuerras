/** v0.99.136: dibujos del harén: la sala (idílica, con plantas, ventanas al jardín y una fuente) y la corona de plata de la Reina. */
const lz = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; return { c, R: (col: string, x: number, y: number, ww: number, hh: number) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); } }; };
let sala: string | null = null, corona: string | null = null;

/** Fondo de la sala (320×150, se escala en píxel). */
export function fondoSala(): string {
  if (sala) return sala;
  const W = 320, H = 150, suelo = 96, { c, R } = lz(W, H);
  let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  // pared crema con zócalo
  R('#e8d8b8', 0, 0, W, suelo); for (let y = 0; y < suelo; y += 8) R('#dccaa6', 0, y, W, 1); for (let x = 0; x < W; x += 4) R('#e2d0ae', x, 0, 1, suelo);
  R('#b89868', 0, suelo - 10, W, 10); R('#c8a878', 0, suelo - 10, W, 2);
  // ventanas en arco al jardín
  for (const wx of [30, 130, 230]) {
    const ww = 60, top = 14, bot = suelo - 18;
    R('#8a6a42', wx - 3, top - 3, ww + 6, bot - top + 6);
    for (let y = top; y < bot; y++) {
      const t = (y - top) / (bot - top), cielo = `rgb(${Math.round(140 + 80 * t)},${Math.round(196 + 40 * t)},${Math.round(240 - 10 * t)})`;
      const arco = y < top + 18 ? Math.round(30 - Math.sqrt(Math.max(0, 900 - (top + 18 - y) ** 2 * 2.7))) : 0;
      R(cielo, wx + arco, y, ww - 2 * arco, 1);
    }
    R('#ffffff', wx + 10, top + 22, 12, 3); R('#ffffff', wx + 14, top + 20, 8, 2); R('#ffffff', wx + 38, top + 30, 10, 2); // nubes
    for (let x = 0; x < ww; x++) { const h = 8 + Math.round(Math.sin((x + wx) * 0.09) * 4 + Math.sin((x + wx) * 0.23) * 2); R('#6aa84a', wx + x, bot - h, 1, h); R('#4a8a3a', wx + x, bot - Math.max(2, h - 6), 1, Math.max(2, h - 6)); }
    for (let k = 0; k < 4; k++) { const tx = wx + 6 + k * 15; R('#3a6a2a', tx, bot - 20, 7, 10); R('#4a8a3a', tx + 1, bot - 22, 5, 3); R('#6a4a2a', tx + 3, bot - 10, 1, 3); }
    R('#8a6a42', wx + ww / 2 - 1, top + 4, 2, bot - top - 4); R('#8a6a42', wx, top + 34, ww, 2); // parteluz
    R('#c8a878', wx - 5, bot, ww + 10, 4); // alféizar
    for (let k = 0; k < 6; k++) { R(['#e85a7a', '#f2c230', '#ffffff', '#c86ae8'][k % 4], wx + 4 + k * 10, bot - 3, 3, 3); R('#3a7a2a', wx + 2 + k * 10, bot - 1, 7, 2); }
  }
  // columnas
  for (const cx of [8, 108, 208, 304]) { R('#f2e8d2', cx, 6, 10, suelo - 16); R('#d8c8a8', cx + 7, 6, 3, suelo - 16); R('#c8b088', cx - 2, 4, 14, 4); R('#c8b088', cx - 2, suelo - 12, 14, 3); }
  // enredadera que cuelga del techo
  R('#7a5a3a', 0, 0, W, 4);
  for (let x = 0; x < W; x += 3) { const l = 4 + Math.floor(rnd() * (x % 50 < 25 ? 22 : 8)); for (let y = 3; y < 3 + l; y += 2) { R(rnd() < 0.5 ? '#3a8a3a' : '#5aaa4a', x + (y % 4 === 0 ? 1 : 0), y, 2, 2); } if (rnd() < 0.15) R(['#e85a7a', '#ffffff', '#f2c230'][Math.floor(rnd() * 3)], x, 3 + l, 2, 2); }
  // suelo de baldosas con alfombra
  for (let y = suelo; y < H; y += 8) for (let x = 0; x < W; x += 16) { const imp = ((x / 16) + (y - suelo) / 8) % 2; R(imp ? '#c8885a' : '#b87a4e', x + ((y / 8) % 2) * 8, y, 16, 8); R('#00000018', x + ((y / 8) % 2) * 8, y + 7, 16, 1); }
  R('#8a2a3a', 20, suelo + 14, W - 40, 34); R('#a83a4a', 24, suelo + 17, W - 48, 28); R('#e8c84a', 24, suelo + 17, W - 48, 1); R('#e8c84a', 24, suelo + 44, W - 48, 1);
  for (let x = 30; x < W - 30; x += 12) R('#e8c84a', x, suelo + 30, 4, 2);
  R('#00000030', 0, suelo, W, 3);
  // fuente en el centro, al fondo
  const fx = W / 2; R('#9aa4b0', fx - 16, suelo - 4, 32, 8); R('#c0c8d2', fx - 16, suelo - 4, 32, 2); R('#6ab8e8', fx - 13, suelo - 2, 26, 3);
  R('#b0b8c4', fx - 2, suelo - 18, 4, 14); R('#c0c8d2', fx - 7, suelo - 18, 14, 3); R('#8ad0f8', fx - 1, suelo - 26, 2, 8); R('#8ad0f8', fx - 5, suelo - 22, 2, 4); R('#8ad0f8', fx + 3, suelo - 22, 2, 4);
  // macetas grandes a los lados
  const maceta = (x: number, alto: number, palma: boolean) => {
    R('#a85a32', x, suelo + 2 - 12, 16, 12); R('#c87a4a', x, suelo + 2 - 12, 16, 3); R('#8a4a2a', x + 2, suelo - 1, 12, 3);
    if (palma) { R('#6a4a2a', x + 7, suelo - 10 - alto, 2, alto); for (const [dx, dy] of [[-10, 0], [-6, -3], [0, -5], [5, -3], [9, 0]]) { for (let k = 0; k < 8; k++) R(k % 2 ? '#3a8a3a' : '#4aa04a', x + 8 + Math.round(dx * k / 8), suelo - 10 - alto + Math.round(dy * k / 8 + (k * k) / 10), 2, 2); } }
    else for (let k = 0; k < 26; k++) { const a = rnd() * Math.PI, r = 4 + rnd() * alto / 2; R(rnd() < 0.5 ? '#3a8a3a' : '#5aaa4a', x + 8 + Math.round(Math.cos(a) * r), suelo - 10 - Math.round(Math.sin(a) * r), 3, 2); if (k % 7 === 0) R('#e85a7a', x + 8 + Math.round(Math.cos(a) * r), suelo - 11 - Math.round(Math.sin(a) * r), 2, 2); }
  };
  maceta(-2, 40, true); maceta(W - 15, 40, true); maceta(96, 16, false); maceta(208, 16, false);
  // luz de las ventanas sobre el suelo
  for (const wx of [30, 130, 230]) { for (let y = suelo; y < H; y++) { const d = (y - suelo) * 0.4; R('rgba(255,240,200,0.10)', wx + d, y, 60, 1); } }
  sala = c.toDataURL(); return sala;
}
/** Corona de plata (24×14) para la Reina. */
export function coronaPlata(): string {
  if (corona) return corona;
  const { c, R } = lz(24, 14);
  const O = '#3a3e48', P = '#c8ccd6', L = '#f4f6fa', S = '#868c9a';
  R(O, 1, 7, 22, 7); R(P, 2, 8, 20, 5); R(L, 2, 8, 20, 1); R(S, 2, 12, 20, 1);
  for (const [x, h] of [[2, 5], [7, 3], [11, 7], [15, 3], [20, 5]] as [number, number][]) { R(O, x - 1, 7 - h - 1, 4, h + 1); R(P, x, 7 - h, 2, h); R(L, x, 7 - h, 1, h); R(L, x, 7 - h - 1, 2, 1); }
  R('#3a6ae8', 11, 9, 2, 2); R('#9ad0ff', 11, 9, 1, 1); R('#c83a5a', 5, 10, 2, 1); R('#c83a5a', 17, 10, 2, 1); R('#9ad0ff', 11, 1, 2, 1);
  corona = c.toDataURL(); return corona;
}
/** v0.99.257 (rehecho en v0.99.266, más detalle): el Dormitorio y el Comedor del harén (320×150, se escalan en píxel). */
let dormi: string | null = null, come: string | null = null;
const lz2 = (w: number, h: number) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
  const R = (col: string, x: number, y: number, ww: number, hh: number) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); };
  const P = (col: string, x: number, y: number) => R(col, x, y, 1, 1);
  const brillo = (x: number, y: number, r: number, col: string, a: number) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace('A', String(a))); gr.addColorStop(1, col.replace('A', '0')); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  return { c, g, R, P, brillo };
};
/** Lámpara de araña colgando del techo. */
function arana(R: (c: string, x: number, y: number, w: number, h: number) => void, brillo: (x: number, y: number, r: number, c: string, a: number) => void, x: number, largo: number) {
  R('#3a2a1a', x, 0, 1, largo); R('#c8a040', x - 12, largo, 25, 2); R('#e8c860', x - 12, largo, 25, 1); R('#a88030', x - 2, largo + 2, 5, 4);
  for (const dx of [-12, -6, 0, 6, 12]) { R('#f2ecd8', dx + x - 1, largo - 5, 2, 5); R('#ffc84a', dx + x - 1, largo - 8, 2, 3); R('#fff2a0', dx + x - 1, largo - 7, 1, 1); brillo(dx + x, largo - 7, 10, 'rgba(255,210,120,A)', 0.35); }
  for (const dx of [-9, -3, 3, 9]) { R('#d8e8f0', dx + x, largo + 3, 1, 3); }
}
export function fondoDormitorio(): string {
  if (dormi) return dormi;
  const W = 320, H = 150, suelo = 100, { c, R, P, brillo } = lz2(W, H);
  // pared: papel pintado de damasco granate con flores de lis doradas
  R('#5a1e32', 0, 0, W, suelo);
  for (let y = 4; y < suelo - 14; y += 12) for (let x = ((y / 12) % 2) * 8; x < W; x += 16) { P('#7a3048', x, y); R('#7a3048', x - 1, y + 1, 3, 1); P('#7a3048', x, y + 2); P('#a8804a', x, y + 1); }
  for (let x = 0; x < W; x += 4) R('rgba(0,0,0,0.06)', x, 0, 2, suelo);
  R('#3a2418', 0, suelo - 16, W, 16); for (let x = 2; x < W; x += 20) { R('#4a2e1e', x, suelo - 14, 18, 12); R('#5a3a24', x, suelo - 14, 18, 1); } // friso de madera
  R('#c8a040', 0, suelo - 17, W, 1); R('#2a1a10', 0, 0, W, 5); R('#c8a040', 0, 5, W, 1); // cornisa
  // ventanal con cortinas recogidas y noche estrellada
  const vx = 18, vy = 14, vw = 50, vh = 66;
  R('#2a1a10', vx - 3, vy - 3, vw + 6, vh + 6);
  for (let y = 0; y < vh; y++) R(`rgb(${14 + y / 3 | 0},${20 + y / 2 | 0},${52 + y | 0})`, vx, vy + y, vw, 1);
  for (const [a, b] of [[5, 6], [16, 14], [38, 9], [44, 30], [9, 40], [28, 24], [34, 50]]) P('#ffffff', vx + a, vy + b);
  brillo(vx + 36, vy + 14, 14, 'rgba(240,236,200,A)', 0.5); R('#f2ecc8', vx + 32, vy + 10, 8, 8); R('#d8d2b0', vx + 34, vy + 12, 2, 2); // luna
  R('#2a1a10', vx + vw / 2 - 1, vy, 2, vh); R('#2a1a10', vx, vy + 26, vw, 2);
  for (const lado of [0, 1]) { const x0 = lado ? vx + vw - 6 : vx - 10; for (let y = vy - 4; y < vy + vh + 4; y++) { const w = 16 - Math.round(Math.sin((y - vy) / 10) * 3) - (y > vy + 30 && y < vy + 38 ? 6 : 0); R(y % 4 < 2 ? '#8a1a3a' : '#a82a4a', lado ? x0 + 16 - w : x0, y, w, 1); } R('#e8c860', lado ? vx + vw + 2 : vx - 8, vy + 32, 8, 2); }
  R('#a82a4a', vx - 12, vy - 6, vw + 24, 6); for (let x = vx - 12; x < vx + vw + 12; x += 4) R('#e8c860', x, vy, 2, 2); // galería
  for (let y = vy + vh; y < suelo; y++) R('rgba(170,190,255,0.06)', vx + (y - vy - vh) * 0.4, y, vw, 1); // luz de luna
  // cuadros
  for (const [x, y, w, h, fondo] of [[94, 22, 22, 28, '#3a5a7a'], [262, 20, 30, 22, '#4a6a3a']] as [number, number, number, number, string][]) { R('#c8a040', x - 2, y - 2, w + 4, h + 4); R('#8a6a20', x - 1, y - 1, w + 2, h + 2); R(fondo, x, y, w, h); R('#e8d0a0', x + w / 2 - 3, y + h / 2 - 4, 6, 8); R(tonoOscuro(fondo), x, y + h - 6, w, 6); }
  // cama con dosel en el centro
  const bx = 120, bw = 100;
  for (const x of [bx - 6, bx + bw]) { R('#3a1e10', x, 8, 6, suelo + 28); R('#5a3018', x + 1, 8, 2, suelo + 28); R('#c8a040', x - 1, 8, 8, 2); R('#c8a040', x, 40, 6, 2); }
  R('#7a1a34', bx - 12, 4, bw + 24, 14); for (let x = bx - 12; x < bx + bw + 12; x += 6) R('#5a1024', x, 12, 3, 6); R('#e8c860', bx - 12, 16, bw + 24, 2); // dosel con flecos
  for (const lado of [0, 1]) for (let y = 18; y < suelo + 6; y++) { const w = 12 + Math.round(Math.sin(y / 7) * 2); R(y % 6 < 3 ? '#a82a4a' : '#8a1a3a', lado ? bx + bw + 6 - w + 6 : bx - 12, y, w, 1); }
  R('#4a2414', bx, 30, bw, 36); R('#6a3a1e', bx + 3, 33, bw - 6, 30); for (let x = bx + 10; x < bx + bw - 10; x += 16) R('#c8a040', x, 40, 8, 1); R('#c8a040', bx + bw / 2 - 6, 36, 12, 10); R('#e8c860', bx + bw / 2 - 4, 38, 8, 6); // cabecero con escudo
  R('#f4eef6', bx + 4, suelo - 30, bw - 8, 60); R('#ffffff', bx + 10, suelo - 38, 36, 14); R('#ffffff', bx + bw - 46, suelo - 38, 36, 14); R('#e0d8e8', bx + 10, suelo - 26, 36, 2); R('#e0d8e8', bx + bw - 46, suelo - 26, 36, 2);
  R('#a82a4a', bx + 2, suelo - 12, bw - 4, 42); R('#c84a6a', bx + 2, suelo - 12, bw - 4, 3); for (let y = suelo - 6; y < suelo + 28; y += 8) for (let x = bx + 8; x < bx + bw - 8; x += 12) { R('#e8c860', x, y, 2, 2); P('#e8c860', x + 1, y + 2); } // colcha
  for (let y = suelo - 12; y < suelo + 30; y += 2) { P('#e8c860', bx + 2, y); P('#e8c860', bx + bw - 3, y); }
  // mesillas con candelabros
  for (const mx of [bx - 40, bx + bw + 22]) { R('#3a1e10', mx, suelo - 10, 20, 26); R('#5a3018', mx, suelo - 10, 20, 3); R('#4a2414', mx + 3, suelo - 3, 14, 7); R('#c8a040', mx + 9, suelo - 1, 2, 2); R('#c8a040', mx + 7, suelo - 13, 6, 3); R('#f2ecd8', mx + 9, suelo - 22, 2, 9); R('#ffc84a', mx + 9, suelo - 26, 2, 4); R('#fff2a0', mx + 9, suelo - 25, 1, 2); brillo(mx + 10, suelo - 24, 26, 'rgba(255,200,110,A)', 0.3); }
  // suelo de tarima con alfombra persa
  for (let y = suelo; y < H; y += 5) { R(y % 10 ? '#5a3a22' : '#4e3220', 0, y, W, 5); for (let x = (y * 7) % 37; x < W; x += 37) R('#3a2414', x, y, 1, 5); }
  R('#1a2a4a', 14, suelo + 30, W - 28, 20); R('#2a3a6a', 17, suelo + 32, W - 34, 16); R('#c8a040', 17, suelo + 32, W - 34, 1); R('#c8a040', 17, suelo + 47, W - 34, 1);
  for (let x = 24; x < W - 24; x += 10) { R('#8a2a3a', x, suelo + 37, 4, 4); P('#e8c860', x + 1, suelo + 38); }
  // cuna de madera torneada con mantita rosa
  R('#8a5a2a', 262, suelo + 4, 40, 16); R('#a87038', 262, suelo + 4, 40, 2); for (let x = 264; x < 302; x += 4) R('#6a4018', x, suelo + 6, 1, 12); R('#f2c8d8', 265, suelo, 34, 6); R('#ffd8e8', 265, suelo, 34, 1); R('#6a4018', 262, suelo + 20, 3, 6); R('#6a4018', 299, suelo + 20, 3, 6);
  arana(R, brillo, 170, 18);
  for (let y = 0; y < H; y++) R(`rgba(10,0,20,${Math.max(0, (Math.abs(y - 60) - 40) / 400)})`, 0, y, W, 1); // viñeta
  dormi = c.toDataURL(); return dormi;
}
function tonoOscuro(h: string) { const n = parseInt(h.slice(1), 16); return `rgb(${(n >> 16) * 0.7 | 0},${((n >> 8) & 255) * 0.7 | 0},${(n & 255) * 0.7 | 0})`; }
export function fondoComedor(): string {
  if (come) return come;
  const W = 320, H = 150, suelo = 100, { c, R, P, brillo } = lz2(W, H);
  // pared: piedra arriba y boiserie de roble abajo
  R('#b89a6e', 0, 0, W, suelo);
  for (let y = 6; y < 60; y += 9) for (let x = ((y / 9) % 2) * 10 - 10; x < W; x += 20) { R('#a8885c', x, y, 19, 8); R('#c8aa7e', x, y, 19, 1); R('#8a6e48', x, y + 8, 20, 1); }
  R('#5a3a1e', 0, 60, W, suelo - 60); for (let x = 4; x < W; x += 26) { R('#4a2e16', x, 64, 22, suelo - 70); R('#6a4626', x, 64, 22, 1); R('#3a2210', x + 21, 64, 1, suelo - 70); }
  R('#c8a040', 0, 60, W, 2); R('#3a2210', 0, 0, W, 6); for (let x = 0; x < W; x += 40) { R('#4a2e16', x, 0, 10, 12); R('#5a3a1e', x + 1, 0, 2, 12); } // vigas
  // vidrieras en arco a los lados
  for (const vx of [26, 270]) {
    R('#3a2210', vx - 2, 10, 28, 46);
    for (let y = 0; y < 44; y++) { const arco = y < 12 ? Math.round(12 - Math.sqrt(144 - (12 - y) ** 2)) : 0; for (let x = arco; x < 24 - arco; x++) { const plomo = (x + y) % 6 === 0 || (x - y + 60) % 6 === 0; R(plomo ? '#2a1a10' : ['#5a7ab0', '#b0605a', '#d8b860', '#6a9a7a'][(((x + y) / 6 | 0) + ((x - y + 60) / 6 | 0)) % 4], vx + x, 11 + y, 1, 1); } }
    R('#3a2210', vx + 11, 11, 2, 44); R('#3a2210', vx, 30, 24, 2); brillo(vx + 12, 70, 30, 'rgba(255,230,170,A)', 0.18);
  }
  // estandartes del reino con un dragón dorado (nada de cruces)
  for (const tx of [70, 220]) {
    R('#c8a040', tx - 2, 12, 34, 3); R('#7a1424', tx, 15, 30, 44); R('#9a2034', tx + 2, 15, 26, 42); for (let k = 0; k < 5; k++) { R('#7a1424', tx + k * 6, 59, 6, 3 + (k % 2) * 2); }
    const D = '#e8c040', DS = '#a88020'; // corona real
    R(DS, tx + 7, 36, 16, 4); R(D, tx + 7, 35, 16, 3); for (const [dx, h] of [[7, 8], [13, 11], [19, 8]] as [number, number][]) { R(D, tx + dx, 35 - h, 4, h); R(D, tx + dx + 1, 34 - h, 2, 1); P('#ffffff', tx + dx + 1, 33 - h); }
    R(D, tx + 9, 30, 12, 5); P('#3a6ac8', tx + 10, 37); P('#c83a3a', tx + 14, 37); P('#3a9a5a', tx + 19, 37); R('#7a1424', tx + 11, 31, 2, 3); R('#7a1424', tx + 17, 31, 2, 3);
    for (let x = tx + 3; x < tx + 28; x += 4) P('#e8c040', x, 55);
  }
  // chimenea de piedra con arco y fuego
  const fx = 132, fw = 56;
  R('#6a5e52', fx - 6, 18, fw + 12, suelo - 18); for (let y = 20; y < suelo; y += 6) for (let x = fx - 6 + ((y / 6) % 2) * 5; x < fx + fw + 6; x += 10) { R('#7e7266', x, y, 9, 5); R('#8e8276', x, y, 9, 1); }
  R('#5a4e44', fx - 10, 16, fw + 20, 5); R('#8e8276', fx - 10, 16, fw + 20, 1); R('#c8a040', fx + fw / 2 - 6, 24, 12, 8); R('#e8c860', fx + fw / 2 - 4, 26, 8, 4); // repisa y escudo
  for (let y = 46; y < suelo; y++) { const a = y < 58 ? Math.round(12 - Math.sqrt(Math.max(0, 144 - (58 - y) ** 2))) : 0; R('#1a100a', fx + 6 + a, y, fw - 12 - 2 * a, 1); }
  brillo(fx + fw / 2, suelo - 8, 40, 'rgba(255,140,40,A)', 0.45);
  R('#5a3a1e', fx + 14, suelo - 4, 28, 3); R('#ff6a1a', fx + 16, suelo - 12, 24, 8); R('#ffa83a', fx + 19, suelo - 18, 18, 8); R('#ffd860', fx + 23, suelo - 22, 10, 7); R('#fff2b0', fx + 26, suelo - 18, 4, 4);
  // aparadores con vajilla
  for (const ax of [100, 196]) { R('#3a2210', ax, suelo - 34, 24, 34); R('#5a3a1e', ax + 2, suelo - 32, 20, 12); R('#5a3a1e', ax + 2, suelo - 16, 20, 14); for (let k = 0; k < 4; k++) { R('#e8e8f0', ax + 3 + k * 5, suelo - 30, 4, 4); P('#8aa8c8', ax + 4 + k * 5, suelo - 29); } R('#c8a040', ax + 11, suelo - 9, 2, 2); }
  arana(R, brillo, 80, 16); arana(R, brillo, 240, 16);
  // suelo de losas en damero y mesa larga con mantel, platos, copas y velas
  for (let y = suelo; y < H; y += 8) for (let x = 0; x < W; x += 16) R(((x / 16) + (y - suelo) / 8) % 2 ? '#8a7a68' : '#6a5a4a', x, y, 16, 8);
  R('#3a2210', 18, suelo + 10, W - 36, 8); R('#f4eedc', 14, suelo - 2, W - 28, 13); R('#e0d8c0', 14, suelo + 10, W - 28, 3); for (let x = 14; x < W - 14; x += 6) R('#c8a040', x, suelo + 12, 3, 1);
  R('#a82a3a', 14, suelo + 2, W - 28, 3); // camino de mesa
  for (let x = 28; x < W - 28; x += 24) { R('#ffffff', x, suelo + 5, 10, 3); R('#d8d8e0', x + 2, suelo + 6, 6, 1); R('#c8a040', x + 13, suelo - 3, 2, 7); R('#a82a3a', x + 12, suelo - 6, 4, 3); }
  for (const x of [70, 160, 250]) { R('#c8a040', x - 3, suelo - 2, 6, 2); R('#f2ecd8', x - 1, suelo - 12, 2, 10); R('#ffc84a', x - 1, suelo - 15, 2, 3); brillo(x, suelo - 14, 16, 'rgba(255,210,120,A)', 0.35); }
  R('#c8a040', 150, suelo - 9, 20, 7); R('#e85a3a', 153, suelo - 13, 5, 5); R('#f2c230', 158, suelo - 14, 5, 6); R('#7ac84a', 163, suelo - 12, 4, 4); // frutero
  for (const lx of [24, W - 30]) R('#3a2210', lx, suelo + 18, 6, H - suelo - 18);
  for (let y = 0; y < H; y++) R(`rgba(20,8,0,${Math.max(0, (Math.abs(y - 60) - 40) / 400)})`, 0, y, W, 1);
  come = c.toDataURL(); return come;
}
