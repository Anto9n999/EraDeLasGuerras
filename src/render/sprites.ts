// Pixel art hecho a mano: cada sprite es una lista de filas; cada letra es un color de su paleta.
import { T, NUM_TIPOS, azar } from '../mundo/mundo';
import { BIOMAS_Z5 } from '../juego/z5';

export const TS = 16; // píxeles por casilla

const tono = (hex: string, k: number) => '#' + [1, 3, 5].map((o) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(o, o + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
export const COLOR_TIPO = [
  '#245ca0', '#3a7cc4', '#3e86cc', '#4690d4', '#ecd99a', '#7cc456', '#4e9a40', '#3a8034', '#98bc5e',
  '#a39684', '#eef3f8', '#e8cf86', '#c9c068', '#bccab4', '#6a8a4e', '#5e4a44', '#dcefff', '#58b4c8', '#a8744e', '#c9c2b4', '#bfe6ff',
  '#2f5f45', '#b8b070', '#4a6a3a', '#b8623a', '#1a1210',
  '#5a5550', '#2e3a5a', '#7a8ab0', '#24201c', '#6a5a48', '#b8863a',
  '#163e6e',
  '#cfe4ee', // v0.99.149: mar helado (banquisa)
  '#d8e6ee', '#4a4a52', '#8a7a8a', '#a8d0ec', '#d8d0b0', // v0.99.190: escarcha, géiseres, turbera, agujas, estepa del mamut
  '#8a8478', // v0.99.191: alta montaña (roca de las cordilleras)
  // v0.99.296: biomas exclusivos por zona
  '#8aa860', '#4a3a34', '#3f6a58', '#b0a48a', '#4a2a22', '#b4542e', '#4a5a40', '#d6ecf6', '#a8c4d8', '#2a5a2a', '#6fb24e',
  '#dcecf4', '#e8eef2', // v0.99.306: hielo grueso y desierto nevado (Z5)
  '#4a4452', ...BIOMAS_Z5.map((b) => tono(b.color, 0.62)), '#7a6a8a', '#235f8c', '#c8481f', // v0.99.308: capa subterránea (pared, 20 suelos, salida, agua oscura, lava)
  '#9ad87e', '#fcc8e6', // v0.99.332: prado de los unicornios y glaciar de cristal rosa (Z5, únicos)
];

export function lienzo(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

export function arte(filas: string[], pal: Record<string, string>) {
  const w = Math.max(...filas.map((f) => f.length));
  const { c, ctx } = lienzo(w, filas.length);
  filas.forEach((f, y) => {
    for (let x = 0; x < f.length; x++) {
      const col = pal[f[x]];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  });
  return c;
}
const espejo = (filas: string[]) => filas.map((f) => [...f].reverse().join(''));

// ---------------- Casillas de terreno (4 variantes cada una) ----------------
type Motivo = (ctx: CanvasRenderingContext2D, r: (n: number) => number, v: number) => void;
const px = (ctx: CanvasRenderingContext2D, c: string, x: number, y: number, w = 1, h = 1) => {
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w, h);
};
const motas = (cols: string[], n: number): Motivo => (ctx, r) => {
  for (let i = 0; i < n; i++) px(ctx, cols[i % cols.length], Math.floor(r(i * 2) * 16), Math.floor(r(i * 2 + 1) * 16));
};
const MOTIVOS: Record<number, Motivo> = {
  [T.PROFUNDO]: (ctx, r) => { for (let i = 0; i < 2; i++) { const x = Math.floor(r(i) * 12), y = Math.floor(r(i + 9) * 14); px(ctx, '#2a5d9c', x, y, 3, 1); px(ctx, '#2a5d9c', x + 3, y + 1, 2, 1); } },
  [T.COSTA]: (ctx, r) => { for (let i = 0; i < 2; i++) { const x = Math.floor(r(i) * 12), y = Math.floor(r(i + 9) * 14); px(ctx, '#5a99d6', x, y, 3, 1); px(ctx, '#5a99d6', x + 3, y + 1, 2, 1); } },
  [T.LAGO]: (ctx, r) => { const x = Math.floor(r(1) * 11), y = Math.floor(r(2) * 14); px(ctx, '#62a4da', x, y, 4, 1); },
  [T.RIO]: (ctx, r) => { const x = Math.floor(r(1) * 11), y = Math.floor(r(2) * 14); px(ctx, '#6cb0e2', x, y, 3, 1); px(ctx, '#6cb0e2', x + 6, (y + 7) % 15, 2, 1); },
  [T.ARENA]: motas(['#d6c07a', '#f1e2a8'], 10),
  [T.PRADERA]: (ctx, r, v) => {
    for (let i = 0; i < 5; i++) { const x = Math.floor(r(i) * 14) + 1, y = Math.floor(r(i + 7) * 13) + 2; px(ctx, '#7dbd52', x, y); px(ctx, '#7dbd52', x - 1, y - 1); px(ctx, '#7dbd52', x + 1, y - 1); }
    motas(['#5b973b'], 6)(ctx, (n) => r(n + 30), v);
    if (v === 3) { px(ctx, '#f2e45c', 4, 5); px(ctx, '#ffffff', 11, 10); px(ctx, '#e8708a', 7, 12); }
  },
  [T.BOSQUE]: motas(['#356e2c', '#4a8a3a'], 14),
  [T.SELVA]: motas(['#265c25', '#3a7a32'], 16),
  [T.COLINA]: motas(['#6e9446', '#93b862'], 10),
  [T.MONTANA]: motas(['#7a6e60', '#a09484'], 14),
  [T.CUMBRE]: motas(['#d4dde8', '#ffffff'], 10),
  [T.DESIERTO]: (ctx, r) => { for (let i = 0; i < 3; i++) { const y = Math.floor(r(i) * 14) + 1, x = Math.floor(r(i + 5) * 8); px(ctx, '#d1ad5e', x, y, 6, 1); px(ctx, '#efd394', x + 1, y - 1, 4, 1); } },
  [T.SABANA]: (ctx, r) => { for (let i = 0; i < 6; i++) { const x = Math.floor(r(i) * 15), y = Math.floor(r(i + 6) * 13) + 2; px(ctx, '#d6cc72', x, y, 1, 2); px(ctx, '#9f9a48', x + 1, y + 1); } },
  [T.TUNDRA]: (ctx, r) => { motas(['#9aa996', '#c3cfbf'], 10)(ctx, r, 0); const x = Math.floor(r(40) * 10), y = Math.floor(r(41) * 12); px(ctx, '#eef3f0', x, y, 4, 2); },
  [T.CIENAGA]: (ctx, r) => { motas(['#3f5735', '#62804f'], 10)(ctx, r, 0); const x = Math.floor(r(40) * 9), y = Math.floor(r(41) * 11); px(ctx, '#4d7470', x, y, 6, 3); px(ctx, '#6a9590', x + 1, y, 3, 1); },
  [T.VOLCAN]: (ctx, r, v) => { motas(['#433430', '#6a524b'], 12)(ctx, r, 0); if (v === 3) { px(ctx, '#e0562a', 4, 7, 5, 1); px(ctx, '#ffb347', 6, 7, 2, 1); px(ctx, '#e0562a', 8, 8, 3, 1); } },
  [T.GLACIAR]: (ctx, r) => { motas(['#c3e0ee', '#f4fbff'], 8)(ctx, r, 0); const x = Math.floor(r(3) * 8); px(ctx, '#a9cddf', x, 8, 5, 1); px(ctx, '#a9cddf', x + 5, 9, 3, 1); },
  [T.TAIGA]: (ctx, r) => { motas(['#27503a', '#3a6e50'], 10)(ctx, r, 0); const x = Math.floor(r(40) * 10), y = Math.floor(r(41) * 12); px(ctx, '#e8f0ee', x, y, 3, 1); },
  [T.ESTEPA]: (ctx, r) => { motas(['#a8a45a', '#c8c27a'], 10)(ctx, r, 0); for (let i = 0; i < 4; i++) { const x = Math.floor(r(i) * 15), y = Math.floor(r(i + 6) * 13) + 2; px(ctx, '#8a8640', x, y, 1, 2); } },
  [T.MANGLAR]: (ctx, r) => { motas(['#3a5a34', '#58784a'], 10)(ctx, r, 0); const x = Math.floor(r(40) * 9), y = Math.floor(r(41) * 11); px(ctx, '#3f6a60', x, y, 6, 3); px(ctx, '#5a8a78', x + 1, y, 3, 1); },
  [T.TIERRAS_ROJAS]: (ctx, r) => { motas(['#a8522e', '#c8724a'], 10)(ctx, r, 0); const y = Math.floor(r(40) * 12) + 2; px(ctx, '#d89a6a', 0, y, 16, 1); px(ctx, '#8a3e22', 0, y + 1, 16, 1); },
  [T.ABISMO]: (ctx, r) => { motas(['#0a0606', '#2a1410'], 14)(ctx, r, 0); const x = Math.floor(r(41) * 12) + 2; px(ctx, '#c8401e', x, 9, 2, 1); px(ctx, '#ff8a3a', x, 10, 1, 1); },
  [T.ARRECIFE]: (ctx, r) => { motas(['#e98a9a', '#f6f2e0', '#3e9bb0'], 12)(ctx, r, 0); },
  // v0.99.13: Tierras Reinadas
  [T.CENIZA]: (ctx, r, v) => { motas(['#46423e', '#76706a', '#8a847c'], 12)(ctx, r, 0); if (v === 2) { px(ctx, '#c8401e', 6, 9, 2, 1); px(ctx, '#ff8a3a', 6, 9, 1, 1); } },
  [T.BOSQUE_ARCANO]: (ctx, r, v) => { motas(['#232c48', '#3a4a70', '#2a3456'], 10)(ctx, r, 0); const x = Math.floor(r(40) * 12) + 1, y = Math.floor(r(41) * 12) + 1; px(ctx, '#7fe0ff', x, y, 1, 1); if (v > 1) px(ctx, '#c47aff', (x + 7) % 15, (y + 5) % 15, 1, 1); },
  [T.CRISTALES]: (ctx, r) => { motas(['#6a789c', '#8a98c0', '#9aa8d0'], 10)(ctx, r, 0); const x = Math.floor(r(40) * 11) + 2, y = Math.floor(r(41) * 10) + 3; px(ctx, '#bfe8ff', x, y, 2, 2); px(ctx, '#ffffff', x, y, 1, 1); },
  [T.BREA]: (ctx, r, v) => { motas(['#14110e', '#2e2620', '#3a3028'], 10)(ctx, r, 0); const x = Math.floor(r(40) * 9) + 2, y = Math.floor(r(41) * 9) + 3; px(ctx, '#4a4038', x, y, 4, 2); if (v === 1) px(ctx, '#6a8a9a', x + 1, y, 1, 1); },
  [T.CHATARRAL]: (ctx, r) => { motas(['#5a4a3a', '#7a6650', '#8a5a3a'], 10)(ctx, r, 0); const x = Math.floor(r(40) * 10) + 1, y = Math.floor(r(41) * 11) + 2; px(ctx, '#a0582a', x, y, 4, 1); px(ctx, '#5a5e66', x + 1, y + 1, 2, 2); },
  [T.MAR_BRAVO]: (ctx, r) => { for (let i = 0; i < 3; i++) { const x = Math.floor(r(i) * 11), y = Math.floor(r(i + 9) * 14); px(ctx, '#0e2e56', x, y + 1, 5, 1); px(ctx, '#e8f2ff', x + 1, y, 3, 1); } },
  [T.MAR_HELADO]: (ctx, r) => { motas(['#e4f0f6', '#b8d4e2', '#f6fbff'], 12)(ctx, r, 0); const x = Math.floor(r(40) * 10), y = Math.floor(r(41) * 13) + 1; px(ctx, '#8ab4ca', x, y, 5, 1); px(ctx, '#8ab4ca', x + 4, y + 1, 1, 1); },
  [T.CALZADA]: (ctx) => { px(ctx, '#8a5a24', 0, 0, 16, 1); px(ctx, '#8a5a24', 0, 15, 16, 1); for (const x of [0, 8]) px(ctx, '#d8a850', x + 1, 2, 6, 12); px(ctx, '#5a4636', 7, 1, 2, 14); for (const y of [4, 11]) { px(ctx, '#f0c870', 3, y, 1, 1); px(ctx, '#f0c870', 11, y, 1, 1); } },
  // v0.99.190: biomas del norte
  [T.BOSQUE_ESCARCHA]: (ctx, r) => { motas(['#c8dae6', '#e8f2f8', '#b0c8da'], 12)(ctx, r, 0); const x = Math.floor(r(40) * 11) + 1, y = Math.floor(r(41) * 12) + 2; px(ctx, '#ffffff', x, y, 2, 1); px(ctx, '#8ab0ca', x + 1, y + 1, 1, 1); },
  [T.GEISERES]: (ctx, r, v) => { motas(['#3a3a42', '#55555e', '#4a4248'], 12)(ctx, r, 0); const x = Math.floor(r(40) * 9) + 2, y = Math.floor(r(41) * 9) + 3; px(ctx, '#2a8a9a', x, y, 4, 2); px(ctx, '#6ad8e0', x + 1, y, 2, 1); px(ctx, '#d8c070', x - 1, y + 2, 6, 1); if (v === 1) px(ctx, '#e8eef2', x + 1, y - 2, 1, 1); },
  [T.TURBERA_HELADA]: (ctx, r) => { motas(['#7a6a78', '#94848e', '#6a5a5e'], 12)(ctx, r, 0); const x = Math.floor(r(40) * 9) + 1, y = Math.floor(r(41) * 11) + 2; px(ctx, '#c0dcea', x, y, 6, 2); px(ctx, '#f0f8ff', x + 1, y, 3, 1); px(ctx, '#5a7a4a', x + 7, y - 1, 1, 3); },
  [T.AGUJAS_HIELO]: (ctx, r) => { motas(['#9ac8e8', '#bfe2f6', '#86b4d8'], 12)(ctx, r, 0); const x = Math.floor(r(40) * 12) + 2, y = Math.floor(r(41) * 8) + 4; px(ctx, '#e8f8ff', x, y, 1, 4); px(ctx, '#5a8ac0', x + 1, y + 1, 1, 3); },
  [T.ESTEPA_MAMUT]: (ctx, r) => { motas(['#e8e4d4', '#c8b880', '#f0ece0'], 12)(ctx, r, 0); for (let i = 0; i < 4; i++) { const x = Math.floor(r(i) * 15), y = Math.floor(r(i + 6) * 12) + 3; px(ctx, '#a89050', x, y, 1, 2); px(ctx, '#d8c070', x, y - 1, 1, 1); } },
  // v0.99.191: roca gris de las cordilleras con vetas, liquen y piedrecitas sueltas
  [T.ALTA_MONTANA]: (ctx, r) => { motas(['#7c766c', '#9a9488', '#6a645c'], 16)(ctx, r, 0); const y = Math.floor(r(30) * 10) + 3; px(ctx, '#5c564e', 1, y, 7, 1); px(ctx, '#a8a296', 2, y - 1, 5, 1); for (let i = 0; i < 3; i++) px(ctx, i ? '#b8b2a6' : '#8a9a5a', Math.floor(r(i + 40) * 14) + 1, Math.floor(r(i + 50) * 14) + 1, 2, 1); },
  // v0.99.296: biomas exclusivos por zona
  [T.ISLA_ACANTILADO]: (ctx, r) => { motas(['#8aa860', '#a4c070', '#7a9854'], 12)(ctx, r, 0); const x = Math.floor(r(40) * 10), y = Math.floor(r(41) * 12) + 1; px(ctx, '#c8d89a', x, y, 3, 1); px(ctx, '#8a8070', x + 5, y + 2, 2, 1); },
  [T.ISLA_VOLCANICA]: (ctx, r, v) => { motas(['#2e2622', '#4a3a34', '#3a302c'], 12)(ctx, r, 0); const x = Math.floor(r(40) * 10) + 1, y = Math.floor(r(41) * 11) + 2; px(ctx, '#d8402a', x, y, 3, 1); px(ctx, '#ffa040', x + 1, y, 1, 1); if (v === 2) px(ctx, '#e8d8b8', 11, 3, 2, 1); },
  [T.BOSQUE_SUMERGIDO]: (ctx, r) => { motas(['#3f6a58', '#4f8068', '#34584a'], 10)(ctx, r, 0); for (let i = 0; i < 3; i++) { const x = Math.floor(r(i) * 11) + 1, y = Math.floor(r(i + 7) * 11) + 2; px(ctx, '#5fa0b8', x, y, 4, 2); px(ctx, '#a8dcec', x + 1, y, 2, 1); } },
  [T.PILAR]: (ctx, r) => { motas(['#b0a48a', '#c8bca0', '#9a8e76'], 14)(ctx, r, 0); const y = Math.floor(r(30) * 10) + 3; px(ctx, '#8a7e68', 1, y, 8, 1); px(ctx, '#d8ceb4', 3, y - 1, 5, 1); },
  [T.GRIETA_DRAGONES]: (ctx, r, v) => { motas(['#4a2a22', '#6a3a2e', '#3a1e1a'], 12)(ctx, r, 0); const x = Math.floor(r(40) * 10) + 2, y = Math.floor(r(41) * 10) + 3; px(ctx, '#e0562a', x, y, 4, 1); px(ctx, '#ffb347', x + 1, y, 2, 1); if (v === 1) { px(ctx, '#e8dcc0', 11, 4, 1, 3); px(ctx, '#e8dcc0', 10, 5, 3, 1); } },
  [T.CANON]: (ctx, r) => { motas(['#b4542e', '#c8683c', '#9a4426'], 10)(ctx, r, 0); for (let i = 0; i < 2; i++) { const y = Math.floor(r(i + 20) * 12) + 2; px(ctx, '#e0a070', 0, y, 16, 1); px(ctx, '#7a3a20', 0, y + 1, 16, 1); } },
  [T.BOSQUE_PILARES]: (ctx, r) => { motas(['#4a5a40', '#5a6c4c', '#3e4c36'], 12)(ctx, r, 0); const x = Math.floor(r(40) * 11) + 1, y = Math.floor(r(41) * 11) + 2; px(ctx, '#8a8a78', x, y, 3, 2); px(ctx, '#b8b8a4', x, y, 1, 1); },
  [T.ICEBERG]: (ctx, r) => { motas(['#d6ecf6', '#eef8fc', '#bcdcec'], 10)(ctx, r, 0); const x = Math.floor(r(40) * 9) + 1, y = Math.floor(r(41) * 11) + 2; px(ctx, '#8ac0dc', x, y, 5, 1); px(ctx, '#ffffff', x + 1, y - 1, 3, 1); },
  [T.MONTANA_HIELO]: (ctx, r) => { motas(['#a8c4d8', '#c4dae8', '#8cacc4'], 14)(ctx, r, 0); const y = Math.floor(r(30) * 10) + 3; px(ctx, '#e8f4fc', 1, y, 7, 1); px(ctx, '#6a8aa4', 2, y + 1, 5, 1); },
  [T.SECUOYAS]: (ctx, r) => { motas(['#2a5a2a', '#3a6e34', '#224a24'], 14)(ctx, r, 0); const x = Math.floor(r(40) * 11) + 1, y = Math.floor(r(41) * 11) + 2; px(ctx, '#7a4a2a', x, y, 2, 2); px(ctx, '#4a8a3a', x + 3, y + 1, 3, 1); },
  [T.PRADO_MARINO]: (ctx, r) => { motas(['#6fb24e', '#86c860', '#5ea244'], 10)(ctx, r, 0); for (let i = 0; i < 3; i++) { const x = Math.floor(r(i) * 14) + 1, y = Math.floor(r(i + 5) * 12) + 2; px(ctx, '#e8f0c8', x, y, 1, 1); px(ctx, '#4a8a38', x, y + 1, 1, 1); } },
};

// v0.99.308: capa subterránea de la Z5: la pared es de bloques oscuros; cada suelo, motas de su color; agua y lava con destellos
// v0.99.326: las cuevas se ven como la superficie: suelo claro del color del bioma con motas, matas y piedrecitas; la roca es una pared de bloques con luz arriba
MOTIVOS[T.PARED_SUBT] = (ctx, r) => {
  for (let j = 0; j < 4; j++) { const dx = (j & 1) * 4; for (let i = 0; i < 3; i++) { const c = r(j * 3 + i); px(ctx, c > 0.6 ? '#5e5870' : c > 0.25 ? '#524c62' : '#463f55', dx + i * 8 - 4, j * 4, 7, 3); px(ctx, '#6e6884', dx + i * 8 - 4, j * 4, 7, 1); px(ctx, '#2e2a38', dx + i * 8 - 4, j * 4 + 3, 7, 1); } }
  px(ctx, '#7a748c', Math.floor(r(5) * 12), Math.floor(r(6) * 12), 2, 1);
};
BIOMAS_Z5.forEach((b, i) => {
  MOTIVOS[T.PARED_SUBT + 1 + i] = (ctx, r, v) => {
    motas([tono(b.color, 0.86), tono(b.color, 0.42), tono(b.color, 1.05), tono(b.color, 0.52)], 28)(ctx, r, v);
    for (let k = 0; k < 2; k++) { const x = Math.floor(r(30 + k) * 13) + 1, y = Math.floor(r(34 + k) * 12) + 2; px(ctx, tono(b.color, 1.15), x, y, 1, 2); px(ctx, tono(b.color, 0.95), x + 1, y + 1, 1, 1); px(ctx, tono(b.color, 0.45), x - 1, y + 2, 3, 1); } // matitas
    if (r(40) > 0.78) { const x = Math.floor(r(41) * 11) + 2, y = Math.floor(r(42) * 10) + 3; px(ctx, '#00000030', x, y + 2, 4, 1); px(ctx, tono(b.suelo, 1.9), x, y, 3, 2); px(ctx, tono(b.suelo, 2.4), x, y, 3, 1); } // piedra suelta
  };
});
// v0.99.332: prado de los unicornios (hierba fresca con flores de colores) y glaciar rosa (hielo con vetas rosas, moradas y azules)
MOTIVOS[T.PRADO_UNICORNIO] = (ctx, r) => { motas(['#86c86c', '#aee28e', '#7abc62', '#c4ee9e'], 22)(ctx, r, 0); for (let k = 0; k < 3; k++) { const x = Math.floor(r(50 + k) * 13) + 1, y = Math.floor(r(54 + k) * 13) + 1; px(ctx, ['#ffb8e0', '#c8a8ff', '#ffffff', '#ffe070'][Math.floor(r(58 + k) * 4)], x, y, 1, 1); } };
MOTIVOS[T.HIELO_ROSA] = (ctx, r) => { motas(['#f6d6ea', '#eac0dc', '#fae8f4', '#dcc8f0'], 16)(ctx, r, 0); const y = Math.floor(r(30) * 10) + 3, x = Math.floor(r(31) * 6); px(ctx, '#ffffff', x, y, 7, 1); px(ctx, r(32) > 0.5 ? '#c890e8' : '#90c8f0', x + 1, y + 1, 5, 1); if (r(33) > 0.6) px(ctx, '#ff9ad0', Math.floor(r(34) * 13), Math.floor(r(35) * 13), 2, 1); };
MOTIVOS[T.SALIDA_SUBT] = (ctx) => { px(ctx, '#3a3040', 2, 2, 12, 12); for (let k = 0; k < 4; k++) px(ctx, k % 2 ? '#a08cb0' : '#d8c8e8', 3, 3 + k * 3, 10, 2); px(ctx, '#f2c230', 7, 1, 2, 2); };
MOTIVOS[T.AGUA_SUBT] = (ctx, r) => { px(ctx, '#4a9ac8', Math.floor(r(1) * 10), Math.floor(r(2) * 14), 4, 1); px(ctx, '#1b4a6c', Math.floor(r(3) * 10), Math.floor(r(4) * 14), 5, 1); px(ctx, '#7ac0e4', Math.floor(r(7) * 11), Math.floor(r(8) * 14), 2, 1); };
MOTIVOS[T.LAVA_SUBT] = (ctx, r) => { px(ctx, '#f08a2a', Math.floor(r(1) * 10), Math.floor(r(2) * 14), 4, 2); px(ctx, '#ffd060', Math.floor(r(3) * 12), Math.floor(r(4) * 14), 2, 1); px(ctx, '#8a2a10', Math.floor(r(5) * 10), Math.floor(r(6) * 14), 5, 1); };

/** v0.99.332 (pedido del usuario): cristales del glaciar rosa de TODOS los tamaños: medianos, grandes y gigantes (hasta 6 veces
 *  más altos que los pequeños), muy alargados hacia arriba y estrechos. Un pico principal con dos caras (luz y sombra), vetas y
 *  filo blanco, y uno o dos picos más bajos al lado. cristalesAltos[tamaño 0-2][color 0-2]. */
export const cristalesAltos: HTMLCanvasElement[][] = [];
function cristalAlto(alto: number, ancho: number, pal: [string, string, string, string], sem: number): HTMLCanvasElement {
  const lados = [[-1, 0.55], [1, 0.4]] as const, W = ancho * 2 + 6, { c, ctx } = lienzo(W, alto + 2);
  const [luz, sombra, borde, veta] = pal, cx = Math.floor(W / 2);
  const pico = (x0: number, h: number, w: number) => {
    const base = alto + 1, punta = Math.round(h * 0.16);
    for (let y = 0; y < h; y++) {
      const t = y < punta ? (y + 1) / punta : 1, half = Math.max(1, Math.round((w / 2) * t)), yy = base - h + y;
      ctx.fillStyle = borde; ctx.fillRect(x0 - half - 1, yy, half * 2 + 2, 1);
      ctx.fillStyle = luz; ctx.fillRect(x0 - half, yy, half, 1);
      ctx.fillStyle = sombra; ctx.fillRect(x0, yy, half, 1);
      if (y > punta && (y * 7 + sem) % 11 === 0) { ctx.fillStyle = veta; ctx.fillRect(x0 - half + 1, yy, half * 2 - 2, 1); }
    }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x0 - 1, base - h, 1, Math.round(h * 0.85)); // filo que brilla
    ctx.fillStyle = borde; ctx.fillRect(x0 - Math.round(w / 2) - 1, base - h + punta, 1, h - punta);
  };
  for (const [lado, k] of lados) if ((sem + (lado > 0 ? 1 : 0)) % 3 !== 2) pico(cx + lado * Math.round(ancho * 0.6), Math.round(alto * k), Math.max(3, Math.round(ancho * 0.6)));
  pico(cx, alto, ancho);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(cx - ancho, alto + 1, ancho * 2, 1);
  return c;
}
function crearCristalesAltos() {
  const PAL: [string, string, string, string][] = [['#ffb8e4', '#d8609e', '#6a2a52', '#ffe0f2'], ['#d0b0ff', '#7a48c8', '#3a2060', '#ecdcff'], ['#b8e4ff', '#4a88d0', '#203a68', '#e4f4ff']];
  [[48, 10], [84, 14], [120, 18]].forEach(([h, w], t) => { cristalesAltos[t] = PAL.map((p, i) => cristalAlto(h, w, p, t * 3 + i)); });
}
/** v0.99.385: los árboles de letras se dibujan al doble de detalle: contornos redondeados (Scale2x), copa con bultos, racimos de hojas y
 *  borde oscuro. Se siguen escribiendo a 16×16; estos dibujos miden el doble, así que en el mapa van a mitad de escala. */
export const DOBLES = new WeakSet<HTMLCanvasElement>();
const oscurece = (hex: string, f: number) => { const n = parseInt(hex.slice(1), 16); return '#' + [16, 8, 0].map((d) => Math.round(((n >> d) & 255) * f).toString(16).padStart(2, '0')).join(''); };
export function arteArbol(filas: string[], pal: Record<string, string>, hojas = true) {
  const w = Math.max(...filas.map((f) => f.length)), h = filas.length, W = w * 2 + 2, H = h * 2 + 1, G: string[][] = Array.from({ length: H }, () => Array(W).fill('.'));
  const L = (x: number, y: number) => filas[y]?.[x] ?? '.';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = L(x, y), a = L(x, y - 1), b = L(x + 1, y), c = L(x - 1, y), d = L(x, y + 1), X = x * 2 + 1, Y = y * 2 + 1;
    G[Y][X] = c === a && c !== d && a !== b ? a : p; G[Y][X + 1] = a === b && a !== c && b !== d ? b : p;
    G[Y + 1][X] = d === c && d !== b && c !== a ? c : p; G[Y + 1][X + 1] = b === d && b !== a && d !== c ? d : p;
  }
  const copa = (q: string) => q === 'd' || q === 'g' || q === 'G' || q === 'H', en = (x: number, y: number) => G[y]?.[x] ?? '.', az = (x: number, y: number) => { let q = Math.imul(x * 73 + y * 179 + w * 7 + h, 2654435761); q ^= q >>> 15; return (q >>> 0) % 100; };
  if (hojas) {
    const bultos: [number, number][] = []; // la silueta deja de ser una bola: asoman ramilletes
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (en(x, y) === '.' && az(x >> 1, y >> 1) < 38 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => en(x + i, y + j) === 'd')) bultos.push([x, y]);
    for (const [x, y] of bultos) G[y][x] = 'd';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // racimos: arquitos de sombra con su brillo encima, al tresbolillo
      const q = G[y][x]; if (q !== 'G' && q !== 'g') continue;
      const fila = Math.floor(y / 4), m = (x + (fila & 1) * 3 + (az(fila, 5) & 1)) % 6, n = y % 4;
      if ((n === 3 && m > 0 && m < 4) || (n === 2 && (m === 0 || m === 4))) G[y][x] = q === 'G' ? 'g' : 'd';
      else if (n === 1 && m === 2 && q === 'G' && x < W * 0.62) G[y][x] = 'H';
    }
  }
  const orilla: [number, number][] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (copa(en(x, y)) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => en(x + i, y + j) === '.')) orilla.push([x, y]);
  for (const [x, y] of orilla) G[y][x] = 'k';
  const c = arte(G.map((f) => f.join('')), { ...pal, k: oscurece(pal.d ?? '#203020', 0.55) }); DOBLES.add(c); return c;
}
/** tiles[tipo][variante] = canvas 16x16 */
export const tiles: HTMLCanvasElement[][] = [];
export function crearTiles() {
  for (let t = 0; t < NUM_TIPOS; t++) {
    tiles[t] = [];
    for (let v = 0; v < 4; v++) {
      const { c, ctx } = lienzo(TS, TS);
      ctx.fillStyle = COLOR_TIPO[t];
      ctx.fillRect(0, 0, TS, TS);
      const r = (n: number) => azar(t * 31 + v, n, 4242);
      MOTIVOS[t]?.(ctx, r, v);
      tiles[t].push(c);
    }
  }
}

// ---------------- Decoración ----------------
const P_ARBOL = { d: '#24521f', g: '#2f6b2a', G: '#3f8a34', H: '#6cb04e', t: '#5a3a22', T: '#7d5230', s: 'rgba(0,0,0,0.22)' };
const P_SELVA = { d: '#173d18', g: '#1f5220', G: '#2c6e2a', H: '#4f9a3e', t: '#4a2f1c', T: '#6b4426', s: 'rgba(0,0,0,0.25)' };
const P_PINO_NIEVE = { d: '#1f4a2a', g: '#2a5e36', G: '#3a7445', H: '#f4f8fb', t: '#5a3a22', T: '#7d5230', s: 'rgba(0,0,0,0.2)' };
const P_ROCA = { k: '#3e362e', L: '#b3a796', D: '#7e7264', W: '#ffffff', w: '#cfd9e4' };
const ARBOL = [
  '.....dddddd.....', '...ddGGGGGGdd...', '..dGGGHHGGGGGd..', '.dGGHHHHGGGGGGd.', '.dGGHHGGGGGGGGd.',
  'dGGGGGGGGGGGGGGd', 'dGGGGGGGGGGGGGgd', 'dGGGGGGGGGGGGggd', 'dgGGGGGGGGGGgggd', '.dgGGGGGGGGgggd.',
  '.ddgggGGgggggdd.', '..ddggggggggdd..', '....dddttddd....', '......tTTt......', '......tTTt......', '....sstTTtss....',
];
const MANGLAR = [
  '................', '....dddddd......', '..ddGGGGGGdd....', '.dGGHHGGGGGGd...', 'dGGGHHGGGGGGGd..',
  'dGGGGGGGGGGGGd..', '.dgGGGGGGGGgd...', '..ddgggggggdd...', '.....dtTTtd.....', '....tTtTTtTt....',
  '...tT.tTTt.Tt...', '..tT..tTTt..Tt..', '.tT...tTTt...Tt.', '.t....t..t....t.', 'sss..ssssss..ss.', '................',
];
const PINO = [
  '.......dd.......', '......dGGd......', '.....dGHGGd.....', '......dGGd......', '.....dGHGGd.....',
  '....dGHGGGGd....', '.....dGGGGd.....', '....dGHGGGGd....', '...dGHGGGGGGd...', '..dGGGGGGGGgGd..',
  '...ddgggggggd...', '......tTTt......', '......tTTt......', '....sstTTtss....',
];
const MONTE = [
  '.......kk.......', '......kLLk......', '.....kLLLDk.....', '....kLLLLDDk....', '....kLLLDDDk....',
  '...kLLLLDDDDk...', '...kLLLDDDDDk...', '..kLLLLLDDDDDk..', '..kLLLLDDDDDDk..', '.kLLLLLDDDDDDDk.',
  '.kLLLLDDDDDDDDk.', 'kLLLLLDDDDDDDDDk', 'kkkkkkkkkkkkkkkk',
];
const CUMBRE = MONTE.map((f, i) => (i < 6 ? f.replace(/L/g, 'W').replace(/D/g, 'w') : f));
const COLINA = ['.....kkkkkk.....', '...kkHHHHGGkk...', '..kHHHHGGGGGGk..', '.kHHHGGGGGGGGGk.', 'kGGGGGGGGGGGGGgk'];
const P_COLINA = { k: '#5b7a36', H: '#9cc46a', G: '#7fa451', g: '#6a8c42' };
const CACTUS = ['...gg...', '...gG...', 'g..gG...', 'gG.gG..g', 'gGggG.gG', '.ggGGggG', '...gGg..', '...gG...', '..sgGs..'];
const P_CACTUS = { g: '#3b7a3a', G: '#5fa654', s: 'rgba(0,0,0,0.2)' };
const ACACIA = ['..dGGGGGGGGGd...', '.dGGHHGGGGGGGGd.', '..ddggggggggdd..', '......tt.t......', '.......tt.......', '.......tT.......', '.......tT.......', '.....sstTss.....'];
const P_ACACIA = { d: '#4f5f22', g: '#5f7429', G: '#7a8f34', H: '#a3b64e', t: '#5a3a22', T: '#7d5230', s: 'rgba(0,0,0,0.2)' };
const JUNCOS = ['.g...g..', '.g.g.g..', '.gGg.gG.', 'gGgGggG.', 'GgGgGgGg'];
const P_JUNCOS = { g: '#5e7a32', G: '#8aa64a' };
const ROCA = ['..kkk...', '.kLLDk..', 'kLLDDDk.', 'kkkkkkk.'];

export const deco = {} as Record<'lavaGrieta' | 'secuoya' | 'macizo' | 'pinoVerde' | 'arbolDesnudo' | 'arbolEscarcha' | 'arbolCerezo' | 'arbolBlanco' | 'arbolFlorido' | 'arbolOtonoN' | 'arbolOtonoA' | 'arbolOtonoR' | 'arbolOtonoV' | 'floresRosa' | 'floresAzul' | 'floresVerano' | 'hojas' | 'setasSuelo' | 'macizoNieve' | 'arbol' | 'selva' | 'pino' | 'monte' | 'cumbre' | 'colina' | 'cactus' | 'acacia' | 'juncos' | 'roca' | 'mata' | 'flores' | 'hierba' | 'hierbaSeca' | 'piedras' | 'nieve' | 'helecho' | 'tocon' | 'manglar' | 'vado' | 'charca' | 'arbolArcano' | 'cristal' | 'chatarra' | 'tuberia' | 'tocoCeniza' | 'burbujaBrea' | 'geiser' | 'agujaHielo' | 'charcoHelado' | 'hierbaNieve' | 'hueso' | 'canchal' | 'pinoTorcido' | 'cristalRosa' | 'cristalMorado' | 'cristalAzul' | 'floresArcoiris' | 'arbolNacar', HTMLCanvasElement>;
const MATA = ['...gGGg..', '..gGHHGg.', '.gGGGGGGg', 'gGGGGGGgg', '.gggggg..'];
const P_MATA = { g: '#2f6b2a', G: '#3f8a34', H: '#6cb04e' };
const FLORES = ['.y.....r.', 'yYy...rRr', '.y..w..r.', '.g.wWw.g.', '.g..w..g.', '..g.g.g..'];
const P_FLORES = { y: '#f2e45c', Y: '#fff8c0', r: '#e8708a', R: '#ffd0dc', w: '#ffffff', W: '#f2c230', g: '#4e9a40' };
const HIERBA = ['.g...g.', '.g.g.g.', 'gGgGgGg'];
const P_HIERBA = { g: '#4e9a40', G: '#6cb04e' };
const P_HIERBA_SECA = { g: '#9f9a48', G: '#d6cc72' };
const PIEDRAS = ['.kk..kk.', 'kLDk.kLk', '.kk...k.'];
const NIEVE = ['..ww..', '.wWWw.', 'wWWWWw'];
const HELECHO = ['g.g.g.g', '.gGgGg.', '..gGg..', '...g...'];
const ARBOL_DESNUDO = [
  '................', '...T.....T......', '....T...T.T.....', '.T...T.T.T......', '..T..TTT.T..T...', '...T.TTT.T.T....',
  '....TTTTTT......', '.....TTT........', '.....TTT........', '......TT........', '......TT........', '.....tTTt.......', '....sstTTtss....',
].map((f) => f.padEnd(16, '.'));
const P_DESNUDO = { T: '#6a4a34', t: '#3e2a1c', s: 'rgba(0,0,0,0.2)' };
const SETAS_SUELO = ['..r.....o.', '.rRr...oOo', '..w.....w.', '.g.w.g..g.', '..g.g.g...'];
const HOJAS = ['..o...y...', '.oOo.yYy.r', 'oOoOyYyYrR', '.o.o.y.y.r'];
export function crearDeco() {
  deco.macizo = montana(34, 24, false);
  deco.macizoNieve = montana(34, 26, true);
  deco.arbol = arteArbol(ARBOL, P_ARBOL);
  // v0.99.13: Tierras Reinadas
  deco.arbolArcano = (() => { const b = arte(ARBOL_DESNUDO, { T: '#3a4a70', t: '#1a2038', s: 'rgba(0,0,0,0.25)' }), { c, ctx } = lienzo(b.width, b.height); ctx.drawImage(b, 0, 0);
    for (const [x, y, k] of [[4, 3, '#7fe0ff'], [11, 2, '#c47aff'], [7, 5, '#7fe0ff'], [13, 6, '#7fe0ff'], [2, 7, '#c47aff']] as const) { ctx.fillStyle = k; ctx.fillRect(x, y, 1, 1); }
    return c; })();
  deco.cristal = arte(['....w...', '...wBw..', '..wBBbw.', '.w.BBb.w', 'wB.Bbb.B', 'BBwBbbbB', 'kkkkkkkk'], { w: '#ffffff', B: '#9ad8ff', b: '#5a8ad8', k: '#3a4058' });
  deco.chatarra = arte(['..kkkk..', '.kGggGk.', 'kGk..kGk', 'kg.kk.gk', 'kGk..kGk', '.kGggGkr', 'rrkkkkrr'], { k: '#2a2622', G: '#8a5a2a', g: '#b07a3a', r: '#7a3e1e' });
  deco.tuberia = arte(['........', 'kkkkkkkk', 'GgggggGk', 'GgggggGk', 'kkkkkkkk', '..k..k..', '..k..k..'], { k: '#2a2622', G: '#6a727e', g: '#9aa4b0' });
  deco.tocoCeniza = arte(['..kk..', '.kddk.', 'kddddk', 'kdrddk', 'kkkkkk'], { k: '#141010', d: '#3a3430', r: '#c8401e' });
  deco.burbujaBrea = arte(['.kkk.', 'kgggk', 'kgwgk', '.kkk.'], { k: '#0a0806', g: '#2e2620', w: '#6a8a9a' });
  // v0.99.190: adornos de los biomas del norte
  deco.geiser = arte(['....ww.....', '...wWWw.w..', '..wWWWwwWw.', '...wWWWWw..', '....wWw....', '.....w.....', '...bbbbb...', '..bccccccb.', '.bccCCcccb.', 'kbccccccbbk', 'kkddddddkkk'], { w: '#ffffff', W: '#dfe8ee', b: '#2a8a9a', c: '#6ad8e0', C: '#c8fff8', d: '#d8c070', k: '#2a2a30' });
  deco.agujaHielo = arte(['.....w......', '.....w......', '....wB......', '....wBb.....', '....wBb..w..', '...wBBb..wb.', '...wBBb..wb.', '...wBBb.wBb.', '..wBBBbbwBb.', '..wBBBb.wBbb', '.wBBBBbbwBBb', '.wBBBBbwBBBb', 'wBBBBBbwBBBb', 'wBBBBBbwBBBb', 'kkkkkkkkkkkk'], { w: '#ffffff', B: '#a8dcff', b: '#5a8ac0', k: '#3a5070' });
  // v0.99.332: cristales GIGANTES del glaciar rosa (rosa, morado y azul) y flores y árboles de nácar del prado de los unicornios
  const CRISTAL_G = ['......w.......', '.....wB.......', '.....wBb......', '....wBBb......', '....wBBb...w..', '....wBBb..wB..', '...wBBBb..wBb.', '...wBBBbb.wBb.', '...wBBBBb.wBb.', '..wBBBBbb.wBb.', '..wBBBBbbwBBb.', '..wBBBBbbwBBbb', '.wBBBBBbbwBBbb', '.wBBBBBbbwBBbb', '.wBBBBBbbwBBbb', 'wBBBBBBbbwBBbb', 'wBBBBBBbbwBBbb', 'wBBBBBBbbbwBbb', 'wBBBBBBbbbwBbb', 'kkkkkkkkkkkkkk'];
  deco.cristalRosa = arte(CRISTAL_G, { w: '#ffffff', B: '#ffa8dc', b: '#d0589c', k: '#6a2a52' });
  deco.cristalMorado = arte(CRISTAL_G.map((f) => f.split('').reverse().join('')), { w: '#ffffff', B: '#c8a0ff', b: '#7a48c8', k: '#3a2060' });
  deco.cristalAzul = arte(CRISTAL_G, { w: '#ffffff', B: '#a8dcff', b: '#4a88d0', k: '#203a68' });
  crearCristalesAltos();
  deco.floresArcoiris = arte(['.r..y..b.', 'rRr.Y.bBb', '.g.yYy.g.', '.g..g..g.', 'pg.vgv.gp', 'PgpVgVpgP', '.ggggggg.'], { r: '#ff7ab8', R: '#ffe0f0', y: '#ffd040', Y: '#fff4b0', b: '#7ab8ff', B: '#e0f0ff', p: '#c890ff', P: '#f4e4ff', v: '#ff9a5a', V: '#ffe0c8', g: '#5aa848' });
  deco.arbolNacar = arteArbol(ARBOL, { ...P_ARBOL, d: '#8a6aa8', g: '#c8b0e8', G: '#e8d8fc', H: '#ffffff', t: '#e8e0f0', T: '#ffffff' });
  deco.charcoHelado = arte(['.kkkkk..', 'kwwbbbk.', 'kwbbbbbk', '.kbbbwk.', '..kkkk..'], { k: '#5a4a52', w: '#ffffff', b: '#b8dcee' });
  deco.hierbaNieve = arte(['.y..y.', '.d.yd.', 'yd.dd.', 'dd.dd.', 'wwwwww'], { y: '#e8d080', d: '#a88a48', w: '#f4f8fa' });
  deco.hueso = arte(['.ww....', 'wwww...', '..www..', '...www.', '....wwW'], { w: '#efe6cc', W: '#c8bca0' });
  // v0.99.191: canchal (pedrera suelta al pie de las paredes) y pino torcido por el viento de las cordilleras
  deco.canchal = arte(['....gg......', '...gGGg..g..', '..gGGGgggGg.', '.gGGgGGgGGGg', 'gGGGgGGGgGGg', 'kkkkkkkkkkkk'], { g: '#6e685e', G: '#a29c90', k: '#4a453e' });
  deco.pinoTorcido = arte(['......vv....', '....vvVVv...', '...vVVvv....', '.....tvVVv..', '..vvVt.vv...', '.vVVvt......', '...vvtvv....', '..vVVVtVv...', '.....t......', '.....tt.....', 'kkkkkkkkk...'], { v: '#3a5a3a', V: '#5a7a4a', t: '#5a4030', k: '#4a453e' });
  deco.selva = arteArbol(ARBOL, P_SELVA);
  deco.manglar = arteArbol(MANGLAR, { ...P_SELVA, g: '#2a6a3a', G: '#3a8a4a', H: '#7ac060' });
  deco.pino = arteArbol(PINO, P_PINO_NIEVE);
  deco.pinoVerde = arteArbol(PINO, { ...P_PINO_NIEVE, H: '#5ea854' });
  deco.arbolDesnudo = arte(ARBOL_DESNUDO, P_DESNUDO);
  deco.arbolEscarcha = arteArbol(ARBOL, { ...P_ARBOL, d: '#4a5a6a', g: '#8aa0b0', G: '#d8e4ee', H: '#ffffff' });
  deco.arbolCerezo = arteArbol(ARBOL, { ...P_ARBOL, d: '#7a3a5a', g: '#d87aa0', G: '#f0a0c0', H: '#ffe0ec' });
  deco.arbolBlanco = arteArbol(ARBOL, { ...P_ARBOL, d: '#5a6a5a', g: '#cfd8c8', G: '#f0f4ee', H: '#ffffff' });
  deco.arbolFlorido = arteArbol(ARBOL, { ...P_ARBOL, g: '#3f8a34', G: '#6cb04e', H: '#f8c8e0' });
  deco.arbolOtonoN = arteArbol(ARBOL, { ...P_ARBOL, d: '#7a3a14', g: '#c8641e', G: '#e8802a', H: '#f8b050' });
  deco.arbolOtonoA = arteArbol(ARBOL, { ...P_ARBOL, d: '#8a6a14', g: '#d8a820', G: '#f0c830', H: '#fff0a0' });
  deco.arbolOtonoR = arteArbol(ARBOL, { ...P_ARBOL, d: '#6a1e16', g: '#a82a1e', G: '#c83a22', H: '#f07a50' });
  deco.arbolOtonoV = arteArbol(ARBOL, { ...P_ARBOL, d: '#4a5a1a', g: '#8a8a2a', G: '#a8a838', H: '#d8d070' });
  deco.floresRosa = arte(FLORES, { ...P_FLORES, y: '#f070a0', Y: '#ffd0e4', r: '#c050e0', R: '#f0c8ff' });
  deco.floresAzul = arte(FLORES, { ...P_FLORES, y: '#6a8af0', Y: '#d0dcff', r: '#f0f0ff', R: '#ffffff' });
  deco.floresVerano = arte(FLORES, { ...P_FLORES, y: '#f8a020', Y: '#ffe090', r: '#e8423e', R: '#ffb0a0' });
  deco.hojas = arte(HOJAS, { o: '#d8641e', O: '#f09040', y: '#e8b82a', Y: '#fff0a0', r: '#a82a1e', R: '#e8604a' });
  deco.setasSuelo = arte(SETAS_SUELO, { r: '#d8322e', R: '#f8f4e8', o: '#d8902a', O: '#f8d070', w: '#efe4cc', g: '#4e7a3a' });
  deco.monte = arte(MONTE, P_ROCA);
  deco.cumbre = arte(CUMBRE, P_ROCA);
  deco.colina = arte(COLINA, P_COLINA);
  deco.cactus = arte(CACTUS, P_CACTUS);
  deco.acacia = arte(ACACIA, P_ACACIA);
  deco.juncos = arte(JUNCOS, P_JUNCOS);
  deco.roca = arte(ROCA, P_ROCA);
  deco.mata = arte(MATA, P_MATA);
  deco.flores = arte(FLORES, P_FLORES);
  deco.hierba = arte(HIERBA, P_HIERBA);
  deco.lavaGrieta = arte(['.k..kk..', 'kkOkkOOk', 'kOOOOYOk', '.kkOOOk.', '...kkk..'], { k: '#2a1612', O: '#e0562a', Y: '#ffd070' });
  // v0.99.296: secuoya gigante: tronco rojizo altísimo y copa pequeña arriba (se ve desde lejos)
  {
    const W = 26, filas: string[] = [], copa = [6, 10, 14, 18, 20, 22, 22, 20, 16, 10];
    const centra = (f: string) => '.'.repeat(Math.floor((W - f.length) / 2)) + f + '.'.repeat(Math.ceil((W - f.length) / 2));
    copa.forEach((w, i) => filas.push(centra(Array.from({ length: w }, (_, k) => (k === 0 || k === w - 1 ? 'd' : (k + i) % 5 === 0 ? 'H' : (k * 3 + i) % 4 === 0 ? 'g' : 'G')).join(''))));
    for (let i = 0; i < 34; i++) filas.push(centra(i % 7 === 3 ? 'tTTTTTTTt' : i % 4 === 1 ? 'tTtTTTtTt' : 'tTTtTTTtt'));
    filas.push(centra('sstTTTTTTtss'), centra('ssssssssssss'));
    deco.secuoya = arte(filas, P_ARBOL);
  }
  deco.hierbaSeca = arte(HIERBA, P_HIERBA_SECA);
  deco.piedras = arte(PIEDRAS, P_ROCA);
  // v0.63: charca/canal del delta
  deco.charca = arte(['...kkkkkk.......', '.kkbbbbbbkkk....', 'kbbwbbbbbbbbkkk.', 'kbbbbbbbbwbbbbbk', '.kkbbbbbbbbbbkk.', '...kkkkkkkkkk...'], { k: '#5a7a4a', b: '#4f9ad8', w: '#bfe4f8' });
  // v0.60: vado: piedras pasaderas con espuma sobre el agua poco honda
  deco.vado = arte(['bbbbwbbbbbwbbbbb', 'bbbbbbbbbbbbbbbb', 'bbbkkwbbwbbbbbbb', 'bwkLDkbbbbbbbbbb', 'wbbkkbbbbbbbwbbb', 'bbbbbbbbbwbbbbbb', 'bbbbwbbbbbbbbbbb', 'bbbbbbwbbbbkkbbb', 'bbbbbbbbbbkLDkbb', 'bbbbbwbbbbbkkbbb', 'bbbbbbwbbbbbbbbb', 'bbbbbbbbwbbbbbbb', 'bwbbbkkbbbbbbbwb', 'bbwbkLDkbbbbbbbb', 'bbbbbkkbbbbbbbwb', 'bwbbbbwbbbbbbbbb'], { ...P_ROCA, w: '#e8f4fb', b: '#8ec4e6' });
  deco.nieve = arte(NIEVE, { w: '#c9d6e4', W: '#ffffff' });
  deco.helecho = arte(HELECHO, { g: '#1f5220', G: '#4f9a3e' });
  deco.tocon = arte(['..oooo..', '.oLlLlo.', '.oTTTTo.', 'ooTtTToo', 'sooooooss'], { o: '#3e2816', L: '#e0b47a', l: '#c8945a', T: '#7d5230', t: '#5a3a22', s: 'rgba(0,0,0,0.2)' });
}

/** Montaña grande pixel a pixel: ladera iluminada a la izquierda, sombra a la derecha, cresta y nieve opcional. */
function montana(w: number, h: number, nieve: boolean) {
  const { c, ctx } = lienzo(w, h);
  const cx = Math.floor(w / 2);
  for (let y = 0; y < h; y++) {
    const half = Math.max(1, Math.round(((y + 1) / h) * (w / 2)));
    for (let x = cx - half; x < cx + half; x++) {
      const borde = x === cx - half || x === cx + half - 1 || y === h - 1;
      const izq = x < cx - Math.round((y / h) * 2);
      const r = azar(x, y, w * 7 + (nieve ? 1 : 0));
      const alto = y < h * (nieve ? 0.42 : 0.18) + (r < 0.5 ? 1 : 0);
      let col = izq ? (r < 0.15 ? '#c4b8a6' : '#a89c8a') : r < 0.15 ? '#5e554a' : '#776b5d';
      if (alto) col = nieve ? (izq ? '#ffffff' : '#c9d6e4') : izq ? '#d2c7b5' : '#8a7e70';
      if (borde) col = '#3a3229';
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

// ---------------- El Rey ----------------
const P_REY = { o: '#2a1c14', s: '#f0c8a0', e: '#2a1c14', c: '#f2c230', C: '#c8901c', r: '#b8322e', R: '#82201e', w: '#f4efe6', b: '#4a3020', h: '#5a3a22' };
const REY_ABAJO = [
  '....c..cc..c....', '....cccccccc....', '....oCCCCCCo....', '...ohhhhhhhho...', '...ohssssssho...',
  '...osesssseso...', '...osssssssso...', '....oooooooo....', '..owwrrrrrrwwo..', '..orRrrrrrrRro..',
  '..osRrrccrrRso..', '...oRrrrrrrRo...', '...oRRrrrrRRo...', '....obbo.obbo...',
];
const PIES_A = ['....obbo..oo....', '.....oo.........'];
const PIES_B = ['.....oo..obbo...', '..........oo....'];
const REY_ARRIBA = REY_ABAJO.map((f, i) => {
  if (i >= 4 && i <= 6) return '...ohhhhhhhho...';
  if (i === 10) return '..orRrrrrrrRro..';
  return f;
});
const REY_LADO = [
  '.....c.c.c......', '.....ccccccc....', '.....oCCCCCo....', '....ohhhhhhho...', '....ohhhsssso...',
  '....ohhssseso...', '....ohssssssso..', '.....ooooooo....', '....owwrrrrwo...', '....oRrrrrrro...',
  '....oRrrrssro...', '....oRrrrrrro...', '....oRRrrrrRo...',
];
const LADO_A = ['....obbo.obbo...', '...obbo...obbo..', '...oo......oo...'];
const LADO_B = ['.....obbbbo.....', '.....obbbbo.....', '.....oooooo.....'];
// v0.99.211: más fotogramas al correr: pies juntos (de frente) y zancada con la otra pierna (de lado)
const PIES_M = ['....oo....oo....', '................'];
const LADO_C = ['.....obbo.obo...', '....obbo...obo..', '....oo.....oo...'];
/** Orden de los 4 fotogramas al correr: 0 zancada, 2 paso, 1 zancada contraria, 3 paso. */
export const SEQ_CORRER = [0, 2, 1, 3];

/** rey[direccion][frame]: direccion 0 abajo, 1 arriba, 2 derecha, 3 izquierda */
export const rey: HTMLCanvasElement[][] = [];
export function crearRey() {
  crearReyPieles();
  rey[0] = [arte([...REY_ABAJO, ...PIES_A], P_REY), arte([...REY_ABAJO, ...PIES_B], P_REY)];
  rey[1] = [arte([...REY_ARRIBA, ...PIES_A], P_REY), arte([...REY_ARRIBA, ...PIES_B], P_REY)];
  rey[2] = [arte([...REY_LADO, ...LADO_A], P_REY), arte([...REY_LADO, ...LADO_B], P_REY)];
  rey[3] = [arte(espejo([...REY_LADO, ...LADO_A]), P_REY), arte(espejo([...REY_LADO, ...LADO_B]), P_REY)];
}


// ---------------- v1.8: aspectos del soberano (hidalgo → Rey según la era → Emperador) ----------------
export interface PielRey { r: string; R: string; w: string; c: string; C: string; hebilla: string; cab: string[]; extra?: Record<string, string> }
const CAB = {
  gorro: ['.......f.f......', '....CCCCCCCC....', '....oCCCCCCo....'],
  yelmo: ['.....CCCCCC.....', '....CCCCCCCC....', '....oCCCCCCo....'],
  boina: ['................', '....CCCCCCCC....', '...oCCCCCCCCo...'],
  coronilla: ['....c..c..c.....', '....cccccccc....', '....oCCCCCCo....'],
  ducal: ['...c.c.cc.c.c...', '....cccccccc....', '....oCCCCCCo....'],
  rey: ['....c..cc..c....', '....cccccccc....', '....oCCCCCCo....'],
  gafas: ['....c..cc..c....', '....cccccccc....', '...oCCCCCCCCo...'],
  copa: ['....CCCCCCCC....', '....cccccccc....', '...oCCCCCCCCo...'],
  eter: ['...c..c..c..c...', '....cccccccc....', '....oCCCCCCo....'],
  emperador: ['..c.c.cccc.c.c..', '...cccccccccc...', '...oCCCCCCCCo...'],
};
/** 0-4 nobleza, 5-8 Rey (eras 2-5), 9 Emperador. */
export const PIELES_REY: PielRey[] = [
  { r: '#7a6a3a', R: '#54482a', w: '#e8e0c8', c: '#a9b0bb', C: '#6a4a2a', hebilla: '#a9b0bb', cab: CAB.gorro, extra: { f: '#e04a3a' } },
  { r: '#4a6a9a', R: '#2f4a6a', w: '#f4efe6', c: '#c8d0d8', C: '#8a94a0', hebilla: '#c8d0d8', cab: CAB.yelmo },
  { r: '#6a3a8a', R: '#4a2462', w: '#e8d8f0', c: '#d8c8f0', C: '#3a1c52', hebilla: '#f2c230', cab: CAB.boina },
  { r: '#2f7a4a', R: '#1f5232', w: '#f4efe6', c: '#dfe4ea', C: '#a9b0bb', hebilla: '#f2c230', cab: CAB.coronilla },
  { r: '#2a4a8a', R: '#1a2f5a', w: '#fffaf0', c: '#f2c230', C: '#c8901c', hebilla: '#f2c230', cab: CAB.ducal },
  { r: '#b8322e', R: '#82201e', w: '#f4efe6', c: '#f2c230', C: '#c8901c', hebilla: '#f2c230', cab: CAB.rey },
  { r: '#8a1c2e', R: '#5a1020', w: '#e8d8a0', c: '#d8b040', C: '#8a6a1c', hebilla: '#d8b040', cab: CAB.gafas, extra: { l: '#7fd0e0' } },
  { r: '#3a3e48', R: '#24262e', w: '#c8d0d8', c: '#a9b0bb', C: '#5a626c', hebilla: '#f0d890', cab: CAB.copa },
  { r: '#5a2fa0', R: '#3a1c70', w: '#e8e0ff', c: '#7fe0ff', C: '#3a8ab0', hebilla: '#7fe0ff', cab: CAB.eter },
  { r: '#6a1c8a', R: '#42105a', w: '#f2c230', c: '#f2c230', C: '#c8901c', hebilla: '#e04a3a', cab: CAB.emperador, extra: { w: '#f2c230' } },
];
export const reyPiel: HTMLCanvasElement[][][] = [];
/** v0.99.20: el Rey con los colores que elige el jugador (ropa, piel, pelo), sobre la piel de su rango. */
const cachePersonal = new Map<string, HTMLCanvasElement[][]>();
/** v0.99.235: rasgos del creador de personaje (peinado, barba, marca de la cara y color de ojos) */
export interface RasgosRey { peinado?: string; barba?: string; marca?: string; ojos?: string; complemento?: string }
export const PEINADOS: Record<string, string> = { corto: 'Corto', largo: 'Melena', calvo: 'Rapado', rizado: 'Rizado', coleta: 'Coleta' };
export const BARBAS: Record<string, string> = { ninguna: 'Sin barba', bigote: 'Bigote', perilla: 'Perilla', barba: 'Barba', larga: 'Barba larga' };
export const MARCAS: Record<string, string> = { nada: 'Ninguna', cicatriz: 'Cicatriz', pintura: 'Pintura de guerra', pecas: 'Pecas', escamas: 'Escamas de dragón' };
export const COMPLEMENTOS: Record<string, string> = { nada: 'Nada', parche: 'Parche', gafas: 'Gafas de latón', pendiente: 'Pendiente', cuernos: 'Cuernos', diadema: 'Diadema de éter' };
export const OJOS: string[] = ['#2a1c14', '#3a6ab8', '#3a8a4a', '#8a5a2a', '#e8a020', '#8a2ac8'];
const pon = (f: string, i: number, c: string) => (i >= 0 && i < f.length ? f.slice(0, i) + c + f.slice(i + 1) : f);
/** cambia las filas de la cabeza (3-7) según los rasgos; vista: 0 de frente, 1 de espaldas, 2 de lado */
function rasgosFilas(filas: string[], r: RasgosRey, vista: 0 | 1 | 2): string[] {
  const f = filas.slice();
  const cambia = (y: number, fn: (x: string) => string) => { f[y] = fn(f[y]); };
  const pe = r.peinado ?? 'corto', ba = r.barba ?? 'ninguna', ma = r.marca ?? 'nada';
  if (pe === 'calvo') for (let y = 3; y <= 6; y++) cambia(y, (x) => x.replace(/h/g, 's'));
  if (pe === 'rizado') cambia(3, (x) => x.replace(/h/g, (_m, i: number) => (i % 2 ? 'j' : 'h')));
  if (pe === 'largo' || pe === 'coleta') {
    if (vista === 0) { for (const y of [5, 6]) cambia(y, (x) => pon(pon(x, 4, 'h'), 11, 'h')); if (pe === 'largo') cambia(7, (x) => pon(pon(x, 3, 'h'), 12, 'h')); }
    else if (vista === 1) { cambia(7, (x) => (pe === 'largo' ? x.replace(/o/g, 'h') : pon(pon(x, 7, 'j'), 8, 'j'))); }
    else { cambia(6, (x) => pon(x, 5, 'h')); cambia(7, (x) => (pe === 'largo' ? pon(pon(x, 5, 'h'), 6, 'h') : pon(x, 4, 'j'))); }
  }
  const co = r.complemento ?? 'nada';
  if (vista === 0) {
    if (co === 'parche') { cambia(5, (x) => pon(pon(x, 5, 'o'), 4, 'o')); cambia(4, (x) => pon(x, 5, 'o')); }
    if (co === 'gafas') { cambia(5, (x) => pon(pon(pon(pon(x, 4, 'g'), 6, 'g'), 9, 'g'), 11, 'g')); }
    if (co === 'pendiente') cambia(6, (x) => pon(x, 3, 'c'));
    if (ba === 'bigote') cambia(6, (x) => pon(pon(pon(pon(x, 6, 'j'), 7, 'j'), 8, 'j'), 9, 'j'));
    if (ba === 'perilla') { cambia(6, (x) => pon(pon(x, 7, 'j'), 8, 'j')); cambia(7, (x) => pon(pon(x, 7, 'j'), 8, 'j')); }
    if (ba === 'barba' || ba === 'larga') { cambia(6, (x) => x.replace(/s/g, (_m, i: number) => (i >= 5 && i <= 10 && i !== 7 && i !== 8 ? 'j' : 's'))); cambia(7, (x) => x.replace(/o/g, (_m, i: number) => (i >= 5 && i <= 10 ? 'j' : 'o'))); }
    if (ba === 'larga') cambia(8, (x) => pon(pon(x, 7, 'j'), 8, 'j'));
    if (ma === 'cicatriz') { cambia(4, (x) => pon(x, 10, 'x')); cambia(6, (x) => pon(x, 10, 'x')); }
    if (ma === 'pintura') { cambia(6, (x) => pon(pon(pon(pon(x, 4, 'p'), 5, 'p'), 10, 'p'), 11, 'p')); }
    if (ma === 'pecas') { cambia(6, (x) => pon(pon(x, 5, 'x'), 10, 'x')); cambia(4, (x) => pon(x, 7, 'x')); }
    if (ma === 'escamas') { cambia(4, (x) => pon(pon(x, 5, 'z'), 10, 'z')); cambia(6, (x) => pon(pon(x, 4, 'z'), 11, 'z')); }
  } else if (vista === 2) {
    if (ba !== 'ninguna') cambia(6, (x) => pon(pon(x, 10, 'j'), 11, 'j'));
    if (ba === 'barba' || ba === 'larga') { cambia(6, (x) => pon(x, 9, 'j')); cambia(7, (x) => pon(pon(x, 9, 'j'), 10, 'j')); }
    if (ma === 'cicatriz') cambia(4, (x) => pon(x, 9, 'x'));
    if (ma === 'pintura') cambia(6, (x) => pon(pon(x, 7, 'p'), 8, 'p'));
    if (ma === 'pecas') cambia(6, (x) => pon(x, 8, 'x'));
    if (ma === 'escamas') cambia(5, (x) => pon(x, 7, 'z'));
  }
  return f;
}
export function reyPersonal(sk: number, ropa?: string, piel?: string, pelo?: string, rasgos: RasgosRey = {}) {
  const clave = `${sk}|${ropa}|${piel}|${pelo}|${rasgos.peinado}|${rasgos.barba}|${rasgos.marca}|${rasgos.ojos}|${rasgos.complemento}`;
  let v = cachePersonal.get(clave);
  if (!v) {
    const k = PIELES_REY[sk], osc = (h: string) => { const n = parseInt(h.slice(1), 16); return '#' + [16, 8, 0].map((d) => Math.round(((n >> d) & 255) * 0.7).toString(16).padStart(2, '0')).join(''); };
    const pel = pelo ?? P_REY.h, pi = piel ?? P_REY.s;
    const extra = { ...(ropa ? { r: ropa, R: osc(ropa) } : {}), ...(piel ? { s: piel } : {}), ...(pelo ? { h: pelo } : {}), j: osc(pel), x: osc(pi), p: '#2a6ad8', z: '#3a9a5a', g: '#b8862a', ...(rasgos.ojos ? { e: rasgos.ojos } : {}) };
    v = hacerPiel(k, extra, rasgos);
    if (cachePersonal.size > 40) cachePersonal.clear();
    cachePersonal.set(clave, v);
  }
  return v;
}
function hacerPiel(k: PielRey, extra: Record<string, string> = {}, rasgos?: RasgosRey) {
  const pal = { ...P_REY, r: k.r, R: k.R, w: k.w, c: k.c, C: k.C, ...k.extra, ...extra };
  let abajo = [...k.cab, ...REY_ABAJO.slice(3)].map((f, j) => (j === 10 ? f.replace('cc', 'HH') : f));
  let arriba = [...k.cab, ...REY_ARRIBA.slice(3)];
  let lado = [...k.cab.map((f) => '.' + f.slice(0, 15)), ...REY_LADO.slice(3)];
  if (rasgos) { abajo = rasgosFilas(abajo, rasgos, 0); arriba = rasgosFilas(arriba, rasgos, 1); lado = rasgosFilas(lado, rasgos, 2); }
  const P = { ...pal, H: k.hebilla };
  return cuatroFotos(abajo, arriba, lado, P);
}
/** [dir][fotograma]: 0 y 1 como siempre (los demás dibujos los usan); 2 y 3 los nuevos para correr. */
function cuatroFotos(abajo: string[], arriba: string[], lado: string[], P: Record<string, string>) {
  return [
    [arte([...abajo, ...PIES_A], P), arte([...abajo, ...PIES_B], P), arte([...abajo, ...PIES_M], P), arte([...abajo, ...PIES_M], P)],
    [arte([...arriba, ...PIES_A], P), arte([...arriba, ...PIES_B], P), arte([...arriba, ...PIES_M], P), arte([...arriba, ...PIES_M], P)],
    [arte([...lado, ...LADO_A], P), arte([...lado, ...LADO_C], P), arte([...lado, ...LADO_B], P), arte([...lado, ...LADO_B], P)],
    [arte(espejo([...lado, ...LADO_A]), P), arte(espejo([...lado, ...LADO_C]), P), arte(espejo([...lado, ...LADO_B]), P), arte(espejo([...lado, ...LADO_B]), P)],
  ];
}
function crearReyPieles() {
  PIELES_REY.forEach((k, i) => {
    const pal = { ...P_REY, r: k.r, R: k.R, w: k.w, c: k.c, C: k.C, ...k.extra };
    const abajo = [...k.cab, ...REY_ABAJO.slice(3)].map((f, j) => (j === 10 ? f.replace('cc', 'HH') : f));
    const arriba = [...k.cab, ...REY_ARRIBA.slice(3)];
    const lado = [...k.cab.map((f) => '.' + f.slice(0, 15)), ...REY_LADO.slice(3)];
    const P = { ...pal, H: k.hebilla };
    reyPiel[i] = cuatroFotos(abajo, arriba, lado, P);
  });
}

// ---------------- Habitantes (v0.18): la misma plantilla que el Rey, sin corona ni capa ----------------
// Cabezas: 0 pelo, 1 sombrero de paja, 2 capucha. Ropa, piel y pelo varían.
const ROPA_HAB: [string, string][] = [['#b8322e', '#82201e'], ['#2f6fb0', '#1f4a7a'], ['#3f7a4a', '#2a5232'], ['#c8901c', '#8f6514'], ['#7a4a8a', '#52305e'], ['#e09a4c', '#a86a2c'], ['#8a8f98', '#5e6268'], ['#d8c8a0', '#a8946a']];
const PIEL_HAB = ['#f0c8a0', '#d9a477', '#a8724a'];
const PELO_HAB = ['#5a3a22', '#2a1c14', '#c8901c', '#8a3a1c', '#d8d0c0'];
const CABEZA_ABAJO = [
  ['................', '.....hhhhhh.....', '....hhhhhhhh....'],
  ['.....gggggg.....', '...gggggggggg...', '..oggggggggggo..'],
  ['.....RRRRRR.....', '....RRRRRRRR....', '...oRRRRRRRRo...'],
];
const HAB_ABAJO = (cab: number) => [
  ...CABEZA_ABAJO[cab],
  cab === 2 ? '...oRhhhhhhRo...' : '...ohhhhhhhho...', cab === 2 ? '...oRssssssRo...' : '...ohssssssho...',
  '...osesssseso...', '...osssssssso...', '....oooooooo....', '...orrrrrrrro...', '..osRrrrrrrRso..',
  '..osRrbbbbrRso..', '...oRrrrrrrRo...', '...oRRrrrrRRo...', '....obbo.obbo...',
];
const HAB_ARRIBA = (cab: number) => HAB_ABAJO(cab).map((f, i) => {
  const pelo = cab === 2 ? '...oRRRRRRRRo...' : '...ohhhhhhhho...';
  if (i >= 4 && i <= 6) return pelo;
  if (i === 10) return '..osRrrrrrrRso..';
  return f;
});
const CABEZA_LADO = [
  ['................', '.....hhhhhh.....', '....hhhhhhhh....'],
  ['.....gggggg.....', '...ggggggggggg..', '...oggggggggg...'],
  ['.....RRRRRR.....', '....RRRRRRRR....', '....oRRRRRRRo...'],
];
const HAB_LADO = (cab: number) => [
  ...CABEZA_LADO[cab],
  cab === 2 ? '....oRRRRRRRo...' : '....ohhhhhhho...', cab === 2 ? '....oRRhsssso...' : '....ohhhsssso...',
  '....ohhssseso...', '....ohssssssso..', '.....ooooooo....', '....orrrrrrro...', '....oRrrrrsro...',
  '....oRbbbbbro...', '....oRrrrrrro...', '....oRRrrrrRo...',
];
/** v0.99.383: 12 clases de vecino (antes, 3 y todos hombres): pelo corto, sombrero de paja, capucha, melena y vestido, moño y delantal,
 *  pañuelo, trenzas, calvo con barba, boina, abuelo de barba blanca, chistera y dama con sombrero. Cada una cambia unas filas de la plantilla. */
export const CLASES_HAB = 12;
type Filas = Record<number, string>;
const VESTIDO: Filas = { 11: '..oRrrrrrrrrRo..', 12: '..oRRrrrrrrRRo..' }, VESTIDO_L: Filas = { 11: '...oRrrrrrrro...', 12: '...oRRrrrrrRo...' };
const DELANTAL: Filas = { 9: '..osRrwwwwrRso..', 10: '..osRwwwwwwRso..', 11: '..oRrwwwwwwrRo..', 12: '..oRRwwwwwwRRo..' }, DELANTAL_L: Filas = { 9: '....oRrrwwsro...', 10: '....oRbbwwwro...', 11: '...oRrrrwwwwo...', 12: '...oRRrrwwwwo...' };
const MELENA: Filas = { 4: '..ohhsssssshho..', 5: '..ohsessssesho..', 6: '..ohssssssssho..', 7: '..ohooooooooho..', 8: '..ohrrrrrrrrho..' };
const MELENA_L: Filas = { 3: '...ohhhhhhhho...', 4: '...ohhhhsssso...', 5: '...ohhhssseso...', 6: '...ohhssssssso..', 7: '...ohhoooooo....', 8: '...ohhrrrrrro...' };
const MELENA_A: Filas = { 3: '..ohhhhhhhhhho..', 4: '..ohhhhhhhhhho..', 5: '..ohhhhhhhhhho..', 6: '..ohhhhhhhhhho..', 7: '..ohhhhhhhhhho..', 8: '..ohhhhhhhhhho..', 9: '..osRhhhhhhRso..' };
const PELO_NORMAL_A: Filas = { 4: '...ohhhhhhhho...', 5: '...ohhhhhhhho...', 6: '...ohhhhhhhho...' };
/** por clase: [plantilla de cabeza de siempre, de frente, de espaldas, de lado] */
const CLASE_HAB: [number, Filas, Filas, Filas][] = [
  [0, {}, {}, {}], [1, {}, {}, {}], [2, {}, {}, {}],
  [0, { ...MELENA, ...VESTIDO }, { ...MELENA_A, ...VESTIDO }, { ...MELENA_L, ...VESTIDO_L }],
  [0, { 0: '......hhhh......', ...DELANTAL }, { 0: '......hhhh......', ...VESTIDO, 9: '..osRrwwwwrRso..' }, { 0: '.....hhh........', ...DELANTAL_L }],
  [0, { 1: '.....kkkkkk.....', 2: '....kkkkkkkk....', 3: '...okKkkkkKko...', 4: '...okssssssko...', 7: '....okkkkkko....', ...DELANTAL },
    { 1: '.....kkkkkk.....', 2: '....kkkkkkkk....', 3: '...okkkkkkkko...', 4: '...okkkkkkkko...', 5: '...okkKkkKkko...', 6: '...ohkkKKkkho...', 7: '....ookkkkoo....', ...VESTIDO },
    { 1: '.....kkkkkk.....', 2: '....kkkkkkkk....', 3: '....okkkkkkko...', 4: '....okkKsssso...', 5: '....okkssseso...', 6: '....okkkssssso..', ...DELANTAL_L }],
  [0, { 7: '...hooooooooh...', 8: '..ohrrrrrrrrho..', 9: '..ohRrrrrrrRho..', ...VESTIDO }, { ...PELO_NORMAL_A, 7: '...hohhoohhoh...', 8: '..ohrrrrrrrrho..', 9: '..ohRrrrrrrRho..', ...VESTIDO }, { 7: '....hooooooo....', 8: '...ohrrrrrrro...', 9: '...ohRrrrrsro...', ...VESTIDO_L }],
  [0, { 1: '.....ssssss.....', 2: '....ssssssss....', 3: '...osssssssso...', 4: '...osssssssso...', 6: '...ohhhhhhhho...', 7: '....ohhhhhho....', 8: '...orrhhhhrro...' }, { 1: '.....ssssss.....', 2: '....ssssssss....', 3: '...osssssssso...', 4: '...osssssssso...', 5: '...ohssssssho...', 6: '...ohhhhhhhho...' }, { 1: '.....ssssss.....', 2: '....ssssssss....', 3: '....osssssso....', 4: '....osssssso....', 6: '....osshhhhho...', 7: '.....ohhhhho....' }],
  [0, { 1: '.....cccccc.....', 2: '...occcccccco...', 3: '...oCCCCCCCCo...' }, { 1: '.....cccccc.....', 2: '...occcccccco...', 3: '...oCCCCCCCCo...' }, { 1: '.....ccccc......', 2: '....occccccco...', 3: '....occccCCCCo..' }],
  [0, { 6: '...ohhhhhhhho...', 7: '...ohhhhhhhho...', 8: '...orhhhhhhro...', 9: '..osRrhhhhrRso..' }, {}, { 6: '....ohshhhhho...', 7: '.....ohhhhho....', 8: '....orrhhhrro...' }],
  [0, { 0: '.....tttttt.....', 1: '.....TTTTTT.....', 2: '...tttttttttt...', 9: '..osRrwwwwrRso..' }, { 0: '.....tttttt.....', 1: '.....TTTTTT.....', 2: '...tttttttttt...' }, { 0: '.....tttttt.....', 1: '.....TTTTTT.....', 2: '...tttttttttt...' }],
  [0, { 0: '.....kkkkkk.....', 1: '.....KKKfKK.....', 2: '..okkkkkkkkkko..', ...MELENA, ...VESTIDO }, { 0: '.....kkkkkk.....', 1: '.....KKKKKK.....', 2: '..okkkkkkkkkko..', ...MELENA_A, ...VESTIDO }, { 0: '.....kkkkkk.....', 1: '.....KKKfKK.....', 2: '..okkkkkkkkkko..', ...MELENA_L, ...VESTIDO_L }],
];
const conFilas = (b: string[], f: Filas) => b.map((x, i) => f[i] ?? x);
const PANUELO: [string, string][] = [['#f0e8d8', '#c8bca4'], ['#d85a4a', '#9a3a30'], ['#6a9ac8', '#44709a'], ['#e8c050', '#b08a28']];
/** habitante[variante][direccion][frame] (mismas direcciones que el Rey). */
export const habitante: HTMLCanvasElement[][][] = [];
export const NUM_HABITANTES = 8 * CLASES_HAB;
export function crearHabitantes() {
  for (let v = 0; v < NUM_HABITANTES; v++) {
    const [r, R] = ROPA_HAB[v % ROPA_HAB.length], clase = Math.floor(v / ROPA_HAB.length) % CLASES_HAB, [cab, fa, fe, fl] = CLASE_HAB[clase], [k, K] = PANUELO[(v * 5 + clase) % 4];
    const pal = { o: '#2a1c14', s: PIEL_HAB[(v * 7) % 3], e: '#2a1c14', r, R, h: clase === 9 ? '#e8e4da' : PELO_HAB[(v * 3) % PELO_HAB.length], g: '#e2c172', b: '#4a3020', w: '#f4eee0', k, K, c: '#6a5a4a', C: '#443a30', t: '#2e2a34', T: '#8a2a2a', f: '#e04a8a' };
    const AB = conFilas(HAB_ABAJO(cab), fa), AR = conFilas(HAB_ARRIBA(cab), fe), LA = conFilas(HAB_LADO(cab), fl);
    habitante[v] = [
      [arte([...AB, ...PIES_A], pal), arte([...AB, ...PIES_B], pal)],
      [arte([...AR, ...PIES_A], pal), arte([...AR, ...PIES_B], pal)],
      [arte([...LA, ...LADO_A], pal), arte([...LA, ...LADO_B], pal)],
      [arte(espejo([...LA, ...LADO_A]), pal), arte(espejo([...LA, ...LADO_B]), pal)],
    ];
  }
}

// ---------------- Castillo (3x3 casillas) ----------------
export let castillo: HTMLCanvasElement;
export function crearCastillo() {
  const { c, ctx } = lienzo(48, 56);
  const R = (col: string, x: number, y: number, w: number, h: number) => px(ctx, col, x, y, w, h);
  const piedra = '#9a8f80', piedraO = '#6f665a', piedraL = '#bfb4a3', borde = '#2f2820';
  // sombra
  R('rgba(0,0,0,0.25)', 3, 52, 44, 3);
  // muralla
  R(borde, 2, 30, 44, 23); R(piedra, 3, 31, 42, 21); R(piedraL, 3, 31, 42, 2);
  for (let x = 3; x < 45; x += 6) { R(borde, x, 27, 4, 4); R(piedra, x + 1, 28, 2, 3); }
  for (let y = 35; y < 52; y += 5) for (let x = 4 + ((y / 5) % 2) * 3; x < 44; x += 7) R(piedraO, x, y, 4, 1);
  // puerta
  R(borde, 19, 39, 10, 14); R('#4a3020', 20, 40, 8, 13); R('#6b4426', 21, 41, 2, 12); R('#c8901c', 26, 46, 1, 2);
  R(borde, 18, 37, 12, 2);
  // torreones
  for (const tx of [0, 36]) {
    R(borde, tx, 16, 12, 37); R(piedra, tx + 1, 17, 10, 35); R(piedraL, tx + 1, 17, 2, 35); R(piedraO, tx + 9, 17, 2, 35);
    R(borde, tx + 5, 24, 2, 5); R('#f2c230', tx + 5, 25, 2, 3);
    // tejado cónico de cobre
    for (let i = 0; i < 9; i++) R(i < 3 ? '#e09a4c' : '#b8622e', tx + 6 - Math.ceil(i * 0.75), 6 + i, Math.ceil(i * 1.5) + 1, 1);
    R('#7a3d1c', tx, 15, 12, 2);
  }
  // torre del homenaje con cúpula de latón y chimenea de vapor
  R(borde, 15, 12, 18, 18); R(piedra, 16, 13, 16, 17); R(piedraL, 16, 13, 3, 17);
  R(borde, 21, 18, 6, 7); R('#f2c230', 22, 19, 4, 5); R('#c8901c', 23, 19, 2, 5);
  for (let i = 0; i < 7; i++) R(i < 2 ? '#f6dc7a' : '#c8901c', 24 - (i + 2), 5 + i, (i + 2) * 2, 1);
  R('#8a6a1c', 15, 12, 18, 1);
  R(borde, 30, 2, 4, 10); R('#5a5048', 31, 3, 2, 9); R('#c8901c', 30, 2, 4, 1);
  // bandera
  R(borde, 23, 0, 1, 6); R('#b8322e', 24, 0, 6, 3); R('#f2c230', 26, 1, 2, 1);
  castillo = c;
}

export function crearTodo() {
  crearTiles();
  crearDeco();
  crearRey();
  crearHabitantes();
  crearCastillo();
}
