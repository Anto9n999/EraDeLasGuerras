// v0.99.487: criaturas de cuevas y mazmorras con VOLUMEN (mismo modelador que los animales, `cuerpos.ts`) y dos pasos de andar.
// Cada una sale de una receta: qué cuerpo tiene (persona, gólem, araña, pulpo, medusa…) y con qué va. Miran a la derecha.
import { CRIATURAS, type Criatura } from '../juego/cuevas';
import { FICHAS, FICHAS_BESTIAS, tono, type Dib } from './criaturas';
import { dibujarHD, mez, Modelo, sinMotas, type Op, type P2 } from './cuerpos';
import { marcar, marcarVis } from './hd';

const ACERO = '#a8b0bc', ORO = '#e0aa30', MADERA = '#7a5230', HUESO = '#e8dcc0', NEGRO = '#17110f', FUEGO = '#ff9a2a';
type Lapiz = (x: number, y: number, c: string, w?: number, h?: number) => void;
type Tex = Op['textura'];
/** Lápiz de volumen con escala: todo se dibuja en una rejilla con los pies en el borde de abajo y se agranda o encoge desde ahí. */
interface Pincel { cap: Modelo['cap']; bola: Modelo['bola']; curva: Modelo['curva']; tri: Modelo['tri']; det: (f: (p: Lapiz) => void) => void }
const AIRE = 5; // hueco por arriba para coronas, cuernos y armas
function figura(w: number, h: number, s: number, f: (m: Pincel) => void, z = 2): HTMLCanvasElement {
  const m = new Modelo(w * s, (h + AIRE) * s, z), ds: ((p: Lapiz) => void)[] = [];
  f({
    cap: (a, b, r, c, d, q, col, o) => m.cap(a * s, (b + AIRE) * s, r * s, c * s, (d + AIRE) * s, q * s, col, o), bola: (x, y, r, c, o) => m.bola(x * s, (y + AIRE) * s, r * s, c, o),
    curva: (p, a, b, c, o, n) => m.curva(p.map(([x, y]) => [x * s, (y + AIRE) * s] as P2), a * s, b * s, c, o, n), tri: (a, b, c, col, q, l) => m.tri([a[0] * s, (a[1] + AIRE) * s], [b[0] * s, (b[1] + AIRE) * s], [c[0] * s, (c[1] + AIRE) * s], col, q, l), det: (d) => ds.push(d),
  });
  const { c, ctx } = m.pintar();
  const p: Lapiz = (x, y, col, W = 0.5, H = 0.5) => { ctx.fillStyle = col; ctx.fillRect(Math.round((x * s + 1) * z), Math.round(((y + AIRE) * s + 1) * z), Math.max(1, Math.round(W * s * z)), Math.max(1, Math.round(H * s * z))); };
  for (const d of ds) d(p);
  return marcar(sinMotas(c), z);
}
const claro = (c: string) => tono(c, 0.35), osc = (c: string, k = -0.3) => tono(c, k);
/** ojo que brilla: color con el centro blanco */
const brillo = (p: Lapiz, x: number, y: number, c: string, g = 1) => { p(x, y, c, g, g); p(x, y, '#ffffff'); };
/** ojo de animal: blanco, pupila y párpado */
const ojo = (p: Lapiz, x: number, y: number, c = '#ffd84a', g = 1.5) => { p(x - 0.5, y - 0.5, NEGRO, g + 1, g + 1); p(x, y, c, g, g); p(x + g - 1, y, NEGRO, 0.5, g); };

// ---------------- personas y muertos ----------------
interface Persona {
  piel?: string; ropa?: string; cab?: 'cara' | 'calavera' | 'yelmo' | 'capucha' | 'vendas' | 'liso' | 'saurio' | 'autómata'; ojo?: string; pelo?: string; barba?: string;
  gorro?: 'corona' | 'minero' | 'tricornio' | 'hielo' | 'coral' | 'punta' | 'ancho'; arma?: 'espada' | 'pico' | 'hacha' | 'arco' | 'farol' | 'baston' | 'arpon' | 'garrote' | 'alabarda' | 'gancho' | 'garras' | 'tijeras';
  peto?: string; capa?: string; tunica?: boolean; huesos?: boolean; gordo?: number; s?: number; cuernos?: boolean; orejas?: boolean; escudo?: string; cola?: boolean;
}
function persona(o: Persona, C: string, fr: number): HTMLCanvasElement {
  const piel = o.piel ?? C, ropa = o.ropa ?? C, hu = !!o.huesos, G = o.gordo ?? 1, a = fr ? 1 : -1, y0 = fr ? 0.4 : 0, x = 15, H = 36, pies = H - 0.3, hom = 15 + y0, cad = 24, k = hu ? piel : ropa;
  return figura(34, H, o.s ?? 1, (m) => {
    if (o.capa) { m.curva([[x - 1, hom - 1], [x - 6 * G, hom + 7], [x - 7 * G - a * 0.7, pies - 3]], 4.4 * G, 3.2, o.capa, { z: -2.6 }, 9); m.curva([[x + 2, hom], [x + 1, hom + 8], [x - 1 - a * 0.5, pies - 3]], 4, 3.4, osc(o.capa, -0.2), { z: -3 }, 7); }
    // piernas o faldón
    const pan = hu ? k : osc(ropa, -0.22), r = hu ? 0.95 : 1.9 * Math.min(1.25, G);
    for (const [q, z, c] of [[1, -1.2, osc(pan, -0.24)], [-1, 0.3, pan]] as const) {
      const X = x + q * 2.9 * G + 0.3, d = q * a * 1.9 + q * 0.5, al = q * a > 0 ? 1.2 : 0; m.cap(X, cad - 1, r * 1.25, X + d * 0.4 + 0.6, cad + 5, r, c, { z }); m.cap(X + d * 0.4 + 0.6, cad + 5, r, X + d, pies - 1.8 - al, r * 0.85, c, { z });
      const bota = hu ? c : osc(o.peto ?? ropa, -0.5); m.cap(X + d - 0.2, pies - 1.1 - al, hu ? 0.9 : 1.5, X + d + 2, pies - 0.8 - al, hu ? 0.7 : 1.1, bota, { z: z + 0.1 }); if (hu) m.bola(X + d * 0.4 + 0.6, cad + 5, 1.25, c, { z: z + 0.2 });
    }
    if (o.tunica) { m.cap(x, cad - 3, 4.4 * G, x - a * 0.4, pies - 4.6, 5.6 * G, ropa, { z: 0.6 }); for (const q of [-3.4, 0, 3.2]) m.curva([[x + q * 0.5, cad], [x + q * 1.1, pies - 6], [x + q * 1.35 - a * 0.4, pies - 1.8]], 0.7, 0.9, osc(ropa, -0.14), { z: 2.8 }, 6); }
    // tronco
    if (hu && !o.peto && !o.tunica) {
      m.curva([[x, hom], [x - 0.8, hom + 5], [x, cad - 1]], 1, 1, piel, {}, 8); m.cap(x - 3, cad - 1, 1.2, x + 3, cad - 1, 1.2, piel, { z: 0.2 }); m.cap(x - 4, hom, 0.9, x + 4.6, hom, 0.9, piel, { z: 0.5 });
      for (let i = 0; i < 4; i++) { const y = hom + 1.8 + i * 1.75, w = 4.2 - Math.abs(i - 1) * 0.5; m.curva([[x - w, y + 0.7], [x + 0.3, y - 1], [x + w + 0.4, y + 0.8]], 0.62, 0.55, piel, { z: 0.7 }, 8); }
      if (o.ropa) { m.curva([[x - 4, cad - 2], [x, cad], [x + 4, cad - 2]], 1.1, 1.1, o.ropa, { z: 1 }, 6); m.curva([[x - 1, cad], [x - 1.5, cad + 3], [x - 2 - a * 0.4, cad + 6]], 1.9, 0.9, o.ropa, { z: 1 }, 6); }
    } else {
      m.cap(x, cad - 3, 3.8 * G, x + 0.3, hom + 2, 4.7 * G, k, { z: 0.8, suave: 1.6 }); if (!o.tunica) for (const q of [-2.6, 2.8]) m.cap(x + q * G, cad - 2, 1.9 * G, x + q * 1.25 * G, cad + 1, 2 * G, k, { z: 0.9, suave: 1.6 }); m.cap(x - 3, hom, 2.4 * G, x + 3.6, hom + 0.2, 2.4 * G, k, { z: 0.8, suave: 1.6 });
      if (o.peto) { m.cap(x - 0.6, hom + 1.6, 4.4 * G, x + 1, hom + 4.4, 3.8 * G, o.peto, { z: 1.8, suave: 1.6 }); m.cap(x - 3.4, cad - 1.8, 1.3, x + 3.6, cad - 1.8, 1.3, osc(o.peto, -0.4), { z: 2.4 }); }
      else { m.curva([[x - 4 * G, cad - 3.4], [x, cad - 2.4], [x + 4.2 * G, cad - 3.4]], 0.85, 0.85, '#4a2e1c', { z: 4.4 * G }, 8); m.det((p) => p(x + 0.4, cad - 3.4, ORO, 1.5, 1.5)); }
    }
    // brazos: el de atrás lleva el arma en alto, el de delante cuelga
    const rb = hu ? 0.85 : 1.55, mx = x + 9.4, my = hom + 6.4 - a * 0.3, manga = hu ? piel : ropa;
    m.cap(x + 4.6 * G, hom + 0.4, rb * 1.3, x + 6.9 * G, hom + 5, rb, manga, { z: -0.6 }); m.cap(x + 6.9 * G, hom + 5, rb, mx, my, rb * 0.9, manga, { z: 0.6 }); m.bola(mx, my, hu ? 1 : 1.5, piel, { z: 3 });
    const ix = x - 6.6 * G + a * 0.8, iy = hom + 9.4; m.cap(x - 4.6 * G, hom + 0.5, rb * 1.35, x - 6.7 * G, hom + 5, rb, manga, { z: 2 }); m.cap(x - 6.7 * G, hom + 5, rb, ix, iy, rb * 0.9, manga, { z: 2 }); m.bola(ix, iy + 0.6, hu ? 1 : 1.5, piel, { z: 2.2 });
    if (o.peto) for (const [q, z] of [[-4.6, 3], [5, 0.6]] as const) m.cap(x + q * G - 0.5, hom - 0.3, 2.3, x + q * G + 0.4, hom + 0.7, 2.2, o.peto, { z });
    if (o.cola) m.curva([[x - 2, cad], [x - 8, cad + 4], [x - 11, cad + 1 + a]], 1.8, 0.4, piel, { z: -2 }, 9);
    if (o.escudo) { m.bola(ix - 0.4, iy - 1.2, 4.6, osc(o.escudo, -0.35), { z: 3.4 }); m.bola(ix - 0.4, iy - 1.2, 3.6, o.escudo, { z: 4.6 }); m.bola(ix - 0.4, iy - 1.2, 1.2, ACERO, { z: 6.4 }); }
    arma(m, o.arma, mx, my, C); if (o.arma === 'garras' || o.arma === 'garrote') for (const q of [-0.9, 0.2, 1.2]) m.cap(ix + q, iy + 1.6, 0.45, ix + q + 0.4, iy + 3.4, 0.22, HUESO, { z: 3 });
    cabeza(m, o, C, x + 0.9, hom - 6.6, a);
  });
}
function arma(m: Pincel, q: Persona['arma'], x: number, y: number, C: string) {
  const o: Op = { z: 2.2 }, palo = (y1: number, y2: number, c = MADERA) => m.cap(x + 0.3, y1, 0.65, x - 0.5, y2, 0.65, c, o);
  if (q === 'espada') { m.cap(x, y - 1.4, 1.05, x + 2.6, y - 14, 0.75, ACERO, o); m.cap(x + 2.6, y - 14, 0.75, x + 2.9, y - 15.8, 0.2, ACERO, o); m.cap(x - 1.8, y - 1.7, 0.65, x + 2.3, y - 1, 0.65, ORO, { z: 2.6 }); m.cap(x, y, 0.6, x - 0.5, y + 2, 0.75, MADERA, o); }
  else if (q === 'pico') { palo(y - 10, y + 5); m.curva([[x - 4.6, y - 8], [x + 0.3, y - 13], [x + 5.6, y - 8]], 0.7, 0.7, ACERO, { z: 2.8 }, 10); m.bola(x + 0.4, y - 10.4, 1.1, ACERO, { z: 2.8 }); }
  else if (q === 'hacha' || q === 'alabarda') { const t = q === 'alabarda' ? 14 : 9; palo(y - t, y + (q === 'alabarda' ? 11 : 4)); m.tri([x + 0.4, y - t], [x + 5.6, y - t - 2.6], [x + 5.8, y - t + 5], ACERO, 2.8, 0.7); m.tri([x + 0.4, y - t], [x + 5.8, y - t + 5], [x + 0.4, y - t + 3], ACERO, 2.8, 0); if (q === 'alabarda') m.cap(x + 0.4, y - t, 0.9, x + 0.7, y - t - 5, 0.2, ACERO, { z: 3 }); }
  else if (q === 'arco') { m.curva([[x - 1.6, y - 10], [x + 5, y - 7], [x + 5, y + 7], [x - 1.6, y + 10]], 0.7, 0.7, MADERA, o, 14); m.cap(x - 6, y, 0.4, x + 6.4, y, 0.4, HUESO, { z: 3.2 }); m.det((p) => { for (let i = 0; i < 38; i++) p(x - 1.6, y - 9.5 + i * 0.5, '#e8e0d0'); p(x + 5.6, y - 0.5, ACERO, 1.5, 1); }); }
  else if (q === 'farol') { m.cap(x, y - 2, 0.6, x + 3, y - 4, 0.6, MADERA, o); m.cap(x + 3, y - 2, 1.9, x + 3, y + 2, 1.9, '#5a4a3a', o); m.cap(x + 3, y - 1.2, 1.3, x + 3, y + 1.2, 1.3, '#ffd860', { z: 4 }); m.det((p) => { p(x + 2.5, y - 1, '#fff8d0', 1, 2.5); }); }
  else if (q === 'baston') { palo(y - 10, y + 13, osc(MADERA, -0.1)); m.bola(x + 0.4, y - 12, 2, claro(C), { z: 2.8 }); m.curva([[x + 0.3, y - 9], [x - 2.6, y - 11], [x - 1.4, y - 14.4]], 0.6, 0.4, MADERA, { z: 3 }, 6); m.det((p) => p(x - 0.5, y - 13, '#ffffff', 1, 1)); }
  else if (q === 'arpon') { palo(y - 13, y + 10); m.cap(x + 0.4, y - 13, 1, x + 0.7, y - 17, 0.2, ACERO, o); for (const s of [-1, 1]) m.cap(x + 0.4, y - 14, 0.4, x + 0.4 + s * 2, y - 11.6, 0.3, ACERO, o); }
  else if (q === 'garrote') { m.cap(x, y + 1, 0.9, x + 3, y - 11, 2.4, MADERA, o); for (const [a, b] of [[4.8, -10], [1, -9], [4.2, -6.6]]) m.cap(x + a - 0.8, y + b, 0.6, x + a + 0.6, y + b - 0.8, 0.25, HUESO, { z: 4 }); }
  else if (q === 'gancho') m.curva([[x, y - 0.6], [x + 0.6, y - 4], [x + 4.6, y - 4], [x + 3.6, y - 0.4]], 0.7, 0.35, ACERO, o, 9);
  else if (q === 'tijeras') { m.cap(x, y, 0.7, x + 5.6, y - 8, 0.3, ACERO, o); m.cap(x, y, 0.7, x + 1.2, y - 9.6, 0.3, ACERO, o); m.bola(x, y, 1, ORO, { z: 3.4 }); }
  else if (q === 'garras') for (const s of [-0.8, 0.4, 1.4]) m.cap(x + 0.6, y + s, 0.5, x + 3.2, y + s * 1.4 - 0.4, 0.22, HUESO, { z: 3.4 });
}
function cabeza(m: Pincel, o: Persona, C: string, x: number, y: number, a: number) {
  const piel = o.piel ?? C, ropa = o.ropa ?? C, t = o.cab ?? 'cara', z = 2.4, luz = o.ojo ?? '#ff5a3a';
  m.cap(x - 0.6, y + 3, 1.6, x - 0.8, y + 6, 1.7, o.huesos ? piel : osc(piel, -0.12), { z: 1.6 });
  if (o.pelo && t === 'cara') { m.curva([[x - 1.6, y - 2.6], [x - 5, y + 2], [x - 4.4 - a * 0.3, y + 9]], 3, 1, o.pelo, { z: 1.2, textura: 'pelo' }, 9); m.cap(x - 1.8, y - 2.6, 3.4, x + 1.4, y - 3.7, 2.1, o.pelo, { z: z + 0.9 }); }
  if (t === 'calavera') { m.bola(x - 0.2, y - 0.6, 4.3, piel, { z }); m.cap(x + 0.6, y + 2.6, 2.3, x + 1.6, y + 3, 2, piel, { z }); m.det((p) => { for (const q of [-0.6, 2.4]) { p(x + q - 0.5, y - 1, NEGRO, 2, 2.2); p(x + q, y - 0.5, luz, 1, 1); } p(x + 1.5, y + 1.6, NEGRO, 0.8, 1); p(x - 0.5, y + 3.4, NEGRO, 4, 0.5); for (let i = 0; i < 4; i++) p(x - 0.2 + i, y + 2.9, NEGRO, 0.5, 1.5); }); }
  else if (t === 'yelmo') { const M = o.peto ?? ACERO; m.cap(x, y - 0.8, 4.4, x + 0.2, y + 2, 3.8, M, { z }); m.cap(x - 3.2, y + 0.1, 0.7, x + 4.2, y + 0.1, 0.7, claro(M), { z: z + 2.4 }); m.det((p) => { p(x - 1.2, y + 0.4, NEGRO, 5, 1.5); p(x - 0.4, y + 0.8, luz, 1, 0.6); p(x + 2.2, y + 0.8, luz, 1, 0.6); for (let i = 0; i < 3; i++) p(x + 0.4 + i, y + 3, NEGRO, 0.5, 1.5); }); m.curva([[x, y - 5], [x - 4, y - 6.4], [x - 5.6 - a * 0.3, y - 1]], 1.1, 0.4, o.capa ?? '#a83030', { z: z + 0.4 }, 8); }
  else if (t === 'capucha') { const M = o.capa ?? ropa; m.bola(x - 0.2, y, 4.9, M, { z }); m.curva([[x - 1.6, y - 3.6], [x - 4.6, y - 4.4], [x - 5.8, y + 1]], 2, 0.5, M, { z: z - 0.2 }, 7); m.bola(x + 1.2, y + 0.5, 3, '#1c1620', { z: z + 3.4 }); m.det((p) => { brillo(p, x + 0.2, y, luz); brillo(p, x + 2.6, y, luz); }); }
  else if (t === 'vendas') { m.cap(x, y - 0.8, 4.1, x + 0.6, y + 1.6, 3.5, piel, { z }); m.curva([[x - 3, y + 1], [x - 5, y + 4], [x - 7, y + 5 + a]], 0.7, 0.4, piel, { z: 1.5 }, 6); m.det((p) => { for (const [q, w, d] of [[-3, 6, -3], [-3.6, 5, -1.4], [-3.2, 7, 2.4], [-2.6, 4, 4]]) p(x + q, y + d, osc(piel, -0.35), w); p(x - 0.6, y - 0.4, NEGRO, 4.6, 1.4); brillo(p, x + 0.2, y - 0.2, luz); brillo(p, x + 2.4, y - 0.2, luz); }); }
  else if (t === 'liso') { m.cap(x, y - 0.8, 4.1, x + 0.4, y + 1.8, 3.4, piel, { z }); m.det((p) => { p(x - 0.4, y + 0.2, osc(piel, -0.4), 1.5, 0.5); p(x + 2, y + 0.2, osc(piel, -0.4), 1.5, 0.5); }); }
  else if (t === 'saurio') { m.bola(x - 0.4, y - 0.6, 3.8, piel, { z, textura: 'escama' }); m.cap(x + 1, y + 0.8, 2.5, x + 5.4, y + 1.4, 1.5, piel, { z: z + 0.2, textura: 'escama' }); for (const q of [-3.4, -1.4]) m.cap(x + q, y - 3.4, 0.9, x + q - 1.4, y - 6.4, 0.25, osc(piel), { z: z - 0.4 }); m.det((p) => { ojo(p, x + 0.8, y - 1.4, luz, 1); p(x + 2, y + 2.2, NEGRO, 5, 0.5); for (let i = 0; i < 3; i++) p(x + 3 + i * 1.3, y + 2.6, '#fff'); p(x + 6, y + 0.4, NEGRO); }); }
  else if (t === 'autómata') { m.cap(x, y - 1.4, 4, x, y + 2, 3.7, piel, { z }); m.cap(x - 3.4, y + 2.4, 0.7, x + 4, y + 2.4, 0.7, osc(piel, -0.2), { z: z + 2.6 }); m.bola(x + 1.6, y - 0.4, 2, osc(piel, -0.5), { z: z + 3 }); m.cap(x - 0.6, y - 5, 0.6, x - 1, y - 8, 0.8, ACERO, { z }); m.det((p) => { p(x + 0.8, y - 1.2, luz, 2, 2); p(x + 0.8, y - 1.2, '#fff'); }); }
  else { // cara de carne: piel, nariz, ojos
    m.cap(x, y - 1, 4, x + 0.5, y + 1.8, 3.4, piel, { z }); m.bola(x + 3.6, y + 1, 1, piel, { z: z + 1.6 }); m.det((p) => { p(x + 0.4, y - 0.4, '#f4ecd8', 1.5, 1.2); p(x + 3, y - 0.4, '#f4ecd8', 1.2, 1.2); p(x + 1, y - 0.2, luz === '#ff5a3a' ? NEGRO : luz, 0.7, 1); p(x + 3.4, y - 0.2, luz === '#ff5a3a' ? NEGRO : luz, 0.6, 1); p(x + 0.2, y - 1.2, osc(piel, -0.5), 2, 0.5); p(x + 3, y - 1.2, osc(piel, -0.5), 1.5, 0.5); if (!o.barba) p(x + 1, y + 3, osc(piel, -0.55), 2.5, 0.5); });
  }
  if (o.orejas) for (const [q, d] of [[-3.4, -1], [3, -0.2]] as const) m.curva([[x + q, y], [x + q * 1.7, y - 1], [x + q * 2.2, y - 3.4]], 1.3, 0.3, piel, { z: z - 0.6 + d * 0.2 }, 6);
  if (o.barba) { m.cap(x + 1.4, y + 2.6, 2.6, x + 0.8, y + 8, 0.6, o.barba, { z: z + 1.4, textura: 'pelo' }); }
  if (o.cuernos) for (const s of [-1, 1]) m.curva([[x + s * 2.4, y - 3], [x + s * 6, y - 4], [x + s * 5.4, y - 8]], 1.2, 0.3, HUESO, { z: z - 0.3 }, 8);
  const g = o.gorro, top = y - 4;
  if (g === 'corona' || g === 'hielo' || g === 'coral') { const c = g === 'corona' ? ORO : g === 'hielo' ? '#a8e4ff' : '#ff8a6a', n = g === 'corona' ? 2.6 : 4.6; m.cap(x - 3.6, top + 0.8, 1.05, x + 3.6, top + 0.8, 1.05, c, { z: z + 2.2 }); for (const q of [-3.8, -1.3, 1.3, 3.8]) m.cap(x + q, top + 0.6, 0.85, x + q * 1.18, top - n - (Math.abs(q) < 2 ? 0.8 : 0), 0.35, c, { z: z + 2 }); m.det((p) => { p(x - 0.4, top + 0.4, g === 'corona' ? '#d8303a' : '#ffffff', 1, 1); p(x - 2.8, top + 0.5, '#fff6c8'); }); }
  else if (g === 'minero') { m.cap(x - 2, top + 0.2, 2.5, x + 1.8, top + 0.2, 2.5, '#c8963a', { z: z + 1 }); m.cap(x - 4, top + 1.8, 0.75, x + 5.4, top + 1.8, 0.75, '#c8963a', { z: z + 2.4 }); m.bola(x + 3, top - 0.2, 1.35, '#fff0a0', { z: z + 3.6 }); m.det((p) => p(x + 2.6, top - 0.6, '#ffffff', 1, 1)); }
  else if (g === 'tricornio') { m.cap(x - 1.4, top - 0.4, 2.6, x + 1.8, top - 0.4, 2.6, '#2c2430', { z: z + 1 }); m.curva([[x - 6.6, top - 1.6], [x, top + 2.8], [x + 7, top - 1.6]], 0.9, 0.9, '#3a3040', { z: z + 2.4 }, 10); m.det((p) => { p(x - 0.4, top - 1, HUESO, 1.8, 1.5); p(x - 0.1, top - 0.6, NEGRO); p(x + 0.8, top - 0.6, NEGRO); }); }
  else if (g === 'punta') { m.cap(x - 5, top + 1.4, 0.9, x + 5.6, top + 1.4, 0.9, o.capa ?? ropa, { z: z + 2.4 }); m.curva([[x, top + 0.6], [x - 0.6, top - 3.6], [x - 4.4, top - 5 + a * 0.4]], 3.4, 0.5, o.capa ?? ropa, { z: z + 1 }, 8); }
  else if (g === 'ancho') { m.cap(x - 5.8, top + 1.4, 0.8, x + 6.4, top + 1.4, 0.8, '#6a4a2c', { z: z + 2.6 }); m.cap(x - 1.4, top - 0.4, 2.7, x + 1.6, top - 0.4, 2.7, '#6a4a2c', { z: z + 1 }); m.cap(x - 3, top + 0.6, 0.6, x + 3.6, top + 0.6, 0.6, '#3a2414', { z: z + 3 }); }
}

// ---------------- gólems y máquinas ----------------
interface Golem { t?: Tex; luz?: string; brillo?: 'runas' | 'lava' | 'nucleo'; laton?: boolean; alas?: boolean; cuernos?: boolean; corona?: boolean; cristales?: string; ramas?: boolean; ruedas?: boolean; musgo?: string; ariete?: boolean; s?: number }
function golem(o: Golem, C: string, fr: number): HTMLCanvasElement {
  const T: Op['textura'] = o.t ?? (o.laton ? 'liso' : 'roca'), a = fr ? 1 : -1, D = osc(C, -0.24), x = 17, H = 35, pies = H - 0.3, y = fr ? 0.4 : 0, luz = o.luz ?? '#ffb040';
  return figura(36, H, o.s ?? 1, (m) => {
    if (o.alas) for (const s of [-1, 1]) { const X = x + s * 5; m.curva([[X, 14], [x + s * 11, 4], [x + s * 16, 6 + a]], 1.2, 0.5, D, { z: -2.4 }, 8); m.tri([X, 14], [x + s * 11, 5.4], [x + s * 16, 21 + a], D, -2.6, s < 0 ? 0.3 : -0.4); m.tri([X, 14], [x + s * 16, 21 + a], [X, 24], D, -2.6, -0.5); }
    if (o.ruedas) { m.tri([5, 17], [30, 17], [27, 29], C, 0, -0.1); m.tri([5, 17], [27, 29], [8, 29], C, 0, -0.1); m.cap(5, 17, 1.2, 30, 17, 1.2, ACERO, { z: 1 }); m.cap(8, 28.6, 0.9, 27, 28.6, 0.9, ACERO, { z: 1 }); for (const q of [10.5, 24.5]) { m.bola(q, 31.4, 3.2, '#5a5a64', { z: 1.6 }); m.bola(q, 31.4, 1.2, ACERO, { z: 4 }); } for (const q of [8, 13, 18, 23, 27]) m.bola(q, 15.4 - (q % 3), 2.6, q % 2 ? '#4a4450' : '#7a6a50', { z: -0.6, textura: 'roca' });
      m.det((p) => { for (const q of [11, 17.5, 23.5]) p(q, 18.5, osc(C, -0.45), 0.5, 10); for (const q of [13, 20]) { p(q, 21, NEGRO, 3, 2.5); p(q + 0.8 + (fr ? 0.5 : 0), 21.5, luz, 1.5, 1.5); } for (let i = 0; i < 6; i++) p(12.6 + i * 1.8, 25.4, HUESO, 1, 1.2); }); return; }
    for (const [s, z, c] of [[1, -1.4, D], [-1, 0.4, C]] as const) { const X = x + s * 4.4, al = s * a > 0 ? 1.1 : 0, d = s * a * 0.9; m.cap(X, 24, 3.1, X + d, pies - 3 - al, 2.8, c, { z, textura: T }); m.cap(X + d - 0.8, pies - 1.7 - al, 2.3, X + d + 1.6, pies - 1.5 - al, 2, c, { z: z + 0.2, textura: T }); }
    m.cap(x, 23, 5.4, x + 0.2, 15.6 + y, 7.6, C, { z: 0.6, textura: T, suave: 1.6 }); m.cap(x - 4.6, 13 + y, 4, x + 5, 13 + y, 4, C, { z: 0.6, textura: T, suave: 1.6 });
    for (const [s, z, c] of [[1, -0.4, D], [-1, 2.2, C]] as const) { const X = x + s * 9.4, q = s * a * 0.7; m.cap(X, 13.6 + y, 3.7, X + s * 1.6, 19 + y, 2.9, c, { z, textura: T }); m.cap(X + s * 1.6, 19 + y, 2.9, X + s * 1.2 + q, 25.4 + y, 3.4, c, { z, textura: T }); m.bola(X + s + q, 27.4 + y, 3.4, c, { z: z + 0.3, textura: T }); }
    const cx = x + 1.2, cy = 6.6 + y; m.cap(cx - 0.8, cy, 4.3, cx + 1, cy + 0.6, 4, C, { z: 2.4, textura: T }); m.cap(cx - 1, cy + 3, 2.6, cx + 1.8, cy + 3.2, 2.4, D, { z: 2.6, textura: T }); m.cap(cx - 2, cy - 1.6, 1.3, cx + 3.8, cy - 1.4, 1.1, C, { z: 5, textura: T });
    m.det((p) => { p(cx - 0.8, cy - 0.3, NEGRO, 2, 1.6); p(cx + 2.4, cy - 0.3, NEGRO, 1.8, 1.6); brillo(p, cx - 0.2, cy, luz); brillo(p, cx + 2.8, cy, luz); });
    if (o.laton) { // autómata: caldera con rejilla, remaches y chimenea
      m.cap(x - 5.6, 5.6, 1.5, x - 6, 11, 1.7, osc(C, -0.35), { z: -0.6 }); m.cap(x - 6.6, 5, 0.9, x - 4.4, 5, 0.9, ORO, { z: 0.4 }); m.bola(x + 0.6, 17.6 + y, 4.2, osc(C, -0.45), { z: 5.4 }); m.bola(x + 0.6, 17.6 + y, 3, '#ff7a1a', { z: 7.4 });
      m.det((p) => { for (let i = 0; i < 3; i++) p(x - 1.9, 15.8 + y + i * 1.6, NEGRO, 5, 0.6); p(x - 0.4, 17 + y, '#ffe890', 2, 0.6); for (const [q, d] of [[-7, 13], [-4.4, 11], [6.6, 11.4], [-3.6, 23], [4.4, 23]]) { p(x + q, d + y, claro(C), 1, 1); p(x + q + 0.5, d + y + 0.5, osc(C, -0.5)); }  });
      for (const [q, d, r] of [[-7, 2.6, 1.5], [-8.4, 0, 1.8]]) m.bola(x + q - (fr ? 0.4 : 0), d, r, '#d8d4cc', { z: -0.4 });
    } else m.det((p) => { const g = o.brillo === 'lava' ? '#ff8a2a' : o.brillo === 'runas' ? luz : osc(C, -0.5), h = o.brillo === 'lava' ? '#ffe070' : o.brillo === 'runas' ? '#ffffff' : osc(C, -0.5); // grietas, lava o runas
      if (o.brillo === 'runas') for (const [q, d] of [[-3, 14], [2.6, 17], [-9.6, 20]]) { p(x + q, d + y, g, 0.6, 3.5); p(x + q, d + y, g, 2, 0.6); p(x + q + 1.5, d + y + 1.5, g, 0.6, 2); p(x + q, d + y + 1.6, h, 1, 0.5); }
      else for (const [q, d, n] of [[-5, 12, 5], [3, 15, 5], [-1.4, 20, 4], [-10, 17, 3], [10.6, 20, 3]]) for (let i = 0; i < n; i++) { p(x + q + (i % 2) * 0.8 + i * 0.3, d + y + i, g, 0.6, 1); if (o.brillo === 'lava' && i % 2) p(x + q + (i % 2) * 0.8 + i * 0.3, d + y + i, h); }
      if (o.brillo === 'nucleo') { p(x - 1, 15.4 + y, NEGRO, 4, 4); p(x - 0.5, 15.9 + y, luz, 3, 3); p(x, 16.4 + y, '#ffffff', 1.4, 1.4); } });
    if (o.cristales) for (const [q, d, e, f] of [[-7, 11, -10, 3], [-4, 10, -5, 2.4], [7.4, 11, 10.4, 4]]) { m.cap(x + q, d + y, 1.7, x + e, f + y + 1.6, 1.2, o.cristales, { z: 1.4, textura: 'roca' }); m.cap(x + e, f + y + 1.6, 1.2, x + e * 1.05, f + y - 0.6, 0.2, o.cristales, { z: 1.4 }); }
    if (o.ramas) { for (const s of [-1, 1]) { m.curva([[cx + s * 2, cy - 3], [cx + s * 6, cy - 4], [cx + s * 6.4, cy - 7]], 0.9, 0.35, MADERA, { z: 2 }, 7); } for (const [q, d] of [[-6, 10], [-3, 9.4], [6, 10], [-10, 13], [1, 2.6]]) m.bola(x + q, d + y, 1.9, '#5a8a34', { z: 4.4, textura: 'lana' }); }
    if (o.musgo) for (const [q, d, r] of [[-7, 10.6, 2], [5, 10, 1.7], [-1, 3.2, 1.6]]) m.bola(x + q, d + y, r, o.musgo, { z: 4.4, textura: 'lana' });
    if (o.cuernos) for (const s of [-1, 1]) m.curva([[cx + s * 3, cy - 2.4], [cx + s * 7, cy - 3], [cx + s * 6.6, cy - 6.2]], 1.3, 0.3, o.laton ? ACERO : HUESO, { z: 2.2 }, 8);
    if (o.ariete) { m.cap(x + 5, 19 + y, 2.2, x + 13, 19 + y, 2.2, MADERA, { z: 5 }); m.bola(x + 14.4, 19 + y, 3, ACERO, { z: 5.4 }); }
    if (o.corona) { m.cap(cx - 3.6, cy - 3.4, 1, cx + 4, cy - 3.4, 1, ORO, { z: 6 }); for (const q of [-3.8, -1.2, 1.6, 4.2]) m.cap(cx + q, cy - 3.6, 0.8, cx + q * 1.1, cy - 6.2, 0.3, ORO, { z: 5.8 }); m.det((p) => p(cx - 0.2, cy - 3.8, '#d8303a', 1, 1)); }
  });
}

// ---------------- espectros, medusas y llamas ----------------
interface Espectro { q?: 'manto' | 'medusa' | 'llama' | 'hada' | 'gas' | 'campana' | 'estandarte'; corona?: boolean; pelo?: string; gorro?: Persona['gorro']; luz?: string; arma?: Persona['arma']; s?: number }
function espectro(o: Espectro, C: string, fr: number): HTMLCanvasElement {
  const b = fr ? 0.7 : -0.7, x = 14, H = 34, D = osc(C, -0.24), luz = o.luz ?? '#ff5a4a', q = o.q ?? 'manto';
  return figura(30, H, o.s ?? 1, (m) => {
    if (q === 'medusa') {
      for (let i = 0; i < 6; i++) { const X = 5 + i * 3.6; m.curva([[X, 14], [X + b * 2, 20], [X - b * 2, 26], [X + b, 31 - (i % 2) * 3]], 0.95, 0.3, i % 2 ? D : claro(C), { z: i % 2 ? -1 : 0 }, 12); }
      m.cap(10, 10 + b * 0.4, 7.4, 18, 10 + b * 0.4, 7.4, C, { z: 1, vientre: D }); for (let i = 0; i < 6; i++) m.bola(5 + i * 3.6, 15 + b * 0.4, 2, claro(C), { z: 2 });
      m.det((p) => { p(8, 5, '#ffffff', 3, 1); p(7, 6.5, '#ffffff', 1, 1.5); for (const [a, c] of [[14, 6], [18, 9], [11, 9.5]]) p(a, c, claro(C), 1.5, 1.5); brillo(p, 14, 12.4, NEGRO); brillo(p, 18, 12.4, NEGRO); }); return;
    }
    if (q === 'llama') { // cuerpo de fuego con ojos
      const K = claro(C), n: [number, number, number, number][] = [[14, 27, 7.4, 9], [8.6, 24, 4, 11], [20, 24, 4, 8], [14, 20, 5, 2]];
      for (const [X, Y, r, t] of n) m.curva([[X, Y], [X - 3 - b, mez(Y, t, 0.5)], [X + 1 + b * 2, t]], r, 0.4, C, { z: 0, suave: 2 }, 12);
      m.curva([[14, 28], [12 - b, 21], [14 + b, 13]], 5, 0.4, K, { z: 3.4 }, 10); m.curva([[14.4, 29], [13.4, 25], [14.4 + b, 20]], 3, 0.4, '#fff4c0', { z: 6 }, 8);
      m.det((p) => { p(10.6, 22, NEGRO, 2, 2.5); p(15.6, 22, NEGRO, 2, 2.5); p(11, 22.5, '#ffffff'); p(16, 22.5, '#ffffff'); p(12, 26.4, NEGRO, 4, 1); for (const [a, c] of [[5, 9], [23, 12], [18, 4], [3, 17]]) p(a, c + b, K, 1, 1); }); return;
    }
    if (q === 'gas') { for (const [X, Y, r] of [[8, 22, 6], [19, 23, 6.4], [13, 15, 7.4], [21, 14, 4.6], [6, 14, 4], [14, 26, 6]]) m.bola(X + b * 0.4 * (X > 13 ? 1 : -1), Y, r, C, { z: X * 0.01, suave: 2.4, textura: 'lana' }); m.det((p) => { p(10.5, 15, NEGRO, 2.5, 3); p(16.5, 15, NEGRO, 2.5, 3); brillo(p, 11.5, 16, luz); brillo(p, 17.5, 16, luz); for (let i = 0; i < 5; i++) p(11 + i * 1.6, 21 + (i % 2), NEGRO, 1.6, 0.8); }); return; }
    if (q === 'hada') { for (const s of [-1, 1]) { m.curva([[14, 15], [14 + s * 8, 5 + b], [14 + s * 11, 10 + b]], 1.6, 3, '#e8f4ff', { z: -2 }, 9); m.curva([[14, 17], [14 + s * 6, 21 - b], [14 + s * 8, 24 - b]], 1, 2.2, '#d0e8ff', { z: -2.2 }, 8); }
      m.cap(14, 16, 2.4, 14, 20, 2.8, C, { z: 0.6 }); m.cap(14, 20, 3, 14, 24, 4.6, C, { z: 0.6 }); for (const s of [-1.3, 1.5]) m.cap(14 + s, 27, 1, 14 + s, 31, 0.8, '#f4d0b8', { z: 0 }); for (const s of [-1, 1]) m.cap(14 + s * 2.4, 15.6, 0.9, 14 + s * 5.4, 19 + b, 0.8, '#f4d0b8', { z: 1 }); m.bola(14.4, 10, 3.7, '#f4d0b8', { z: 2 }); m.cap(10.6, 5.4, 2.6, 18, 5.4, 2.6, '#c83a5a', { z: 3.6 }); m.bola(14.3, 4, 3, '#c83a5a', { z: 3.6 });
      m.det((p) => { p(14, 10.4, NEGRO, 1, 1.4); p(16.6, 10.4, NEGRO, 1, 1.4); for (const [a, c] of [[10.6, 4.4], [14.6, 2.2], [18, 4.8]]) p(a, c, '#fff', 1.4, 1.4); p(15, 12.4, '#b8506a', 1, 0.5); }); return; }
    // manto: cuerpo de tela que se deshace en jirones
    const pal = q === 'estandarte'; if (pal) { m.cap(6, 2, 0.8, 7, 33, 0.8, MADERA, { z: -2 }); m.cap(4, 4, 0.8, 24, 4, 0.8, MADERA, { z: -1.6 }); m.bola(6, 2, 1.5, ORO, { z: -1 }); }
    m.curva([[x, 13], [x - 1, 20], [x - 2 + b * 1.6, 27]], 6.6, 5, C, { z: 0, suave: 1.8 }, 12);
    for (let i = 0; i < 6; i++) m.curva([[x - 5.4 + i * 2, 23], [x - 6.4 + i * 2.2 + b, 28], [x - 8 + i * 2.5 - b * 1.6, 33 - (i % 2) * 2.6]], 2, 0.35, i % 2 ? D : C, { z: i % 2 ? -0.8 : 0.4 }, 9);
    for (const [s, z] of [[-1, 2], [1, -0.4]] as const) { m.curva([[x + s * 5, 14], [x + s * 9, 17], [x + s * 9.4 + 1.6, 21 + b * s]], 2.4, 1.2, z > 0 ? C : D, { z }, 8); for (const d of [-0.8, 0.4, 1.4]) m.cap(x + s * 9.4 + 1.6 + d, 21.4 + b * s, 0.5, x + s * 9.4 + 2.2 + d, 24 + b * s, 0.2, claro(C), { z: z + 0.4 }); }
    if (q === 'campana') { m.cap(x + 0.6, 3, 2.6, x + 0.6, 10, 6, ORO, { z: 2.4 }); m.cap(x - 5.6, 11.6, 1.1, x + 6.8, 11.6, 1.1, ORO, { z: 5 }); m.bola(x + 0.6 + b, 14, 1.7, ACERO, { z: 5 }); m.det((p) => { p(x - 1.4, 7, NEGRO, 1.6, 2); p(x + 2.2, 7, NEGRO, 1.6, 2); brillo(p, x - 1, 7.6, luz); brillo(p, x + 2.6, 7.6, luz); }); return; }
    m.bola(x + 0.6, 8.4, 5.4, C, { z: 1.6 }); if (o.pelo) for (const s of [-1, 1]) m.curva([[x, 4], [x + s * 6.4, 6], [x + s * 6.6 - b, 14], [x + s * 5.6 - b * 2, 20]], 2.4, 0.5, o.pelo, { z: s < 0 ? 3 : 0.8, textura: 'pelo' }, 12); else m.curva([[x - 2, 4], [x - 5.6, 3.6], [x - 7 - b, 8]], 2, 0.4, C, { z: 1.4 }, 7);
    m.bola(x + 1.9, 9, 3.5, osc(C, -0.72), { z: 5.4 });
    m.det((p) => { p(x - 0.2, 7.6, luz, 1.4, 1.6); p(x + 3, 7.6, luz, 1.4, 1.6); p(x - 0.2, 7.6, '#ffffff'); p(x + 3, 7.6, '#ffffff'); p(x + 1.2, 10.6, '#050308', 1.6, 1.8); for (let i = 0; i < 4; i++) p(x - 4 + i * 2, 17 + (i % 2) * 2, claro(C), 0.5, 3); });
    if (o.gorro || o.corona) cabezaSolo(m, o.corona ? 'corona' : o.gorro!, x + 0.6, 8.2, C); if (o.arma) arma(m, o.arma, x + 11, 21 + b, C);
  });
}
/** el gorro de una persona, puesto en la cabeza de otra cosa */
function cabezaSolo(m: Pincel, g: NonNullable<Persona['gorro']>, x: number, y: number, C: string) {
  const c = g === 'corona' ? ORO : g === 'hielo' ? '#a8e4ff' : '#ff8a6a', top = y - 4.4;
  if (g === 'tricornio') { m.cap(x - 1.4, top - 0.4, 2.6, x + 1.8, top - 0.4, 2.6, '#2c2430', { z: 6 }); m.curva([[x - 7, top - 1], [x, top + 2.8], [x + 7.6, top - 1]], 0.9, 0.9, '#3a3040', { z: 7 }, 10); return; }
  m.cap(x - 4, top + 0.6, 1.05, x + 4.2, top + 0.6, 1.05, c, { z: 8 }); for (const q of [-4.2, -1.4, 1.5, 4.3]) m.cap(x + q, top + 0.4, 0.85, x + q * 1.15, top - 2.8, 0.3, c, { z: 7.8 }); m.det((p) => p(x - 0.4, top + 0.2, C === ORO ? '#fff' : '#d8303a', 1, 1));
}

// ---------------- bichos ----------------
function arana(C: string, fr: number, o: { corona?: boolean; laton?: boolean; luz?: string; dibujo?: string; s?: number }): HTMLCanvasElement {
  const b = fr ? 0.8 : -0.8, D = osc(C, -0.25), t: Tex = o.laton ? 'liso' : 'pelo';
  return figura(38, 26, o.s ?? 1, (m) => {
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const k = i - 1.5, up = (i + (s > 0 ? 1 : 0)) % 2 ? b : -b, X = 19 + k * 2 + (s > 0 ? 1.4 : 0), far = s > 0, fx = 19 + k * (far ? 7.4 : 9.6), fy = far ? 21.4 : 25; m.cap(X, 15, 1.2, mez(X, fx, 0.66) + k * 0.8, (far ? 6.4 : 8.4) + Math.abs(k) * 1.2 + up * 0.3, 0.95, far ? D : C, { z: far ? -2.4 : 2 }); m.cap(mez(X, fx, 0.66) + k * 0.8, (far ? 6.4 : 8.4) + Math.abs(k) * 1.2 + up * 0.3, 0.95, fx + up * 0.5, fy - Math.max(0, up), 0.35, far ? D : C, { z: far ? -2.4 : 2 }); }
    m.cap(9.6, 12.6, 6.6, 13, 13.4, 5.8, C, { z: 0, textura: t }); m.cap(20, 15.4, 4, 24, 15.8, 3.6, D, { z: 0.6, textura: t }); for (const s of [-1, 1]) m.curva([[26, 17 + s * 0.8], [29, 18 + s], [28.4, 21 + s * 0.4]], 1, 0.25, HUESO, { z: 1.4 }, 6);
    m.det((p) => { const l = o.luz ?? '#ff5a3a'; for (const [a, c, g] of [[23, 13, 1.4], [25.4, 13.4, 1.4], [22, 15, 0.8], [26.6, 15.2, 0.8], [24, 11.8, 0.6], [25.6, 11.9, 0.6]]) { p(a, c, l, g, g); if (g > 1) p(a, c, '#fff'); }
      const q = o.dibujo ?? claro(C); if (o.laton) { for (let i = 0; i < 4; i++) p(6 + i * 2.6, 8.6 + (i % 2), claro(C), 1, 1); p(7, 13, osc(C, -0.5), 6, 0.6); p(9.6, 10, osc(C, -0.5), 0.6, 6); } else { p(9, 8.6, q, 3, 1); p(9.8, 9.6, q, 1.4, 1.4); p(9, 11, q, 3, 1); p(7.4, 14, q, 1, 1); p(12.6, 14, q, 1, 1); } });
    if (o.corona) cabezaSolo(m, 'corona', 24.4, 15.6, C);
  });
}
function cangrejo(C: string, fr: number, o: { roca?: boolean; cofre?: boolean; s?: number }): HTMLCanvasElement {
  const b = fr ? 0.7 : -0.7, D = osc(C, -0.25);
  return figura(36, 24, o.s ?? 1, (m) => {
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const X = 18 + s * (5 + i * 1.6), u = i % 2 ? b : -b; m.cap(X, 16, 1.1, X + s * (3 + i), 14.6 + i, 0.95, D, { z: -1 }); m.cap(X + s * (3 + i), 14.6 + i, 0.95, X + s * (4 + i * 1.3) + u * 0.5, 23.4 - Math.max(0, u), 0.35, D, { z: -1 }); }
      m.cap(18 + s * 7, 14, 1.4, 18 + s * 12, 11.4 + b * s * 0.4, 1.5, C, { z: 1 }); const gx = 18 + s * 13, gy = 7.4 + b * s * 0.4; m.bola(gx, gy + 1, 3.1, C, { z: 1.6 }); m.curva([[gx + s, gy - 0.6], [gx + s * 2.6, gy - 4], [gx - s * 0.6, gy - 6]], 1.6, 0.3, C, { z: 1.6 }, 8); m.curva([[gx - s * 1.6, gy - 0.4], [gx - s * 3.4, gy - 3], [gx - s * 1.6, gy - 5]], 1.1, 0.3, D, { z: 1.4 }, 8); }
    m.cap(13, 15.6, 5.4, 23, 15.6, 5.4, C, { z: 0.6, vientre: claro(C) }); if (o.roca) for (const [x, y, r] of [[13, 10.4, 3.4], [19, 8.6, 4.2], [24, 10.8, 3]]) m.bola(x, y, r, '#7a7468', { z: 0, textura: 'roca' });
    for (const x of [15.4, 21]) { m.cap(x, 12, 0.7, x, 8.6, 0.7, C, { z: 4 }); m.bola(x, 7.6, 1.5, '#f8f0e0', { z: 5 }); }
    m.det((p) => { p(15.4, 7, NEGRO, 1, 1.4); p(21, 7, NEGRO, 1, 1.4); p(15.6, 17.4, osc(C, -0.55), 5, 0.6); for (const [x, y] of [[11, 13], [24, 13.4], [13, 15]]) p(x, y, claro(C), 1, 1); });
    if (o.cofre) { m.cap(12, 9.6, 3, 24, 9.6, 3, MADERA, { z: -1 }); m.cap(9.6, 11, 0.8, 26.4, 11, 0.8, ORO, { z: 1.6 }); m.det((p) => { p(17, 9.6, ORO, 2, 2.6); p(17.6, 10.6, NEGRO, 0.8, 1); }); }
  });
}
function escarabajo(C: string, fr: number, o: { cuerno?: boolean; esporas?: string; s?: number }): HTMLCanvasElement {
  const b = fr ? 0.7 : -0.7, D = osc(C, -0.4);
  return figura(32, 20, o.s ?? 1, (m) => {
    for (const s of [0, 1]) for (let i = 0; i < 3; i++) { const X = 9 + i * 5.4, u = (i + s) % 2 ? b : -b; m.cap(X, 14, 1.1, X + (i - 1) * 1.6 - 0.6, 15.4, 0.95, D, { z: s ? -2 : 2 }); m.cap(X + (i - 1) * 1.6 - 0.6, 15.4, 0.95, X + (i - 1) * 2.4 + u, 19.5 - Math.max(0, u) - s * 0.8, 0.4, D, { z: s ? -2 : 2 }); }
    m.cap(10, 10.6, 6, 15, 11, 6, C, { z: 0, vientre: D, suave: 1.8 }); m.cap(20, 11.4, 4.2, 21.6, 11.8, 3.8, tono(C, -0.12), { z: 0.4 }); m.bola(25.4, 13, 2.7, D, { z: 0.8 });
    if (o.cuerno !== false) { m.curva([[26, 11], [30, 9.6], [30, 5]], 1.1, 0.35, D, { z: 0.6 }, 8); m.cap(21, 8, 1, 24, 4.6, 0.3, D, { z: 0.6 }); }
    m.det((p) => { for (let i = 0; i < 22; i++) p(5 + i * 0.5, 7 + Math.abs(i - 11) * 0.02 + i * 0.03, D); p(9, 5.8, '#ffffff', 3, 0.6); p(7.6, 6.6, claro(C), 1.5, 0.6); brillo(p, 26, 12, '#ffd84a'); if (o.esporas) for (const [x, y] of [[6, 9], [10, 11], [14, 8.4], [12, 13], [17, 11]]) p(x, y, o.esporas, 1.5, 1.5); });
  });
}
function grillo(C: string, fr: number): HTMLCanvasElement {
  const b = fr ? 0.7 : 0, D = osc(C);
  return figura(32, 22, 1, (m) => {
    for (const z of [-2, 2]) { const c = z < 0 ? D : C; m.cap(10, 15, 1.9, 5.6, 7 + b, 1, c, { z }); m.cap(5.6, 7 + b, 0.8, 2.6, 21, 0.5, c, { z }); m.cap(2.6, 21, 0.5, 5, 21.4, 0.4, c, { z }); for (const x of [15, 19]) { m.cap(x, 16, 0.8, x + 1.6, 18 - b * 0.5, 0.7, c, { z }); m.cap(x + 1.6, 18 - b * 0.5, 0.6, x + 1, 21.6, 0.35, c, { z }); } }
    m.curva([[4, 15.4], [11, 13], [18, 13.6]], 2, 3.7, C, { z: 0, vientre: claro(C) }, 10); m.cap(17, 13, 3.6, 19.6, 13, 3.4, D, { z: 0.4 }); m.bola(23, 13.4, 3.1, C, { z: 0.8 }); m.curva([[5, 12.6], [12, 9.6], [18, 11]], 0.7, 1.6, claro(C), { z: 2.6 }, 8);
    m.det((p) => { ojo(p, 23.6, 12, '#2a1a0a', 1.4); for (let i = 0; i < 16; i++) { p(24 + i * 0.45, 10 - i * 0.5 + (i * i) * 0.018, D); p(22.6 + i * 0.25, 10 - i * 0.55 + (i * i) * 0.012, D); } for (let i = 0; i < 5; i++) p(6 + i * 2.2, 15.6 - i * 0.3, D, 0.5, 2.5); });
  });
}
function ciempies(C: string, fr: number): HTMLCanvasElement {
  const b = fr ? 0.6 : -0.6, D = osc(C), L: P2[] = [[4, 20], [8.4, 18.4], [13, 19], [17.4, 19.6], [21.6, 18], [24.6, 14], [25.4, 9.4]];
  return figura(36, 25, 1, (m) => {
    L.forEach(([x, y], i) => { const u = i % 2 ? b : -b, alto = i > 4; for (const s of [-1, 1]) { const X = alto ? x + s * 4.6 : x + s * 1 + u, Y = alto ? y + 2.6 + u : 24.5 - (s > 0 ? 1.4 : 0); m.cap(x + s * 0.8, y + 1, 0.75, alto ? X : x + s * 2.4 + u * 0.4, alto ? Y - 2.4 : 21.4, 0.65, ORO, { z: s > 0 ? -2 : 2 }); m.cap(alto ? X : x + s * 2.4 + u * 0.4, alto ? Y - 2.4 : 21.4, 0.6, X, Y, 0.3, ORO, { z: s > 0 ? -2 : 2 }); } });
    L.forEach(([x, y], i) => m.bola(x, y, 2.6 + i * 0.16, i % 2 ? C : tono(C, -0.12), { z: i * 0.35 })); m.bola(26.4, 5.8, 3.5, D, { z: 3 }); for (const s of [-0.6, 1.2]) m.curva([[28.6, 7 + s], [32, 7.4 + s], [31, 10.4 + s * 0.6]], 0.95, 0.25, HUESO, { z: 3.4 }, 7);
    m.det((p) => { brillo(p, 27.4, 4.6, '#ffe04a'); for (let i = 0; i < 14; i++) { p(27 + i * 0.5, 2.6 - Math.sin(i * 0.22) * 2 + i * 0.05, D); p(25.4 - i * 0.2, 2.6 - i * 0.18, D); } L.forEach(([x, y]) => p(x - 1.2, y - 1.8, claro(C), 1.5, 0.5)); });
  });
}
function gusano(C: string, fr: number, o: { taladro?: boolean; corona?: boolean; estrellas?: boolean; roca?: boolean; s?: number }): HTMLCanvasElement {
  const b = fr ? 0.8 : -0.8, D = osc(C, -0.22);
  return figura(34, 29, o.s ?? 1, (m) => {
    const c: P2[] = [[3, 25 - b * 0.4], [9, 21], [14, 27.4], [18, 24], [17, 12], [23, 9]], q = (t: number): P2 => { let v = c; while (v.length > 1) v = v.slice(1).map((e, i) => [mez(v[i][0], e[0], t), mez(v[i][1], e[1], t)] as P2); return v[0]; };
    for (let i = 0; i <= 11; i++) { const [x, y] = q(i / 11); m.bola(x, y, 2 + Math.min(4.4, i * 0.6), i % 2 ? C : D, { z: i * 0.4, vientre: claro(C), textura: o.roca ? 'roca' : 'liso' }); }
    const X = 24.4, Y = 9.4;
    if (o.taladro) { m.cap(X, Y, 4.4, X + 8, Y + 1, 0.4, ACERO, { z: 6 }); m.det((p) => { for (let i = 0; i < 4; i++) for (let k = 0; k < 7 - i * 1.5; k++) p(X + 1.4 + i * 1.8 + k * 0.14, Y - 3.2 + i * 0.7 + k + (fr ? 0.5 : 0), '#4a5058', 0.6, 0.6); ojo(p, X - 3, Y - 3.6, '#ff5a3a', 1.2); }); }
    else { m.bola(X, Y, 5.4, D, { z: 5 }); m.bola(X + 1.4, Y + 0.4, 4.1, '#7a1e2a', { z: 7.4 }); m.bola(X + 1.9, Y + 0.6, 2.5, '#2a0810', { z: 10.4 }); m.det((p) => { for (let i = 0; i < 9; i++) { const t = (i / 9) * 6.283; p(X + 1.4 + Math.cos(t) * 3.2 - 0.4, Y + 0.4 + Math.sin(t) * 3.2 - 0.4, '#f8f0d8', 1, 1); } }); }
    m.det((p) => { if (o.estrellas) for (const [x, y] of [[8, 21], [13, 24], [18, 19], [19, 13], [21, 6]]) { p(x - 0.5, y, '#d0e0ff', 1.5, 0.5); p(x, y - 0.5, '#ffffff', 0.5, 1.5); } });
    if (o.corona) cabezaSolo(m, 'corona', X - 0.6, Y - 0.4, C);
  });
}
function serpiente(C: string, fr: number, o: { cresta?: boolean; rayos?: boolean; corona?: boolean; planta?: boolean; tentaculo?: boolean; ciega?: boolean; aletas?: string; s?: number }): HTMLCanvasElement {
  const b = fr ? 0.8 : -0.8, V = tono(C, 0.42), D = osc(C), t: Op = { textura: o.tentaculo || o.planta ? 'liso' : 'escama', vientre: V };
  return figura(34, 32, o.s ?? 1, (m) => {
    if (o.tentaculo) { m.cap(11, 28, 5.4, 19, 28, 5.4, '#7a6a58', { z: -2, textura: 'roca' }); m.curva([[15, 28], [8, 19], [24, 14], [15, 3], [25 + b, 4]], 4.6, 0.7, C, { z: 0 }, 22); m.curva([[18, 28], [27, 24], [26, 17], [31, 16 - b]], 2.6, 0.5, D, { z: -1 }, 14); m.det((p) => { for (const [x, y] of [[13, 23], [13.4, 20], [16, 16.6], [18.6, 13], [18.6, 9.6], [19, 6.6]]) { p(x, y, V, 1.6, 1.6); p(x + 0.4, y + 0.4, D, 0.7, 0.7); } }); return; }
    if (o.planta) { for (const [q, z] of [[-1, 1], [1, -1]] as const) m.curva([[15, 30], [15 + q * 8, 27], [15 + q * 11, 20 + b * q]], 1.7, 0.4, D, { z }, 10); m.curva([[15, 31], [9, 23], [20, 18], [17, 10]], 2.7, 2, C, { z: 0 }, 16); for (const [x, y, q] of [[12, 24, -1], [17, 18, 1], [9, 28, -1], [23, 26, 1]]) { m.tri([x, y], [x + q * 6, y - 3], [x + q * 4, y + 2], claro(C), 1.4, 0.5); }
      m.curva([[15, 9], [18, 3.4], [26, 5]], 3.8, 1.4, '#a8386a', { z: 2 }, 9); m.curva([[15, 10], [19, 14], [26, 11.6]], 3.3, 1.3, '#a8386a', { z: 1.6 }, 9); m.det((p) => { for (let i = 0; i < 5; i++) { p(18.4 + i * 1.6, 7.2, '#fff4d8', 0.6, 1.4); p(18.4 + i * 1.6, 9.4, '#fff4d8', 0.6, 1.4); } p(16, 4, '#ffd84a', 1.5, 1.5); }); return; }
    // cuerpo enroscado y cuello en alto
    m.curva([[8, 30], [2, 29], [1.6, 24 + b * 0.4]], 1.6, 0.35, C, { z: -1, ...t }, 8);
    for (const [y, w, z, r] of [[27.4, 9, 1, 3.7], [22.6, 6.6, 0, 3.4]] as const) { m.cap(15 - w, y, r * 0.86, 15 + w, y, r * 0.86, z ? C : tono(C, -0.1), { z, ...t }); m.bola(15, y + 0.6, r, z ? C : tono(C, -0.1), { z: z + 0.3, ...t }); }
    m.curva([[13, 21], [9, 14], [17 + b * 0.5, 13], [19 + b * 0.5, 7]], 3.7, 2.8, C, { z: 2.6, ...t }, 14);
    const X = 20 + b * 0.5, Y = 6.4; if (o.aletas) { for (const s of [[-6, -1], [-6.4, 3], [-5, 6]]) m.tri([X - 1, Y + 1], [X + s[0], Y + s[1]], [X - 2, Y + 5], o.aletas, 2, 0.5); }
    m.bola(X, Y, 3.7, C, { z: 4, textura: t.textura }); m.cap(X + 1, Y + 0.4, 3, X + 7, Y + 1.4, 1.7, C, { z: 4.2, vientre: V, textura: t.textura }); if (o.cresta) for (let i = 0; i < 4; i++) m.cap(X - 2.6 + i * 1.7, Y - 2.8, 1, X - 4 + i * 1.7, Y - 6.4 + i * 0.6, 0.3, '#d8483a', { z: 3.4 });
    m.det((p) => { if (o.ciega) p(X + 0.8, Y - 1.4, osc(C, -0.5), 2, 0.5); else ojo(p, X + 1.2, Y - 1.8, '#ffe04a', 1.2); p(X + 2, Y + 2.6, NEGRO, 6, 0.5); p(X + 4.6, Y + 3, '#fff', 0.5, 1.2); p(X + 6.6, Y + 2.9, '#fff', 0.5, 1); for (let i = 0; i < 6; i++) p(X + 8 + i * 0.5, Y + 2.4 + (i > 3 ? 0.5 : 0), '#e0303a'); if (!o.ciega) for (const [x, y] of [[8, 26], [13, 25.4], [18, 26], [22, 27], [12, 21], [17, 21.4]]) { p(x, y, D, 1.6, 1); p(x + 0.5, y + 1, D); } if (o.rayos) for (const [x, y] of [[4, 14], [26, 16], [28, 24], [10, 7]]) { p(x, y + b, '#fff06a', 1, 1); p(x + 0.6, y + 1 + b, '#fff06a', 1.4, 0.5); p(x + 0.4, y + 1.5 + b, '#fffbd0', 0.5, 1.5); } });
    if (o.corona) cabezaSolo(m, 'corona', X - 0.2, Y + 0.6, C);
  });
}
function pulpo(C: string, fr: number, o: { corona?: boolean; s?: number }): HTMLCanvasElement {
  const b = fr ? 0.9 : -0.9, D = osc(C, -0.25);
  return figura(36, 30, o.s ?? 1, (m) => {
    [-15, -10.5, -5, 5, 10.5, 15].forEach((q, i) => { const u = i % 2 ? b : -b, x = 18 + q; m.curva([[18 + q * 0.3, 18], [18 + q * 0.62, 27], [x, 29.4], [x + Math.sign(q) * 1.4, 23 + u]], 2.5, 0.45, i % 2 ? D : C, { z: i % 2 ? -1 : 1.4 }, 14); });
    m.curva([[18, 19], [18, 14], [17 - b * 0.4, 9]], 5, 8, C, { z: 0, suave: 2 }, 9); m.cap(14.4, 17.4, 2.2, 21.8, 17.4, 2.2, C, { z: 4.4 });
    m.det((p) => { for (const x of [14, 20.4]) { p(x - 0.5, 14.6, NEGRO, 3, 2.6); p(x, 15, '#ffe04a', 2, 1.6); p(x + 0.8, 15, NEGRO, 0.7, 1.6); p(x - 0.6, 13.8, osc(C, -0.5), 3.2, 0.6); } for (const [x, y] of [[11, 7], [15, 4], [21, 6], [13, 10.5]]) p(x, y, claro(C), 1.5, 1.5); for (const [x, y] of [[8, 26], [5.6, 27.6], [27, 26], [30, 27.6], [14, 26], [21.4, 26]]) p(x, y, claro(C), 1, 1); });
    if (o.corona) cabezaSolo(m, 'corona', 17.6, 5.6, C);
  });
}
function limo(C: string, fr: number, o: { gas?: boolean; dentro?: string; s?: number }): HTMLCanvasElement {
  const a = fr ? 1 : 0; return figura(30, 24, o.s ?? 1, (m) => {
    m.cap(7.4 - a, 18.4, 5.2, 22 + a, 18.4, 5.2, C, { z: 0, suave: 3 }); m.curva([[14.6, 18], [14, 12 + a], [16, 7 + a * 1.4]], 8, 4.6, C, { z: 0, suave: 3 }, 9); m.cap(3 - a, 22, 1.7, 27 + a, 22, 1.7, C, { z: 0.2, suave: 2 });
    m.det((p) => { p(9.5, 9 + a, '#ffffff', 2, 1); p(8.6, 10.4 + a, '#ffffff', 1, 2); for (const x of [12, 18]) { p(x, 13 + a, NEGRO, 2, 3); p(x + 0.4, 13.4 + a, '#ffffff', 0.9, 0.9); } p(14, 18 + a, NEGRO, 4, 1.2); p(14.6, 18.6 + a, '#d85a6a', 2.6, 0.6); for (const [x, y] of [[7, 17], [21.6, 18], [10, 20], [20, 11]]) { p(x, y, claro(C), 1.5, 1.5); p(x, y, '#ffffff'); } if (o.dentro) for (const [x, y] of [[8, 14], [22, 15], [16, 21]]) { p(x, y, o.dentro, 2.6, 0.8); p(x + 0.8, y - 0.6, o.dentro, 0.8, 2); } });
  });
}
function rodante(C: string, fr: number, calavera: boolean): HTMLCanvasElement {
  return figura(26, 24, 1, (m) => {
    if (calavera) { m.bola(12, 11, 9, C, { z: 0 }); m.cap(13, 18.4, 4.6, 17, 18.6, 4.2, C, { z: 0.4 }); m.det((p) => { for (const x of [10, 16.4]) { p(x - 0.4, 9.6, NEGRO, 4, 4.4); p(x + 0.8, 11, '#ff7a3a', 1.6, 1.6); p(x + 0.8, 11, '#fff'); } p(14.6, 14.6, NEGRO, 1.4, 2); p(9.6, 18.6, NEGRO, 10, 0.6); for (let i = 0; i < 6; i++) p(10 + i * 1.7, 17.6, NEGRO, 0.6, 2.6); for (let i = 0; i < 5; i++) p(6 + i * 0.6, 4.6 + i, osc(C, -0.45), 0.6, 1); }); }
    else { for (let i = 0; i < 16; i++) { const t = (i / 16) * 6.283 + (fr ? 0.2 : 0); m.cap(13 + Math.cos(t) * 7, 13 + Math.sin(t) * 7, 1.5, 13 + Math.cos(t) * 11.6, 13 + Math.sin(t) * 10.6, 0.25, i % 2 ? claro(C) : HUESO, { z: -0.6 }); } m.bola(13, 13, 8, C, { z: 0 }); for (const [x, y] of [[9, 9], [14, 7], [8, 15], [18, 10], [12, 18]]) m.cap(x, y, 1.3, x - 1.4, y - 3, 0.25, HUESO, { z: 7 }); m.det((p) => { ojo(p, 14, 11.6, '#ff5a3a', 1.6); ojo(p, 18.4, 12, '#ff5a3a', 1.4); p(14, 16, NEGRO, 5, 0.8); for (let i = 0; i < 4; i++) p(14.4 + i * 1.3, 16.5, '#fff', 0.5, 1); }); }
  });
}
function mirada(C: string, fr: number, o: { q?: 'ojo' | 'ostra' | 'lente' | 'cristal' | 'boca'; corona?: boolean; s?: number }): HTMLCanvasElement {
  const b = fr ? 0.7 : -0.7, D = osc(C, -0.35), q = o.q ?? 'ojo';
  return figura(32, 31, o.s ?? 1, (m) => {
    if (q === 'ostra') { for (const s of [-1, 1]) m.cap(16 + s * 6, 26, 1.4, 16 + s * 8 + b * s * 0.4, 30, 1, D, { z: -1 }); m.cap(8, 23.4, 5.4, 24, 23.4, 5.4, C, { z: 0, textura: 'roca' }); m.curva([[6, 17], [15, 3 + b], [27, 9 + b]], 4, 5.4, C, { z: -2, textura: 'roca', suave: 2 }, 12); m.cap(11, 14, 6, 22, 13 + b * 0.5, 6.4, C, { z: -2, textura: 'roca', suave: 2 }); m.cap(11, 16, 4.4, 22, 15.4, 4.8, '#d8a0b8', { z: 0.4 }); m.bola(17, 17, 4, '#4a4458', { z: 3 }); m.det((p) => { p(15, 14.6, '#ffffff', 1.5, 1.5); p(17.6, 16.6, '#ff5a7a', 1.4, 2); for (let i = 0; i < 7; i++) p(7 + i * 2.8, 20.4, '#fff4e0', 1, 1.6); }); return; }
    const pie = q === 'lente'; if (pie) { for (const s of [-1, 0, 1]) m.cap(16, 20, 1.1, 16 + s * 7, 30 - Math.max(0, b * s), 0.7, ORO, { z: s ? 0.4 : -1 }); }
    else for (let i = 0; i < 6; i++) { const x = 7 + i * 3.6, u = i % 2 ? b : -b; m.curva([[mez(16, x, 0.6), 20], [x + u, 25], [x - u * 1.6, 30 - (i % 2) * 2]], 1.8, 0.4, i % 2 ? D : C, { z: i % 2 ? -1.4 : -0.6 }, 10); }
    m.bola(16, 13, 10.6, pie ? ORO : q === 'cristal' ? tono(C, 0.3) : '#ece2d2', { z: 0, textura: q === 'cristal' ? 'roca' : 'liso' }); if (pie) m.bola(16.6, 13, 8.4, '#fff4d0', { z: 3 }); m.bola(17.8, 13.4, 6, C, { z: 6 }); m.bola(18.6, 13.6, 3.2, '#120a14', { z: 12 });
    if (!pie) for (const [p0, p1] of [[[6, 9], [16, 1.6]], [[16, 1.6], [26, 8]]] as [P2, P2][]) m.curva([p0, [(p0[0] + p1[0]) / 2, Math.min(p0[1], p1[1]) - 1.4], p1], 1.8, 1.8, D, { z: 6 }, 8);
    m.det((p) => { p(16.4, 10.6, '#ffffff', 2, 2); p(20.6, 16, '#ffffff', 0.8, 0.8); if (!pie && q === 'ojo') for (const [x, y, n] of [[7, 14, 4], [8, 18, 3], [22.6, 19.6, 3]]) for (let i = 0; i < n; i++) p(x + i * 0.9, y + (i % 2) * 0.6, '#c84a4a', 1, 0.5); if (q === 'boca') for (let i = 0; i < 7; i++) p(10 + i * 1.9, 21 + Math.sin(i / 2) * 0.8, '#fff4d8', 1, 1.6); });
    if (o.corona) cabezaSolo(m, 'corona', 16, 6.4, C);
  });
}
function seta(C: string, fr: number, o: { corona?: boolean; mecha?: boolean; boca?: boolean; faldas?: boolean; s?: number }): HTMLCanvasElement {
  const b = fr ? 0.7 : -0.7, T = '#e8d8b8';
  return figura(32, 31, o.s ?? 1, (m) => {
    for (const s of [-1, 1]) m.cap(15.6 + s * 2.8, 27, 1.7, 15.6 + s * 3.4 + b * 0.8, 29.4 - Math.max(0, s * b), 1.5, osc(T, -0.2), { z: s < 0 ? 0.6 : -1 }); m.cap(15.4, 25, 5, 15.8, 17, 4, T, { z: 0 }); for (const s of [-1, 1]) m.curva([[15.6 + s * 4, 20], [15.6 + s * 7.4, 21], [15.6 + s * 8, 24.4 + b * s]], 1.3, 1, T, { z: s < 0 ? 1 : -0.8 }, 6);
    if (o.faldas) m.curva([[9.6, 21], [15.6, 25], [22, 21]], 1.4, 1.4, tono(C, 0.3), { z: 4.6 }, 9);
    m.cap(7, 13.4, 3.6, 25, 13.4, 3.6, C, { z: 4, vientre: tono(T, -0.12) }); m.cap(11, 10, 6, 20.6, 10, 6, C, { z: 4, suave: 2 }); m.bola(15.8, 7.4, 5.6, C, { z: 4, suave: 2 });
    m.det((p) => { for (const [x, y, g] of [[7, 10, 2], [12, 5, 2.6], [19, 7, 3], [24, 11.4, 1.6], [14, 10.4, 1.6]]) { p(x, y + 0.5, '#fff8e8', g, g - 1); p(x + 0.5, y, '#fff8e8', g - 1, g); } p(12.8, 18.6, NEGRO, 1.6, 2.4); p(17.4, 18.6, NEGRO, 1.6, 2.4); p(13, 18.8, '#fff'); p(17.6, 18.8, '#fff'); if (o.boca) { p(14, 22, NEGRO, 3.6, 2.6); p(14.6, 23.4, '#a8d84a', 2.4, 1); } else p(14, 22.4, osc(T, -0.6), 3.4, 0.6); if (o.mecha) { p(15.4, 0.6, FUEGO, 1.6, 1.6); p(15.8, 0.2, '#fff0a0', 0.8, 1); } });
    if (o.corona) cabezaSolo(m, 'corona', 15.8, 6.6, C);
  });
}
function cristal(C: string, fr: number, o: { q?: 'cristal' | 'percebe' | 'coral' | 'tesla'; s?: number }): HTMLCanvasElement {
  const b = fr ? 0.5 : -0.5, D = osc(C, -0.2), L = claro(C), q = o.q ?? 'cristal';
  return figura(30, 33, o.s ?? 1, (m) => {
    if (q === 'tesla') { m.cap(9, 31, 1.8, 21, 31, 1.8, ORO, { z: 1 }); m.cap(15, 30, 4.4, 15, 13, 2.4, '#6a5a4a', { z: 0 }); for (let i = 0; i < 6; i++) m.cap(11 + i * 0.3, 27 - i * 2.4, 0.9, 19 - i * 0.3, 27 - i * 2.4, 0.9, i % 2 ? ORO : '#c87a3a', { z: 4 }); m.bola(15, 7.4, 5.4, C, { z: 1 }); m.det((p) => { p(12, 4, '#ffffff', 2, 2); p(13, 7, NEGRO, 1.4, 1.8); p(17, 7, NEGRO, 1.4, 1.8); const r = (x: number, y: number, s: number) => { for (let i = 0; i < 6; i++) p(x + s * i * 0.9, y + (i % 2 ? 0.9 : 0) - i * 0.4 + b, i % 2 ? '#ffffff' : L, 1, 0.6); }; r(21, 6, 1); r(8.4, 9, -1); r(20, 11, 1); }); return; }
    if (q === 'coral') { for (const [p1, p2, p3, r] of [[[15, 30], [13, 20], [15, 6], 3.6], [[13, 24], [5, 20], [5, 9], 2.6], [[16, 22], [25, 19], [25, 8], 2.6], [[6, 16], [1.6, 13], [2, 8], 1.6], [[24, 14], [28.4, 12], [28, 6], 1.5], [[15, 14], [20, 10], [20, 3], 1.7]] as [P2, P2, P2, number][]) m.curva([p1, p2, [p3[0] + b, p3[1]]], r, r * 0.62, C, { z: r * 0.2, suave: 2 }, 10); m.cap(7, 31, 2, 23, 31, 2, D, { z: 1, textura: 'roca' }); m.det((p) => { p(11.6, 20, NEGRO, 2, 2); p(16.4, 20, NEGRO, 2, 2); brillo(p, 12.2, 20.5, '#ffe04a'); brillo(p, 17, 20.5, '#ffe04a'); p(11, 24.6, NEGRO, 8, 2.4); for (let i = 0; i < 5; i++) { p(11.4 + i * 1.6, 24.6, '#fff', 0.8, 1); p(12 + i * 1.6, 26.2, '#fff', 0.7, 0.8); } }); return; }
    if (q === 'percebe') { for (const [x, y, r, z] of [[8, 14, 3.4, 0], [21, 12, 3.8, -0.4], [14, 8, 4.4, 0.6], [6, 23, 2.8, 1.4], [23, 23, 3, 1.2]]) { m.cap(mez(x, 15, 0.4), 30, r * 1.05, x, y, r, '#5a4a48', { z, textura: 'escama' }); for (const s of [-1, 0, 1]) m.cap(x + s * r * 0.5, y, r * 0.55, x + s * r * 0.35, y - r * 1.5 + Math.abs(s) + b * 0.4, 0.4, C, { z: z + 1.6 }); } m.det((p) => { ojo(p, 11.4, 17, '#ff5a3a', 1.6); ojo(p, 16.4, 17, '#ff5a3a', 1.6); p(12, 21, NEGRO, 5, 0.8); }); return; }
    for (const [x, y, X, Y, r, z] of [[7, 30, 3, 15, 3, 0], [23, 30, 27, 13, 3.2, -0.4], [10, 30, 8, 9, 3.2, -1], [20, 30, 20.6, 7, 3.2, -1.2], [15, 30, 15, 6, 5.4, 1]]) { const Yb = Y + b * (z > 0 ? 1 : 0.3), t = r * 1.5; m.tri([x - r, y + 1], [X - r, Yb + t], [x, y + 1], L, z, 0.9); m.tri([X - r, Yb + t], [X, Yb + t * 1.2], [x, y + 1], L, z, 0.7); m.tri([x, y + 1], [X, Yb + t * 1.2], [x + r, y + 1], D, z, -0.3); m.tri([X, Yb + t * 1.2], [X + r, Yb + t], [x + r, y + 1], D, z, -0.5); m.tri([X - r, Yb + t], [X, Yb - r * 0.6], [X, Yb + t * 1.2], C, z, 1.2); m.tri([X, Yb - r * 0.6], [X + r, Yb + t], [X, Yb + t * 1.2], C, z, 0.1); }
    m.det((p) => { p(11, 18, NEGRO, 2.6, 2); p(16.4, 18, NEGRO, 2.6, 2); brillo(p, 12, 18.5, '#ffffff'); brillo(p, 17.4, 18.5, '#ffffff'); p(12.6, 22.4, NEGRO, 5, 0.8); p(11, 11, '#ffffff', 0.6, 4); for (const [x, y] of [[4, 7], [26, 5], [28.4, 24]]) { p(x - 0.5, y + b, '#fff', 1.5, 0.5); p(x, y - 0.5 + b, '#fff', 0.5, 1.5); } });
  });
}
function pezLinterna(C: string, fr: number): HTMLCanvasElement {
  const b = fr ? 0.8 : -0.8, D = osc(C, -0.6), G = tono(D, 0.12); return figura(34, 28, 1, (m) => {
    m.tri([6, 15], [0.6, 8 + b], [3.4, 15], G, -1, 0.4); m.tri([6, 15], [0.6, 22 - b], [3.4, 15], G, -1, -0.4); m.cap(9, 15.4, 4.6, 18, 15.4, 8, G, { z: 0, vientre: tono(G, 0.3), suave: 2, textura: 'escama' }); m.curva([[15, 8], [17, 1.6], [25, 1], [28.6, 5]], 0.8, 0.5, G, { z: 1 }, 12); m.bola(29, 6.4, 2.3, C, { z: 2 }); m.tri([12, 18], [8, 23 + b * 0.5], [16, 20], D, 4, 0.6); for (let i = 0; i < 4; i++) m.cap(10 + i * 2, 8.6 - i * 0.6, 0.9, 8 + i * 2, 5 - i * 0.3, 0.25, D, { z: -0.6 });
    m.cap(21, 18.6, 3.4, 26, 20, 1.8, G, { z: 1.6 }); m.det((p) => { p(28, 5.4, '#ffffff', 1.2, 1.2); ojo(p, 19.6, 11, '#fff0a0', 1.8); p(17, 16.8, NEGRO, 10, 2); for (let i = 0; i < 6; i++) { p(17.6 + i * 1.6, 16.4, '#fff8e0', 0.7, 1.8); p(18.2 + i * 1.5, 18.4, '#fff8e0', 0.7, 1.4); } });
  });
}
function murcielago(C: string, fr: number, o: { corona?: boolean; panza?: string; hielo?: boolean; s?: number }): HTMLCanvasElement {
  const b = fr ? 5 : -2, D = osc(C, -0.3), M = tono(C, -0.12); return figura(40, 27, o.s ?? 1, (m) => {
    for (const s of [-1, 1]) { const H: P2 = [20 + s * 3, 11], K: P2 = [20 + s * 10, 4 + b * 0.8], T: P2 = [20 + s * 18.6, 9 + b * 1.4], q = s < 0 ? 0.9 : 0.1; // ala: tres dedos con la membrana entre ellos
      const A: P2 = [20 + s * 14, 17 + b * 0.7], B: P2 = [20 + s * 8.6, 18.6 + b * 0.4], E: P2 = [20 + s * 3.4, 17.4]; m.tri(K, T, A, M, -2, q); m.tri(K, A, B, M, -2, q * 0.5); m.tri(K, B, H, M, -2, q * 0.8); m.tri(H, B, E, M, -2, q * 0.3);
      m.cap(H[0], H[1], 1.3, K[0], K[1], 0.9, D, { z: 0 }); for (const F of [T, A, B]) m.cap(K[0], K[1], 0.7, F[0], F[1], 0.3, D, { z: -0.6 }); m.cap(K[0], K[1], 0.5, K[0] + s * 0.6, K[1] - 2.2, 0.2, HUESO, { z: 0.4 });
      m.tri([20 + s * 1, 7], [20 + s * 4.4, 0.6], [20 + s * 4.6, 7.4], C, 1.4, 0.7); m.tri([20 + s * 2.2, 6.6], [20 + s * 3.8, 2.6], [20 + s * 4, 7], '#d89a90', 1.6, 0.2); m.cap(20 + s * 1.6, 19, 0.7, 20 + s * 2, 22, 0.5, D, { z: 0.4 }); }
    m.cap(20, 12, 4, 20, 17, 2.8, C, { z: 0.6, textura: 'pelo' }); m.cap(20.2, 13.4, 2.2, 20.2, 16, 1.6, o.panza ?? tono(C, 0.3), { z: 3.4, textura: 'pelo' }); m.bola(20.2, 8, 3.9, C, { z: 2, textura: o.hielo ? 'roca' : 'liso' }); m.bola(20.6, 9.4, 1.5, tono(C, 0.25), { z: 5.4 });
    m.det((p) => { p(17.8, 6.8, '#ffd84a', 1.6, 1.4); p(21.4, 6.8, '#ffd84a', 1.6, 1.4); p(18.6, 6.8, NEGRO, 0.6, 1.4); p(22, 6.8, NEGRO, 0.6, 1.4); p(20.2, 8.8, NEGRO, 1, 0.5); p(18.6, 10.8, NEGRO, 3.8, 0.8); p(18.8, 11.2, '#ffffff', 0.6, 1.6); p(21.6, 11.2, '#ffffff', 0.6, 1.6); });
    if (o.corona) cabezaSolo(m, 'corona', 20, 8.6, C);
  });
}
/** Rata: lomo redondo, hocico en punta, orejas grandes y rabo pelado; con `topo`, zarpas de cavar y sin orejas. */
function rata(C: string, fr: number, o: { topo?: boolean; laton?: boolean; veta?: string }): HTMLCanvasElement {
  const b = fr ? 0.7 : -0.7, R = '#e0a098', D = osc(C, -0.25), t: Tex = o.laton ? 'liso' : 'pelo'; return figura(38, 19, 1, (m) => {
    if (o.topo) m.curva([[8, 14], [5, 14], [3.6, 12]], 1.1, 0.5, R, { z: -1 }, 6); else m.curva([[9, 14], [2, 17], [3, 8], [0.8, 4 + b]], 1.2, 0.35, o.laton ? ACERO : R, { z: -1 }, 16);
    for (const [x, z, u] of [[12, -2, b], [24, -2, -b], [10, 2.4, -b], [22, 2.4, b]]) { const c = z < 0 ? D : C; m.cap(x, 13.4, o.topo ? 2.4 : 1.8, x + 0.6 + u, 17 - Math.max(0, u), 1, c, { z }); m.cap(x + 0.6 + u, 17.6 - Math.max(0, u), 0.8, x + 3 + u, 18 - Math.max(0, u), 0.6, R, { z }); if (o.topo && x > 20) for (const q of [-0.6, 0.3, 1.2]) m.cap(x + 3 + u, 17.4 + q - Math.max(0, u), 0.5, x + 5.6 + u, 17.6 + q * 0.8 - Math.max(0, u), 0.25, HUESO, { z: z + 0.4 }); }
    m.curva([[11, 11.4], [16, 7.6], [22, 11]], 5.6, 4.6, C, { z: 0, textura: t, vientre: tono(C, 0.3), suave: 2 }, 10); m.cap(25.4, 10.6, 3.8, 32, 13, 1.4, C, { z: 1, textura: t, suave: 1.8 }); m.bola(33.4, 13, 1, R, { z: 2 });
    if (!o.topo) { m.bola(25, 6, 2.7, D, { z: 0.6 }); m.bola(22.6, 6.6, 3, C, { z: 3 }); m.bola(22.8, 6.8, 1.9, R, { z: 5 }); }
    m.det((p) => { if (o.topo) { p(27, 9.6, NEGRO, 1.2, 0.8); } else { p(27.6, 9.4, NEGRO, 1.6, 1.6); p(27.6, 9.4, o.laton ? '#4ae8ff' : '#ff5a4a', 1, 1); p(27.6, 9.4, '#fff'); } p(29.4, 14, NEGRO, 3, 0.5); p(31.4, 14.4, '#fff8e0', 1, 1.6); for (let i = 0; i < 5; i++) { p(32 + i * 0.8, 11.6 - i * 0.4, D); p(32 + i * 0.8, 14.6 + i * 0.3, D); }
      if (o.laton) for (const [x, y] of [[10, 8], [14, 6.4], [18, 6.6], [12, 12], [18, 12]]) { p(x, y, '#e8ecf0', 1, 1); p(x + 0.5, y + 0.5, D); } if (o.veta) for (const [x, y] of [[9, 9], [13, 6], [17, 8], [14, 11]]) { p(x, y, o.veta, 1.6, 1.2); p(x, y, '#fff4c0'); } });
    if (o.laton) { m.cap(14, 5, 0.6, 14, 1.6, 0.6, ORO, { z: 1 }); m.cap(11.6, 1.2, 1, 16.4, 1.2, 1, ORO, { z: 1 }); }
  });
}
function tiburon(C: string, fr: number): HTMLCanvasElement {
  const b = fr ? 1 : -1, D = osc(C, -0.25); return figura(44, 24, 1, (m) => {
    m.tri([7, 13], [0.6, 4 + b], [4.4, 13.6], C, -0.6, 0.6); m.tri([7, 14], [1.6, 21 + b * 0.6], [4.4, 13], D, -0.6, -0.4); m.tri([17, 8], [18.4, 0.6], [25, 7], C, -0.4, 0.6); m.tri([23, 16], [17, 23.4 - b * 0.4], [28, 17.4], D, 6, 0.2);
    m.curva([[5, 13.4], [16, 11], [27, 11], [40, 12.6]], 1.6, 3.4, C, { z: 0, vientre: '#eef4f6', suave: 2 }, 14); m.cap(17, 12, 5, 30, 12, 5.8, C, { z: 0, vientre: '#eef4f6', suave: 2.4 }); m.cap(33, 16.4, 2, 37, 16.4, 1.4, '#e4ecee', { z: 1 });
    for (const [x, y] of [[21, 7.8], [26, 7.2]]) m.cap(x, y, 1.4, x + 3, y, 1.4, '#8a7050', { z: 4 }); // tablas clavadas del casco
    m.det((p) => { ojo(p, 34.4, 9.4, '#ffe04a', 1.4); for (let i = 0; i < 3; i++) p(27.6 + i * 1.6, 10.6, D, 0.5, 4); p(31.6, 14.6, '#5a1420', 8, 1.8); for (let i = 0; i < 6; i++) { p(31.8 + i * 1.3, 14.4, '#fff', 0.8, 1); p(32.2 + i * 1.3, 15.8, '#fff', 0.6, 0.8); } });
  });
}
function polilla(C: string, fr: number): HTMLCanvasElement {
  const b = fr ? 2.4 : 0, D = osc(C, -0.3); return figura(34, 24, 1, (m) => {
    for (const s of [-1, 1]) { m.curva([[17, 11], [17 + s * 7, 4 + b], [17 + s * 12, 5 + b * 1.6]], 2, 4.2, C, { z: -1.4 }, 9); m.curva([[17, 14], [17 + s * 6, 16 + b * 0.5], [17 + s * 9, 18 + b]], 1.8, 3.2, D, { z: -1.8 }, 8); m.curva([[17.6, 6], [17.6 + s * 2, 2.6], [17.6 + s * 5, 1]], 0.6, 0.8, D, { z: 1 }, 7); }
    m.cap(17, 10, 3, 17, 18, 2, '#8a6a48', { z: 0.6, textura: 'pelo' }); m.bola(17.2, 7.6, 2.8, '#a88860', { z: 1, textura: 'pelo' });
    m.det((p) => { for (const s of [-1, 1]) { const x = 17 + s * 11; p(x - 1.4, 4 + b * 1.4, D, 3, 3); p(x - 0.8, 4.6 + b * 1.4, '#ffe08a', 1.6, 1.6); p(x - 0.4, 5 + b * 1.4, NEGRO, 0.8, 0.8); } p(15.6, 7, NEGRO, 1.4, 1.6); p(18, 7, NEGRO, 1.4, 1.6); p(15.8, 7.2, '#fff'); p(18.2, 7.2, '#fff'); });
  });
}
function estrella(C: string, fr: number): HTMLCanvasElement {
  return figura(32, 28, 1, (m) => { for (let i = 0; i < 5; i++) { const t = -1.571 + (i * 6.283) / 5 + (fr ? 0.08 : -0.08); m.curva([[16, 15], [16 + Math.cos(t) * 7, 15 + Math.sin(t) * 7], [16 + Math.cos(t + 0.12) * 13, 15 + Math.sin(t + 0.12) * 12.6]], 4.6, 1.1, C, { z: 0, suave: 2.4 }, 9); } m.det((p) => { for (let i = 0; i < 5; i++) for (const r of [5.6, 8, 10.4]) { const t = -1.571 + (i * 6.283) / 5; p(16 + Math.cos(t) * r - 0.4, 15 + Math.sin(t) * r - 0.4, claro(C), 1, 1); } p(13, 12.6, NEGRO, 6, 5); p(14, 13.4, '#ffe04a', 4, 3.4); p(15.4, 13.4, NEGRO, 1.2, 3.4); p(14.2, 13.6, '#fff', 0.8, 0.8); }); });
}
function mimico(C: string, fr: number): HTMLCanvasElement {
  const b = fr ? 1.2 : 0; return figura(32, 27, 1, (m) => {
    for (const s of [-1, 1]) m.cap(16 + s * 8, 24, 1.6, 16 + s * 9 + (fr ? 0.6 : 0), 26, 1.2, osc(MADERA, -0.3), { z: 1 }); const caja = (y: number, h: number, z: number) => { m.tri([4, y], [28, y], [28, y + h], MADERA, z, 0.1); m.tri([4, y], [28, y + h], [4, y + h], MADERA, z, 0.1); };
    caja(16, 8, 1); m.cap(7, 6.4 - b, 4, 25, 6.4 - b, 4, MADERA, { z: 0.6 }); m.tri([4, 9 - b], [28, 9 - b], [28, 17], '#4a1420', -0.6, -0.6); m.tri([4, 9 - b], [28, 17], [4, 17], '#4a1420', -0.6, -0.6); m.cap(4, 16, 0.95, 28, 16, 0.95, C, { z: 3 }); m.cap(4, 9.6 - b, 0.95, 28, 9.6 - b, 0.95, C, { z: 4 }); for (const x of [5, 27]) m.cap(x, 16, 1, x, 24, 1, C, { z: 3 }); m.cap(4, 24, 0.95, 28, 24, 0.95, C, { z: 3 }); m.curva([[15, 15], [20, 15], [22, 20], [26, 23 + b * 0.5]], 2, 1, '#d84a5a', { z: 5 }, 10);
    m.det((p) => { for (let i = 0; i < 8; i++) { p(6 + i * 2.7, 10.6 - b, '#fff8e0', 1.4, 1.6); p(6.4 + i * 2.7, 12.2 - b, '#fff8e0', 0.6, 0.8); if (i < 3 || i > 6) p(7 + i * 2.7, 13.6, '#fff8e0', 1.2, 1.6); } p(9, 5 - b, NEGRO, 3.4, 2.6); p(18, 5 - b, NEGRO, 3.4, 2.6); p(10.4, 5.6 - b, '#ffe04a', 1.4, 1.4); p(19.4, 5.6 - b, '#ffe04a', 1.4, 1.4); p(8, 19, osc(MADERA, -0.4), 6, 0.6); p(17, 21.6, osc(MADERA, -0.4), 7, 0.6); });
  });
}

// ---------------- animales: la ficha de siempre con su color ----------------
type Mods = Partial<Dib>;
const animal = (base: Dib, C: string, m: Mods = {}) => (fr: number) => dibujarHD({ ...base, c1: C, c2: tono(C, 0.38), c3: tono(C, -0.42), ...m } as Dib, fr);
const F = FICHAS, B = FICHAS_BESTIAS;
const draco = (C: string, r: Dib['r'], m: Mods = {}) => animal(B.dragon_fuego, C, { w: 42, h: 41, largo: 17, alto: 9, patas: 7, cab: 6.5, hocico: 5, cuello: 5, cola: 13, cuerno: HUESO, r, ...m });

type Hacer = (C: string) => (fr: number) => HTMLCanvasElement;
const P = (o: Persona): Hacer => (C) => (fr) => persona(o, C, fr), G = (o: Golem): Hacer => (C) => (fr) => golem(o, C, fr), E = (o: Espectro): Hacer => (C) => (fr) => espectro(o, C, fr);
/** cada criatura, su receta */
export const RECETAS: Record<string, Hacer> = {
  // voladores
  murcielago_cueva: (C) => (f) => murcielago(C, f, { s: 0.8 }), murcielago_vampiro: (C) => (f) => murcielago(C, f, { panza: '#e8c8b0' }), murcielago_gigante: (C) => (f) => murcielago(C, f, {}), murcielago_real: (C) => (f) => murcielago(C, f, { corona: true, panza: '#e0b050' }), murcielago_cristal: (C) => (f) => murcielago(C, f, { hielo: true }),
  polilla_de_carburo: (C) => (f) => polilla(C, f), polilla_de_moho: (C) => (f) => polilla(C, f), pez_linterna: (C) => (f) => pezLinterna(C, f), gaviota_negra: () => animal(F.gaviota, '#3a3a42', { c2: '#6a6a74', c3: '#e8a020' }), cuervo_de_tormenta: (C) => animal(F.cuervo, C, { w: 24, h: 20, largo: 11, alto: 7, cab: 5, r: ['vuela', 'rayos'] }),
  // bichos
  rata_gigante: (C) => (f) => rata(C, f, {}), rata_de_veta: (C) => (f) => rata(C, f, { veta: ORO }), rata_de_barco: (C) => (f) => rata(C, f, {}), rata_mecanica: (C) => (f) => rata(C, f, { laton: true }), lagarto_ciego: (C) => animal(F.lagartija, C, { w: 26, h: 11, largo: 12, alto: 4.5, patas: 3, cab: 5, hocico: 3, cola: 9 }), salamandra_gris: (C) => animal(F.salamandra, C, { w: 27, h: 12, largo: 12, alto: 4.5, patas: 3, cab: 5.5, cola: 9, r: ['manchas', 'cola-larga'] }),
  cangrejo_roca: (C) => (f) => cangrejo(C, f, { roca: true }), cangrejo_ladron: (C) => (f) => cangrejo(C, f, { cofre: true }), grillo_cavernicola: (C) => (f) => grillo(C, f), escarabajo_acero: (C) => (f) => escarabajo(C, f, {}), escarabajo_de_espora: (C) => (f) => escarabajo(C, f, { cuerno: false, esporas: '#c8e86a' }), escarabajo_tumba: (C) => (f) => escarabajo(C, f, {}), mimico_cofre: (C) => (f) => mimico(C, f), estrella_del_abismo: (C) => (f) => estrella(C, f),
  arana_palida: (C) => (f) => arana(C, f, { dibujo: '#8a8478' }), tarantula_cripta: (C) => (f) => arana(C, f, { dibujo: '#c8642a' }), reina_de_las_aranas: (C) => (f) => arana(C, f, { corona: true, dibujo: '#ff8ab0' }), aracnido_de_laton: (C) => (f) => arana(C, f, { laton: true, luz: '#4ae8ff' }), aranha_de_luz: (C) => (f) => arana(C, f, { luz: '#ffffff', dibujo: '#ffffff' }), madre_del_nido: () => (f) => arana('#5a4474', f, { corona: true, dibujo: '#c86ae8', luz: '#ff4a6a' }),
  gusano_cueva: (C) => (f) => gusano(C, f, {}), gusano_de_roca: (C) => (f) => gusano(C, f, { roca: true }), gusano_colosal: (C) => (f) => gusano(C, f, { corona: true, roca: true }), gusano_barrenador: (C) => (f) => gusano(C, f, { taladro: true }), gusano_estelar: (C) => (f) => gusano(C, f, { estrellas: true }),
  // bestias
  oso_cavernario: (C) => animal(F.oso, C), lobo_sombrio: (C) => animal(F.lobo, C, { c2: '#6a6a88' }), lobo_glaciar: (C) => animal(F.lobo, C, { r: ['orejas', 'pelaje', 'hielo'] }), tejon_minero: (C) => animal(F.tejon, C, { w: 25, h: 15, largo: 14, alto: 6.5, c2: '#f0f0f0', c3: '#22222a' }), topo_ferreo: (C) => (f) => rata(C, f, { topo: true }), tortuga_espinosa: (C) => animal(F.tortuga, C, { w: 28, h: 18, largo: 17, alto: 8, patas: 3, cab: 5, r: ['caparazon', 'cresta'] }), perro_de_guerra: (C) => animal(F.perro, C, { w: 26, h: 18, largo: 13, alto: 6, patas: 6, cab: 6 }), tiburon_de_casco: (C) => (f) => tiburon(C, f),
  minotauro_laberinto: () => P({ piel: '#8a4a30', ropa: '#5a3420', cab: 'saurio', cuernos: true, arma: 'hacha', gordo: 1.3, ojo: '#ffd84a' })('#8a4a30'), quimera_subterranea: (C) => animal(F.leon, C, { w: 36, h: 27, largo: 17, alto: 8, cab: 7, c3: '#5a2a3a', r: ['melena', 'orejas', 'cuernos', 'cola-serpiente'] }), quimera_de_torre: (C) => animal(F.leon, C, { w: 38, h: 31, largo: 17, alto: 8, cab: 7, r: ['melena', 'orejas', 'alas-murcielago', 'cola-escorpion'] }),
  yeti_menor: () => P({ piel: '#a8c0d8', ropa: '#eef2f8', cab: 'cara', orejas: true, barba: '#eef2f8', arma: 'garras', gordo: 1.4, ojo: '#3a8ae8' })('#eef2f8'), devorador_polar: (C) => animal(F.oso, C, { c2: '#a8d8f0', r: ['orejas', 'pelaje', 'colmillos', 'hielo'] }),
  // reptantes
  serpiente_ciega: (C) => (f) => serpiente(C, f, { ciega: true }), ciempies_gigante: (C) => (f) => ciempies(C, f), anguila_electrica: (C) => (f) => serpiente(C, f, { rayos: true, aletas: '#a8f0ff' }), basilisco: (C) => (f) => serpiente(C, f, { cresta: true }), enredadera_viva: (C) => (f) => serpiente(C, f, { planta: true }), anguila_de_sentina: (C) => (f) => serpiente(C, f, { aletas: '#7aa890' }), caballito_arpon: (C) => (f) => serpiente(C, f, { aletas: '#fff0a0', cresta: true }), morena_de_coral: (C) => (f) => serpiente(C, f, { aletas: '#ff8a6a' }), serpiente_de_niebla: (C) => (f) => serpiente(C, f, {}), tentaculo_de_cubeta: (C) => (f) => serpiente(C, f, { tentaculo: true }), gran_sierpe: (C) => (f) => serpiente(C, f, { corona: true, aletas: '#c8a030' }),
  pulpo_abisal: (C) => (f) => pulpo(C, f, {}), pulpo_de_bodega: (C) => (f) => pulpo(C, f, {}), kraken_de_bodega: () => (f) => pulpo('#8a3a62', f, { corona: true }), slime_acido: (C) => (f) => limo(C, f, {}), cieno_verde: (C) => (f) => limo(C, f, { dentro: HUESO }), mezcla_fallida: (C) => (f) => limo(C, f, { dentro: '#6affc8' }), chispa_de_aurora: (C) => (f) => espectro({ q: 'llama', s: 0.85 }, C, f), gas_grisu: E({ q: 'gas' }), calavera_rodante: (C) => (f) => rodante(C, f, true), erizo_rodante: () => (f) => rodante('#5a3a70', f, false),
  // gente, muertos y malditos
  esqueleto_minero: P({ huesos: true, cab: 'calavera', gorro: 'minero', arma: 'pico', ropa: '#6a5038' }), zombi_derrumbe: P({ ropa: '#5a4a3a', cab: 'cara', arma: 'garras', ojo: '#fff06a' }), troll_cavernario: P({ ropa: '#6a4a2c', cab: 'cara', orejas: true, arma: 'garrote', gordo: 1.4, ojo: '#ffe04a' }), gnomo_del_abismo: P({ ropa: '#4a5a8a', cab: 'cara', barba: '#e8e0d0', gorro: 'punta', capa: '#a8343a', arma: 'baston', s: 0.8 }), kobold_tunelero: P({ ropa: '#6a5038', cab: 'saurio', arma: 'pico', cola: true, s: 0.88, ojo: '#ffe04a' }), minero_hueco: P({ piel: '#a8a090', ropa: '#5a6272', cab: 'liso', gorro: 'minero', arma: 'pico' }), capataz_maldito: P({ piel: '#b89a78', ropa: '#6a3a2a', cab: 'cara', barba: '#4a3020', gorro: 'ancho', arma: 'garrote', gordo: 1.2, ojo: '#ff8a3a' }), jardinero_podrido: P({ ropa: '#7a6a44', cab: 'cara', gorro: 'ancho', arma: 'tijeras', ojo: '#e8ff6a' }),
  guardia_osario: P({ huesos: true, cab: 'calavera', peto: '#7a8290', arma: 'alabarda', ropa: '#5a3a3a' }), momia_noble: P({ cab: 'vendas', gorro: 'corona', arma: 'garras', ojo: '#6affc8' }), heraldo_muerto: P({ piel: HUESO, huesos: true, ropa: '#6a5a8a', tunica: true, cab: 'calavera', capa: '#4a3a6a', arma: 'baston', ojo: '#c88aff' }), caballero_osario: P({ piel: HUESO, huesos: true, peto: '#8a8f9c', cab: 'yelmo', capa: '#6a2a2a', arma: 'espada', escudo: '#7a3030' }), rey_sin_corona: P({ piel: '#d8c8a0', cab: 'cara', barba: '#e8e4d8', pelo: '#e8e4d8', ropa: '#8a2c34', tunica: true, capa: '#c89a3a', arma: 'espada', ojo: '#6affff' }),
  marinero_ahogado: P({ ropa: '#e0e4e0', cab: 'cara', pelo: '#2a5a4a', arma: 'gancho', ojo: '#c8fff0' }), capitan_sin_rostro: P({ piel: '#8a98a8', ropa: '#34465c', cab: 'liso', gorro: 'tricornio', capa: '#6a2430', arma: 'espada' }), sirena_palida: P({ ropa: '#4a9aa8', cab: 'cara', pelo: '#2a7a8a', tunica: true, arma: 'baston', ojo: '#2a6ac8' }), emperatriz_coral: P({ piel: '#f0c8b8', ropa: '#e85a7a', cab: 'cara', pelo: '#a82a5a', gorro: 'coral', tunica: true, capa: '#ff9a7a', arma: 'arpon', ojo: '#3a8ae8' }), farero_loco: P({ piel: '#d8a888', ropa: '#c8a03a', cab: 'cara', barba: '#d8d4c8', gorro: 'ancho', arma: 'farol' }), naufrago_hambriento: P({ piel: '#c89a78', ropa: '#7a6a54', cab: 'cara', barba: '#5a3a24', pelo: '#5a3a24', arma: 'arpon' }), vigia_de_las_rocas: P({ piel: '#8a8a94', ropa: '#4c5260', cab: 'capucha', capa: '#5c6474', arma: 'arpon', ojo: '#ffd84a' }),
  soldado_cenizo: P({ piel: '#a09890', peto: '#6c6a72', cab: 'yelmo', arma: 'espada', escudo: '#5a4a44', ojo: '#ffa04a' }), arquero_hueco: P({ piel: '#b0a488', ropa: '#6a6a44', cab: 'capucha', capa: '#5c6a3c', arma: 'arco', ojo: '#e8ff9a' }), inquisidor_caido: P({ piel: '#c8a890', ropa: '#4c3038', cab: 'capucha', capa: '#8a2430', tunica: true, arma: 'garrote', ojo: '#ff5a3a' }), general_eterno: P({ piel: '#8a8aa0', ropa: '#3a3e5c', peto: '#5a6080', cab: 'yelmo', capa: '#a83a3a', arma: 'alabarda', gordo: 1.15, ojo: '#8ad8ff' }), senor_de_la_ciudadela: P({ piel: '#a88a80', ropa: '#5a2a2a', peto: '#7a3a34', cab: 'yelmo', gorro: 'corona', capa: '#3a2028', cuernos: true, arma: 'espada', gordo: 1.2, ojo: '#ffb03a' }),
  homunculo: P({ ropa: '#8a6a6a', cab: 'cara', orejas: true, arma: 'garras', s: 0.8, ojo: '#a83ae8' }), doctor_mecanico: P({ piel: '#c8963a', ropa: '#e0dccc', tunica: true, cab: 'autómata', arma: 'tijeras', ojo: '#4ae8ff' }), duende_escarcha: P({ ropa: '#3a78a8', cab: 'cara', orejas: true, gorro: 'punta', arma: 'garras', s: 0.82, ojo: '#1a4a8a' }), cortesano_congelado: P({ piel: '#a8d0ec', ropa: '#4a6aa8', cab: 'cara', pelo: '#e8f4ff', tunica: true, arma: 'baston', ojo: '#ffffff' }), guardia_de_hielo: P({ piel: '#a8d8f0', peto: '#8ac8ec', cab: 'yelmo', capa: '#3a5a9a', arma: 'alabarda', escudo: '#bce8ff', ojo: '#ffffff' }), rey_del_invierno: P({ piel: '#b0d4ec', ropa: '#4a78b8', cab: 'cara', barba: '#ffffff', pelo: '#ffffff', gorro: 'hielo', tunica: true, capa: '#e4f2ff', arma: 'baston', ojo: '#1a6ae8' }), vigilante_aurora: P({ piel: '#5affd0', ropa: '#2a7a8a', peto: '#4ac8c0', cab: 'yelmo', capa: '#8a5ad8', arma: 'alabarda', ojo: '#ffffff' }), rey_esqueleto: P({ huesos: true, cab: 'calavera', gorro: 'corona', capa: '#7a2434', ropa: '#7a2434', arma: 'espada', ojo: '#6affc8' }),
  // piedra y metal
  golem_de_barro: G({ t: 'liso', luz: '#ff7a3a' }), gargola_pedrera: G({ alas: true, cuernos: true, luz: '#ff5a3a', s: 0.95 }), gargola_del_muro: G({ alas: true, cuernos: true, luz: '#ffd84a', s: 0.95 }), elemental_de_piedra: G({ musgo: '#6a8a3a', luz: '#ffe08a' }), guardian_runico: () => G({ brillo: 'runas', luz: '#4ae0ff' })('#6a7488'), titan_de_obsidiana: () => G({ brillo: 'lava', luz: '#ff8a2a', cuernos: true })('#40384e'), vagoneta_viva: G({ ruedas: true, luz: '#ffb03a' }), golem_de_escoria: () => G({ brillo: 'lava', luz: '#ffb03a' })('#5a5058'), rey_de_la_veta: () => G({ cristales: ORO, corona: true, luz: '#ffe04a' })('#8a7458'), tumulo_de_raices: G({ ramas: true, t: 'pelo', luz: '#c8ff6a' }), estatua_vigia: G({ musgo: '#7a9a5a', luz: '#8ad8ff' }), guardian_de_nacar: G({ t: 'liso', brillo: 'nucleo', luz: '#ff9ad8' }), golem_de_sal: G({ cristales: '#ffffff', luz: '#5ab8e8' }), ariete_poseido: G({ t: 'liso', ariete: true, cuernos: true, luz: '#a86aff' }), heraldo_de_bronce: () => G({ laton: true, alas: true, luz: '#6affc8' })('#b87a3c'), automata_roto: G({ laton: true, luz: '#ff5a3a', musgo: '#6a7a4a' }), caldera_errante: G({ laton: true, luz: '#ffe04a' }), gran_automata: G({ laton: true, corona: true, luz: '#4ae8ff' }), estatua_helada: G({ cristales: '#d8f4ff', luz: '#ffffff' }), coloso_de_vapor: G({ laton: true, cuernos: true, luz: '#ff6a2a' }),
  // espectros
  gas_viviente: E({ q: 'gas' }), devorador_de_luz: () => E({ luz: '#ffe04a' })('#34304e'), hada_de_las_setas: E({ q: 'hada' }), espiritu_minero: E({ arma: 'pico', luz: '#ffffff' }), elemental_de_fuego: E({ q: 'llama' }), llama_fatua: E({ q: 'llama' }), banshee_de_la_mina: E({ pelo: '#f4f4ff', luz: '#ff4a6a' }), espectro_del_derrumbe: E({ luz: '#ffb04a' }), 'plañidera': E({ pelo: '#4a5068', luz: '#8ad8ff' }), sombra_coronada: E({ corona: true, luz: '#d88aff' }), contramaestre_espectral: E({ gorro: 'tricornio', arma: 'gancho', luz: '#ffffff' }), medusa_flotante: E({ q: 'medusa' }), medusa_celeste: E({ q: 'medusa' }), campanero_ahorcado: E({ q: 'campana', luz: '#ffd84a' }), estandarte_vivo: E({ q: 'estandarte', luz: '#ffd84a' }), espectro_de_ventisca: E({ luz: '#4aa8ff' }), dama_de_nieve: () => E({ pelo: '#a8c8ec', luz: '#3a8ae8' })('#eef4fc'), sombra_boreal: () => E({ luz: '#6affb0' })('#2c5a5a'),
  ojo_de_oscuridad: (C) => (f) => mirada(C, f, {}), horror_de_las_profundidades: () => (f) => mirada('#6a3a90', f, { q: 'boca' }), ojo_de_liquen: (C) => (f) => mirada(C, f, {}), ostra_perla_negra: () => (f) => mirada('#5a5664', f, { q: 'ostra' }), lente_viva: () => (f) => mirada('#5ac8d8', f, { q: 'lente' }), ojo_del_faro: (C) => (f) => mirada(C, f, { corona: true }), ojo_de_vidrio: (C) => (f) => mirada(C, f, { q: 'cristal' }), ojo_del_abismo: () => (f) => mirada('#4a3478', f, { q: 'boca' }),
  hongo_explosivo: (C) => (f) => seta(C, f, { mecha: true }), setilla_saltarina: (C) => (f) => seta(C, f, { s: 0.8 }), hongo_escupidor: (C) => (f) => seta(C, f, { boca: true }), madre_seta: (C) => (f) => seta(C, f, { faldas: true }), reina_del_moho: (C) => (f) => seta(C, f, { faldas: true, corona: true }),
  duende_de_cristal: (C) => (f) => cristal(C, f, { s: 0.85 }), elemental_de_hielo: (C) => (f) => cristal(C, f, {}), percebe_gigante: (C) => (f) => cristal(C, f, { q: 'percebe' }), coral_mordedor: (C) => (f) => cristal(C, f, { q: 'coral' }), centinela_tesla: (C) => (f) => cristal(C, f, { q: 'tesla' }), carambano_vivo: (C) => (f) => cristal(C, f, {}), cristal_cantor: (C) => (f) => cristal(C, f, {}),
  dragon_de_las_gemas: (C) => draco(C, ['alas-grandes', 'cuernos', 'cresta', 'cola-larga']), wyrm_de_lava: (C) => draco(C, ['cuernos', 'cresta', 'cola-larga'], { cuello: 8, c2: '#ffd070' }), dragon_menor_boreal: (C) => draco(C, ['alas-grandes', 'cuernos', 'cola-larga'], { w: 36, h: 35, largo: 14, alto: 7, patas: 6, cab: 5.5, cuello: 4, cola: 11 }), devoradora_de_estrellas: (C) => draco(C, ['alas-grandes', 'cuernos', 'cresta', 'cola-larga'], { c2: '#ffb8f0' }), dragon_antiguo: (C) => draco(C, ['alas-grandes', 'cuernos', 'cresta', 'cola-larga'], { c2: '#e8b060' }),
};
/** Lo que se haga sin receta propia, según su forma. */
const POR_FORMA: Record<Criatura['forma'], Hacer> = {
  murcielago: RECETAS.murcielago_cueva, arana: RECETAS.arana_palida, gusano: RECETAS.gusano_cueva, bicho: RECETAS.escarabajo_acero, bestia: RECETAS.oso_cavernario, golem: RECETAS.elemental_de_piedra, fantasma: RECETAS.espectro_del_derrumbe, ojo: RECETAS.ojo_de_liquen,
  seta: RECETAS.madre_seta, serpiente: RECETAS.serpiente_de_niebla, humanoide: RECETAS.zombi_derrumbe, cristal: RECETAS.elemental_de_hielo, blob: RECETAS.slime_acido, dragon: RECETAS.dragon_menor_boreal,
};
/** ancho y alto de lo que se ve, para la sombra, la barra de vida y el letrero */
function conVis(c: HTMLCanvasElement): HTMLCanvasElement {
  const w = c.width, h = c.height, d = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; }
  return x1 > x0 ? marcarVis(c, [(x1 - x0 + 1) / 2, (h - y0) / 2]) : c;
}
/** los que no pisan el suelo: aire por debajo, para que se vean volando */
const VUELAN: Partial<Record<string, number>> = { medusa_flotante: 6, medusa_celeste: 6, tiburon_de_casco: 6, hada_de_las_setas: 5, llama_fatua: 4, chispa_de_aurora: 4 };
function enAlto(c: HTMLCanvasElement, n: number): HTMLCanvasElement { if (!n) return c; const o = document.createElement('canvas'); o.width = c.width; o.height = c.height + n * 2; o.getContext('2d')!.drawImage(c, 0, 0); return marcar(o, 2); }
const hechas: Record<string, HTMLCanvasElement[]> = {};
/** Estos dibujos llevan más detalle que los de antes: se encogen para que cada criatura ocupe en el mundo lo mismo que ocupaba. */
export const ESCALA_CUEVA = 0.82;
/** los dos pasos de una criatura por su id (lienzo vacío si no existe) */
export function fotogramasCriatura(id: string): HTMLCanvasElement[] {
  if (hechas[id]) return hechas[id]; const c = CRIATURAS[id];
  if (!c) { const v = document.createElement('canvas'); v.width = v.height = 32; return (hechas[id] = [v, v]); }
  const f = (RECETAS[id] ?? POR_FORMA[c.forma])(c.color), n = VUELAN[id] ?? (c.forma === 'murcielago' ? 9 : 0); return (hechas[id] = [conVis(enAlto(f(0), n)), conVis(enAlto(f(1), n))]);
}
export const spriteCriatura = (id: string) => fotogramasCriatura(id)[0];
