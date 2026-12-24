// Dibujo del hacha y del pico del Rey (16×16, tumbados con el puño a la izquierda): el mismo para la mano y para los botones.
import { hachaDe } from '../juego/herramientas';
import { PICOS } from '../juego/minerales';

const claro = (h: string, f: number) => { const n = parseInt(h.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.round(Math.min(255, c + (255 - c) * f)).toString(16).padStart(2, '0')).join(''); };
export const PUNO = { x: 3, y: 8.5 } as const;
const cache = new Map<string, HTMLCanvasElement>();
export function spriteHerramienta(q: 'hacha' | 'pico', nivel: number): HTMLCanvasElement {
  const k = q + nivel; let c = cache.get(k); if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d')!, P = new Map<number, string>();
  const R = (col: string, x: number, y: number, w = 1, h = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P.set((y + j) * 16 + x + i, col); };
  R('#a8743c', 1, 8, 13, 1); R('#7d5230', 1, 9, 13, 1); R('#4a3020', 2, 8, 3, 2); // mango y empuñadura
  if (q === 'hacha') { const h = hachaDe(nivel); // hoja que se abre hacia el filo
    R(h.color, 10, 6, 4, 5); R(h.color, 9, 4, 6, 2); R(h.color, 8, 3, 7, 1); R(h.luz, 8, 2, 7, 1); R(h.luz, 9, 3, 2, 1); R('#4a4a54', 10, 10, 4, 1);
  } else { const m = PICOS[nivel]?.color ?? PICOS[0].color, l = claro(m, 0.55); // dos puntas curvas
    for (const [x, y, w] of [[9, 1, 2], [10, 2, 3], [11, 3, 3], [12, 4, 2], [12, 5, 3], [12, 12, 3], [12, 13, 2], [11, 14, 2]] as const) R(m, x, y, w);
    R(m, 12, 6, 3, 6); R(l, 14, 5, 1, 7); R(l, 13, 3); R(l, 12, 2); R(l, 10, 1); R('#4a4a54', 12, 8, 2, 2); }
  for (const i of [...P.keys()]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (i % 16) + a, y = Math.floor(i / 16) + b; if (x >= 0 && y >= 0 && x < 16 && y < 16 && !P.has(y * 16 + x)) { g.fillStyle = '#241a10'; g.fillRect(x, y, 1, 1); } }
  for (const [i, col] of P) { g.fillStyle = col; g.fillRect(i % 16, Math.floor(i / 16), 1, 1); }
  cache.set(k, c); return c;
}
const iconos = new Map<string, string>();
/** en diagonal, para botones y menús */
export function iconoHerramienta(q: 'hacha' | 'pico', nivel: number): string {
  const k = q + nivel; let u = iconos.get(k); if (u) return u;
  const c = document.createElement('canvas'); c.width = c.height = 44; const g = c.getContext('2d')!; g.imageSmoothingEnabled = false; g.translate(22, 22); g.rotate(-Math.PI / 4); g.drawImage(spriteHerramienta(q, nivel), -20, -21, 40, 40);
  u = c.toDataURL(); iconos.set(k, u); return u;
}
/** <img> tumbado, tal como se dibujó: a 16, 32, 48 o 64 exactos (para las casillas grandes; girado 45° los píxeles salen torcidos) */
export const imgHerramienta = (q: 'hacha' | 'pico', nivel: number, tam = 64) => `<img class="px-obj" src="${spriteHerramienta(q, nivel).toDataURL()}" alt="" width="${tam}" height="${tam}">`;
