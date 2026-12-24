// FIGURAS: soldados, saurios y demás gente del mapa, modeladas con volumen a 3 píxeles por casilla de dibujo (como el Rey) y con cada
// fotograma POSADO de verdad (rodillas, codos, arma en la mano), no sacado de mover trozos. Aquí, el lápiz: coordenadas en casillas de
// dibujo con la Y hacia ARRIBA desde el suelo, el centro de los pies en x = 0 y un giro para todo el cuerpo (los que caen).
import { Modelo, type Op, type P2 } from '../cuerpos';
import { marcar, densidad } from '../hd';

/** píxeles por casilla de dibujo */
export const ZF = 3;
export type V2 = [number, number];
export type Px = (x: number, y: number, col: string, w?: number, h?: number) => void;

/** `e` = casillas de dibujo por unidad (una persona mide 16 unidades); `Z` = píxeles por casilla: los gigantes son la misma clase de figura con más detalle, no un dibujo estirado */
let e = 1, Zp = ZF;
export function conEscala<T>(escala: number, z: number, f: () => T): T { const a = e, b = Zp; e = escala; Zp = z; try { return f(); } finally { e = a; Zp = b; } }
/** solo para las pruebas: casillas de más a cada lado y arriba, para ver qué se perdería fuera del lienzo de verdad */
let margen = 0;
export function conMargen<T>(n: number, f: () => T): T { const a = margen; margen = n; try { return f(); } finally { margen = a; } }
/** lo que se alza todo el dibujo (casillas): lo pone `sinHundir` */
let alza = 0;
/** cuánto se hunde bajo el lienzo (casillas) lo dibujado por un cuerpo tumbado: también lo oscuro, que no se nota en el contorno */
let hondo = 0;
/** Un caído o un arma baja pueden quedar por debajo del suelo y salir cortados: se alza de píxel en píxel hasta que la última fila es solo contorno. */
export function sinHundir(f: () => HTMLCanvasElement): HTMLCanvasElement {
  hondo = 0; let c = f();
  const p = densidad(c), paso = Math.max(1, Math.round((c.height - margen * p) / 80)); // en los gigantes, a saltos: volver a dibujarlos cuesta
  try { const h0 = hondo > 0.02 ? Math.ceil(hondo * p) / p : 0; if (h0) { alza = h0; c = f(); } for (let k = 1; k <= 14 && hundido(c); k++) { alza = h0 + (k * paso) / p; c = f(); } } finally { alza = 0; }
  return c;
}
function hundido(c: HTMLCanvasElement) { const d = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, c.height - 1, c.width, 1).data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] && d[i] + d[i + 1] + d[i + 2] > 190) return true; return false; }

export class Lapiz {
  m: Modelo; /** se suma a la profundidad: lo del jinete va por delante de la montura */ capa = 0; /** los que se deshacen al morir: ancho, alto y grosor */ apl: [number, number, number] = [1, 1, 1]; det: ((p: Px) => void)[] = []; private sen: number; private cos: number; private e = e; private Z = Zp; /** lienzo en casillas */ private cw: number; private ch: number;
  /** w×h unidades; `giro` (radianes, hacia atrás) alrededor de (gx, gy); `dx`, `dy` mueven todo */
  constructor(public w: number, public h: number, giro = 0, private gx = 0, private gy = 0, public dx = 0, public dy = 0) { this.cw = Math.ceil(w * e) + margen * 2; this.ch = Math.ceil(h * e) + margen; this.m = new Modelo(this.cw - 2, this.ch - 2, Zp); this.sen = Math.sin(giro); this.cos = Math.cos(giro); }
  /** de unidades de la figura a casillas del modelo */
  a(x: number, y: number): P2 { const X = x * this.apl[0] - this.gx, Y = y * this.apl[1] - this.gy, k = this.e; return [this.cw / 2 - 1 + (this.gx + X * this.cos - Y * this.sen + this.dx) * k, this.ch - 1.55 - (this.gy + X * this.sen + Y * this.cos + this.dy) * k - alza]; }
  private op(o: Op, s: number, z: number): Op { return { textura: 'liso', ...o, suave: (o.suave ?? s) * this.e, z: (z + this.capa) * this.e }; }
  cap(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, c: string, z = 0, o: Op = {}) { const [a, b] = this.a(x0, y0), [d, f] = this.a(x1, y1), k = this.e * this.apl[2]; if (Math.abs(this.sen) > 0.7) hondo = Math.max(hondo, Math.max(b + r0 * k, f + r1 * k) + 1 + 1 / this.Z - this.ch); this.m.cap(a, b, r0 * k, d, f, r1 * k, c, this.op(o, 0.5, z)); }
  bola(x: number, y: number, r: number, c: string, z = 0, o: Op = {}) { this.cap(x, y, r, x + 0.01, y, r, c, z, o); }
  curva(p: V2[], r0: number, r1: number, c: string, z = 0, o: Op = {}, n = 8) { this.m.curva(p.map(([x, y]) => this.a(x, y)), r0 * this.e * this.apl[2], r1 * this.e * this.apl[2], c, this.op(o, 0.4, z), n); }
  tri(a: V2, b: V2, c: V2, col: string, z = 0, luz = 0) { this.m.tri(this.a(...a), this.a(...b), this.a(...c), col, (z + this.capa) * this.e, luz); }
  cuad(a: V2, b: V2, c: V2, d: V2, col: string, z = 0, luz = 0) { this.tri(a, b, c, col, z, luz); this.tri(a, c, d, col, z, luz); }
  /** detalles a píxel (ojos, costuras, hebillas), encima de todo; x, y = esquina de arriba a la izquierda */
  px(f: (p: Px) => void) { const { dx, dy } = this; this.det.push((p) => { [this.dx, this.dy] = [dx, dy]; f(p); }); }
  acabar(): HTMLCanvasElement {
    const { c, ctx } = this.m.pintar(), tumbado = Math.abs(this.sen) > 0.7, { e: k, Z } = this;
    const p: Px = (x, y, col, w = 1 / 3, h = 1 / 3) => {
      const [a, b] = this.a(tumbado ? x + w / 2 : x, tumbado ? y - h / 2 : y); if (tumbado) [w, h] = [h, w];
      const W = Math.max(1, Math.round(w * k * Z)), H = Math.max(1, Math.round(h * k * Z)), X = Math.round((a + 1 - (tumbado ? (w * k) / 2 : 0)) * Z), Y = Math.round((b + 1 - (tumbado ? (h * k) / 2 : 0)) * Z);
      ctx.fillStyle = col; ctx.fillRect(X, Y, W, H);
    };
    for (const f of this.det) f(p);
    return marcar(c, Z);
  }
}
/** dónde queda la rodilla (o el codo) entre `a` y `b` con huesos de largo `l`, doblando hacia `s` (1 = derecha) */
export function codo(a: V2, b: V2, l: number, s: number): V2 {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(0.01, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(0, l * l - (d * d) / 4));
  return [(a[0] + b[0]) / 2 + (-dy / d) * h * s, (a[1] + b[1]) / 2 + (dx / d) * h * s];
}
/** punto a distancia `q` de `o` en la dirección `ang` (0 = arriba, positivo = hacia delante) y `l` de lado */
export const punta = (o: V2, ang: number, q: number, l = 0): V2 => [o[0] + Math.sin(ang) * q + Math.cos(ang) * l, o[1] + Math.cos(ang) * q - Math.sin(ang) * l];
