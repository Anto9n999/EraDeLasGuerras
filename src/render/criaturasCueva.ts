/** Criaturas de cuevas y mazmorras a 32x32 con el mismo pixel art que los demás bichos del juego (bestiasNorte):
 *  cada parte es una capa NÍTIDA de un solo color con contorno oscuro, luz en el borde de arriba-izquierda y sombra
 *  abajo-derecha; encima, detalles a píxel (ojos, dientes, manchas). Rasgos sacados del nombre (cuernos, púas,
 *  manchas, armadura, brillo) para que los 100 enemigos de las grietas no parezcan copias. */
import { CRIATURAS, type Criatura } from '../juego/cuevas';
import { tono, OL } from './criaturas';
import { lienzo, poli, elip, linea, junto, type P } from './bestiasNorte';

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export function spriteCueva(cr: Criatura, tipo: string): HTMLCanvasElement {
  const { c, g, capa, R } = lienzo(32, 32);
  const h = hash(tipo), C = cr.color, L = tono(C, 0.3), D = tono(C, -0.3), DD = tono(C, -0.55), HUESO = '#e8dcc0';
  const ojo = cr.clase === 'monstruo' ? '#ff4a3a' : h % 3 === 0 ? '#ffd84a' : '#f4f0e0', jefe = cr.vida > 300;
  const k = (col: string, f: (g: CanvasRenderingContext2D) => void) => capa(col, f, OL);
  const tri = (...p: number[]) => { const q: P[] = []; for (let i = 0; i < p.length; i += 2) q.push([p[i], p[i + 1]]); return poli(q); };
  /** ojo a píxel: 2x2 de color con la pupila oscura */
  const ojos = (...xs: number[]) => { const y = xs.pop()!; for (const x of xs) { R(ojo, x, y, 2, 2); R('#120a0a', x + 1, y + 1, 1, 1); } };
  const n = cr.nombre.toLowerCase();
  const rasgo = { cuernos: /demonio|diablo|toro|cuerno|carnero|minotauro|señor|rey|jefe/.test(n) || h % 5 === 0, puas: /espina|púa|erizo|cristal|coral|hielo|escarcha/.test(n) || h % 4 === 1,
    manchas: h % 3 === 1, armadura: /guardia|caballero|autómata|golem|acoraz|blind|vapor|latón|engranaje|centinela/.test(n), brillo: /éter|aurora|luz|fantasma|espectro|alma|estrella|fuego|llama|ascua/.test(n) };
  g.fillStyle = '#00000040'; g.fillRect(7, 28, 18, 2); g.fillRect(9, 27, 14, 1); // sombra en el suelo, a píxel
  switch (cr.forma) {
    case 'murcielago': k(D, junto(tri(16, 14, 1, 8, 4, 16, 8, 14, 11, 19), tri(16, 14, 31, 8, 28, 16, 24, 14, 21, 19))); k(C, junto(elip(16, 15, 5, 6), tri(12, 11, 12, 5, 15, 10), tri(20, 11, 20, 5, 17, 10))); R(DD, 4, 9, 1, 6); R(DD, 27, 9, 1, 6); ojos(13, 17, 13); R('#f4f0e0', 14, 18, 1, 2); R('#f4f0e0', 17, 18, 1, 2); break;
    case 'arana': for (let i = 0; i < 4; i++) k(DD, junto(linea([[12, 13 + i * 3], [5, 9 + i * 4], [2, 17 + i * 3]], 2), linea([[20, 13 + i * 3], [27, 9 + i * 4], [30, 17 + i * 3]], 2))); k(C, elip(16, 20, 7, 6)); k(D, elip(16, 12, 5, 4)); if (rasgo.manchas) { R(L, 15, 18, 2, 4); R(L, 13, 20, 6, 1); } ojos(13, 17, 10); R(ojo, 15, 9, 2, 1); R(HUESO, 14, 15, 1, 2); R(HUESO, 17, 15, 1, 2); break;
    case 'gusano': for (let i = 0; i < 6; i++) k(i % 2 ? C : D, elip(6 + i * 4, 20 - Math.sin(i * 1.1) * 4, 4.5 - i * 0.2, 4.5 - i * 0.2)); k(C, elip(27, 15, 4, 4)); R('#2a0a0a', 28, 15, 2, 3); R(HUESO, 30, 15, 1, 1); R(HUESO, 30, 17, 1, 1); ojos(25, 12); break;
    case 'bicho': k(DD, junto(linea([[9, 21], [8, 27]], 2), linea([[14, 21], [14, 27]], 2), linea([[19, 21], [20, 27]], 2))); k(C, elip(15, 19, 10, 6)); k(D, tri(7, 17, 22, 15, 21, 20, 8, 21)); k(C, junto(elip(24, 15, 5, 4.5), tri(20, 12, 22, 6, 24, 11))); ojos(23, 13); R(HUESO, 28, 17, 2, 2); break;
    case 'bestia': k(DD, junto(linea([[8, 21], [8, 28]], 3), linea([[21, 21], [21, 28]], 3))); k(D, tri(5, 16, 1, 11, 6, 13)); k(C, elip(15, 17, 11, 7)); k(D, junto(linea([[11, 22], [11, 28]], 3), linea([[24, 22], [24, 28]], 3))); k(C, junto(elip(25, 11, 6, 5), tri(28, 11, 32, 14, 28, 16))); if (rasgo.manchas) { R(D, 11, 14, 3, 2); R(D, 17, 18, 3, 2); R(D, 8, 18, 2, 2); } ojos(24, 9); R(HUESO, 28, 14, 1, 2); break;
    case 'golem': k(D, junto(elip(8, 17, 4, 6), elip(24, 17, 4, 6))); k(D, junto(tri(10, 22, 14, 22, 14, 28, 10, 28), tri(18, 22, 22, 22, 22, 28, 18, 28))); k(C, elip(16, 16, 9, 8)); k(C, elip(16, 7, 6, 5)); R(DD, 12, 13, 8, 1); R(DD, 15, 17, 1, 5); R(DD, 20, 19, 2, 1); R(ojo, 12, 6, 3, 2); R(ojo, 17, 6, 3, 2); if (!rasgo.armadura) { R(L, 10, 11, 2, 1); R(L, 19, 21, 3, 1); } break;
    case 'fantasma': capa(C, tri(7, 14, 9, 6, 16, 3, 23, 6, 25, 14, 25, 27, 22, 24, 19, 28, 16, 24, 13, 28, 10, 24, 7, 27), tono(C, -0.6), 0.4, 0.25); R('#0a0612', 12, 10, 3, 4); R('#0a0612', 18, 10, 3, 4); R('#0a0612', 15, 17, 3, 3); R(ojo, 13, 11, 1, 1); R(ojo, 19, 11, 1, 1); break;
    case 'ojo': for (let i = 0; i < 5; i++) k(D, linea([[10 + i * 3, 22], [8 + i * 4, 27], [10 + i * 3 + (i % 2 ? 3 : -3), 30]], 2)); k('#e8e0d0', elip(16, 15, 10, 10)); k(C, elip(16, 15, 6, 6)); R(D, 14, 12, 4, 6); R('#000', 15, 13, 2, 4); R('#ffffff', 12, 11, 2, 2); R('#a02a2a', 8, 12, 4, 1); R('#a02a2a', 21, 19, 3, 1); R('#a02a2a', 11, 21, 2, 1); break;
    case 'seta': k(HUESO, elip(16, 22, 4, 6)); k(C, tri(3, 15, 16, 3, 29, 15)); for (const [x, y] of [[9, 11], [15, 7], [21, 10], [13, 13], [24, 13]]) R('#ffffff', x, y, 2, 2); R(tono(HUESO, -0.25), 12, 15, 8, 1); ojos(13, 17, 20); break;
    case 'serpiente': for (let i = 0; i < 8; i++) k(i % 2 ? C : D, elip(5 + i * 2.6, 23 - Math.sin(i * 0.9) * 2, 3.4, 3.2)); k(C, elip(25, 12, 4, 7)); k(C, elip(25, 7, 5, 4)); R(L, 24, 11, 2, 7); ojos(22, 26, 5); R('#c82a2a', 29, 9, 3, 1); R('#c82a2a', 31, 8, 1, 1); break;
    case 'humanoide': k(DD, junto(linea([[13, 22], [12, 29]], 4), linea([[19, 22], [20, 29]], 4))); k(D, elip(8, 16, 2.5, 5)); k(C, elip(16, 16, 7, 8)); k(C, elip(16, 7, 5, 5)); k(D, elip(24, 16, 2.5, 5)); k('#b8b8c0', linea([[26, 20], [29, 5]], 2)); k('#8a6a3a', linea([[24, 21], [28, 19]], 2)); ojos(13, 17, 6); if (rasgo.armadura) k('#8a8a96', tri(10, 11, 22, 11, 21, 15, 11, 15)); break;
    case 'cristal': k(D, tri(5, 28, 4, 17, 8, 11, 11, 18, 10, 28)); k(D, tri(21, 28, 22, 16, 26, 12, 28, 20, 26, 28)); k(C, tri(12, 28, 10, 10, 16, 1, 22, 10, 20, 28)); R(L, 13, 10, 2, 15); R('#ffffff', 14, 6, 1, 4); R(DD, 17, 12, 1, 14); ojos(13, 17, 15); break;
    case 'blob': k(C, junto(elip(16, 20, 12, 8), elip(16, 13, 8, 6))); R(L, 9, 10, 3, 2); R('#ffffff', 10, 10, 1, 1); R(D, 6, 23, 3, 1); R(D, 22, 24, 4, 1); ojos(12, 18, 15); R(DD, 14, 21, 4, 1); break;
    case 'dragon': k(D, junto(tri(14, 13, 1, 3, 2, 13, 6, 16), tri(14, 13, 27, 3, 26, 13, 22, 16))); k(DD, junto(linea([[10, 22], [10, 28]], 3), linea([[18, 22], [18, 28]], 3))); k(C, junto(tri(5, 21, 0, 26, 9, 19), elip(15, 18, 9, 6), elip(25, 12, 5, 4), tri(28, 12, 32, 14, 28, 16))); k(HUESO, tri(23, 9, 24, 3, 26, 9)); R(L, 11, 20, 8, 2); ojos(24, 10); break;
  }
  if (rasgo.cuernos && cr.forma !== 'fantasma' && cr.forma !== 'blob' && cr.forma !== 'seta' && cr.forma !== 'ojo') { const [cx, cy] = cr.forma === 'bestia' || cr.forma === 'dragon' || cr.forma === 'bicho' ? [25, 7] : cr.forma === 'serpiente' ? [25, 3] : [16, 3]; k(HUESO, junto(tri(cx - 4, cy + 2, cx - 6, cy - 4, cx - 2, cy + 1), tri(cx + 4, cy + 2, cx + 6, cy - 4, cx + 2, cy + 1))); }
  /** púas a lo largo del lomo, solo en las formas que tienen lomo */
  const LOMO: Partial<Record<string, [number, number][]>> = { bestia: [[8, 11], [12, 10], [16, 10], [20, 11]], bicho: [[9, 14], [13, 13], [17, 13]], golem: [[9, 11], [23, 11], [12, 8], [20, 8]],
    dragon: [[10, 13], [14, 12], [18, 13]], gusano: [[8, 16], [12, 13], [16, 12], [20, 13]], serpiente: [[22, 5], [25, 3], [28, 5]], humanoide: [[10, 10], [22, 10]], arana: [[13, 15], [16, 14], [19, 15]] };
  const lomo = LOMO[cr.forma];
  if (rasgo.puas && lomo) k(tono(C, 0.45), junto(...lomo.map(([x, y]) => tri(x - 2, y + 2, x, y - 3, x + 2, y + 2))));
  if (rasgo.armadura && cr.forma !== 'humanoide') { R('#8a8a96', 10, 18, 12, 2); R('#c8c8d4', 10, 18, 12, 1); R('#c8963a', 15, 14, 2, 8); }
  if (rasgo.brillo) for (const [x, y] of [[4, 6], [27, 4], [29, 20], [2, 21]]) { R(tono(C, 0.6), x, y, 1, 1); R(tono(C, 0.6), x, y - 1, 1, 3); R(tono(C, 0.6), x - 1, y, 3, 1); }
  if (jefe) { R('#c89a2a', 11, 0, 10, 3); R('#ffd24a', 11, 0, 10, 1); for (const x of [11, 15, 19]) R('#ffd24a', x, -1 + 1, 2, 1); R('#c82a2a', 15, 1, 2, 1); } // corona de jefe a píxel
  return c;
}
const hechos: Record<string, HTMLCanvasElement> = {};
/** dibujo de una criatura por su id (vacío si no existe) */
export function spriteCriatura(tipo: string): HTMLCanvasElement { if (hechos[tipo]) return hechos[tipo]; const cr = CRIATURAS[tipo]; if (cr) return (hechos[tipo] = spriteCueva(cr, tipo)); const c = document.createElement('canvas'); c.width = c.height = 32; return (hechos[tipo] = c); }
