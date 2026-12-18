// v0.99.236: RETRATO GRANDE del Rey para el creador de personaje (40×40 px de pixel art), para que se vea bien
// cada cambio: piel, ojos, marcas, pelo y peinado, barba, complemento y ropa.
export interface DatosRetrato { piel?: string; pelo?: string; ojos?: string; ropa?: string; peinado?: string; barba?: string; marca?: string; complemento?: string; corona?: string }
const osc = (h: string, f = 0.7) => { const n = parseInt(h.slice(1, 7), 16); return '#' + [16, 8, 0].map((d) => Math.round(((n >> d) & 255) * f).toString(16).padStart(2, '0')).join(''); };
const cla = (h: string, f = 0.35) => { const n = parseInt(h.slice(1, 7), 16); return '#' + [16, 8, 0].map((d) => { const v = (n >> d) & 255; return Math.round(v + (255 - v) * f).toString(16).padStart(2, '0'); }).join(''); };
export function retratoRey(a: DatosRetrato, tam = 40): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = c.height = tam; const g = c.getContext('2d')!;
  const r = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const piel = a.piel ?? '#f0c8a0', pelo = a.pelo ?? '#5a3a22', ojos = a.ojos ?? '#2a1c14', ropa = a.ropa ?? '#b8322e';
  const pO = osc(piel, 0.78), peO = osc(pelo, 0.65), peC = cla(pelo, 0.25), k = '#1a120c';
  const pe = a.peinado ?? 'corto', ba = a.barba ?? 'ninguna', ma = a.marca ?? 'nada', co = a.complemento ?? 'nada';
  // pelo largo por detrás de los hombros
  if (pe === 'largo') { r(9, 14, 22, 20, k); r(10, 15, 20, 19, pelo); r(10, 15, 2, 19, peO); r(28, 15, 2, 19, peO); }
  if (pe === 'coleta') { r(29, 13, 5, 14, k); r(30, 14, 3, 12, pelo); r(30, 24, 3, 2, peO); r(29, 13, 4, 2, '#c8a040'); }
  // hombros y ropa
  r(5, 32, 30, 8, k); r(6, 33, 28, 7, ropa); r(6, 33, 28, 1, cla(ropa, 0.3)); r(6, 38, 28, 2, osc(ropa, 0.75));
  r(15, 32, 10, 3, '#f4efe6'); r(16, 34, 8, 2, '#e0d8c8'); r(19, 35, 2, 3, '#e8c060'); // cuello y broche
  r(17, 27, 6, 6, k); r(18, 27, 4, 6, pO); // cuello
  // cabeza
  r(11, 9, 18, 21, k); r(12, 10, 16, 19, piel); r(12, 26, 16, 3, pO); r(13, 29, 14, 1, k); r(12, 10, 2, 16, cla(piel, 0.15));
  r(10, 17, 2, 5, k); r(28, 17, 2, 5, k); r(10, 18, 1, 3, piel); r(29, 18, 1, 3, piel); // orejas
  // ojos y cejas
  r(14, 17, 5, 3, '#ffffff'); r(21, 17, 5, 3, '#ffffff'); r(15, 17, 3, 3, ojos); r(22, 17, 3, 3, ojos); r(16, 18, 1, 1, k); r(23, 18, 1, 1, k); r(15, 17, 1, 1, '#ffffffc0'); r(22, 17, 1, 1, '#ffffffc0');
  r(14, 15, 5, 1, pe === 'calvo' ? peO : pelo); r(21, 15, 5, 1, pe === 'calvo' ? peO : pelo);
  r(19, 19, 2, 4, pO); r(18, 22, 4, 1, pO); // nariz
  r(17, 25, 6, 1, '#8a3a2a'); r(18, 26, 4, 1, '#c86a5a'); // boca
  // marcas de la cara
  if (ma === 'cicatriz') { for (let i = 0; i < 9; i++) r(23 + Math.floor(i / 3), 13 + i, 1, 1, '#b84a4a'); r(24, 15, 1, 1, '#f0a0a0'); }
  if (ma === 'pintura') { r(13, 21, 6, 1, '#2a6ad8'); r(13, 23, 5, 1, '#2a6ad8'); r(21, 21, 6, 1, '#2a6ad8'); r(22, 23, 5, 1, '#2a6ad8'); r(19, 11, 2, 4, '#c83a2a'); }
  if (ma === 'pecas') for (const [x, y] of [[14, 21], [16, 22], [15, 23], [24, 21], [23, 22], [25, 23], [19, 21]]) r(x, y, 1, 1, osc(piel, 0.62));
  if (ma === 'escamas') for (const [x, y] of [[13, 20], [15, 20], [14, 22], [24, 20], [26, 20], [25, 22], [17, 11], [19, 12], [21, 11]]) { r(x, y, 2, 1, '#3a9a5a'); r(x, y + 1, 1, 1, '#2a6a3a'); }
  // barba
  const jb = (x: number, y: number, w: number, h: number) => { r(x, y, w, h, pelo); r(x, y + h - 1, w, 1, peO); };
  if (ba === 'bigote' || ba === 'barba' || ba === 'larga') { jb(15, 23, 10, 2); r(14, 24, 2, 2, pelo); r(24, 24, 2, 2, pelo); }
  if (ba === 'perilla') { jb(17, 23, 6, 1); jb(18, 27, 4, 4); }
  if (ba === 'barba' || ba === 'larga') { jb(12, 21, 2, 7); jb(26, 21, 2, 7); jb(13, 26, 4, 4); jb(23, 26, 4, 4); jb(16, 27, 8, 4); r(17, 25, 6, 1, '#8a3a2a'); }
  if (ba === 'larga') { jb(15, 30, 10, 5); jb(17, 35, 6, 3); r(19, 31, 2, 6, peO); }
  // pelo de arriba según el peinado
  if (pe === 'calvo') { r(15, 11, 4, 1, cla(piel, 0.5)); r(12, 13, 1, 4, peO); r(27, 13, 1, 4, peO); }
  else {
    r(11, 7, 18, 7, k); r(12, 8, 16, 6, pelo); r(12, 8, 16, 1, peC); r(11, 11, 3, 8, k); r(26, 11, 3, 8, k); r(12, 12, 2, 7, pelo); r(26, 12, 2, 7, pelo);
    if (pe === 'rizado') for (let x = 11; x < 29; x += 3) { r(x, 6, 3, 3, k); r(x + 1, 7, 2, 2, pelo); r(x + 1, 7, 1, 1, peC); }
    if (pe === 'largo') { r(11, 12, 3, 16, k); r(26, 12, 3, 16, k); r(12, 12, 2, 16, pelo); r(26, 12, 2, 16, pelo); }
    if (pe === 'corto') { r(14, 13, 4, 1, pelo); }
    r(15, 13, 1, 1, peO); r(22, 12, 4, 2, pelo); // flequillo
  }
  // complemento
  if (co === 'parche') { r(14, 16, 6, 5, k); r(15, 17, 4, 3, '#2a2a30'); r(11, 14, 18, 1, k); }
  if (co === 'gafas') { for (const x of [13, 20]) { r(x, 15, 7, 6, '#8a5a1a'); r(x + 1, 16, 5, 4, '#c8e8f0'); r(x + 1, 16, 2, 1, '#ffffff'); } r(19, 17, 2, 1, '#8a5a1a'); r(11, 16, 2, 1, '#5a3a10'); r(27, 16, 2, 1, '#5a3a10'); }
  if (co === 'pendiente') { r(9, 21, 2, 3, '#e8c060'); r(9, 23, 2, 1, '#a87a20'); }
  if (co === 'cuernos') { r(10, 4, 3, 6, '#e8dcc0'); r(9, 2, 2, 3, '#e8dcc0'); r(27, 4, 3, 6, '#e8dcc0'); r(29, 2, 2, 3, '#e8dcc0'); r(10, 8, 3, 1, '#a8987a'); r(27, 8, 3, 1, '#a8987a'); }
  if (co === 'diadema') { r(12, 8, 16, 2, '#c8c8d8'); r(19, 7, 2, 2, '#5fc8f0'); }
  // corona
  if (co !== 'cuernos' && co !== 'diadema') { const cc = a.corona === 'hierro' ? '#a9b0bb' : a.corona === 'eter' ? '#7fe0ff' : '#f2c230'; r(12, 3, 16, 5, k); r(13, 4, 14, 3, cc); for (const x of [13, 19, 25]) { r(x, 1, 2, 3, k); r(x, 2, 2, 2, cc); } r(19, 5, 2, 1, '#d83a3a'); r(13, 4, 14, 1, cla(cc, 0.4)); }
  return c;
}
