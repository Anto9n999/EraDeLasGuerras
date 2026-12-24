// Los materiales de los objetos: color, brillo y grano propio (vetas, escamas, facetas, poros…). Los usan armas, armaduras, escudos y amuletos.
import { azar, mat, type Mat } from './obra';

type Tex = NonNullable<Mat['tex']>;
/** escamas redondeadas: cada fila tapa el arranque de la de abajo */
const escamas = (a: number, b: number): Tex => {
  const de = (x: number, f: number) => { const u = (((x + (f & 1 ? a / 2 : 0)) % a) + a) % a; return (u - a / 2) / (a / 2); };
  return (x, y) => { const f = Math.floor(y / b), t1 = de(x, f - 1), cae = b * 0.62 * (1 - t1 * t1), v = y - f * b; if (v < cae) return cae - v < 1.05 ? -2 : t1 < 0.2 ? 1 : 0; const t = de(x, f); return Math.abs(t) > 0.8 ? -1 : 0; };
};
const poros = (n: number): Tex => (x, y) => { const q = azar(x / 1.5, y / 1.5); return q < n ? -2 : q > 1 - n * 0.7 ? 1 : 0; };
const facetas = (p: number): Tex => (x, y) => { const q = Math.floor((x * 0.9 + y) / p) * 7 + Math.floor((x * 1.3 - y * 0.6) / p); return ((q % 3) + 3) % 3 - 1; };
const vetas: Tex = (x, y) => (azar(x / 1.1, y / 6) < 0.24 ? -1 : 0);
const TEX: Record<string, Tex> = {
  hueso: (x, y) => (azar(x / 2, y / 5) < 0.12 ? -1 : 0), colmillo: (x, y) => (azar(x / 1.2, y / 9) < 0.2 ? -1 : 0), coral: poros(0.14), meteorito: poros(0.17),
  escama_dragon: escamas(4, 3.4), obsidiana: facetas(4.5), cristal: facetas(5.5), brea: (x, y) => (azar(x / 2.2, y / 3) > 0.84 ? 1 : 0), ascua: (x, y) => (azar(x / 1.7, y / 1.7, 3) > 0.86 ? 2 : 0),
};
/** cuánto brilla cada metal: los pulidos dan un destello, la madera y el hueso son mates */
const BRILLO: Record<string, number> = { acero: 1.3, plata: 1.4, mithril: 1.4, eter: 1.25, cristal: 1.25, obsidiana: 1.35, laton: 1.2, sello: 1.3, hueso: 0.8, colmillo: 0.85, coral: 0.85, meteorito: 0.9, brea: 0.9 };
const guarda = new Map<string, Mat>();
export function metal(material: string, color: string, luz: string): Mat {
  const k = `${material}|${color}|${luz}`; let m = guarda.get(k);
  if (!m) guarda.set(k, m = mat(color, luz === color ? '#fff4cc' : luz, BRILLO[material] ?? 1.1, TEX[material]));
  return m;
}
export const madera = (color: string) => { const k = 'W' + color; let m = guarda.get(k); if (!m) guarda.set(k, m = mat(color, '#f0c890', 0.95, vetas)); return m; };
export const liso = (color: string, luz = '#fff4cc', brillo = 1) => { const k = `L${color}${luz}${brillo}`; let m = guarda.get(k); if (!m) guarda.set(k, m = mat(color, luz, brillo)); return m; };
export { escamas };
/** Adornos (guardas, pomos, anillas, cantos) según la calidad: hierro, bronce, plata, oro, oro rojo y oro blanco. */
export const ADORNO = ['#77736e', '#b07434', '#b9c0cc', '#e0a52c', '#f0b83a', '#ffd76a'];
/** La gema que lleva la pieza desde la calidad 3 (rara para arriba). */
export const GEMA = ['', '', '#4a9ae8', '#b050f0', '#f05030', '#ff5ad0'];
export const COLOR_EFECTO: Record<string, [string, string]> = {
  quemadura: ['#ff7a1a', '#ffe060'], veneno: ['#58c83a', '#c8ff7a'], sangrado: ['#c01a28', '#ff6a5a'], congelar: ['#6ad0ff', '#e8fcff'], rayo: ['#ffe23a', '#ffffff'], aturdir: ['#ffb83a', '#fff4b0'],
  bendito: ['#fff0a0', '#ffffff'], robo: ['#a01a6a', '#ff7ac8'], perforar: ['#c8d8e8', '#ffffff'], retroceso: ['#a8e0d0', '#ffffff'], critico: ['#ffd23a', '#ffffff'],
};
