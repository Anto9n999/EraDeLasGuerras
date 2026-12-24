// OBJETOS (armas, armaduras, escudos, amuletos…): el taller donde se modelan. Cada objeto se describe una sola vez, en un cuadro de 48×48
// unidades, y se dibuja de verdad a 48×48 o a 32×32 píxeles (no se estira ni se encoge ningún dibujo). Cada pieza tiene volumen: la luz viene
// de arriba a la izquierda y se reparte en seis tonos de su material; donde una pieza pisa a otra, deja sombra; al final, contorno oscuro.
// Función pura, sin canvas: así las pruebas pueden mirar todos los dibujos de verdad.
export type RGB = [number, number, number];
export type P2 = [number, number];
export type Lado = 32 | 48;
export const rgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
export const mez = (a: RGB, b: RGB, k: number): RGB => a.map((v, i) => Math.round(v + (b[i] - v) * k)) as RGB;
const CONTORNO: RGB = [28, 17, 11], SOMBRA: RGB = [32, 14, 48], BLANCO: RGB = [255, 255, 250];

/** Material: seis tonos (0 = lo más oscuro, 5 = el destello) y, si lo tiene, el grano de su superficie. */
export interface Mat { t: RGB[]; /** suma o resta tonos según el sitio (en unidades del objeto) */ tex?: (x: number, y: number) => number; /** 1 = mate, más = pulido */ brillo: number }
export function mat(color: string, luz = '#fff4cc', brillo = 1, tex?: Mat['tex']): Mat {
  const c = rgb(color), l = rgb(luz);
  return { t: [mez(c, SOMBRA, 0.68), mez(c, SOMBRA, 0.42), mez(c, SOMBRA, 0.12), mez(c, l, 0.3), mez(c, l, 0.72), mez(l, BLANCO, 0.6)], brillo, tex };
}
/** azar fijo por sitio (0–1) */
export const azar = (x: number, y: number, s = 0) => { const v = Math.sin(Math.floor(x) * 127.1 + Math.floor(y) * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };

export type Caja = [number, number, number, number];
const cajaDe = (p: P2[], g: number): Caja => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of p) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a - g, b - g, c + g, d + g]; };
interface Punto { m: Mat; k: number }
export class Obra {
  p: (Punto | null)[]; /** píxeles de las piezas que se han quedado fuera del cuadro: si los hay, el dibujo sale cortado */ fuera = 0;
  /** destellos, chispas, gotas: encima de todo y sin contorno */ private luces: [number, number, RGB][] = [];
  private c = 1; private s = 0; private ox = 24; private oy = 24; private e = 1; private u: number;
  /** encaje: lo que se corre y se encoge el modelo entero para que quepa justo y centrado */ private fx = 0; private fy = 0; private fe = 1; private mide: [number, number, number, number] | null = null;
  constructor(readonly L: Lado) { this.p = Array(L * L).fill(null); this.u = 48 / L; }
  /** Modela `f` dos veces: la primera mide lo que ocupa y la segunda lo deja centrado y entero (si no cabe, encoge el MODELO, no el dibujo). */
  static encajar(L: Lado, f: (o: Obra) => void, clave?: string): Obra {
    let fx = 0, fy = 0, fe = 1; const ya = clave ? encajes.get(clave + L) : undefined; if (ya) [fx, fy, fe] = ya;
    for (let v = 0; v < 3 && !ya; v++) {
      const a = new Obra(L); a.fx = fx; a.fy = fy; a.fe = fe; a.mide = [1e9, 1e9, -1e9, -1e9]; f(a.ejes()); const [x0, y0, x1, y1] = a.mide, u = a.u, an = Math.max(x1 - x0, y1 - y0) + 1;
      if (an > L - 2) { fe *= (L - 2.6) / an; continue; } // se vuelve a medir ya encogido
      fx += Math.round((L - 1 - x0 - x1) / 2) * u; fy += Math.round((L - 1 - y0 - y1) / 2) * u; break;
    }
    if (clave && !ya) encajes.set(clave + L, [fx, fy, fe]);
    const o = new Obra(L); o.fx = fx; o.fy = fy; o.fe = fe; f(o.ejes()); return o;
  }
  /** píxel de verdad, en unidades: lo que mide un punto suelto */
  get paso() { return this.u; }
  /** los ejes de la pieza: origen en (ox, oy), girada `g` grados a la derecha (y hacia abajo) y a escala `e` */
  ejes(ox = 24, oy = 24, g = 0, e = 1) { const a = (g * Math.PI) / 180; this.c = Math.cos(a); this.s = Math.sin(a); this.ox = 24 + (ox - 24) * this.fe + this.fx; this.oy = 24 + (oy - 24) * this.fe + this.fy; this.e = e * this.fe; return this; }
  aCuadro(x: number, y: number): P2 { return [this.ox + (x * this.c - y * this.s) * this.e, this.oy + (x * this.s + y * this.c) * this.e]; }
  private aEjes(X: number, Y: number): P2 { const a = (X - this.ox) / this.e, b = (Y - this.oy) / this.e; return [a * this.c + b * this.s, -a * this.s + b * this.c]; }
  /** luz (0–1) de una cara que mira hacia (nx, ny) en los ejes de la pieza y nz hacia nosotros */
  luz(nx: number, ny: number, nz: number) { const a = nx * this.c - ny * this.s, b = nx * this.s + ny * this.c; return Math.max(0, Math.min(1, 0.14 + 0.92 * Math.max(0, -0.52 * a - 0.66 * b + 0.54 * nz))); }
  /** pone una pieza: `f` recibe el punto en los ejes de la pieza y devuelve su luz (0–1), o null si no es suyo */
  pieza(m: Mat, f: (x: number, y: number) => number | null, sombra = true, caja?: Caja) {
    const { L, u } = this, mio = new Set<number>(), mg = this.mide ? L >> 1 : 4; let i0 = -mg, j0 = -mg, i1 = L + mg, j1 = L + mg;
    if (caja) { // solo se miran los píxeles que puede tocar la pieza
      const [a, b, c, d] = caja, q = [this.aCuadro(a, b), this.aCuadro(c, b), this.aCuadro(c, d), this.aCuadro(a, d)], X = q.map((v) => v[0] / u), Y = q.map((v) => v[1] / u);
      i0 = Math.max(i0, Math.floor(Math.min(...X)) - 1); i1 = Math.min(i1, Math.ceil(Math.max(...X)) + 1); j0 = Math.max(j0, Math.floor(Math.min(...Y)) - 1); j1 = Math.min(j1, Math.ceil(Math.max(...Y)) + 1);
    }
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const [x, y] = this.aEjes((i + 0.5) * u, (j + 0.5) * u), l = f(x, y); if (l === null) continue;
      if (this.mide) { const b = this.mide; if (i < b[0]) b[0] = i; if (j < b[1]) b[1] = j; if (i > b[2]) b[2] = i; if (j > b[3]) b[3] = j; }
      if (i < 1 || j < 1 || i >= L - 1 || j >= L - 1) { this.fuera++; continue; }
      const v = m.brillo === 1 ? l : 0.5 + (l - 0.5) * m.brillo;
      let k = v < 0.2 ? 0 : v < 0.38 ? 1 : v < 0.58 ? 2 : v < 0.78 ? 3 : v < 0.95 ? 4 : 5;
      if (m.tex) k = Math.max(0, Math.min(5, k + m.tex(x, y)));
      const q = j * L + i; this.p[q] = { m, k }; mio.add(q);
    }
    if (sombra) for (const q of mio) for (const [d, baja] of [[1, 2], [L, 2], [-1, 1], [-L, 1]] as P2[]) { const o = this.p[q + d]; if (o && !mio.has(q + d) && !hechos.has(o)) { o.k = Math.max(0, o.k - baja); hechos.add(o); } }
    hechos.clear();
    return this;
  }
  /** polígono con el canto biselado (`b` unidades) y la cara plana con luz `l` */
  pol(m: Mat, pts: P2[], b = 1.6, l = 0.55, sombra = true) {
    let area = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) area += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    const sg = area > 0 ? 1 : -1;
    return this.pieza(m, (x, y) => {
      let d = 1e9, nx = 0, ny = 0, den = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) den = !den;
        const ex = xi - xj, ey = yi - yj, t = Math.max(0, Math.min(1, ((x - xj) * ex + (y - yj) * ey) / (ex * ex + ey * ey || 1))), q = Math.hypot(x - xj - ex * t, y - yj - ey * t);
        if (q < d) { const n = Math.hypot(ex, ey) || 1; d = q; nx = (sg * ey) / n; ny = (-sg * ex) / n; }
      }
      if (!den) return null;
      return d < b ? this.luz(nx * 0.8, ny * 0.8, 0.6) : l;
    }, sombra, cajaDe(pts, 0));
  }
  /** tubo de (x0,y0) a (x1,y1), de ancho `a` a `b` */
  tubo(m: Mat, x0: number, y0: number, x1: number, y1: number, a: number, b = a, sombra = true, romo = false) {
    const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1, L = Math.sqrt(q), min = this.u * 0.72 / this.e;
    return this.pieza(m, (x, y) => {
      const t0 = ((x - x0) * dx + (y - y0) * dy) / q; if (!romo && (t0 < 0 || t0 > 1)) return null;
      const t = Math.max(0, Math.min(1, t0)), w = Math.max(min, (a + (b - a) * t) / 2), ex = x - x0 - dx * t, ey = y - y0 - dy * t, d = Math.hypot(ex, ey); if (d > w) return null;
      const n = ((x - x0) * dy - (y - y0) * dx) / L / w, k = Math.max(-1, Math.min(1, n));
      return this.luz((k * dy) / L, (-k * dx) / L, Math.sqrt(1 - k * k));
    }, sombra, cajaDe([[x0, y0], [x1, y1]], Math.max(a, b) / 2 + min));
  }
  /** tubo que sigue una línea de puntos (de ancho `a` a `b`) */
  curva(m: Mat, pts: P2[], a: number, b = a, sombra = true) {
    const min = this.u * 0.72 / this.e, n = pts.length - 1;
    return this.pieza(m, (x, y) => {
      let mejor = 1e9, luz = 0;
      for (let i = 0; i < n; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / q));
        const w = Math.max(min, (a + ((b - a) * (i + t)) / n) / 2), ex = x - x0 - dx * t, ey = y - y0 - dy * t, r = Math.hypot(ex, ey) / w;
        if (r <= 1 && r < mejor) { mejor = r; luz = this.luz(ex / w, ey / w, Math.sqrt(1 - r * r)); }
      }
      return mejor <= 1 ? luz : null;
    }, sombra, cajaDe(pts, Math.max(a, b) / 2 + min));
  }
  /** bola u óvalo; `corte` (y local) deja solo lo de arriba */
  bola(m: Mat, cx: number, cy: number, rx: number, ry = rx, sombra = true, corte = 1e9) {
    const min = this.u * 0.72 / this.e; rx = Math.max(min, rx); ry = Math.max(min, ry);
    return this.pieza(m, (x, y) => { const a = (x - cx) / rx, b = (y - cy) / ry, r = a * a + b * b; return r > 1 || y > corte ? null : this.luz(a, b, Math.sqrt(1 - r)); }, sombra, [cx - rx, cy - ry, cx + rx, cy + ry]);
  }
  /** aro de radio `r` y grueso `g` */
  aro(m: Mat, cx: number, cy: number, r: number, g: number, sombra = true, ry = r) {
    g = Math.max(g, this.u * 1.2 / this.e);
    return this.pieza(m, (x, y) => { const a = x - cx, b = ((y - cy) * r) / ry, d = Math.hypot(a, b), n = (d - r) / (g / 2); return Math.abs(n) > 1 || !d ? null : this.luz((n * a) / d, (n * b) / d, Math.sqrt(1 - n * n)); }, sombra, [cx - r - g, cy - ry - g, cx + r + g, cy + ry + g]);
  }
  /** línea de un píxel con un tono exacto del material (grabados, costuras, cuerdas); solo sobre lo ya dibujado si `dentro` */
  raya(m: Mat, k: number, pts: P2[], dentro = true) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = this.aCuadro(...pts[i]), [bx, by] = this.aCuadro(...pts[i + 1]), n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) / this.u));
      for (let j = 0; j <= n; j++) this.pon(m, k, ax + ((bx - ax) * j) / n, ay + ((by - ay) * j) / n, dentro);
    }
    return this;
  }
  /** un píxel suelto en los ejes de la pieza */
  punto(m: Mat, k: number, x: number, y: number, dentro = true) { this.pon(m, k, ...this.aCuadro(x, y), dentro); return this; }
  private pon(m: Mat, k: number, X: number, Y: number, dentro: boolean) {
    const i = Math.floor(X / this.u + 1e-6), j = Math.floor(Y / this.u + 1e-6), { L } = this, q = j * L + i;
    if (i < 1 || j < 1 || i >= L - 1 || j >= L - 1) { if (!dentro) this.fuera++; return; }
    if (dentro && !this.p[q]) return;
    this.p[q] = { m, k };
  }
  /** cambia el tono de lo ya dibujado donde diga `f` (en los ejes de la pieza) */
  tono(f: (x: number, y: number) => number) { const { L, u } = this; this.p.forEach((o, q) => { if (!o) return; const [x, y] = this.aEjes(((q % L) + 0.5) * u, (((q / L) | 0) + 0.5) * u), d = f(x, y); if (d) this.p[q] = { m: o.m, k: Math.max(0, Math.min(5, o.k + d)) }; }); return this; }
  /** luz suelta (en el cuadro, no en los ejes): sin contorno y solo si cae dentro */
  chispa(color: string, X: number, Y: number) { const i = Math.floor(X / this.u), j = Math.floor(Y / this.u); if (i >= 0 && j >= 0 && i < this.L && j < this.L) this.luces.push([i, j, rgb(color)]); return this; }
  /** estrellita de cuatro puntas */
  brillo(color: string, X: number, Y: number, grande = false) {
    const a = this.u, l = rgb(color), fl = '#' + l.map((n) => n.toString(16).padStart(2, '0')).join('');
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { this.chispa(fl, X + dx * a, Y + dy * a); if (grande) this.chispa(fl, X + dx * a * 2, Y + dy * a * 2); }
    return this.chispa('#ffffff', X, Y);
  }
  /** los colores finales (null = transparente), con su contorno */
  fin(): (RGB | null)[] {
    const { L, p } = this, lleno = (x: number, y: number) => x >= 0 && y >= 0 && x < L && y < L && !!p[y * L + x];
    const out = p.map((o, q) => { const x = q % L, y = (q / L) | 0; return o ? o.m.t[o.k] : lleno(x - 1, y) || lleno(x + 1, y) || lleno(x, y - 1) || lleno(x, y + 1) ? CONTORNO : null; });
    for (const [i, j, c] of this.luces) out[j * L + i] = c;
    return out;
  }
}
const hechos = new Set<Punto>(), encajes = new Map<string, [number, number, number]>(); // el encaje depende de la forma, no del color
