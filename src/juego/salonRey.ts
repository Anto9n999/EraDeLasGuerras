/** v0.99.272: el interior de TU castillo crece con el castillo de fuera.
 *  El plano de siempre (27x24, el que usan las historias) queda en el centro y se le abren alas:
 *  galería (nivel 3), salón de banquetes (6), jardín interior (9) y sala del tesoro (12); en el nivel 15, vidrieras.
 *  Las coordenadas de las historias se desplazan (ox, oy); los muebles se guardan en coordenadas del plano de siempre. */
import * as EC from './escenasCastillo';

export type Ala = 'galeria' | 'banquetes' | 'jardin' | 'tesoro';
export const ALAS: Record<Ala, { nombre: string; nivel: number; desc: string }> = {
  galeria: { nombre: 'Galería de los antepasados', nivel: 3, desc: 'Un pasillo largo con columnas y ventanales para colgar cuadros y trofeos.' },
  banquetes: { nombre: 'Salón de banquetes', nivel: 6, desc: 'Mesas largas, chimenea y sitio para la corte.' },
  jardin: { nombre: 'Jardín interior', nivel: 9, desc: 'Césped, arriates y un estanque bajo techo de cristal.' },
  tesoro: { nombre: 'Sala del tesoro', nivel: 12, desc: 'Montones de oro, vitrinas y la cámara acorazada del reino.' },
};
export const ORDEN_ALAS = Object.keys(ALAS) as Ala[];
export const alasDe = (nivel: number) => ORDEN_ALAS.filter((a) => nivel >= ALAS[a].nivel);
export const VIDRIERAS = 15;
const AW = 13; // ancho de un ala (con su muro)
/** Plano de tu salón para ese nivel de castillo. */
export function plantaSalon(nivel: number): EC.Planta & { alas: Ala[] } {
  const base = EC.planta('castillo'), alas = alasDe(nivel);
  const oeste = alas.includes('galeria') || alas.includes('jardin'), este = alas.includes('banquetes') || alas.includes('tesoro'), sur = alas.includes('jardin') || alas.includes('tesoro');
  const ox = oeste ? AW : 0, oy = 0, w = ox + base.w + (este ? AW : 0), h = sur ? 30 : base.h;
  const t = new Array<number>(w * h).fill(EC.MURO);
  for (let y = 0; y < base.h; y++) for (let x = 0; x < base.w; x++) t[(y + oy) * w + x + ox] = base.t[y * base.w + x];
  /** casilla en coordenadas del castillo de siempre (x puede ser negativa: ala oeste) */
  const pon = (x: number, y: number, v: number) => { const X = x + ox, Y = y + oy; if (X >= 0 && Y >= 0 && X < w && Y < h) t[Y * w + X] = v; };
  const rect = (x0: number, y0: number, x1: number, y1: number, v: number) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) pon(x, y, v); };
  if (alas.includes('galeria')) {
    rect(-12, 2, -2, 12, EC.SUELO); rect(-1, 7, 0, 8, EC.SUELO);
    for (const x of [-10, -7, -4]) { pon(x, 4, EC.COLUMNA); pon(x, 10, EC.COLUMNA); }
    for (const x of [-11, -8, -5]) pon(x, 1, EC.VENTANA);
    pon(-12, 2, EC.BRASERO); pon(-2, 2, EC.BRASERO); pon(-12, 12, EC.BRASERO); pon(-2, 12, EC.BRASERO);
    rect(-11, 7, -3, 7, EC.ALFOMBRA);
  }
  if (alas.includes('banquetes')) {
    rect(28, 2, 38, 12, EC.MADERA); rect(26, 7, 27, 8, EC.MADERA);
    rect(30, 5, 36, 5, EC.MESA); rect(30, 9, 36, 9, EC.MESA);
    for (const x of [30, 32, 34, 36]) { pon(x, 4, EC.BANCO); pon(x, 10, EC.BANCO); }
    pon(33, 1, EC.CHIMENEA); pon(34, 1, EC.CHIMENEA); pon(29, 1, EC.VENTANA); pon(37, 1, EC.VENTANA);
    pon(28, 2, EC.BARRIL); pon(28, 3, EC.BARRIL); pon(38, 2, EC.ESTANTE); pon(38, 12, EC.BRASERO);
  }
  if (alas.includes('jardin')) {
    rect(-12, 15, -2, 28, EC.CESPED); rect(-1, 18, 0, 19, EC.SUELO);
    if (alas.includes('galeria')) rect(-7, 13, -7, 14, EC.SUELO);
    rect(-9, 20, -5, 23, EC.ESTANQUE); rect(-7, 15, -7, 28, EC.SUELO); rect(-12, 21, -2, 21, EC.SUELO);
    for (const [x, y] of [[-12, 15], [-2, 15], [-12, 28], [-2, 28], [-10, 17], [-4, 17], [-10, 26], [-4, 26]]) pon(x, y, EC.ARRIATE);
    for (const x of [-11, -3]) pon(x, 14, EC.VENTANA);
  }
  if (alas.includes('tesoro')) {
    rect(28, 15, 38, 28, EC.SUELO); rect(26, 18, 27, 19, EC.SUELO);
    for (const [x, y] of [[30, 17], [36, 17], [30, 26], [36, 26], [33, 22]]) pon(x, y, EC.TESORO);
    for (const y of [16, 19, 22, 25, 28]) { pon(28, y, EC.VITRINA); pon(38, y, EC.VITRINA); }
    pon(32, 14, EC.ESTANDARTE); pon(34, 14, EC.ESTANDARTE); pon(29, 15, EC.BRASERO); pon(37, 15, EC.BRASERO);
  }
  return { w, h, t, ox, oy, alas };
}
/** Los puntos de las historias en el plano ampliado. */
export function puntosEn(pl: EC.Planta): Record<EC.Punto, { x: number; y: number }> {
  const P = EC.puntos('castillo'), ox = pl.ox ?? 0, oy = pl.oy ?? 0;
  return Object.fromEntries(Object.entries(P).map(([k, p]) => [k, { x: p.x + ox, y: p.y + oy }])) as Record<EC.Punto, { x: number; y: number }>;
}
