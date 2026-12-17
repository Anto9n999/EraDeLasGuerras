// v0.99.166-168 — RETRATO DE GRUPO de cada panteón del norte. v0.99.168 (pedido del usuario: «tienen que tener la calidad
// de los otros dioses»): cada dios es un BUSTO hecho con la misma técnica que los dioses del panteón (render/dioses.ts):
// capas pixelizadas con luz arriba-izquierda, sombra abajo-derecha y contorno oscuro, y los ojos y brillos encima.
// Los cuatro bustos se juntan delante de un fondo propio de su reino (glaciares, atardecer, aurora, luna): los dos de los
// lados un poco más atrás y más altos, los dos del centro delante. Cada uno tiene una silueta muy distinta (corona de hielo,
// casco con cuernos, velo, oso; mamut, capucha de pieles, plumas, máscara de hueso; cintas de aurora, hilos, dos caras, ojo;
// lobo con melena, piel de loba, cuervo, viejo tuerto con hacha).
import type { IdHielo } from '../juego/reinosHielo';
import { Capa, procesar, ojo, ojoBrillante, hombros, cuerno, cara, boca, type Pt } from './dioses';

const W = 172, H = 96;
interface L { parte: (f: (k: Capa) => void, contorno?: string) => void; det: Capa }
type Fig = (l: L) => void;

// ---------------- Señores del Invierno ----------------
const reinaBlanca: Fig = (l) => {
  l.parte((k) => k.poly('#f4fbff', [[37, 30], [59, 30], [66, 66], [62, 92], [34, 92], [30, 66]]), '#2a4a7a');
  l.parte((k) => { hombros(k, '#cfe6fa', 22, 22); for (let i = -2; i <= 2; i++) k.poly('#9ad8ff', [[48 + i * 7 - 3, 80], [48 + i * 7, 64 + Math.abs(i) * 3], [48 + i * 7 + 3, 80]]); }, '#2a4a7a');
  l.parte((k) => cara(k, '#e4f0fa', 48, 43, 9, 11), '#2a4a7a');
  l.parte((k) => k.poly('#ffffff', [[38, 36], [48, 30], [58, 36], [58, 44], [55, 38], [48, 35], [41, 38], [38, 46]]), '#2a4a7a');
  l.parte((k) => { k.R('#bfeaff', 38, 30, 20, 3); for (let i = 0; i < 7; i++) { const x = 38.5 + i * 3.2, h = i === 3 ? 20 : i % 2 ? 9 : 14; k.poly('#bfeaff', [[x - 1.8, 31], [x, 31 - h], [x + 1.8, 31]]); } }, '#2a4a7a');
  const d = l.det; ojoBrillante(d, 42, 42, '#5ac8ff', 3, 2); ojoBrillante(d, 51, 42, '#5ac8ff', 3, 2); boca(d, '#8aa8c8', 48, 50, 3);
  d.elip('#5ac8ff', 48, 29, 1.5, 1.5); d.px('#ffffff', 48, 28); d.R('#ffffff99', 40, 14, 1, 6); d.R('#bfeaff', 46, 74, 4, 3); d.px('#ffffff', 47, 74);
  for (const [x, y] of [[28, 20], [68, 26], [24, 50], [72, 52], [30, 36]] as Pt[]) { d.px('#ffffff', x, y); d.px('#ffffff99', x - 1, y); d.px('#ffffff99', x + 1, y); d.px('#ffffff99', x, y - 1); d.px('#ffffff99', x, y + 1); }
};
const herrero: Fig = (l) => {
  l.parte((k) => { k.linea('#6a4a2a', [[26, 96], [24, 40]], 3); k.R('#9ab8d0', 15, 30, 18, 11); k.R('#cfeaff', 15, 30, 18, 3); }, '#1a2a3a');
  l.parte((k) => { hombros(k, '#4a6a8a', 24, 24); k.elip('#6a8aa8', 29, 78, 9, 6); k.elip('#6a8aa8', 67, 78, 9, 6); }, '#1a2a3a');
  l.parte((k) => cara(k, '#c8a890', 48, 45, 9, 10));
  l.parte((k) => k.poly('#e8f4ff', [[38, 48], [58, 48], [57, 60], [54, 55], [52, 68], [48, 57], [44, 68], [42, 55], [39, 60]]), '#2a4a6a');
  l.parte((k) => { k.elip('#7a98b8', 48, 37, 12, 8); k.R('#7a98b8', 36, 37, 24, 4); k.R('#5a7898', 47, 37, 2, 9); cuerno(k, '#cfeaff', 37, 36, -1, 0.75); cuerno(k, '#cfeaff', 59, 36, 1, 0.75); }, '#1a2a3a');
  const d = l.det; ojo(d, 41, 44, '#3a6a9a'); ojo(d, 51, 44, '#3a6a9a'); d.R('#6a4a3a', 40, 42, 4, 1); d.R('#6a4a3a', 52, 42, 4, 1);
  for (const x of [38, 43, 53, 58]) d.R('#e8c84a', x, 38, 1, 1); for (const [x, y] of [[24, 77], [29, 74], [34, 77], [62, 77], [67, 74], [72, 77]] as Pt[]) d.R('#e8c84a', x, y, 1, 1);
  d.R('#e8c84a', 40, 86, 16, 2); d.R('#7fe0ff', 46, 85, 4, 4); d.R('#ffffff', 47, 85, 1, 1);
};
const damaVentisca: Fig = (l) => {
  l.parte((k) => { k.curva('#dff0ff', [[24, 90], [16, 60], [26, 34], [44, 20]], 3); k.curva('#dff0ff', [[72, 90], [80, 62], [70, 40], [56, 30]], 2); }, '#6a8ab0');
  l.parte((k) => k.poly('#b8d8f0', [[48, 18], [61, 28], [64, 58], [70, 96], [26, 96], [32, 58], [35, 28]]), '#2a4a7a');
  l.parte((k) => k.elip('#1a2a44', 48, 43, 9, 11));
  l.parte((k) => cara(k, '#eef6ff', 48, 44, 7, 8));
  l.parte((k) => { k.poly('#ffffff', [[38, 47], [58, 47], [60, 55], [48, 59], [36, 55]]); k.poly('#ffffff', [[57, 52], [80, 44], [86, 50], [80, 52], [84, 56], [62, 58]]); }, '#4a6a9a');
  const d = l.det; ojoBrillante(d, 43, 43, '#9ad8ff', 3, 1); ojoBrillante(d, 51, 43, '#9ad8ff', 3, 1);
  const copo = (x: number, y: number) => { d.R('#ffffff', x - 2, y, 5, 1); d.R('#ffffff', x, y - 2, 1, 5); d.px('#9ad8ff', x, y); };
  copo(48, 70); copo(20, 30); copo(76, 34); copo(30, 60); copo(66, 72); for (let i = 0; i < 6; i++) d.R('#ffffff88', 34 + i * 6, 22 + (i % 2) * 4, 3, 1);
};
const guardian: Fig = (l) => {
  l.parte((k) => { for (const [b, t, c] of [[[24, 84], [20, 58], [32, 76]], [[72, 84], [76, 58], [64, 76]], [[32, 74], [30, 48], [40, 68]], [[64, 74], [66, 48], [56, 68]]] as Pt[][]) k.poly('#9ad8ff', [b, t, c]); }, '#2a4a7a');
  l.parte((k) => hombros(k, '#8aa8c4', 26, 26), '#1a2a3a');
  l.parte((k) => { k.elip('#b8d0e4', 35, 33, 5, 5); k.elip('#b8d0e4', 61, 33, 5, 5); k.elip('#b8d0e4', 48, 46, 15, 13); }, '#1a2a3a');
  l.parte((k) => k.elip('#dbe8f4', 48, 54, 8, 6), '#1a2a3a');
  const d = l.det; d.elip('#6a8aa8', 35, 33, 2, 2); d.elip('#6a8aa8', 61, 33, 2, 2); ojoBrillante(d, 39, 43, '#5ac8ff', 3, 2); ojoBrillante(d, 54, 43, '#5ac8ff', 3, 2);
  d.elip('#1a2a3a', 48, 51, 3, 2); d.px('#8aa8c4', 47, 50); d.R('#2a3a4a', 48, 53, 1, 3); d.R('#2a3a4a', 44, 57, 9, 1); d.R('#ffffff', 44, 58, 1, 2); d.R('#ffffff', 52, 58, 1, 2);
  d.R('#ffffff66', 38, 38, 6, 1); for (const [x, y] of [[20, 58], [30, 48], [66, 48], [76, 58]] as Pt[]) d.px('#ffffff', x, y + 2);
};
// ---------------- Padres de la Manada ----------------
const granMamut: Fig = (l) => {
  l.parte((k) => { k.curva('#f2c230', [[39, 58], [27, 70], [28, 86], [40, 84]], 4); k.curva('#f2c230', [[57, 58], [69, 70], [68, 86], [56, 84]], 4); }, '#5a3a04');
  l.parte((k) => hombros(k, '#5a3a24', 28, 24), '#1a0a04');
  l.parte((k) => { k.elip('#6a4a30', 30, 46, 8, 11); k.elip('#6a4a30', 66, 46, 8, 11); k.elip('#7a5638', 48, 41, 15, 14); k.elip('#7a5638', 48, 30, 11, 10); }, '#1a0a04');
  l.parte((k) => k.curva('#7a5638', [[48, 48], [48, 64], [44, 76], [52, 86]], 7), '#1a0a04');
  l.parte((k) => { k.R('#f2c230', 38, 27, 20, 3); k.poly('#f2c230', [[44, 27], [48, 17], [52, 27]]); }, '#5a3a04');
  const d = l.det; ojo(d, 39, 42, '#2a1a0a'); ojo(d, 54, 42, '#2a1a0a'); d.R('#3a2010', 38, 40, 5, 1); d.R('#3a2010', 54, 40, 5, 1);
  d.elip('#c83a2a', 48, 23, 1.5, 1.5); d.px('#ffffff', 48, 22); for (let i = 0; i < 4; i++) d.R('#4a2a14', 45, 58 + i * 6, 6, 1);
  for (let i = 0; i < 9; i++) d.R('#3a2414', 24 + i * 6, 82 + (i % 2) * 3, 1, 8); d.R('#ffe8a0', 30, 70, 1, 4); d.R('#ffe8a0', 66, 70, 1, 4);
};
const madrePieles: Fig = (l) => {
  l.parte((k) => { k.poly('#d8c098', [[34, 30], [31, 14], [41, 24]]); k.poly('#d8c098', [[62, 30], [65, 14], [55, 24]]); k.elip('#d8c098', 48, 42, 17, 18); }, '#3a2410');
  l.parte((k) => { hombros(k, '#a8885a', 26, 24); k.R('#e8dcc0', 22, 82, 52, 5); }, '#3a2410');
  l.parte((k) => k.elip('#5a3a24', 48, 42, 12, 13));
  l.parte((k) => { k.linea('#5a3a24', [[39, 46], [37, 62], [38, 76]], 4); k.linea('#5a3a24', [[57, 46], [59, 62], [58, 76]], 4); }, '#2a1408');
  l.parte((k) => cara(k, '#d8a882', 48, 44, 8, 10), '#3a1a08');
  l.parte((k) => { for (let i = 0; i < 7; i++) { const x = 36 + i * 4, y = 76 + Math.abs(i - 3); k.poly('#f4f0d8', [[x - 1.5, y], [x, y + 5], [x + 1.5, y]]); } }, '#3a2410');
  const d = l.det; ojo(d, 42, 43, '#5a3a1a'); ojo(d, 51, 43, '#5a3a1a'); d.R('#c87a5a', 41, 48, 2, 1); d.R('#c87a5a', 54, 48, 2, 1); d.R('#a85a4a', 46, 52, 4, 1); d.px('#a85a4a', 45, 51); d.px('#a85a4a', 50, 51);
  d.R('#c83a2a', 36, 74, 4, 2); d.R('#c83a2a', 56, 74, 4, 2); for (let i = 0; i < 8; i++) d.R('#b8a078', 34 + i * 4, 26 + (i % 2) * 2, 1, 3); d.R('#c8a24a', 46, 30, 4, 2);
};
const cazador: Fig = (l) => {
  l.parte((k) => { k.poly('#e8dcc0', [[44, 30], [36, 6], [46, 24]]); k.poly('#c83a2a', [[48, 28], [48, 2], [52, 26]]); k.poly('#e8dcc0', [[52, 30], [62, 8], [56, 28]]); }, '#3a1a08');
  l.parte((k) => { k.linea('#8a6a3a', [[20, 96], [20, 10]], 2); k.poly('#c8d0d8', [[17, 12], [20, 0], [23, 12], [20, 16]]); }, '#1a0a04');
  l.parte((k) => { hombros(k, '#6a4a30', 22, 22); k.linea('#3a2410', [[30, 80], [62, 96]], 3); }, '#1a0a04');
  l.parte((k) => { k.elip('#2a1a0a', 48, 38, 10, 9); k.poly('#2a1a0a', [[56, 40], [66, 56], [60, 60], [56, 48]]); }, '#0a0400');
  l.parte((k) => cara(k, '#c8946a', 48, 43, 8, 10), '#2a1408');
  l.parte((k) => k.elip('#c8946a', 20, 62, 3, 4), '#2a1408');
  const d = l.det; d.R('#c83a2a', 39, 40, 18, 2); d.R('#c83a2a', 47, 36, 2, 4); ojo(d, 42, 43, '#3a2a0a'); ojo(d, 51, 43, '#3a2a0a'); d.R('#2a1408', 41, 42, 4, 1); d.R('#2a1408', 51, 42, 4, 1);
  d.R('#6a3a2a', 46, 51, 4, 1); d.R('#e8dcc0', 24, 84, 3, 3); d.R('#e8dcc0', 34, 88, 3, 3); d.R('#c8a24a', 64, 82, 4, 4); d.R('#ffffff99', 19, 4, 1, 6);
};
const viejaFuego: Fig = (l) => {
  l.parte((k) => k.poly('#5a3a2a', [[48, 14], [63, 28], [66, 62], [72, 96], [24, 96], [30, 62], [33, 28]]), '#1a0a04');
  l.parte((k) => k.elip('#1a0a04', 48, 42, 10, 12));
  l.parte((k) => { cuerno(k, '#e8dcc0', 42, 32, -1, 0.65); cuerno(k, '#e8dcc0', 54, 32, 1, 0.65); k.elip('#e8dcc0', 48, 42, 8, 10); k.R('#e8dcc0', 43, 48, 10, 6); }, '#2a1a08');
  l.parte((k) => { k.elip('#c8946a', 36, 80, 4, 3); k.elip('#c8946a', 60, 80, 4, 3); k.elip('#3a2a1a', 48, 84, 13, 5); }, '#1a0a04');
  l.parte((k) => k.poly('#ff7a2a', [[38, 82], [41, 70], [45, 76], [48, 60], [52, 76], [56, 68], [59, 82]]), '#6a1a04');
  const d = l.det; d.poly('#ffd060', [[42, 82], [45, 72], [48, 78], [51, 68], [54, 82]]); d.R('#1a0a04', 43, 39, 3, 3); d.R('#1a0a04', 50, 39, 3, 3); d.px('#ff8a2a', 44, 40); d.px('#ff8a2a', 51, 40);
  d.R('#1a0a04', 47, 45, 2, 2); for (let i = 0; i < 5; i++) d.R('#1a0a04', 44 + i * 2, 51, 1, 2);
  for (const [x, y] of [[40, 56], [56, 52], [46, 50], [60, 60], [36, 62], [52, 46]] as Pt[]) d.px(x % 4 ? '#ffd060' : '#ff8a2a', x, y);
  for (let i = 0; i < 5; i++) d.R('#ff8a2a', 34 + i * 7, 90, 2, 1);
};
// ---------------- Coro de la Aurora ----------------
const vozVerde: Fig = (l) => {
  l.parte((k) => { const cs = ['#3affa8', '#c8a0ff', '#7affc8', '#a0f0ff', '#3affa8']; cs.forEach((c, i) => { const s = i - 2; k.curva(c, [[48 + s * 4, 34], [48 + s * 10, 18], [48 + s * 6, 8], [48 + s * 16, 0]], 3.5); }); }, '#0a3a2a');
  l.parte((k) => { hombros(k, '#2a8a6a', 22, 22); k.poly('#7affc8', [[40, 74], [48, 92], [56, 74]]); }, '#0a2a1a');
  l.parte((k) => cara(k, '#9af0c8', 48, 43, 8, 10), '#0a3a2a');
  l.parte((k) => k.poly('#3affa8', [[39, 38], [48, 33], [57, 38], [57, 46], [53, 39], [43, 39], [39, 46]]), '#0a3a2a');
  const d = l.det; d.R('#0a3a2a', 42, 44, 4, 1); d.px('#0a3a2a', 42, 43); d.R('#0a3a2a', 51, 44, 4, 1); d.px('#0a3a2a', 54, 43); d.elip('#0a2a1a', 48, 51, 2, 2.5); d.elip('#ffffff', 48, 36, 1.2, 1.2);
  d.g.strokeStyle = '#e8fff4aa'; d.g.lineWidth = 1; for (let i = 1; i <= 3; i++) { d.g.beginPath(); d.g.arc(48, 51, 4 + i * 5, Math.PI * 0.15, Math.PI * 0.85); d.g.stroke(); }
};
const tejedor: Fig = (l) => {
  l.parte((k) => k.poly('#2a6a5a', [[48, 12], [62, 30], [64, 60], [70, 96], [26, 96], [32, 60], [34, 30]]), '#0a1a1a');
  l.parte((k) => k.elip('#0a1414', 48, 44, 8, 10));
  l.parte((k) => { k.elip('#9ae8c8', 32, 72, 3, 3); k.elip('#9ae8c8', 64, 72, 3, 3); }, '#0a2a1a');
  const d = l.det; ojoBrillante(d, 43, 43, '#c8a0ff', 3, 1); ojoBrillante(d, 51, 43, '#c8a0ff', 3, 1);
  const cs = ['#7affc8', '#c8a0ff', '#3affa8', '#a0f0ff', '#ffd870'];
  cs.forEach((c, i) => { d.g.strokeStyle = c; d.g.lineWidth = 1; d.g.beginPath(); d.g.moveTo(32, 72); d.g.quadraticCurveTo(18 - i * 2, 40, 4 + i * 6, 0); d.g.stroke(); d.g.beginPath(); d.g.moveTo(64, 72); d.g.quadraticCurveTo(78 + i * 2, 40, 92 - i * 6, 0); d.g.stroke(); });
  for (const [x, y] of [[38, 66], [56, 70], [44, 82], [60, 86], [34, 88], [52, 76], [48, 24], [40, 92], [58, 94]] as Pt[]) { d.px('#ffffff', x, y); d.px('#a0f0ff88', x - 1, y); d.px('#a0f0ff88', x + 1, y); d.px('#a0f0ff88', x, y - 1); d.px('#a0f0ff88', x, y + 1); }
  d.R('#c8a0ff', 36, 58, 24, 2); d.elip('#ffd870', 48, 59, 2, 2); d.px('#ffffff', 48, 58); for (let i = 0; i < 4; i++) d.R('#5ad8a8', 40 + i * 5, 26 + i * 0, 2, 1);
};
const gemelos: Fig = (l) => {
  l.parte((k) => { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.poly('#ffb040', [[30 + Math.cos(a - 0.3) * 9, 28 + Math.sin(a - 0.3) * 9], [30 + Math.cos(a) * 15, 28 + Math.sin(a) * 15], [30 + Math.cos(a + 0.3) * 9, 28 + Math.sin(a + 0.3) * 9]]); } k.elip('#ffd870', 30, 28, 9, 9); }, '#6a3a04');
  l.parte((k) => { k.elip('#e8ecff', 66, 28, 10, 10); k.g.globalCompositeOperation = 'destination-out'; k.elip('#000', 71, 24, 8, 8); k.g.globalCompositeOperation = 'source-over'; }, '#2a3a6a');
  l.parte((k) => { hombros(k, '#a0b8e8', 24, 22); k.poly('#ffd870', [[24, 96], [28, 80], [38, 74], [48, 74], [48, 96]]); }, '#1a1a3a');
  l.parte((k) => { cara(k, '#f8d8a8', 41, 46, 7, 9); k.poly('#f2c230', [[33, 44], [41, 35], [49, 42], [47, 38], [41, 37], [34, 50]]); }, '#3a2a0a');
  l.parte((k) => { cara(k, '#dfe6f4', 55, 46, 7, 9); k.poly('#ffffff', [[63, 44], [55, 35], [47, 42], [49, 38], [55, 37], [62, 50]]); }, '#2a2a4a');
  const d = l.det; ojo(d, 37, 46, '#c8821a'); ojo(d, 56, 46, '#4a6ac8'); boca(d, '#c8645a', 41, 53, 3); boca(d, '#7a7aa8', 55, 53, 3);
  d.R('#ffffff', 47, 74, 2, 22); d.elip('#ffd870', 48, 82, 2, 2); d.px('#ffffff', 30, 25); d.px('#ffffff', 62, 24);
};
const ojoEstrellado: Fig = (l) => {
  l.parte((k) => { for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 16 : 24; k.poly('#e8fff4', [[48 + Math.cos(a - 0.12) * 12, 40 + Math.sin(a - 0.12) * 12], [48 + Math.cos(a) * r, 40 + Math.sin(a) * r], [48 + Math.cos(a + 0.12) * 12, 40 + Math.sin(a + 0.12) * 12]]); } }, '#1a4a4a');
  l.parte((k) => { hombros(k, '#1a3a4a', 24, 24); k.poly('#2a5a6a', [[36, 74], [48, 96], [60, 74]]); }, '#0a1414');
  l.parte((k) => k.elip('#2a5a5a', 48, 41, 13, 13), '#0a1414');
  l.parte((k) => k.poly('#f4fff8', [[35, 41], [42, 35], [54, 35], [61, 41], [54, 47], [42, 47]]), '#0a2a2a');
  const d = l.det; d.elip('#2a8a7a', 48, 41, 5, 5); d.elip('#7affc8', 48, 41, 3, 3); d.elip('#0a1a1a', 48, 41, 1.5, 1.5); d.R('#ffffff', 46, 39, 1, 1);
  for (let i = 0; i < 4; i++) d.R('#0a2a2a', 38 + i * 6, 49, 1, 2);
  for (const [x, y] of [[32, 80], [44, 86], [58, 82], [66, 90], [38, 92], [52, 92], [28, 90]] as Pt[]) { d.px('#ffffff', x, y); d.px('#a0f0ff88', x - 1, y); d.px('#a0f0ff88', x + 1, y); }
  ojoBrillante(d, 30, 79, '#7affc8', 2, 1); ojoBrillante(d, 65, 79, '#7affc8', 2, 1);
};
// ---------------- Jauría Eterna ----------------
const alfaGris: Fig = (l) => {
  l.parte((k) => { const p: Pt[] = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (0.85 + i / 14 * 1.3), r = i % 2 ? 17 : 23; p.push([48 + Math.cos(a) * r, 50 + Math.sin(a) * r]); } p.push([66, 70], [30, 70]); k.poly('#a8b0bc', p); }, '#14141c');
  l.parte((k) => { hombros(k, '#4a4a5a', 26, 22); k.R('#5a5a6a', 30, 74, 36, 5); }, '#14141c');
  l.parte((k) => { k.poly('#c8d0d8', [[36, 38], [34, 20], [44, 32]]); k.poly('#c8d0d8', [[60, 38], [62, 20], [52, 32]]); k.elip('#c8d0d8', 48, 43, 12, 11); k.poly('#c8d0d8', [[41, 46], [55, 46], [53, 62], [43, 62]]); }, '#14141c');
  l.parte((k) => k.poly('#eef2f6', [[43, 50], [53, 50], [52, 62], [44, 62]]), '#5a5a6a');
  const d = l.det; d.R('#8a9098', 36, 24, 2, 6); d.R('#8a9098', 58, 24, 2, 6); ojoBrillante(d, 40, 42, '#ff3a2a', 4, 2); ojoBrillante(d, 52, 42, '#ff3a2a', 4, 2);
  d.R('#5a5a6a', 46, 38, 4, 1); d.elip('#14141c', 48, 60, 3, 2); d.px('#8a8a9a', 47, 59); d.R('#14141c', 48, 62, 1, 2);
  for (let i = 0; i < 6; i++) d.px('#c84a4a', 53 + i, 36 + i); for (let i = 0; i < 6; i++) d.poly('#c8d0d8', [[32 + i * 6, 74], [34 + i * 6, 70], [36 + i * 6, 74]]);
  for (let i = 0; i < 5; i++) d.R('#c8d0d8', 32 + i * 8, 75, 1, 1);
};
const lobaLuna: Fig = (l) => {
  l.parte((k) => k.poly('#e8eef4', [[33, 40], [35, 18], [41, 26], [48, 22], [55, 26], [61, 18], [63, 40], [67, 70], [62, 96], [34, 96], [29, 70]]), '#2a3a4a');
  l.parte((k) => { hombros(k, '#5a6a8a', 22, 22); k.poly('#c8d0d8', [[30, 96], [32, 80], [40, 76], [36, 96]]); k.poly('#c8d0d8', [[66, 96], [64, 80], [56, 76], [60, 96]]); }, '#1a2a3a');
  l.parte((k) => k.poly('#1a1a2a', [[38, 38], [58, 38], [60, 70], [54, 66], [42, 66], [36, 70]]));
  l.parte((k) => cara(k, '#eef0f4', 48, 46, 8, 10), '#2a2a3a');
  l.parte((k) => { k.elip('#c8d8ff', 48, 36, 4, 4); k.g.globalCompositeOperation = 'destination-out'; k.elip('#000', 50, 35, 3, 3); k.g.globalCompositeOperation = 'source-over'; }, '#2a3a6a');
  const d = l.det; d.R('#9ad8ff', 40, 27, 2, 1); d.R('#9ad8ff', 55, 27, 2, 1); d.R('#2a3a4a', 46, 24, 4, 2);
  ojo(d, 42, 46, '#5a8aca'); ojo(d, 51, 46, '#5a8aca'); d.R('#1a1a2a', 41, 44, 4, 1); d.R('#1a1a2a', 52, 44, 4, 1); d.R('#b85a7a', 46, 53, 4, 1); d.R('#c8d8ff', 36, 70, 1, 1);
  for (let i = 0; i < 5; i++) d.R('#ffffff', 38 + i * 5, 80, 1, 2);
};
const cuervo: Fig = (l) => {
  l.parte((k) => { for (const s of [-1, 1]) { const e = s > 0 ? 0.55 : 1, X = (v: number) => 48 + s * (12 + (v - 12) * e); k.poly('#2a2a3a', [[X(12), 70], [X(30), 34 + (1 - e) * 30], [X(44), 30 + (1 - e) * 30], [X(38), 50 + (1 - e) * 16], [X(44), 56 + (1 - e) * 12], [X(34), 66], [X(40), 76], [X(22), 84]]); } }, '#0a0a10');
  l.parte((k) => hombros(k, '#2a2a34', 22, 22), '#0a0a10');
  l.parte((k) => { k.poly('#3a3a4c', [[40, 30], [44, 20], [48, 28], [52, 18], [56, 30]]); k.elip('#3a3a4c', 48, 42, 10, 11); }, '#0a0a10');
  l.parte((k) => k.poly('#c8902c', [[43, 45], [53, 45], [48, 64]]), '#3a2004');
  const d = l.det; ojoBrillante(d, 41, 40, '#ff4a2a', 3, 2); ojoBrillante(d, 52, 40, '#ff4a2a', 3, 2); d.R('#ffe08a', 46, 46, 1, 6);
  for (let i = 0; i < 5; i++) { d.R('#5a5a74', 48 - 16 - i * 5, 40 + i * 6, 3, 1); d.R('#5a5a74', 48 + 14 + i * 5, 40 + i * 6, 3, 1); }
  d.g.strokeStyle = '#c8902c'; d.g.lineWidth = 1; d.g.beginPath(); d.g.arc(48, 70, 9, 0.2, Math.PI - 0.2); d.g.stroke(); d.R('#e8c84a', 46, 78, 4, 4); d.R('#c83a2a', 47, 79, 2, 2);
};
const viejoColmillo: Fig = (l) => {
  l.parte((k) => { k.linea('#5a4030', [[74, 96], [72, 18]], 3); k.poly('#c8d4e0', [[72, 20], [86, 12], [88, 36], [72, 32]]); }, '#14141c');
  l.parte((k) => { hombros(k, '#6a6a74', 24, 24); k.elip('#a8a8b4', 30, 78, 10, 6); k.elip('#a8a8b4', 66, 78, 10, 6); }, '#14141c');
  l.parte((k) => { k.poly('#e8e8f0', [[37, 34], [48, 28], [59, 34], [62, 58], [57, 50], [39, 50], [34, 58]]); }, '#3a3a4a');
  l.parte((k) => cara(k, '#c8a088', 48, 43, 9, 11), '#2a1a10');
  l.parte((k) => k.poly('#f0f0f6', [[38, 48], [58, 48], [57, 64], [52, 76], [48, 70], [44, 76], [39, 64]]), '#3a3a4a');
  const d = l.det; d.R('#1a1a1a', 40, 41, 6, 4); d.R('#1a1a1a', 36, 39, 24, 1); ojo(d, 51, 42, '#5a7aaa'); d.R('#e8e8f0', 50, 40, 5, 1);
  d.R('#8a4a3a', 44, 36, 1, 3); d.R('#8a4a3a', 44, 46, 1, 3); d.R('#6a3a2a', 46, 51, 4, 1);
  d.R('#c8902c', 43, 66, 3, 2); d.R('#c8902c', 50, 66, 3, 2); for (let i = 0; i < 6; i++) d.poly('#f4f0d8', [[32 + i * 6, 84], [34 + i * 6, 90], [36 + i * 6, 84]]);
  d.R('#ffffff99', 76, 16, 6, 1);
};

const FIGURAS: Record<IdHielo, [Fig, Fig, Fig, Fig]> = {
  escarcha: [reinaBlanca, herrero, damaVentisca, guardian],
  mamut: [granMamut, madrePieles, cazador, viejaFuego],
  aurora: [vozVerde, tejedor, gemelos, ojoEstrellado],
  colmillo: [alfaGris, lobaLuna, cuervo, viejoColmillo],
};

// ---------------- fondos de cada reino ----------------
type G = CanvasRenderingContext2D;
function degradado(g: G, c1: string, c2: string, cx: number, cy: number) {
  const gr = g.createRadialGradient(cx, cy, 4, cx, cy, 110); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const im = g.getImageData(0, 0, W, H), d = im.data; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) d[i + j] = Math.round(d[i + j] / 16) * 16; g.putImageData(im, 0, 0);
}
const rnd = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const FONDO: Record<IdHielo, (g: G) => void> = {
  escarcha: (g) => {
    degradado(g, '#7ab8e8', '#0c1a34', 86, 30);
    g.fillStyle = '#4a78a8'; g.beginPath(); g.moveTo(0, 70); [[14, 36], [30, 52], [52, 24], [72, 50], [96, 30], [118, 54], [140, 26], [160, 46], [172, 38], [172, 96], [0, 96]].forEach(([x, y]) => g.lineTo(x, y)); g.fill();
    g.fillStyle = '#cfe6fa'; for (const [x, y] of [[14, 36], [52, 24], [96, 30], [140, 26]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 8); g.lineTo(x - 6, y + 8); g.fill(); }
    const r = rnd(11); g.fillStyle = '#ffffff'; for (let i = 0; i < 50; i++) g.fillRect(Math.floor(r() * W), Math.floor(r() * H), 1, 1);
  },
  mamut: (g) => {
    degradado(g, '#ffc86a', '#3a1424', 86, 50);
    g.fillStyle = '#ffe8a0'; g.beginPath(); g.arc(86, 52, 22, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffd070'; g.fillRect(64, 54, 44, 2); g.fillRect(66, 60, 40, 2);
    g.fillStyle = '#5a2a24'; g.beginPath(); g.moveTo(0, 74); [[30, 64], [60, 70], [100, 60], [140, 68], [172, 62], [172, 96], [0, 96]].forEach(([x, y]) => g.lineTo(x, y)); g.fill();
    const r = rnd(7); for (let i = 0; i < 14; i++) { g.fillStyle = '#3a1a14'; const x = Math.floor(r() * W), y = 20 + Math.floor(r() * 30); g.fillRect(x, y, 2, 1); g.fillRect(x + 2, y - 1, 1, 1); g.fillRect(x - 1, y - 1, 1, 1); } // aves
  },
  aurora: (g) => {
    degradado(g, '#1a4a4a', '#04080c', 86, 20);
    const r = rnd(5); g.fillStyle = '#ffffff'; for (let i = 0; i < 60; i++) g.fillRect(Math.floor(r() * W), Math.floor(r() * H), 1, 1);
    for (const [y0, col, amp] of [[10, '#3affa8', 7], [22, '#c8a0ff', 5], [32, '#7affc8', 6]] as const) for (let x = 0; x < W; x++) { const y = Math.round(y0 + Math.sin(x / 13 + y0) * amp); g.globalAlpha = 0.25; g.fillStyle = col; g.fillRect(x, y, 1, 14); g.globalAlpha = 0.6; g.fillRect(x, y, 1, 2); }
    g.globalAlpha = 1;
  },
  colmillo: (g) => {
    degradado(g, '#4a4a6a', '#08080e', 86, 34);
    g.fillStyle = '#c8d0e888'; g.beginPath(); g.arc(86, 36, 34, 0, Math.PI * 2); g.fill(); g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(86, 36, 30, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d0d8ea'; for (const [x, y, r] of [[76, 28, 5], [96, 44, 6], [92, 22, 3]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#10101a'; for (let x = 0; x < W; x += 8) { g.beginPath(); g.moveTo(x, 80); g.lineTo(x + 4, 52 - (x % 3) * 5); g.lineTo(x + 8, 80); g.fill(); }
    const r = rnd(3); g.fillStyle = '#ffffff'; for (let i = 0; i < 30; i++) g.fillRect(Math.floor(r() * W), Math.floor(r() * 50), 1, 1);
  },
};

/** Un busto suelto (96×96, fondo transparente) con la técnica de los dioses. */
function busto(f: Fig): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = 96; c.height = 96; const g = c.getContext('2d')!;
  const det = new Capa();
  f({ det, parte: (dib, contorno) => { const k = new Capa(); dib(k); procesar(k, contorno); g.drawImage(k.c, 0, 0); } });
  g.drawImage(det.c, 0, 0); return c;
}
const cache = new Map<IdHielo, HTMLCanvasElement>();
/** Retrato de grupo (172×96): los dos de los lados detrás y más altos, el jefe y el segundo delante. */
export function retratoPanteon(id: IdHielo): HTMLCanvasElement {
  const ya = cache.get(id); if (ya) return ya;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d')!; g.imageSmoothingEnabled = false;
  FONDO[id](g);
  const [m0, m1, m2, m3] = FIGURAS[id];
  for (const [f, x] of [[m2, -14], [m3, 90]] as [Fig, number][]) {
    const b = busto(f), bg = b.getContext('2d')!; bg.globalCompositeOperation = 'source-atop'; bg.fillStyle = '#0a0a1a40'; bg.fillRect(0, 0, 96, 96);
    g.drawImage(b, x, -8);
  }
  g.drawImage(busto(m1), 62, 4); g.drawImage(busto(m0), 18, 2);
  g.fillStyle = '#00000066'; g.fillRect(0, 0, W, 1); g.fillRect(0, 0, 1, H); g.fillRect(0, H - 1, W, 1); g.fillRect(W - 1, 0, 1, H);
  cache.set(id, cv); return cv;
}
