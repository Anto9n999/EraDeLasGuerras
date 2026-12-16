/** v0.99.30: modo reto. Reglas raras que se eligen al empezar un reino (los 3 primeros días); hacen la partida
 *  más difícil y cada era que alcances con ellas activas da premio (oro y esquirlas por cada regla). */
export type IdRegla = 'noche_larga' | 'sin_murallas' | 'hordas_dobles' | 'pobreza' | 'rey_fragil' | 'luna_frecuente';
export interface DefRegla { nombre: string; icono: string; desc: string }
export const REGLAS: Record<IdRegla, DefRegla> = {
  noche_larga: { icono: '🌑', nombre: 'Noches eternas', desc: 'El sol solo sale de 11 a 15: casi todo el día es de noche.' },
  sin_murallas: { icono: '🚫', nombre: 'Sin murallas', desc: 'No se pueden levantar muros ni puertas: solo torres y tropas.' },
  hordas_dobles: { icono: '⚔', nombre: 'Hordas dobles', desc: 'Cada horda trae el doble de enemigos.' },
  pobreza: { icono: '🪙', nombre: 'Reino pobre', desc: 'Los impuestos rinden un 40 % menos.' },
  rey_fragil: { icono: '💔', nombre: 'Rey frágil', desc: 'El Rey recibe un 60 % más de daño.' },
  luna_frecuente: { icono: '🔴', nombre: 'Luna sangrienta', desc: 'La luna roja sale cada 5 días en vez de cada 10.' },
};
export const ORDEN_REGLAS = Object.keys(REGLAS) as IdRegla[];
export interface EstadoRetos { reglas: IdRegla[]; abandonado: boolean; medallas: number[] }
export const nuevo = (): EstadoRetos => ({ reglas: [], abandonado: false, medallas: [] });
export const normalizar = (e?: Partial<EstadoRetos>): EstadoRetos => ({ reglas: (e?.reglas ?? []).filter((r) => r in REGLAS) as IdRegla[], abandonado: !!e?.abandonado, medallas: e?.medallas ?? [] });
export const activa = (e: EstadoRetos, r: IdRegla) => e.reglas.includes(r);
/** Solo se eligen reglas al principio del reino (3 primeros días, castillo a nivel 1-2) y si no se abandonó el reto. */
export function motivoNoElegir(e: EstadoRetos, dia: number, nivelCastillo: number): string | null {
  if (e.abandonado) return 'Abandonaste el reto en este reino';
  if (dia > 3 || nivelCastillo > 2) return 'Solo al empezar un reino (3 primeros días)';
  return null;
}
export function alternar(e: EstadoRetos, r: IdRegla) { e.reglas = activa(e, r) ? e.reglas.filter((x) => x !== r) : [...e.reglas, r]; }
export function abandonar(e: EstadoRetos) { if (e.reglas.length) e.abandonado = true; e.reglas = []; }
/** Luz con «Noches eternas»: de día solo de 11 a 15 (rampa de 2 h a cada lado). */
export function luzReto(hora: number): number {
  if (hora >= 11 && hora <= 15) return 1;
  if (hora <= 9 || hora >= 17) return 0;
  return hora < 11 ? (hora - 9) / 2 : (17 - hora) / 2;
}
export const multHorda = (e: EstadoRetos) => (activa(e, 'hordas_dobles') ? 2 : 1);
export const multOro = (e: EstadoRetos) => (activa(e, 'pobreza') ? -0.4 : 0);
export const multDanoRey = (e: EstadoRetos) => (activa(e, 'rey_fragil') ? 1.6 : 1);
export const cadaLuna = (e: EstadoRetos) => (activa(e, 'luna_frecuente') ? 5 : 10);
/** Premio al llegar a una era con reglas activas (una vez por era). null si no toca. */
export function premioEra(e: EstadoRetos, era: number): { oro: number; esquirlas: number } | null {
  const k = e.reglas.length;
  if (!k || era < 2 || e.medallas.includes(era)) return null;
  e.medallas.push(era);
  return { oro: 300 * k * era, esquirlas: k };
}
