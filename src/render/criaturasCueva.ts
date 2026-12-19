/** v0.99.274: criaturas de cuevas y mazmorras a 32x32 (antes 16x16 planas): volumen con luz arriba-izquierda,
 *  sombra, contorno oscuro y RASGOS sacados del nombre de cada una (cuernos, púas, manchas, ojos de más, armadura,
 *  brillo), para que los 100 enemigos de las grietas no parezcan copias. */
import type { Criatura } from '../juego/cuevas';
import { tono } from './criaturas';
import { pixelar } from './iconosArmas';

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export function spriteCueva(cr: Criatura, tipo: string): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d')!;
  const h = hash(tipo), C = cr.color, L = tono(C, 0.35), LL = tono(C, 0.6), D = tono(C, -0.35), DD = tono(C, -0.6);
  const ojo = cr.clase === 'monstruo' ? '#ff4a3a' : h % 3 === 0 ? '#ffe04a' : '#ffffff', jefe = cr.vida > 300;
  const R = (col: string, x: number, y: number, w: number, hh: number) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(hh)); };
  const E = (col: string, cx: number, cy: number, rx: number, ry: number) => { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const P = (col: string, ...p: number[]) => { g.fillStyle = col; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
  /** cuerpo con volumen: base, sombra abajo-derecha, luz arriba-izquierda */
  const bola = (cx: number, cy: number, rx: number, ry: number, col = C) => { E(tono(col, -0.35), cx + 1, cy + 1, rx, ry); E(col, cx, cy, rx, ry); E(tono(col, 0.35), cx - rx * 0.3, cy - ry * 0.35, rx * 0.45, ry * 0.35); };
  const ojos = (x1: number, x2: number, y: number, r = 1.6) => { for (const x of [x1, x2]) { E(ojo, x, y, r, r); R('#120a0a', x - 0.5, y - 0.5, 1, 1); } };
  const n = cr.nombre.toLowerCase();
  const rasgo = { cuernos: /demonio|diablo|toro|cuerno|carnero|minotauro|señor|rey|jefe/.test(n) || h % 5 === 0, puas: /espina|púa|erizo|cristal|coral|hielo|escarcha/.test(n) || h % 4 === 1,
    manchas: h % 3 === 1, armadura: /guardia|caballero|autómata|golem|acoraz|blind|vapor|latón|engranaje|centinela/.test(n), brillo: /éter|aurora|luz|fantasma|espectro|alma|estrella|fuego|llama|ascua/.test(n) };
  E('#00000055', 16, 28, 11, 3); // sombra en el suelo
  switch (cr.forma) {
    case 'murcielago': { for (const s of [-1, 1]) { P(D, 16, 14, 16 + s * 15, 8, 16 + s * 13, 15, 16 + s * 10, 13, 16 + s * 8, 18); P(C, 16, 14, 16 + s * 14, 9, 16 + s * 11, 13, 16 + s * 8, 16); R(DD, 16 + s * 13 - 0.5, 9, 1, 6); } bola(16, 15, 5, 6); P(C, 12, 10, 13, 5, 15, 10); P(C, 20, 10, 19, 5, 17, 10); ojos(14, 18, 14, 1.3); R('#ffffff', 15, 18, 1, 2); R('#ffffff', 17, 18, 1, 2); break; }
    case 'arana': { for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const y = 13 + i * 3; g.strokeStyle = D; g.lineWidth = 2; g.beginPath(); g.moveTo(16 + s * 4, y); g.lineTo(16 + s * 11, y - 4 + i); g.lineTo(16 + s * 14, y + 4 + i); g.stroke(); } bola(16, 20, 7, 6); bola(16, 12, 5, 4); if (rasgo.manchas) { E(LL, 16, 20, 2, 3); } ojos(14, 18, 11, 1.2); E(ojo, 16, 10, 0.9, 0.9); R(DD, 14, 15, 1, 2); R(DD, 17, 15, 1, 2); break; }
    case 'gusano': { for (let i = 0; i < 6; i++) bola(6 + i * 4, 20 - Math.sin(i * 1.1) * 4, 4.5 - i * 0.2, 4.5 - i * 0.2, i % 2 ? C : tono(C, 0.1)); bola(27, 15, 4, 4); E('#2a0a0a', 29, 16, 1.6, 2); ojos(26, 26, 13, 1); for (let i = 0; i < 6; i++) R(D, 5 + i * 4, 23 - Math.sin(i * 1.1) * 4, 2, 1); break; }
    case 'bicho': { for (const x of [9, 14, 19]) { R(DD, x, 22, 2, 5); } bola(15, 19, 10, 6); bola(24, 15, 5, 4.5); E(D, 13, 19, 6, 2); ojos(23, 26, 14, 1.3); R('#e8e0d0', 28, 17, 2, 2); P(C, 20, 12, 22, 7, 23, 12); break; }
    case 'bestia': { R(DD, 7, 22, 3, 6); R(DD, 20, 22, 3, 6); R(D, 10, 22, 3, 6); R(D, 23, 22, 3, 6); bola(15, 17, 11, 7); bola(25, 11, 6, 5); P(C, 29, 12, 32, 14, 29, 15); ojos(24, 27, 10, 1.3); R('#ffffff', 28, 14, 1, 2); P(D, 4, 16, 1, 12, 5, 13); if (rasgo.manchas) { E(D, 12, 15, 2, 2); E(D, 18, 18, 2, 1.5); } break; }
    case 'golem': { bola(8, 17, 4, 6, D); bola(24, 17, 4, 6, D); R(D, 10, 22, 4, 6); R(D, 18, 22, 4, 6); bola(16, 16, 9, 8); bola(16, 7, 6, 5); R(DD, 12, 13, 8, 1); R(DD, 15, 17, 1, 5); g.fillStyle = ojo; g.fillRect(12, 6, 3, 2); g.fillRect(17, 6, 3, 2); if (!rasgo.armadura) { R(LL + '88', 10, 11, 2, 2); R(DD, 21, 19, 2, 2); } break; }
    case 'fantasma': { g.globalAlpha = 0.85; P(C, 7, 14, 9, 6, 16, 3, 23, 6, 25, 14, 25, 27, 22, 24, 19, 28, 16, 24, 13, 28, 10, 24, 7, 27); E(L, 12, 9, 3, 3); g.globalAlpha = 1; E('#0a0612', 13, 12, 2, 3); E('#0a0612', 19, 12, 2, 3); E('#0a0612', 16, 18, 2, 2.5); E(ojo, 13, 12, 0.8, 0.8); E(ojo, 19, 12, 0.8, 0.8); break; }
    case 'ojo': { for (let i = 0; i < 5; i++) { g.strokeStyle = D; g.lineWidth = 2; g.beginPath(); g.moveTo(10 + i * 3, 22); g.quadraticCurveTo(8 + i * 4, 27, 10 + i * 3 + (i % 2 ? 3 : -3), 30); g.stroke(); } bola(16, 15, 10, 10, '#e8e0d0'); E(C, 16, 15, 6, 6); E(D, 16, 15, 3, 4); E('#000', 16, 15, 1.6, 2.6); E('#ffffff', 13, 12, 1.5, 1.5); R('#a02a2a', 8, 12, 4, 1); R('#a02a2a', 21, 18, 3, 1); break; }
    case 'seta': { bola(16, 22, 4, 6, '#e8dcc0'); ojos(14, 18, 21, 1.2); P(D, 3, 15, 16, 2, 29, 15); P(C, 4, 14, 16, 3, 28, 14); E(L, 11, 9, 4, 2); for (const [x, y] of [[9, 12], [16, 7], [22, 11], [13, 13]]) E('#ffffff', x, y, 1.5, 1.5); if (rasgo.brillo) { g.globalAlpha = 0.3; E(LL, 16, 10, 14, 8); g.globalAlpha = 1; } break; }
    case 'serpiente': { for (let i = 0; i < 8; i++) bola(5 + i * 2.6, 23 - Math.sin(i * 0.9) * 2, 3.4, 3.2, i % 2 ? C : D); bola(25, 12, 4, 7); bola(25, 7, 5, 4); ojos(23, 27, 6, 1.1); R('#c82a2a', 29, 9, 3, 1); R('#c82a2a', 31, 8, 1, 1); E(LL, 25, 14, 2, 4); break; }
    case 'humanoide': { R(DD, 11, 22, 4, 7); R(DD, 17, 22, 4, 7); bola(16, 16, 7, 8); bola(16, 7, 5, 5); bola(8, 16, 2.5, 5, D); bola(24, 16, 2.5, 5, D); ojos(14, 18, 7, 1.1); g.strokeStyle = '#b8b8c0'; g.lineWidth = 2; g.beginPath(); g.moveTo(26, 20); g.lineTo(29, 6); g.stroke(); R('#8a6a3a', 25, 19, 2, 3); if (rasgo.armadura) { R('#8a8a96', 10, 11, 12, 3); R('#c8c8d4', 10, 11, 12, 1); } break; }
    case 'cristal': { P(D, 12, 28, 10, 10, 16, 1, 22, 10, 20, 28); P(C, 12, 28, 11, 10, 16, 2, 16, 28); P(L, 13, 26, 12, 11, 16, 4, 15, 26); P(D, 5, 28, 4, 17, 8, 11, 11, 18, 10, 28); P(C, 21, 28, 22, 16, 26, 12, 28, 20, 26, 28); R('#ffffff', 14, 8, 1, 6); ojos(14, 18, 16, 1.2); break; }
    case 'blob': { g.globalAlpha = 0.92; bola(16, 20, 12, 8); bola(16, 13, 8, 6); g.globalAlpha = 1; E('#ffffff99', 11, 11, 3, 2); ojos(13, 19, 16, 2); R(DD, 14, 21, 4, 1); E(D, 8, 26, 2, 1.5); E(D, 25, 25, 2, 1.5); break; }
    case 'dragon': { for (const s of [-1, 1]) { P(D, 14, 13, 14 + s * 13, 3, 14 + s * 12, 13, 14 + s * 8, 16); P(C, 14, 13, 14 + s * 12, 5, 14 + s * 10, 12); } P(C, 4, 22, 0, 26, 8, 20); bola(15, 18, 9, 6); bola(25, 12, 5, 4); P(C, 28, 13, 32, 14, 28, 16); P(LL, 23, 8, 24, 3, 26, 8); ojos(25, 25, 11, 1.2); E(L, 15, 20, 5, 2); R(DD, 9, 23, 3, 5); R(DD, 17, 23, 3, 5); break; }
  }
  if (rasgo.cuernos && cr.forma !== 'fantasma' && cr.forma !== 'blob') { const [cx, cy] = cr.forma === 'bestia' || cr.forma === 'dragon' || cr.forma === 'bicho' ? [25, 7] : cr.forma === 'serpiente' ? [25, 3] : [16, 3]; P('#e8dcc0', cx - 4, cy + 2, cx - 6, cy - 4, cx - 2, cy + 1); P('#e8dcc0', cx + 4, cy + 2, cx + 6, cy - 4, cx + 2, cy + 1); }
  if (rasgo.puas) for (let i = 0; i < 4; i++) P(tono(C, 0.5), 10 + i * 4, 12, 12 + i * 4, 6 + (i % 2) * 2, 14 + i * 4, 12);
  if (rasgo.armadura && cr.forma !== 'humanoide') { R('#8a8a96', 10, 18, 12, 2); R('#c8963a', 15, 14, 2, 8); }
  pixelar(g, 32, 32, '#120a0a');
  if (rasgo.brillo || jefe) { const o = document.createElement('canvas'); o.width = o.height = 32; const og = o.getContext('2d')!; const gr = og.createRadialGradient(16, 16, 4, 16, 16, 16); gr.addColorStop(0, (jefe ? '#ffd24a' : LL) + '55'); gr.addColorStop(1, '#00000000'); og.fillStyle = gr; og.fillRect(0, 0, 32, 32); og.drawImage(c, 0, 0); return o; }
  void DD;
  return c;
}
