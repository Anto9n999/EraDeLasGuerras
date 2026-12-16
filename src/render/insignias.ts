// v0.99.5: insignias de los oficiales y diagramas de las formaciones, dibujados a mano en pixel art (16×16)
// con la paleta de latón del juego: nada de emojis.
import * as MD from '../juego/mando';

const LATON = '#e0b050', LATON_C = '#fff0a8', LATON_O = '#8a5a20', ROJO = '#a8302a', ROJO_O = '#5a1410', AZUL = '#2a4a7a', NEGRO = '#2a1c14';
type P = (x: number, y: number, c: string, w?: number, h?: number) => void;

function lienzo(n: number, dibuja: (p: P) => void, escala = 1): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = n * escala; c.height = n * escala;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  dibuja((x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x * escala, y * escala, w * escala, h * escala); });
  return c;
}
/** Galón en V (sargento). */
function galon(p: P, y: number) {
  for (let i = 0; i < 6; i++) { p(2 + i, y + i, LATON_O, 2, 1); p(12 - i, y + i, LATON_O, 2, 1); p(2 + i, y + i - 1, LATON, 2, 1); p(12 - i, y + i - 1, LATON, 2, 1); }
  p(7, y + 4, LATON_C, 2, 1);
}
/** Estrella de seis puntas pequeña (5×5). */
function estrella(p: P, x: number, y: number, grande = false) {
  if (grande) {
    p(x + 3, y, LATON_C); p(x + 2, y + 1, LATON, 3, 1); p(x, y + 2, LATON, 7, 1); p(x + 1, y + 3, LATON, 5, 1); p(x + 2, y + 3, LATON_C); p(x, y + 4, LATON, 7, 1); p(x + 2, y + 5, LATON, 3, 1); p(x + 3, y + 6, LATON_O);
    p(x + 3, y + 3, LATON_O);
    return;
  }
  p(x + 2, y, LATON_C); p(x, y + 1, LATON, 5, 1); p(x + 1, y + 2, LATON, 3, 1); p(x + 2, y + 2, LATON_C); p(x, y + 3, LATON, 5, 1); p(x + 2, y + 4, LATON_O);
}
/** Fondo: un parche de tela con borde. */
function parche(p: P, col: string, borde: string) {
  p(1, 1, borde, 14, 14); p(2, 2, col, 12, 12); p(2, 2, 'rgba(255,255,255,0.12)', 12, 1); p(2, 13, 'rgba(0,0,0,0.25)', 12, 1);
}
const DIBUJO: Record<MD.IdRango, (p: P) => void> = {
  sargento: (p) => { parche(p, ROJO, ROJO_O); galon(p, 3); galon(p, 7); },
  teniente: (p) => { parche(p, ROJO, ROJO_O); estrella(p, 2, 5); estrella(p, 9, 5); },
  capitan: (p) => { parche(p, ROJO, ROJO_O); estrella(p, 1, 3); estrella(p, 10, 3); estrella(p, 5.5, 8); },
  comandante: (p) => { parche(p, AZUL, '#14243a'); estrella(p, 4.5, 4.5, true); },
  coronel: (p) => { parche(p, AZUL, '#14243a'); estrella(p, 1, 2); estrella(p, 10, 2); estrella(p, 5.5, 8); p(2, 13, LATON, 12, 1); },
  general: (p) => { // sables cruzados y bastón
    parche(p, NEGRO, '#000000');
    for (let i = 0; i < 9; i++) { p(3 + i, 3 + i, '#d8dce0'); p(12 - i, 3 + i, '#d8dce0'); }
    p(2, 11, LATON, 3, 2); p(11, 11, LATON, 3, 2); p(7, 6, LATON_C, 2, 2);
  },
  mariscal: (p) => { // corona sobre bastón de mando
    parche(p, NEGRO, '#000000');
    p(4, 3, LATON, 1, 2); p(7, 2, LATON_C, 2, 3); p(11, 3, LATON, 1, 2); p(4, 5, LATON, 8, 2); p(5, 5, ROJO, 1, 1); p(10, 5, ROJO, 1, 1);
    for (let i = 0; i < 6; i++) p(4 + i, 13 - i, i % 2 ? ROJO : LATON, 2, 1);
  },
  almirante: (p) => { // ancla
    parche(p, AZUL, '#14243a');
    p(7, 2, LATON, 2, 2); p(7, 4, LATON_C, 2, 1); p(5, 5, LATON, 6, 1); p(7, 6, LATON, 2, 6);
    p(3, 9, LATON, 1, 2); p(4, 11, LATON, 1, 1); p(5, 12, LATON, 6, 1); p(11, 11, LATON, 1, 1); p(12, 9, LATON, 1, 2);
  },
};
const cache = new Map<string, HTMLCanvasElement>();
/** Insignia del rango, a `escala` píxeles por píxel. */
export function insignia(r: MD.IdRango, escala = 2): HTMLCanvasElement {
  const k = `${r}:${escala}`;
  let c = cache.get(k);
  if (!c) { c = lienzo(16, DIBUJO[r], escala); cache.set(k, c); }
  return c;
}
/** Diagrama de una formación (mirando hacia arriba): puntitos de soldados y la flecha de marcha. */
export function diagrama(f: MD.IdFormacion, escala = 2): HTMLCanvasElement {
  const k = `f:${f}:${escala}`;
  let c = cache.get(k);
  if (c) return c;
  const N = 24, n = f === 'columna' ? 10 : f === 'circulo' ? 10 : 12;
  const pts = MD.posiciones(f, n, 0, 0, -Math.PI / 2, 1);
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  const w = Math.max(...xs) - Math.min(...xs) || 1, h = Math.max(...ys) - Math.min(...ys) || 1, sc = Math.min(16 / w, 15 / h, 4);
  const ox = (N - w * sc) / 2 - Math.min(...xs) * sc, oy = 7 + (16 - h * sc) / 2 - Math.min(...ys) * sc;
  c = lienzo(N, (p) => {
    p(0, 0, '#3a2a1a', N, N); p(1, 1, '#5a4a32', N - 2, N - 2);
    p(11, 1, LATON_C, 2, 1); p(10, 2, LATON, 4, 1); p(11, 3, LATON, 2, 2); // flecha: hacia dónde marchan
    pts.forEach(([x, y], i) => { const px = Math.round(ox + x * sc) - 1, py = Math.round(oy + y * sc) - 1; p(px, py, i === 0 ? LATON_C : '#d8ccb0', 2, 2); p(px, py + 2, 'rgba(0,0,0,0.35)', 2, 1); });
  }, escala);
  cache.set(k, c);
  return c;
}
/** Color del banderín de cada compañía. */
export const COLOR_COMPANIA = ['#c0302a', '#2a6ac0', '#2a9a4a', '#d8a020', '#8a3ab8', '#e0601a', '#1a9aa0', '#c03a8a'];
