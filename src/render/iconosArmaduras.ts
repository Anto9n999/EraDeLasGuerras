// v0.99.74 — ICONOS DE ARMADURAS a 32×32, vistas de frente y hechas por PIEZAS: peto con su forma (coraza, túnica,
// capa, traje), hombreras, el tejido o la trama de su tipo (malla, escamas, acolchado, tachuelas, láminas, huesos…)
// y los añadidos de su especialidad (calderas, bobinas, escafandra, púas, runas, pieles, llamas…).
// El color es el del material; después se pixela y se le pone contorno, igual que las armas.
import { lienzo } from './sprites';
import { tono } from './criaturas';
import { pixelar, type ColArma } from './iconosArmas';

type C2 = CanvasRenderingContext2D;
type Patron = 'liso' | 'malla' | 'escamas' | 'acolchado' | 'tachas' | 'laminas' | 'hueso' | 'seda';
type Forma = 'peto' | 'tunica' | 'capa' | 'traje';

function kit(x: C2, col: ColArma) {
  const M = col.M, L = col.L, D = tono(col.M, -0.38), DD = tono(col.M, -0.6), G = '#c8902c', Gl = '#f2d060', CU = '#5a3420', NEG = '#1a120c';
  const poly = (c: string, ...p: number[]) => { x.fillStyle = c; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); x.fill(); };
  const rect = (c: string, x0: number, y0: number, w: number, h: number) => { x.fillStyle = c; x.fillRect(x0, y0, w, h); };
  const circ = (c: string, cx: number, cy: number, r: number) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
  const linea = (c: string, g: number, ...p: number[]) => { x.strokeStyle = c; x.lineWidth = g; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
  const FORMAS: Record<Forma, number[]> = {
    peto: [10, 6, 22, 6, 25, 9, 24, 21, 22, 27, 10, 27, 8, 21, 7, 9],
    tunica: [10, 6, 22, 6, 25, 10, 24, 22, 26, 29, 6, 29, 8, 22, 7, 10],
    capa: [11, 5, 21, 5, 24, 9, 27, 29, 16, 27, 5, 29, 8, 9],
    traje: [9, 7, 23, 7, 26, 10, 25, 23, 23, 29, 9, 29, 7, 23, 6, 10],
  };
  let forma: number[] = FORMAS.peto;
  /** Cuerpo con luz a la izquierda y sombra a la derecha; deja el recorte puesto para la trama. */
  const cuerpo = (f: Forma, c = M) => {
    forma = FORMAS[f]; poly(c, ...forma);
    x.save(); x.beginPath(); x.moveTo(forma[0], forma[1]); for (let i = 2; i < forma.length; i += 2) x.lineTo(forma[i], forma[i + 1]); x.closePath(); x.clip();
    rect(tono(c, 0.28), 6, 4, 4, 26); rect(tono(c, -0.3), 22, 4, 6, 26);
  };
  const trama = (p: Patron, a = D, b = L) => {
    if (p === 'malla') for (let y = 8; y < 30; y += 2) for (let xx = 6 + (y % 4 ? 1 : 0); xx < 27; xx += 2) rect(a, xx, y, 1, 1);
    if (p === 'escamas') for (let y = 8, f = 0; y < 30; y += 3, f++) for (let xx = 5 + (f % 2) * 2; xx < 28; xx += 4) { linea(a, 1, xx - 2, y, xx, y + 2, xx + 2, y); rect(b, xx - 1, y, 1, 1); }
    if (p === 'acolchado') { for (let xx = 9; xx < 25; xx += 3) rect(a, xx, 6, 1, 24); for (let y = 11; y < 29; y += 5) rect(a, 6, y, 22, 1); }
    if (p === 'tachas') for (let y = 9; y < 28; y += 4) for (let xx = 9 + ((y / 4) % 2 ? 2 : 0); xx < 25; xx += 4) { rect(Gl, xx, y, 1, 1); rect(G, xx + 1, y + 1, 1, 1); }
    if (p === 'laminas') for (let y = 17; y < 29; y += 3) { rect(a, 5, y, 24, 1); rect(b, 5, y + 1, 24, 1); }
    if (p === 'hueso') for (let y = 10; y < 25; y += 3) { linea(b, 2, 9, y + 1, 15, y - 1); linea(b, 2, 17, y - 1, 23, y + 1); }
    if (p === 'seda') { linea(b, 1, 16, 8, 16, 28); linea(b, 1, 8, 12, 24, 24); linea(b, 1, 24, 12, 8, 24); for (const r of [4, 8, 12]) { x.strokeStyle = b; x.lineWidth = 1; x.beginPath(); x.arc(16, 18, r, 0, Math.PI * 2); x.stroke(); } }
  };
  const fin = () => x.restore();
  /** Cuello, cinturón y faldón. */
  const cuello = (c = DD) => poly(c, 13, 6, 19, 6, 16, 10);
  const cinto = (y = 22, c = CU, hebilla = G) => { rect(c, 7, y, 18, 2); rect(hebilla, 15, y - 0.5, 3, 3); rect(NEG, 16, y + 0.5, 1, 1); };
  const quijote = () => { for (const xx of [9, 14, 19]) { rect(M, xx, 27, 4, 3); rect(L, xx, 27, 4, 1); } };
  /** Hombreras: tam 0 (nada) a 3 (enormes y en capas). */
  const hombros = (tam: number, c = M, cl = L) => {
    if (!tam) return;
    for (const s of [-1, 1]) {
      const cx = 16 + s * 9.5;
      for (let k = tam; k >= 1; k--) { const r = 2 + k * 1.3, cy = 8 + (tam - k) * 1.6; circ(tono(c, -0.12 * (tam - k)), cx, cy, r); }
      circ(cl, cx - s * 1, 7, 1.4);
    }
  };
  /** Peto rígido: arista central brillante. */
  const arista = () => { rect(L, 15, 8, 2, 13); rect(D, 17, 8, 1, 13); linea(D, 1, 9, 15, 16, 20, 23, 15); };
  return { x, M, L, D, DD, G, Gl, CU, NEG, poly, rect, circ, linea, cuerpo, trama, fin, cuello, cinto, quijote, hombros, arista };
}
type Kit = ReturnType<typeof kit>;

const llama = (k: Kit, cx: number, cy: number) => { k.poly('#e8502a', cx - 4, cy + 4, cx - 3, cy - 2, cx - 1, cy, cx, cy - 6, cx + 2, cy - 1, cx + 3, cy - 3, cx + 4, cy + 4); k.poly('#ffc040', cx - 2, cy + 4, cx, cy - 2, cx + 2, cy + 4); };
const coraza = (k: Kit, hombro = 2) => { k.cuerpo('peto'); k.arista(); k.fin(); k.cuello(); k.quijote(); k.cinto(21, k.D, k.G); k.hombros(hombro); };
const placas = (k: Kit, hombro = 3) => { k.cuerpo('peto'); k.trama('laminas'); k.arista(); k.fin(); k.rect(k.L, 11, 5, 10, 2); k.rect(k.D, 11, 7, 10, 1); k.quijote(); k.hombros(hombro); };

const DIB: Record<string, (k: Kit) => void> = {
  // ---- las 6 del arsenal del Rey ----
  gambeson: (k) => { k.cuerpo('tunica'); k.trama('acolchado'); k.fin(); k.cuello(); k.cinto(20); },
  cota: (k) => { k.cuerpo('tunica'); k.trama('malla'); k.fin(); k.cuello(); k.cinto(20); k.hombros(1); },
  escamas: (k) => { k.cuerpo('peto'); k.trama('escamas'); k.fin(); k.cuello(); k.cinto(22); k.hombros(1); },
  brigantina: (k) => { k.cuerpo('peto'); k.trama('tachas'); k.fin(); k.cuello(); k.cinto(22); k.hombros(1); },
  coraza: (k) => coraza(k),
  placas: (k) => placas(k),
  // ---- armería de guerra ----
  gambeson_guerra: (k) => { k.cuerpo('tunica'); k.trama('acolchado'); k.fin(); k.cuello(); k.cinto(20); },
  cota_guerra: (k) => { k.cuerpo('tunica'); k.trama('malla'); k.fin(); k.cuello(); k.cinto(20); k.hombros(1); },
  coraza_guerra: (k) => coraza(k),
  placas_guerra: (k) => placas(k),
  acolchada: (k) => { k.cuerpo('peto'); k.trama('acolchado'); k.trama('acolchado', k.DD); k.fin(); k.cuello(); k.hombros(1, k.D, k.M); for (const y of [12, 17]) k.rect(k.CU, 7, y, 18, 1.5); },
  placas_gruesas: (k) => { placas(k, 3); for (const [xx, y] of [[10, 10], [22, 10], [10, 15], [22, 15]]) { k.circ(k.Gl, xx, y, 1); } k.rect(k.DD, 8, 24, 16, 2); },
  anillas: (k) => { k.cuerpo('tunica'); k.trama('malla', k.L); k.trama('malla', k.D); k.fin(); k.cuello(); k.rect(k.L, 7, 27, 18, 1); k.cinto(20); },
  escamas_guerra: (k) => { k.cuerpo('peto'); k.trama('escamas'); k.fin(); k.cuello(); k.cinto(22); k.hombros(2); k.quijote(); },
  brigantina_guerra: (k) => { k.cuerpo('peto', tono(k.M, -0.15)); k.trama('tachas'); k.fin(); k.cuello(); k.cinto(22); k.hombros(2); },
  blindaje_vapor: (k) => { placas(k, 2); k.rect('#3a3229', 11, 3, 3, 4); k.rect('#3a3229', 18, 3, 3, 4); k.circ('#e8e8f0', 12, 1.5, 1.5); k.circ('#e8e8f0', 20, 1, 1.5); k.circ(k.G, 16, 14, 3); k.circ('#f4f0e8', 16, 14, 2); k.rect(k.NEG, 16, 13, 1, 2); },
  manto_runico: (k) => { k.cuerpo('capa'); k.fin(); k.poly(k.D, 11, 5, 21, 5, 16, 11); for (const [xx, y] of [[12, 16], [20, 16], [16, 22], [11, 24], [21, 24]]) { k.linea('#9ae8ff', 1, xx - 1, y - 2, xx + 1, y, xx - 1, y + 2); } k.circ('#9ae8ff', 16, 9, 1.5); },
  traje_aislante: (k) => { k.cuerpo('traje', '#3a3a42'); k.fin(); for (const y of [12, 18, 24]) k.rect(k.G, 6, y, 20, 1.5); k.rect(k.M, 12, 8, 8, 10); k.rect(k.L, 12, 8, 8, 1); for (const xx of [14, 18]) { k.circ(k.G, xx, 13, 1.6); k.rect(k.NEG, xx, 13, 1, 1); } k.hombros(1, k.M, k.L); },
  pelliza: (k) => { k.cuerpo('tunica'); k.fin(); k.poly('#f4f0e8', 9, 5, 23, 5, 24, 9, 16, 11, 8, 9); k.rect('#f4f0e8', 6, 27, 20, 3); k.rect('#d8d0c0', 15, 13, 2, 14); for (const xx of [9, 13, 19, 23]) k.rect('#d8d0c0', xx, 8, 1, 2); },
  ignifuga: (k) => { k.cuerpo('capa'); k.fin(); k.poly(k.D, 11, 5, 21, 5, 16, 11); llama(k, 16, 20); },
  salamandra: (k) => { k.cuerpo('peto'); k.trama('escamas', '#8a2a14', '#ff8a4a'); k.fin(); k.cuello(); k.hombros(2, tono(k.M, -0.1)); llama(k, 16, 18); },
  cuero_tachonado: (k) => { k.cuerpo('peto', '#7a4a28'); k.trama('tachas'); k.fin(); k.cuello(); k.cinto(22, k.D); k.hombros(1, '#6a3a20', '#9a6a40'); },
  espejo: (k) => { coraza(k, 2); k.circ('#ffffff', 16, 14, 4.5); k.circ('#c8f4ff', 16, 14, 3.5); k.linea('#ffffff', 1, 14, 16, 18, 12); },
  trinchera: (k) => { k.cuerpo('traje'); k.trama('laminas'); k.trama('laminas', k.DD); k.fin(); k.rect(k.M, 9, 3, 14, 5); k.rect(k.L, 9, 3, 14, 1); k.rect(k.NEG, 11, 5, 10, 1); k.hombros(2); for (const xx of [8, 24]) k.rect(k.D, xx - 1, 12, 2, 10); },
  sombras: (k) => { k.cuerpo('capa', '#2a2234'); k.fin(); k.poly('#1a1424', 10, 3, 22, 3, 24, 11, 16, 14, 8, 11); k.poly('#0a0810', 12, 6, 20, 6, 16, 12); k.rect('#c47aff', 13, 8, 1, 1); k.rect('#c47aff', 18, 8, 1, 1); k.circ(k.M, 16, 14, 1.6); for (const xx of [6, 12, 20, 26]) k.poly('#2a2234', xx - 2, 27, xx, 31, xx + 2, 27); },
  puas: (k) => { coraza(k, 2); for (const [xx, y, dx, dy] of [[6, 7, -3, -3], [26, 7, 3, -3], [7, 11, -4, 0], [25, 11, 4, 0], [16, 13, 0, 0], [12, 17, 0, 0], [20, 17, 0, 0]]) { if (dx || dy) k.poly('#e8e8f0', xx - 1.5, y - 1, xx + 1.5, y + 1, xx + dx * 1.4, y + dy * 1.4 - 1); else { k.poly('#e8e8f0', xx - 2, y + 2, xx + 2, y + 2, xx, y - 3); k.rect('#8a8f98', xx, y - 1, 1, 3); } } },
  jubon_seda: (k) => { k.cuerpo('tunica', tono(k.M, 0.15)); k.trama('seda', k.D, '#f4f4f8'); k.fin(); k.cuello(); k.cinto(20, k.D, k.L); },
  armadura_hueso: (k) => { k.cuerpo('peto', '#5a4a3a'); k.trama('hueso', k.D, '#efe6cc'); k.fin(); k.rect('#efe6cc', 15, 7, 2, 18); for (const s of [-1, 1]) { k.circ('#efe6cc', 16 + s * 9.5, 8, 3.6); k.circ('#5a4a3a', 16 + s * 9.5, 8.5, 1.3); } k.cuello(); },
  coraza_vapor: (k) => { for (const xx of [8, 24]) { k.rect('#6a5a48', xx - 2.5, 1, 5, 14); k.rect(k.G, xx - 2.5, 3, 5, 1.5); k.rect(k.G, xx - 2.5, 11, 5, 1.5); k.circ('#e8e8f0', xx, 0, 1.6); } coraza(k, 1); k.circ(k.G, 16, 15, 2.6); k.circ('#f4f0e8', 16, 15, 1.7); k.linea(k.G, 1, 9, 24, 12, 20); k.linea(k.G, 1, 23, 24, 20, 20); },
  escafandra: (k) => { k.cuerpo('traje'); k.trama('laminas'); k.fin(); k.hombros(1); k.circ(k.M, 16, 6, 6.5); k.circ(k.L, 14, 4, 2); k.circ(k.G, 16, 6.5, 4); k.circ('#5a8aa0', 16, 6.5, 3); k.circ('#c8f4ff', 15, 5.5, 1); for (const [xx, y] of [[16, 1], [11, 6], [21, 6]]) k.circ(k.G, xx, y, 1); k.rect(k.G, 9, 12, 14, 1.5); for (const xx of [10, 14, 18, 22]) k.rect(k.Gl, xx, 12, 1, 1); },
  armadura_tesla: (k) => { coraza(k, 1); for (const s of [-1, 1]) { const cx = 16 + s * 9.5; k.rect('#3a3229', cx - 1.5, 1, 3, 8); for (let y = 2; y < 9; y += 2) k.rect(k.G, cx - 2, y, 4, 1); k.circ('#9ae8ff', cx, 0.8, 1.6); } k.linea('#9ae8ff', 1, 6.5, 1, 4, 4, 6, 6, 3, 9); k.linea('#9ae8ff', 1, 25.5, 1, 28, 4, 26, 6, 29, 9); k.circ('#9ae8ff', 16, 14, 2.4); k.circ('#ffffff', 16, 14, 1.2); },
  capa_eter: (k) => { for (const [xx, y] of [[3, 14], [29, 12], [2, 24], [30, 26]]) k.circ('#c8f4ff', xx, y, 1); k.cuerpo('capa'); for (let y = 10; y < 30; y += 5) k.linea(k.L, 1, 6, y + 2, 16, y, 27, y + 2); k.fin(); k.poly(k.D, 11, 5, 21, 5, 16, 11); k.circ('#7fe0ff', 16, 7, 2); k.circ('#ffffff', 15.5, 6.5, 0.8); for (const [xx, y] of [[4, 22], [28, 18], [7, 30], [25, 30]]) k.rect('#7fe0ff', xx, y, 1, 1); },
};

/** Armadura de tipo `tipo` en 32×32, o null si no hay diseño. */
export function iconoArmadura32(tipo: string, col: ColArma): HTMLCanvasElement | null {
  const d = DIB[tipo];
  if (!d) return null;
  const { c, ctx } = lienzo(32, 32);
  ctx.save(); ctx.translate(2, 1); ctx.scale(28 / 32, 30 / 32); d(kit(ctx, col)); ctx.restore();
  pixelar(ctx, 32, 32, '#140c08');
  return c;
}
export const ARMADURAS_CON_DIBUJO = Object.keys(DIB);
