// v0.22: EL MAR. Con un Puerto terminado, el Rey se embarca al caminar hacia el agua: las tropas que le siguen suben
// a bordo (salen del mapa) y bajan con él al pisar tierra. Por mares, lagos y ríos se navega más rápido que a pie.
// En alta mar aparecen barcos piratas saurios; el barco del Rey dispara solo (como una torre). En las playas de las
// islas hay tesoros que se recogen al pasar (vuelven a los 30 min).
import { fuera } from '../mundo/despejado';
import { azar, T, ALTO, VELOCIDAD } from '../mundo/mundo';
import type { Recurso } from './economia';
import { mirarCelda, registrar, centroCelda } from './presupuestoCelda';


/** Casillas por las que se navega (el arrecife y las cascadas no). */
export const navegable = (t: number) => t === T.PROFUNDO || t === T.COSTA || t === T.LAGO || t === T.RIO;
/** Velocidad del barco respecto al Rey a pie; la Brújula la sube. */
export const VEL_BARCO = 1.35;
export const velBarco = (brujula: boolean, vapor = false, helice = false) => VEL_BARCO * (brujula ? 1.25 : 1) * (vapor ? 1.4 : 1) * (helice ? 1.35 : 1);
/** v0.99.16: el mar bravo del Poniente solo lo cruzan los barcos de vapor. */
export const navegablePara = (t: number, vapor: boolean, rompehielos = false, pesado = false) => navegable(t) || (vapor && t === T.MAR_BRAVO) || (rompehielos && t === T.MAR_HELADO) || (pesado && t === T.HIELO_GRUESO); // v0.99.306: el hielo grueso de la Z5 pide el rompehielos pesado
/** Tropas a esta distancia del Rey suben a bordo al embarcar. */
export const RADIO_EMBARQUE = 10;
/** Oro por minuto por nivel de Puerto (comercio marítimo). */
export const ORO_PUERTO = 12;

/** ¿Se puede poner un Puerto (2×2) en (x, y)? Hace falta agua navegable tocando el edificio (al menos 3 casillas). */
export function orillaPuerto(x: number, y: number, tipoEn: (x: number, y: number) => number) {
  let n = 0;
  for (let j = -1; j <= 2; j++)
    for (let i = -1; i <= 2; i++) {
      if (i >= 0 && i <= 1 && j >= 0 && j <= 1) continue;
      if (navegable(tipoEn(x + i, y + j))) n++;
    }
  return n >= 3;
}

/** v0.99.496 (H037): a cuántas casillas está la orilla más cercana donde cabe un puerto (null = ninguna hasta `max`). */
export function aguaCerca(x: number, y: number, tipoEn: (x: number, y: number) => number, max = 160): number | null {
  for (let r = 0; r <= max; r += 2) {
    const n = Math.max(1, Math.ceil(r * 3));
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2, px = Math.round(x + Math.cos(a) * r), py = Math.round(y + Math.sin(a) * r);
      if (!navegable(tipoEn(px, py))) continue;
      for (let j = -3; j <= 2; j++) for (let i = -3; i <= 2; i++) if (cabePuerto(px + i, py + j, tipoEn)) return r;
    }
  }
  return null;
}
/** Una colonia va a 400 casillas como mucho; la primera orilla de un reino sin puerto puede ir más lejos, para que nadie se quede sin mar. */
export const COLONIA_LEJOS = 400, COLONIA_ORILLA = 900;
const cabePuerto = (x: number, y: number, tipoEn: (x: number, y: number) => number) => {
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const t = tipoEn(x + i, y + j); if (navegable(t) || !(VELOCIDAD[t] > 0)) return false; }
  return orillaPuerto(x, y, tipoEn);
};
/** v0.99.524: la orilla más cercana donde cabe un puerto, a más de `min` casillas (donde ya se puede fundar una colonia). Se busca en anillos; sin ninguna, null. */
export function orillaColonia(x: number, y: number, tipoEn: (x: number, y: number) => number, min: number, max = COLONIA_ORILLA - 10): { x: number; y: number; d: number } | null {
  for (let r = min; r <= max; r += 6) for (let k = 0, n = Math.ceil(r * 1.05); k < n; k++) {
    const a = (k / n) * Math.PI * 2, px = Math.round(x + Math.cos(a) * r), py = Math.round(y + Math.sin(a) * r); if (!navegable(tipoEn(px, py))) continue;
    for (let j = -5; j <= 4; j++) for (let i = -5; i <= 4; i++) if (cabePuerto(px + i, py + j, tipoEn)) return { x: px + i, y: py + j, d: Math.round(Math.hypot(px + i - x, py + j - y)) };
  }
  return null;
}
/** hacia dónde queda, en palabras */
export const rumbo = (dx: number, dy: number) => ['este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste', 'norte', 'noreste'][(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
/** Lo que se cuenta al elegir dónde fundar: `ya` es el territorio de un castillo recién puesto y `tope` el mayor que tendrá. */
export function textoAgua(d: number | null, ya: number, tope: number, max = 160): { corto: string; aviso: string } {
  if (d === null) return { corto: `a más de ${max} casillas`, aviso: 'Aquí tu ciudad no podrá tener puerto. Más adelante tendrás que fundar una colonia junto al agua y hacerlo allí.' };
  if (d < ya - 1) return { corto: `a ${d} casillas`, aviso: '' };
  if (d < tope - 1) return { corto: `a ${d} casillas`, aviso: 'Podrás hacer un puerto cuando tu ciudad crezca hasta el agua.' };
  return { corto: `a ${d} casillas`, aviso: 'Aquí tu ciudad no podrá tener puerto: queda lejos del agua. Más adelante podrás hacerlo en una colonia junto a la orilla.' };
}

/** ¿Está en alta mar? (ninguna casilla de tierra en un radio). Se mira en una cruz + diagonales para ir rápido. */
export function altaMar(x: number, y: number, tipoEn: (x: number, y: number) => number, radio = 7) {
  for (let r = 2; r <= radio; r += 2.5)
    for (let a = 0; a < 8; a++) {
      const t = tipoEn(x + Math.cos((a / 8) * Math.PI * 2) * r, y + Math.sin((a / 8) * Math.PI * 2) * r);
      if (!navegable(t) && t !== T.ARRECIFE && t !== T.MAR_BRAVO && t !== T.MAR_HELADO && t !== T.HIELO_GRUESO) return false;
    }
  return true;
}

// ---------------- tesoros de isla ----------------
export const CELDA_TESORO = 150;
export interface Tesoro { clave: string; x: number; y: number; botin: Partial<Record<Recurso, number>>; raro: boolean }
const cacheT = new Map<string, Tesoro | null>();
const BUSCA_T = registrar({ id: 'tesoro', celda: CELDA_TESORO, borde: 20, s: 551, prob: 0.6, radio: 76, margen: 70 }); // v0.99.371
function tesoroDeCelda(i: number, j: number, tipoEn: (x: number, y: number) => number): Tesoro | null {
  const c = centroCelda(BUSCA_T, i, j); if (!c) return null;
  const [cx, cy] = c;
  for (let r = 0; r <= 66; r += 3)
    for (let a = 0; a < Math.max(1, r * 1.5); a++) {
      const ang = (a / Math.max(1, r * 1.5)) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(ang) * r), y = Math.round(cy + Math.sin(ang) * r);
      if (tipoEn(x, y) !== T.ARENA) continue;
      // playa rodeada de mar: cuenta agua en dos anillos
      let agua = 0, total = 0;
      for (const rr of [6, 10]) for (let k = 0; k < 16; k++) {
        total++;
        if (navegable(tipoEn(x + Math.cos((k / 16) * Math.PI * 2) * rr, y + Math.sin((k / 16) * Math.PI * 2) * rr))) agua++;
      }
      if (agua / total < 0.55) continue;
      const raro = azar(i, j, 554) < 0.25;
      const botin: Partial<Record<Recurso, number>> = raro
        ? { oro: 500 + Math.floor(azar(i, j, 555) * 500), hierro: 150 + Math.floor(azar(i, j, 556) * 150), piedra: 200 }
        : { oro: 150 + Math.floor(azar(i, j, 555) * 200), madera: 150, comida: 100 };
      return { clave: `tesoro:${i},${j}`, x: x + 0.5, y: y + 0.5, botin, raro };
    }
  return null;
}
export const tesorosEn = (...a: Parameters<typeof tesorosEn0>) => fuera(tesorosEn0(...a));
function tesorosEn0(x0: number, y0: number, x1: number, y1: number, tipoEn: (x: number, y: number) => number): Tesoro[] {
  y1 = Math.min(y1, ALTO - 1); if (y0 > y1) return []; // v0.99.306: el desierto nevado (Z5) no hereda esto del mundo de arriba
  const out: Tesoro[] = [];
  // el punto puede quedar hasta 70 casillas fuera de su celda: mirar también las vecinas
  for (let j = Math.floor((y0 - 70) / CELDA_TESORO); j <= Math.floor((y1 + 70) / CELDA_TESORO); j++)
    for (let i = Math.floor((x0 - 70) / CELDA_TESORO); i <= Math.floor((x1 + 70) / CELDA_TESORO); i++) {
      const k = i + ',' + j;
      if (!cacheT.has(k) && !mirarCelda(cacheT, k, () => tesoroDeCelda(i, j, tipoEn))) continue;
      const t = cacheT.get(k);
      if (t && t.x >= x0 && t.x <= x1 && t.y >= y0 && t.y <= y1) out.push(t);
    }
  return out;
}

// ---------------- piratas ----------------
/** Segundos entre encuentros con piratas mientras se navega por alta mar. */
export const ESPERA_PIRATAS = 70;
/** Barcos piratas de un encuentro según la era. */
export const numPiratas = (era: number) => 1 + Math.min(4, era);
export const BOTIN_PIRATAS = (era: number): Partial<Record<Recurso, number>> => ({ oro: 120 * era, hierro: 30 * era, madera: 60 });
