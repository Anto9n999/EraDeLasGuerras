// v0.20c: PASOS ESTRATÉGICOS. En algunos desfiladeros del mapa (las rampas que unen dos terrazas, el único sitio por
// donde se sube o se baja) hay una fortaleza con guarnición de saurios. Quien la vence se queda el paso: los demás
// reyes que lo crucen le pagan peaje (lo cobra el servidor), y su dueño gana una renta de oro.
// Las fortalezas salen de la semilla del mapa (iguales para todos); en la nube solo se guarda quién manda.
import { azar, nombreProcedural } from '../mundo/mundo';

export const CELDA_PASO = 240;
/** Radio (casillas) alrededor de la fortaleza en el que se paga peaje y se cuenta que cruzas. */
export const RADIO_PEAJE = 7;
export const PEAJE_ORO = 25;
/** Renta para el dueño: oro por minuto y paso. */
export const RENTA_ORO_MIN = 6;
/** Nivel de la guarnición (los campamentos van de 1 a 3; el paso es más duro). */
export const NIVEL_PASO = 4;

export interface Paso { clave: string; x: number; y: number; nivel: number; nombre: string; rampa: { x: number; y: number } }

const cache = new Map<string, Paso | null>();

/** Busca la fortaleza de una celda: un punto al azar y, cerca, una rampa con suelo firme al lado. */
function pasoDeCelda(i: number, j: number, escalera: (x: number, y: number) => number, transitable: (x: number, y: number) => boolean): Paso | null {
  if (azar(i, j, 771) > 0.55) return null;
  const cx = i * CELDA_PASO + 30 + Math.floor(azar(i, j, 772) * (CELDA_PASO - 60));
  const cy = j * CELDA_PASO + 30 + Math.floor(azar(i, j, 773) * (CELDA_PASO - 60));
  for (let r = 0; r <= 36; r += 2)
    for (let a = 0; a < Math.max(1, r * 2); a++) {
      const ang = (a / Math.max(1, r * 2)) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(ang) * r), y = Math.round(cy + Math.sin(ang) * r);
      if (!escalera(x, y)) continue;
      // la fortaleza va al lado de la rampa, en suelo firme y llano (3×3 libre)
      for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3]]) {
        const fx = x + dx, fy = y + dy;
        let ok = true;
        for (let yy = -1; yy <= 1 && ok; yy++) for (let xx = -1; xx <= 1 && ok; xx++) ok = transitable(fx + xx, fy + yy) && !escalera(fx + xx, fy + yy);
        if (!ok) continue;
        return { clave: `paso:${i},${j}`, x: fx + 0.5, y: fy + 0.5, nivel: NIVEL_PASO, nombre: 'Paso de ' + nombreProcedural(i, j, 77), rampa: { x: x + 0.5, y: y + 0.5 } };
      }
    }
  return null;
}

/** Pasos con fortaleza dentro del rectángulo (deterministas y cacheados). */
export function pasosEn(x0: number, y0: number, x1: number, y1: number, escalera: (x: number, y: number) => number, transitable: (x: number, y: number) => boolean): Paso[] {
  const out: Paso[] = [];
  // el punto puede quedar hasta 45 casillas fuera de su celda: mirar también las vecinas
  for (let j = Math.floor((y0 - 45) / CELDA_PASO); j <= Math.floor((y1 + 45) / CELDA_PASO); j++)
    for (let i = Math.floor((x0 - 45) / CELDA_PASO); i <= Math.floor((x1 + 45) / CELDA_PASO); i++) {
      const k = i + ',' + j;
      if (!cache.has(k)) cache.set(k, pasoDeCelda(i, j, escalera, transitable));
      const p = cache.get(k);
      if (p && p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1) out.push(p);
    }
  return out;
}

/** ¿Debo pagar peaje en este paso? (no si es mío, de mi alianza o con no agresión: eso lo decide también el servidor). */
export function debePeaje(p: { x: number; y: number }, rey: { x: number; y: number }, dueno: string | null, yo: string, exento: (uid: string) => boolean) {
  if (!dueno || dueno === yo || exento(dueno)) return false;
  return Math.hypot(rey.x - p.x, rey.y - p.y) <= RADIO_PEAJE;
}
