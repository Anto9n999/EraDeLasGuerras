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
