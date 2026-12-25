// VISTA 3D: lo que queda en pie de cada pieza de ciudad cuando la derriban. No se modela aparte: se monta la pieza entera y se rompe por
// una altura dentada (cada muro acaba en escalones de sillar), se le da la vuelta a los muros para verlos por dentro y se llena de cascotes.
import { azar, type Cara, type Tinta, type V3 } from '../render/iso/modelo';
import { FUEGOS, P, palo } from '../render/iso/tribal';
import { piedra, roca } from './campo';
import { HUMOS } from './medieval';
import { C, R, type E } from './ciudad';

/** sin luces encendidas; lo demás igual, para que lo que queda entero comparta dibujo con la pieza en pie */
const apaga = (s: Tinta): Tinta => (u, v) => { const q = s(u, v); return q && (q.fijo ? { m: P.metal, t: -2 } : q); };
/** rompe lo que monta `f`: `h` = lo más alto que queda, (w, d) = lo que ocupan los cascotes, `n` = cuántos */
export function rota(e: E, f: (e: E) => void, h: number, w: number, d: number, n: number, s: number) {
  const c0 = e.caras.length, b0 = e.bolas.length, f0 = FUEGOS.length, h0 = HUMOS.length; f(e); FUEGOS.length = f0; HUMOS.length = h0;
  const caras = e.caras.splice(c0), bolas = e.bolas.splice(b0), K = 15;
  // la altura sube y baja despacio de un sitio a otro, con dientes de un sillar
  const alto = (x: number, y: number) => { const a = Math.floor(x / K), b = Math.floor(y / K), g = Math.sin(x * 0.031 + s) * Math.cos(y * 0.037 - s * 1.7) * 0.5 + 0.5; return h * Math.min(1, 0.22 + g * 0.6 + azar(a, b, s) * 0.28); };
  // un muro con grosor ya tiene su cara de dentro: no hace falta darle la vuelta
  const medio = (c: Cara): V3 => [0, 1, 2].map((i) => c.o[i] + (c.u[i] * c.lu + c.v[i] * c.lv) / 2) as V3, gruesa = (c: Cara) => { const m = medio(c); return caras.some((q) => { if (q.n[0] * c.n[0] + q.n[1] * c.n[1] + q.n[2] * c.n[2] > -0.98 || q.lu < c.lu * 0.7) return false; const p = medio(q), x = m[0] - p[0], y = m[1] - p[1], g = x * c.n[0] + y * c.n[1]; return g > 1 && g < 30 && Math.abs(x * c.u[0] + y * c.u[1]) < c.lu * 0.3; }); };
  for (const c of caras) {
    const q = (a: number, b: number) => c.o[2] + c.u[2] * a + c.v[2] * b, z1 = Math.max(q(0, 0), q(c.lu, 0), q(0, c.lv), q(c.lu, c.lv)), z0 = Math.min(q(0, 0), q(c.lu, 0), q(0, c.lv), q(c.lu, c.lv));
    if (z0 > h * 0.38) continue; /* lo que empieza más arriba se quedaría flotando */ let { o, lv } = c, de = 0;
    const tope = Math.abs(c.n[2]) > 0.15 ? h * 0.55 : h; let cima = 0; for (let a = 0; a <= c.lu; a += 3) for (let b = 0; b <= c.lv; b += 3) cima = Math.max(cima, alto(c.o[0] + c.u[0] * a + c.v[0] * b, c.o[1] + c.u[1] * a + c.v[1] * b)); cima = Math.min(tope, cima + 1); if (z0 > cima - 1) continue; // solo se guarda el dibujo de lo que queda
    if (z1 > cima && Math.abs(c.u[2]) < 0.01 && Math.abs(c.v[2]) > 0.2) { const k = (z1 - cima) / Math.abs(c.v[2]); if (c.v[2] < 0) { de = k; o = [o[0] + c.v[0] * k, o[1] + c.v[1] * k, o[2] + c.v[2] * k] as V3; } lv -= k; }
    const t = apaga(c.s), corte = (g: Tinta): Tinta => (u, v) => { const x = o[0] + c.u[0] * u + c.v[0] * v, y = o[1] + c.u[1] * u + c.v[1] * v, z = o[2] + c.u[2] * u + c.v[2] * v, a = Math.min(tope, alto(x, y)); return z > a ? null : g(u, v + de); };
    const nueva: Cara = { ...c, o, lv, s: corte(t) }; e.caras.push(nueva);
    if (Math.abs(c.n[2]) < 0.4 && c.lu > 9 && z1 - z0 > 9 && !gruesa(c)) e.caras.push({ ...nueva, n: [-c.n[0], -c.n[1], -c.n[2]], s: corte((u, v) => (c.s(u, v) ? { m: C, t: (azar(Math.floor(u / 8), Math.floor(v / 6), s) - 0.5) * 0.7 - 1.2 } : null)) });
  }
  for (const b of bolas) if (b.c[2] < h * 0.38 && b.c[2] + b.r < h) e.bolas.push({ ...b, s: apaga(b.s) });
  cascotes(e, w, d, n, s);
}
/** montón de sillares, tejas rotas y vigas quemadas */
export function cascotes(e: E, w: number, d: number, n: number, s: number) {
  for (let i = 0; i < n; i++) { const x = (azar(i, 1, s) - 0.5) * w, y = (azar(i, 2, s) - 0.5) * d, k = 3 + azar(i, 3, s) ** 2 * 6; e.objeto(); if (i % 3 === 2) { const a = azar(i, 5, s) * 6.28, c = Math.cos(a), q = Math.sin(a), L = k * 2.1, z = 3 + azar(i, 4, s) * 3; e.cara([x, y, z + k * 0.6], [c * L, q * L, 0], [-q * k * 1.6, c * k * 1.6, -k * 0.6], [-q * 0.35, c * 0.35, 0.93], (u, v) => ({ m: R, t: u % 5 < 1.2 ? -0.9 : v < 1 ? 0.6 : 0 })); } else piedra(e, x, y, -2, k, 5 + azar(i, 4, s) * k, i + s, roca(i, C, azar(i, 5, s) * 0.8 - 0.5), 5 + (i % 2)); }
  for (let i = 0; i < Math.ceil(n / 6); i++) { const x = (azar(i, 6, s) - 0.5) * w * 0.7, y = (azar(i, 7, s) - 0.5) * d * 0.7, a = azar(i, 8, s) * 6.28, L = 12 + azar(i, 9, s) * 10; e.objeto(); palo(e, [x - Math.cos(a) * L, y - Math.sin(a) * L, 3], [x + Math.cos(a) * L, y + Math.sin(a) * L, 9 + azar(i, 10, s) * 14], 2.2, (_u, v) => ({ m: P.madera, t: v % 9 < 2 ? -1.8 : -1 }), 5); }
}
/** de cada pieza que se puede derribar: altura que queda, ancho y fondo de los cascotes y cuántos */
const RESTOS: Record<string, [number, number, number, number]> = { c0: [30, 62, 54, 12], c1: [30, 70, 56, 12], c2: [30, 62, 56, 12], c3: [34, 62, 54, 12], c4: [36, 50, 52, 11], torre: [44, 62, 62, 12], torreon: [56, 120, 110, 22], castillo: [70, 280, 226, 80], taberna: [34, 104, 66, 16], templo: [44, 110, 100, 18], firma: [56, 110, 100, 20], mercado: [16, 124, 76, 16], puerta: [44, 150, 60, 22] };
/** `x_<pieza>`: los restos de cada pieza de una ciudad, y `x_muro`, el hueco de un tramo de muralla */
export const restos = (l: Record<string, (e: E) => void>): Record<string, (e: E) => void> => ({ ...Object.fromEntries(Object.entries(RESTOS).map(([n, [h, w, d, k]], i) => ['x_' + n, (e: E) => rota(e, l[n], h, w, d, k, i * 3 + 5)])), x_muro: (e: E) => { rota(e, l.muroc, 20, 44, 44, 11, 9); } });
