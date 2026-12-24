// v0.99.386: PERSONAS con volumen (Rey y vecinos): el mismo modelado que los animales, en el hueco de siempre (16×16 casillas de dibujo,
// los pies en la fila 15). Todo se describe en esas casillas; `Z` dice cuántos píxeles tiene cada una (vecinos 2, Rey 3).
import { Modelo, mez, type Op, type P2 } from './cuerpos';
import { tono } from './criaturas';

export interface Persona {
  piel: string; pelo: string; ojos: string; ropa: string; ropa2: string; calza: string; bota: string; cinto?: string; hebilla?: string;
  peinado: 'corto' | 'rizado' | 'largo' | 'coleta' | 'calvo' | 'mono' | 'trenzas'; barba?: 'ninguna' | 'bigote' | 'perilla' | 'barba' | 'larga'; ella?: boolean;
  vestido?: boolean; delantal?: string; camisa?: string; capa?: string; cuello?: string; joyaCuello?: string;
  tocado?: string; tocado2?: string; sombrero?: string; marca?: string; complemento?: string;
  /** peto rojo con cruz BLANCA (sanadores) */ cruz?: boolean; /** antifaz */ antifaz?: boolean;
}
/** Trabajando, de lado y mirando a la derecha: dónde va la mano, el ángulo de la herramienta (0 = arriba, + = adelante) y quién la dibuja. */
export interface Obra { mano: P2; otra?: P2; ang: number; incl?: number; baja?: number; util: (h: Util) => void }
export interface Util {
  /** punto a distancia q de la mano siguiendo la herramienta, y s de lado (+ = hacia delante o abajo) */ en: (q: number, s?: number) => P2;
  cap: (a: P2, r0: number, b: P2, r1: number, c: string, z?: number) => void; tri: (a: P2, b: P2, c: P2, col: string, z?: number, luz?: number) => void; curva: (p: P2[], r0: number, r1: number, c: string, z?: number) => void;
  /** a píxel, encima de todo */ px: (x: number, y: number, col: string, w?: number, h?: number) => void;
}
/** lienzo de quien trabaja: más ancho y alto que el de siempre (16×16), con los pies en la fila 25 y el centro en 17 */
export const OBRA_W = 34, OBRA_H = 26;
type Px = (x: number, y: number, col: string, w?: number, h?: number, suelto?: boolean) => void;

/** dir: 0 de frente, 1 de espaldas, 2 a la derecha, 3 a la izquierda. fr: 0 de pie, 1 paso, 2 zancada, 3 zancada contraria. */
export function persona(q: Persona, dir: number, fr: number, Z: number, ob?: Obra, aire = 0): HTMLCanvasElement { // `aire`: filas de más por arriba, para los sombreros altos
  const E = ob ? 10 : aire, lado = dir >= 2, frente = dir === 0, u = 1 / Z, m = ob ? new Modelo(OBRA_W + 2, OBRA_H + 2, Z) : new Modelo(18, 18 + aire, Z), sube = ob ? ob.baja ?? 0 : fr === 1 ? -0.25 : fr === 4 ? 1 / Z : fr >= 2 ? 0.12 : 0, zan = fr === 2 ? 1 : fr === 3 ? -1 : 0, incl = ob?.incl ?? 0; // fr 4: quieto, al soltar el aire · // el modelo deja 1 casilla de margen: se recorta al final
  const X = ob ? OBRA_W / 2 + 1 : 8 + 1, XH = X + incl, dy = 1 + sube + E, ix = (y: number) => Math.max(0, Math.min(1, (11.3 - y) / 5)) * incl, liso: Op = { textura: 'liso' }, det: ((p: Px) => void)[] = [];
  const cap = (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, c: string, z = 0, fijo = false) => m.cap(X + x0 + (fijo ? 0 : ix(y0)), y0 + (fijo ? 1 + E : dy), r0, X + x1 + (fijo ? 0 : ix(y1)), y1 + (fijo ? 1 + E : dy), r1, c, { ...liso, z, suave: 0.5 });
  const cur = (pts: P2[], r0: number, r1: number, c: string, z = 0, pelo = false) => m.curva(pts.map(([x, y]): P2 => [X + x + ix(y), y + dy]), r0, r1, c, { z, textura: pelo ? 'pelo' : 'liso', suave: 0.4 }, 9);
  const v = q.vestido, mano = q.piel, hx = lado ? 0.35 : 0, hy = 4.75;

  // ---- piernas y botas
  const pierna = (x: number, paso: number, alza: number, z: number, osc: boolean) => {
    const c = osc ? tono(q.calza, -0.25) : q.calza, b = osc ? tono(q.bota, -0.25) : q.bota;
    cap(x, 11.6, 0.95, x + paso * 0.5, 13.4 - alza * 0.6, 0.85, v ? tono(q.piel, -0.15) : c, z, true); cap(x + paso * 0.6, 13.5 - alza * 0.8, 0.95, x + paso, 14.15 - alza, 0.92, b, z + 0.1, true);
    if (lado) cap(x + paso, 14.3 - alza, 0.72, x + paso + 0.85, 14.4 - alza, 0.62, b, z + 0.1, true); else if (frente) cap(x + paso, 14.45 - alza, 0.72, x + paso, 14.5 - alza, 0.72, b, z + 0.4, true);
  };
  if (ob) { pierna(-0.5, -1.5, 0, -1.2, true); pierna(0.3, 1.6, 0, 0, false); }
  else if (lado) { pierna(-0.35, -zan * 1.7, fr === 1 ? 0.7 : 0, -1.2, true); pierna(0.15, zan * 1.7, 0, 0, false); }
  else { pierna(-1.2, 0, zan > 0 ? 0.9 : fr === 1 ? 0.3 : 0, 0, false); pierna(1.2, 0, zan < 0 ? 0.9 : 0, 0, false); }

  // ---- capa y tronco
  if (q.capa) {
    const c = q.capa, vu = zan ? 0.5 : 0;
    if (lado) cur([[-1.1, 7.9], [-2.4, 9.5], [-2.5 - vu, 11.5], [-2.7 - vu * 2, 13.3]], 1.15, 1.5, c, -0.9);
    else if (frente) { cap(-2.2, 8.4, 1, -2.9 - vu * 0.3, 13, 1.15, tono(c, -0.15), -2.5); cap(2.2, 8.4, 1, 2.9 + vu * 0.3, 13, 1.15, tono(c, -0.15), -2.5); }
    else for (let i = -2; i <= 2; i++) cap(i * 0.85, 8.4, 1.15, i * 1.2, 13.1 + (i % 2 ? 0 : 0.25), 1.05, i % 2 ? c : tono(c, -0.07), 2.4);
  }
  const an = lado ? 0.72 : 1, tr = q.ella ? 0.9 : 1;
  cap(lado ? 0 : -0.85 * tr, 8.6, 1.65 * tr, lado ? 0 : 0.85 * tr, 8.6, 1.65 * tr, q.ropa, 0.1); // hombros
  if (v) { cap(0, 9.4, 1.7 * an, 0, 10.6, 1.6 * an, q.ropa, 0.1); for (const i of [-1, 0, 1]) cap(i * 0.7 * an, 10.8, 1.35, i * 1.55 * an + (lado ? -zan * 0.2 : 0), 13.05, 1.3, i ? q.ropa : tono(q.ropa, 0.04), 0.15); }
  else { cap(lado ? 0 : -0.55, 9.6, 1.85 * an, lado ? 0 : -0.65, 11.3, 1.75 * an, q.ropa, 0.1); cap(lado ? 0 : 0.55, 9.6, 1.85 * an, lado ? 0 : 0.65, 11.3, 1.75 * an, q.ropa, 0.1); }

  // ---- brazos
  const brazo = (s: number, bal: number, z: number, osc: boolean) => {
    const c = osc ? tono(q.ropa, -0.22) : q.ropa, x0 = lado ? -0.05 : s * 2.35, x1 = lado ? bal * 0.9 : s * 2.95, x2 = lado ? bal * 1.9 + 0.35 : s * 2.85, a = lado ? Math.abs(bal) * 0.5 : bal * 0.7;
    cap(x0, 8.4, 1.0, x1, 10, 0.88, c, z); cap(x1, 10, 0.88, x2, 11.1 - a, 0.76, q.camisa && !osc ? tono(c, 0.06) : c, z); cap(x2, 11.75 - a, 0.74, x2 + (lado ? 0.15 : 0), 11.95 - a, 0.7, osc ? tono(mano, -0.18) : mano, z + 0.05);
  };
  if (ob) { // manos en la herramienta
    const h = ob.mano, sn = Math.sin(ob.ang), cs = Math.cos(ob.ang), en = (q: number, s = 0): P2 => [h[0] + sn * q + cs * s, h[1] - cs * q + sn * s], ab = (p: P2): P2 => [X + p[0], p[1] + dy];
    const alcanza = (o: P2, c: string, piel: string, z: number, atras: number) => { const a: P2 = [ix(8.4) + atras, 8.4], d = Math.max(0.1, Math.hypot(o[0] - a[0], o[1] - a[1])), k = Math.sqrt(Math.max(0, 5 - (d * d) / 4)), e: P2 = [(a[0] + o[0]) / 2 - ((o[1] - a[1]) / d) * k, (a[1] + o[1]) / 2 + ((o[0] - a[0]) / d) * k]; const L = (p: P2, r0: number, q2: P2, r1: number, cc: string, zz: number) => m.cap(...ab(p), r0, ...ab(q2), r1, cc, { ...liso, z: zz, suave: 0.5 }); L(a, 1, e, 0.88, c, z); L(e, 0.88, o, 0.74, c, z); L(o, 0.8, [o[0] + 0.05, o[1]], 0.8, piel, z + 0.5); };
    if (ob.otra) alcanza(ob.otra, tono(q.ropa, -0.22), tono(mano, -0.1), 2, 0.5);
    ob.util({ en, cap: (a, r0, b, r1, c, z = 2.6) => m.cap(...ab(a), r0, ...ab(b), r1, c, { ...liso, z, suave: 0.4 }), tri: (a, b, c, col, z = 2.7, luz = 0.35) => m.tri(ab(a), ab(b), ab(c), col, z, luz), curva: (p, r0, r1, c, z = 2.6) => m.curva(p.map(ab), r0, r1, c, { ...liso, z, suave: 0.4 }, 8), px: (x, y, col, w = u, h2 = u) => det.push((p) => p(x, y, col, w, h2, true)) });
    alcanza(h, q.ropa, mano, 3, 0);
  } else if (lado) { brazo(1, zan || (fr === 1 ? 0.2 : 0), -1.8, true); brazo(1, -zan || (fr === 1 ? -0.2 : 0), 1.7, false); }
  else { brazo(-1, zan > 0 ? 0 : zan < 0 ? 1 : 0, 0.7, false); brazo(1, zan > 0 ? 1 : 0, 0.7, false); }

  // ---- cabeza
  cap(hx - 0.1, 7.2, 0.95, hx - 0.1, 7.7, 1, tono(q.piel, -0.18), 0.2);
  const cabZ = 1.2, H = q.pelo;
  if (lado) { cap(hx, hy, 2.72, hx + 0.25, hy + 0.3, 2.5, q.piel, cabZ); cap(hx + 2.5, hy + 0.35, 0.5, hx + 2.9, hy + 0.55, 0.36, q.piel, cabZ); cap(hx - 0.35, hy + 0.35, 0.5, hx - 0.3, hy + 0.75, 0.4, tono(q.piel, -0.08), cabZ + 1.6); }
  else { cap(-0.25, hy, 2.75, 0.25, hy, 2.75, q.piel, cabZ); cap(0, hy + 0.9, 2.1, 0, hy + 1, 2.1, q.piel, cabZ); for (const s of [-1, 1]) cap(s * 2.85, hy + 0.3, 0.5, s * 2.85, hy + 0.7, 0.42, tono(q.piel, s > 0 ? -0.12 : 0), 0.7); }
  // pelo
  const pe = q.peinado, P = (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, z: number, c = H) => m.cap(XH + x0, y0 + dy, r0, XH + x1, y1 + dy, r1, c, { z, textura: 'pelo', suave: 0.5 });
  if (pe !== 'calvo') {
    if (dir === 1) { P(-0.35, 4.3, 2.95, 0.35, 4.3, 2.95, 1.7); P(0, 5.4, 2.55, 0, 5.8, 2.3, 1.7); }
    else if (lado) { P(hx - 0.55, 3.75, 2.75, hx + 0.6, 3.1, 2.15, cabZ + 0.35); P(hx - 1.55, 4.8, 1.65, hx - 1.6, 5.9, 1.2, cabZ + 0.45); P(hx + 1.2, 2.75, 1.25, hx + 2.1, 3.15, 0.8, cabZ + 0.7); }
    else { P(-0.5, 3.35, 2.75, 0.5, 3.35, 2.75, 0.75); P(-2.55, 3.8, 0.85, -2.75, 5.3, 0.55, 1.6); P(2.55, 3.8, 0.85, 2.75, 5.3, 0.55, 1.6); P(-1.9, 2.75, 1.05, 0.5, 2.35, 0.95, 2.2); P(0.5, 2.35, 0.95, 2.1, 2.9, 0.85, 2.2); P(-0.9, 3.1, 0.6, -1.6, 3.4, 0.4, 2.4); }
    if (pe === 'rizado') for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI; m.bola(XH + hx + Math.cos(a) * 2.8, 3.9 + dy + Math.sin(a) * 2.3, 0.95, i % 2 ? H : tono(H, 0.1), { z: 2.2 }); }
    if (pe === 'largo') { if (dir === 1) for (const i of [-1.6, 0, 1.6]) P(i, 6, 1.5, i * 1.05, 9.6, 0.9, 2.6); else if (lado) cur([[hx - 1.6, 5], [hx - 2.3, 7], [hx - 1.9, 9.4]], 1.5, 0.7, H, 1.9, true); else for (const s of [-1, 1]) cur([[s * 2.7, 4.6], [s * 3.2, 6.8], [s * 2.6, 9.2]], 0.95, 0.6, H, 1.55, true); }
    if (pe === 'coleta') { if (dir === 1) { cap(0, 5.6, 0.75, 0, 5.8, 0.75, '#c8a040', 3.4); cur([[0, 6.2], [0.4 + zan * 0.4, 8], [zan * 0.5, 9.8]], 1, 0.35, H, 3.4, true); } else if (lado) { cap(hx - 2.7, 4.1, 0.6, hx - 2.7, 4.3, 0.6, '#c8a040', 1.6); cur([[hx - 3.1, 4.4], [hx - 4.2, 6.2], [hx - 3.4 - Math.abs(zan) * 0.5, 8.6]], 0.95, 0.35, H, 1.5, true); } }
    if (pe === 'mono') { if (dir === 1) m.bola(XH, 2.5 + dy, 1.35, H, { z: 3, textura: 'pelo' }); else m.bola(XH + (lado ? hx - 2 : 0), (lado ? 1.7 : 0.95) + dy, 1.3, H, { z: lado ? 1.4 : 0, textura: 'pelo' }); }
    if (pe === 'trenzas') for (const s of lado ? [1] : [-1, 1]) { const x = lado ? hx - 1.7 : s * 2.75; for (let i = 0; i < 4; i++) m.bola(XH + x + (i % 2 ? 0.15 : -0.15), 6.1 + i * 1.05 + dy, 0.75 - i * 0.06, i % 2 ? H : tono(H, 0.12), { z: dir === 1 ? 3 : 2.2 }); m.bola(XH + x, 10 + dy, 0.45, '#d85a4a', { z: 3 }); }
  }
  // barba
  const ba = q.barba ?? 'ninguna';
  if (!(dir === 1)) {
    const b0 = lado ? hx + 1.3 : 0;
    if (ba === 'barba' || ba === 'larga') { if (lado) { P(hx + 0.2, 6.5, 0.9, hx + 1.9, 6.9, 1.05, 2.3); } else { P(-2.1, 5.7, 0.6, -1.4, 6.9, 1, 2.2); P(2.1, 5.7, 0.6, 1.4, 6.9, 1, 2.2); P(-0.9, 7.15, 1.05, 0.9, 7.15, 1.05, 2.35); } }
    if (ba === 'larga') P(b0, 7.4, 1.4, b0 + (lado ? 0.3 : 0), 9.6, 0.6, 2.7);
    if (ba === 'perilla') P(b0 + (lado ? 0.8 : 0), 7, 0.6, b0 + (lado ? 0.9 : 0), 7.7, 0.35, 2.6);
  }
  tocado(m, q, XH + hx, dy, lado, dir, det, X);
  if (q.complemento === 'cuernos') for (const s of [-1, 1]) m.curva([[XH + hx + s * (lado ? 1 : 2.3), 2.7 + dy], [XH + hx + s * (lado ? 1.6 : 4), 2.2 + dy], [XH + hx + s * (lado ? 1.4 : 3.8), 0.95 + dy]], 0.6, 0.22, '#e8dcc0', { z: !lado ? 2.6 : s > 0 ? -0.5 : 3.6 }, 7); // las puntas, por debajo de la fila 0,6: con el contorno y el rebote del paso, más arriba se cortan

  // ---- a píxeles: cara, cinturón, botones…
  const { c, ctx } = m.pintar();
  const p: Px = (x, y, col, w = u, h = u, suelto = false) => { ctx.fillStyle = col; ctx.fillRect(Math.round((X + x + (suelto || y < 7.5 ? 0 : ix(y)) + 1) * Z), Math.round((y + dy + 1) * Z), Math.max(1, Math.round(w * Z)), Math.max(1, Math.round(h * Z))); };
  const pielO = tono(q.piel, -0.3), pest = q.ella ? '#2a1812' : tono(H, -0.35), ma = q.marca, co = q.complemento, W = lado ? 1.4 : 2.35;
  if (!q.capa || dir !== 1) { // cinturón y pliegues
    if (!v || !q.delantal) { const y = v ? 10.1 : 10.55, w = lado ? 1.35 : v ? 1.65 : 2.35; p(-w, y, q.cinto ?? '#4a2e1a', w * 2, 2 * u * (Z > 2 ? 1 : 0.5)); if (q.hebilla && dir !== 1) p(lado ? 0.7 : -0.4, y - u * 0, q.hebilla, 0.8, 2 * u * (Z > 2 ? 1 : 0.5)); }
    if (!v) p(-W + u, 12.65, tono(q.ropa, -0.35), W * 2 - 2 * u, u);
  }
  if (q.delantal) { const d = q.delantal, dO = tono(d, -0.18); if (frente) { p(-1.2, 8.6, d, 2.4, 1.5); p(-1.7, 10.1, d, 3.4, 2.9); p(-1.7, 10.1, dO, 3.4, u); p(-1.7, 12.7, dO, 3.4, u); p(1.7 - u, 10.4, dO, u, 2.4); } else if (lado) { const w = v ? 1.4 : 1; p(0.4, 8.7, d, 0.9, 1.4); p(0.3, 10.1, d, w, 2.8); p(0.3, 10.1, dO, w, u); } else { p(-2, 10.1, d, 4, 0.5); p(-0.5, 10.5, d, 1, 1.4); } }
  if (q.camisa && frente) { p(-0.8, 7.9, q.camisa, 1.6, 2.4); p(-u / 2, 8.2, tono(q.camisa, -0.3), u, 2); }
  if (q.cuello && !(dir === 1 && q.peinado === 'largo')) { if (dir === 1) p(-2.3, 7.55, q.cuello, 4.6, 0.8); else if (lado) p(-1.6, 7.6, q.cuello, 3, 0.8); else { p(-2.2, 7.6, q.cuello, 4.4, 0.7); p(-1, 8.3, q.cuello, 2, 0.6); p(-0.5, 8.9, q.cuello, 1, 0.5); } if (Z >= 3) for (let i = -2; i < 2.4; i += 1.1) p(i, 7.8, '#3a2a24'); if (q.joyaCuello) p(lado ? 0.9 : -0.34, 7.75, q.joyaCuello, 0.67, 0.67); }
  if (q.cruz) { const x = lado ? 0.2 : -1; if (dir !== 1) { p(x, 8.2, '#c8282c', 2, 2); p(x + 0.8, 8.5, '#ffffff', 0.4, 1.4); p(x + 0.3, 9, '#ffffff', 1.4, 0.4); } }
  if (dir !== 1) cara((x, y, col, w, h) => p(x + (y < 7.5 ? incl : 0), y, col, w, h));
  for (const f of det) f(p);
  // se recorta el margen del modelo: queda el hueco de 16×16 casillas
  const s = (ob ? OBRA_W : 16) * Z, o = document.createElement('canvas'); o.width = s; o.height = (ob ? OBRA_H : 16 + aire) * Z; const g = o.getContext('2d', { willReadFrequently: true })!;
  if (dir === 3) { g.translate(s, 0); g.scale(-1, 1); } g.drawImage(c, -2 * Z, -2 * Z); return o;

  function cara(p: Px) {
    if (q.antifaz) { p(lado ? hx - 2.4 : -2.8, 4.1, '#16161c', lado ? 5 : 5.6, 1.6); }
    const alto = Z > 2 ? 1.34 : 1, ey = 4.55, bl = '#fffaf0', iris = q.ojos;
    if (lado) {
      const x = hx + 0.95; p(x, ey, bl, 1, alto); p(x + (Z > 2 ? 0.33 : 0.5), ey, iris, Z > 2 ? 0.67 : 0.5, alto); if (Z > 2) p(x + 0.67, ey, '#ffffff'); p(x - u, ey - u, pest, 1.2, u); if (!q.ella) p(x, ey - 2 * u - (Z > 2 ? u : 0), tono(H, -0.2), 1.2, u);
      p(hx + 1.7, 6.75, tono(q.piel, -0.5), 0.9, u); if (q.ella) p(hx + 1.8, 6.75, '#c85a5a', 0.7, u); p(hx + 0.9, 5.9, tono(q.piel, -0.12), 0.7, u);
      if (ba === 'bigote' || ba === 'barba' || ba === 'larga') p(hx + 1.3, 6.35, H, 1.7, 0.5);
      if (ma === 'cicatriz') { p(hx + 1.7, 3.6, '#b84a4a', u, 0.8); p(hx + 1.9, 5.7, '#b84a4a', u, 0.8); }
      if (ma === 'pintura') p(hx + 0.8, 5.8, '#2a6ad8', 1.8, 0.4); if (ma === 'pecas') for (const [a, b] of [[1, 5.9], [1.6, 6.1], [1.3, 5.6]]) p(hx + a, b, pielO); if (ma === 'escamas') for (const [a, b] of [[0.2, 5.6], [0.6, 6], [0, 6.2], [0.5, 5.2]]) p(hx + a, b, '#3a9a5a', 0.4, 0.4);
      if (co === 'parche') { p(hx + 1.1, 4.3, '#1a1a20', 1.5, 1.5); p(hx - 2.2, 3.9, '#1a1a20', 3.6, u); }
      if (co === 'gafas') { p(hx + 1, 4.2, '#b8862a', 1.9, 1.9); p(hx + 1.25, 4.5, '#c8e8f0', 1.3, 1.3); p(hx + 1.25, 4.5, '#ffffff', 0.5, 0.5); p(hx - 1.8, 4.7, '#8a5a1a', 2.8, u); }
      if (co === 'pendiente') p(hx - 0.4, 6, '#f2c84a', 0.5, 0.8);
      return;
    }
    for (const s of [-1, 1]) {
      const w = Z > 2 ? 1.34 : 1, x = s < 0 ? -0.67 - w : 0.67; p(x, ey, bl, w, alto); p(x + (Z > 2 ? 0.33 : s < 0 ? 0.5 : 0), ey, iris, Z > 2 ? 0.67 : 0.5, alto); if (Z > 2) p(x + 0.33, ey, '#ffffff');
      p(x - (q.ella && s < 0 ? u : 0), ey - u, pest, w + (q.ella ? u : 0), u); if (!q.ella) p(x, ey - (Z > 2 ? 3 : 2) * u, pe === 'calvo' ? tono(q.piel, -0.4) : tono(H, -0.2), w, u);
    }
    p(-u, 5.75, tono(q.piel, -0.2), 2 * u, u); p(u, 5.4, tono(q.piel, -0.14), u, 2 * u);
    for (const s of [-1, 1]) p(s < 0 ? -2.2 : 1.55, 5.95, mezcla(q.piel, '#e86a5a', q.ella ? 0.42 : 0.22), 0.67, u); // mejillas
    p(q.ella ? -0.5 : -0.67, 6.65, q.ella ? '#c84a50' : tono(q.piel, -0.5), q.ella ? 1 : 1.34, u);
    if (ba === 'bigote' || ba === 'barba' || ba === 'larga') { p(-1.35, 6.2, H, 2.7, 0.5); p(-1.7, 6.4, H, 0.5, 0.4); p(1.2, 6.4, H, 0.5, 0.4); }
    if (ma === 'cicatriz') { p(1.2, 3.5, '#b84a4a', u, 0.9); p(1.6, 5.7, '#b84a4a', u, 0.9); p(1.4, 5.9, '#d87a70', u, u); }
    if (ma === 'pintura') { p(-2.3, 5.75, '#2a6ad8', 1.4, 0.45); p(0.9, 5.75, '#2a6ad8', 1.4, 0.45); p(-0.35, 3.2, '#c83a2a', 0.7, 0.7); }
    if (ma === 'pecas') for (const [a, b] of [[-2, 5.9], [-1.4, 6.1], [-1.2, 5.6], [1.1, 5.7], [1.5, 6.1], [2, 5.8]]) p(a, b, pielO);
    if (ma === 'escamas') for (const [a, b] of [[-2.5, 5.4], [-2.1, 5.9], [-2.5, 6.2], [2.1, 5.4], [1.7, 5.9], [2.1, 6.2], [-0.4, 3.3], [0.2, 3]]) p(a, b, '#3a9a5a', 0.4, 0.4);
    if (co === 'parche') { p(-2.1, 4.2, '#1a1a20', 1.6, 1.6); p(-2.7, 3.8, '#1a1a20', 5.4, u); }
    if (co === 'gafas') { for (const x of [-2.2, 0.5]) { p(x, 4.2, '#b8862a', 1.7, 1.8); p(x + 0.3, 4.5, '#c8e8f0', 1.1, 1.2); p(x + 0.3, 4.5, '#ffffff', 0.4, 0.4); } p(-0.5, 4.8, '#8a5a1a', 1, u); }
    if (co === 'pendiente') p(-3.1, 5.8, '#f2c84a', 0.5, 0.8);
  }
}
const mezcla = (a: string, b: string, t: number) => '#' + [1, 3, 5].map((i) => Math.round(mez(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');

/** Lo que lleva en la cabeza: coronas y tocados del Rey, y sombreros de los vecinos. */
function tocado(m: Modelo, q: Persona, x: number, dy: number, lado: boolean, dir: number, det: ((p: Px) => void)[], X = 9) {
  const s = q.sombrero, a = q.tocado ?? '#f2c230', b = q.tocado2 ?? tono(a, -0.25), cap = (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, c: string, z: number, t: Op['textura'] = 'liso') => m.cap(x + x0, y0 + dy, r0, x + x1, y1 + dy, r1, c, { z, textura: t, suave: 0.6 }), d = x - X;
  if (q.complemento === 'diadema') { for (let i = -2.6; i <= 2.6; i += 0.4) cap(i, 2.9 - Math.sqrt(9 - i * i) * 0.12, 0.32, i, 2.9 - Math.sqrt(9 - i * i) * 0.12, 0.32, '#d8dce8', 4); if (dir !== 1) cap(lado ? 2 : 0, 2.4, 0.5, lado ? 2 : 0, 2.4, 0.5, '#5fc8f0', 4.4); }
  if (!s) return;
  const corona = (n: number, alto: number, joyas: string[]) => { // aro con volumen y puntas alrededor
    const R = 2.75; for (let i = -10; i <= 10; i++) { const t = (i / 10) * 1.45, X2 = Math.sin(t) * R; cap(X2, 2.05 + Math.cos(t) * 0.35, 0.72, X2, 2.05 + Math.cos(t) * 0.35, 0.72, i % 5 === 0 ? tono(a, 0.12) : a, 3 + Math.cos(t)); }
    for (let i = 0; i < n; i++) { const t = -1.4 + (i / (n - 1)) * 2.8, X2 = Math.sin(t) * R, Y2 = 1.7 + Math.cos(t) * 0.3, h = alto * (n > 5 && i % 2 ? 0.7 : 1); cap(X2, Y2, 0.5, X2 * 1.08, Y2 - h, 0.24, a, 3.2 + Math.cos(t)); cap(X2 * 1.08, Y2 - h, 0.33, X2 * 1.08, Y2 - h, 0.33, tono(a, 0.35), 3.4 + Math.cos(t)); }
    det.push((p) => { p(d - 2.4, 2.75, b, 4.8, 0.33); if (dir !== 1) joyas.forEach((j, i) => { const X2 = joyas.length === 1 ? -0.34 : -1.9 + i * (3.1 / (joyas.length - 1)); p(d + (lado ? 0.6 : 0) + X2, 2.05, j, 0.67, 0.67); p(d + (lado ? 0.6 : 0) + X2, 2.05, '#ffffff'); }); });
  };
  switch (s) {
    case 'gorro': cap(-1.7, 2.2, 1.35, 1.7, 2.1, 1.35, b, 3, 'pelo'); cap(-0.5, 1.95, 1.35, 1, 1.9, 1.2, b, 3); m.curva([[x + 1.5, 2.2 + dy], [x + 2.8, 1.8 + dy], [x + 3.3, 0.95 + dy]], 0.5, 0.25, '#e04a3a', { z: 4 }, 7); break;
    case 'yelmo': cap(-0.4, 3, 2.95, 0.4, 3, 2.95, a, 3); for (const i of lado ? [-1] : [-1, 1]) cap(i * 2.5, 4.2, 0.8, i * 2.5, 6, 0.6, tono(a, -0.12), 3); cap(lado ? 1.7 : 0, lado ? 0.75 : 0.4, 0.4, lado ? -2 : 0, lado ? 1 : 1.4, 0.4, b, 5); if (dir !== 1) det.push((p) => { p(d - 2.6 + (lado ? 0.6 : 0), 3.75, b, 5.2, 0.5); if (!lado) p(-0.34, 3.7, b, 0.67, 2.1); for (const i of [-2, 0, 1.7]) p(d + i, 3.8, '#ffffff'); }); break;
    case 'boina': cap(-2, 2, 1.25, 2, 1.8, 1.25, b, 3); cap(-2.6, 1.9, 0.9, 1.8, 1.4, 1.2, b, 3.2); cap(-0.3, 0.6, 0.35, -0.3, 0.4, 0.3, b, 4); break;
    case 'coronilla': corona(3, 1.1, [q.hebilla ?? '#a9b0bb']); break;
    case 'ducal': corona(5, 1.1, ['#3a8ae0', '#d83a3a', '#3a8ae0']); break;
    case 'rey': corona(5, 1.5, ['#d83a3a']); break;
    case 'gafas': corona(5, 1.3, ['#d83a3a']); if (dir !== 1) det.push((p) => { for (const i of lado ? [1] : [-2, 0.4]) { p(d + i, 2.6, '#8a5a1a', 1.7, 1.3); p(d + i + 0.33, 2.85, '#7fd0e0', 1, 0.8); p(d + i + 0.33, 2.85, '#ffffff', 0.4, 0.33); } }); break;
    case 'copa': cap(-1.2, 1.2, 1.3, 1.2, 1.2, 1.3, a, 3); cap(-1.2, 0, 1.2, 1.2, 0, 1.2, a, 3); cap(-2.9, 2.4, 0.5, 2.9, 2.4, 0.5, b, 4.2); det.push((p) => p(d - 2.2, 1.6, '#f0d890', 4.4, 0.5)); break;
    case 'eter': corona(5, 1.6, ['#ffffff', '#c8f4ff', '#ffffff']); det.push((p) => { p(d - 3.4, 0.4, '#c8f4ff'); p(d + 3.4, 1, '#c8f4ff'); p(d - 1.8, -0.6, '#ffffff'); }); break;
    case 'emperador': corona(7, 1.8, ['#3a8ae0', '#e03a3a', '#3a9a5a']); break;
    // ---- vecinos
    case 'paja': cap(-3.7, 2.55, 0.55, 3.7, 2.55, 0.55, a, 3.4); cap(-2.8, 2.6, 0.65, 2.8, 2.6, 0.65, a, 3.6); cap(-0.9, 1.55, 1.35, 0.9, 1.55, 1.35, a, 3); det.push((p) => { p(d - 2, 1.95, '#a8743e', 4, 0.5); for (let i = -3.5; i < 3.6; i += 1) p(d + i, 2.5, tono(a, -0.22)); }); break;
    case 'capucha': if (dir === 1) { cap(-0.3, 4.2, 3.15, 0.3, 4.2, 3.15, a, 3); cap(0, 6, 2.6, 0, 7.4, 2.4, a, 3); } else if (lado) { cap(-0.7, 3.8, 3, -0.4, 3.4, 2.9, a, 1.9); cap(-1.4, 5.2, 2.1, -1.2, 7.2, 1.9, a, 2.2); } else { for (const i of [-1, 1]) cap(i * 0.6, 2.2, 1.7, i * 2.6, 4.4, 1, a, 2.6); for (const i of [-1, 1]) cap(i * 2.6, 4.4, 1, i * 2, 7.4, 1.1, a, 2.6); } break;
    case 'panuelo': if (dir === 1) { cap(-0.3, 3.8, 3, 0.3, 3.8, 3, a, 3); cap(0, 5.6, 2, 0, 7, 0.6, a, 3); } else if (lado) { cap(-0.5, 3.1, 2.75, 0.5, 2.8, 2.4, a, 2.4); cap(-2, 4.6, 1.2, -2.2, 6.6, 0.4, a, 2.6); } else { cap(-0.6, 2.75, 2.4, 0.6, 2.75, 2.4, a, 2); for (const i of [-1, 1]) cap(i * 2.4, 3.6, 0.8, i * 2.6, 5.6, 0.4, a, 2.2); } det.push((p) => { for (const [i, j] of [[-1.4, 1.4], [0.2, 0.9], [1.3, 1.7], [-0.3, 2.2]]) p(d + i, j, b, 0.5, 0.5); }); break;
    case 'gorra': cap(-1.8, 2.3, 1.25, 1.8, 2.2, 1.25, a, 3); cap(-1, 1.5, 1.2, 1.2, 1.6, 1.1, a, 3); if (dir !== 1) cap(lado ? 2 : -1.4, 3.05, 0.45, lado ? 3.4 : 1.4, 3.15, 0.4, b, 4.4); break;
    case 'casco': cap(-0.6, 2.4, 2.35, 0.6, 2.4, 2.35, a, 3); cap(lado ? -2.4 : -2.9, 3.1, 0.42, lado ? 3.7 : 2.9, 3.1, 0.42, tono(a, -0.12), 4.2); cap(0, 0.35, 0.4, lado ? -1.2 : 0, 0.8, 0.4, tono(a, 0.15), 4); if (q.tocado2 && dir !== 1) { cap(lado ? 2.3 : 0, 1.9, 0.75, lado ? 2.5 : 0, 1.9, 0.75, '#fff0a0', 5.4); } break;
    case 'chistera': cap(-1.1, 1.2, 1.35, 1.1, 1.2, 1.35, a, 3); cap(-1.2, -0.35, 1.25, 1.2, -0.35, 1.25, a, 3); cap(-3, 2.45, 0.45, 3, 2.45, 0.45, a, 4.2); det.push((p) => { p(d - 2.2, 1.5, '#8a2a3a', 4.4, 0.6); p(d - 1.9, -0.8, tono(a, 0.35), 0.5, 2); }); break;
    case 'dama': cap(-3.5, 2.4, 0.6, 3.5, 2.4, 0.6, a, 3.6); cap(-1.2, 1.5, 1.3, 1.2, 1.5, 1.3, a, 3); for (const [i, c] of [[1.6, '#e85a7a'], [2.3, '#f2d060'], [1.1, '#ffffff']] as const) cap(i, 1.7 - (i > 2 ? 0.2 : 0), 0.55, i, 1.7, 0.55, c, 5); det.push((p) => p(d - 2.2, 2, b, 3.4, 0.4)); break;
  }
}
