/** v0.99.187: BANDAS Y MAFIAS (mapa mental): si la ciudad pasa tiempo con pobreza, crimen alto y poca policía, una banda
 *  monta su GUARIDA a las afueras, con un jefe y matones. Mientras exista el crimen no baja de 50 y roban más. Hay que
 *  ASALTARLA con el Rey y las tropas: al caer el jefe y los suyos, el crimen se hunde y recuperas parte del botín.
 *  Se previene con policía (comisarías/jefaturas) y con gente contenta. Módulo puro. */
export const PRESION_MAX = 180, ENFRIA = 20 * 60, CRIMEN_SUELO = 50, MATONES = 5, BOTIN = 0.5;
export interface Banda { x: number; y: number; robado: number }
export interface EstadoBandas { presion: number; activa: Banda | null; libreHasta: number; vencidas: number }
export const nuevasBandas = (): EstadoBandas => ({ presion: 0, activa: null, libreHasta: 0, vencidas: 0 });
export const normalizarBandas = (x?: Partial<EstadoBandas>): EstadoBandas => ({ ...nuevasBandas(), ...(x ?? {}) });
/** ¿Se dan las condiciones para que nazca una banda? */
export function caldo(felicidad: number, crimen: number, policias: number, poblacion: number) {
  return poblacion >= 30 && felicidad < 45 && crimen >= 40 && policias < poblacion / 80;
}
/** Avanza la presión; devuelve true si en este paso aparece una banda. */
export function tick(s: EstadoBandas, dtSeg: number, ahoraSeg: number, hayCaldo: boolean): boolean {
  if (s.activa || ahoraSeg < s.libreHasta) { s.presion = 0; return false; }
  s.presion = Math.max(0, Math.min(PRESION_MAX, s.presion + (hayCaldo ? dtSeg : -dtSeg * 2)));
  return s.presion >= PRESION_MAX;
}
/** Sitio de la guarida: a las afueras, en un ángulo que sale de la semilla. */
export function sitioGuarida(cx: number, cy: number, radio: number, semilla: number): { x: number; y: number } {
  const a = ((semilla * 2654435761) >>> 0) / 4294967296 * Math.PI * 2;
  return { x: cx + Math.cos(a) * (radio + 9), y: cy + Math.sin(a) * (radio + 9) };
}
export function vencer(s: EstadoBandas, ahoraSeg: number): number {
  const botin = Math.floor((s.activa?.robado ?? 0) * BOTIN); s.activa = null; s.presion = 0; s.libreHasta = ahoraSeg + ENFRIA; s.vencidas++; return botin;
}
