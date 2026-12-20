/** v0.99.273: iconos de recursos y del panel a 32x32, con contorno, luz y sombra (antes 16x16 planos). */
type G = CanvasRenderingContext2D;
const N = 32;
function lienzo(f: (g: G, R: (c: string, x: number, y: number, w: number, h: number) => void) => void): string {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!;
  const R = (col: string, x: number, y: number, w: number, h: number) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  f(g, R);
  // contorno oscuro de 1 px alrededor de lo dibujado
  const im = g.getImageData(0, 0, N, N), d = im.data, out = g.createImageData(N, N), o = out.data;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const k = (y * N + x) * 4;
    if (d[k + 3] > 0) { o[k] = d[k]; o[k + 1] = d[k + 1]; o[k + 2] = d[k + 2]; o[k + 3] = 255; continue; }
    const vec = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < N && Y < N && d[(Y * N + X) * 4 + 3] > 0; });
    if (vec) { o[k] = 34; o[k + 1] = 22; o[k + 2] = 14; o[k + 3] = 255; }
  }
  g.putImageData(out, 0, 0);
  return c.toDataURL();
}
const circulo = (R: (c: string, x: number, y: number, w: number, h: number) => void, cx: number, cy: number, r: number, c: string) => { for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); R(c, cx - w, cy + y, w * 2, 1); } };
const DIB: Record<string, (g: G, R: (c: string, x: number, y: number, w: number, h: number) => void) => void> = {
  comida: (_g, R) => { // pan y manzana
    for (let y = 0; y < 12; y++) { const w = Math.round(Math.sqrt(1 - ((y - 6) / 6.5) ** 2) * 12); R(y < 4 ? '#e0a050' : '#c8803a', 13 - w, 12 + y, w * 2, 1); } R('#f0c070', 5, 13, 9, 2); for (const x of [6, 11, 16]) R('#9a5a22', x, 14, 3, 1);
    circulo(R, 23, 21, 7, '#b81e22'); circulo(R, 22, 20, 6, '#d8322e'); R('#f08a7a', 19, 17, 3, 2); R('#5a3a1a', 23, 12, 2, 4); R('#4a9a3a', 25, 11, 4, 3); },
  madera: (_g, R) => { for (const [y, l] of [[18, 0], [8, 3]] as [number, number][]) { R('#7a4a22', 2 + l, y, 24, 9); R('#9a6232', 2 + l, y, 24, 3); R('#5a3414', 2 + l, y + 7, 24, 2); circulo(R, 26 + l, y + 4, 4, '#d8a868'); circulo(R, 26 + l, y + 4, 2, '#b8844a'); R('#8a5428', 26 + l, y + 4, 1, 1); R('#5a3414', 8 + l, y + 3, 6, 1); R('#5a3414', 15 + l, y + 5, 5, 1); } },
  piedra: (_g, R) => { R('#6a6a72', 3, 17, 13, 11); R('#9a9aa2', 3, 17, 13, 3); R('#7a7a82', 17, 19, 12, 9); R('#a8a8b0', 17, 19, 12, 3); R('#8a8a92', 9, 6, 14, 11); R('#b8b8c0', 9, 6, 14, 3); R('#5a5a62', 9, 15, 14, 2); R('#c8c8d0', 11, 8, 3, 1); R('#5a5a62', 6, 23, 4, 1); R('#5a5a62', 21, 24, 4, 1); },
  hierro: (_g, R) => { for (const [x, y] of [[3, 18], [15, 18], [9, 8]]) { R('#4a5468', x, y + 2, 14, 8); R('#7a88a8', x + 2, y, 12, 4); R('#c8d4f0', x + 3, y, 8, 1); R('#2a3448', x, y + 9, 14, 1); R('#9aa8c8', x + 3, y + 4, 2, 2); } },
  carbon: (_g, R) => { circulo(R, 11, 20, 8, '#2a2a2e'); circulo(R, 21, 21, 7, '#1e1e22'); circulo(R, 16, 12, 7, '#323236'); R('#5a5a66', 13, 8, 3, 2); R('#4a4a56', 8, 16, 2, 2); R('#5a5a66', 20, 17, 2, 1); R('#e8602a', 18, 24, 2, 1); },
  cobre: (_g, R) => { circulo(R, 16, 18, 11, '#9a4a1e'); circulo(R, 16, 17, 10, '#c8682e'); circulo(R, 13, 14, 5, '#e8904a'); R('#f8b878', 11, 11, 3, 2); R('#3a8a6a', 20, 22, 3, 2); R('#3a8a6a', 9, 21, 2, 2); },
  laton: (_g, R) => { for (let a = 0; a < 8; a++) { const x = 16 + Math.round(Math.cos(a * Math.PI / 4) * 11), y = 16 + Math.round(Math.sin(a * Math.PI / 4) * 11); R('#a87a2a', x - 3, y - 3, 6, 6); } circulo(R, 16, 16, 10, '#c8963a'); circulo(R, 16, 15, 8, '#e8b850'); circulo(R, 16, 16, 4, '#6a4a1a'); R('#f8e090', 11, 9, 4, 2); },
  acero: (_g, R) => { R('#6a7480', 4, 5, 24, 5); R('#a8b4c0', 4, 5, 24, 2); R('#6a7480', 13, 10, 6, 13); R('#98a4b0', 13, 10, 2, 13); R('#6a7480', 4, 23, 24, 5); R('#a8b4c0', 4, 23, 24, 2); R('#3a4450', 4, 27, 24, 1); },
  eter: (_g, R) => { for (let y = 0; y < 26; y++) { const w = Math.round(9 - Math.abs(y - 11) * 0.75); if (w > 0) { R('#6a3ac8', 16 - w, 3 + y, w * 2, 1); R('#a87aff', 16 - w + 1, 3 + y, w, 1); } } R('#e8d8ff', 13, 7, 2, 7); R('#ffffff', 13, 8, 1, 3); R('#8a5ae8', 16, 3, 1, 26); },
  oro: (_g, R) => { // v0.99.332: monedas redondas (una pila y una moneda grande de frente con su sello), antes parecían ladrillos
    for (let k = 0; k < 5; k++) { const y = 24 - k * 3; R('#8a5a10', 3, y + 2, 12, 2); R('#d89a20', 3, y, 12, 2); R('#f8d860', 4, y, 4, 1); R('#6a4208', 3, y + 3, 12, 1); }
    R('#f8d860', 4, 9, 10, 2); R('#ffeea0', 5, 9, 4, 1);
    circulo(R, 20, 19, 10, '#8a5a10'); circulo(R, 20, 18, 10, '#c8901c'); circulo(R, 20, 18, 8, '#f0c030'); circulo(R, 20, 18, 6, '#d8a020');
    R('#f8e070', 18, 13, 4, 2); R('#f8e070', 17, 15, 2, 6); R('#f8e070', 21, 15, 2, 6); R('#f8e070', 18, 21, 4, 2); // la O del sello
    R('#fff4c0', 14, 11, 3, 2); R('#fff4c0', 13, 13, 2, 2); },
  gente: (_g, R) => { circulo(R, 11, 9, 5, '#e8b890'); R('#5a3a1a', 6, 4, 10, 3); R('#3a2a1a', 9, 9, 1, 1); R('#3a2a1a', 13, 9, 1, 1); R('#a82a2a', 4, 15, 14, 12); R('#c84a3a', 5, 15, 4, 12); circulo(R, 23, 12, 4, '#d8a878'); R('#3a2a1a', 19, 8, 8, 2); R('#2a4a8a', 18, 17, 11, 10); R('#4a6aaa', 19, 17, 3, 10); },
  casa: (_g, R) => { for (let y = 0; y < 11; y++) R(y < 2 ? '#c8483a' : '#a8382a', 15 - y * 1.3, 3 + y, 3 + y * 2.6, 1); R('#e8dcb8', 5, 14, 22, 14); R('#c8bc98', 5, 25, 22, 3); R('#6a4a2a', 14, 19, 5, 9); R('#e8c84a', 17, 23, 1, 1); R('#5a8ac8', 7, 17, 5, 4); R('#5a8ac8', 21, 17, 5, 4); R('#a8382a', 22, 4, 3, 6); },
  paciencia: (_g, R) => { R('#c8963a', 7, 3, 18, 3); R('#c8963a', 7, 26, 18, 3); for (let y = 0; y < 10; y++) { const w = 8 - Math.round(y * 0.75); R('#d8f0ff', 16 - w, 6 + y, w * 2, 1); R('#d8f0ff', 16 - w, 25 - y, w * 2, 1); } R('#e8c058', 12, 20, 8, 5); R('#e8c058', 15, 14, 2, 6); R('#e8c058', 13, 8, 6, 2); },
};
export function crearIconosRecursos(): Record<string, string> { return Object.fromEntries(Object.entries(DIB).map(([k, f]) => [k, lienzo(f)])); }
