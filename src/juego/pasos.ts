// v0.20c: PASOS ESTRATÉGICOS. En algunos desfiladeros del mapa (las rampas que unen dos terrazas, el único sitio por
// donde se sube o se baja) hay una fortaleza con guarnición de saurios. Quien la vence se queda el paso: los demás
// reyes que lo crucen le pagan peaje (lo cobra el servidor), y su dueño gana una renta de oro.
// Las fortalezas salen de la semilla del mapa (iguales para todos); en la nube solo se guarda quién manda.
import { azar, nombreProcedural, tipoEn as tipoReal, T, ALTO } from '../mundo/mundo';
import { mirarCelda, registrar, centroCelda, PC, TERRENO } from './presupuestoCelda';
/** al buscar para la pantalla, si ese terreno no está hecho se deja la celda para luego */
const tipoEn = (x: number, y: number) => { if (PC.enCelda) TERRENO.mira?.(x, y); return tipoReal(x, y); };


export const CELDA_PASO = 240;
const BUSCA_PASO = registrar({ id: 'paso', celda: CELDA_PASO, borde: 30, s: 771, prob: 0.55, radio: 41, margen: 45, yMax: ALTO }); // v0.99.371
const BUSCA_ISTMO = registrar({ id: 'istmo', celda: CELDA_PASO, borde: 30, s: 781, prob: 0.6, radio: 53, margen: 45, yMax: ALTO }); // v0.99.371
const BUSCA_ISLA = registrar({ id: 'isla', celda: CELDA_PASO, borde: 30, s: 791, prob: 0.5, radio: 82, margen: 45, yMax: ALTO }); // v0.99.371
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
  const c = centroCelda(BUSCA_PASO, i, j); if (!c) return null;
  const [cx, cy] = c;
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

// ---------------- v0.61: ISTMOS ----------------
/** Agua de verdad a los lados de un istmo (mar o lago; los ríos no cuentan). */
const aguaAbierta = (x: number, y: number) => { const t = tipoEn(x, y); return t === T.PROFUNDO || t === T.COSTA || t === T.LAGO; };
/** ¿Es (x, y) el centro de un istmo? Tierra con agua abierta a los dos lados (a ≤ 4 casillas) en un eje, y tierra
 *  que sigue al menos 8 casillas por los dos lados en el otro eje: un puente de tierra entre dos masas. */
export function esIstmo(x: number, y: number, transitable: (x: number, y: number) => boolean) {
  if (!transitable(x, y) || aguaAbierta(x, y)) return false;
  for (const [ax, ay, bx, by] of [[1, 0, 0, 1], [0, 1, 1, 0]]) {
    let a = 0, b = 0;
    for (let d = 1; d <= 4 && !a; d++) if (aguaAbierta(x + ax * d, y + ay * d)) a = d;
    for (let d = 1; d <= 4 && !b; d++) if (aguaAbierta(x - ax * d, y - ay * d)) b = d;
    if (!a || !b) continue;
    let tierra = true;
    for (let d = 1; d <= 8 && tierra; d++) tierra = transitable(x + bx * d, y + by * d) && transitable(x - bx * d, y - by * d) && !aguaAbierta(x + bx * d, y + by * d) && !aguaAbierta(x - bx * d, y - by * d);
    if (tierra) return true;
  }
  return false;
}
/** Fortaleza de istmo de una celda (otra semilla que la de los desfiladeros): busca un istmo cerca de un punto al azar. */
function istmoDeCelda(i: number, j: number, transitable: (x: number, y: number) => boolean): Paso | null {
  const c = centroCelda(BUSCA_ISTMO, i, j); if (!c) return null;
  const [cx, cy] = c;
  if (tipoEn(cx, cy) === T.PROFUNDO && azar(i, j, 784) < 0.5) return null; // en alta mar: casi nunca hay nada
  for (let r = 0; r <= 44; r += 2)
    for (let a = 0; a < Math.max(1, r * 2); a++) {
      const ang = (a / Math.max(1, r * 2)) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(ang) * r), y = Math.round(cy + Math.sin(ang) * r);
      if (esIstmo(x, y, transitable)) return { clave: `paso:${i},${j},istmo`, x: x + 0.5, y: y + 0.5, nivel: NIVEL_PASO, nombre: 'Istmo de ' + nombreProcedural(i, j, 79), rampa: { x: x + 0.5, y: y + 0.5 } };
    }
  return null;
}
const cacheIstmo = new Map<string, Paso | null>();

// ---------------- v0.62: ISLAS FORTALEZA ----------------
/** Nivel de la guarnición de una isla fortaleza (más dura que la de un paso). */
export const NIVEL_ISLA = 8; // fila 8 de GUARDIAS (combate.ts); 5-7 son jefes de mundo
/** ¿Es (x, y) el centro de una isla pequeña? Tierra firme 3×3 y casi todo agua abierta en dos anillos alrededor. */
export function esIslaFortaleza(x: number, y: number, transitable: (x: number, y: number) => boolean) {
  for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) if (!transitable(x + xx, y + yy) || aguaAbierta(x + xx, y + yy) || tipoEn(x + xx, y + yy) === T.RIO) return false;
  let agua = 0, total = 0;
  for (const rr of [14, 22]) for (let k = 0; k < 16; k++) {
    total++;
    if (aguaAbierta(Math.round(x + Math.cos((k / 16) * Math.PI * 2) * rr), Math.round(y + Math.sin((k / 16) * Math.PI * 2) * rr))) agua++;
  }
  return agua / total >= 0.85;
}
function islaDeCelda(i: number, j: number, transitable: (x: number, y: number) => boolean): Paso | null {
  const c = centroCelda(BUSCA_ISLA, i, j); if (!c) return null;
  const [cx, cy] = c;
  for (let r = 0; r <= 60; r += 3)
    for (let a = 0; a < Math.max(1, r * 1.5); a++) {
      const ang = (a / Math.max(1, r * 1.5)) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(ang) * r), y = Math.round(cy + Math.sin(ang) * r);
      if (esIslaFortaleza(x, y, transitable)) return { clave: `paso:${i},${j},isla`, x: x + 0.5, y: y + 0.5, nivel: NIVEL_ISLA, nombre: 'Isla fortaleza de ' + nombreProcedural(i, j, 81), rampa: { x: x + 0.5, y: y + 0.5 } };
    }
  return null;
}
const cacheIsla = new Map<string, Paso | null>();
/** Renta de oro por minuto de un paso: las islas fortaleza dan el doble (cuestan más de tomar y de llegar). */
export const rentaDe = (clave: string) => (clave.endsWith(',isla') ? 2 * RENTA_ORO_MIN : RENTA_ORO_MIN);

/** Pasos con fortaleza dentro del rectángulo (deterministas y cacheados). */
export function pasosEn(x0: number, y0: number, x1: number, y1: number, escalera: (x: number, y: number) => number, transitable: (x: number, y: number) => boolean): Paso[] {
  y1 = Math.min(y1, ALTO - 1); if (y0 > y1) return []; // v0.99.306: el desierto nevado (Z5) no hereda esto del mundo de arriba
  const out: Paso[] = [];
  // el punto puede quedar hasta 45 casillas fuera de su celda: mirar también las vecinas
  for (let j = Math.floor((y0 - 45) / CELDA_PASO); j <= Math.floor((y1 + 45) / CELDA_PASO); j++)
    for (let i = Math.floor((x0 - 45) / CELDA_PASO); i <= Math.floor((x1 + 45) / CELDA_PASO); i++) {
      const k = i + ',' + j;
      if (!cache.has(k) && !mirarCelda(cache, k, () => pasoDeCelda(i, j, escalera, transitable))) continue;
      const p = cache.get(k);
      if (p && p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1) out.push(p);
      if (!cacheIstmo.has(k) && !mirarCelda(cacheIstmo, k, () => istmoDeCelda(i, j, transitable))) continue; // v0.61
      const q = cacheIstmo.get(k);
      if (q && q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1 && (!p || Math.hypot(p.x - q.x, p.y - q.y) > 30)) out.push(q);
      if (!cacheIsla.has(k) && !mirarCelda(cacheIsla, k, () => islaDeCelda(i, j, transitable))) continue; // v0.62
      const z = cacheIsla.get(k);
      if (z && z.x >= x0 && z.x <= x1 && z.y >= y0 && z.y <= y1 && [p, q].every((o) => !o || Math.hypot(o.x - z.x, o.y - z.y) > 30)) out.push(z);
    }
  return out;
}

/** ¿Debo pagar peaje en este paso? (no si es mío, de mi alianza o con no agresión: eso lo decide también el servidor). */
export function debePeaje(p: { x: number; y: number }, rey: { x: number; y: number }, dueno: string | null, yo: string, exento: (uid: string) => boolean) {
  if (!dueno || dueno === yo || exento(dueno)) return false;
  return Math.hypot(rey.x - p.x, rey.y - p.y) <= RADIO_PEAJE;
}
