// v0.99.75 — EL REY LLEVA PUESTO SU EQUIPO en el mundo: el arma que tenga equipada en la mano (el mismo dibujo del
// arsenal, en horizontal) y la armadura con su color y lo que la distingue (hombreras, calderas, bobinas, púas,
// escafandra, capa…).
import { iconoArma32, type ColArma } from './iconosArmas';

const cacheArma = new Map<string, HTMLCanvasElement | null>();
/** Arma en horizontal (punta a la derecha), 32×32; el puño queda hacia x≈7, y=16. */
export function armaEnMano(tipo: string, col: ColArma): HTMLCanvasElement | null {
  const clave = `${tipo}|${col.M}|${col.L}|${col.W}`;
  if (!cacheArma.has(clave)) cacheArma.set(clave, iconoArma32(tipo, col, Math.PI / 2));
  return cacheArma.get(clave)!;
}
export const PUNO_X = 7, PUNO_Y = 16;

export type ClaseArmadura = 'ligera' | 'media' | 'pesada' | 'capa';
const CLASE: Record<string, ClaseArmadura> = {
  gambeson: 'ligera', gambeson_guerra: 'ligera', acolchada: 'ligera', jubon_seda: 'ligera', pelliza: 'ligera', cuero_tachonado: 'ligera',
  cota: 'media', cota_guerra: 'media', anillas: 'media', escamas: 'media', escamas_guerra: 'media', brigantina: 'media', brigantina_guerra: 'media', salamandra: 'media', armadura_hueso: 'media', traje_aislante: 'media',
  coraza: 'pesada', coraza_guerra: 'pesada', placas: 'pesada', placas_guerra: 'pesada', placas_gruesas: 'pesada', blindaje_vapor: 'pesada', trinchera: 'pesada', espejo: 'pesada', puas: 'pesada', coraza_vapor: 'pesada', escafandra: 'pesada', armadura_tesla: 'pesada',
  manto_runico: 'capa', ignifuga: 'capa', sombras: 'capa', capa_eter: 'capa',
};
export const claseArmadura = (tipo: string): ClaseArmadura => CLASE[tipo] ?? 'media';
/** Color con el que se repinta la ropa del Rey (o null si la armadura es una capa y la ropa se queda como está). */
export function colorRopaArmadura(tipo: string, color: string): string | null {
  if (claseArmadura(tipo) === 'capa') return null;
  if (tipo === 'cuero_tachonado') return '#7a4a28';
  if (tipo === 'armadura_hueso') return '#d8ccaa';
  if (tipo === 'traje_aislante') return '#3a3a42';
  return color;
}
/** Color de la capa que asoma por detrás del Rey (las armaduras-capa la pintan). */
export function colorCapaArmadura(tipo: string, color: string): string | null {
  if (tipo === 'sombras') return '#2a2234';
  return claseArmadura(tipo) === 'capa' ? color : null;
}

/** Añadidos encima del sprite del Rey (16×16 en pantalla a escala k, esquina en x0,y0). dir: 0 abajo, 1 arriba, 2/3 lados. */
export function adornoArmadura(ctx: CanvasRenderingContext2D, tipo: string, col: ColArma, x0: number, y0: number, k: number, dir: number, t: number) {
  const R = (c: string, x: number, y: number, w: number, h: number) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x0 + x * k), Math.round(y0 + y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))); };
  const cl = claseArmadura(tipo), lado = dir >= 2, O = '#1a120c';
  const hombrera = (x: number, ancho: number) => { R(O, x - 0.5, 7, ancho + 1, 3); R(col.M, x, 7.5, ancho, 2); R(col.L, x, 7.5, ancho, 1); };
  if (cl === 'pesada' || cl === 'media') {
    const a = cl === 'pesada' ? 3 : 2;
    if (lado) hombrera(dir === 2 ? 5 : 8, a); else { hombrera(4 - a + 1, a); hombrera(11, a); }
  }
  if (cl === 'pesada' && !lado && dir === 0) { R(col.L, 7.5, 9, 1, 3); } // arista del peto
  if (tipo === 'coraza_vapor' || tipo === 'blindaje_vapor') {
    for (const x of lado ? [dir === 2 ? 4 : 10] : [3, 12]) { R(O, x - 0.5, 4, 2, 4); R('#6a5a48', x, 4.5, 1, 3); const s = ((t / 400) + x) % 3; ctx.globalAlpha = 0.6 - s * 0.18; R('#e8e8f0', x - 0.5 + s * 0.3, 3 - s * 1.5, 2, 1.5); ctx.globalAlpha = 1; }
  }
  if (tipo === 'armadura_tesla') {
    for (const x of lado ? [dir === 2 ? 5 : 10] : [3, 12]) { R('#3a3229', x, 4, 1, 3); R('#9ae8ff', x, 3, 1, 1); if (Math.floor(t / 90 + x) % 4 === 0) { R('#c8f4ff', x - 1, 2, 1, 1); R('#c8f4ff', x + 1, 1, 1, 1); } }
  }
  if (tipo === 'puas') for (const [x, y] of lado ? [[dir === 2 ? 5 : 10, 6]] : [[2, 6], [13, 6], [7.5, 9]]) R('#e8e8f0', x, y, 1, 1.5);
  if (tipo === 'escafandra') { R(O, 3.5, -0.5, 9, 8); R(col.M, 4, 0, 8, 7); R(col.L, 4, 0, 8, 1); if (dir !== 1) { R('#c8902c', 5.5, 1.5, 5, 4); R('#5a8aa0', 6, 2, 4, 3); R('#c8f4ff', 6.5, 2.5, 1, 1); } }
  if (tipo === 'pelliza') R('#f4f0e8', lado ? 4.5 : 3, 7.5, lado ? 7 : 10, 1.5);
  if (tipo === 'trinchera') { R(col.M, lado ? 4 : 4, 7, lado ? 7 : 8, 1.5); }
  if (tipo === 'espejo' && dir === 0) { R('#ffffff', 7, 9, 2, 2); }
  if (tipo === 'capa_eter') for (let i = 0; i < 3; i++) { const a = t / 500 + i * 2.1; R('#7fe0ff', 8 + Math.cos(a) * 7, 9 + Math.sin(a) * 4, 1, 1); }
  if (tipo === 'manto_runico' && dir === 1) { R('#9ae8ff', 7.5, 9, 1, 3); R('#9ae8ff', 6.5, 10, 3, 1); }
  if (tipo === 'ignifuga' && dir === 1) { R('#e8502a', 7, 9.5, 2, 2.5); R('#ffc040', 7.5, 10.5, 1, 1.5); }
  if (tipo === 'sombras') { R('#1a1424', 4, 0.5, 8, 3); }

}
