// v0.99.45: dibujo de las bardas sobre el sprite de una bestia. La armadura se pinta SOLO sobre los píxeles del
// cuerpo (source-atop), en una franja a la altura de la silla, así se adapta a cualquier bestia.
import { hereda } from './hd';
import { BARDAS, type IdBarda } from '../juego/bardas';

const cache = new WeakMap<HTMLCanvasElement, Partial<Record<IdBarda, HTMLCanvasElement>>>();

/** asiento = fracción de la altura del sprite (desde el suelo) donde va el jinete. */
export function conBarda(spr: HTMLCanvasElement, id: IdBarda, asiento = 0.5): HTMLCanvasElement {
  let m = cache.get(spr); if (!m) { m = {}; cache.set(spr, m); }
  const ya = m[id]; if (ya) return ya;
  const w = spr.width, h = spr.height, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; g.drawImage(spr, 0, 0);
  const [base, sombra, brillo, adorno] = BARDAS[id].col;
  const y0 = Math.max(0, Math.round(h * (1 - asiento)) - 2), y1 = Math.min(h - 2, y0 + Math.max(4, Math.round(h * 0.3)));
  const x0 = Math.round(w * 0.18), x1 = Math.round(w * 0.8);
  g.save(); g.globalCompositeOperation = 'source-atop';
  const R = (col: string, x: number, y: number, ww: number, hh: number) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); };
  R(base, x0, y0, x1 - x0, y1 - y0);
  R(brillo, x0, y0, x1 - x0, 1); R(sombra, x0, y1 - 1, x1 - x0, 1); // luz arriba, sombra abajo
  R(adorno, x0, y1 - 2, x1 - x0, 1); // ribete
  switch (id) {
    case 'cuero': for (let x = x0 + 1; x < x1; x += 3) R(adorno, x, y0 + 2, 1, 1); break; // costuras
    case 'malla': for (let y = y0 + 2; y < y1 - 2; y += 2) for (let x = x0 + ((y >> 1) % 2); x < x1; x += 2) R(sombra, x, y, 1, 1); break; // anillas
    case 'placas': for (let x = x0 + 3; x < x1; x += 4) R(sombra, x, y0 + 1, 1, y1 - y0 - 3); for (let x = x0 + 1; x < x1; x += 4) R(brillo, x, y0 + 2, 1, 1); break; // placas y remaches
    case 'vapor': { for (let x = x0 + 2; x < x1; x += 4) R(sombra, x, y0 + 2, 1, 1); const mx = Math.round((x0 + x1) / 2); R(adorno, mx - 1, y0 + 2, 3, 2); R('#ffe08a', mx, y0 + 2, 1, 1); break; } // remaches y calderita
    case 'eter': for (let x = x0 + 2, i = 0; x < x1 - 1; x += 4, i++) { R(adorno, x, y0 + 2 + (i % 2), 1, 2); R(adorno, x + 1, y0 + 3 - (i % 2), 1, 1); } break; // runas
  }
  g.restore();
  m[id] = hereda(spr, c);
  return c;
}
