// v0.99.332 — Las bestias del PRADO DE LOS UNICORNIOS y del GLACIAR DE CRISTAL ROSA (Z5), dibujadas a mano con capas (contorno,
// luz arriba-izquierda y sombra abajo-derecha), como las bestias del norte. Dos fotogramas (paso / aleteo). Miran a la derecha.
import type { TipoArcana } from '../juego/princesaArcana';
import { lienzo, poli, elip, linea, junto, type P } from './bestiasNorte';

// ---------------- prado de los unicornios ----------------
/** Quimera: cuerpo de león, cabeza de cabra en el lomo y cola de serpiente. */
function quimera(fr: number) {
  const { c, capa, R } = lienzo(46, 34), a = fr ? 2 : 0;
  capa('#5a8a3a', linea([[8, 18], [3, 12 - a], [2, 6], [5, 3]], 3), '#14200c'); // cola de serpiente
  capa('#3a6a2a', elip(5, 3, 3, 2)); R('#ff3a2a', 6, 2, 1, 1);
  capa('#a86a2a', junto(linea([[13, 22], [11 - a, 32]], 4), linea([[19, 23], [21 + a, 32]], 4), linea([[30, 23], [32 + a, 32]], 4), linea([[35, 22], [34 - a, 32]], 4)), '#1e1208'); // patas
  capa('#d8963a', elip(23, 19, 14, 7), '#1e1208'); // cuerpo de león
  capa('#e8e0d0', junto(elip(20, 10, 4, 4), poli([[17, 8], [12, 1], [15, 7]]), poli([[21, 7], [24, 0], [23, 7]])), '#2a2418'); // cabeza de cabra con cuernos
  capa('#a8501a', junto(elip(37, 14, 8, 8)), '#1e1208'); // melena
  capa('#e8a848', junto(elip(40, 15, 5, 5), poli([[42, 14], [46, 16], [45, 19], [41, 19]])), '#1e1208'); // cara
  R('#ffd040', 41, 13, 2, 1); R('#1a0a0a', 42, 13, 1, 1); R('#ffffff', 44, 18, 1, 1); R('#5a0a0a', 42, 19, 3, 1); R('#3a2a1a', 19, 10, 1, 1);
  for (let x = 14; x < 32; x += 4) R('#f0b860', x, 15 + (x % 3), 2, 1);
  return c;
}
/** Mantícora: león con cara de hombre barbudo y cola de escorpión alzada. */
function manticora(fr: number) {
  const { c, capa, R } = lienzo(44, 34), a = fr ? 2 : 0;
  capa('#8a3a2a', linea([[9, 18], [4, 10], [6, 3], [12, 1 + a]], 3), '#200a06'); // cola
  capa('#2a1a1a', poli([[11, 0], [16, 2 + a], [12, 4]])); // aguijón
  capa('#b8582a', junto(linea([[12, 22], [10 - a, 32]], 4), linea([[18, 23], [20 + a, 32]], 4), linea([[29, 23], [31 + a, 32]], 4), linea([[34, 22], [33 - a, 32]], 4)), '#200a06');
  capa('#d8783a', elip(22, 19, 14, 7), '#200a06');
  capa('#8a2a1a', elip(35, 14, 8, 8), '#200a06'); // melena roja
  capa('#e8b090', elip(38, 14, 5, 6), '#2a140a'); // cara humana
  R('#1a0a0a', 39, 12, 1, 1); R('#1a0a0a', 41, 12, 1, 1); R('#6a1a0a', 39, 17, 3, 1); R('#ffffff', 40, 17, 1, 1);
  for (let k = 0; k < 4; k++) R('#5a1a0a', 36 + k * 2, 19, 1, 2 + (k % 2)); // barba
  R('#f8d070', 12 + a, 3, 1, 1); R('#f8d070', 15, 5, 1, 1);
  return c;
}
/** Centauro oscuro: caballo negro con torso de arquero encapuchado. */
function centauro(fr: number) {
  const { c, capa, R } = lienzo(40, 40), a = fr ? 2 : 0;
  capa('#1a1a22', poli([[6, 20], [1, 28], [4, 30], [8, 24]]), '#05050a'); // cola
  capa('#2a2a34', junto(linea([[10, 28], [8 - a, 39]], 4), linea([[15, 29], [17 + a, 39]], 4), linea([[25, 29], [27 + a, 39]], 4), linea([[29, 28], [28 - a, 39]], 4)), '#05050a');
  capa('#3a3a48', elip(19, 24, 12, 6), '#05050a'); // lomo de caballo
  capa('#4a3a5a', poli([[26, 22], [26, 10], [33, 10], [33, 22]]), '#100818'); // torso
  capa('#2a1a3a', junto(elip(30, 7, 4, 5), poli([[26, 6], [30, 0], [34, 6]])), '#100818'); // capucha
  capa('#6a4a2a', linea([[37, 4], [39, 12], [37, 20]], 2), '#1a0e06'); // arco
  R('#e8e0c8', 37, 5, 1, 15); R('#ffd040', 31, 7, 2, 1); R('#c8b090', 34, 12 + a, 4, 2); // cuerda, ojos, mano
  R('#8a6a4a', 24, 12, 3, 8); R('#e8e0c8', 24, 10, 1, 3); R('#e8e0c8', 26, 10, 1, 3); // carcaj
  return c;
}
/** Hipogrifo negro: medio águila, medio caballo, alas negras abiertas. */
function hipogrifo(fr: number) {
  const { c, capa, R } = lienzo(46, 36), al = fr ? -6 : 4;
  capa('#1a1a24', poli([[18, 16], [6, 4 + al], [2, 10 + al], [10, 18], [4, 22 + al / 2], [16, 22]]), '#04040a'); // ala de atrás
  capa('#2a2a34', junto(linea([[14, 26], [12, 34]], 3), linea([[20, 27], [22, 34]], 3), linea([[30, 26], [33, 34]], 3)), '#04040a');
  capa('#3a3440', elip(22, 22, 12, 6), '#04040a');
  capa('#14141c', poli([[6, 22], [0, 26], [4, 28], [10, 24]]), '#04040a'); // cola
  capa('#4a4454', junto(elip(35, 14, 6, 6), poli([[39, 12], [46, 15], [40, 18]])), '#04040a'); // cabeza de águila y pico
  capa('#2a2a34', poli([[24, 18], [14, 2 + al], [10, 8 + al], [20, 22]]), '#04040a'); // ala de delante
  R('#f2c230', 40, 15, 4, 2); R('#ff3a2a', 36, 12, 2, 1); R('#ffffff', 36, 12, 1, 1);
  for (let k = 0; k < 4; k++) R('#5a5468', 12 + k * 2, 8 + al + k * 3, 3, 1);
  return c;
}

// ---------------- glaciar de cristal rosa ----------------
const cristales = (R: (c: string, x: number, y: number, w: number, h: number) => void, pts: [number, number][]) => { for (const [x, y] of pts) { R('#ffffff', x, y, 1, 1); R('#ffe0f4', x + 1, y + 1, 1, 1); } };
/** Gólem de cuarzo rosa: bloques de cristal facetado, puños enormes. */
function golem(fr: number) {
  const { c, capa, R } = lienzo(36, 42), a = fr ? 2 : 0;
  capa('#c0609a', junto(poli([[11, 28], [9 - a, 41], [16 - a, 41], [16, 28]]), poli([[20, 28], [20 + a, 41], [27 + a, 41], [25, 28]])), '#3a1030'); // piernas
  capa('#e890c4', poli([[6, 12], [30, 12], [32, 30], [4, 30]]), '#3a1030'); // tronco facetado
  capa('#f8b8dc', poli([[12, 2], [24, 2], [26, 12], [10, 12]]), '#3a1030'); // cabeza
  capa('#d070aa', junto(poli([[0, 14], [6, 12], [8, 26], [2, 32], [0, 28]]), poli([[30, 12], [36, 14], [36, 30], [33, 32], [28, 26]])), '#3a1030'); // brazos y puños
  R('#ffffff', 14, 6, 3, 2); R('#ffffff', 20, 6, 3, 2); R('#ff3a8a', 15, 7, 1, 1); R('#ff3a8a', 21, 7, 1, 1);
  R('#a84080', 6, 21, 26, 1); R('#a84080', 17, 12, 1, 18); cristales(R, [[9, 15], [24, 17], [13, 25], [28, 24], [2, 18], [34, 20]]);
  return c;
}
/** Araña de cristal: transparente, patas finas y largas que brillan. */
function arana(fr: number) {
  const { c, capa, R } = lienzo(40, 26), a = fr ? 2 : -1;
  const patas: P[][] = [];
  for (let k = 0; k < 4; k++) { const bx = 16 + k * 3, s = k % 2 ? a : -a; patas.push([[bx, 13], [bx - 8 + k * 2, 4 + s], [bx - 12 + k * 4, 25]]); patas.push([[bx + 2, 14], [bx + 10 - k, 6 - s], [bx + 14 - k * 2, 25]]); }
  capa('#c8a8e8', (g) => { g.lineWidth = 1.6; for (const p of patas) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } }, '#3a2050');
  capa('#e8d8fc', elip(13, 14, 8, 6), '#3a2050', 0.4, 0.2); // abdomen de cristal
  capa('#d0b8f4', elip(24, 14, 5, 4), '#3a2050', 0.4, 0.2); // cabeza
  R('#ff5ab8', 26, 12, 1, 1); R('#ff5ab8', 27, 13, 1, 1); R('#ff5ab8', 25, 13, 1, 1); R('#ffffff', 10, 11, 3, 1); R('#a87ad8', 12, 15, 3, 3);
  cristales(R, [[8, 13], [16, 16]]);
  return c;
}
/** Espectro del prisma: un fantasma de luz dentro de un cristal que flota. */
function espectro(fr: number) {
  const { c, capa, R } = lienzo(30, 40), b = fr ? 1 : 0;
  capa('#a8dcff', poli([[15, 1 + b], [24, 12 + b], [21, 30 + b], [15, 38 + b], [9, 30 + b], [6, 12 + b]]), '#1a3a6a', 0.35, 0.2); // prisma
  capa('#f4f0ff', junto(elip(15, 15 + b, 5, 6), poli([[10, 18 + b], [20, 18 + b], [18, 30 + b], [15, 27 + b], [12, 30 + b]])), '#5a6aa8', 0.2, 0.15); // fantasma dentro
  R('#1a1a3a', 13, 14 + b, 1, 2); R('#1a1a3a', 17, 14 + b, 1, 2); R('#1a1a3a', 14, 18 + b, 3, 1);
  for (const [x, y, col] of [[2, 8, '#ff8ad8'], [27, 14, '#c8a0ff'], [3, 26, '#7ac8ff'], [26, 30, '#ff8ad8'], [1, 18, '#ffffff']] as [number, number, string][]) R(col, x, y + (fr ? -1 : 1), 2, 1); // destellos de colores
  R('#ffffff', 11, 4 + b, 2, 1); R('#ffffff', 9, 8 + b, 1, 3);
  return c;
}
/** Coloso de amatista: una montaña de cristal morado que anda, con un corazón rosa que late en el pecho. */
function coloso(fr: number) {
  const { c, capa, R } = lienzo(70, 68), a = fr ? 3 : 0;
  capa('#5a2a8a', junto(poli([[20, 46], [16 - a, 67], [28 - a, 67], [30, 46]]), poli([[40, 46], [42 + a, 67], [54 + a, 67], [50, 46]])), '#1a0830'); // piernas
  capa('#7a48c8', poli([[10, 16], [60, 16], [64, 48], [6, 48]]), '#1a0830'); // tronco
  for (const [x, h] of [[12, 14], [22, 20], [34, 26], [46, 18], [56, 12]] as [number, number][]) capa('#a87aff', poli([[x - 4, 18], [x, 18 - h], [x + 4, 18]]), '#1a0830'); // picos de cristal en la espalda
  capa('#9a6ae8', poli([[26, 6], [44, 6], [46, 18], [24, 18]]), '#1a0830'); // cabeza
  capa('#6a38b0', junto(poli([[0, 20], [10, 16], [12, 40], [4, 50], [0, 46]]), poli([[60, 16], [70, 20], [70, 46], [66, 50], [58, 40]])), '#1a0830'); // brazos
  capa('#ff5ab8', elip(35, 30, 6 + (fr ? 1 : 0), 6 + (fr ? 1 : 0)), '#5a0a3a', 0.5, 0.2); // corazón
  R('#ffffff', 33, 27, 2, 2); R('#ffd0ec', 29, 11, 4, 2); R('#ffd0ec', 37, 11, 4, 2); R('#ff2a8a', 30, 11, 2, 1); R('#ff2a8a', 38, 11, 2, 1);
  R('#4a1a7a', 6, 38, 58, 1); R('#4a1a7a', 22, 16, 1, 32); R('#4a1a7a', 48, 16, 1, 32);
  for (const [x, y] of [[14, 24], [52, 26], [18, 40], [50, 42], [3, 30], [66, 32], [34, 44]]) { R('#ffffff', x, y, 1, 1); R('#e8d8ff', x + 1, y + 1, 1, 1); }
  return c;
}

const DIB: Record<TipoArcana, (fr: number) => HTMLCanvasElement> = {
  quimera_prado: quimera, manticora_prado: manticora, centauro_oscuro: centauro, hipogrifo_negro: hipogrifo,
  golem_cuarzo: golem, arana_cristal: arana, espectro_prisma: espectro, coloso_amatista: coloso,
};
export function spritesBestiasArcanas(): Record<TipoArcana, HTMLCanvasElement[]> {
  return Object.fromEntries(Object.entries(DIB).map(([t, f]) => [t, [f(0), f(1)]])) as Record<TipoArcana, HTMLCanvasElement[]>;
}

/** El unicornio pegaso (alicornio): blanco con crin de arcoíris, cuerno de oro y alas de plumas. 48×40, dos fotogramas. */
export function alicornioFr(fr: number): HTMLCanvasElement {
  const { c, capa, R } = lienzo(48, 40), al = fr ? -5 : 3;
  capa('#e8e4f8', poli([[22, 18], [10, 4 + al], [6, 10 + al], [14, 20]]), '#5a4a8a'); // ala de atrás
  capa('#f0ecfc', junto(linea([[16, 26], [14, 38]], 3), linea([[21, 27], [23, 38]], 3), linea([[31, 27], [33, 38]], 3), linea([[35, 26], [34, 38]], 3)), '#5a4a8a');
  capa('#ffffff', elip(25, 22, 13, 6), '#5a4a8a');
  capa('#ffffff', junto(poli([[33, 20], [36, 8], [41, 8], [39, 20]]), elip(41, 9, 5, 4), poli([[43, 8], [48, 11], [46, 13], [42, 12]])), '#5a4a8a'); // cuello y cabeza
  capa('#f2c230', poli([[42, 5], [46, 0], [44, 6]]), '#6a4a0a'); // cuerno de oro
  ['#ff7ab8', '#ffd040', '#7ac8ff', '#c890ff'].forEach((col, k) => { R(col, 33 - k, 7 + k * 3, 3, 3); R(col, 9 - k, 18 + k * 2, 3, 2); }); // crin y cola de arcoíris
  capa('#ffffff', poli([[28, 18], [18, 0 + al], [12, 6 + al], [22, 22]]), '#5a4a8a'); // ala de delante
  for (let k = 0; k < 4; k++) R('#d8d0f0', 16 + k * 2, 6 + al + k * 3, 4, 1);
  R('#3a2a6a', 43, 8, 1, 1); R('#ffffff', 43, 8, 0.5, 0.5); R('#ff9ad0', 46, 11, 1, 1);
  for (let k = 0; k < 5; k++) R(['#ff7ab8', '#ffd040', '#7ac8ff'][k % 3], 6 + k * 8, 34 - (k % 2) * 3 + (fr ? 1 : 0), 1, 1); // destellos
  return c;
}
