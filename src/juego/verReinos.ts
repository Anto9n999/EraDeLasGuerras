// v0.99.523 (U042): en el mundo compartido, a otro rey y a su ciudad solo se los ve con alianza, con una tropa tuya allí o si vas tú en persona. Lógica pura.
/** Desde cuántas casillas del borde de su territorio se ve la ciudad, y desde cuántas se ve a un rey en el campo. */
export const VISTA_CIUDAD = 28, VISTA_REY = 34;
interface P { x: number; y: number }
export interface Ojos { rey: P | null; tropas: readonly P[] }
export const cerca = (o: Ojos, p: P, r: number) => (!!o.rey && Math.hypot(o.rey.x - p.x, o.rey.y - p.y) <= r) || o.tropas.some((t) => Math.hypot(t.x - p.x, t.y - p.y) <= r);
export const seVeCiudad = (aliado: boolean, o: Ojos, c: P & { radio?: number }) => aliado || cerca(o, c, (c.radio ?? 0) + VISTA_CIUDAD);
export const seVeRey = (aliado: boolean, o: Ojos, p: P) => aliado || cerca(o, p, VISTA_REY);
const RUMBOS = ['este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste', 'norte', 'noreste'];
/** Lo que se cuenta de un reino que no se ve: por dónde cae, más o menos. */
export function rumores(de: P, a: P): string {
  const d = Math.hypot(a.x - de.x, a.y - de.y), i = (Math.round(Math.atan2(a.y - de.y, a.x - de.x) / (Math.PI / 4)) + 8) % 8;
  return `a unas ${Math.max(100, Math.round(d / 100) * 100)} casillas al ${RUMBOS[i]}`;
}
