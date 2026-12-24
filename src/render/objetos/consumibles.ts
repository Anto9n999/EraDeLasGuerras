// Lo que se toma: pociones (cada una con su frasco, su líquido y su señal), remedios, platos y mejoras de comida.
// Modelados en el cuadro de 48×48 de obra.ts, como las armas. Función pura, sin canvas.
import { Obra, azar, mat, type Lado, type Mat, type P2 } from './obra';
import { liso, madera } from './materiales';

const VIDRIO = liso('#a8cede', '#ffffff', 1.3), CORCHO = madera('#b07a42'), ORO = liso('#e0a52c', '#fff6c8', 1.25), PLATA = liso('#b9c0cc', '#ffffff', 1.3), HOJA = liso('#4f9a3a', '#d0f090'), HUESO = liso('#ece2c8', '#ffffff', 0.9), CORDEL = liso('#c8a060', '#fff0c0', 0.9);
const BARRO = liso('#a8623a', '#f0c090'), LOZA = liso('#e4dccb', '#ffffff', 0.9), TABLA = madera('#9a6a3a'), HIERRO = liso('#5a5a66', '#c8d0e0', 1.2), CARNE = liso('#a8482a', '#f0a070', 1.1), GRASA = liso('#f0d8c0', '#ffffff'), YEMA = liso('#f0a020', '#fff0a0', 1.2), CLARA = liso('#f4efe2', '#ffffff', 0.9), PAN = liso('#d09448', '#ffe0a0');
const agua = (c: string, luz = '#ffffff') => mat(c, luz, 1.05, (x, y) => (azar(x / 1.6, y / 1.6, 5) > 0.95 ? 2 : 0)); // con burbujas
const arco = (cx: number, cy: number, rx: number, ry: number, a: number, b: number, n = 14): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
/** contorno de un frasco: mitad derecha de arriba abajo; la izquierda es su espejo */
const espejo = (d: P2[]): P2[] => [...d, ...d.slice().reverse().map(([x, y]) => [-x, y] as P2)];
const dentro = (p: P2[], x: number, y: number) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, e] = p[j]; if (b > y !== e > y && x < ((c - a) * (y - b)) / (e - b) + a) d = !d; } return d; };
export const corazon = (cx: number, cy: number, r: number): P2[] => Array.from({ length: 22 }, (_, i) => { const t = (i / 22) * Math.PI * 2; return [cx + (r * 16 * Math.sin(t) ** 3) / 16, cy - (r * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 16]; });

const FORMA: Record<string, P2[]> = {
  redondo: espejo([[4, -10], [4, -6], [9, -3], [13, 2], [14.5, 8], [13, 14], [9, 19], [4, 21]]),
  matraz: espejo([[4, -10], [4, -5], [7, 1], [15, 16], [15, 20], [13, 22]]),
  alto: espejo([[4, -12], [4, -8], [8, -5], [9, -2], [9, 20], [7, 22]]),
  cuadrado: espejo([[4, -9], [4, -5], [11, -4], [13, -1], [13, 19], [11, 21]]),
  gota: espejo([[3, -13], [3.4, -8], [6, -2], [11, 6], [12.5, 12], [10, 18], [5, 21.5]]),
  facetado: espejo([[4, -9], [4, -6], [13, 2], [15, 9], [8, 21]]),
  corazon: corazon(0, 7, 16),
};
/** Un frasco: vidrio, líquido hasta `nivel` y tapón. Encima, lo suyo de cada poción. */
function frasco(o: Obra, forma: string, col: string, m: { nivel?: number; col2?: string; tapon?: Mat; collar?: Mat } = {}) {
  const p = FORMA[forma], cy = forma === 'corazon' ? 7 : 8, niv = m.nivel ?? -1, arriba = forma === 'corazon' ? -7 : p[0][1], L1 = agua(col), L2 = agua(m.col2 ?? col);
  if (forma === 'corazon') o.tubo(VIDRIO, 0, -11, 0, -2, 7);
  o.pol(VIDRIO, p, 2.4, 0.86);
  const liq = p.map(([x, y]) => [x * 0.83, cy + (y - cy) * 0.86] as P2), cara = (q: Mat, a: number, b: number) => o.pieza(q, (x, y) => (y < a || y >= b || !dentro(liq, x, y) ? null : y < a + 1.8 && q === L1 ? 0.93 : 0.62 - x / 46 - (y - cy) / 60 + (x < -4 && y < cy ? 0.12 : 0)), false);
  if (m.col2) { cara(L1, niv, cy + 5); cara(L2, cy + 5, 40); } else cara(L1, niv, 40);
  const w = Math.max(...p.map((q) => q[0])); // reflejo del vidrio, a la izquierda
  o.raya(VIDRIO, 5, [[-w * 0.62, cy - 3], [-w * 0.68, cy + 4]]).punto(VIDRIO, 5, -w * 0.5, cy - 6);
  o.tubo(VIDRIO, 0, arriba, 0, arriba + 2.2, 11); if (m.collar) o.tubo(m.collar, 0, arriba + 3, 0, arriba + 5.4, 10.5);
  o.tubo(m.tapon ?? CORCHO, 0, arriba - 5.5, 0, arriba + 0.5, 7.5, 6.5);
}
const senal = (o: Obra, c: string, p: P2[], luz = '#ffffff') => o.pol(liso(c, luz), p, 1, 0.8);
const rayo = (x: number, y: number, e: number): P2[] => ([[2, -8], [-5, 1], [-1, 1], [-3, 8], [5, -2], [1, -2], [4, -8]] as P2[]).map(([a, b]) => [x + a * e, y + b * e]);
const estrella = (x: number, y: number, r: number, n = 5): P2[] => Array.from({ length: n * 2 }, (_, i) => { const a = (i / n) * Math.PI - Math.PI / 2, q = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
const hoja = (o: Obra, x: number, y: number, dx: number, dy: number, m: Mat = HOJA) => { const n: P2 = [-dy * 0.42, dx * 0.42]; o.pol(m, [[x, y], [x + dx * 0.45 + n[0], y + dy * 0.45 + n[1]], [x + dx, y + dy], [x + dx * 0.45 - n[0], y + dy * 0.45 - n[1]]], 1.2, 0.62); o.raya(m, 1, [[x, y], [x + dx * 0.8, y + dy * 0.8]]); };
const vapor = (o: Obra, y: number, xs = [-7, 1, 9]) => { for (const x of xs) for (const [a, b] of [[0, 0], [1.5, -2], [1.5, -4], [0, -6], [-1.5, -8], [-1.5, -10]]) o.chispa('#ffffff', 24 + x + a, 24 + y + b); };
const seta = (o: Obra, x: number, y: number, e: number, c: string) => { o.tubo(LOZA, x, y, x, y + 7 * e, 4 * e, 5 * e); o.bola(liso(c), x, y + e, 7 * e, 6 * e, true, y + e); o.punto(LOZA, 5, x - 2 * e, y - 2 * e).punto(LOZA, 5, x + 3 * e, y - e); };

/** cuenco de barro o loza, con lo que lleve dentro */
function cuenco(o: Obra, m: Mat, caldo: string, y = 2) {
  o.pieza(m, (x, v) => { const t = (v - y) / 17; if (t < 0 || t > 1) return null; const w = 21 * Math.sqrt(1 - t * t * 0.72); if (Math.abs(x) > w) return null; return o.luz(x / w, 0.35 + t * 0.5, Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) * 0.9); });
  o.tubo(m, -9, y + 18, 9, y + 18, 3.4); o.bola(m, 0, y, 22, 7.5); o.bola(agua(caldo), 0, y, 18.5, 5.4, false); // boca y caldo
  o.pieza(agua(caldo), (x, v) => { const r = (x / 18.5) ** 2 + ((v - y) / 5.4) ** 2; return r > 1 ? null : r > 0.8 && v < y ? 0.3 : 0.6 - x / 70; }, false);
}
const plato = (o: Obra, y = 14, m = LOZA, rx = 22) => { o.bola(m, 0, y + 2, rx, 6.5); o.pieza(m, (x, v) => { const r = (x / rx) ** 2 + ((v - y) / 6) ** 2; return r > 1 ? null : r > 0.72 ? 0.9 : 0.55; }, false); };

const HACER: Record<string, (o: Obra) => void> = {
  pocion_vida: (o) => { frasco(o, 'redondo', '#d82a34'); senal(o, '#ffd0cc', corazon(0, 10, 5)); },
  pocion_vida_mayor: (o) => { for (const s of [-1, 1]) for (const [y, w] of [[-4, 9], [0, 7], [4, 5]]) o.pol(ORO, [[s * 13, y], [s * (13 + w), y - 6], [s * (13 + w * 0.6), y + 1], [s * 13, y + 4]], 1.2, 0.7); frasco(o, 'corazon', '#e81848', { nivel: -4, collar: ORO, tapon: liso('#ff5a7a', '#ffffff', 1.4) }); senal(o, '#ffd76a', estrella(0, 7, 5.5, 4)); },
  pocion_vigor: (o) => { frasco(o, 'redondo', '#38b848'); const h = liso('#d8f88a', '#ffffff'); o.pol(h, [[-6, 15], [-6, 8], [0, 3], [7, 3], [6, 10], [1, 15]], 1.2, 0.8); o.raya(liso('#2a7a38'), 1, [[-8, 17], [4, 5]]); },
  pocion_celeridad: (o) => { frasco(o, 'alto', '#38b0e8', { nivel: -3 }); for (const [y, w] of [[2, 5], [7, 6], [12, 5]]) o.raya(liso('#e8fcff', '#ffffff'), 5, [[-w, y + 2], [w - 3, y - 1], [w, y - 2]]); for (const s of [-1, 1]) for (const k of [0, 1, 2]) o.pol(PLATA, [[s * 8.5, -4 + k * 4], [s * (17 - k * 2), -9 + k * 5], [s * 8.5, k * 4]], 1, 0.75); },
  pocion_fuerza: (o) => { frasco(o, 'cuadrado', '#f07018', { collar: HIERRO }); senal(o, '#fff0b0', [[-7, 14], [-7, 6], [-4, 3], [6, 3], [8, 6], [8, 11], [5, 14]]); const k = liso('#a83a10'); for (const x of [-3.5, 0, 3.5]) o.raya(k, 1, [[x, 3], [x, 8]]); o.raya(k, 1, [[-7, 9], [3, 9]]); },
  pocion_piedra: (o) => { frasco(o, 'facetado', '#8a8c9c', { nivel: 1, tapon: liso('#6a6a76') }); senal(o, '#d8dce8', [[-6, 5], [0, 3], [6, 5], [6, 11], [0, 17], [-6, 11]]); o.raya(liso('#5a5c6c'), 1, [[0, 4], [0, 16]]).raya(liso('#5a5c6c'), 1, [[-5, 9], [5, 9]]); },
  pocion_calma: (o) => { frasco(o, 'gota', '#b088e0', { nivel: 2 }); for (const [x, y] of [[-6, -4], [6, -4], [-3, -7], [3, -7], [0, -8]]) hoja(o, 0, 16, x, y, liso('#ffd8f4', '#ffffff')); },
  pocion_cazador: (o) => { frasco(o, 'matraz', '#c0b820', { nivel: 3 }); o.aro(liso('#fff8d0'), 0, 13, 5.6, 2, false).bola(liso('#d83a2a'), 0, 13, 2, 2, false); o.tubo(TABLA, -15, -12, 15, -2, 2); o.pol(PLATA, [[13, -6], [21, 0], [12, 1]], 1, 0.75); o.pol(liso('#e8e0d0'), [[-15, -12], [-20, -17], [-21, -12], [-17, -9]], 1, 0.7); },
  elixir_ambar: (o) => { frasco(o, 'facetado', '#e88a10', { nivel: -2, collar: ORO, tapon: liso('#ffb838', '#ffffff', 1.4) }); const k = liso('#5a2a08'); o.bola(k, 0, 9, 2, 3.4, false); for (const [a, b] of [[-5, 5], [-6, 9], [-5, 13], [5, 5], [6, 9], [5, 13]]) o.raya(k, 1, [[0, 9], [a, b]]); },
  polvo_fosil: (o) => { frasco(o, 'cuadrado', '#c8b890', { nivel: 4, tapon: HUESO }); o.tubo(HUESO, -6, 15, 6, 3, 3.4); for (const [x, y] of [[-7, 14], [-5, 17], [7, 4], [5, 1.5]]) o.bola(HUESO, x, y, 2.6, 2.6); },
  elixir_aurora: (o) => { frasco(o, 'alto', '#38d8a0', { nivel: -4, col2: '#8a58e8', collar: PLATA, tapon: liso('#a8f0ff', '#ffffff', 1.4) }); for (const [y, c] of [[1, '#d0ffe8'], [6, '#a0ffd8'], [11, '#d8c0ff']] as [number, string][]) o.raya(liso(c, '#ffffff'), 5, [[-7, y + 1], [-3, y - 1], [2, y + 1], [6, y - 1]]); o.brillo('#c8fff0', 38, 12).brillo('#d8c0ff', 10, 20); },
  pocion_setas: (o) => { frasco(o, 'matraz', '#a04ac0', { nivel: 2 }); seta(o, -3, 11, 0.85, '#d83a3a'); seta(o, 6, 13, 0.55, '#f0a030'); },
  elixir_eter: (o) => { frasco(o, 'gota', '#28c8f0', { nivel: -4, collar: ORO, tapon: liso('#c8f8ff', '#ffffff', 1.5) }); o.pol(liso('#e8fcff', '#ffffff', 1.4), [[0, 2], [5, 10], [0, 18], [-5, 10]], 2, 0.6); o.brillo('#8af0ff', 40, 18, true).brillo('#8af0ff', 9, 13); },
  tonico_vigor: (o) => { frasco(o, 'alto', '#e8a818', { nivel: -3, collar: HIERRO }); senal(o, '#fffbe0', rayo(0, 8, 1)); },
  antidoto: (o) => { frasco(o, 'cuadrado', '#2a9a58', { nivel: 1, tapon: madera('#6a4424') }); o.pol(CLARA, [[-9, 3], [9, 3], [9, 17], [-9, 17]], 1, 0.7); const k = liso('#2a7a3a'); o.curva(k, [[4, 5], [-3, 6], [-3, 9], [3, 10], [3, 13], [-4, 15]], 2.2, 1.6, false); o.punto(liso('#d82a2a'), 3, 5, 5); },
  venda: (o) => { o.pol(CLARA, [[2, 6], [21, 12], [20, 20], [1, 17]], 1.4, 0.6); o.tubo(CLARA, -8, -10, -8, 16, 27); o.bola(CLARA, -8, -10, 13.5, 5.5); for (const r of [9.5, 5.5, 2]) o.aro(liso('#c8b898'), -8, -10, r, 1, false, r * 0.42); const R = liso('#c8281e', '#ff9080'); o.pol(R, [[-17, -1], [1, -1], [1, 15], [-17, 15]], 1.4, 0.55); const B = liso('#f4f0ea', '#ffffff', 0.8); o.pol(B, [[-10, 1], [-6, 1], [-6, 13], [-10, 13]], 0.1, 0.8, false).pol(B, [[-14, 5], [-2, 5], [-2, 9], [-14, 9]], 0.1, 0.8, false); hoja(o, 8, -4, 9, -9); hoja(o, 8, -4, 2, -12); },
  infusion: (o) => { vapor(o, -8, [-9, -2, 5]); o.aro(LOZA, 17, 5, 6, 3.4); o.bola(LOZA, -1, 20, 20, 4.5); o.pieza(LOZA, (x, y) => { const t = (y + 4) / 21; if (t < 0 || t > 1) return null; const w = 16 * (1 - t * t * 0.4), n = (x + 1) / w; return Math.abs(n) > 1 ? null : o.luz(n, 0.3, Math.sqrt(1 - n * n)); }); o.bola(LOZA, -1, -4, 16, 5); o.bola(agua('#c8501e'), -1, -4, 13, 3.4, false); const F = liso('#e02a2a', '#ffb0a0'); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; o.bola(F, -2 + Math.cos(a) * 3.6, 8 + Math.sin(a) * 3.6, 3, 3, false); } o.bola(liso('#2a1a2a'), -2, 8, 1.8, 1.8, false); },
  cecina: (o) => { for (const [x, y, g] of [[-9, -2, -1], [1, 1, 0], [11, -1, 1]]) { o.pol(mat('#8a2c1c', '#f0a080', 1.1, (a, b) => (azar(a / 1.3, b / 6, x) < 0.16 ? 1 : 0)), [[x - 5, y - 14], [x + 4, y - 15], [x + 6 + g, y + 4], [x + 3 + g, y + 18], [x - 4 + g, y + 16], [x - 6, y + 2]], 2, 0.5); o.raya(GRASA, 3, [[x - 2, y - 10], [x - 1 + g, y + 2], [x - 2 + g, y + 11]]); } o.curva(CORDEL, [[-18, -10], [-6, -7], [6, -7], [19, -10]], 3); o.curva(CORDEL, [[2, -8], [-3, -17], [4, -20], [2, -9]], 2); },
  estofado: (o) => { vapor(o, -10); cuenco(o, BARRO, '#8a4420'); o.bola(CARNE, -9, 0, 5, 3.6); o.bola(CARNE, 3, 2.5, 5, 3); o.bola(liso('#f08020', '#ffe0a0'), 10, 0, 3.4, 2.6); o.bola(liso('#e8cc78'), -1, -2, 3.4, 2.4); o.punto(HOJA, 3, -3, 3).punto(HOJA, 4, 6, -2).punto(HOJA, 3, 13, 2); },
  sopa: (o) => { vapor(o, -12, [-10, -2]); cuenco(o, liso('#4a78b0', '#c0e0ff'), '#e8d490'); const Z = liso('#7aa0c0', '#ffffff', 1.2); o.pol(Z, [[-12, 1], [-7, -4], [3, -4], [8, -1], [14, -6], [14, 4], [8, 1], [3, 4], [-7, 4]], 1.8, 0.6); o.punto(liso('#1a1a2a'), 0, -8, -1); o.raya(Z, 1, [[-4, -3], [-3, 0], [-4, 3]]); },
  guiso_setas: (o) => { vapor(o, -14, [-4, 4]); cuenco(o, TABLA, '#7a5230'); seta(o, -9, -5, 0.9, '#a8623a'); seta(o, 9, -4, 0.8, '#c88a50'); seta(o, 0, -3, 1, '#8a4a2a'); },
  caldo_norte: (o) => { vapor(o, -10); cuenco(o, liso('#8a94a4', '#ffffff'), '#e0a040'); for (const [x, y] of [[-9, 0], [0, 2], [9, 0]]) o.bola(liso('#fff0c0'), x, y, 3.6, 2.4); o.pol(liso('#a8e8ff', '#ffffff', 1.3), [[-12, 9], [-9, 6], [-6, 9], [-9, 14]], 1, 0.6).pol(liso('#a8e8ff', '#ffffff', 1.3), [[6, 9], [9, 6], [12, 9], [9, 14]], 1, 0.6); },
  tortilla: (o) => { o.tubo(TABLA, 12, -8, 23, -18, 5); o.bola(HIERRO, -2, 5, 21, 15); o.bola(liso('#3a3a44', '#8a90a0'), -2, 4, 17.5, 11.5, false); o.pieza(CLARA, (x, y) => { const a = Math.atan2(y - 4, x + 2), r = Math.hypot((x + 2) / 14.5, (y - 4) / 9.5) - 0.06 * Math.sin(a * 5); return r > 1 ? null : r > 0.85 ? 0.62 : 0.85; }); o.bola(YEMA, -6, 3, 5, 4); o.bola(YEMA, 5, 6, 4.4, 3.6); o.punto(HOJA, 2, 0, 0).punto(HOJA, 2, -11, 7).punto(HOJA, 3, 9, 1); },
  pastel: (o) => { plato(o, 15); o.pol(PAN, [[-17, 0], [17, 0], [13, 15], [-13, 15]], 1.4, 0.55); for (let x = -13; x <= 13; x += 4.4) o.raya(PAN, 1, [[x, 2], [x * 0.8, 14]]); o.bola(PAN, 0, -1, 19, 8.5); o.bola(liso('#4a3a9a', '#c0b0ff'), 0, -1.5, 15.5, 6, false); for (const [x, y, c] of [[-10, -2, 0], [-5, -4, 1], [0, -2, 0], [5, -4.5, 0], [10, -2, 1], [-4, 1, 0], [5, 1, 1]]) o.bola(liso(c ? '#c82a4a' : '#5a50c8', '#ffffff', 1.2), x, y, 2.9, 2.7); for (const s of [-1, 1]) o.tubo(PAN, s * -14, -5, s * 14, 3, 2.4); },
  brocheta: (o) => { for (const [dx, dy] of [[-5, -4], [5, 4]]) { o.tubo(TABLA, -21 + dx, 19 + dy, 20 + dx, -18 + dy, 2); [[-11, CARNE], [-4, liso('#e8b830', '#fff0a0')], [2, CARNE], [8, liso('#4f9a3a', '#d0f090')], [13, CARNE]].forEach(([t, m]) => { const x = (t as number) + dx, y = -(t as number) * 0.9 + 0.5 + dy; o.bola(m as Mat, x, y, 4.8, 4.6); }); } },
  banquete: (o) => { plato(o, 13, ORO, 23); o.bola(CARNE, -1, 3, 14, 11); o.bola(CARNE, -9, 7, 7, 5.5); for (const s of [0, 1]) { o.tubo(CARNE, 8 + s * 2, 6 - s * 8, 15 + s * 2, 0 - s * 8, 8, 4); o.tubo(HUESO, 14 + s * 2, 1 - s * 8, 19 + s * 2, -4 - s * 8, 2.6); o.bola(HUESO, 19.5 + s * 2, -4 - s * 8, 2.2, 2.2); } for (const x of [-19, -14, 15]) hoja(o, x, 15, x < 0 ? -2 : 3, -7); o.bola(liso('#d82a2a', '#ffc0b0', 1.2), 18, 13, 3.6, 3.6); o.bola(liso('#6a3aa0', '#e0c0ff', 1.2), -16, 14, 2.6, 2.6).bola(liso('#6a3aa0', '#e0c0ff', 1.2), -12, 15, 2.6, 2.6).bola(liso('#6a3aa0', '#e0c0ff', 1.2), -14, 17, 2.6, 2.6); vapor(o, -10, [-9, -1]); },
  abono: (o) => { const T = liso('#5a3a20', '#c89860', 0.9), S = mat('#c8a468', '#fff0c8', 0.9, (x, y) => ((Math.floor(x) + Math.floor(y)) % 3 === 0 ? -1 : 0)); o.pol(S, [[-11, -6], [11, -6], [16, 6], [16, 18], [11, 22], [-11, 22], [-16, 18], [-16, 6]], 3, 0.55); o.bola(S, 0, -7, 14, 5); o.bola(T, 0, -8, 12, 6); o.bola(T, -4, -11, 5, 3.6).bola(T, 5, -10, 4.4, 3.4); hoja(o, 0, -12, -7, -9); hoja(o, 0, -12, 7, -8); o.tubo(HOJA, 0, -10, 0, -14, 1.8); const V = liso('#3f7a2a'); o.curva(V, arco(0, 9, 5.6, 5.6, -60, 40, 6), 2.2, 2.2, false).curva(V, arco(0, 9, 5.6, 5.6, 60, 160, 6), 2.2, 2.2, false).curva(V, arco(0, 9, 5.6, 5.6, 180, 280, 6), 2.2, 2.2, false); },
  conserva: (o) => { const c = espejo([[10, -9], [14, -6], [14, 18], [11, 21]]); o.pol(VIDRIO, c, 2, 0.86); o.pol(liso('#d85a28', '#ffd0a0'), espejo([[11.4, -4], [11.4, 17], [9.5, 19]]), 1, 0.45, false); for (const [x, y, m] of [[-6, 0, 0], [3, -1, 1], [7, 6, 0], [-2, 7, 1], [-7, 12, 1], [4, 14, 0]]) o.bola(liso(m ? '#f0a030' : '#e03a2a', '#fff0d0', 1.1), x, y, 4.6, 4.4); o.tubo(liso('#d84a3a', '#ffc8b8'), -15, -11, 15, -11, 7); o.curva(CORDEL, [[-13, -7], [0, -5.6], [13, -7]], 2); o.pol(CLARA, [[-7, 6], [7, 6], [7, 14], [-7, 14]], 1, 0.75); hoja(o, -4, 12, 8, -4); o.raya(VIDRIO, 5, [[-12, -3], [-12, 8]]); },
};
export const CONSUMIBLES_DIB = Object.keys(HACER);
export function obraConsumible(id: string, L: Lado): Obra | null { const f = HACER[id]; return f ? Obra.encajar(L, f, 'c' + id) : null; }
