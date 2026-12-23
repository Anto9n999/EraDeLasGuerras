// FOLLAJE: racimos de hojas con el borde deshilachado, para las copas de los árboles y las matas (nada de bolas lisas pegadas a un palo).
import { azar, type Escena, type Tinta } from './modelo';
import { cono } from './tribal';

const hoja = (s: number, m: string[], t = 0): Tinta => (u, v) => { const q = azar(u >> 1, v, s); return { m, t: t + (q > 0.74 ? 0.8 : q < 0.26 ? -0.8 : 0) + (azar(u, v, s + 1) > 0.86 ? 0.7 : 0) }; };
/** racimo de hojas: un corazón en sombra y dos faldas de hojas con el borde deshilachado, más claras cuanto más arriba */
export function racimoDe(e: Escena, x: number, y: number, z: number, r: number, s: number, C: string[], t = 0, pocas = false) {
  e.objeto(); e.bola([x, y, z - r * 0.1], r * 0.8, hoja(s, C, t - 1.3)); const an = 3.4 + r * 0.16, n = pocas ? 5 : 7;
  const falda = (z0: number, r0: number, r1: number, h: number, q: number, T: number) => cono(e, [x, y, z0], r0, r1, h, n, (u, v, L) => { const c = Math.floor(u / an), d = Math.abs(u / an - c - 0.5) * 2, b = L - v - (d * an * 0.95 + azar(c, q, s) * an * 0.8); if (b < 0) return null; // hojas en punta colgando
    const g = Math.floor(v / (an * 0.8)), m = Math.abs(u / an + (g % 2) * 0.5 - Math.floor(u / an + (g % 2) * 0.5) - 0.5) * 2; return { m: C, t: t + T + (b < 1.4 ? 1 : b < 3 ? 0.4 : 0) - (v < L * 0.2 ? 0.9 : 0) + (m > 0.78 ? -0.7 : 0) + (azar(u / 1.7, v / 1.7, s + q) > 0.7 ? 0.7 : azar(u / 1.5, v / 1.5, s + q + 5) < 0.2 ? -0.7 : 0) }; });
  falda(z - r * 0.72, r * 1.24, r * 0.62, r * 0.86, 1, -0.35); if (!pocas) falda(z - r * 0.22, r * 1.08, r * 0.42, r * 0.82, 3, 0); falda(z + r * 0.24, r * 0.8, r * 0.1, r * 0.76, 2, 0.4);
  const b = pocas ? 3 : 6; for (let i = 0; i < b; i++) { const a = i * 2.4 + s, h = i / b, d = r * (0.98 - h * 0.5); e.bola([x + Math.cos(a) * d, y + Math.sin(a) * d, z - r * 0.35 + h * r * 1.05], r * (0.2 + azar(i, s, 4) * 0.1), hoja(s + i, C, t + 0.3 + h * 0.4), false); } // brotes que rompen el contorno
}
