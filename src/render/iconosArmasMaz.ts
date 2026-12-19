/** v0.99.271: iconos pixel art (16x16) de los 10 tipos de arma de mazmorra; el brillo y el borde, del color de la calidad. */
import * as AM from '../juego/armasMazmorra';

const cache: Record<string, string> = {};
type Px = (c: string, x: number, y: number, w?: number, h?: number) => void;
const DIB: Record<AM.TipoArmaMaz, (p: Px, m: string, q: string) => void> = {
  latigo: (p, m, q) => { p('#5a3a1a', 2, 12, 3, 3); for (let k = 0; k < 9; k++) p(k % 2 ? m : q, 4 + k, 11 - Math.round(Math.sin(k * 0.8) * 3) - k / 2, 2, 2); },
  guadana: (p, m, q) => { for (let k = 0; k < 12; k++) p('#6a4424', 3 + k * 0.6, 14 - k, 1, 1); p(m, 7, 2, 7, 2); p(m, 12, 4, 2, 3); p(q, 8, 2, 5, 1); },
  mangual: (p, m, q) => { p('#6a4424', 2, 10, 2, 5); for (let k = 0; k < 4; k++) p('#8a8a92', 4 + k, 9 - k, 1, 1); p(m, 9, 2, 5, 5); p(q, 8, 4, 1, 1); p(q, 14, 4, 1, 1); p(q, 11, 1, 1, 1); p(q, 11, 7, 1, 1); },
  arpon: (p, m, q) => { for (let k = 0; k < 11; k++) p('#6a4424', 2 + k, 14 - k, 1, 1); p(m, 12, 2, 2, 2); p(m, 13, 1, 2, 1); p(q, 10, 2, 1, 3); p(q, 12, 5, 3, 1); },
  ancla: (p, m, q) => { p(m, 7, 2, 2, 11); p(m, 4, 4, 8, 1); p(q, 6, 1, 4, 2); p(m, 3, 11, 10, 2); p(m, 2, 9, 2, 3); p(m, 12, 9, 2, 3); },
  sable_pistola: (p, m, q) => { for (let k = 0; k < 9; k++) p(m, 5 + k, 10 - k, 2, 1); p(q, 3, 9, 6, 2); p('#3a3a42', 2, 11, 3, 4); p('#5a3a1a', 4, 12, 2, 3); },
  lanza_canon: (p, m, q) => { for (let k = 0; k < 10; k++) p('#6a4424', 2 + k, 14 - k, 1, 1); p(q, 9, 4, 4, 4); p(m, 12, 1, 3, 3); p('#3a3a42', 10, 5, 2, 2); },
  guantelete: (p, m, q) => { p(m, 4, 5, 8, 8); p(q, 4, 5, 8, 2); p(m, 5, 2, 2, 3); p(m, 8, 2, 2, 3); p(m, 11, 3, 2, 3); p('#3a3a42', 5, 13, 6, 2); p(q, 12, 8, 2, 1); p(q, 12, 10, 2, 1); },
  chakram: (p, m, q) => { for (let a = 0; a < 16; a++) { const x = 8 + Math.round(Math.cos(a / 16 * 6.283) * 5), y = 8 + Math.round(Math.sin(a / 16 * 6.283) * 5); p(a % 4 ? m : q, x - 1, y - 1, 2, 2); } },
  baculo_aurora: (p, m, q) => { for (let k = 0; k < 11; k++) p('#6a5a4a', 4 + k * 0.5, 15 - k, 1, 1); p(q, 8, 1, 5, 5); p(m, 9, 2, 3, 3); p('#ffffff', 10, 3, 1, 1); },
};
export function iconoArmaMaz(a: AM.ArmaMaz, tam = 40): string {
  const k = `${a.id}:${tam}`;
  if (cache[k]) return cache[k];
  const c = document.createElement('canvas'); c.width = c.height = 16;
  const g = c.getContext('2d')!, q = AM.COLOR_CALIDAD[a.calidad];
  g.fillStyle = '#1a1620'; g.fillRect(0, 0, 16, 16); g.fillStyle = q; g.fillRect(0, 0, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect(0, 0, 1, 16); g.fillRect(15, 0, 1, 16);
  const p: Px = (col, x, y, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
  DIB[a.tipo](p, AM.TIPOS_MAZ[a.tipo].color, q);
  const o = document.createElement('canvas'); o.width = o.height = tam;
  const og = o.getContext('2d')!; og.imageSmoothingEnabled = false; og.drawImage(c, 0, 0, tam, tam);
  return (cache[k] = o.toDataURL());
}
