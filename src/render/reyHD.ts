// v0.99.237: el REY con el DOBLE DE PÍXELES que los demás (32×32 en vez de 16×16), por ser el rey (petición del usuario).
// Se dibuja en el mismo hueco que antes (16 casillas de pantalla × k), así que sale más detallado sin cambiar de tamaño.
// [dir][fotograma]: dir 0 de frente, 1 de espaldas, 2 a la derecha, 3 a la izquierda; fotogramas 0-1 andar, 2-3 correr.
import type { PielRey } from './sprites';
export interface AspectoHD { ropa?: string; piel?: string; pelo?: string; ojos?: string; peinado?: string; barba?: string; marca?: string; complemento?: string }
const CABS = ['gorro', 'yelmo', 'boina', 'coronilla', 'ducal', 'rey', 'gafas', 'copa', 'eter', 'emperador'];
const osc = (h: string, f = 0.72) => { const n = parseInt(h.slice(1, 7), 16); return '#' + [16, 8, 0].map((d) => Math.round(((n >> d) & 255) * f).toString(16).padStart(2, '0')).join(''); };
const cla = (h: string, f = 0.3) => { const n = parseInt(h.slice(1, 7), 16); return '#' + [16, 8, 0].map((d) => { const v = (n >> d) & 255; return Math.round(v + (255 - v) * f).toString(16).padStart(2, '0'); }).join(''); };
const cache = new Map<string, HTMLCanvasElement[][]>();

export function reyHD(k: PielRey, sk: number, a: AspectoHD): HTMLCanvasElement[][] {
  const clave = `${sk}|${JSON.stringify(a)}`;
  let v = cache.get(clave); if (v) return v;
  v = [0, 1, 2, 3].map((dir) => [0, 1, 2, 3].map((fr) => dibuja(k, sk, a, dir, fr)));
  if (cache.size > 30) cache.clear();
  cache.set(clave, v); return v;
}

function dibuja(k: PielRey, sk: number, a: AspectoHD, dir: number, fr: number): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d')!;
  const lado = dir >= 2, espejo = dir === 3;
  const r = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const ropa = a.ropa ?? k.r, ropaO = a.ropa ? osc(a.ropa) : k.R, ropaC = cla(ropa, 0.22), piel = a.piel ?? '#f0c8a0', pielO = osc(piel, 0.8), pelo = a.pelo ?? '#5a3a22', peloO = osc(pelo, 0.65), peloC = cla(pelo, 0.25);
  const ojos = a.ojos ?? '#2a1c14', w = k.w, oro = k.c, oroO = k.C, heb = k.hebilla, bota = '#4a3020', botaC = '#6a4a30', calza = '#3a2a1a';
  const pe = a.peinado ?? 'corto', ba = a.barba ?? 'ninguna', ma = a.marca ?? 'nada', co = a.complemento ?? 'nada', cab = CABS[sk] ?? 'rey';
  // zancadas: [pie izquierdo dy, pie derecho dy, separación lateral] y balanceo de brazos
  const paso = [[0, 0, 0], [-1, 1, 0], [-2, 1, 1], [1, -2, 1]][fr], brazo = [0, 1, 2, -2][fr], bote = fr >= 2 ? -1 : 0;
  const Y = bote; // todo el cuerpo sube un poco al correr
  if (!lado) {
    const frente = dir === 0;
    // capa (detrás; de espaldas, cubre la espalda)
    if (frente) { r(8, 16 + Y, 2, 11, ropaO); r(22, 16 + Y, 2, 11, ropaO); }
    // piernas y botas
    const pierna = (x: number, dy: number) => { r(x, 25 + Y + Math.min(0, dy), 4, 4 - Math.min(0, dy), calza); r(x, 28 + Y + dy, 4, 3, bota); r(x, 28 + Y + dy, 4, 1, botaC); };
    pierna(11 - paso[2], frente ? paso[0] : paso[1]); pierna(17 + paso[2], frente ? paso[1] : paso[0]);
    // cuerpo (túnica)
    r(10, 15 + Y, 12, 11, ropa); r(10, 15 + Y, 2, 11, ropaC); r(20, 15 + Y, 2, 11, ropaO); r(10, 25 + Y, 12, 1, ropaO);
    if (frente) { r(15, 16 + Y, 2, 9, ropaO); r(11, 15 + Y, 10, 2, w); r(14, 17 + Y, 4, 1, w); r(10, 21 + Y, 12, 2, '#5a3a1a'); r(15, 21 + Y, 2, 2, heb); r(10, 24 + Y, 12, 1, w); }
    else { r(9, 15 + Y, 14, 12, ropaO); r(10, 15 + Y, 12, 1, ropa); r(11, 17 + Y, 1, 9, ropa); r(16, 17 + Y, 1, 9, osc(ropaO, 0.85)); r(9, 15 + Y, 14, 2, w); r(15, 15 + Y, 2, 2, oro); }
    // brazos y manos
    const ba1 = frente ? brazo : -brazo;
    r(7, 16 + Y + ba1, 3, 7, ropa); r(7, 16 + Y + ba1, 1, 7, ropaC); r(7, 23 + Y + ba1, 3, 2, piel);
    r(22, 16 + Y - ba1, 3, 7, ropaO); r(22, 23 + Y - ba1, 3, 2, pielO);
    // cuello y cabeza
    r(14, 13 + Y, 4, 2, pielO);
    r(11, 4 + Y, 10, 10, piel); r(11, 4 + Y, 1, 10, cla(piel, 0.12)); r(11, 12 + Y, 10, 2, pielO);
    r(10, 8 + Y, 1, 3, piel); r(21, 8 + Y, 1, 3, pielO); // orejas
    if (frente) {
      // ojos, cejas, nariz y boca
      r(12, 8 + Y, 3, 2, '#ffffff'); r(17, 8 + Y, 3, 2, '#ffffff'); r(13, 8 + Y, 2, 2, ojos); r(18, 8 + Y, 2, 2, ojos); r(13, 8 + Y, 1, 1, cla(ojos, 0.5));
      r(12, 7 + Y, 3, 1, pe === 'calvo' ? pielO : peloO); r(17, 7 + Y, 3, 1, pe === 'calvo' ? pielO : peloO);
      r(15, 10 + Y, 2, 2, pielO); r(14, 12 + Y, 4, 1, '#9a4a3a');
      if (ma === 'cicatriz') { r(18, 6 + Y, 1, 2, '#b84a4a'); r(19, 8 + Y, 1, 1, '#b84a4a'); r(19, 10 + Y, 1, 2, '#b84a4a'); }
      if (ma === 'pintura') { r(12, 10 + Y, 3, 1, '#2a6ad8'); r(17, 10 + Y, 3, 1, '#2a6ad8'); r(15, 5 + Y, 2, 2, '#c83a2a'); }
      if (ma === 'pecas') for (const [x, y] of [[12, 11], [14, 11], [18, 11], [20, 11], [13, 10]]) r(x, y + Y, 1, 1, osc(piel, 0.62));
      if (ma === 'escamas') for (const [x, y] of [[11, 10], [12, 11], [20, 10], [19, 11], [15, 5], [17, 5]]) r(x, y + Y, 1, 1, '#3a9a5a');
      // barba
      if (ba === 'bigote' || ba === 'barba' || ba === 'larga') { r(13, 11 + Y, 6, 1, pelo); r(12, 12 + Y, 2, 1, pelo); r(18, 12 + Y, 2, 1, pelo); }
      if (ba === 'perilla') { r(14, 11 + Y, 4, 1, pelo); r(15, 13 + Y, 2, 2, pelo); }
      if (ba === 'barba' || ba === 'larga') { r(11, 10 + Y, 1, 4, pelo); r(20, 10 + Y, 1, 4, pelo); r(12, 13 + Y, 8, 2, pelo); r(13, 15 + Y, 6, 1, peloO); r(14, 12 + Y, 4, 1, '#9a4a3a'); }
      if (ba === 'larga') { r(13, 16 + Y, 6, 3, pelo); r(14, 19 + Y, 4, 2, pelo); r(15, 16 + Y, 1, 4, peloO); }
      // complementos de la cara
      if (co === 'parche') { r(12, 7 + Y, 4, 3, '#1a1a20'); r(11, 6 + Y, 10, 1, '#1a1a20'); }
      if (co === 'gafas') { r(11, 7 + Y, 5, 4, '#b8862a'); r(16, 7 + Y, 5, 4, '#b8862a'); r(12, 8 + Y, 3, 2, '#c8e8f0'); r(17, 8 + Y, 3, 2, '#c8e8f0'); r(12, 8 + Y, 1, 1, '#ffffff'); r(17, 8 + Y, 1, 1, '#ffffff'); }
      if (co === 'pendiente') { r(10, 11 + Y, 1, 2, '#e8c060'); }
    }
    // pelo
    const todo = !frente; // de espaldas, el pelo tapa la cabeza
    if (pe !== 'calvo') {
      r(11, 3 + Y, 10, 3, pelo); r(11, 3 + Y, 10, 1, peloC); r(10, 4 + Y, 2, 5, pelo); r(20, 4 + Y, 2, 5, pelo);
      if (frente) { r(13, 6 + Y, 3, 1, pelo); r(18, 6 + Y, 2, 1, pelo); }
      if (todo) { r(11, 4 + Y, 10, 9, pelo); r(12, 6 + Y, 1, 6, peloO); r(16, 5 + Y, 1, 7, peloO); }
      if (pe === 'rizado') for (let x = 10; x < 22; x += 2) { r(x, 2 + Y, 2, 2, pelo); r(x, 2 + Y, 1, 1, peloC); }
      if (pe === 'largo') { r(9, 6 + Y, 3, 11, pelo); r(20, 6 + Y, 3, 11, pelo); r(9, 15 + Y, 3, 2, peloO); r(20, 15 + Y, 3, 2, peloO); if (todo) r(11, 12 + Y, 10, 5, pelo); }
      if (pe === 'coleta' && todo) { r(15, 12 + Y, 2, 7, pelo); r(15, 12 + Y, 2, 1, '#c8a040'); }
    } else if (todo) r(11, 4 + Y, 10, 9, cla(piel, 0.05));
  } else {
    // DE LADO (mirando a la derecha; la izquierda es el espejo)
    r(9, 16 + Y, 4, 11, ropaO); r(9, 16 + Y, 1, 11, osc(ropaO, 0.85)); // capa por detrás
    const pierna = (x: number, dy: number, col: string) => { r(x, 25 + Y, 4, 4, col); r(x + (dy > 0 ? 1 : -1) * Math.abs(dy), 28 + Y, 5, 3, bota); r(x + (dy > 0 ? 1 : -1) * Math.abs(dy), 28 + Y, 5, 1, botaC); };
    pierna(13, -paso[0] - paso[2], osc(calza, 0.8)); pierna(15, paso[1] + paso[2], calza);
    r(12, 15 + Y, 9, 11, ropa); r(12, 15 + Y, 2, 11, ropaO); r(19, 15 + Y, 2, 11, ropaC); r(12, 25 + Y, 9, 1, ropaO);
    r(13, 15 + Y, 8, 2, w); r(12, 21 + Y, 9, 2, '#5a3a1a'); r(18, 21 + Y, 2, 2, heb);
    r(15 + Math.round(brazo / 2), 16 + Y, 3, 7, ropaC); r(15 + Math.round(brazo / 2), 23 + Y, 3, 2, piel); // brazo que balancea
    r(15, 13 + Y, 4, 2, pielO);
    r(12, 4 + Y, 10, 10, piel); r(12, 12 + Y, 10, 2, pielO); r(22, 8 + Y, 1, 3, piel); // nariz que asoma
    r(18, 8 + Y, 2, 2, '#ffffff'); r(19, 8 + Y, 2, 2, ojos); r(18, 7 + Y, 3, 1, pe === 'calvo' ? pielO : peloO); r(20, 12 + Y, 2, 1, '#9a4a3a'); r(14, 8 + Y, 2, 3, pielO); // ojo, ceja, boca, oreja
    if (ma === 'cicatriz') { r(19, 6 + Y, 1, 2, '#b84a4a'); r(20, 10 + Y, 1, 2, '#b84a4a'); }
    if (ma === 'pintura') r(17, 10 + Y, 4, 1, '#2a6ad8');
    if (ma === 'pecas') { r(18, 11 + Y, 1, 1, osc(piel, 0.62)); r(20, 11 + Y, 1, 1, osc(piel, 0.62)); }
    if (ma === 'escamas') { r(16, 10 + Y, 1, 1, '#3a9a5a'); r(17, 11 + Y, 1, 1, '#3a9a5a'); }
    if (ba === 'bigote' || ba === 'barba' || ba === 'larga') r(19, 11 + Y, 3, 1, pelo);
    if (ba === 'perilla') { r(20, 11 + Y, 2, 1, pelo); r(20, 13 + Y, 2, 2, pelo); }
    if (ba === 'barba' || ba === 'larga') { r(15, 10 + Y, 7, 1, pelo); r(16, 11 + Y, 3, 4, pelo); r(19, 13 + Y, 3, 2, pelo); r(16, 15 + Y, 5, 1, peloO); }
    if (ba === 'larga') r(17, 16 + Y, 4, 4, pelo);
    if (co === 'parche') { r(18, 7 + Y, 3, 3, '#1a1a20'); r(12, 6 + Y, 7, 1, '#1a1a20'); }
    if (co === 'gafas') { r(17, 7 + Y, 5, 4, '#b8862a'); r(18, 8 + Y, 3, 2, '#c8e8f0'); r(13, 8 + Y, 4, 1, '#8a5a1a'); }
    if (co === 'pendiente') r(14, 11 + Y, 1, 2, '#e8c060');
    if (pe !== 'calvo') {
      r(12, 3 + Y, 10, 3, pelo); r(12, 3 + Y, 10, 1, peloC); r(11, 4 + Y, 4, 8, pelo); r(12, 6 + Y, 1, 5, peloO);
      if (pe === 'rizado') for (let x = 11; x < 22; x += 2) { r(x, 2 + Y, 2, 2, pelo); r(x, 2 + Y, 1, 1, peloC); }
      if (pe === 'largo') { r(10, 6 + Y, 5, 11, pelo); r(10, 15 + Y, 5, 2, peloO); }
      if (pe === 'coleta') { r(8, 6 + Y, 3, 2, '#c8a040'); r(6, 7 + Y, 3, 9, pelo); r(6, 14 + Y, 3, 2, peloO); }
    }
  }
  // tocado según el rango (gorro, yelmo, boina, coronas…) y complementos de la cabeza
  const cx = lado ? 17 : 16, y0 = Y;
  const punta = (x: number, h: number, col = oro) => r(x, 3 + y0 - h, 1, h, col);
  if (co === 'cuernos') { const xs = lado ? [13, 19] : [10, 21]; for (const x of xs) { r(x, 0 + y0, 2, 4, '#e8dcc0'); r(x, 3 + y0, 2, 1, '#a8987a'); } }
  if (cab === 'gorro') { r(cx - 6, 2 + y0, 12, 3, oroO); r(cx - 6, 2 + y0, 12, 1, cla(oroO, 0.3)); r(cx + 2, 0 + y0, 2, 3, '#e04a3a'); r(cx + 3, -1 + y0 + 1, 1, 1, '#ff8a6a'); }
  else if (cab === 'yelmo') { r(cx - 6, 1 + y0, 12, 6, oro); r(cx - 6, 1 + y0, 12, 1, cla(oro, 0.4)); r(cx - 6, 6 + y0, 12, 1, oroO); if (!lado && dir === 0) r(cx - 1, 6 + y0, 2, 4, oroO); r(cx - 2, 0 + y0, 4, 1, oroO); }
  else if (cab === 'boina') { r(cx - 7, 2 + y0, 14, 3, oroO); r(cx - 7, 2 + y0, 14, 1, cla(oroO, 0.25)); r(cx - 1, 1 + y0, 2, 1, oroO); }
  else {
    const ancho = cab === 'emperador' ? 14 : cab === 'copa' ? 10 : 12, x0 = cx - ancho / 2, alto = cab === 'copa' ? 4 : 3;
    r(x0, 3 + y0 - alto + 3, ancho, alto, oro); r(x0, 5 + y0, ancho, 1, oroO); r(x0, 3 + y0, ancho, 1, cla(oro, 0.4));
    const n = cab === 'coronilla' ? 3 : cab === 'emperador' ? 7 : 5, paso2 = (ancho - 1) / (n - 1);
    for (let i = 0; i < n; i++) punta(Math.round(x0 + i * paso2), cab === 'emperador' && i % 2 === 0 ? 3 : 2);
    if (cab !== 'coronilla') { r(cx - 1, 4 + y0, 2, 1, cab === 'eter' ? '#ffffff' : '#d83a3a'); if (cab === 'emperador') { r(x0 + 2, 4 + y0, 1, 1, '#3a8ae0'); r(x0 + ancho - 3, 4 + y0, 1, 1, '#3a9a5a'); } }
    if (cab === 'gafas' && !lado) { r(cx - 5, 6 + y0, 4, 2, '#8a5a1a'); r(cx + 1, 6 + y0, 4, 2, '#8a5a1a'); r(cx - 4, 6 + y0, 2, 1, '#c8e8f0'); r(cx + 2, 6 + y0, 2, 1, '#c8e8f0'); }
    if (cab === 'eter') { r(x0 - 1, 1 + y0, 1, 1, '#c8f4ff'); r(x0 + ancho, 2 + y0, 1, 1, '#c8f4ff'); }
  }
  if (co === 'diadema') { r(cx - 5, 6 + y0, 10, 1, '#c8c8d8'); r(cx - 1, 6 + y0, 2, 1, '#5fc8f0'); }
  // contorno oscuro de 1 px
  const d = g.getImageData(0, 0, 32, 32), px = d.data, o = new Uint8ClampedArray(px);
  const lleno = (x: number, y: number) => x >= 0 && y >= 0 && x < 32 && y < 32 && px[(y * 32 + x) * 4 + 3] > 120;
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const i = (y * 32 + x) * 4; if (px[i + 3] > 40) continue; if (lleno(x - 1, y) || lleno(x + 1, y) || lleno(x, y - 1) || lleno(x, y + 1)) { o[i] = 0x22; o[i + 1] = 0x16; o[i + 2] = 0x0e; o[i + 3] = 255; } }
  d.data.set(o); g.putImageData(d, 0, 0);
  if (espejo) { const m = document.createElement('canvas'); m.width = m.height = 32; const mg = m.getContext('2d')!; mg.translate(32, 0); mg.scale(-1, 1); mg.drawImage(c, 0, 0); return m; }
  return c;
}
