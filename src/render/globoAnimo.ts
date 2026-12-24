/** v0.99.460: el estado de ánimo de quien habla se enseña con un GLOBITO al lado del retrato (decisión del usuario), no redibujando la cara.
 *  Pixel art de 21x21: globo claro con contorno oscuro y un signo de 11x11 (corazón, lágrima, enfado, exclamación). */
import type { Emocion } from '../juego/emociones';
export type Animo = Exclude<Emocion, 'normal'>;
export const LADO = 21;
export const NOMBRE_ANIMO: Record<Animo, string> = { alegre: 'Contenta', triste: 'Triste', enfadada: 'Enfadada', sorpresa: 'Sorprendida' };
export const SIGNOS: Record<Animo, string[]> = {
  alegre: ['..ooo.ooo..', '.occcoccco.', 'occbcccccso', 'ocbbcccccso', 'occcccccsso', 'occccccccso', '.occccccso.', '..occccso..', '...occso...', '....oso....', '.....o.....'],
  triste: ['.....o.....', '....oco....', '....oco....', '...occso...', '...occso...', '..occccso..', '..obcccso..', '.obbccccso.', '.obcccccso.', '..occccso..', '...ooooo...'],
  enfadada: ['.....oo....', '....occo...', '....occco..', '.o..occco..', 'occ.occcco.', 'occcocccco.', 'occccbcccso', 'occcbbcccso', '.occbbbcso.', '..osbbcso..', '...ooooo...'], // una llama: nada que parezca una cruz roja
  sorpresa: ['...ooooo...', '...obcso...', '...obcso...', '...obcso...', '...obcso...', '....oco....', '....ooo....', '...........', '...ooooo...', '...obcso...', '...ooooo...'],
};
const TONOS: Record<Animo, { o: string; s: string; c: string; b: string }> = {
  alegre: { o: '#6e1626', s: '#b3263a', c: '#e2445a', b: '#ffc2c8' }, triste: { o: '#1c3a6b', s: '#2f6fb5', c: '#59a6e6', b: '#d6f0ff' },
  enfadada: { o: '#7a1a10', s: '#c2321c', c: '#f0632e', b: '#ffe08a' }, sorpresa: { o: '#6b4408', s: '#d18c14', c: '#f7c235', b: '#fff0b0' },
};
const cache = new Map<Animo, HTMLCanvasElement>();
export function globoAnimo(e: Animo): HTMLCanvasElement {
  const ya = cache.get(e); if (ya) return ya;
  const c = document.createElement('canvas'); c.width = c.height = LADO; const g = c.getContext('2d')!, R = (col: string, x: number, y: number, w: number, h: number) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const forma = (col: string, x: number, y: number, w: number, h: number) => { R(col, x + 3, y, w - 6, h); R(col, x + 1, y + 1, w - 2, h - 2); R(col, x, y + 3, w, h - 6); };
  forma('#33281a', 0, 0, 21, 18); R('#33281a', 2, 16, 6, 3); R('#33281a', 2, 19, 4, 1); R('#33281a', 2, 20, 2, 1);
  forma('#d9c49a', 1, 1, 19, 16); forma('#fff9ea', 1, 1, 19, 15); R('#fff9ea', 3, 15, 4, 3); R('#d9c49a', 3, 18, 2, 1);
  SIGNOS[e].forEach((f, y) => [...f].forEach((k, x) => { if (k !== '.') R(TONOS[e][k as 'o'], x + 5, y + 3, 1, 1); }));
  cache.set(e, c); return c;
}
const urls = new Map<Animo, string>();
/** el mismo globo para el HTML, o nada si no siente nada especial */
export function globoHtml(e: Emocion): string {
  if (e === 'normal') return ''; let u = urls.get(e); if (!u) urls.set(e, u = globoAnimo(e).toDataURL());
  return `<img class="globo-animo" src="${u}" alt="${NOMBRE_ANIMO[e]}" title="${NOMBRE_ANIMO[e]}">`;
}
