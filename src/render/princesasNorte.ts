// v0.99.169 — RETRATOS DE LAS PRINCESAS DEL NORTE (96×96), con la técnica de los dioses (render/dioses.ts): capas pixelizadas
// con luz, sombra y contorno. Cada una con su silueta: Ilsevi (diadema de picos de hielo y pelo blanco larguísimo), Brunna
// (capucha de pieles con orejas, trenzas y collar de colmillos de oro), Lumiria (pelo de aurora flotando y velo de estrellas)
// y Vargha (piel de lobo por capucha, pintura de guerra y la ballesta al hombro).
import type { IdHielo } from '../juego/reinosHielo';
import { PRINCESAS } from '../juego/princesasNorte';
import { Capa, procesar, ojo, hombros, cara, boca, type Pt } from './dioses';

interface L { parte: (f: (k: Capa) => void, contorno?: string) => void; det: Capa }
const N = 96;
function fondo(g: CanvasRenderingContext2D, c1: string, c2: string, sem: number) {
  const gr = g.createRadialGradient(48, 40, 4, 48, 48, 70); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, N, N);
  const im = g.getImageData(0, 0, N, N), d = im.data; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) d[i + j] = Math.round(d[i + j] / 18) * 18; g.putImageData(im, 0, 0);
  let s = sem; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#ffffff'; for (let i = 0; i < 30; i++) { g.globalAlpha = 0.3 + r() * 0.5; g.fillRect(Math.floor(r() * N), Math.floor(r() * N), 1, 1); } g.globalAlpha = 1;
}
const ojosDama = (d: Capa, y: number, iris: string) => { ojo(d, 41, y, iris); ojo(d, 51, y, iris); d.R('#2a1a2a', 40, y - 1, 4, 1); d.R('#2a1a2a', 52, y - 1, 4, 1); d.px('#2a1a2a', 40, y); d.px('#2a1a2a', 55, y); };

const FIG: Record<IdHielo, { fondo: [string, string]; f: (l: L) => void }> = {
  escarcha: { fondo: ['#7ab8e8', '#0c1a34'], f: (l) => {
    const p = PRINCESAS.escarcha;
    l.parte((k) => k.poly(p.pelo, [[36, 30], [60, 30], [68, 70], [64, 96], [32, 96], [28, 70]]), '#2a4a7a');
    l.parte((k) => { hombros(k, p.vestido, 28, 22); k.poly('#e8f6ff', [[38, 74], [48, 90], [58, 74]]); for (let i = -3; i <= 3; i++) k.poly('#bfeaff', [[48 + i * 6 - 2, 78], [48 + i * 6, 70 + Math.abs(i) * 2], [48 + i * 6 + 2, 78]]); }, '#2a4a7a');
    l.parte((k) => cara(k, p.piel, 48, 44, 10, 12), '#2a4a7a');
    l.parte((k) => k.poly(p.pelo, [[37, 38], [48, 31], [59, 38], [59, 50], [55, 40], [48, 36], [41, 40], [37, 50]]), '#2a4a7a');
    l.parte((k) => { k.R('#bfeaff', 38, 31, 20, 2); for (let i = 0; i < 5; i++) { const x = 40 + i * 4, h = i === 2 ? 12 : i % 2 ? 6 : 9; k.poly('#bfeaff', [[x - 1.5, 32], [x, 32 - h], [x + 1.5, 32]]); } }, '#2a4a7a');
    const d = l.det; ojosDama(d, 44, p.ojos); boca(d, '#8aa8c8', 48, 52, 4); d.px('#c8d8e8', 42, 49); d.px('#c8d8e8', 54, 49); d.elip('#5ac8ff', 48, 29, 1.5, 1.5); d.px('#ffffff', 48, 28);
    for (const [x, y] of [[20, 20], [74, 26], [16, 56], [80, 60]] as Pt[]) { d.R('#ffffff', x - 2, y, 5, 1); d.R('#ffffff', x, y - 2, 1, 5); }
  } },
  mamut: { fondo: ['#ffc86a', '#3a1424'], f: (l) => {
    const p = PRINCESAS.mamut;
    l.parte((k) => { k.poly('#c8a878', [[32, 32], [28, 14], [40, 24]]); k.poly('#c8a878', [[64, 32], [68, 14], [56, 24]]); k.elip('#c8a878', 48, 44, 20, 20); }, '#3a2410');
    l.parte((k) => { hombros(k, '#8a6a48', 30, 24); k.R('#e8dcc0', 18, 84, 60, 5); }, '#3a2410');
    l.parte((k) => k.elip(p.pelo, 48, 44, 13, 14));
    l.parte((k) => { k.linea(p.pelo, [[37, 48], [34, 66], [36, 82]], 5); k.linea(p.pelo, [[59, 48], [62, 66], [60, 82]], 5); }, '#2a1408');
    l.parte((k) => cara(k, p.piel, 48, 46, 9, 11), '#3a1a08');
    l.parte((k) => { for (let i = 0; i < 7; i++) { const x = 36 + i * 4, y = 78 + Math.abs(i - 3); k.poly(p.adorno, [[x - 1.5, y], [x, y + 6], [x + 1.5, y]]); } }, '#5a3a04');
    const d = l.det; ojosDama(d, 45, p.ojos); d.R('#c87a5a', 40, 50, 3, 1); d.R('#c87a5a', 54, 50, 3, 1); d.R('#a85a4a', 45, 54, 6, 1); d.px('#a85a4a', 44, 53); d.px('#a85a4a', 51, 53);
    d.R('#c83a2a', 33, 64, 4, 2); d.R('#c83a2a', 60, 64, 4, 2); d.R('#f2c230', 34, 80, 3, 3); d.R('#f2c230', 60, 80, 3, 3); for (let i = 0; i < 9; i++) d.R('#a88858', 30 + i * 4, 28 + (i % 2) * 2, 1, 3);
  } },
  aurora: { fondo: ['#1a6a5a', '#04080c'], f: (l) => {
    const p = PRINCESAS.aurora;
    l.parte((k) => { ['#3affa8', '#c8a0ff', '#7affc8', '#a0f0ff', '#3affa8', '#c8a0ff'].forEach((c, i) => { const s = i - 2.5; k.curva(c, [[48 + s * 4, 36], [48 + s * 9, 22], [48 + s * 6, 10], [48 + s * 14, 0]], 3.5); }); }, '#0a3a2a');
    l.parte((k) => { hombros(k, p.vestido, 28, 22); k.poly('#1a4a4a', [[30, 96], [36, 78], [48, 92], [60, 78], [66, 96]]); }, '#0a2a1a');
    l.parte((k) => cara(k, p.piel, 48, 44, 9, 11), '#0a3a2a');
    l.parte((k) => k.poly(p.pelo, [[38, 38], [48, 32], [58, 38], [58, 48], [54, 40], [42, 40], [38, 48]]), '#0a3a2a');
    const d = l.det; ojosDama(d, 44, p.ojos); boca(d, '#b85a8a', 48, 52, 3); d.elip('#ffffff', 48, 37, 1.5, 1.5); d.px('#7affc8', 48, 37);
    for (const [x, y] of [[34, 82], [44, 88], [56, 84], [62, 92], [40, 94]] as Pt[]) { d.px('#ffffff', x, y); d.px('#a0f0ff88', x - 1, y); d.px('#a0f0ff88', x + 1, y); }
  } },
  colmillo: { fondo: ['#4a4a6a', '#08080e'], f: (l) => {
    const p = PRINCESAS.colmillo;
    l.parte((k) => { k.linea('#5a4030', [[14, 90], [30, 50]], 3); k.R('#c8d0d8', 10, 50, 26, 3); }, '#14141c');
    l.parte((k) => k.poly(p.adorno, [[32, 42], [34, 18], [40, 26], [48, 21], [56, 26], [62, 18], [64, 42], [68, 72], [62, 96], [34, 96], [28, 72]]), '#2a3a4a');
    l.parte((k) => hombros(k, p.vestido, 26, 22), '#1a2a3a');
    l.parte((k) => k.poly(p.pelo, [[37, 40], [59, 40], [62, 74], [55, 68], [41, 68], [34, 74]]));
    l.parte((k) => cara(k, p.piel, 48, 47, 9, 11), '#2a2a3a');
    const d = l.det; d.R('#9ad8ff', 40, 28, 2, 1); d.R('#9ad8ff', 55, 28, 2, 1); d.R('#2a3a4a', 46, 25, 4, 2);
    d.R('#3a5a9a', 39, 45, 18, 2); ojosDama(d, 46, p.ojos); d.R('#b85a7a', 45, 55, 6, 1); d.R('#3a5a9a', 47, 38, 2, 5);
    for (let i = 0; i < 5; i++) d.poly('#f4f0d8', [[38 + i * 5, 82], [40 + i * 5, 87], [42 + i * 5, 82]]);
  } },
};
const cache = new Map<IdHielo, HTMLCanvasElement>();
export function retratoPrincesa(id: IdHielo): HTMLCanvasElement {
  const ya = cache.get(id); if (ya) return ya;
  const def = FIG[id], c = document.createElement('canvas'); c.width = N; c.height = N;
  const g = c.getContext('2d')!; g.imageSmoothingEnabled = false;
  fondo(g, def.fondo[0], def.fondo[1], id.length * 7919 + id.charCodeAt(0));
  const det = new Capa();
  def.f({ det, parte: (f, contorno) => { const k = new Capa(); f(k); procesar(k, contorno); g.drawImage(k.c, 0, 0); } });
  g.drawImage(det.c, 0, 0);
  g.fillStyle = '#00000055'; g.fillRect(0, 0, N, 1); g.fillRect(0, 0, 1, N);
  cache.set(id, c); return c;
}
