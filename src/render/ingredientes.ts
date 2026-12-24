// Dibujos de 32×32 de los ingredientes de la mochila (flores, setas, frutas, carne, trofeos…), para verlos GRANDES en su casilla.
// Cada dibujo es una lista de piezas con volumen: la luz viene de arriba a la izquierda, cada pieza lleva cinco tonos de su color
// y un filo oscuro donde pisa a otra; al final, contorno oscuro de un píxel. Función pura (sin canvas), con test.
type RGB = [number, number, number];
export const LADO = 32;
const rgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const mez = (a: RGB, b: RGB, k: number): RGB => a.map((v, i) => Math.round(v + (b[i] - v) * k)) as RGB;
const CONTORNO: RGB = [34, 22, 14], SOMBRA: RGB = [38, 16, 48], LUZ: RGB = [255, 246, 200];
/** cinco tonos, de sombra (tira a morado) a brillo (tira a amarillo) */
const tonos = (h: string) => { const c = rgb(h); return [mez(c, SOMBRA, 0.58), mez(c, SOMBRA, 0.3), c, mez(c, LUZ, 0.32), mez(c, LUZ, 0.68)]; };

class Dibujo {
  p: (RGB | null)[] = Array(LADO * LADO).fill(null);
  /** pinta una pieza (sin tocar el borde del cuadro, que es para el contorno): `f` dice si el píxel es suyo y cuánta luz le da (0–1) */
  pieza(color: string, f: (x: number, y: number) => number | null, filo = true) {
    const t = tonos(color), m = new Map<number, number>();
    for (let y = 1; y < LADO - 1; y++) for (let x = 1; x < LADO - 1; x++) { const l = f(x + 0.5, y + 0.5); if (l !== null) m.set(y * LADO + x, l); }
    for (const [i, l] of m) {
      const x = i % LADO, borde = filo && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const q = i + a + b * LADO; return x + a >= 0 && x + a < LADO && !m.has(q) && !!this.p[q]; });
      this.p[i] = borde ? t[0] : t[l < 0.2 ? 0 : l < 0.42 ? 1 : l < 0.72 ? 2 : l < 0.93 ? 3 : 4];
    }
    return this;
  }
  /** bola u óvalo (girado `g` grados) */
  o(cx: number, cy: number, rx: number, ry: number, color: string, g = 0, filo = true) {
    const c = Math.cos((g * Math.PI) / 180), s = Math.sin((g * Math.PI) / 180);
    return this.pieza(color, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry, r = u * u + v * v; if (r > 1) return null;
      const nx = (u * c) - (v * s), ny = (u * s) + (v * c); return 0.12 + 0.88 * Math.max(0, -0.45 * nx - 0.6 * ny + 0.66 * Math.sqrt(1 - r));
    }, filo);
  }
  /** palo de (x0,y0) a (x1,y1), de grueso `a` a `b` */
  l(x0: number, y0: number, x1: number, y1: number, a: number, color: string, b = a, filo = true) {
    const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1, L = Math.sqrt(q);
    return this.pieza(color, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / q)), w = (a + (b - a) * t) / 2, ex = x - x0 - dx * t, ey = y - y0 - dy * t, d = Math.hypot(ex, ey); if (d > w) return null;
      const n = ((x - x0) * dy - (y - y0) * dx) / L / (w || 1), lado = (dy - dx) >= 0 ? -n : n; return 0.55 + 0.4 * lado;
    }, filo);
  }
  /** polígono plano: claro por arriba-izquierda, oscuro por abajo-derecha */
  g(pts: [number, number][], color: string, luz = 0.55, filo = true) {
    const ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]), a = Math.min(...ys), h = Math.max(...ys) - a || 1, b = Math.min(...xs), w = Math.max(...xs) - b || 1;
    return this.pieza(color, (x, y) => {
      let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d; }
      return d ? luz + 0.5 * (0.5 - (y - a) / h) + 0.25 * (0.5 - (x - b) / w) : null;
    }, filo);
  }
  /** puntos sueltos de un color exacto */
  d(color: string, ...pts: [number, number][]) { for (const [x, y] of pts) if (x > 0 && x < LADO - 1 && y > 0 && y < LADO - 1) this.p[y * LADO + x] = rgb(color); return this; }
  /** hoja apuntada de (x,y) hacia `ang` grados */
  hoja(x: number, y: number, ang: number, largo: number, ancho: number, color = '#4f9a3a') {
    const c = Math.cos((ang * Math.PI) / 180), s = Math.sin((ang * Math.PI) / 180), P = (u: number, v: number): [number, number] => [x + c * u - s * v, y + s * u + c * v];
    this.g([P(0, 0), P(largo * 0.3, -ancho / 2), P(largo * 0.65, -ancho / 2.6), P(largo, 0), P(largo * 0.65, ancho / 2.6), P(largo * 0.3, ancho / 2)], color);
    const v = rgb(color), o = '#' + mez(v, SOMBRA, 0.35).map((n) => n.toString(16).padStart(2, '0')).join('');
    for (let u = 1.5; u < largo - 1.5; u += 0.7) { const [a, b] = P(u, 0); this.d(o, [Math.floor(a), Math.floor(b)]); }
    return this;
  }
  /** corola de `n` pétalos */
  petalos(cx: number, cy: number, n: number, r: number, rx: number, ry: number, color: string, giro = 0) {
    const orden = Array.from({ length: n }, (_, i) => giro + (i * 360) / n).sort((a, b) => Math.sin((b * Math.PI) / 180) - Math.sin((a * Math.PI) / 180)).reverse();
    for (const a of orden) this.o(cx + Math.cos((a * Math.PI) / 180) * r, cy + Math.sin((a * Math.PI) / 180) * r, rx, ry, color, a);
    return this;
  }
  fin() {
    const lleno = (x: number, y: number) => x >= 0 && y >= 0 && x < LADO && y < LADO && !!this.p[y * LADO + x];
    return this.p.map((c, i) => { const x = i % LADO, y = (i / LADO) | 0; return c ?? (lleno(x - 1, y) || lleno(x + 1, y) || lleno(x, y - 1) || lleno(x, y + 1) ? CONTORNO : null); });
  }
}
type D = Dibujo;
const TALLO = '#4a8a34';
const flor = (d: D, petalo: string, centro: string, n = 6, r = 5.5, rx = 4.6, ry = 3.2) => d.l(16, 16, 17, 30, 2.4, TALLO).hoja(17, 26, -28, 10, 6).hoja(16, 28, -155, 9, 6).petalos(16, 11, n, r, rx, ry, petalo, 30).o(16, 11, 3.2, 3.2, centro);
const seta = (d: D, som: string, pie: string, motas: string | null, brillo = false) => {
  d.o(23.5, 25, 2.6, 5, pie).o(24, 20.5, 5, 3.8, som).o(14, 23, 4.2, 7.6, pie).pieza(som, (x, y) => { const u = (x - 14) / 11.5, v = (y - 15.5) / 11; if (u * u + v * v > 1 || y > 18) return null; return 0.12 + 0.88 * Math.max(0, -0.45 * u - 0.6 * v + 0.62 * Math.sqrt(1 - u * u - v * v)); });
  if (motas) d.o(9, 11.5, 2, 1.8, motas).o(15.5, 8, 1.9, 1.5, motas).o(20, 13, 2, 1.8, motas).o(13, 15, 1.4, 1.3, motas).o(23, 19.5, 1.2, 1, motas);
  if (brillo) d.d('#ffffff', [4, 5], [27, 11], [22, 4], [7, 25]).d('#bff8ff', [3, 5], [5, 5], [4, 4], [4, 6], [26, 11], [28, 11], [27, 10], [27, 12]);
  return d;
};
const bayas = (d: D, col: string, hoja = '#4f9a3a') => d.l(16, 3, 17, 13, 1.8, '#7a5230').hoja(16, 6, 20, 12, 7, hoja).hoja(16, 7, 165, 12, 7, hoja).o(10, 17, 5.6, 5.6, col).o(22, 17, 5.6, 5.6, col).o(16, 23.5, 6, 6, col).d('#ffffff', [8, 14], [20, 14], [14, 20]);
const fruta = (d: D, col: string, hoja = true) => { d.l(16, 9, 18, 3, 2, '#7a5230'); if (hoja) d.hoja(18, 6, -12, 10, 6); return d; };

const DIB: Record<string, (d: D) => unknown> = {
  hierba_curativa: (d) => d.l(16, 30, 16, 8, 2, TALLO).hoja(16, 27, -30, 13, 7, '#58a83e').hoja(16, 27, -150, 13, 7, '#58a83e').hoja(16, 20, -38, 12, 7, '#62b846').hoja(16, 20, -142, 12, 7, '#62b846').hoja(16, 14, -90, 12, 7, '#78cc54'),
  flor_blanca: (d) => flor(d, '#efe9da', '#f0b428', 8, 6, 4.2, 2.4),
  amapola: (d) => flor(d, '#d8362a', '#3a2030', 4, 4.8, 5.6, 5.4).d('#f0d060', [14, 9], [17, 9], [15, 13], [18, 12]),
  lavanda: (d) => { for (const [x, y, a] of [[9, 5, 12], [23, 5, 20], [16, 2, 16]]) { d.l(x, y + 8, a, 30, 1.6, TALLO); for (let i = 0; i < 5; i++) d.o(x + (a - x) * i * 0.13 - 1.6, y + 1 + i * 2.7, 2.2, 1.9, '#9a68d8').o(x + (a - x) * i * 0.13 + 1.8, y + 2 + i * 2.7, 2.2, 1.9, '#8250c0'); } return d.l(11, 24, 21, 24, 2.6, '#d8b070'); },
  flor_sol: (d) => d.l(16, 16, 17, 30, 2.8, TALLO).hoja(17, 26, -25, 12, 8).hoja(16, 28, -155, 11, 7).petalos(16, 12, 12, 7.5, 4, 2.2, '#f2b81e').o(16, 12, 5.4, 5.4, '#7a4420').d('#b8743a', [14, 10], [17, 10], [15, 12], [18, 13], [13, 13], [16, 15]),
  flor_luna: (d) => flor(d, '#b8c8f8', '#fdf6d0', 5, 5.6, 5, 3.6).d('#ffffff', [5, 4], [27, 7], [26, 18], [6, 19]),
  flor_fuego: (d) => d.l(16, 18, 16, 30, 2.4, '#7a4a24').hoja(16, 27, -30, 10, 6, '#8a6a2a').hoja(16, 28, -150, 10, 6, '#8a6a2a').g([[16, 1], [20, 8], [24, 5], [26, 14], [22, 21], [10, 21], [6, 14], [8, 6], [12, 9]], '#e0481e').g([[16, 7], [19, 12], [22, 12], [21, 18], [16, 21], [11, 18], [10, 12], [13, 12]], '#f79a28').g([[16, 12], [18, 16], [16, 20], [14, 16]], '#fff0a0', 0.7),
  flor_hielo: (d) => { d.l(16, 16, 16, 30, 2.2, '#4a8a9a').hoja(16, 27, -30, 9, 5, '#5aa8b0').hoja(16, 28, -150, 9, 5, '#5aa8b0'); for (let i = 0; i < 6; i++) d.hoja(16, 12, i * 60 - 90, 11, 6, i % 2 ? '#8ad0f0' : '#b0e6fa'); return d.o(16, 12, 2.6, 2.6, '#f4fcff'); },
  orquidea: (d) => d.l(16, 16, 20, 30, 2, TALLO).hoja(19, 29, -160, 13, 6).o(16, 5, 3.6, 4.4, '#e6a8e0').o(9.5, 17, 3.4, 4.6, '#e6a8e0', 40).o(22.5, 17, 3.4, 4.6, '#e6a8e0', -40).o(8.5, 10, 6, 4.6, '#d678cc', 12).o(23.5, 10, 6, 4.6, '#d678cc', -12).o(16, 15, 3.2, 4.4, '#a82a80').o(16, 11, 1.8, 1.8, '#f8e070'),
  loto: (d) => { d.o(16, 26, 14, 4.2, '#3a8a5a'); for (const [a, c] of [[-160, '#e88ab8'], [-20, '#e88ab8'], [-135, '#f0a0c8'], [-45, '#f0a0c8'], [-112, '#f6bcd8'], [-68, '#f6bcd8'], [-90, '#fcd6e8']] as [number, string][]) d.hoja(16, 25, a, a === -90 ? 21 : 17, 9, c); return d.o(16, 23, 3, 2, '#f6d458'); },
  seta_roja: (d) => seta(d, '#d23224', '#ecdfc0', '#f8f0e0'),
  seta_luminosa: (d) => seta(d, '#38c0d8', '#c8ecec', '#d8ffff', true),
  baya_azul: (d) => bayas(d, '#4a62c8'),
  baya_roja: (d) => bayas(d, '#d62e3c'),
  ginseng: (d) => d.hoja(15, 8, -60, 9, 5).hoja(15, 8, -120, 9, 5).hoja(15, 8, -20, 10, 5).l(15, 11, 16, 20, 9, '#d8a860', 7).l(14, 19, 8, 29, 5, '#d09c54', 1.4).l(17, 19, 22, 30, 5, '#d09c54', 1.4).l(12, 14, 5, 19, 3, '#d8a860', 1).l(19, 13, 26, 18, 3, '#d8a860', 1).d('#9a6a30', [13, 12], [14, 12], [16, 15], [17, 15], [14, 18], [15, 18]),
  aloe: (d) => { for (const [a, l] of [[-165, 12], [-15, 12], [-145, 17], [-35, 17], [-118, 21], [-62, 21], [-90, 24]]) d.hoja(16, 27, a, l, 7, '#58b078'); return d.o(16, 27, 5, 3, '#3a8a58'); },
  cardo: (d) => d.l(16, 18, 16, 30, 2.4, TALLO).hoja(16, 28, -25, 12, 6, '#5a8a5a').hoja(16, 27, -155, 12, 6, '#5a8a5a').g([[8, 2], [11, 7], [13, 1], [16, 6], [19, 1], [21, 7], [24, 2], [23, 13], [9, 13]], '#b04ac0').o(16, 15.5, 6.5, 5.6, '#5f9a4a').d('#c8e0a0', [12, 14], [15, 16], [18, 14], [14, 18], [19, 17], [16, 12]),
  junco: (d) => d.l(9, 8, 13, 30, 1.8, TALLO).l(16, 5, 16, 30, 1.8, TALLO).l(24, 9, 19, 30, 1.8, TALLO).l(9, 6, 10.4, 14, 4.4, '#8a5426').l(16, 3, 16, 12, 4.8, '#9a6030').l(24, 8, 22.4, 16, 4.4, '#8a5426').hoja(15, 30, -118, 20, 4, '#68a84a').hoja(17, 30, -58, 18, 4, '#68a84a'),
  trigo: (d) => { for (const [x, y, b] of [[8, 5, 13], [24, 5, 19], [16, 2, 16]]) { d.l(x, y + 5, b, 30, 1.7, '#c8962e'); for (let i = 0; i < 4; i++) d.o(x + (b - x) * i * 0.13 - 2, y + 3 + i * 3, 2.2, 1.7, '#ecc24a', 50).o(x + (b - x) * i * 0.13 + 2, y + 3 + i * 3, 2.2, 1.7, '#e0ac34', -50); d.o(x, y + 1, 1.5, 2.4, '#f4d468'); } return d.l(11, 25, 21, 25, 3, '#a83a20'); },
  calabaza: (d) => d.l(16, 9, 18, 3, 3.4, '#5a8a34').hoja(17, 7, 5, 11, 7).o(7.5, 19, 5.6, 8.6, '#d8701e').o(24.5, 19, 5.6, 8.6, '#d8701e').o(11.5, 19, 5.6, 10, '#ea842a').o(20.5, 19, 5.6, 10, '#ea842a').o(16, 19, 5, 10.6, '#f6983c'),
  manzana: (d) => fruta(d, '').o(11.5, 18, 8, 10.4, '#d42c28').o(20.5, 18, 8, 10.4, '#d42c28').o(16, 19, 9, 9.6, '#dc342c', 0, false).l(16, 11, 18, 4, 2, '#7a5230').d('#ffffff', [9, 13], [10, 12], [9, 14]),
  naranja: (d) => fruta(d, '').o(16, 18.5, 11.5, 11, '#f08a1e').d('#c8641a', [13, 23], [18, 25], [21, 20], [16, 21], [10, 20], [23, 16]).d('#ffffff', [11, 13], [12, 12]).o(16, 9, 2, 1.2, TALLO),
  aceituna: (d) => d.l(3, 6, 27, 9, 1.8, '#7a5230').hoja(8, 6, -20, 12, 5, '#7a9a4a').hoja(22, 8, 40, 11, 5, '#7a9a4a').hoja(18, 7, -30, 11, 5, '#8aac54').o(10, 19, 5.4, 7.4, '#6a8a2a', 12).o(20, 22, 5.4, 7.4, '#54702a', -10).d('#f0f8c0', [8, 15], [18, 18]),
  castana: (d) => d.o(21, 19, 9, 8.6, '#7a3c1a').o(12, 19, 10, 10, '#96501f').g([[5, 23], [19, 23], [17, 28], [8, 28]], '#dcb880').l(12, 10, 12, 6, 2.4, '#dcb880', 1).d('#ffe0b0', [8, 14], [9, 13], [8, 15]),
  coco: (d) => { d.o(13, 14, 11, 11, '#7a4c28').d('#a87848', [8, 9], [12, 7], [16, 10], [9, 14], [6, 17], [14, 13]); return d.o(21, 22, 9.6, 8, '#6a3e20').o(21, 21, 8, 5.8, '#f8f4e8').o(21, 21.5, 5, 3.2, '#d0dcd8'); },
  platano: (d) => { for (const [ox, oy, c] of [[4, 1, '#e0b420'], [0, 0, '#f4cc30']] as [number, number, string][]) { const P = [[7, 5], [7, 12], [10, 19], [16, 24], [25, 26]].map(([x, y]) => [x + ox, y + oy - (ox ? 3 : 0)]); d.pieza(c, (x, y) => { let m = 9, l = 0.5; for (let i = 0; i < 4; i++) { const [a, b] = P[i], [e, f] = P[i + 1], q = (e - a) ** 2 + (f - b) ** 2; for (let k = 0; k <= 1; k += 0.05) { const px = a + (e - a) * k, py = b + (f - b) * k, D = Math.hypot(x - px, y - py) - (2.2 + 2 * Math.sin(((i + k) / 4) * Math.PI)); if (D < m) { m = D; l = 0.6 + ((py - y) * -1 + (x - px)) * 0.11 * (q ? 1 : 0); } } } return m <= 0 ? l : null; }); } return d.l(7, 5, 9, 2, 3, '#7a5a24').o(25.5, 26, 1.3, 1.6, '#5a3a18'); },
  uva: (d) => { d.l(16, 8, 18, 2, 2, '#7a5230').hoja(17, 6, 10, 12, 8).hoja(16, 7, 170, 11, 8); for (const [y, l] of [[11, [8, 13.5, 19, 24]], [16, [10.5, 16, 21.5]], [21, [13, 18.7]], [26, [16]]] as [number, number[]][]) for (const x of l) d.o(x, y, 3.6, 3.6, '#7a3aa0'); return d; },
  miel: (d) => d.o(16, 20, 10.5, 10, '#eca01c').g([[8, 9], [24, 9], [24, 13], [8, 13]], '#eca01c').l(8, 8, 24, 8, 4, '#d8b070').l(16, 10, 16, 10, 1, '#d8b070').g([[9, 17], [23, 17], [23, 25], [9, 25]], '#f6ecd0').o(16, 21, 2.8, 2, '#e8a820').d('#3a2416', [15, 20], [17, 20], [15, 21], [17, 21], [16, 22]).d('#fff4c0', [7, 16], [7, 17], [8, 14]),
  seta_comestible: (d) => seta(d, '#b07840', '#f0e4c8', null).d('#d8a868', [9, 10], [10, 9], [11, 9]),
  trufa: (d) => { d.o(15, 18, 11, 9.6, '#5a4030').o(21, 13, 6, 5.4, '#664a38').o(9, 14, 5, 4.6, '#664a38'); for (const [x, y] of [[8, 13], [12, 16], [17, 12], [21, 15], [10, 21], [15, 20], [20, 21], [14, 25], [22, 11]] as [number, number][]) d.d('#8a6a50', [x, y], [x + 1, y]).d('#30201a', [x, y + 1], [x + 1, y + 1]); return d; },
  seta_venenosa: (d) => seta(d, '#7a9a34', '#d8d8b0', '#4a5a20'),
  seta_magica: (d) => seta(d, '#8a44d0', '#dcc8f0', '#f08af0', true),
  carne: (d) => d.l(20, 21, 28, 29, 4, '#f0e6cc').o(27, 30, 2.2, 1.8, '#f0e6cc').o(30, 27, 1.8, 2.2, '#f0e6cc').o(13, 14, 11.4, 9.6, '#b8402c', 40).o(11.5, 12.5, 7, 5.6, '#d8604a', 40).o(10.5, 11.5, 2.6, 2, '#f6dcb8', 40),
  huevo: (d) => d.o(22, 19, 7, 9, '#dcc09a', 14).o(12, 17.5, 8.4, 11, '#f4e6cc', -8).d('#c89a6a', [12, 20], [15, 15], [9, 22], [16, 24]),
  leche: (d) => d.o(16, 20, 9.5, 10, '#f2f2ee').g([[11, 5], [21, 5], [21, 14], [11, 14]], '#f2f2ee').l(11, 5, 21, 5, 4, '#a8b0b8').l(8, 14, 24, 14, 1.8, '#a8b0b8').l(23, 9, 27, 17, 2, '#8a949e').l(27, 17, 24, 23, 2, '#8a949e').d('#5a8ad0', [13, 20], [14, 21], [15, 21], [16, 20], [17, 19], [18, 20]),
  lana: (d) => { for (const [x, y, r] of [[8, 13, 5.5], [24, 13, 5.5], [16, 9, 6.6], [7, 21, 5.4], [25, 21, 5.4], [11, 25, 5.4], [21, 25, 5.4], [16, 18, 8]]) d.o(x, y, r, r * 0.92, '#ece4d4'); return d.d('#b8a894', [14, 17], [15, 16], [16, 16], [17, 17], [17, 18], [16, 19], [9, 12], [10, 11], [22, 22], [23, 21], [9, 23], [10, 24]); },
  cuero: (d) => d.g([[5, 3], [10, 6], [16, 4], [22, 6], [27, 3], [29, 8], [25, 13], [26, 20], [29, 26], [25, 29], [20, 26], [16, 28], [12, 26], [7, 29], [3, 26], [6, 20], [7, 13], [3, 8]], '#a8683a').g([[11, 10], [21, 10], [21, 21], [16, 23], [11, 21]], '#c08450', 0.55, false).d('#7a4422', [13, 13], [14, 13], [18, 17], [19, 17], [14, 19], [15, 19]),
  plumas: (d) => d.hoja(9, 29, -72, 27, 9, '#8a9ab0').hoja(12, 30, -46, 27, 9, '#ece8dc').d('#5a4a3a', [8, 30], [9, 30], [11, 30], [12, 30]).d('#b8b0a0', [22, 12], [20, 13], [18, 19], [24, 14]),
  pescado: (d) => d.g([[23, 16], [31, 8], [29, 16], [31, 24]], '#4a82b0').g([[11, 10], [17, 4], [21, 11]], '#4a82b0').o(13.5, 16, 12, 7, '#6aa8cc').o(12.5, 19.5, 8.5, 3, '#dcecec', 0, false).l(10, 11, 10, 20, 1, '#3a6a90').d('#ffffff', [5, 14], [6, 14], [5, 15]).d('#1a1a24', [6, 15]).d('#3a6a90', [14, 14], [17, 13], [20, 15], [16, 17], [19, 17]),
  colmillo: (d) => { const f = (ox: number, c: string) => d.pieza(c, (x, y) => { const t = (y - 5) / 25; if (t < 0 || t > 1) return null; const cx = 9 + ox + 9 * t * t * 0.9, w = 5.4 * (1 - t) + 0.6; const u = (x - cx) / w; return Math.abs(u) > 1 ? null : 0.62 - 0.42 * u - 0.1 * t; }); f(12, '#dccfa8'); f(1, '#f2e8c8'); return d.l(4, 6, 27, 6, 5, '#8a4a34'); },
  cuerno: (d) => { d.l(15, 30, 13, 18, 4, '#c8a06a', 3.4).l(13, 18, 8, 8, 3.4, '#c8a06a', 2.6).l(8, 8, 11, 2, 2.6, '#d8b480', 1.2).l(9, 11, 3, 6, 2.4, '#d8b480', 1.2).l(13, 19, 22, 13, 3.2, '#c8a06a', 2.6).l(22, 13, 24, 4, 2.6, '#d8b480', 1.2).l(22, 13, 29, 9, 2.4, '#d8b480', 1.2).l(18, 15, 17, 8, 2.2, '#d8b480', 1.2); return d.o(15, 29, 3.4, 1.8, '#8a6238'); },
  escama: (d) => d.g([[16, 2], [26, 8], [27, 18], [16, 30], [5, 18], [6, 8]], '#3a9a6a').g([[16, 6], [22, 10], [23, 17], [16, 25], [9, 17], [10, 10]], '#54bc84').l(16, 7, 16, 24, 1.2, '#2a7a54', 1.2, false).d('#d8ffe8', [9, 8], [10, 7], [11, 7], [8, 9], [12, 11]),
  ambar: (d) => d.g([[12, 3], [22, 5], [28, 14], [25, 25], [15, 30], [6, 25], [4, 13]], '#e08818').g([[13, 6], [20, 8], [24, 15], [15, 14], [8, 13]], '#f8b438', 0.62).d('#5a3010', [15, 19], [16, 19], [17, 19], [14, 18], [18, 18], [14, 20], [18, 20], [16, 18], [16, 20], [16, 21]).d('#fff4c0', [9, 10], [10, 9], [11, 8]),
  fosil: (d) => { d.g([[5, 6], [18, 2], [28, 8], [30, 20], [24, 29], [10, 30], [2, 22]], '#8a8074'); for (let a = 0; a < 15; a += 0.22) { const r = 1 + a * 0.66; d.o(16 + Math.cos(a) * r, 16 + Math.sin(a) * r, 1.5, 1.5, a % 1.1 < 0.25 ? '#b8a880' : '#e6d8b0', 0, false); } return d; },
  perla: (d) => d.g([[3, 20], [16, 30], [29, 20], [25, 27], [16, 31], [7, 27]], '#b890b0').g([[2, 13], [6, 5], [16, 1], [26, 5], [30, 13], [16, 17]], '#c8a0b8').l(16, 15, 8, 6, 0.8, '#9a7090', 0.8, false).l(16, 15, 24, 6, 0.8, '#9a7090', 0.8, false).l(16, 15, 16, 3, 0.8, '#9a7090', 0.8, false).o(16, 21, 13, 6, '#e8c8d8').o(16, 18.5, 6, 6, '#f4f0ee').d('#ffffff', [13, 15], [14, 15], [13, 16]),
  grasa: (d) => d.o(16, 26, 14, 4, '#b8b0a4').g([[5, 14], [11, 9], [27, 9], [27, 22], [21, 26], [5, 26]], '#ecd07a').g([[5, 14], [11, 9], [27, 9], [21, 14]], '#fae8a4', 0.7).g([[21, 14], [27, 9], [27, 22], [21, 26]], '#d0ac54', 0.45),
  seta_escarcha: (d) => seta(d, '#7ab4e0', '#e4f0f6', '#ffffff', true),
  raiz_geiser: (d) => d.l(5, 22, 18, 17, 9, '#d8784a', 8).l(17, 17, 27, 9, 7, '#d8784a', 4).l(12, 18, 9, 8, 5.4, '#e08a58', 4).l(19, 18, 23, 27, 5.4, '#d07044', 3).d('#a04a2c', [7, 21], [8, 22], [13, 19], [14, 20], [20, 15], [21, 16], [9, 11], [10, 12]).d('#ffffff', [26, 3], [27, 4], [25, 5], [15, 4], [16, 5], [14, 6]),
  flor_turbera: (d) => { d.l(16, 30, 16, 17, 2, TALLO); for (let i = 0; i < 9; i++) { const a = (i * 40 - 90) * Math.PI / 180, x = 16 + Math.cos(a) * 11, y = 14 + Math.sin(a) * 10; d.l(16, 14, x, y, 1.6, '#c83a4a').o(x, y, 2.2, 2.2, '#f06a78').d('#ffffff', [Math.floor(x - 0.6), Math.floor(y - 0.8)]); } return d.o(16, 14, 4, 3.8, '#7aa83a'); },
  liquen_aurora: (d) => { d.o(16, 26, 13, 5, '#7a7a84'); for (const [x, h, c] of [[7, 13, '#5ae0b0'], [25, 13, '#a87af0'], [11, 19, '#48c8d0'], [21, 19, '#7a90f0'], [16, 24, '#6af0c0']] as [number, number, string][]) d.l(16 + (x - 16) * 0.6, 26, x, 28 - h, 3, c, 2.4).o(x, 28 - h, 3.2, 2.6, c); return d.d('#ffffff', [5, 5], [27, 6], [21, 3], [3, 12]); },
  baya_glaciar: (d) => bayas(d, '#8ad4f2', '#5a9aa0').d('#ffffff', [9, 14], [8, 15], [21, 14], [20, 15], [15, 20], [14, 21], [27, 5], [4, 26]),
  // ---- lo que se prepara y no va en cuenco ni en frasco ----
  abono: (d) => d.g([[8, 10], [24, 10], [28, 20], [26, 30], [6, 30], [4, 20]], '#b08a58').g([[9, 3], [23, 3], [21, 10], [11, 10]], '#c09a68').l(10, 10, 22, 10, 2.6, '#7a4a24').o(16, 21, 6.5, 6, '#d8bc8c', 0, false).l(16, 26, 16, 19, 1.6, '#3f8a2e').hoja(16, 22, -30, 7, 5, '#58a83e').hoja(16, 21, -150, 7, 5, '#58a83e'),
  conserva: (d) => d.o(16, 20, 10.5, 10.5, '#d8e4e4').g([[7, 13], [25, 13], [26, 27], [22, 30], [10, 30], [6, 27]], '#e07a3a').o(11, 19, 3.4, 3.4, '#d83a2c').o(19, 17, 3.4, 3.4, '#f0b030').o(21, 24, 3.4, 3.4, '#d83a2c').o(13, 26, 3.4, 3.2, '#6aa83a').g([[7, 5], [25, 5], [25, 11], [7, 11]], '#c8503a').d('#f6e4c0', [9, 7], [12, 7], [15, 7], [18, 7], [21, 7], [10, 9], [13, 9], [16, 9], [19, 9], [22, 9]).d('#ffffff', [8, 15], [8, 16], [8, 17], [8, 18]),
  tortilla: (d) => d.l(20, 20, 30, 29, 3.6, '#5a4030').o(14, 15, 13, 12, '#4a4a54').o(14, 14.5, 10.5, 9.4, '#f4ead0', 0, false).o(13, 14, 5, 4.6, '#f4b024').d('#ffffff', [10, 11], [11, 11], [10, 12]).d('#5a9a3a', [20, 10], [7, 18], [19, 19], [6, 11]),
};
export const IDS_DIBUJADOS = Object.keys(DIB);
/** Los 32×32 colores del ingrediente (null = transparente), o null si no tiene dibujo. */
export function pixeles(id: string): (RGB | null)[] | null { const f = DIB[id]; if (!f) return null; const d = new Dibujo(); f(d); return d.fin(); }
