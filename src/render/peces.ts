/** v0.99.358: sprites pixel art de los peces (16×10), según su forma y sus dos colores. Se usan en el Libro y al pescar. */
import { PECES, type IdPez } from '../juego/pesca';
const FORMAS: Record<string, string[]> = {
  // a = color 1 (cuerpo), b = color 2 (aletas/manchas), k = contorno, w = ojo, '.' = vacío
  pez: ['................', '.....kkkkk......', '...kkaaaaakk...k', '..kaaaabaaaak.kb', '.kawkaaaaaaaakbk', '.kaaaaaaabaaaabk', '..kaaabaaaaaak.k', '...kkaaaaakk..kb', '.....kkbkk.....k', '................'],
  largo: ['................', '................', '..kkkkkkkkkkk..k', '.kawaaaaaaaaakkb', 'kaaaabbaabbaaaab', '.kaaaaaaaaaaakkb', '..kkkkkkkkkkk..k', '................', '................', '................'],
  plano: ['................', '.....kkkkkk.....', '...kkaaaaaakk...', '.kkaabaaaabaakk.', 'kaaaaaawwaaaaaak', '.kkaaaaaaaaaakkk', '...kkaabbaakk..k', '.....kkkkkk...k.', '.............k..', '................'],
  redondo: ['......kkkk......', '....kkaaaakk....', '...kaabaabaak...', '..kawkaaaaaaakkk', '..kaaaaabaaaakbk', '..kaaabaaaaaakbk', '...kaaaaaabak.kk', '....kkaaaakk....', '......kkkk......', '................'],
  pulpo: ['......kkkk......', '....kkaaaakk....', '...kaaaaaaaak...', '...kawaaaawak...', '...kaaaaaaaak...', '....kkaaaakk....', '...kakakakakak..', '..kbk.kbk.kbkbk.', '..k...k...k...k.', '................'],
  cangrejo: ['..k..........k..', '.kbk........kbk.', '.kak..kkkk..kak.', '..kkkkaaaakkkk..', '...kawaaaawak...', '..kaaaaaaaaaak..', '.k.kkaaaaaakk.k.', 'k.k..kkkkkk..k.k', '................', '................'],
  bota: ['.....kkkkk......', '.....kaaak......', '.....kaaak......', '.....kabak......', '.....kaaak......', '.....kaaakkkkk..', '.....kaaaaaaaak.', '.....kbbbbbbbbk.', '.....kkkkkkkkkk.', '................'],
};
const cache = new Map<string, HTMLCanvasElement>();
export function spritePez(id: string, esc = 3): HTMLCanvasElement | null {
  const k = id + ':' + esc; const hit = cache.get(k); if (hit) return hit;
  const p = PECES[id as IdPez]; if (!p || typeof document === 'undefined') return null;
  const m = FORMAS[p.forma] ?? FORMAS.pez, c = document.createElement('canvas'); c.width = 16 * esc; c.height = 10 * esc;
  const g = c.getContext('2d'); if (!g) return null;
  const col: Record<string, string> = { a: p.c1, b: p.c2, k: '#1e140c', w: '#f8f4e8' };
  m.forEach((fila, y) => [...fila].forEach((ch, x) => { const cc = col[ch]; if (cc) { g.fillStyle = cc; g.fillRect(x * esc, y * esc, esc, esc); } }));
  // brillo arriba del cuerpo
  g.fillStyle = 'rgba(255,255,255,.22)'; m.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch === 'a' && m[y - 1]?.[x] === 'k') g.fillRect(x * esc, y * esc, esc, Math.max(1, esc / 2)); }));
  cache.set(k, c); return c;
}
