// v0.43 — NIEBLA DE GUERRA: el mundo que tu reino aún no ha visto se ve oscuro. Se descubre por zonas de CELDA×CELDA
// casillas al pasar el Rey, tus tropas o tu ciudad cerca. Se guarda con la partida (comprimido). Funciones puras.
import { ALTO_TOTAL, ANCHO_TOTAL, NORTE, OESTE } from '../mundo/mundo';

export const CELDA = 32;
export const CW = Math.ceil(ANCHO_TOTAL / CELDA), CH = Math.ceil(ALTO_TOTAL / CELDA);
/** v0.99.16: zonas al oeste del mundo viejo (Mar del Poniente): la columna 0 de la máscara es x = X_MIN. */
export const OFF = OESTE / CELDA;
/** v0.99.149: filas al norte del mundo viejo (la Z4): la fila 0 de la máscara es y = Y_MIN. */
export const OFFN = NORTE / CELDA;
/** Cuánto ve cada cosa (en casillas). */
export const VISTA = { rey: 26, tropa: 14, explorador: 32, ciudad: 28 } as const;
export const clave = (cx: number, cy: number) => (cy + OFFN) * CW + cx + OFF;
/** v0.99.149: partidas de antes de la Z4 (mapaV < 4): sus claves no tenían las filas del norte. */
export const migrarNorte = (vistas: Set<number>) => new Set([...vistas].map((k) => k + OFFN * CW));
/** Zonas guardadas con un mundo de antes (cwViejo zonas de ancho, sin el Poniente: 1024 antes de la v0.99.13, 2048 antes de la v0.99.16) → claves de ahora. */
export const migrar = (vistas: Set<number>, cwViejo = 1024) => new Set([...vistas].map((k) => clave(k % cwViejo, Math.floor(k / cwViejo))));

/** Descubre las zonas a menos de `radio` casillas de (x, y). Devuelve las claves nuevas (para borrar su niebla). */
export function descubrir(vistas: Set<number>, x: number, y: number, radio: number): number[] {
  const nuevas: number[] = [];
  const r = radio + CELDA * 0.5; // basta con que la vista toque el centro de la zona
  const cx0 = Math.max(-OFF, Math.floor((x - r) / CELDA)), cx1 = Math.min(CW - 1 - OFF, Math.floor((x + r) / CELDA));
  const cy0 = Math.max(-OFFN, Math.floor((y - r) / CELDA)), cy1 = Math.min(CH - 1 - OFFN, Math.floor((y + r) / CELDA));
  for (let cy = cy0; cy <= cy1; cy++)
    for (let cx = cx0; cx <= cx1; cx++) {
      const k = clave(cx, cy);
      if (vistas.has(k)) continue;
      if (Math.hypot((cx + 0.5) * CELDA - x, (cy + 0.5) * CELDA - y) > r) continue;
      vistas.add(k); nuevas.push(k);
    }
  return nuevas;
}
export const descubierta = (vistas: Set<number>, x: number, y: number) => vistas.has(clave(Math.floor(x / CELDA), Math.floor(y / CELDA)));

/** Comprime la lista para guardarla: claves ordenadas, como diferencias en base 36. */
export function codificar(vistas: Set<number>): string {
  const l = [...vistas].sort((a, b) => a - b);
  let ant = 0;
  return l.map((k) => { const d = k - ant; ant = k; return d.toString(36); }).join(',');
}
export function decodificar(txt: string | undefined | null): Set<number> {
  const s = new Set<number>();
  if (!txt) return s;
  let ant = 0;
  for (const p of txt.split(',')) { const d = parseInt(p, 36); if (!Number.isFinite(d) || d < 0) continue; ant += d; if (ant < CW * CH) s.add(ant); }
  return s;
}
/** Porcentaje del mundo descubierto (para el panel del Rey). */
export const porcentaje = (vistas: Set<number>) => (vistas.size / (CW * CH)) * 100;
