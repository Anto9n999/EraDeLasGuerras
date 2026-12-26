/** v0.99.508: la cuna de los bebés del Rey dentro del castillo (22×20, la base abajo del todo), con el pelo y la piel de la madre. */
const guarda = new Map<string, HTMLCanvasElement>();
export function spriteCuna(m: { piel: string; pelo: string }, nina: boolean, despierto: boolean): HTMLCanvasElement {
  const k = [m.piel, m.pelo, +nina, +despierto].join(); let c = guarda.get(k); if (c) return c;
  c = document.createElement('canvas'); c.width = 22; c.height = 20; const g = c.getContext('2d')!, R = (col: string, x: number, y: number, w: number, h: number) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const O = '#2a1a12', M = '#8a5630', ML = '#b87c48', MD = '#5e3820', T = nina ? '#d8688c' : '#4a7ec0', TL = nina ? '#f4a0b8' : '#86b4e8', TD = nina ? '#a84468' : '#305a92';
  R(O, 2, 1, 6, 13); R(M, 3, 2, 4, 11); R(ML, 3, 2, 4, 1); R(MD, 5, 5, 1, 6); // cabecero
  R(O, 1, 8, 20, 9); R('#f4ecdc', 4, 7, 7, 3); R('#d8ccb4', 4, 9, 7, 1); // colchón y almohada
  R(O, 5, 3, 7, 6); R(m.piel, 6, 4, 5, 5); R(m.pelo, 6, 3, 5, 1); R(m.pelo, 6, 4, 1, 2); // cabeza
  if (despierto) { R(O, 8, 6, 1, 1); R(O, 10, 6, 1, 1); } else { R('#7a4a38', 7, 6, 2, 1); R('#7a4a38', 10, 6, 1, 1); } R('#c85a5a', 9, 8, 1, 1);
  R(O, 10, 6, 10, 4); R(T, 11, 7, 9, 4); R(TL, 11, 7, 9, 1); R(TD, 14, 8, 1, 2); R(TD, 17, 8, 1, 2); // manta
  R(M, 2, 10, 18, 6); R(ML, 2, 10, 18, 1); for (const x of [5, 9, 13, 17]) R(MD, x, 11, 1, 5); R('#f0c040', 10, 12, 2, 2); // costado con su estrella
  R(O, 1, 17, 20, 2); R(M, 2, 17, 18, 1); R(O, 0, 16, 2, 2); R(O, 20, 16, 2, 2); R(O, 4, 19, 14, 1); // balancín
  guarda.set(k, c); return c;
}
