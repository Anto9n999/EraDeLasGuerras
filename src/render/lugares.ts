// v0.99.361 — dibujos pixel art de los lugares del mundo (48×72, pie en el centro de abajo). Cada zona tiñe la piedra.
import type { TipoLugar } from '../juego/lugares';

const O = '#1a1410';
/** Piedra (luz, medio, sombra) de cada zona: 1 continente gris, 2 arenisca del Poniente, 3 basalto de las Reinadas, 4 hielo, 5 nieve. */
const PIEDRA: Record<number, [string, string, string]> = {
  1: ['#c8c0b0', '#9a9284', '#6a645a'], 2: ['#e8d0a0', '#c8a870', '#8a7048'], 3: ['#6a6070', '#4a4250', '#2e2834'],
  4: ['#d8ecf8', '#a8c8e0', '#6a8aa8'], 5: ['#f0f0f4', '#c8ccd8', '#8a90a0'],
};
const MUSGO: Record<number, string> = { 1: '#5a8a3a', 2: '#8aa858', 3: '#8a4ac8', 4: '#9ad8ff', 5: '#b8d8e8' };
type C2 = CanvasRenderingContext2D;
const R = (g: C2, c: string, x: number, y: number, w: number, h: number) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const bloque = (g: C2, p: [string, string, string], x: number, y: number, w: number, h: number) => {
  R(g, O, x - 1, y - 1, w + 2, h + 2); R(g, p[1], x, y, w, h); R(g, p[0], x, y, Math.max(1, Math.floor(w / 3)), h); R(g, p[2], x + w - Math.max(1, Math.floor(w / 4)), y, Math.max(1, Math.floor(w / 4)), h);
  for (let j = y + 4; j < y + h; j += 5) R(g, p[2], x, j, w, 1);
};
const DIB: Record<TipoLugar, (g: C2, p: [string, string, string], m: string) => void> = {
  torre(g, p, m) { bloque(g, p, 14, 14, 18, 56); R(g, '#2a2420', 20, 24, 5, 7); R(g, '#2a2420', 20, 44, 5, 7); // almenas rotas
    for (const [x, h] of [[13, 5], [19, 3], [25, 6], [30, 2]] as const) { R(g, O, x, 14 - h - 1, 4, h + 1); R(g, p[1], x + 1, 14 - h, 2, h); }
    R(g, m, 14, 40, 3, 10); R(g, m, 28, 58, 4, 6); R(g, p[2], 32, 64, 6, 4); R(g, p[1], 8, 66, 5, 3); },
  estatua(g, p) { bloque(g, p, 12, 58, 24, 12); bloque(g, p, 18, 30, 12, 28); bloque(g, p, 16, 18, 16, 14); // cuerpo de saurio con lanza
    bloque(g, p, 20, 8, 10, 10); R(g, O, 30, 10, 6, 4); R(g, p[0], 30, 11, 5, 2); R(g, '#e8c050', 24, 11, 2, 2);
    R(g, O, 35, 2, 3, 58); R(g, p[0], 36, 3, 1, 56); R(g, O, 33, 0, 7, 5); R(g, p[2], 34, 1, 5, 3); },
  arbol(g, p, m) { R(g, O, 19, 30, 12, 42); R(g, '#6a4a2a', 20, 30, 10, 42); R(g, '#8a6a3a', 21, 30, 3, 42); R(g, '#4a3220', 27, 30, 3, 42);
    for (const [x, y, r] of [[24, 18, 18], [12, 26, 10], [36, 24, 11], [24, 6, 10]] as const) { g.fillStyle = O; g.beginPath(); g.arc(x, y, r + 1, 0, 7); g.fill(); g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(19, 12, 7, 0, 7); g.fill(); R(g, O, 14, 70, 22, 2); void p; },
  faro(g, p) { bloque(g, p, 16, 22, 16, 48); for (let j = 28; j < 70; j += 12) R(g, '#c8322e', 16, j, 16, 4);
    R(g, O, 14, 12, 20, 11); R(g, '#ffe68a', 16, 14, 16, 7); R(g, O, 18, 4, 12, 9); R(g, p[2], 19, 5, 10, 7); R(g, O, 23, 0, 2, 5); },
  arco(g, p, m) { bloque(g, p, 6, 26, 10, 44); bloque(g, p, 32, 26, 10, 44); bloque(g, p, 4, 16, 40, 10); R(g, p[0], 4, 16, 40, 2);
    R(g, m, 6, 30, 3, 14); R(g, m, 40, 50, 2, 10); R(g, p[2], 20, 66, 6, 4); },
  obelisco(g, p) { bloque(g, p, 16, 60, 16, 10); bloque(g, p, 19, 12, 10, 48); R(g, O, 20, 4, 8, 9); R(g, p[0], 22, 6, 4, 7); R(g, O, 23, 2, 2, 3);
    for (let j = 18; j < 56; j += 8) R(g, '#3ac8c8', 23, j, 2, 3); },
  hoguera(g, p) { for (const [x, y] of [[10, 60], [32, 62], [18, 66]] as const) { R(g, O, x, y, 8, 6); R(g, p[1], x + 1, y + 1, 6, 4); }
    R(g, O, 18, 60, 12, 6); R(g, '#6a4a2a', 19, 61, 10, 4); R(g, '#e8641a', 20, 54, 8, 7); R(g, '#ffd04a', 22, 56, 4, 5);
    R(g, '#8a6a3a', 6, 50, 2, 16); R(g, '#c8b888', 2, 46, 12, 6); },
  atalaya(g, p) { const m = '#8a6a3a', mo = '#5a4024'; for (const x of [10, 36]) { R(g, O, x - 1, 24, 4, 48); R(g, m, x, 24, 2, 48); }
    for (let j = 32; j < 70; j += 10) { R(g, mo, 11, j, 26, 2); } R(g, O, 6, 16, 36, 9); R(g, m, 7, 17, 34, 7); R(g, mo, 7, 22, 34, 2);
    R(g, O, 4, 4, 40, 6); R(g, '#a8322e', 5, 5, 38, 4); for (const x of [8, 22, 38]) R(g, O, x, 9, 2, 8); R(g, O, 23, 0, 2, 5); R(g, '#e8c050', 25, 0, 5, 3); void p; },
  estatua_rey(g, p) { bloque(g, p, 10, 58, 28, 12); bloque(g, p, 17, 26, 14, 32); bloque(g, p, 15, 18, 18, 10); bloque(g, p, 19, 8, 10, 10);
    for (const x of [18, 23, 28]) { R(g, O, x, 2, 3, 6); R(g, '#f2c230', x + 1, 3, 1, 5); } R(g, '#f2c230', 18, 7, 13, 2);
    R(g, O, 31, 28, 3, 32); R(g, '#d8d8e0', 32, 29, 1, 30); R(g, O, 29, 26, 7, 3); R(g, '#f2c230', 30, 27, 5, 1); },
  guarida(g, p, m) { // boca de cueva entre rocas, con calaveras y un estandarte roto
    g.fillStyle = O; g.beginPath(); g.ellipse(24, 52, 23, 21, 0, Math.PI, 0); g.fill(); R(g, O, 1, 52, 46, 19);
    g.fillStyle = p[1]; g.beginPath(); g.ellipse(24, 52, 22, 20, 0, Math.PI, 0); g.fill(); R(g, p[1], 2, 52, 44, 18);
    R(g, p[0], 4, 40, 6, 28); R(g, p[2], 38, 40, 7, 28); for (const [x, y] of [[10, 36], [30, 34], [18, 44]] as const) R(g, p[2], x, y, 6, 2);
    g.fillStyle = '#0a0806'; g.beginPath(); g.ellipse(24, 58, 11, 12, 0, Math.PI, 0); g.fill(); R(g, '#0a0806', 13, 58, 22, 12);
    R(g, '#c8322e', 20, 60, 2, 2); R(g, '#c8322e', 26, 60, 2, 2); // ojos en la oscuridad
    for (const x of [6, 36]) { R(g, O, x, 64, 6, 6); R(g, '#e8e0cc', x + 1, 65, 4, 4); R(g, O, x + 2, 66, 1, 1); R(g, O, x + 4, 66, 1, 1); }
    R(g, O, 42, 20, 2, 32); R(g, '#8a2a2a', 44, 22, 4, 10); R(g, m, 2, 30, 4, 6); },
  trono(g, p) { bloque(g, p, 4, 60, 40, 10); bloque(g, p, 10, 50, 28, 10); bloque(g, p, 14, 14, 20, 36); bloque(g, p, 12, 34, 6, 16); bloque(g, p, 30, 34, 6, 16);
    R(g, '#8a2a2a', 18, 34, 12, 14); for (const x of [14, 22, 30]) { R(g, O, x, 6, 4, 9); R(g, '#f2c230', x + 1, 7, 2, 8); } R(g, '#c8322e', 22, 20, 4, 4); },
};
const cache = new Map<string, HTMLCanvasElement>();
export const ANCHO_LUG = 48, ALTO_LUG = 72;
export function spriteLugar(tipo: TipoLugar, zona: number): HTMLCanvasElement {
  const k = tipo + zona; let c = cache.get(k); if (c) return c;
  c = document.createElement('canvas'); c.width = ANCHO_LUG; c.height = ALTO_LUG;
  DIB[tipo](c.getContext('2d')!, PIEDRA[zona] ?? PIEDRA[1], MUSGO[zona] ?? MUSGO[1]);
  cache.set(k, c); return c;
}
/** v0.99.370: la versión oscura y apagada (bajo la niebla), hecha una vez: el filtro del canvas en cada fotograma era carísimo. */
const cacheOsc = new Map<string, HTMLCanvasElement>();
export function spriteLugarOscuro(tipo: TipoLugar, zona: number): HTMLCanvasElement {
  const k = tipo + zona; let c = cacheOsc.get(k); if (c) return c;
  const o = spriteLugar(tipo, zona); c = document.createElement('canvas'); c.width = o.width; c.height = o.height;
  const g = c.getContext('2d')!; g.drawImage(o, 0, 0);
  const img = g.getImageData(0, 0, c.width, c.height), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const m = (d[i] + d[i + 1] + d[i + 2]) / 3; for (let j = 0; j < 3; j++) d[i + j] = Math.round((m + (d[i + j] - m) * 0.6) * 0.62); }
  g.putImageData(img, 0, 0); cacheOsc.set(k, c); return c;
}
