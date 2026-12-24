// ESCUDOS y AMULETOS (ver obra.ts). Escudos: seis formas y cinco materiales; el blasón va con el color del estandarte del Rey.
import { Obra, type Lado, type Mat, type P2 } from './obra';
import { ADORNO, GEMA, liso, madera, metal } from './materiales';

export interface DatosEscudo { forma: string; material: string; color: string; luz: string; borde: string; calidad: number; emblema: string }
const arco = (cx: number, cy: number, rx: number, ry: number, a: number, b: number, n = 18): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
const FORMA: Record<string, P2[]> = {
  broquel: arco(0, 0, 16, 16, 0, 340, 26), rodela: arco(0, 0, 22, 22, 0, 350, 34),
  cometa: [...arco(0, -10, 16, 12, 180, 360, 16), [15, -2], [11, 9], [5, 18], [0, 23], [-5, 18], [-11, 9], [-15, -2]],
  heraldico: [[-18, -20], [-9, -18.4], [0, -21], [9, -18.4], [18, -20], [18.4, -4], [16, 7], [10, 15.6], [0, 22], [-10, 15.6], [-16, 7], [-18.4, -4]],
  paves: [[-11, -22], [11, -22], [16.4, -17], [16.4, 18], [12, 22], [-12, 22], [-16.4, 18], [-16.4, -17]], torre: [[-17, -22], [17, -22], [18, -20], [18, 20], [17, 22], [-17, 22], [-18, 20], [-18, -20]],
};
const encoge = (p: P2[], k: number): P2[] => p.map(([x, y]) => [x * k, y * k]);
const dentroDe = (p: P2[]) => (x: number, y: number) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, e] = p[j]; if (b > y !== e > y && x < ((c - a) * (y - b)) / (e - b) + a) d = !d; } return d; };
export const FORMAS_DIB = Object.keys(FORMA);
export function obraEscudo(d: DatosEscudo, L: Lado): Obra | null {
  const p = FORMA[d.forma]; if (!p) return null;
  const f = d.forma, redondo = f === 'broquel' || f === 'rodela', M: Mat = d.material === 'madera' ? madera(d.color) : metal(d.material, d.color, d.luz), B = liso(d.borde, '#e8ecf4', 1.25), G = liso(ADORNO[Math.min(5, d.calidad + 1)], '#fff6c8', 1.25), E = liso(d.emblema, '#ffe8d0', 1.1), Q = d.calidad >= 2 ? liso(GEMA[Math.max(2, d.calidad)], '#ffffff', 1.4) : null;
  const dentro = dentroDe(encoge(p, f === 'broquel' ? 0.8 : 0.86)), alto = f === 'broquel' ? 16 : 22;
  return Obra.encajar(L, (o) => {
    o.pol(B, p, 2.4, 0.5);
    const cara = (m: Mat, si: (x: number, y: number) => boolean, sombra = false) => o.pieza(m, (x, y) => { if (!dentro(x, y) || !si(x, y)) return null; const a = x / (alto * (redondo ? 1 : 0.9)), b = redondo ? y / alto : (y / alto) * 0.35; return o.luz(a * 0.85, b * 0.85, Math.sqrt(Math.max(0, 1 - a * a * 0.7 - b * b * 0.7))); }, sombra);
    cara(M, () => true, true);
    if (d.material === 'madera') for (let x = -15; x <= 15; x += 6) for (let y = -21; y < 22; y += o.paso) if (dentro(x, y)) o.punto(M, 0, x, y).punto(M, 3, x + 1.1, y);
    // el blasón, con el color del estandarte
    if (f === 'cometa') { cara(E, (x, y) => Math.abs(x * 0.8 - y - 4) < 4.6); /* una banda, nunca una cruz roja: es un emblema protegido */ } else if (f === 'heraldico') { cara(E, (x, y) => (x < 0) === (y < -1)); o.raya(G, 4, [[0, -18], [0, 18]]).raya(G, 3, [[-15.6, -1], [15.6, -1]]); }
    else if (f === 'paves') { cara(E, (x) => Math.abs(x) > 7.4 && Math.abs(x) < 11.6); o.tubo(M, 0, -20, 0, 20, 7); } else if (f === 'torre') { cara(E, (x, y) => Math.abs(y) < 13 && Math.abs(Math.abs(x) * 0.8 + y - 2) < 4); }
    else if (f === 'rodela') { cara(E, (x, y) => Math.floor(((Math.atan2(y, x) / Math.PI) * 4 + 8.5)) % 2 === 0); }
    // corona de remaches y umbo
    const n = redondo ? 10 : 0; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.3; o.bola(G, Math.cos(a) * alto * 0.88, Math.sin(a) * alto * 0.88, 1.3, 1.3); }
    if (f === 'torre' || f === 'paves') for (const y of f === 'torre' ? [-20, 0, 20] : [-19, 19]) for (const x of f === 'torre' ? [-15.6, 15.6] : [-11, 11]) o.bola(G, x, y, 1.6, 1.6);
    if (f === 'torre') for (const y of [-14.6, 14.6]) o.tubo(B, -15, y, 15, y, 2.4);
    const u = { broquel: 7, rodela: 7, cometa: 4, heraldico: 0, paves: 0, torre: 5 }[f] ?? 0, uy = f === 'cometa' ? -6 : 0;
    if (u) { o.bola(B, 0, uy, u + 1.4, u + 1.4); o.bola(d.calidad >= 1 ? G : B, 0, uy, u - 0.6, u - 0.6); }
    if (f === 'heraldico') { o.pol(G, [[0, -9], [2.4, -3.4], [8, -3], [3.6, 0.8], [5, 6.4], [0, 3.2], [-5, 6.4], [-3.6, 0.8], [-8, -3], [-2.4, -3.4]], 1.3, 0.62); }
    if (Q) o.bola(Q, 0, uy, f === 'broquel' || f === 'rodela' ? 2.6 : 2, f === 'broquel' || f === 'rodela' ? 2.6 : 2);
    if (redondo && d.calidad >= 2) for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.78; o.pol(G, [[Math.cos(a - 0.3) * 8, Math.sin(a - 0.3) * 8], [Math.cos(a) * alto * 0.66, Math.sin(a) * alto * 0.66], [Math.cos(a + 0.3) * 8, Math.sin(a + 0.3) * 8]], 1, 0.6); }
  }, `e${f}${d.calidad}`);
}

// ---------------- amuletos ----------------
const ORO = liso('#e0a52c', '#fff6c8', 1.25), PLATA = liso('#a8b0c0', '#ffffff', 1.3), CORDON = liso('#6a3a20', '#d8a070');
const cadena = (o: Obra, m: Mat, y = -4) => { const p = arco(0, y - 1, 15, 17, 100, 440, 30); p.forEach(([x, yy], i) => (i % 2 ? o.bola(m, x, yy, 1.3, 1.3) : o.bola(m, x, yy, 1.8, 1.8))); };
const AMULETO: Record<string, (o: Obra) => void> = {
  amuleto_ambar: (o) => { const A = liso('#e8901c', '#fff0a0', 1.35); o.curva(CORDON, arco(0, -5, 14, 16, 110, 430, 20), 2.2); o.tubo(ORO, -4, 7, 4, 7, 4, 4, true, true); o.bola(ORO, 0, 14, 9.6, 9.4); o.bola(A, 0, 14, 7.4, 7.4); o.bola(liso('#7a3a10'), 0.6, 14.6, 1.3, 2.6, false); for (const s of [-1, 1]) for (const y of [12.6, 15, 17]) o.raya(liso('#7a3a10'), 1, [[0.6, y], [0.6 + s * 3, y + 0.8]]); o.raya(A, 5, [[-4.4, 12], [-2, 9.6]]); },
  amuleto_viento: (o) => { cadena(o, PLATA); const V = liso('#5ad0c0', '#f0fffa', 1.3); o.aro(PLATA, 0, 12, 9.4, 3); for (const s of [-1, 1]) o.pol(PLATA, [[s * 8, 8], [s * 20, 3], [s * 17, 8], [s * 19, 11], [s * 15, 13], [s * 16, 17], [s * 8, 16]], 1.4, s < 0 ? 0.72 : 0.5); o.bola(V, 0, 12, 7.4, 7.4); o.curva(liso('#ffffff'), [[-4, 14], [0, 16], [4, 13], [2, 9], [-2, 10], [-1, 12.6]], 1.4); },
  amuleto_oro: (o) => { cadena(o, ORO); o.bola(ORO, 0, 12, 11, 11); o.aro(ORO, 0, 12, 8.6, 1.6, false); o.pol(liso('#c03a2a', '#ffc0a0', 1.3), [[0, 5], [6, 11], [0, 19], [-6, 11]], 2, 0.6); o.raya(ORO, 5, [[-6, 6], [-3, 3.6]]); for (const s of [-1, 1]) o.bola(ORO, s * 9, 2, 2.4, 2.4); },
  amuleto_vida: (o) => { o.curva(CORDON, arco(0, -5, 14, 16, 110, 430, 20), 2.2); const E = liso('#3a9a4a', '#d0ffb0', 1.2); for (const s of [-1, 1]) { o.pol(liso('#efe6d0'), [[s * 7, 4], [s * 12, 6], [s * 11, 15]], 1, 0.7); o.bola(ORO, s * 8.6, 3.6, 1.8, 1.8); } o.pol(E, [[-9, 5], [0, 2], [9, 5], [8, 14], [0, 23], [-8, 14]], 2.6, 0.55); o.raya(E, 1, [[0, 4], [0, 21]]).raya(E, 1, [[0, 9], [-6, 6]]).raya(E, 1, [[0, 9], [6, 6]]).raya(E, 1, [[0, 14], [-6, 11]]).raya(E, 1, [[0, 14], [6, 11]]); o.bola(liso('#d83a4a', '#ffd0d0', 1.3), 0, 10, 2.8, 2.8); },
};
// los 12 de la armería de trofeos: colgante, talismán, fetiche, amuleto, medallón, broche, anillo, sello, relicario, torque, diadema y Ojo del mundo
const G = (c: string) => liso(c, '#ffffff', 1.4), HUESO = liso('#ece2c8', '#ffffff', 0.9), PLUMA = liso('#3a8a6a', '#c0ffd8'), COBRE = liso('#b8642c', '#ffd0a0', 1.2), NEGRO = liso('#2a2430', '#8a80a0');
const cordel = (o: Obra) => o.curva(CORDON, arco(0, -5, 14, 16, 110, 430, 20), 2.2);
const pluma = (o: Obra, x: number, y: number, g: number, m: Mat) => { o.curva(m, [[x, y], [x + g, y + 6], [x + g * 1.6, y + 13]], 5, 2); o.raya(m, 5, [[x, y], [x + g, y + 6], [x + g * 1.6, y + 13]]); };
const TROFEOS: ((o: Obra) => void)[] = [
  (o) => { cordel(o); o.tubo(COBRE, -3, 8, 3, 8, 4, 4, true, true); o.pol(G('#4ab0e0'), [[0, 7], [6, 13], [0, 24], [-6, 13]], 2.2, 0.62); },
  (o) => { cordel(o); o.pol(HUESO, [[-9, 5], [9, 5], [10, 15], [0, 23], [-10, 15]], 2, 0.6); o.aro(liso('#a83a2a'), 0, 13, 4.4, 1.6, false); o.bola(liso('#a83a2a'), 0, 13, 1.5, 1.5, false); for (const x of [-6, 6]) o.punto(NEGRO, 1, x, 8); },
  (o) => { cordel(o); pluma(o, -6, 10, -2.6, PLUMA); pluma(o, 6, 10, 2.6, liso('#c8502a', '#ffd0a0')); o.pol(liso('#8a5a2e', '#f0c890'), [[-7, 3], [7, 3], [8, 12], [4, 21], [-4, 21], [-8, 12]], 2.2, 0.55); for (const x of [-3.2, 3.2]) o.bola(HUESO, x, 10, 1.9, 1.9); for (const x of [-3.2, 3.2]) o.punto(NEGRO, 0, x, 10); o.raya(NEGRO, 0, [[-3, 16], [3, 16]]); },
  (o) => { cadena(o, PLATA); o.bola(PLATA, 0, 13, 10, 10); o.bola(G('#38a860'), 0, 13, 6.8, 6.8); o.raya(PLATA, 5, [[-6, 13], [6, 13]]).raya(PLATA, 5, [[0, 7], [0, 19]]); o.bola(PLATA, 0, 13, 2.2, 2.2); },
  (o) => { o.pol(liso('#a82a3a', '#ffb0b0'), [[-13, -22], [-4, -22], [3, 4], [-3, 4]], 1.2, 0.6); o.pol(liso('#2a4a9a', '#b0c8ff'), [[13, -22], [4, -22], [-3, 4], [3, 4]], 1.2, 0.5); o.bola(ORO, 0, 12, 11, 11); o.aro(ORO, 0, 12, 8.6, 1.4, false); o.pol(ORO, [[-5, 16], [-6, 8], [-2.6, 11], [0, 6.4], [2.6, 11], [6, 8], [5, 16]], 1.2, 0.8); },
  (o) => { o.tubo(ORO, -20, 12, 20, -12, 2.4); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; o.bola(ORO, Math.cos(a) * 12, Math.sin(a) * 12, 4.6, 4.6); o.bola(G('#e8f0ff'), Math.cos(a) * 12, Math.sin(a) * 12, 1.8, 1.8); } o.bola(ORO, 0, 0, 10, 10); o.bola(G('#a030c8'), 0, 0, 7, 7); },
  (o) => { o.aro(ORO, 0, 7, 13, 5.4); o.pol(ORO, [[-7, -7], [7, -7], [5, -1], [-5, -1]], 1.4, 0.6); o.pol(G('#d82a4a'), [[-5, -19], [5, -19], [9, -14], [0, -4], [-9, -14]], 2.2, 0.64); o.raya(G('#d82a4a'), 5, [[-8, -14], [8, -14]]); },
  (o) => { o.aro(ORO, 0, 10, 12, 6); o.bola(ORO, 0, -9, 12, 9.6); o.bola(NEGRO, 0, -9, 9, 7); o.pol(ORO, [[-5, -5], [-6, -12], [-2.4, -9], [0, -14], [2.4, -9], [6, -12], [5, -5]], 1, 0.8); },
  (o) => { cadena(o, ORO); o.pol(ORO, [[-9, 4], [0, -2], [9, 4], [9, 22], [-9, 22]], 2, 0.6); o.pol(G('#ffb838'), [[-5.4, 6], [0, 3], [5.4, 6], [5.4, 18], [-5.4, 18]], 1.4, 0.7); o.tubo(HUESO, 0, 7, 0, 17, 2.4); o.bola(HUESO, 0, 7, 2, 1.6); o.bola(HUESO, 0, 17, 2, 1.6); for (const x of [-9, 9]) o.bola(ORO, x, 22, 2, 2); },
  (o) => { const p = arco(0, 0, 18, 18, 116, 424, 26); o.curva(ORO, p, 6.4, 6.4); for (let i = 3; i < 25; i += 2) { const [x, y] = p[i]; o.raya(ORO, 0, [[x * 0.86, y * 0.86], [x * 1.12 + 1, y * 1.12 + 1]]); } for (const i of [0, 26]) { o.bola(ORO, p[i][0], p[i][1], 5, 5); o.bola(G('#2a9ae0'), p[i][0], p[i][1], 2.8, 2.8); } },
  (o) => { o.curva(ORO, arco(0, 4, 20, 13, 0, 180, 20), 4); o.curva(ORO, arco(0, 4, 20, 9, 180, 360, 20), 4.4); for (const [x, h] of [[-13, 9], [13, 9], [-7, 13], [7, 13], [0, 19]]) { const y = 4 - Math.sqrt(1 - (x / 20) ** 2) * 9; o.pol(ORO, [[x - 3, y], [x, y - h], [x + 3, y]], 1.2, 0.66); o.bola(G(x ? '#8ad8ff' : '#e83a6a'), x, y - h, x ? 1.8 : 2.6, x ? 1.8 : 2.6); } o.bola(G('#e83a6a'), 0, -5, 2.4, 2.4); },
  (o) => { cadena(o, ORO); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; o.pol(ORO, [[Math.cos(a - 0.2) * 9, 12 + Math.sin(a - 0.2) * 9], [Math.cos(a) * 14, 12 + Math.sin(a) * 14], [Math.cos(a + 0.2) * 9, 12 + Math.sin(a + 0.2) * 9]], 0.8, 0.7); } o.bola(ORO, 0, 12, 10, 10); o.bola(G('#f4f8ff'), 0, 12, 8, 6); o.bola(G('#2aa0d8'), 0, 12, 4.4, 4.4); o.bola(NEGRO, 0, 12, 1.4, 3.2, false); },
];
TROFEOS.forEach((f, i) => { AMULETO[`tr_amuleto_${i}`] = f; });
export const AMULETOS_DIB = Object.keys(AMULETO);
export const obraAmuleto = (id: string, L: Lado): Obra | null => (AMULETO[id] ? Obra.encajar(L, AMULETO[id]) : null);
