// ARMAS del Rey y de mazmorra (ver obra.ts). Se modelan sobre su eje: la punta hacia -y y el puño hacia +y, y se giran en diagonal
// (punta arriba a la derecha). De punta a pomo caben 62 unidades. El material da color y grano; la calidad, guarda, pomo, gemas y runas.
import { mat, Obra, type Lado, type Mat, type P2 } from './obra';
import { ADORNO, COLOR_EFECTO, GEMA, liso, madera, metal } from './materiales';

export interface DatosArma { tipo: string; material: string; color: string; luz: string; madera?: string; /** 0–5 */ calidad: number; efecto?: string; /** modelo del arma de mazmorra (0–4) */ modelo?: number; /** color del segundo metal de una fusión: va en los adornos */ adorno?: string }

const CUERO = liso('#6a3a20', '#d8a070'), TELA = liso('#a82a2a', '#ffb080'), NEGRO = liso('#2e2a30', '#8a88a0'), CUERDA = liso('#e6dcc0'), CADENA = liso('#8c909c', '#f0f4ff', 1.3), HIERRO = liso('#5c606c', '#c8d0e0', 1.2), LATON = liso('#c8902c', '#ffe890', 1.2), FUEGO = mat('#ff8a1e', '#ffee7a'), VIDRIO = liso('#4ab8e8', '#e8fcff', 1.3);

class Forja {
  M: Mat; W: Mat; G: Mat; Q: Mat | null; q: number; mod: number;
  constructor(public o: Obra, public d: DatosArma) {
    this.M = metal(d.material, d.color, d.luz); this.W = madera(d.madera ?? '#7a4a26'); this.q = d.calidad; this.mod = d.modelo ?? 0;
    this.G = liso(d.adorno ?? ADORNO[d.calidad], '#fff6c8', 1.25); this.Q = GEMA[d.calidad] ? liso(GEMA[d.calidad], '#ffffff', 1.4) : null;
  }
  /** puño forrado con vueltas de cuero, de `a` (arriba) a `b`, con pomo */
  puno(a: number, b: number, w = 3.8, pomo = 2.7) {
    this.o.tubo(CUERO, 0, a, 0, b, w); for (let y = a + 1.6; y < b - 0.5; y += 2.6) this.o.raya(CUERO, 0, [[-w / 2, y + 1], [w / 2, y - 1]]);
    if (pomo) { this.o.bola(this.G, 0, b + pomo * 0.55, pomo, pomo); if (this.Q) this.o.bola(this.Q, 0, b + pomo * 0.55, 1.2, 1.2, false); }
  }
  /** guarda en cruz: cada calidad, su forma */
  guarda(y: number, w: number, curva = 0) {
    const { o, G, q } = this, h = w / 2;
    if (q <= 1) o.tubo(G, -h, y, h, y, 3.2, 3.2, true, true);
    else o.curva(G, [[-h, y + (q >= 3 ? -3 : 2) + curva], [-h * 0.55, y], [h * 0.55, y], [h, y + (q >= 3 ? -3 : 2) + curva]], 3.4, 3.4);
    if (q >= 1) { o.bola(G, -h, y + (q === 1 ? 0 : (q >= 3 ? -3 : 2) + curva), 2, 2); o.bola(G, h, y + (q === 1 ? 0 : (q >= 3 ? -3 : 2) + curva), 2, 2); }
    if (q >= 4) for (const s of [-1, 1]) o.pol(G, [[s * h * 0.35, y - 1], [s * h * 0.75, y - 5.5], [s * h * 0.75, y]], 1);
    if (this.Q) o.bola(this.Q, 0, y, 2, 2);
  }
  /** hoja de `y0` (base) a `y1` (punta). `curva` la dobla; `p` = largo de la punta; `filo` = un solo filo; `diente` = sierra; `barriga` ensancha a media hoja */
  hoja(y0: number, y1: number, w0: number, w1: number, a: { curva?: number; p?: number; filo?: boolean; canal?: number; diente?: boolean; barriga?: number; x?: number; m?: Mat } = {}) {
    const { curva = 0, p = 6, filo = false, canal = filo ? 0 : 0.62, diente = false, barriga = 0, x: cx = 0, m = this.M } = a, L = y0 - y1, min = this.o.paso * 1.05 / 1;
    const eje = (t: number) => cx + curva * t * t, medio = (t: number, y: number) => { let h = (w0 + (w1 - w0) * t) / 2 + barriga * Math.sin(Math.PI * Math.min(1, t * 1.15)); if (y - y1 < p) h *= Math.pow(Math.max(0, (y - y1) / p), 0.72); return h; };
    this.o.pieza(m, (x, y) => {
      if (y > y0 || y < y1) return null;
      const t = (y0 - y) / L; let h = Math.max(min * 0.55, medio(t, y)); const d = x - eje(t);
      if (diente && d > 0) h += (((y % 4) + 4) % 4) < 2 ? 1.5 : -0.6;
      if (Math.abs(d) > h) return null; const n = d / h;
      if (filo) return n < -0.35 ? 0.9 : n < 0.35 ? 0.66 : n < 0.72 ? 0.46 : 0.28; // el filo, por la barriga (izquierda); el lomo, oscuro
      if (canal && t < canal && t > 0.03 && h > 2.2 && Math.abs(d) < 0.8) return 0.22;
      return n < -0.62 ? 0.97 : n < 0 ? 0.8 : n < 0.62 ? 0.5 : 0.3;
    }, true, [cx + Math.min(0, curva) - w0 - w1 - barriga, y1, cx + Math.max(0, curva) + w0 + w1 + barriga, y0]);
    if (this.q >= 4) for (let y = y0 - 5; y > y0 - L * 0.62; y -= 5) this.runa(eje((y0 - y) / L), y);
    return this;
  }
  /** runa grabada: brilla con el color de la gema */
  runa(x: number, y: number) { const c = this.Q!; this.o.punto(c, 5, x, y - 1.2).punto(c, 4, x, y).punto(c, 4, x, y + 1.1).punto(c, 3, x + 1.1, y - 0.6).punto(c, 3, x - 1.1, y + 0.6); }
  /** asta de madera (o de metal) con contera, vetas y anillas según la calidad */
  asta(a: number, b: number, w = 3.4, m = this.W, x = 0) {
    this.o.tubo(m, x, a, x, b, w); this.o.tubo(this.G, x, b - 3, x, b, w + 1);
    const n = this.q >= 3 ? 3 : this.q >= 1 ? 2 : 1; for (let i = 0; i < n; i++) this.o.tubo(this.G, x, b - 14 - i * 6, x, b - 15.6 - i * 6, w + 0.9);
    if (this.q >= 2) { this.o.tubo(CUERO, x, b - 12, x, b - 5, w + 0.6); for (let y = b - 11; y < b - 5; y += 2.4) this.o.raya(CUERO, 0, [[x - 2, y + 0.8], [x + 2, y - 0.8]]); }
  }
  /** anilla donde se une la cabeza con el asta, con su gema */
  union(y: number, w = 5, h = 3) { this.o.tubo(this.G, 0, y, 0, y + h, w); if (this.Q) this.o.bola(this.Q, 0, y + h / 2, 1.5, 1.5); }
  /** cabeza de hacha hacia un lado (s = 1 derecha, -1 izquierda): `alto` de filo, `an` de vuelo, `barba` = cuánto cuelga */
  hacha(y: number, alto: number, an: number, s = 1, barba = 0) {
    const f: P2[] = []; for (let i = 0; i <= 8; i++) { const t = i / 8 - 0.5; f.push([s * (an - Math.abs(t) * Math.abs(t) * 10), y + t * alto + (t > 0 ? barba * t * 2 : 0)]); }
    this.o.pol(this.M, [[s * 0.5, y - 3], [s * an * 0.45, y - 3.4], ...f, [s * an * 0.45, y + 3.6], [s * 0.5, y + 3.4]], 1.3, 0.5);
    this.o.raya(this.M, 5, f.slice(1, -1).map(([a, b]) => [a - s * 1.1, b] as P2)); this.o.raya(this.M, 1, f.slice(2, -2).map(([a, b]) => [a - s * 4.4, y + (b - y) * 0.7] as P2));
    if (this.q >= 3) this.o.raya(this.G, 4, [[s * 3, y - 1.6], [s * (an - 6), y - 2.6]]).raya(this.G, 3, [[s * 3, y + 1.8], [s * (an - 6), y + 2.8]]);
  }
  /** punta de lanza con nervio */
  punta(y0: number, y1: number, w: number, x = 0) { this.o.pieza(this.M, (px, y) => { if (y > y0 || y < y1) return null; const t = (y0 - y) / (y0 - y1), h = (w / 2) * (t < 0.28 ? 0.45 + t * 1.96 : Math.pow((1 - t) / 0.72, 0.85)), d = px - x; if (Math.abs(d) > Math.max(h, 0.7)) return null; return Math.abs(d) < 0.6 && t < 0.8 ? 0.3 : d < 0 ? (d < -h * 0.6 ? 0.97 : 0.82) : d > h * 0.6 ? 0.28 : 0.48; }, true, [x - w, y1, x + w, y0]); }
  /** cadena de eslabones por una línea de puntos */
  cadena(p: P2[]) { for (let i = 0; i < p.length; i++) { const [x, y] = p[i]; if (i % 2) this.o.bola(CADENA, x, y, 1.1, 1.1); else this.o.aro(CADENA, x, y, 1.5, 1.4); } }
  /** bola con pinchos */
  bola(x: number, y: number, r: number, n: number, largo: number) {
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.3, c = Math.cos(a), s = Math.sin(a); this.o.pol(this.M, [[x + c * r * 0.7 - s * 1.7, y + s * r * 0.7 + c * 1.7], [x + c * (r + largo), y + s * (r + largo)], [x + c * r * 0.7 + s * 1.7, y + s * r * 0.7 - c * 1.7]], 0.9, 0.7); }
    this.o.bola(this.M, x, y, r, r); for (const [a, b] of [[-0.3, -0.25], [0.4, 0.1], [-0.1, 0.5]]) this.o.bola(this.M, x + a * r, y + b * r, 1.2, 1.2);
  }
  /** cañón de fuego, con boca y anillas */
  canon(a: number, b: number, w: number, x = 0, anillas = 2, boca = 1.2, m = this.M) {
    this.o.tubo(m, x, a, x, b, w); for (let i = 0; i < anillas; i++) { const y = a + 5 + ((b - a - 8) * i) / Math.max(1, anillas - 1 || 1); this.o.tubo(this.G, x, y, x, y + 1.8, w + 1.2); }
    this.o.tubo(this.G, x, a, x, a + 2.4, w + boca * 2); this.o.raya(NEGRO, 0, [[x - w / 2 + 0.6, a + 0.4], [x + w / 2 - 0.6, a + 0.4]]);
  }
  /** culata de madera curvada hacia un lado */
  culata(y: number, largo: number, w: number, cae = 5) { this.o.curva(this.W, [[0, y], [0.6, y + largo * 0.35], [cae * 0.6, y + largo * 0.75], [cae, y + largo]], w, w * 1.5); this.o.tubo(this.G, cae - w * 0.7, y + largo + 0.2, cae + w * 0.75, y + largo - 0.4, 2); }
  /** llave y gatillo */
  llave(y: number) { this.o.pol(this.G, [[-3.4, y - 3], [-1, y - 3.6], [1.4, y + 2], [-3, y + 3]], 0.9); this.o.curva(HIERRO, [[-2.6, y - 2.6], [-5, y - 4.4], [-4.4, y - 6.6]], 1.6); this.o.curva(this.G, [[2, y - 1], [5, y], [4.6, y + 4], [2, y + 5]], 1.3); if (this.Q) this.o.bola(this.Q, -1.4, y, 1.1, 1.1); }
  /** nubecilla de vapor (en los ejes de la pieza) */
  vapor(x: number, y: number) { for (const [a, b, c] of [[0, 0, '#ffffff'], [1.4, -1.6, '#e8f0f4'], [-1.4, -2, '#ffffff'], [0.4, -3.4, '#d4e0e8'], [2.6, -3.4, '#ffffff'], [-0.6, -5.2, '#e8f0f4']] as [number, number, string][]) this.o.chispa(c, ...this.o.aCuadro(x + a, y + b)); }
  /** arco: palas curvas a la izquierda del eje de la cuerda; `alto` total, `vuelo` */
  arco(alto: number, vuelo: number, g: number, m: Mat, recurvo = 0) {
    const h = alto / 2, p: P2[] = []; for (let i = 0; i <= 14; i++) { const t = (i / 14) * 2 - 1; p.push([-vuelo * (1 - t * t) + (Math.abs(t) > 0.8 ? -recurvo * (Math.abs(t) - 0.8) * 5 : 0) + vuelo * 0.45, t * h]); }
    const x0 = p[0][0]; this.o.raya(CUERDA, 4, [[x0, -h + 1], [x0, h - 1]], false); this.o.curva(m, p.slice(0, 8), g * 0.62, g * 1.15); this.o.curva(m, p.slice(7).reverse(), g * 0.62, g * 1.15, false);
    const [cx] = p[7]; this.o.tubo(CUERO, cx, -3.4, cx, 3.4, g + 1.6); this.o.raya(CUERO, 0, [[cx - 2, -1], [cx + 2, -2]]).raya(CUERO, 0, [[cx - 2, 1.6], [cx + 2, 0.6]]);
    this.o.bola(this.G, x0, -h + 0.6, 1.7, 1.7); this.o.bola(this.G, x0, h - 0.6, 1.7, 1.7); if (this.q >= 2) for (const s of [-1, 1]) { const [a, b] = p[7 + s * 3]; this.o.tubo(this.G, a - 2, b - s * 0.4, a + 2, b + s * 0.6, 1.8); }
    if (this.Q) this.o.bola(this.Q, cx, 0, 1.4, 1.4);
    return x0;
  }
  flecha(x: number, a: number, b: number) { this.o.tubo(this.W, x, a, x, b, 1.6); this.punta(a + 2.5, a - 4, 5, x); for (const s of [-1, 1]) this.o.pol(TELA, [[x, b - 6], [x + s * 2.8, b - 3.6], [x + s * 2.8, b + 0.6], [x, b - 1.4]], 0.8); }
  llama(x: number, y: number, t = 1) { this.o.bola(FUEGO, x, y, 2.6 * t, 3 * t); this.o.pol(FUEGO, [[x - 2.4 * t, y], [x - 1.4 * t, y - 5 * t], [x, y - 2.6 * t], [x + 0.8 * t, y - 7 * t], [x + 2.6 * t, y]], 1, 0.75, false); this.o.bola(liso('#ffe860', '#ffffff'), x, y + 0.6, 1.2 * t, 1.6 * t, false); }
}
type F = Forja;
const enastada = (f: F, cabeza: (f: F) => void, a = -16, b = 29) => { f.asta(a, b); cabeza(f); };
const espada = (y0: number, y1: number, w0: number, w1: number, gw: number, pomo = 27, a?: Parameters<F['hoja']>[4]) => (f: F) => { f.hoja(y0, y1, w0, w1, a); f.puno(y0 + 1, pomo - 1); f.guarda(y0, gw); };
/** cazoleta de los sables y roperas: un aro que protege la mano */
const cazoleta = (f: F, y: number, x = 1) => { f.o.curva(f.G, [[x * 1.4, y], [x * 5.6, y + 2.6], [x * 5.4, y + 8], [x * 1, y + 12]], 1.8); };
const vara = (orbe: string, luz: string, remate: (f: F, m: Mat) => void) => (f: F) => {
  f.o.tubo(f.M, 0, -12, 0, 29, 3.2); for (let y = -8; y < 28; y += 5) f.o.raya(f.G, 4, [[-1.6, y + 1.6], [1.6, y - 1.2]]); f.o.tubo(f.G, 0, 26, 0, 29.5, 4.6); f.o.tubo(CUERO, 0, 4, 0, 13, 4);
  for (const s of [-1, 1]) f.o.curva(f.G, [[0, -12], [s * 5.6, -14.5], [s * 7, -20], [s * 3.6, -26]], 2.8, 1.4);
  const m = liso(orbe, luz, 1.4); f.o.bola(m, 0, -19.5, 4.7, 4.7); f.o.punto(m, 5, -1.6, -21); remate(f, m); f.union(-13, 5.4, 3);
};

const DIB: Record<string, (f: F) => void> = {
  // ---- espadas ----
  espada: espada(12, -29, 7.4, 6, 15), espada_larga: espada(11, -31, 6.6, 5, 17, 28), espada_bastarda: (f) => { f.hoja(8, -31, 8, 6); f.hoja(8, 3, 5, 5, { p: 0.1, canal: 0 }); f.puno(9, 27); f.guarda(8, 18); },
  mandoble: (f) => { f.hoja(6, -31, 9.4, 7.4, { p: 8 }); for (const s of [-1, 1]) f.o.pol(f.M, [[s * 3, 1], [s * 8, -2.4], [s * 3.4, -3.4]], 0.9); f.puno(7, 27, 4); f.guarda(6, 21); },
  espada_dentada: espada(11, -30, 7, 5.4, 15, 27, { diente: true }), estoque: espada(11, -31, 5.4, 2.6, 15, 27, { p: 12, canal: 0.4 }),
  florete: (f) => { f.hoja(11, -31, 3, 1.8, { canal: 0, p: 5 }); f.puno(13, 27, 3.2); f.o.bola(f.G, 0, 12.4, 6.4, 4.4, true, 13.4); if (f.Q) f.o.bola(f.Q, 0, 11, 1.4, 1.4); cazoleta(f, 13, 0.9); },
  ropera: (f) => { f.hoja(10, -31, 4, 2.4, { canal: 0.35, p: 7 }); f.puno(12, 27, 3.2); for (const s of [-1, 1]) f.o.curva(f.G, [[s * 1.4, 8.4], [s * 6.4, 9.6], [s * 6, 15], [s * 1.6, 17]], 1.7); f.guarda(11, 17); },
  katana: (f) => { f.hoja(10, -31, 5.4, 4.6, { filo: true, curva: 4, p: 5 }); for (let y = 6; y > -26; y -= 2.2) f.o.punto(f.M, 5, -0.6 + 4 * ((10 - y) / 41) ** 2 + (Math.floor(y) % 2 ? 0.9 : -0.4), y); f.o.tubo(NEGRO, 0, 12, 0, 27, 4.2); for (let y = 14; y < 27; y += 3.4) { f.o.raya(TELA, 3, [[-2, y + 1.6], [2, y - 1.6]]); f.o.raya(TELA, 2, [[-2, y - 1.6], [2, y + 1.6]]); } f.o.bola(f.G, 0, 11, 5.4, 2.4); f.o.tubo(f.G, 0, 26, 0, 29, 4.6); if (f.Q) f.o.bola(f.Q, 0, 11, 1.4, 1.4); },
  sable: (f) => { f.hoja(12, -28, 6, 6, { filo: true, curva: 9, p: 9, barriga: 0.7 }); f.puno(13, 26); f.guarda(12, 11); cazoleta(f, 12); }, sable_caballeria: (f) => { f.hoja(11, -30, 5.6, 5, { filo: true, curva: 8, p: 8 }); f.puno(12, 26); f.guarda(11, 11); cazoleta(f, 11); f.o.curva(TELA, [[0, 27], [-4, 24], [-6, 26]], 2, 1.4); },
  cimitarra: (f) => { f.hoja(12, -26, 6, 9.6, { filo: true, curva: 11, p: 11, barriga: 1.4 }); f.puno(13, 26); f.guarda(12, 13, 1); }, falcata: (f) => { f.hoja(12, -25, 5, 8, { filo: true, curva: -4, p: 8, barriga: 2 }); f.o.curva(f.G, [[0, 13], [0.4, 20], [2.6, 25], [7, 24], [6, 20]], 4, 2.6); f.o.tubo(CUERO, 0, 13, 0.4, 20, 4.2); f.guarda(12, 11); },
  hoja_tesla: (f) => { f.hoja(10, -28, 7, 5.4); for (let i = 0; i < 4; i++) f.o.tubo(LATON, -4.6, 4 - i * 8, 4.6, 2.6 - i * 8, 2); f.o.raya(VIDRIO, 5, [[-1, 7], [1, 2], [-1, -4], [1, -10], [-1, -16], [0, -23]]); f.puno(11, 26, 4.4); f.guarda(10, 15); f.o.bola(VIDRIO, 0, 10, 2.4, 2.4); },
  rompeespadas: (f) => { f.hoja(10, -27, 7.6, 6.4, { canal: 0.8 }); for (let i = 0; i < 6; i++) f.o.pol(NEGRO, [[1.4, 5 - i * 4.6], [5, 6 - i * 4.6], [5, 3.6 - i * 4.6], [1.4, 3 - i * 4.6]], 0.1, 0.3); f.puno(11, 25); f.guarda(10, 16); },
  // ---- cuchillos ----
  daga: (f) => { f.o.ejes(24, 24, 45, 1.18); f.hoja(6, -21, 7.4, 6, { p: 10, canal: 0.5 }); f.puno(7, 18); f.guarda(6, 14); },
  cuchillas: (f) => { for (const [x, g] of [[30, 58], [17, 32]] as P2[]) { f.o.ejes(x, x === 30 ? 31 : 18, g, 0.86); f.hoja(5, -20, 6.4, 5, { p: 9, filo: true, curva: 2 }); f.puno(6, 16, 3.8, 2.2); f.guarda(5, 11); } },
  garras: (f) => { f.o.ejes(24, 25, 12, 1.02); for (const x of [-9, -3, 3, 9]) f.hoja(3, -20 + Math.abs(x) * 0.4, 4.8, 3.4, { x: x * 0.86, curva: x * 0.24 + 2, p: 9, filo: true }); f.o.pol(CUERO, [[-12, 2], [12, 2], [10, 20], [-10, 20]], 2.4, 0.55); f.o.tubo(f.G, -12.6, 3.6, 12.6, 3.6, 4.6, 4.6, true, true); for (const x of [-9, -3, 3, 9]) f.o.bola(f.Q ?? f.G, x, 3.6, 1.5, 1.5); f.o.tubo(f.G, -10.6, 17.6, 10.6, 17.6, 3); f.o.raya(CUERO, 0, [[-9, 9], [9, 9]]).raya(CUERO, 0, [[-9, 13], [9, 13]]); },
  // ---- hachas ----
  hacha: (f) => enastada(f, () => { f.hacha(-19, 19, 14, 1, 3); f.o.pol(f.M, [[-1, -22], [-6, -20.4], [-6, -17.4], [-1, -16]], 1); f.union(-15.4, 5); }, -26, 27), hacha_batalla: (f) => enastada(f, () => { f.hacha(-17, 25, 15, 1, 4); f.o.pol(f.M, [[-1, -20], [-9, -17], [-1, -14]], 1); f.punta(-24, -31, 5); f.union(-12.6, 5); }, -26),
  hacha_doble: (f) => enastada(f, () => { f.hacha(-17, 22, 13, 1); f.hacha(-17, 22, 13, -1); f.punta(-22, -30, 5); f.union(-19, 6, 4); }, -24), hacha_arrojadiza: (f) => { f.o.ejes(24, 25, 45, 1.12); f.o.curva(f.W, [[0, -19], [0.6, -4], [-1.4, 10], [0, 22]], 3.4, 4); f.o.tubo(TELA, -1.2, 12, -0.6, 18, 4.6); f.hacha(-13, 17, 13, 1, 5); f.union(-14.4, 5); },
  hoz_guerra: (f) => { f.asta(-8, 28); f.o.curva(f.M, [[-1, -8], [-5, -17], [-1, -25], [7, -27], [14, -22]], 6.4, 1.6); f.o.raya(f.M, 5, [[-1, -10], [-3, -17], [0.4, -23], [7, -25], [12, -22]]); f.union(-9.4, 5.6, 4); },
  guadana: (f) => { f.o.ejes(21, 27, 38, 1); f.asta(-20, 27); f.o.curva(CUERO, [[0, 8], [6, 6]], 2.6); const p: P2[] = [[-2, -21.6], [8, -23.4], [16, -20], [22, -13], [24.4, -5], [17, -11.4], [9, -15.6], [-2, -16.4]]; f.o.pol(f.M, p, 1.4, 0.56); f.o.raya(f.M, 5, [[23, -8], [17, -12.8], [9, -16.8], [0, -17.6]]); f.o.raya(f.M, 1, [[1, -20], [9, -21], [16, -17]]); f.union(-21, 5.6, 5); },
  // ---- mazas y martillos ----
  maza: (f) => enastada(f, () => { for (const x of [-7, 7, -3.6, 3.6]) f.o.pol(f.M, [[x * 0.2, -28], [x, -25], [x * 1.18, -19], [x, -14], [x * 0.2, -12]], 1.2, x < 0 ? 0.72 : 0.42); f.o.tubo(f.M, 0, -28.4, 0, -12, 3.6); f.o.bola(f.G, 0, -28.6, 2.2, 2.2); f.union(-12.6, 6); }, -14, 26),
  maza_armas: (f) => enastada(f, () => { f.bola(0, -19.4, 7, 8, 3.6); f.union(-12, 5.6); }, -14, 26), maza_estrella: (f) => enastada(f, () => { f.bola(0, -18.6, 6.4, 10, 5.4); f.union(-11.4, 5.6); }, -14, 27),
  martillo: (f) => enastada(f, () => { f.o.tubo(f.M, -10.4, -20, 10.4, -20, 11); f.o.tubo(f.M, -12, -20, -8.6, -20, 13); f.o.tubo(f.M, 8.6, -20, 12, -20, 13); f.o.tubo(f.G, 0, -27.4, 0, -13, 6); if (f.Q) f.o.bola(f.Q, 0, -20.4, 2.2, 2.2); }, -14, 27),
  martillo_pesado: (f) => enastada(f, () => { f.o.pol(f.M, [[-13, -27], [13, -27], [13, -12.4], [-13, -12.4]], 2, 0.55); f.o.raya(f.M, 1, [[-7.6, -26], [-7.6, -13]]).raya(f.M, 1, [[7.6, -26], [7.6, -13]]); f.o.tubo(f.G, 0, -28.4, 0, -11.4, 6.6); for (const x of [-10.4, 10.4]) for (const y of [-24.4, -15]) f.o.bola(f.G, x, y, 1.2, 1.2); if (f.Q) f.o.bola(f.Q, 0, -20, 2.4, 2.4); }, -12, 28),
  martillo_vapor: (f) => { enastada(f, () => { f.o.tubo(f.M, -11, -20, 11, -20, 12); f.o.tubo(HIERRO, 9, -20, 14, -20, 14); f.o.tubo(LATON, -14, -20, -10, -20, 9); f.o.aro(LATON, -3.4, -20, 4, 1.8); f.o.bola(liso('#f0e8d0'), -3.4, -20, 3, 3); f.o.raya(TELA, 3, [[-3.4, -20], [-2, -22]]); f.o.curva(LATON, [[4, -14.4], [6, -9], [2, -5]], 2.2); f.union(-13.6, 6); }, -14, 27); f.vapor(-13, -26); },
  mangual: (f) => { f.asta(0, 29, 4); f.cadena([[0, -2], [1.4, -4.8], [3.6, -7.2], [6, -9]]); f.bola(8.6, -15.4, 6.4, 8, 3.4); f.o.tubo(f.G, 0, -2, 0, 2, 5.4); },
  baston_guerra: (f) => { f.o.tubo(f.W, 0, -29, 0, 29, 3.8); for (const s of [-1, 1]) { f.o.tubo(f.M, 0, s * 30, 0, s * 19, 6); f.o.tubo(f.G, 0, s * 18, 0, s * 20, 7); f.o.bola(f.M, 0, s * 29, 3.8, 2.6); } f.o.tubo(CUERO, 0, -6, 0, 6, 4.8); for (let y = -5; y < 6; y += 2.6) f.o.raya(CUERO, 0, [[-2.4, y + 1], [2.4, y - 1]]); if (f.Q) for (const s of [-1, 1]) f.o.bola(f.Q, 0, s * 24, 1.6, 1.6); },
  tonfas: (f) => { for (const [x, y, s] of [[17, 23, 1], [31, 25, 1]] as [number, number, number][]) { f.o.ejes(x, y, 24, 0.96); f.o.tubo(f.M, 0, -20, 0, 20, 5.4); f.o.tubo(f.G, 0, -21, 0, -18.4, 6.4); f.o.tubo(f.G, 0, 18.4, 0, 21, 6.4); f.o.tubo(CUERO, s * 2.4, -9, s * 9.4, -9, 3.8); f.o.bola(f.G, s * 9.4, -9, 2.4, 2.4); } },
  // ---- astas ----
  lanza: (f) => enastada(f, () => { f.punta(-15, -31, 9.4); f.union(-15.4, 5, 3.4); if (f.q >= 1) for (const s of [-1, 1]) f.o.curva(TELA, [[s * 1.6, -11.6], [s * 4, -9], [s * 3.4, -5]], 2.2, 1); }), pica: (f) => enastada(f, () => { f.punta(-20, -31.4, 6.4); f.o.tubo(f.G, 0, -20, 0, -10, 4.4); f.union(-20.6, 5, 2); }, -18, 30),
  alabarda: (f) => enastada(f, () => { f.hacha(-13, 17, 13, 1); f.o.pol(f.M, [[-1, -16], [-10, -13.4], [-1, -10]], 1.1); f.punta(-18, -31, 6); f.union(-18.6, 5.4, 3); f.union(-9.4, 5.4, 2.6); }, -20), partesana: (f) => enastada(f, () => { f.punta(-12, -31, 9); for (const s of [-1, 1]) f.o.curva(f.M, [[0, -12.6], [s * 6, -13], [s * 9.4, -18.6]], 4, 1.2); f.union(-13, 5.4, 4); f.o.curva(TELA, [[1.6, -8.6], [4, -5], [3, 0]], 2.6, 1.2); }),
  bisarma: (f) => enastada(f, () => { f.o.curva(f.M, [[1, -12], [6, -16], [7, -23], [2.4, -29.4]], 5.4, 1.4); f.o.raya(f.M, 5, [[7, -15], [8.4, -22], [4, -28]]); f.o.curva(f.M, [[-0.6, -12], [-6, -13.4], [-8, -19]], 3.4, 1.2); f.punta(-14, -30, 5); f.union(-13.4, 5.6, 4); }, -16),
  tridente: (f) => enastada(f, () => { for (const s of [-1, 1]) { f.o.curva(f.M, [[0, -13], [s * 6, -14], [s * 7.4, -18], [s * 7.4, -24]], 3, 2); f.punta(-21.4, -29, 5, s * 7.4); } f.o.tubo(f.M, 0, -12, 0, -24, 3); f.punta(-21, -31.4, 5.4); f.union(-14, 6, 4); }, -12),
  jabalinas: (f) => { for (const [x, y, g] of [[19, 19, 45], [24, 24, 45], [29, 29, 45]]) { f.o.ejes(x, y, g, x === 24 ? 0.98 : 0.86); f.o.tubo(f.W, 0, -20, 0, 26, 2.6); f.punta(-18, -29, 6); f.o.tubo(f.G, 0, -18.6, 0, -16, 3.8); f.o.pol(TELA, [[-1, 18], [-3.6, 21], [-3.6, 27], [-1, 24]], 0.6); } f.o.ejes(24, 24, 45); f.o.tubo(CUERO, -9, 5, 9, 5, 4.6); f.o.tubo(f.G, -1.6, 5, 1.6, 5, 5.4); },
  lanza_justa: (f) => { f.o.pieza(f.M, (x, y) => { if (y > 8 || y < -31) return null; const h = 0.8 + ((y + 31) / 39) * 4.6; if (Math.abs(x) > h) return null; const e = ((y * 0.55 + x) % 7 + 7) % 7 < 3.4 ? 0.22 : 0, n = x / h; return f.o.luz(n, 0, Math.sqrt(1 - n * n)) - e; }); f.puno(12, 28, 4, 3); f.o.pol(f.G, [[-9.6, 12.4], [-4, 5.6], [4, 5.6], [9.6, 12.4]], 1.8, 0.6); if (f.Q) f.o.bola(f.Q, 0, 9.6, 1.7, 1.7); },
  lanza_ignea: (f) => { f.o.pol(FUEGO, [[-3, -9], [-8, -15], [-6.4, -17], [-8.4, -24], [-4, -21], [-3, -31], [1, -25], [4.4, -30], [5, -22], [8.4, -21], [6.4, -14], [3, -9]], 1.8, 0.6); enastada(f, () => { f.punta(-10, -26, 8.4); f.union(-11, 6, 4); }, -10); },
  // ---- flexibles, arrojadizas y raras ----
  latigo: (f) => { f.o.ejes(24, 24, 0); f.o.curva(CUERO, [[17, 36], [27, 39], [37, 33], [39, 22], [32, 12], [20, 11], [13, 18], [16, 26], [24, 27], [28, 22], [25, 18]].map(([a, b]) => [a - 24, b - 24] as P2), 4.6, 1.8); for (let i = 0; i < 11; i++) { const a = 1.9 - i * 0.42; f.o.punto(CUERO, i % 2 ? 0 : 4, 2 + Math.cos(a) * 13, 1 + Math.sin(a) * 13); } f.o.bola(f.M, 1.4, -6.4, 2.4, 2.4); f.o.ejes(12, 38, 60, 1); f.o.tubo(f.W, 0, -7, 0, 6, 5); for (let y = -5; y < 6; y += 2.6) f.o.raya(f.W, 0, [[-2.4, y + 1], [2.4, y - 1]]); f.o.tubo(f.M, 0, -8.6, 0, -5.6, 6.4); f.o.bola(f.G, 0, 7, 3, 3); if (f.Q) f.o.bola(f.Q, 0, 7, 1.3, 1.3); },
  boomerang: (f) => { f.o.ejes(24, 24, 0); f.o.pol(f.W, [[-19, -14], [-14, -19], [4, -13], [13, -4], [19, 14], [14, 19], [9, 15], [4, 3], [-3, -4], [-15, -9]], 2.4, 0.58); f.o.pol(f.M, [[-19, -14], [-14, -19], [-7, -16.8], [-9.6, -6.6], [-15, -9]], 1.6, 0.6); f.o.pol(f.M, [[19, 14], [14, 19], [9, 15], [6.6, 9.6], [16.8, 7]], 1.6, 0.5); f.o.raya(f.G, 4, [[-4, -9], [3, -8], [8, -3], [9, 4]]); f.o.bola(f.Q ?? f.G, 3.8, -3.8, 2.4, 2.4); },
  chakram: (f) => { f.o.ejes(24, 24, 0); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2, b = a + 0.62; f.o.pol(f.M, [[Math.cos(a) * 14, Math.sin(a) * 14], [Math.cos(b) * 21.6, Math.sin(b) * 21.6], [Math.cos(b) * 14, Math.sin(b) * 14]], 1.1, 0.62); } f.o.aro(f.M, 0, 0, 14, 6); f.o.aro(f.G, 0, 0, 11, 1.8, false); f.o.tubo(CUERO, -11, 0, 11, 0, 4.4); f.o.tubo(f.G, -2, 0, 2, 0, 5.4); if (f.Q) f.o.bola(f.Q, 0, 0, 1.7, 1.7); },
  kusarigama: (f) => { f.o.ejes(16, 27, 25, 0.95); f.asta(-14, 20, 4); f.o.curva(f.M, [[0, -14], [6, -17], [13, -15], [17, -8]], 5.4, 1.4); f.o.raya(f.M, 5, [[2, -13], [8, -14], [14, -9]]); f.union(-16, 6, 4); f.o.ejes(24, 24, 0); f.cadena([[-14, 20], [-10, 21], [-6, 20.4], [-2.4, 18], [1, 15.6], [4.6, 14], [8, 13.4], [11, 11.4]]); f.bola(15.4, 8, 4.4, 6, 2); },
  honda_guerra: (f) => { f.o.ejes(24, 24, 0); f.o.curva(CUERO, [[-9, 12], [-15, 2], [-14, -10], [-6, -19]], 2.4); f.o.curva(CUERO, [[9, 12], [14, 2], [10, -9], [-2, -19]], 2.4); f.o.aro(CUERO, -7, -18, 2.6, 1.8); f.o.bola(CUERO, 0, 13, 12.6, 6.4); f.o.bola(f.M, 0, 9.4, 7.4, 7.4); f.o.curva(CUERO, [[-11.4, 14], [0, 18.6], [11.4, 14]], 3.8); f.o.bola(f.G, -11.4, 12.6, 1.7, 1.7); f.o.bola(f.G, 11.4, 12.6, 1.7, 1.7); if (f.Q) f.o.bola(f.Q, 0, 17, 1.7, 1.7); },
  abanico_guerra: (f) => { f.o.ejes(24, 35, 0); const n = 7; for (let i = 0; i < n; i++) { const a = -Math.PI * (0.9 - (i / (n - 1)) * 0.8), b = 0.21, m = i % 2 ? TELA : f.M; f.o.pol(m, [[Math.cos(a) * 5, Math.sin(a) * 5], [Math.cos(a - b) * 25, Math.sin(a - b) * 25], [Math.cos(a) * 27.4, Math.sin(a) * 27.4], [Math.cos(a + b) * 25, Math.sin(a + b) * 25]].map(([x, y]) => [x * 0.88, y] as P2), 1.2, 0.6); } f.o.curva(f.G, Array.from({ length: 11 }, (_, i) => { const a = -Math.PI * (0.92 - i * 0.084); return [Math.cos(a) * 14, Math.sin(a) * 16] as P2; }), 1.8); f.o.bola(f.G, 0, 0, 4, 4); f.o.bola(f.Q ?? CUERO, 0, 0, 1.8, 1.8); f.o.curva(TELA, [[0, 4], [-2.4, 7], [0, 9.4]], 2, 1.4); },
  // ---- arcos y ballestas ----
  arco: (f) => { f.o.ejes(24, 24, 45); f.arco(54, 15, 3.8, f.M); }, arco_largo: (f) => { f.o.ejes(24, 24, 45); const x = f.arco(61, 13, 3.6, f.M, 3); f.o.ejes(24, 24, 45); void x; },
  arco_compuesto: (f) => { f.o.ejes(24, 24, 45); const x = f.arco(52, 16, 4.6, f.M, 5); for (const s of [-1, 1]) f.o.aro(LATON, x, s * 24.6, 3.2, 1.8); f.o.raya(CUERDA, 3, [[x - 3, -24], [x + 2, 24]], false); },
  ballesta: (f) => { f.o.curva(f.M, [[-21, -7], [-14, -15], [0, -18], [14, -15], [21, -7]], 4.4, 4.4); f.o.raya(CUERDA, 4, [[-20, -7], [0, -1], [20, -7]], false); f.o.tubo(f.W, 0, -20, 0, 14, 5.4); f.culata(12, 13, 5, 3); f.o.tubo(NEGRO, 0, -16, 0, 0, 1.4); f.o.tubo(f.G, 0, -22, 0, -15.4, 7); f.punta(-20, -30, 5.4); f.llave(3); },
  ballesta_repeticion: (f) => { f.o.curva(f.M, [[-19, -9], [-12, -16], [0, -18], [12, -16], [19, -9]], 4.4); f.o.raya(CUERDA, 4, [[-18, -9], [0, -3], [18, -9]], false); f.o.tubo(f.W, 0, -20, 0, 14, 5.4); f.culata(12, 13, 5, 3); f.o.pol(f.W, [[-5, -11], [5, -11], [5, 4], [-5, 4]], 1.8, 0.6); f.o.tubo(f.G, -5.6, -8.6, 5.6, -8.6, 2); f.o.tubo(f.G, -5.6, 1.6, 5.6, 1.6, 2); f.o.curva(HIERRO, [[5, 5], [10, 7], [13, 3]], 2.4); f.o.bola(LATON, 13, 3, 2, 2); f.punta(-18, -28, 5); if (f.Q) f.o.bola(f.Q, 0, -3.4, 2, 2); },
  // ---- fuego y vapor ----
  mosquete: (f) => { f.canon(-30, 4, 4.6, 0, 3, 0.9); f.o.tubo(f.W, 2, -14, 2, 6, 3.6); f.culata(3, 21, 5.4, 5); f.llave(5); }, mosquete_largo: (f) => { f.canon(-31.4, 6, 3.8, 0, 4, 0.8); f.o.tubo(f.W, 1.8, -20, 1.8, 8, 3.2); f.o.tubo(LATON, -3.4, -8, -3.4, 3, 2.4); f.culata(5, 20, 5, 5); f.llave(7); f.hoja(-24, -31.4, 2, 1.4, { canal: 0, p: 5, x: 3 }); },
  trabuco: (f) => { f.o.pol(f.M, [[-7.6, -27], [7.6, -27], [3.4, -13], [3, 4], [-3, 4], [-3.4, -13]], 2, 0.6); f.o.tubo(f.G, -8.4, -27, 8.4, -27, 3); f.o.raya(NEGRO, 0, [[-6, -28], [6, -28]]); f.o.tubo(f.G, 0, -12, 0, -10, 8); f.culata(3, 20, 6, 5); f.llave(5); },
  pistola_eter: (f) => { f.o.ejes(23, 24, 45, 1.12); f.canon(-20, 4, 5.4, 0, 2, 1); f.o.tubo(VIDRIO, -4, -10, -4, 1, 4); f.o.tubo(f.G, -4, -11, -4, -9, 5); f.o.tubo(f.G, -4, 0, -4, 2, 5); f.o.bola(VIDRIO, 0, -21, 2.6, 2.6); f.o.curva(f.W, [[0, 4], [3, 9], [9, 14]], 5.6, 6.6); f.llave(4); }, pistola_vapor: (f) => { f.o.ejes(23, 24, 45, 1.12); f.canon(-20, 4, 5.8, 0, 2, 1); f.o.bola(LATON, -5, -3, 4.4, 5.4); f.o.raya(LATON, 1, [[-9, -3], [-1, -3]]); f.o.curva(LATON, [[-5, -8], [-6, -13], [-2, -14]], 1.8); f.o.curva(f.W, [[0, 4], [3, 9], [9, 14]], 5.6, 6.6); f.llave(4); f.vapor(-7, -13); },
  canon_mano: (f) => { f.o.tubo(f.M, 0, -26, 0, 10, 13, 15); f.o.tubo(f.G, 0, -27, 0, -22, 16); f.o.bola(NEGRO, 0, -26.4, 5, 2, false); for (const y of [-12, 0]) f.o.tubo(f.G, 0, y, 0, y + 2.6, 16); f.o.bola(f.M, 0, 11, 7.4, 5); f.culata(13, 11, 5.6, 4); f.o.curva(CUERO, [[-7, 4], [-11, -4], [-7, -11]], 2.6); if (f.Q) f.o.bola(f.Q, 0, -6, 2.4, 2.4); },
  canon_vapor: (f) => { f.o.tubo(f.M, 0, -27, 0, 8, 10, 13); f.o.tubo(f.G, 0, -28, 0, -23.6, 13); f.o.bola(NEGRO, 0, -27.4, 4, 1.6, false); f.o.bola(LATON, 0, 13, 9.4, 8.6); f.o.raya(LATON, 1, [[-8, 13], [8, 13]]); f.o.bola(liso('#f0e8d0'), -2, 11, 2.8, 2.8); f.o.raya(TELA, 3, [[-2, 11], [-0.6, 9.4]]); f.o.curva(LATON, [[7, 9], [10, 0], [6, -8]], 2.8); f.o.tubo(f.G, 0, -8, 0, -5.6, 13); f.o.curva(f.W, [[0, 21], [2, 25], [6, 27]], 5, 5); f.vapor(-9, 3); },
  canon_vapor_metralla: (f) => { f.o.pol(f.M, [[-9.4, -27], [9.4, -27], [5, -12], [5, 8], [-5, 8], [-5, -12]], 2.2, 0.6); f.o.tubo(f.G, -10, -26.6, 10, -26.6, 3.2); f.o.raya(NEGRO, 0, [[-8, -27.6], [8, -27.6]]); f.o.bola(LATON, 0, 11, 8, 7); f.o.tubo(f.G, 0, -11, 0, -8.6, 11); f.o.curva(LATON, [[6, 7], [9, 0], [5, -6]], 2.4); f.culata(15, 11, 5, 4); for (const [x, y] of [[-6, -31], [0, -32], [5, -30.6]]) f.o.chispa('#ffb03a', ...f.o.aCuadro(x, y)); f.vapor(-8, 3); },
  canon_vapor_rotativo: (f) => { for (const x of [-5.4, 5.4, 0]) f.canon(-28, 0, 5, x, 1, 0.3); f.o.tubo(f.G, 0, -20, 0, -17, 17); f.o.tubo(f.G, 0, -6, 0, -3, 17); f.o.tubo(LATON, 0, 0, 0, 12, 17); f.o.raya(LATON, 1, [[-8, 6], [8, 6]]); f.o.curva(HIERRO, [[8, 6], [13, 7], [13, 12]], 2.4); f.o.bola(CUERO, 13, 12, 2.4, 2.4); f.culata(12, 13, 5.4, 4); f.vapor(-10, -1); },
  arpon_vapor: (f) => { f.punta(-20, -31.4, 9); for (const s of [-1, 1]) f.o.pol(f.M, [[0, -19], [s * 6, -14], [s * 1, -15]], 0.9); f.o.tubo(HIERRO, 0, -20, 0, -8, 2.4); f.canon(-11, 7, 7, 0, 2, 1.2); f.o.bola(LATON, 0, 9, 6, 5.4); f.o.aro(CUERDA, -6, 4, 3.6, 2.6); f.culata(12, 13, 5.4, 4); f.llave(8); }, lanzallamas: (f) => { f.o.tubo(liso('#b83a2a', '#ffc0a0', 1.2), -4.6, 3, -4.6, 24, 9); f.o.tubo(f.M, 4.6, 5, 4.6, 26, 8); for (const x of [-4.6, 4.6]) f.o.bola(LATON, x, x < 0 ? 2.6 : 4.6, 3, 2.4); f.o.tubo(f.G, -9.4, 13, 9, 13, 3); f.canon(-19, 3, 5.4, 0, 2, 1.6); f.o.curva(LATON, [[4.6, 4], [8, -4], [3, -9]], 2); f.llama(0, -23.4, 1.15); },
  sierra_vapor: (f) => { f.o.ejes(24, 24, 45); const c: P2 = [0, -13]; for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; f.o.pol(f.M, [[c[0] + Math.cos(a) * 11, c[1] + Math.sin(a) * 11], [c[0] + Math.cos(a + 0.34) * 15.4, c[1] + Math.sin(a + 0.34) * 15.4], [c[0] + Math.cos(a + 0.42) * 11, c[1] + Math.sin(a + 0.42) * 11]], 0.8, 0.7); } f.o.bola(f.M, ...c, 12, 12); f.o.tono((x, y) => { const d = Math.hypot(x - c[0], y - c[1]); return d < 9.6 && d > 8.2 ? -1 : 0; }); f.o.bola(f.G, ...c, 4.4, 4.4); f.o.bola(f.Q ?? NEGRO, ...c, 1.7, 1.7); f.o.pol(HIERRO, [[-4, -9], [4, -9], [5, 9], [-5, 9]], 1.6, 0.5); f.o.bola(LATON, 0, 8, 6.6, 5.4); f.puno(12, 26, 5); f.vapor(-9, 4); },
  // ---- varas de éter ----
  vara_eter: vara('#3aa8f0', '#c8f8ff', () => {}), vara_escarcha: vara('#a8e4ff', '#ffffff', (f, m) => { for (const [x, y] of [[-6, -26], [0, -31], [6.4, -26]]) f.o.pol(m, [[x * 0.5, -23], [x, y], [x * 0.5 + 2.2, -22.4]], 0.9, 0.7); }), vara_vacio: vara('#4a1a78', '#d08aff', (f) => { f.o.aro(liso('#a04af0', '#f0c0ff'), 0, -19.5, 7.6, 1.4, false, 3.4); f.o.bola(NEGRO, 0, -19.5, 2.2, 2.2, false); }),
  vara_tormenta: vara('#f0d02a', '#ffffff', (f) => { for (const p of [[[-3, -24], [-8, -26], [-6, -29], [-10, -31]], [[3.6, -23], [8, -23], [7.4, -26], [11, -27]]] as P2[][]) f.o.curva(liso('#ffe84a', '#ffffff'), p, 1.6, 1.4); }), vara_luz: vara('#ffe9a0', '#ffffff', (f) => { for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.16 + i * 0.17); f.o.pol(liso('#ffd860', '#ffffff'), [[Math.cos(a - 0.2) * 6, -19.5 + Math.sin(a - 0.2) * 6], [Math.cos(a) * 11.6, -19.5 + Math.sin(a) * 11.6], [Math.cos(a + 0.2) * 6, -19.5 + Math.sin(a + 0.2) * 6]], 0.6, 0.8); } }),
};
export const TIPOS_ARMA_DIB = Object.keys(DIB);

// ---------------- las 10 armas de mazmorra, con sus 5 modelos (`f.mod`) ----------------
const COLOR_MOD = ['#c8902c', '#4a9ae8', '#c83a3a', '#58b84a', '#a04af0'], de = (f: F) => liso(COLOR_MOD[f.mod % 5], '#ffffff', 1.3);
const remate = (f: F, x: number, y: number, r = 2.2) => { f.o.bola(f.G, x, y, r + 1, r + 1); f.o.bola(de(f), x, y, r, r); };
Object.assign(DIB, {
  maz_latigo: (f: F) => { const n = f.mod; f.o.ejes(24, 24, 0); const p: P2[] = []; for (let i = 0; i < 24; i++) { const a = 2.5 - i * 0.3, r = 17 - i * 0.42; p.push([3 + Math.cos(a) * r, -1 + Math.sin(a) * r * 0.95]); } f.cadena(p.slice(0, 24)); const [x, y] = p[23]; if (n === 1 || n === 4) f.bola(x, y, 3.4, 7, 2.2); else f.o.pol(f.M, [[x - 3, y], [x, y - 5], [x + 3, y], [x, y + 4]], 1, 0.7); if (n >= 2) for (const k of [4, 9, 14]) f.o.pol(f.M, [[p[k][0] - 2, p[k][1]], [p[k][0] * 1.24, p[k][1] * 1.24], [p[k][0] + 1, p[k][1] + 2]], 0.7, 0.8); f.o.ejes(12, 36, 42); f.o.tubo(f.W, 0, -7, 0, 9, 5); for (let k = -5; k < 9; k += 2.6) f.o.raya(f.W, 0, [[-2.4, k + 1], [2.4, k - 1]]); f.o.tubo(f.G, 0, -9, 0, -6, 7); remate(f, 0, 10); },
  maz_guadana: (f: F) => { const n = f.mod; f.o.ejes(21, 27, 38); f.asta(-20, 27); f.o.curva(CUERO, [[0, 8], [6, 6]], 2.6); const g = [0, 2, -2, 1, 3][n], p: P2[] = [[-2, -22], [8, -25 - g], [17, -21 - g], [23, -13], [26, -3 + g], [17, -10.4], [9, -14.8], [-2, -16]]; f.o.pol(f.M, p, 1.6, 0.58); f.o.raya(f.M, 5, [[23, -7], [17, -12], [9, -16.4], [0, -17.4]]); f.o.raya(de(f), 4, [[2, -20], [9, -21.4], [15, -18]]); if (n === 1 || n === 3) for (const x of [5, 11]) f.o.pol(f.M, [[x, -23], [x + 2, -29], [x + 4, -23]], 0.9, 0.7); if (n === 2 || n === 4) f.o.pol(f.M, [[-1, -22], [-9, -24], [-11, -18], [-1, -16]], 1.2, 0.6); f.union(-22, 6, 6); remate(f, 0, -19, 1.7); },
  maz_mangual: (f: F) => { const n = f.mod; f.asta(0, 29, 4.4); f.o.tubo(f.G, 0, -2, 0, 3, 6); if (n === 3) { f.cadena([[-1, -3], [-3, -6], [-6, -8]]); f.bola(-8.6, -13, 5, 7, 2.8); f.cadena([[1, -3], [4, -4], [8, -4]]); f.bola(12, -5, 5, 7, 2.8); } else { f.cadena([[0, -3], [1.4, -5.8], [3.6, -8.2]]); f.bola(6, -16, [7, 7.6, 6.4, 0, 8][n], [8, 6, 11, 0, 9][n], [3.6, 5, 4, 0, 3][n]); f.o.bola(de(f), 5, -17.4, 2.6, 2.6); } remate(f, 0, 29, 1.6); },
  maz_arpon: (f: F) => { const n = f.mod; f.asta(-12, 28, 3.6); f.punta(-14, -31, 9 + (n % 3)); for (const s of [-1, 1]) { f.o.pol(f.M, [[0, -17], [s * (7 + (n % 2) * 2), -10], [s * 1.4, -12.4]], 1, 0.6); if (n >= 2) f.o.pol(f.M, [[0, -11], [s * 6, -5], [s * 1.4, -7]], 1, 0.6); } f.o.curva(CUERDA, [[2, 0], [7, 3], [6, 9], [1, 10], [5, 15], [9, 14]], 1.8); f.union(-13, 5.4, 4); remate(f, 0, -5, 1.5); },
  maz_ancla: (f: F) => { const n = f.mod; f.o.tubo(n % 2 ? f.W : HIERRO, 0, -20, 0, 26, 4.8); f.o.curva(f.M, [[-15, -13], [-11, -22], [0, -27], [11, -22], [15, -13]], 4.4, 4.4); f.o.curva(f.M, [[0, -27], [11, -22], [15, -13]], 5.4, 4); for (const s of [-1, 1]) f.o.pol(f.M, [[s * 10, -13], [s * 16, -8], [s * 19, -18], [s * 14, -16]], 1.2, 0.65); f.o.tubo(f.G, -8, 12, 8, 12, 3.8, 3.8, true, true); f.o.aro(f.G, 0, 27, 4, 2.4); if (n >= 2) f.o.curva(CUERDA, [[-3, 4], [3, 0], [-3, -4], [3, -8], [-2, -12]], 1.8); if (n === 4) f.punta(-26, -33, 6); remate(f, 0, -22, 2.2); },
  maz_sable_pistola: (f: F) => { const n = f.mod; f.hoja(9, -30, 6.4 + (n % 3) * 0.6, 6, { filo: true, curva: [8, 4, 10, 6, 2][n], p: 9, barriga: 0.8, diente: n === 2 }); f.o.tubo(HIERRO, 5, -8, 4, 10, 4.4); f.o.tubo(f.G, 5, -9.4, 5, -7, 5.6); f.o.tubo(f.G, 4.4, 0, 4.4, 2, 5.4); f.o.curva(f.W, [[0, 10], [1, 17], [6, 24]], 5.4, 6.4); f.guarda(9, 13); f.o.curva(f.G, [[4, 12], [8, 15], [6.4, 20]], 1.6); remate(f, 0, 9, 1.7); },
  maz_lanza_canon: (f: F) => { const n = f.mod; f.asta(-4, 29, 4); f.canon(-20, 0, 8 + (n % 2), 0, 2, 1.4); f.hoja(-18, -32, 5, 4, { p: 7, canal: 0, x: -5.6 }); if (n >= 2) f.hoja(-18, -30, 5, 4, { p: 7, canal: 0, x: 5.6 }); f.o.bola(LATON, 0, 2, 5.4, 4.4); if (n % 2) f.o.curva(LATON, [[5, 2], [9, -4], [4.6, -10]], 2.2); remate(f, 0, 2, 2); },
  maz_guantelete: (f: F) => { const n = f.mod; f.o.ejes(24, 24, 24); for (const x of [-7.4, 7.4]) { f.o.tubo(HIERRO, x * 1.24, 4, x * 1.24, 18, 3); f.o.tubo(LATON, x * 1.24, 10, x * 1.24, 18, 4.6); } f.o.pol(f.M, [[-7.4, 2], [7.4, 2], [10.4, 20], [-10.4, 20]], 2.2, 0.58); f.o.pol(f.M, [[-10, -12], [9, -13], [10.4, 0], [6, 5], [-8, 5], [-11, 0]], 2.6, 0.62); for (let i = 0; i < 4; i++) f.o.bola(f.M, -7.6 + i * 5, -12.4, 2.9, 4); for (let i = 0; i < 4; i++) { if (n === 1 || n === 4) f.o.pol(f.M, [[-9.4 + i * 5, -15], [-7.6 + i * 5, -21], [-5.8 + i * 5, -15]], 0.9, 0.8); else f.o.bola(f.G, -7.6 + i * 5, -14, 1.3, 1.3); } f.o.curva(f.M, [[-10, -2], [-14, -5], [-12, -11]], 5, 4.4); f.o.tubo(f.G, -9, 6.6, 9, 6.6, 3.4); f.o.tubo(f.G, -11, 19, 11, 19, 3.4); if (n >= 2) f.vapor(13, 1); remate(f, 0, -2.6, 3); },
  maz_chakram: (f: F) => { const n = f.mod, k = [6, 8, 4, 10, 3][n]; f.o.ejes(24, 24, 0); for (let i = 0; i < k; i++) { const a = (i / k) * Math.PI * 2 + 0.2, b = a + 0.5; f.o.pol(f.M, [[Math.cos(a - 0.12) * 13, Math.sin(a - 0.12) * 13], [Math.cos(b) * 22.4, Math.sin(b) * 22.4], [Math.cos(b + 0.1) * 13, Math.sin(b + 0.1) * 13]], 1.2, 0.68); } f.o.aro(f.M, 0, 0, 13, 6.4); f.o.aro(de(f), 0, 0, 13, 1.6, false); f.o.aro(f.G, 0, 0, 9.6, 1.6, false); if (n % 2) f.o.tubo(CUERO, 0, -9, 0, 9, 4); f.o.tubo(CUERO, -9, 0, 9, 0, 4); remate(f, 0, 0, 2); for (let i = 0; i < 3; i++) f.o.brillo('#c8f4ff', 24 + Math.cos(i * 2.1 + 0.6) * 13, 24 + Math.sin(i * 2.1 + 0.6) * 13); },
  maz_baculo_aurora: (f: F) => { const n = f.mod, m = liso(['#4affc0', '#5ac8ff', '#ff7ad0', '#b8ff5a', '#a880ff'][n], '#ffffff', 1.4); f.asta(-10, 29, 3.4); if (n % 2) for (const s of [-1, 1]) f.o.curva(f.G, [[0, -9], [s * 7, -12], [s * 9, -20], [s * 4, -28]], 3, 1.4); else f.o.aro(f.G, 0, -20, 8.4, 2.4); f.o.pol(m, [[0, -29.4], [4.6, -20], [0, -11.4], [-4.6, -20]], 2, 0.7); f.o.raya(m, 5, [[-0.6, -27], [-0.6, -14]]); f.union(-11.4, 5.6, 4); f.o.curva(m, [[2, -8], [7, -6], [5, -1], [9, 2]], 1.8, 1.2); if (n >= 2) f.o.curva(m, [[-2, -8], [-7, -5], [-5, 0], [-9, 4]], 1.8, 1.2); },
} satisfies Record<string, (f: F) => void>);
export const TIPOS_MAZ_DIB = Object.keys(DIB).filter((t) => t.startsWith('maz_'));

/** El detalle del efecto, encima del arma ya hecha: brasas, gotas de veneno, escarcha, chispas… por la parte de la punta. */
function efecto(f: F, e: string) {
  const c = COLOR_EFECTO[e]; if (!c) return; const { o } = f, m = liso(c[0], c[1], 1.2), L = o.L, llenos: P2[] = [];
  for (let j = 1; j < L - 1; j++) for (let i = 1; i < L - 1; i++) if (o.p[j * L + i] && i - j > -L * 0.05) llenos.push([i, j]); // media arma de arriba a la derecha
  const lleno = (i: number, j: number) => !!o.p[j * L + i], u = o.paso, borde = llenos.filter(([i, j]) => !lleno(i - 1, j) || !lleno(i, j - 1)), bajo = llenos.filter(([i, j]) => !lleno(i, j + 1)), cada = (l: P2[], n: number): P2[] => { const p = Math.max(1, Math.floor(l.length / n)); return l.filter((_, k) => k % p === p >> 1); };
  if (!llenos.length) return;
  const tinte = (l: P2[], k: number) => { for (const [i, j] of l) o.p[j * L + i] = { m, k }; };
  if (e === 'sangrado') { tinte(borde.filter((_, k) => k % 5 !== 4), 3); for (const [i, j] of cada(bajo, 3)) for (let k = 0; k < 3; k++) o.chispa(k === 2 ? c[1] : c[0], i * u, (j + 1 + k) * u); }
  else if (e === 'veneno') { tinte(borde.filter((_, k) => k % 3 !== 2), 3); tinte(cada(llenos, 8), 4); for (const [i, j] of cada(bajo, 4)) for (let k = 0; k < 2; k++) o.chispa(k ? c[1] : c[0], i * u, (j + 1 + k * 2) * u); }
  else if (e === 'quemadura') { tinte(borde, 3); tinte(cada(borde, borde.length / 3), 5); cada(borde, 9).forEach(([i, j], n) => { const h = 2 + (n * 5) % 4; for (let k = 1; k <= h; k++) for (let a = 0; a < (k < h - 1 ? 2 : 1); a++) o.chispa(k === 1 ? c[1] : k === h ? '#e8401a' : c[0], (i - a - (k >> 2)) * u, (j - k) * u); }); }
  else if (e === 'congelar') { tinte(borde.filter((_, k) => k % 4 !== 3), 5); tinte(cada(llenos, 10), 4); cada(bajo, 7).forEach(([i, j], n) => { const h = 2 + n % 3; for (let k = 1; k <= h; k++) o.chispa(k === h ? c[0] : c[1], i * u, (j + k) * u); }); for (const [i, j] of cada(borde, 2)) o.brillo(c[1], (i - 3) * u, (j - 3) * u); }
  else if (e === 'rayo') { for (const [i, j] of cada(borde, 3)) for (const [a, b] of [[0, 0], [-1, -1], [-2, -1], [-2, -2], [-3, -3], [-4, -3]]) o.chispa(a % 2 ? c[1] : c[0], (i + a - 1) * u, (j + b - 1) * u); tinte(cada(borde, 6), 5); }
  else { tinte(cada(borde, 5), 5); for (const [i, j] of cada(borde, e === 'bendito' ? 3 : 2)) o.brillo(c[0], (i - 2) * u, (j - 2) * u); }
}

/** Dibuja un arma (o null si ese tipo no tiene diseño). */
export function obraArma(d: DatosArma, L: Lado): Obra | null {
  const dib = DIB[d.tipo]; if (!dib) return null;
  let f!: Forja; const o = Obra.encajar(L, (q) => { f = new Forja(q.ejes(24, 24, 45), d); dib(f); }, `a${d.tipo}${d.calidad}${d.modelo ?? ''}`);
  if (d.efecto) efecto(f, d.efecto);
  if (d.calidad >= 5) { o.brillo('#fff0a0', 7, 9, L === 48); o.brillo('#fff0a0', 41, 38); }
  return o;
}
