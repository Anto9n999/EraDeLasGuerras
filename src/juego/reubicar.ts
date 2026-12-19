// v0.99.163 — REUBICAR EDIFICIOS (pedido del usuario): mover un edificio ya construido a otro sitio, como en los city
// builders. Cuesta un poco de oro (un pequeño porcentaje de lo que costó), nunca un reto. Lógica pura.
/** Lo que está atado a su sitio y no se puede mover (vetas, colonias y puestos lejanos, el castillo). */
export const NO_MOVIBLES = new Set<string>(['mina_yac', 'colonia', 'puesto', 'trono', 'plataforma_secuoya']);
export const puedeMoverse = (tipo: string) => !NO_MOVIBLES.has(tipo);
/** Porcentaje del coste del edificio que se paga en oro al moverlo. */
export const PORCENTAJE = 0.04;
/** Oro que cuesta mover un edificio: el 4 % de todo lo que costó (sumando sus materiales), por nivel, mínimo 5 y máximo 400. */
export function costeMover(coste: Partial<Record<string, number>>, nivel = 1): number {
  const total = Object.values(coste).reduce<number>((a, v) => a + (v ?? 0), 0);
  return Math.max(5, Math.min(400, Math.round(total * PORCENTAJE * (1 + 0.25 * (Math.max(1, nivel) - 1)))));
}
