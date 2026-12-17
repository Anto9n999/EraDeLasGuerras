// v0.99.157 — Recolorea un sprite con la paleta de su tier (juego/tiers.ts). Los dibujos se hacen con latón (tier 3);
// aquí el latón pasa a bronce (1), cobre (2) o plata polar (4), y en el tier polar el hierro se vuelve acero frío azulado.
// Las luces (ventanas, faros, fuego: saturación casi total) y el éter azul no se tocan.
import type { Tier } from '../juego/tiers';

function aHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function deHsl(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}
/** ¿Es un píxel de latón? (amarillo-anaranjado metálico, sin ser una luz encendida) */
export const esLaton = (h: number, s: number, l: number) => h >= 32 && h <= 56 && s >= 0.4 && s <= 0.95 && l >= 0.15 && l <= 0.8;
/** ¿Es hierro? (gris frío o neutro, poco saturado) */
export const esHierro = (h: number, s: number, l: number) => s < 0.22 && l > 0.08 && l < 0.6 && (h >= 180 || h < 1 || s < 0.06);

/** Color nuevo para un píxel según el tier (null = se queda como está). */
export function colorTier(r: number, g: number, b: number, tier: Tier): [number, number, number] | null {
  if (tier === 3) return null;
  const [h, s, l] = aHsl(r, g, b);
  if (esLaton(h, s, l)) {
    if (tier === 1) return deHsl(28, s * 0.75, l * 0.82); // bronce viejo, más oscuro
    if (tier === 2) return deHsl(14, Math.min(1, s * 0.95), l * 0.9); // cobre rojizo
    return deHsl(205, 0.32, Math.min(0.92, l * 1.12 + 0.08)); // plata polar
  }
  if (tier === 4 && esHierro(h, s, l)) return deHsl(208, Math.min(0.4, s + 0.16), Math.min(0.85, l * 1.12 + 0.05)); // acero frío
  return null;
}
/** Recolorea el lienzo en el sitio. */
export function pintarTier(cv: HTMLCanvasElement, tier: Tier) {
  if (tier === 3) return cv;
  const g = cv.getContext('2d')!, im = g.getImageData(0, 0, cv.width, cv.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 100) continue;
    const n = colorTier(d[i], d[i + 1], d[i + 2], tier);
    if (n) { d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; }
  }
  g.putImageData(im, 0, 0);
  return cv;
}
/** Copia recoloreada (para no tocar el original). */
export function copiaTier(src: HTMLCanvasElement, tier: Tier) {
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  c.getContext('2d')!.drawImage(src, 0, 0);
  return pintarTier(c, tier);
}
