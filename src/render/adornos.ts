/** v0.99.272: sprites de los 300 adornos del castillo (16x32, la casilla es la mitad de abajo; los de pared se
 *  dibujan sobre la cara del muro y las alfombras, planas en el suelo). Color 1 y 2 salen de la variante. */
import * as AD from '../juego/adornosCastillo';

const cache = new Map<string, HTMLCanvasElement>();
const mezcla = (a: string, f: number) => { const n = parseInt(a.slice(1), 16), c = (v: number) => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f)))); return '#' + [c(n >> 16), c((n >> 8) & 255), c(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join(''); };
type R = (c: string, x: number, y: number, w: number, h: number) => void;
const B = 16;
const DIB: Record<string, (R: R, a: string, b: string, v: number) => void> = {
  maceta_alta: (R, a, b, v) => { R(b, 4, B + 7, 8, 7); R(mezcla(b, 0.2), 4, B + 7, 8, 2); R(mezcla(a, -0.3), 7, B - 4, 2, 11); R(a, 3, B - 6 - (v % 3), 10, 8); R(mezcla(a, 0.3), 4, B - 5 - (v % 3), 4, 3); R(mezcla(a, -0.25), 9, B - 2, 4, 4); },
  arriate: (R, a, b) => { R(b, 0, B + 6, 16, 8); R(mezcla(b, 0.2), 0, B + 6, 16, 2); R('#3a7a2a', 1, B + 1, 14, 6); for (let k = 0; k < 6; k++) { R(a, 1 + k * 2.4, B + (k % 2) * 2, 2, 2); R(mezcla(a, 0.4), 1 + k * 2.4, B + (k % 2) * 2, 1, 1); } },
  arbolito: (R, a, b) => { R('#6a4a2a', 4, B + 8, 8, 6); R(mezcla('#6a4a2a', 0.2), 4, B + 8, 8, 1); R(b, 7, B - 2, 2, 10); R(mezcla(a, -0.25), 1, B - 14, 14, 12); R(a, 2, B - 15, 12, 9); R(mezcla(a, 0.35), 4, B - 14, 4, 3); R(mezcla(a, 0.2), 10, B - 10, 3, 3); },
  sillon: (R, a, b) => { R(b, 3, B + 10, 2, 4); R(b, 11, B + 10, 2, 4); R(mezcla(a, -0.25), 2, B - 4, 12, 8); R(a, 3, B - 3, 10, 6); R(mezcla(a, -0.15), 1, B + 2, 14, 8); R(a, 3, B + 3, 10, 5); R(mezcla(a, 0.3), 3, B + 3, 10, 1); R('#c8a040', 2, B - 4, 12, 1); },
  mesa_baja: (R, a, b) => { R(b, 3, B + 7, 2, 7); R(b, 11, B + 7, 2, 7); R(mezcla(a, -0.2), 1, B + 5, 14, 3); R(a, 1, B + 3, 14, 3); R(mezcla(a, 0.35), 2, B + 3, 6, 1); R('#e8dcc0', 6, B, 4, 3); },
  estanteria: (R, a, b, v) => { R('#5a3a1a', 1, B - 12, 14, 26); R('#7a5022', 2, B - 11, 12, 24); for (let f = 0; f < 3; f++) { R('#4a2a12', 2, B - 4 + f * 8, 12, 1); for (let k = 0; k < 5; k++) R((k + f + v) % 2 ? a : b, 3 + k * 2.2, B - 9 + f * 8, 2, 5 - ((k + f) % 2)); } },
  instrumento: (R, a, b, v) => { if (v === 5 || v === 8) { R(a, 1, B - 2, 14, 12); R(b, 2, B + 1, 12, 3); R(mezcla(a, -0.3), 2, B + 10, 2, 4); R(mezcla(a, -0.3), 12, B + 10, 2, 4); return; } R(mezcla(a, -0.3), 7, B + 10, 2, 4); R(a, 4, B - 6, 8, 16); R(mezcla(a, 0.3), 5, B - 5, 2, 14); R(b, 7, B - 12, 2, 8); R(b, 6, B, 4, 4); },
  maniqui: (R, a, b) => { R('#5a3a1a', 7, B + 10, 2, 4); R('#3a2a1a', 4, B + 13, 8, 1); R(a, 4, B - 2, 8, 12); R(mezcla(a, 0.25), 5, B - 2, 2, 12); R(mezcla(a, -0.25), 3, B + 6, 10, 4); R(b, 4, B - 2, 8, 1); R(b, 7, B, 2, 6); R('#d8c8a8', 6, B - 6, 4, 4); },
  estatua_bestia: (R, a, b) => { R('#8a8a86', 2, B + 8, 12, 6); R('#a8a8a4', 2, B + 8, 12, 1); R(a, 4, B - 4, 8, 12); R(mezcla(a, 0.25), 5, B - 3, 3, 10); R(a, 9, B - 8, 5, 5); R(b, 12, B - 7, 1, 1); R(mezcla(a, -0.2), 2, B + 2, 3, 6); R(b, 3, B + 9, 10, 1); },
  busto: (R, a, b) => { R(mezcla(b, -0.1), 4, B + 6, 8, 8); R(b, 4, B + 6, 8, 1); R(a, 3, B + 1, 10, 5); R(a, 5, B - 6, 6, 7); R(mezcla(a, 0.3), 6, B - 5, 2, 5); R(mezcla(a, -0.35), 6, B - 3, 1, 1); R(mezcla(a, -0.35), 9, B - 3, 1, 1); },
  jarron: (R, a, b) => { R(a, 4, B + 2, 8, 11); R(a, 3, B + 5, 10, 6); R(a, 6, B - 1, 4, 3); R(mezcla(a, 0.35), 5, B + 3, 2, 8); R(b, 3, B + 7, 10, 2); R(mezcla(a, -0.3), 5, B + 13, 6, 1); },
  maqueta: (R, a, b) => { R('#5a3a1a', 1, B + 9, 14, 5); R('#7a5a2a', 1, B + 9, 14, 1); R(a, 3, B + 1, 10, 8); R(mezcla(a, -0.2), 3, B + 6, 10, 3); R(b, 2, B - 1, 12, 2); R(a, 7, B - 6, 2, 6); R(b, 6, B - 7, 4, 2); R('#3a3a42', 5, B + 4, 2, 2); R('#3a3a42', 10, B + 4, 2, 2); },
  cabeza: (R, a, b) => { R('#5a3a1a', 4, B + 4, 8, 9); R('#7a5a2a', 5, B + 5, 6, 7); R(a, 5, B + 2, 6, 8); R(mezcla(a, 0.25), 6, B + 3, 2, 3); R('#1a1010', 6, B + 5, 1, 1); R('#1a1010', 9, B + 5, 1, 1); R(b, 3, B - 2, 2, 5); R(b, 11, B - 2, 2, 5); R(b, 2, B - 3, 2, 2); R(b, 12, B - 3, 2, 2); },
  arma_cruzada: (R, a, b) => { for (let k = 0; k < 11; k++) { R(a, 2 + k, B + 1 + k * 0.9, 2, 1); R(a, 12 - k, B + 1 + k * 0.9, 2, 1); } R(b, 2, B + 10, 3, 3); R(b, 11, B + 10, 3, 3); R('#8a2a2a', 6, B + 3, 4, 5); R('#c8a040', 7, B + 4, 2, 3); },
  armadura_pie: (R, a, b) => { R('#5a4a3a', 6, B + 10, 4, 4); R(a, 5, B - 2, 6, 12); R(mezcla(a, 0.35), 6, B - 2, 2, 12); R(a, 3, B - 1, 2, 8); R(a, 11, B - 1, 2, 8); R(a, 5, B - 8, 6, 6); R('#1a1010', 6, B - 6, 4, 1); R(b, 5, B - 9, 6, 1); R(b, 7, B - 11, 2, 2); },
  trofeo_jefe: (R, a, b) => { R('#4a3a2a', 7, B - 12, 2, 26); R('#3a2a1a', 4, B + 13, 8, 1); R(a, 2, B - 10, 10, 14); R(mezcla(a, -0.25), 2, B + 2, 10, 2); R(b, 5, B - 6, 4, 5); R(mezcla(a, -0.4), 2, B + 4, 3, 3); R(mezcla(a, -0.4), 9, B + 4, 3, 3); },
  candelabro: (R, a, b) => { R(a, 7, B - 2, 2, 15); R(a, 4, B + 12, 8, 2); R(a, 3, B, 10, 2); for (const x of [3, 7, 11]) { R('#f2ecd8', x, B - 4, 2, 4); R(b, x, B - 7, 2, 3); R('#ffffff', x + 0.5, B - 6, 1, 1); } },
  farol_pie: (R, a, b) => { R(a, 7, B - 4, 2, 17); R(a, 4, B + 12, 8, 2); R(a, 4, B - 12, 8, 2); R(b, 5, B - 10, 6, 6); R('#ffffff99', 6, B - 9, 2, 4); R(a, 4, B - 4, 8, 1); },
  brasero_deco: (R, a, b) => { R(a, 3, B + 4, 10, 4); R(mezcla(a, 0.3), 3, B + 4, 10, 1); R(a, 5, B + 8, 6, 3); R(a, 4, B + 11, 8, 3); R(b, 4, B - 2, 8, 6); R(mezcla(b, 0.5), 6, B - 5, 4, 5); R('#ffffff', 7, B - 3, 2, 2); },
  cofre_deco: (R, a, b) => { R(mezcla(a, -0.2), 2, B + 4, 12, 9); R(a, 2, B + 1, 12, 4); R(mezcla(a, 0.3), 3, B + 1, 10, 1); R(b, 2, B + 5, 12, 1); R(b, 7, B + 4, 2, 4); R(b, 2, B + 1, 1, 12); R(b, 13, B + 1, 1, 12); },
  pedestal_gema: (R, a, b) => { R(b, 4, B + 4, 8, 10); R(mezcla(b, 0.2), 3, B + 3, 10, 2); R(mezcla(b, -0.15), 3, B + 12, 10, 2); R(a, 6, B - 3, 4, 6); R(a, 5, B - 1, 6, 2); R('#ffffff', 7, B - 2, 1, 1); R('#bfe8ff55', 4, B - 7, 8, 10); },
  globo: (R, a, b) => { R('#5a3a1a', 6, B + 8, 4, 6); R('#4a2a12', 4, B + 13, 8, 1); R('#c8a040', 2, B - 6, 1, 14); R('#c8a040', 13, B - 6, 1, 14); R(a, 3, B - 8, 10, 12); R(b, 5, B - 6, 4, 3); R(b, 8, B - 1, 3, 3); R(mezcla(a, 0.3), 4, B - 7, 2, 2); },
  recuerdo: (R, a, b) => { R('#5a3a1a', 3, B + 8, 10, 6); R('#7a5a2a', 3, B + 8, 10, 1); R('#bfe8ff44', 3, B - 6, 10, 14); R('#ffffff66', 4, B - 5, 1, 12); R(a, 6, B - 2, 4, 9); R(b, 5, B, 6, 2); R(b, 7, B - 4, 2, 2); },
  cuadro: (R, a, b) => { R('#c8a040', 2, B + 1, 12, 11); R('#8a6a2a', 2, B + 11, 12, 1); R(b, 3, B + 2, 10, 5); R(a, 3, B + 7, 10, 4); R(mezcla(a, 0.3), 5, B + 6, 3, 2); },
  tapiz: (R, a, b) => { R('#5a3a1a', 2, B, 12, 1); R(a, 3, B + 1, 10, 13); R(mezcla(a, -0.3), 3, B + 12, 10, 2); R(b, 3, B + 1, 10, 1); R(b, 6, B + 4, 4, 5); R(b, 5, B + 6, 6, 1); R(b, 3, B + 13, 2, 1); R(b, 11, B + 13, 2, 1); },
  escudo_pared: (R, a, b) => { R(a, 4, B + 2, 8, 8); R(a, 5, B + 10, 6, 2); R(a, 7, B + 12, 2, 1); R(b, 7, B + 2, 2, 10); R(b, 4, B + 5, 8, 2); R(mezcla(a, 0.3), 5, B + 3, 1, 6); },
  espejo: (R, a, b) => { R(a, 4, B, 8, 14); R(a, 5, B - 1, 6, 1); R(b, 5, B + 1, 6, 12); R('#ffffff88', 6, B + 2, 1, 8); R('#ffffff55', 8, B + 2, 1, 4); },
  candil_pared: (R, a, b) => { R(a, 7, B + 6, 2, 6); R(a, 5, B + 11, 6, 1); R(a, 6, B + 4, 4, 2); R(b, 6, B, 4, 4); R(mezcla(b, 0.6), 7, B + 1, 2, 2); },
  mapa_pared: (R, a, b) => { R('#5a3a1a', 1, B + 1, 14, 1); R(a, 2, B + 2, 12, 10); R(mezcla(a, -0.2), 2, B + 11, 12, 1); R(b, 4, B + 4, 4, 3); R(b, 9, B + 6, 3, 4); R('#a82a2a', 7, B + 8, 1, 1); R(mezcla(a, -0.4), 3, B + 9, 5, 1); },
  alfombra_rica: (R, a, b) => { R('#00000030', 0, B + 1, 16, 15); R(a, 0, B, 16, 15); R(b, 1, B + 1, 14, 13); R(a, 2, B + 2, 12, 11); R(b, 6, B + 5, 4, 5); R(b, 7, B + 4, 2, 7); R(mezcla(b, 0.3), 4, B + 7, 1, 1); R(mezcla(b, 0.3), 11, B + 7, 1, 1); },
};
export function spriteAdorno(id: string): HTMLCanvasElement {
  const ya = cache.get(id); if (ya) return ya;
  const c = document.createElement('canvas'); c.width = 16; c.height = 32;
  const g = c.getContext('2d')!, a = AD.ADORNO[id];
  if (a) {
    const R: R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    if (a.fam.pon === 'suelo') R('#00000044', 2, B + 12, 12, 3);
    DIB[a.fam.id]?.(R, a.c1, a.c2, a.v);
  }
  cache.set(id, c); return c;
}
/** Miniatura para la barra (data URL). */
const mini = new Map<string, string>();
export function miniatura(sp: HTMLCanvasElement, k: string, tam = 32): string {
  const ya = mini.get(k); if (ya) return ya;
  const o = document.createElement('canvas'); o.width = tam; o.height = tam; const g = o.getContext('2d')!; g.imageSmoothingEnabled = false;
  g.drawImage(sp, 0, 0, 16, 32, tam / 4, 0, tam / 2, tam);
  const u = o.toDataURL(); mini.set(k, u); return u;
}
