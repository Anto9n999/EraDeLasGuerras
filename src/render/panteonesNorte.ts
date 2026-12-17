// v0.99.166-167 — RETRATO DE GRUPO de cada panteón del norte (pixel art 128×80). v0.99.167 (pedido del usuario: «más
// dinámicos, demasiado similares»): cada panteón es una ESCENA distinta con poses en movimiento, no cuatro muñecos en fila:
//  · Señores del Invierno: la Reina Blanca flota con un halo de hielo, el Herrero golpea el yunque y saltan esquirlas,
//    la Dama de la Ventisca corre con la capa al viento y el Guardián (un oso de hielo) se alza rugiendo.
//  · Padres de la Manada: un mamut gigante barrita contra el atardecer, el Cazador lanza la jabalina, la Madre abre su
//    manto de pieles y la Vieja aviva la hoguera de hueso.
//  · Coro de la Aurora: el Ojo Estrellado mira desde el cielo, la Voz Verde canta con anillos de luz, el Tejedor tira de los
//    hilos que forman la aurora y los Gemelos sostienen el sol y la luna espalda con espalda.
//  · Jauría Eterna: el Alfa Gris salta delante de una luna enorme, la Loba aúlla en la roca, el Cuervo abre las alas y el
//    Viejo Colmillo alza el hacha.
// Todo se dibuja con formas nítidas (alfa umbralizado) y contorno oscuro, para que siga siendo pixel art.
import type { IdHielo } from '../juego/reinosHielo';

const W = 128, H = 80, O = '#120e16';
type C = CanvasRenderingContext2D;
type P = [number, number];
const cache = new Map<IdHielo, HTMLCanvasElement>();
let mask: HTMLCanvasElement | null = null, tinte: HTMLCanvasElement | null = null;
const lienzo = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const R = (c: C, col: string, x: number, y: number, w: number, h: number) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

/** Dibuja una forma nítida (sin bordes borrosos) del color dado, con contorno oscuro de 1 píxel si `borde`. */
function forma(c: C, col: string, dib: (s: C) => void, borde = true) {
  mask ??= lienzo(); tinte ??= lienzo();
  const m = mask.getContext('2d', { willReadFrequently: true })!, t = tinte.getContext('2d')!;
  m.clearRect(0, 0, W, H); m.fillStyle = m.strokeStyle = '#fff'; m.lineCap = 'round'; m.lineJoin = 'round'; dib(m);
  const d = m.getImageData(0, 0, W, H); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 100 ? 255 : 0; m.putImageData(d, 0, 0);
  const pinta = (color: string, dx: number, dy: number) => { t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, W, H); t.drawImage(mask!, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = color; t.fillRect(0, 0, W, H); t.globalCompositeOperation = 'source-over'; c.drawImage(tinte!, dx, dy); };
  if (borde) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) pinta(O, dx, dy);
  pinta(col, 0, 0);
}
const poli = (pts: P[]) => (s: C) => { s.beginPath(); s.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) s.lineTo(p[0], p[1]); s.closePath(); s.fill(); };
const linea = (pts: P[], w: number) => (s: C) => { s.lineWidth = w; s.beginPath(); s.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) s.lineTo(p[0], p[1]); s.stroke(); };
const elipse = (x: number, y: number, rx: number, ry: number, rot = 0) => (s: C) => { s.beginPath(); s.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); s.fill(); };
const varias = (...fs: ((s: C) => void)[]) => (s: C) => { for (const f of fs) f(s); };
/** Brillo suave en escalones (aura). */
function aura(c: C, col: string, x: number, y: number, r: number) { for (let i = 4; i >= 1; i--) { c.globalAlpha = 0.12; c.fillStyle = col; c.beginPath(); c.arc(x, y, (r * i) / 4, 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1; }
function fondo(c: C, a: string, b: string) { for (let y = 0; y < H; y++) { const t = y / H; c.fillStyle = t < 0.33 ? a : t < 0.66 ? mezcla(a, b, 0.5) : b; c.fillRect(0, y, W, 1); } }
function mezcla(a: string, b: string, t: number) { const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const [x, y] = [p(a), p(b)]; return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const estrellas = (c: C, n: number, col = '#ffffff') => { for (let i = 0; i < n; i++) R(c, col, (i * 53 + 7) % W, (i * 29 + 3) % 40, 1, 1); };

/** Persona en pose: articulaciones a mano para que cada uno haga algo distinto. */
interface Pose { cab: P; cue: P; cad: P; mI: P; mD: P; pI: P; pD: P; rodI?: P; rodD?: P }
interface Ropa { ropa: string; piel?: string; falda?: string; capa?: P[]; capaCol?: string; pelo?: string; corona?: string; capucha?: string; ojos?: string; ancho?: number; barba?: string }
function persona(c: C, p: Pose, r: Ropa) {
  const piel = r.piel ?? '#ecd8c4', an = r.ancho ?? 6, hI: P = [p.cue[0] - 2, p.cue[1] + 1], hD: P = [p.cue[0] + 2, p.cue[1] + 1];
  if (r.capa) forma(c, r.capaCol ?? r.ropa, poli(r.capa));
  forma(c, mezcla(r.ropa, '#000000', 0.35), varias(linea([p.cad, p.rodI ?? p.pI, p.pI], 3.5), linea([p.cad, p.rodD ?? p.pD, p.pD], 3.5)));
  if (r.falda) forma(c, r.falda, poli([[p.cad[0] - an / 2, p.cad[1] - 3], [p.cad[0] + an / 2, p.cad[1] - 3], [Math.max(p.pD[0], p.pI[0]) + 5, Math.max(p.pD[1], p.pI[1])], [Math.min(p.pD[0], p.pI[0]) - 5, Math.max(p.pD[1], p.pI[1])]]));
  forma(c, r.ropa, linea([p.cue, p.cad], an));
  forma(c, r.ropa, varias(linea([hI, p.mI], 3), linea([hD, p.mD], 3)));
  forma(c, piel, varias(elipse(p.mI[0], p.mI[1], 1.5, 1.5), elipse(p.mD[0], p.mD[1], 1.5, 1.5)), false);
  if (r.capucha) { forma(c, r.capucha, elipse(p.cab[0], p.cab[1], 5.5, 5.5)); forma(c, '#0a0810', elipse(p.cab[0], p.cab[1] + 1, 3.2, 3.2), false); if (r.ojos) { R(c, r.ojos, p.cab[0] - 2, p.cab[1], 1, 1); R(c, r.ojos, p.cab[0] + 1, p.cab[1], 1, 1); } }
  else {
    forma(c, piel, elipse(p.cab[0], p.cab[1], 4, 4));
    if (r.pelo) forma(c, r.pelo, (s) => { s.beginPath(); s.arc(p.cab[0], p.cab[1], 4.3, Math.PI * 1.05, Math.PI * 1.95); s.lineTo(p.cab[0] + 4, p.cab[1] + 2); s.lineTo(p.cab[0] - 4, p.cab[1] + 2); s.fill(); }, false);
    if (r.barba) forma(c, r.barba, poli([[p.cab[0] - 3, p.cab[1] + 1], [p.cab[0] + 3, p.cab[1] + 1], [p.cab[0], p.cab[1] + 8]]), false);
    R(c, O, p.cab[0] - 2, p.cab[1], 1, 1); R(c, O, p.cab[0] + 1, p.cab[1], 1, 1);
    if (r.ojos) { R(c, r.ojos, p.cab[0] - 2, p.cab[1], 1, 1); R(c, r.ojos, p.cab[0] + 1, p.cab[1], 1, 1); }
  }
  if (r.corona) for (let i = -1; i <= 1; i++) forma(c, r.corona, poli([[p.cab[0] + i * 3 - 1.5, p.cab[1] - 4], [p.cab[0] + i * 3 + 1.5, p.cab[1] - 4], [p.cab[0] + i * 3, p.cab[1] - 9 + Math.abs(i) * 2]]), false);
}

// ---------------- las cuatro escenas ----------------
function escarcha(c: C) {
  fondo(c, '#0c1c38', '#5a8ac0'); estrellas(c, 18);
  forma(c, '#a8c8e8', poli([[0, 62], [18, 30], [30, 46], [48, 22], [66, 50], [84, 28], [104, 48], [128, 26], [128, 80], [0, 80]]), false); // glaciares
  forma(c, '#e8f4ff', poli([[18, 30], [23, 38], [14, 38]]), false); forma(c, '#e8f4ff', poli([[48, 22], [54, 32], [42, 32]]), false); forma(c, '#e8f4ff', poli([[84, 28], [90, 36], [78, 36]]), false);
  forma(c, '#dcecf8', poli([[0, 68], [128, 64], [128, 80], [0, 80]]), false);
  // el Guardián: oso de hielo alzado, rugiendo, detrás a la derecha
  forma(c, '#7aa2cc', varias(elipse(104, 46, 14, 20, 0.2), elipse(98, 24, 8, 7, -0.3), elipse(92, 22, 3, 3), elipse(104, 18, 3, 3)));
  forma(c, '#7aa2cc', varias(linea([[96, 36], [84, 22], [80, 14]], 6), linea([[112, 36], [120, 22], [122, 14]], 6), linea([[98, 62], [96, 76]], 7), linea([[110, 62], [114, 76]], 7)));
  forma(c, '#3a1a2a', poli([[90, 25], [97, 26], [93, 31]]), false); R(c, '#ffffff', 91, 25, 1, 2); R(c, '#ffffff', 95, 25, 1, 2); R(c, '#2a4a8a', 96, 21, 2, 1);
  for (const [x, y] of [[78, 12], [80, 11], [82, 12], [120, 12], [122, 11], [124, 12]]) R(c, '#ffffff', x, y, 1, 2); // garras
  forma(c, '#a8c8e8', elipse(100, 44, 6, 10, 0.2), false);
  // la Dama de la Ventisca corre a la izquierda con la capa al viento
  for (let i = 0; i < 7; i++) R(c, 'rgba(255,255,255,0.7)', 2 + i * 5, 40 + (i % 3) * 7, 10, 1); // ráfagas
  persona(c, { cab: [22, 34], cue: [21, 39], cad: [18, 51], mI: [12, 46], mD: [32, 38], pI: [10, 66], rodI: [12, 59], pD: [26, 66], rodD: [24, 58] },
    { ropa: '#9ac0e0', capucha: '#d8ecfa', ojos: '#9ad8ff', capa: [[20, 38], [0, 24], [2, 36], [0, 48], [14, 52]], capaCol: '#e8f6ff' });
  // la Reina Blanca flota en el centro con los brazos en alto y su halo de hielo
  aura(c, '#bfe8ff', 62, 30, 22);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, x = 62 + Math.cos(a) * 11, y = 20 + Math.sin(a) * 9; forma(c, '#dff6ff', poli([[x, y - 3], [x + 1.5, y], [x, y + 3], [x - 1.5, y]])); }
  persona(c, { cab: [62, 20], cue: [62, 25], cad: [62, 38], mI: [50, 10], mD: [74, 10], pI: [58, 58], pD: [66, 58] },
    { ropa: '#f4fbff', falda: '#e2f2ff', pelo: '#ffffff', corona: '#9ad8ff', ancho: 7 });
  for (let i = 0; i < 14; i++) { const a = i * 0.7, r = 4 + i * 1.3; R(c, '#ffffff', 50 + Math.cos(a) * r * 0.4, 8 - i * 0.2 + Math.sin(a) * r * 0.3, 1, 1); R(c, '#ffffff', 74 + Math.cos(-a) * r * 0.4, 8 + Math.sin(-a) * r * 0.3, 1, 1); } // espirales de nieve
  // el Herrero del Granizo golpea el yunque de hielo, a la izquierda delante
  forma(c, '#7aa8d0', poli([[34, 66], [52, 66], [50, 70], [46, 70], [46, 75], [40, 75], [40, 70], [36, 70]]));
  persona(c, { cab: [44, 46], cue: [45, 51], cad: [48, 62], mI: [36, 40], mD: [38, 42], pI: [42, 76], rodI: [42, 69], pD: [56, 76], rodD: [54, 69] },
    { ropa: '#5a7a9a', pelo: '#c8d4e0', barba: '#e8f0f8', ancho: 9 });
  forma(c, '#c8d8e8', varias(linea([[37, 41], [30, 32]], 2), elipse(29, 30, 4, 3, -0.6))); // martillo en alto
  for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.1 + i * 0.1); R(c, '#e8fbff', 43 + Math.cos(a) * (6 + (i % 3) * 3), 65 + Math.sin(a) * (5 + (i % 2) * 4), 1, 2); } // esquirlas
  for (let i = 0; i < 40; i++) R(c, '#ffffff', (i * 37) % W, (i * 17 + 5) % H, 1, 1); // nieve
}
function mamut(c: C) {
  fondo(c, '#3a1a2a', '#e0884a');
  aura(c, '#ffd27a', 34, 52, 24); forma(c, '#ffd88a', elipse(34, 52, 12, 12), false); // sol bajo
  forma(c, '#6a3a28', poli([[0, 60], [30, 52], [60, 58], [96, 50], [128, 56], [128, 80], [0, 80]]), false);
  forma(c, '#8a5a38', poli([[0, 70], [128, 66], [128, 80], [0, 80]]), false);
  // el Gran Mamut, enorme, barritando con la trompa en alto
  forma(c, '#5a3a28', varias(elipse(90, 40, 30, 20), elipse(66, 30, 12, 13), linea([[72, 52], [72, 72]], 8), linea([[88, 56], [88, 74]], 8), linea([[104, 54], [106, 74]], 8), linea([[116, 50], [118, 72]], 8)));
  forma(c, '#7a5238', elipse(92, 32, 22, 9), false); // lomo con pelaje claro
  forma(c, '#5a3a28', linea([[58, 34], [52, 44], [48, 34], [44, 20], [40, 12]], 6)); // trompa al cielo
  forma(c, '#f2c230', varias(linea([[62, 40], [52, 50], [42, 46]], 3), linea([[68, 40], [60, 52], [50, 50]], 3))); // colmillos de oro
  R(c, '#ffd870', 62, 26, 2, 2);
  for (let i = 0; i < 5; i++) R(c, 'rgba(255,240,200,0.8)', 36 + i * 2, 8 - i, 2, 1); // barrito
  // la Madre de las Pieles abre su manto
  persona(c, { cab: [24, 40], cue: [24, 45], cad: [24, 58], mI: [8, 46], mD: [40, 46], pI: [20, 76], pD: [28, 76] },
    { ropa: '#b89868', falda: '#c8a878', pelo: '#e8dcc0', ancho: 7, capa: [[24, 44], [8, 46], [2, 58], [10, 70], [24, 62], [38, 70], [46, 58], [40, 46]], capaCol: '#d8c098' });
  for (let x = 6; x < 44; x += 5) R(c, '#8a6a48', x, 58 + Math.abs(x - 24) / 3, 2, 3);
  // el Cazador Eterno lanza la jabalina, en carrera
  forma(c, '#e8dcc0', linea([[56, 50], [104, 24]], 1.5)); forma(c, '#c8d0d8', poli([[104, 24], [99, 25], [102, 28]]));
  persona(c, { cab: [52, 52], cue: [51, 57], cad: [46, 66], mI: [62, 60], mD: [40, 50], pI: [36, 78], rodI: [40, 72], pD: [56, 78], rodD: [54, 70] },
    { ropa: '#6a4a30', pelo: '#3a2418', ancho: 6 });
  // la Vieja del Fuego de Hueso aviva la hoguera
  forma(c, '#e8dcc0', varias(linea([[108, 76], [118, 70]], 2), linea([[108, 70], [118, 76]], 2))); // huesos
  forma(c, '#ff6a2a', poli([[106, 74], [110, 60], [113, 66], [116, 56], [119, 66], [122, 62], [120, 74]]));
  forma(c, '#ffd060', poli([[110, 74], [113, 64], [116, 70], [118, 74]]), false);
  for (let i = 0; i < 8; i++) R(c, i % 2 ? '#ffd060' : '#ff8a2a', 108 + ((i * 7) % 14), 52 - i * 4, 1, 1); // chispas
  persona(c, { cab: [96, 58], cue: [97, 62], cad: [94, 72], mI: [106, 66], mD: [104, 62], pI: [90, 78], pD: [100, 78] },
    { ropa: '#4a2a1a', capucha: '#6a3a2a', ojos: '#ff8a2a', ancho: 7 });
}
function aurora(c: C) {
  fondo(c, '#04101a', '#0e2a2a'); estrellas(c, 40);
  for (const [y0, col, amp] of [[14, '#3affa8', 8], [24, '#7affc8', 6], [8, '#c8a0ff', 5]] as const) for (let x = 0; x < W; x++) { const y = y0 + Math.sin(x / 11 + y0) * amp; c.globalAlpha = 0.4; R(c, col, x, y, 1, 12); c.globalAlpha = 0.7; R(c, col, x, y, 1, 2); } // cintas de aurora
  c.globalAlpha = 1;
  // el Ojo Estrellado en el cielo
  aura(c, '#e8fff4', 64, 14, 16);
  forma(c, '#e8fff4', poli([[48, 14], [56, 8], [72, 8], [80, 14], [72, 20], [56, 20]]));
  forma(c, '#2a8a7a', elipse(64, 14, 5, 5), false); forma(c, '#0a1a1a', elipse(64, 14, 2.5, 2.5), false); R(c, '#ffffff', 62, 12, 1, 1);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; R(c, '#e8fff4', 64 + Math.cos(a) * 20, 14 + Math.sin(a) * 9, 1, 1); }
  forma(c, '#0e2a2a', poli([[0, 70], [40, 62], [80, 68], [128, 60], [128, 80], [0, 80]]), false);
  // la Voz Verde canta, flotando, con anillos de luz
  for (let i = 1; i <= 4; i++) { c.strokeStyle = 'rgba(122,255,200,0.6)'; c.lineWidth = 1; c.beginPath(); c.arc(20, 30, 4 + i * 5, -Math.PI * 0.9, -Math.PI * 0.1); c.stroke(); }
  persona(c, { cab: [20, 32], cue: [21, 37], cad: [22, 50], mI: [8, 40], mD: [34, 36], pI: [16, 64], pD: [26, 66] },
    { ropa: '#5ae8a8', falda: '#7affc8', pelo: '#e8fff4', ancho: 6 });
  // el Tejedor de Luz tira de los hilos que se vuelven aurora
  for (let i = 0; i < 5; i++) forma(c, ['#7affc8', '#c8a0ff', '#3affa8', '#a0f0ff', '#ffd870'][i], linea([[104, 42], [116 - i * 6, 30 - i * 3], [128, 14 + i * 4]], 1), false);
  for (let i = 0; i < 4; i++) forma(c, ['#c8a0ff', '#7affc8', '#a0f0ff', '#3affa8'][i], linea([[92, 44], [80 - i * 4, 34 - i * 4], [70, 24 + i * 2]], 1), false);
  persona(c, { cab: [98, 34], cue: [98, 39], cad: [98, 54], mI: [92, 44], mD: [104, 42], pI: [92, 70], pD: [104, 70] },
    { ropa: '#3a8a7a', capucha: '#5ad8a8', ojos: '#e8fff4', falda: '#2a6a5a', ancho: 7 });
  // los Gemelos del Alba, espalda con espalda, con el sol y la luna
  aura(c, '#ffd870', 42, 48, 10); aura(c, '#c8d8ff', 82, 48, 10);
  forma(c, '#ffd870', elipse(42, 48, 5, 5)); forma(c, '#e8ecff', elipse(82, 48, 5, 5)); forma(c, '#0e2a2a', elipse(84, 46, 4, 4), false);
  persona(c, { cab: [56, 54], cue: [57, 59], cad: [58, 70], mI: [44, 52], mD: [60, 64], pI: [52, 79], pD: [60, 79] },
    { ropa: '#ffd870', pelo: '#f2c230', ancho: 6 });
  persona(c, { cab: [68, 54], cue: [67, 59], cad: [66, 70], mI: [80, 52], mD: [64, 64], pI: [72, 79], pD: [64, 79] },
    { ropa: '#a0b8e8', pelo: '#e8ecff', ancho: 6 });
}
function colmillo(c: C) {
  fondo(c, '#0a0a14', '#2a2a3a'); estrellas(c, 26);
  aura(c, '#e8ecff', 34, 26, 30); forma(c, '#eef2ff', elipse(34, 26, 20, 20), false); forma(c, '#d0d8e8', varias(elipse(28, 20, 4, 3), elipse(40, 30, 5, 4), elipse(36, 16, 2, 2)), false); // luna enorme
  for (let x = 0; x < W; x += 9) forma(c, '#141420', poli([[x, 66], [x + 4, 46 - (x % 3) * 4], [x + 8, 66]]), false); // pinos
  forma(c, '#c8d0dc', poli([[0, 70], [128, 66], [128, 80], [0, 80]]), false);
  // el Cuervo de las Batallas con las alas abiertas
  aura(c, '#8a6aaa', 103, 14, 18); forma(c, '#3e3a56', varias(poli([[100, 14], [78, 4], [86, 12], [74, 14], [92, 18]]), poli([[106, 14], [128, 4], [120, 12], [128, 16], [112, 18]]), elipse(103, 16, 5, 3), poli([[106, 15], [112, 14], [107, 17]])));
  R(c, '#c8902c', 110, 14, 2, 1); R(c, '#ff4a2a', 106, 15, 1, 1);
  // la Loba de la Luna aúlla sobre la roca, contra la luna
  forma(c, '#5a5a6a', poli([[6, 66], [12, 54], [30, 52], [36, 66]]));
  persona(c, { cab: [24, 32], cue: [22, 37], cad: [20, 50], mI: [12, 38], mD: [30, 42], pI: [16, 54], pD: [26, 54] },
    { ropa: '#e8eef4', capucha: '#c8d0d8', ojos: '#9ad8ff', ancho: 6, capa: [[22, 36], [8, 40], [10, 54], [24, 52]], capaCol: '#a8b0bc' });
  forma(c, '#c8d0d8', poli([[22, 28], [30, 20], [28, 30]])); // hocico de la capucha al cielo
  for (let i = 0; i < 4; i++) { c.strokeStyle = 'rgba(232,240,255,0.6)'; c.beginPath(); c.arc(30, 20, 4 + i * 3, -Math.PI * 0.6, -Math.PI * 0.1); c.stroke(); } // aullido
  // el Alfa Gris salta en diagonal
  for (let i = 0; i < 6; i++) R(c, 'rgba(200,208,216,0.6)', 34 + i * 2, 46 + i * 3, 12, 1); // estela
  forma(c, '#c8d0d8', varias(elipse(70, 46, 18, 8, -0.35), elipse(88, 34, 7, 6, -0.4), poli([[92, 30], [102, 28], [94, 36]]), poli([[84, 28], [86, 20], [89, 28]]), poli([[52, 54], [38, 62], [54, 50]])));
  forma(c, '#c8d0d8', varias(linea([[80, 44], [94, 50], [100, 46]], 4), linea([[76, 48], [86, 58], [92, 56]], 4), linea([[58, 52], [50, 64], [44, 70]], 4), linea([[62, 54], [58, 66], [52, 72]], 4)));
  forma(c, '#e8eef4', elipse(70, 49, 12, 3, -0.35), false);
  R(c, '#ff3a2a', 90, 31, 2, 1); forma(c, '#ffffff', poli([[96, 33], [101, 32], [97, 35]]), false);
  // el Viejo Colmillo alza el hacha, delante a la derecha
  persona(c, { cab: [112, 52], cue: [112, 57], cad: [112, 68], mI: [104, 60], mD: [120, 48], pI: [106, 79], rodI: [108, 74], pD: [118, 79] },
    { ropa: '#7a7a84', pelo: '#e8e8f0', barba: '#e8e8f0', ancho: 8, capa: [[112, 56], [100, 54], [102, 72], [116, 66]], capaCol: '#a8a8b4' });
  forma(c, '#5a4030', linea([[120, 48], [124, 32]], 2)); forma(c, '#c8d4e0', poli([[122, 30], [128, 28], [128, 38], [124, 36]]));
}

const ESCENA: Record<IdHielo, (c: C) => void> = { escarcha, mamut, aurora, colmillo };
export function retratoPanteon(id: IdHielo): HTMLCanvasElement {
  const ya = cache.get(id); if (ya) return ya;
  const cv = lienzo(), c = cv.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  ESCENA[id](c);
  R(c, O, 0, 0, W, 1); R(c, O, 0, H - 1, W, 1); R(c, O, 0, 0, 1, H); R(c, O, W - 1, 0, 1, H);
  cache.set(id, cv);
  return cv;
}
