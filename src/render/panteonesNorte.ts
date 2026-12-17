// v0.99.166 — RETRATO DE GRUPO de cada panteón del norte (pixel art 96×64): cuatro figuras juntas, como un cuadro de
// «los dioses olímpicos» pero inventadas para el juego. Cada figura según su forma: alta (corona y báculo), ancha (martillo
// y hombreras), velada (capucha y ojos que brillan) o bestia (cabeza de oso, mamut o lobo). Fondo con aurora y estrellas.
import type { IdHielo } from '../juego/reinosHielo';
import { PANTEONES, type Deidad } from '../juego/panteonesNorte';

const W = 96, H = 64, O = '#141018';
const cache = new Map<IdHielo, HTMLCanvasElement>();
type C = CanvasRenderingContext2D;
const R = (c: C, col: string, x: number, y: number, w: number, h: number) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

function figura(c: C, d: Deidad, cx: number, base: number, reino: IdHielo) {
  const piel = '#e8d8c8';
  if (d.forma === 'bestia') { // cabeza y hombros de bestia sagrada
    R(c, O, cx - 11, base - 30, 22, 30); R(c, d.manto, cx - 10, base - 29, 20, 29); R(c, 'rgba(0,0,0,0.18)', cx + 4, base - 29, 6, 29);
    R(c, O, cx - 8, base - 40, 16, 13); R(c, d.manto, cx - 7, base - 39, 14, 11); // cabeza
    R(c, O, cx - 9, base - 43, 5, 5); R(c, O, cx + 4, base - 43, 5, 5); R(c, d.manto, cx - 8, base - 42, 3, 3); R(c, d.manto, cx + 5, base - 42, 3, 3); // orejas
    R(c, d.adorno, cx - 4, base - 35, 2, 2); R(c, d.adorno, cx + 2, base - 35, 2, 2); // ojos
    if (reino === 'mamut') { R(c, O, cx - 2, base - 31, 4, 12); R(c, d.manto, cx - 1, base - 30, 2, 11); R(c, '#f4ecd8', cx - 6, base - 29, 2, 6); R(c, '#f4ecd8', cx + 4, base - 29, 2, 6); } // trompa y colmillos
    else { R(c, O, cx - 4, base - 31, 8, 5); R(c, '#e8e0d8', cx - 3, base - 30, 6, 3); R(c, O, cx - 1, base - 31, 2, 1); } // hocico
    return;
  }
  const alto = d.forma === 'alto', ancho = d.forma === 'ancho', hw = ancho ? 10 : 7, hT = alto ? 44 : 38;
  R(c, O, cx - hw - 1, base - hT + 12, hw * 2 + 2, hT - 12); R(c, d.manto, cx - hw, base - hT + 13, hw * 2, hT - 13); // túnica
  R(c, 'rgba(0,0,0,0.2)', cx + hw - 4, base - hT + 13, 4, hT - 13); R(c, 'rgba(255,255,255,0.15)', cx - hw, base - hT + 13, 2, hT - 13);
  R(c, d.adorno, cx - hw, base - hT + 20, hw * 2, 2); // cinturón/bordado
  if (d.forma === 'velado') { // capucha sin cara: solo ojos que brillan
    R(c, O, cx - 7, base - hT + 1, 14, 14); R(c, d.manto, cx - 6, base - hT + 2, 12, 12); R(c, '#0a0810', cx - 4, base - hT + 5, 8, 8);
    R(c, d.adorno, cx - 3, base - hT + 8, 2, 1); R(c, d.adorno, cx + 1, base - hT + 8, 2, 1);
  } else {
    R(c, O, cx - 5, base - hT + 2, 10, 11); R(c, piel, cx - 4, base - hT + 3, 8, 9); // cara
    R(c, O, cx - 2, base - hT + 6, 1, 1); R(c, O, cx + 1, base - hT + 6, 1, 1);
    R(c, d.adorno, cx - 5, base - hT + 1, 10, 3); // pelo/casco
    if (alto) { for (let i = 0; i < 3; i++) R(c, d.adorno, cx - 4 + i * 3, base - hT - 2, 2, 3); } // corona
    if (ancho) { R(c, '#e8e0d8', cx - 3, base - hT + 10, 6, 5); R(c, O, cx - 13, base - hT + 12, 6, 4); R(c, O, cx + 7, base - hT + 12, 6, 4); R(c, d.adorno, cx - 12, base - hT + 13, 4, 2); R(c, d.adorno, cx + 8, base - hT + 13, 4, 2); } // barba y hombreras
  }
  // objeto en la mano
  if (alto) { R(c, O, cx + hw + 1, base - hT, 2, hT); R(c, d.adorno, cx + hw + 1, base - hT - 3, 3, 3); }
  if (ancho) { R(c, O, cx - hw - 4, base - 26, 2, 16); R(c, O, cx - hw - 7, base - 29, 8, 5); R(c, '#9aa4b0', cx - hw - 6, base - 28, 6, 3); }
}

export function retratoPanteon(id: IdHielo): HTMLCanvasElement {
  const ya = cache.get(id); if (ya) return ya;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d')!, p = PANTEONES[id];
  for (let y = 0; y < H; y++) { const t = y / H; c.fillStyle = t < 0.5 ? p.fondo[0] : p.fondo[1]; c.fillRect(0, y, W, 1); }
  for (let i = 0; i < 26; i++) R(c, 'rgba(255,255,255,0.8)', (i * 37) % W, (i * 23) % 30, 1, 1); // estrellas
  const aur = id === 'aurora' ? '#7affc8' : id === 'escarcha' ? '#9ad8ff' : id === 'mamut' ? '#ffb86a' : '#c8d0ff';
  for (let x = 0; x < W; x++) { const y = 10 + Math.sin(x / 9) * 4 + Math.sin(x / 4) * 1.5; c.globalAlpha = 0.35; R(c, aur, x, y, 1, 10); c.globalAlpha = 1; }
  R(c, '#e8f0f8', 0, H - 8, W, 8); R(c, '#c8d8e8', 0, H - 8, W, 1); // suelo nevado
  const xs = [14, 38, 60, 82], orden = [1, 0, 3, 2]; // los de los lados un poco más atrás
  orden.forEach((i) => figura(c, p.miembros[i], xs[i], H - 5 - (i === 0 || i === 3 ? 2 : 0), id));
  R(c, O, 0, 0, W, 1); R(c, O, 0, H - 1, W, 1); R(c, O, 0, 0, 1, H); R(c, O, W - 1, 0, 1, H); // marco
  cache.set(id, cv);
  return cv;
}
