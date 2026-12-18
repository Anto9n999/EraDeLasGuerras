/** v0.99.180: muebles y trofeos del interior de tu castillo (pixel art, 16 px de ancho, la base abajo del todo). */
import type { IdMueble } from '../juego/decoracion';

const cache = new Map<string, HTMLCanvasElement>();
/** Sprite de un mueble: 16×H, se dibuja con su base en el borde de abajo de la casilla. `adorno` = color del reino. */
export function spriteMueble(id: IdMueble, adorno = '#c8a040'): HTMLCanvasElement {
  const k = id + adorno; const ya = cache.get(k); if (ya) return ya;
  const H = 32, c = document.createElement('canvas'); c.width = 16; c.height = H;
  const g = c.getContext('2d')!, R = (col: string, x: number, y: number, w: number, h: number) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const B = H - 16; // y donde empieza la casilla
  const sombra = () => R('#00000044', 2, B + 12, 12, 3);
  switch (id) {
    case 'maceta': sombra(); R('#8a4a2a', 4, B + 6, 8, 7); R('#a85a32', 4, B + 6, 8, 2); R('#6a3a1a', 5, B + 12, 6, 1); R('#2a6a2a', 5, B - 2, 6, 8); R('#3a8a3a', 3, B, 4, 5); R('#3a8a3a', 9, B - 1, 4, 5);
      for (const [x, y, col] of [[4, B - 3, '#e84a6a'], [9, B - 4, '#f2d24a'], [7, B - 6, '#e84a6a'], [11, B, '#a86ae8']] as [number, number, string][]) { R(col, x, y, 2, 2); R('#ffffff88', x, y, 1, 1); } break;
    case 'alfombra': R('#00000030', 0, B + 3, 16, 12); R('#8a1a1a', 0, B + 2, 16, 12); R(adorno, 1, B + 3, 14, 10); R('#8a1a1a', 3, B + 5, 10, 6); R(adorno, 7, B + 6, 2, 4); R(adorno, 6, B + 7, 4, 2); for (let x = 0; x < 16; x += 2) { R('#e8d8a8', x, B + 1, 1, 1); R('#e8d8a8', x, B + 14, 1, 1); } break;
    case 'librero': sombra(); R('#4a2a12', 1, B - 12, 14, 26); R('#6a4022', 2, B - 11, 12, 24); for (let f = 0; f < 3; f++) { R('#3a2010', 2, B - 4 + f * 8, 12, 1); for (let b = 0; b < 5; b++) R(['#8a2a2a', '#2a4a8a', '#3a6a2a', '#8a6a2a', '#5a2a6a'][(b + f) % 5], 3 + b * 2, B - 10 + f * 8, 2, 6); } R(adorno, 1, B - 13, 14, 1); break;
    case 'armadura': sombra(); R('#5a4a3a', 6, B + 10, 4, 4); R('#3a3a42', 5, B + 13, 6, 1); R('#8a8a96', 5, B - 2, 6, 12); R('#c8c8d4', 6, B - 2, 2, 12); R('#8a8a96', 3, B - 1, 2, 8); R('#8a8a96', 11, B - 1, 2, 8); R('#9a9aa8', 5, B - 9, 6, 7); R('#c8c8d4', 6, B - 9, 2, 6); R('#1a1a22', 6, B - 6, 4, 1); R(adorno, 7, B - 11, 2, 3); R('#c8c8d4', 13, B - 12, 1, 22); R('#e8e8f0', 12, B - 13, 3, 2); break;
    case 'trofeo_bestia': R('#5a3a1a', 4, B - 2, 8, 9); R('#7a5a2a', 5, B - 1, 6, 7); R('#a87a4a', 6, B, 4, 6); R('#1a1010', 6, B + 2, 1, 1); R('#1a1010', 9, B + 2, 1, 1);
      for (const s of [-1, 1]) { const x0 = s < 0 ? 5 : 10; R('#e8dcb8', x0, B - 6, 1, 5); R('#e8dcb8', x0 + s * 2, B - 9, 1, 4); R('#e8dcb8', x0 + s * 4, B - 7, 1, 3); R('#e8dcb8', x0 + s, B - 6, 2, 1); } R('#00000040', 4, B + 7, 8, 1); break;
    case 'cabeza_jefe': R('#5a3a1a', 3, B - 1, 10, 10); R('#3a2a1a', 3, B + 8, 10, 2); R('#4a7a3a', 5, B - 4, 6, 8); R('#6a9a4a', 6, B - 3, 4, 3); R('#ffd24a', 6, B - 1, 1, 1); R('#ffd24a', 9, B - 1, 1, 1); R('#e8e8d0', 6, B + 3, 1, 2); R('#e8e8d0', 9, B + 3, 1, 2); R('#3a3a42', 4, B - 6, 8, 3); R('#c8c8d4', 3, B - 9, 1, 4); R('#c8c8d4', 12, B - 9, 1, 4); break;
    case 'cofre': sombra(); R('#6a3a14', 2, B + 3, 12, 10); R('#8a5a22', 2, B + 1, 12, 4); R('#a87a3a', 3, B + 1, 10, 1); R(adorno, 2, B + 5, 12, 1); R(adorno, 7, B + 4, 2, 4); R('#1a1010', 7, B + 6, 2, 1); R('#f2d24a', 4, B, 3, 2); R('#f2d24a', 9, B - 1, 3, 2); R('#fff2a0', 5, B, 1, 1); break;
    case 'cuadro_reina': R('#00000040', 2, B + 1, 13, 2); R(adorno, 1, B - 12, 14, 14); R('#5a3a1a', 2, B - 11, 12, 12); R('#3a5a7a', 3, B - 10, 10, 10); R('#e8b890', 6, B - 8, 4, 4); R('#6a3a1a', 5, B - 9, 6, 2); R('#6a3a1a', 5, B - 7, 1, 4); R('#6a3a1a', 10, B - 7, 1, 4); R('#c83a6a', 4, B - 4, 8, 4); R('#f2d24a', 6, B - 10, 4, 1); R('#5a3a1a', 7, B + 2, 2, 12); break;
    case 'estatua': sombra(); R('#8a8a86', 3, B + 8, 10, 6); R('#a8a8a4', 3, B + 8, 10, 1); R('#d8d8d0', 5, B - 6, 6, 14); R('#f0f0e8', 6, B - 6, 2, 14); R('#d8d8d0', 3, B - 4, 2, 8); R('#d8d8d0', 11, B - 4, 2, 8); R('#e8e8e0', 6, B - 12, 4, 6); R('#c8c8c0', 5, B - 14, 6, 2); R('#c8c8c0', 6, B - 15, 1, 1); R('#c8c8c0', 9, B - 15, 1, 1); break;
    case 'fuente': R('#00000040', 0, B + 11, 16, 4); R('#8a8a96', 0, B + 6, 16, 8); R('#a8a8b4', 0, B + 6, 16, 2); R('#4a8ac8', 1, B + 8, 14, 4); R('#8ac8f8', 2, B + 8, 5, 1); R('#8a8a96', 6, B - 6, 4, 13); R('#a8a8b4', 4, B - 7, 8, 2); R('#8ac8f8', 7, B - 11, 2, 5); R('#c8e8ff', 5, B - 9, 1, 3); R('#c8e8ff', 10, B - 9, 1, 3); break;
    case 'reloj': sombra(); R('#5a3a1a', 4, B - 10, 8, 24); R('#7a5a2a', 5, B - 9, 6, 22); R('#d8b040', 4, B - 12, 8, 3); R('#f2e8c8', 5, B - 8, 6, 6); R('#1a1010', 7, B - 6, 1, 3); R('#1a1010', 8, B - 6, 2, 1); R('#d8b040', 7, B + 1, 2, 6); R('#d8b040', 6, B + 6, 4, 2); R('#b8902a', 3, B - 3, 2, 2); R('#b8902a', 11, B, 2, 2); break;
    case 'organo': sombra(); R('#4a2a12', 0, B + 2, 16, 12); R('#6a4022', 1, B + 3, 14, 3); for (let x = 1; x < 15; x += 2) R('#f2ecd8', x, B + 4, 1, 2); for (let i = 0; i < 6; i++) { const h = 8 + (i % 3) * 4; R('#c87a3a', 1 + i * 2.5, B + 2 - h, 2, h); R('#e8a86a', 1 + i * 2.5, B + 2 - h, 1, h); R('#d8d8d0', 1 + i * 2.5, B + 2 - h - 2 - (i % 2), 1, 1); } break;
    case 'barco': sombra(); R('#5a3a1a', 3, B + 9, 10, 4); R('#8ac8e8aa', 1, B - 6, 14, 16); R('#c8e8ffaa', 2, B - 5, 2, 14); R('#5a3a1a', 4, B + 3, 8, 3); R('#3a2a1a', 7, B - 4, 1, 8); R('#f2ecd8', 5, B - 3, 6, 5); R(adorno, 7, B - 5, 3, 1); R('#8a5a2a', 14, B - 3, 2, 3); break;
    case 'cabeza_dragon': R('#4a3a2a', 2, B + 5, 12, 3); R('#e8e0c8', 2, B - 4, 12, 9); R('#c8c0a8', 2, B + 1, 12, 4); R('#1a1010', 4, B - 2, 2, 2); R('#1a1010', 10, B - 2, 2, 2); R('#ff7a2a', 4, B - 2, 1, 1); R('#ff7a2a', 10, B - 2, 1, 1); for (let x = 3; x < 13; x += 2) R('#f8f2e0', x, B + 4, 1, 2); R('#e8e0c8', 1, B - 9, 2, 6); R('#e8e0c8', 13, B - 9, 2, 6); R('#e8e0c8', 0, B - 11, 2, 3); R('#e8e0c8', 14, B - 11, 2, 3); break;
    case 'globo': sombra(); R('#5a3a1a', 6, B + 8, 4, 6); R('#4a2a12', 4, B + 13, 8, 1); R(adorno, 2, B - 6, 1, 14); R(adorno, 13, B - 6, 1, 14); R('#3a6ac8', 3, B - 8, 10, 12); R('#4a8ae8', 4, B - 9, 8, 14); R('#4a9a3a', 5, B - 6, 3, 4); R('#4a9a3a', 9, B - 2, 2, 3); R('#f2f2ff', 4, B - 9, 8, 2); R('#ffffff66', 5, B - 7, 1, 3); break;
    case 'colmillo_mamut': sombra(); R('#5a3a1a', 2, B + 9, 12, 4); for (const s of [0, 1]) { const x0 = s ? 11 : 3; for (let i = 0; i < 12; i++) R('#f2ead0', x0 + (s ? -1 : 1) * Math.round(Math.sin(i / 4) * 3), B + 8 - i, 2, 1); R('#d8cca8', x0, B + 8, 2, 2); } break;
  }
  cache.set(k, c); return c;
}
