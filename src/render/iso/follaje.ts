// FOLLAJE: copas de los árboles y matas, hechas de planos de hojas con el borde deshilachado: unos al sol y otros en sombra. Sin bolas:
// los testers las veían como «minibolas» pegadas a la copa (25-12-2026).
import { azar, type Escena } from './modelo';
import { cono } from './tribal';

/** una falda de hojas: n planos inclinados con el borde de abajo en puntas. an = lo ancha que es cada punta; T = más clara o más oscura; tapa = sin huecos, para que no se vea el tronco a través de la copa */
function falda(e: Escena, x: number, y: number, z: number, r0: number, r1: number, h: number, n: number, an: number, s: number, q: number, m: string[], T: number, tapa = false) {
  const gajo = (2 * r0 * Math.sin(Math.PI / n)); cono(e, [x, y, z], r0, r1, h, n, (u, v, L) => { const c = Math.floor(u / an), d = Math.abs(u / an - c - 0.5) * 2, b = L - v - (d * an * 0.9 + azar(c, q, s) * an * 0.7); if (b < 0) return tapa ? { m, t: T - 0.6 } : null; // hojas en punta colgando; entre punta y punta, aire o (tapa) la sombra de debajo
    const cara = azar(Math.floor(u / gajo), q, s + 7) - 0.5, f = Math.floor((v + d * an * 0.6) / (an * 0.9)), k = u / an + (f % 2) * 0.5, g = azar(Math.floor(k), f, s + q); // cada plano, su tono; y dentro, mechones de hojas
    return { m, t: T + cara * 0.5 + (b < 1.5 && !tapa ? 0.6 : 0) + (tapa ? 0.55 - (v / L) * 0.9 : v < L * 0.16 ? -0.5 : 0) + (g > 0.8 ? 0.6 : g < 0.17 ? -0.6 : 0) }; });
}
/** racimo de hojas: una cúpula de planos, más clara cuanto más arriba, sobre un fondo en sombra */
export function racimoDe(e: Escena, x: number, y: number, z: number, r: number, s: number, C: string[], t = 0, pocas = false) {
  e.objeto(); const an = 3.4 + r * 0.16, n = pocas ? 6 : 8, F = (z0: number, r0: number, r1: number, h: number, q: number, T: number) => falda(e, x, y, z + z0 * r, r0 * r, r1 * r, h * r, n, an, s, q, C, t + T, q > 1);
  if (pocas) { F(-0.7, 1.2, 0.72, 0.95, 1, -0.3); F(0.05, 0.9, 0.08, 0.72, 2, 0.35); return; }
  F(-0.78, 1.18, 0.95, 0.72, 1, -0.55); F(-0.26, 1.1, 0.68, 0.68, 3, 0); F(0.2, 0.84, 0.06, 0.62, 2, 0.45);
}
/** faldas de una conífera, de abajo arriba, cada una más estrecha. z0 = dónde empiezan, H = alto, R = radio, K = cuántas */
export function faldasDe(e: Escena, x: number, y: number, z0: number, s: number, H: number, R: number, K: number, m: string[], pocas = false) {
  const paso = H / K, an = 4.2 + R * 0.06;
  for (let k = 0; k < K; k++) { const f = k / K, r = (R * (1 - f) ** 0.8 + 2.4) * (0.94 + azar(k, s, 9) * 0.12), alta = k === K - 1; e.objeto(); falda(e, x, y, z0 + k * paso, r, alta ? 0.3 : r * 0.26, paso * (alta ? 1.35 : 1.75), pocas ? 7 : 9, an, s + k, k, m, f * 0.9 - 0.3); }
}
