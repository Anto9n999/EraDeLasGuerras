// Las acciones de la barra del Rey (atacar, esquivar, bloquear, órdenes, equipo, curarse, aguante) y sus herramientas, a 48×48 y a 32×32.
import { HACHAS } from '../../juego/herramientas';
import { PICOS } from '../../juego/minerales';
import { Obra, type Lado, type Mat, type P2 } from './obra';
import { corazon } from './consumibles';
import { obraEscudo } from './escudos';
import { liso, madera } from './materiales';

const ACERO = liso('#b8c0cc', '#ffffff', 1.3), ORO = liso('#e0a52c', '#fff6c8', 1.25), CUERO = liso('#8a5430', '#f0c890'), ROJO = liso('#c02c24', '#ffb098'), PALO = madera('#9a6636'), HOJA = liso('#4f9a3a', '#d0f090');
const espada = (o: Obra, s: number) => { o.pol(ACERO, [[s * -20, -21], [s * -15, -20], [s * 9, 4], [s * 5, 8], [s * -19, -16]], 1.6, 0.7); o.tubo(ORO, s * 1, 12, s * 13, 0, 3.6); o.tubo(CUERO, s * 9, 8, s * 16, 15, 3.6); o.bola(ORO, s * 18, 17, 3, 3); };
const HAZ: Record<string, (o: Obra) => void> = {
  atacar: (o) => { espada(o, 1); espada(o, -1); },
  esquiva: (o) => { for (const [y, x0, x1] of [[2, -23, -13], [9, -21, -12], [16, -23, -13]]) o.tubo(liso('#d8f0ff'), x0, y, x1, y, 2.2, 3); o.pol(CUERO, [[-9, -17], [7, -17], [7, 3], [13, 6], [20, 9], [21, 17], [-9, 17]], 2.4, 0.5); o.tubo(liso('#5a3420'), -10, 18, 21, 18, 4); o.tubo(ORO, -10, -16, 8, -16, 4.6); for (const y of [-7, -1]) o.tubo(liso('#c89860'), -2, y, 7, y, 2); for (const k of [0, 1, 2]) o.pol(ACERO, [[-6, -8 + k * 5], [-21 + k * 3, -17 + k * 6], [-17 + k * 3, -8 + k * 5], [-6, -3 + k * 5]], 1.2, 0.8); },
  ordenes: (o) => { o.tubo(PALO, -15, -20, -15, 23, 3.6); o.bola(ORO, -15, -21, 3, 3); o.pieza(ROJO, (x, y) => { if (x < -13 || x > 19) return null; const w = Math.sin((x + 13) / 5.5) * 2.4, t = (y - w + 17) / 25; if (t < 0 || t > 1 || (x > 13 && Math.abs(t - 0.5) < (x - 13) / 14)) return null; return 0.55 + Math.cos((x + 13) / 5.5) * 0.22 - t * 0.16; }); o.pol(ORO, [[-5, -7], [-1, -4], [2, -10], [5, -4], [9, -7], [7, 2], [-3, 2]], 1.2, 0.75); },
  equipo: (o) => { for (const s of [-1, 1]) o.bola(ACERO, s * 15, -11, 8, 7.5); o.pol(ACERO, [[-12, -17], [-5, -15], [0, -12], [5, -15], [12, -17], [13, 2], [9, 12], [-9, 12], [-13, 2]], 3, 0.5); o.raya(ACERO, 1, [[0, -11], [0, 11]]).raya(ACERO, 1, [[-11, 0], [0, 3], [11, 0]]); o.tubo(CUERO, -10, 13, 10, 13, 4.4); o.bola(ORO, 0, 13, 3, 3); for (const x of [-7, 0, 7]) o.tubo(ACERO, x, 16, x * 1.2, 22, 6.4); },
  vigor: (o) => { const p: P2[] = [[5, -23], [-14, 3], [-3, 3], [-7, 23], [14, -5], [3, -5], [12, -23]]; o.bola(liso('#3a8a3a', '#c8f8a0'), 0, 0, 20, 20); o.aro(liso('#2a6a34', '#a8f090'), 0, 0, 20, 2.4); o.pol(liso('#f0a818', '#fffbe0', 1.2), p, 2.4, 0.6); o.pol(liso('#ffe678', '#ffffff', 1.2), p.map(([x, y]) => [x * 0.5, y * 0.6] as P2), 1, 0.85, false); },
  cura: (o) => { const R = liso('#d82a34', '#ffc0b8'), w = liso('#f6f0e8', '#ffffff', 0.9); o.pol(R, corazon(0, -1, 21), 5, 0.55); o.pol(w, [[-3, -12], [3, -12], [3, 8], [-3, 8]], 0.4, 0.8, false).pol(w, [[-10, -5], [10, -5], [10, 1], [-10, 1]], 0.4, 0.8, false); hojita(o); },
};
const hojita = (o: Obra) => { o.pol(HOJA, [[9, 20], [12, 11], [20, 8], [19, 16], [13, 21]], 1.4, 0.6); };
const mango = (o: Obra) => { o.tubo(PALO, -17, 20, 11, -14, 4.4); o.tubo(CUERO, -17, 20, -11, 12.6, 5); };
/** hacha o pico del nivel que sea: el metal, con el color de su nivel; desde el 3, remate dorado; desde el 6, además brilla */
function herramienta(o: Obra, q: 'hacha' | 'pico', nivel: number) {
  const h = HACHAS.find((x) => x.nivel === nivel) ?? HACHAS[0], col = q === 'hacha' ? h.color : (PICOS[nivel] ?? PICOS[0]).color, M: Mat = liso(col, q === 'hacha' ? h.luz : '#ffffff', 1.25);
  mango(o);
  if (q === 'hacha' && nivel === 0) { o.pol(liso(col, '#f4f0e8', 0.9), [[-1, -13], [6, -19], [14, -13], [21, -3], [20, 6], [13, 9], [8, 0]], 4, 0.5); for (const [x, y] of [[9, -9], [15, -2], [13, 3]]) o.punto(M, 1, x, y); for (const k of [0, 2.6, 5.2]) o.tubo(liso('#d8b878'), 1 + k, -9 - k * 1.2, 8 + k, -3 - k * 1.2, 2); return; }
  if (q === 'hacha' && nivel >= 2) o.pol(M, [[4, -11], [-4, -13], [-11, -10], [-15, -17], [-9, -23], [1, -24], [8, -20]], 3, 0.6); // de doble filo
  if (q === 'hacha') { o.pol(M, [[2, -14], [10, -5], [14, 2], [16, 11], [22, 4], [23, -6], [20, -10], [14, -14], [8, -20]].map(([x, y]) => [x - 1, y] as P2), 3, 0.55); o.raya(M, 5, [[15, 10], [21, 3], [22, -5]]); }
  else { const p = (t: number, r: number): P2 => { const a = -Math.PI / 4 + t; return [-6 + Math.cos(a) * r, 5 + Math.sin(a) * r]; }; const n = 12, ext: P2[] = [], int: P2[] = []; for (let i = 0; i <= n; i++) { const t = -1 + (2 * i) / n; ext.push(p(t, 27)); int.push(p(t, 27 - 7.5 * (1 - Math.abs(t) ** 1.6))); } o.pol(M, [...ext, ...int.reverse()], 2, 0.6); }
  o.tubo(nivel >= 3 ? ORO : CUERO, 4, -6, 8, -10.6, 6.6); if (nivel >= 6) o.brillo(q === 'hacha' ? h.luz : '#ffffff', 40, 12);
}
export const GESTOS_DIB = [...Object.keys(HAZ), 'guardia'];
export function obraGesto(id: string, L: Lado): Obra | null {
  const k = /^(hacha|pico)_n(\d+)$/.exec(id); if (k) return Obra.encajar(L, (o) => herramienta(o, k[1] as 'hacha' | 'pico', +k[2]), id);
  if (id === 'hab_guardia') return obraEscudo({ forma: 'heraldico', material: 'acero', color: '#b4bcc8', luz: '#ffffff', borde: '#e0a52c', calidad: 1, emblema: '#c02c24' }, L);
  const f = id.startsWith('hab_') ? HAZ[id.slice(4)] : undefined; return f ? Obra.encajar(L, f, id) : null;
}
