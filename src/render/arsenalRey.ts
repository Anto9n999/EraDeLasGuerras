// v0.99.64 — ICONOS del arsenal del Rey (16×16): la forma sale del tipo de arma o armadura y el color del material.
import { lienzo } from './sprites';
import { R, P } from './vehiculos';
import * as AR from '../juego/arsenalRey';

const cache = new Map<string, string>();
export function iconoPieza(id: string): string {
  const v = cache.get(id);
  if (v) return v;
  const p = AR.PIEZA_REY[id], M = AR.MATERIALES_ARS[p.material], { c, ctx } = lienzo(16, 16), col = M.color, luz = M.luz, O = '#1a120c', mango = '#5a3a20';
  const diag = (x0: number, y0: number, n: number, cc: string) => { for (let i = 0; i < n; i++) P(ctx, cc, x0 + i, y0 - i); };
  switch (p.tipo) {
    case 'espada': diag(4, 11, 9, col); diag(5, 11, 8, luz); R(ctx, mango, 2, 12, 2, 2); R(ctx, col, 3, 10, 3, 1); R(ctx, col, 5, 12, 1, 3); break;
    case 'sable': for (let i = 0; i < 9; i++) P(ctx, i < 5 ? luz : col, 4 + i, 11 - i + (i > 5 ? 1 : 0)); R(ctx, mango, 2, 12, 2, 2); R(ctx, '#c8902c', 3, 10, 3, 1); break;
    case 'hacha': diag(3, 13, 10, mango); R(ctx, col, 9, 2, 4, 6); R(ctx, luz, 12, 2, 1, 6); R(ctx, O, 9, 2, 1, 6); break;
    case 'maza': diag(3, 13, 8, mango); R(ctx, col, 9, 2, 5, 5); R(ctx, luz, 10, 3, 2, 2); P(ctx, col, 11, 1); P(ctx, col, 14, 4); P(ctx, col, 8, 4); P(ctx, col, 11, 7); break;
    case 'lanza': diag(2, 14, 11, mango); R(ctx, col, 12, 1, 3, 3); P(ctx, luz, 13, 1); P(ctx, luz, 14, 2); break;
    case 'martillo': diag(3, 13, 9, mango); R(ctx, col, 8, 1, 7, 4); R(ctx, luz, 8, 1, 7, 1); R(ctx, O, 8, 4, 7, 1); break;
    case 'arco': for (let i = 0; i < 12; i++) P(ctx, col, 4 + Math.round(Math.sin((i / 11) * Math.PI) * 5), 2 + i); R(ctx, '#e8e0c8', 4, 2, 1, 12); R(ctx, luz, 9, 7, 1, 2); break;
    case 'mosquete': diag(3, 12, 11, col); diag(3, 13, 4, mango); diag(4, 13, 4, mango); R(ctx, '#c8902c', 7, 8, 2, 1); P(ctx, luz, 13, 2); break;
    default: { // armaduras: un peto con la forma de su tipo
      R(ctx, col, 3, 3, 10, 11); R(ctx, luz, 4, 3, 8, 1); R(ctx, O, 7, 3, 2, 2); R(ctx, col, 1, 3, 2, 4); R(ctx, col, 13, 3, 2, 4); // hombreras
      if (p.tipo === 'cota' || p.tipo === 'escamas') for (let y = 5; y < 14; y += 2) for (let x = 4 + (y % 4 ? 1 : 0); x < 12; x += 2) P(ctx, p.tipo === 'escamas' ? luz : O, x, y);
      if (p.tipo === 'gambeson') for (let y = 5; y < 14; y += 3) R(ctx, O, 3, y, 10, 1);
      if (p.tipo === 'brigantina') for (let y = 5; y < 14; y += 3) for (let x = 5; x < 12; x += 3) P(ctx, '#f0d078', x, y);
      if (p.tipo === 'coraza' || p.tipo === 'placas') { R(ctx, luz, 5, 5, 2, 7); R(ctx, O, 3, 9, 10, 1); }
      if (p.tipo === 'placas') { R(ctx, O, 3, 12, 10, 1); R(ctx, luz, 1, 3, 2, 1); R(ctx, luz, 13, 3, 2, 1); }
    }
  }
  if (p.rareza >= 4) { P(ctx, '#ffffff', 14, 14); P(ctx, AR.COLOR_RAREZA_ARS[p.rareza], 15, 14); P(ctx, AR.COLOR_RAREZA_ARS[p.rareza], 14, 15); } // destello
  const url = c.toDataURL();
  cache.set(id, url);
  return url;
}
