/** v0.99.523 (idea del usuario): PLAZA DE ARMAS. Un patio grande, desde la primera era, donde la tropa que se queda a defender la ciudad forma en filas
 *  en vez de amontonarse a la puerta del castillo y tapar las calles. Caben tantos según la era y el nivel; con varias plazas se llenan por orden, y los que
 *  no caben siguen junto al castillo. Si se acerca el enemigo, salen a pelear como siempre. Sin DOM. */
import * as HU from './huella';
import { valorEra } from './mejorasEra';

export interface P { x: number; y: number }
type Ed = { tipo: string; x: number; y: number; rot?: number; nivel: number; obra: number };
export const POR_NIVEL = 6;
export const caben = (nivel: number, era: number) => Math.round(valorEra('plaza_armas', era)) + POR_NIVEL * (Math.max(1, nivel) - 1);
/** los sitios de una plaza, de la fila de delante (la de la puerta) a la de atrás, dejando libre el borde */
export function sitios(b: Ed, era: number): P[] {
  const n = caben(b.nivel, era), [w0, h0] = HU.tam(b, 0), W = w0 - 1.4, H = h0 - 1.4, filas = Math.max(1, Math.round(Math.sqrt((n * H) / W))), cols = Math.ceil(n / filas), l: P[] = [], [w, h] = HU.tam(b);
  for (let i = 0; i < n; i++) {
    const f = Math.floor(i / cols), enFila = Math.min(cols, n - f * cols), a = ((i % cols) - (enFila - 1) / 2) * (cols > 1 ? W / (cols - 1) : 0), d = H / 2 - (filas > 1 ? (f * H) / (filas - 1) : 0);
    const [x, y] = [[a, d], [-d, a], [-a, -d], [d, -a]][(b.rot ?? 0) % 4]; // la fila de delante mira a la puerta
    l.push({ x: b.x + w / 2 + x, y: b.y + h / 2 + y });
  }
  return l;
}
export const plazas = (eds: readonly Ed[]) => eds.filter((b) => b.tipo === 'plaza_armas' && b.obra <= 0);
export const todosLosSitios = (eds: readonly Ed[], era: number): P[] => plazas(eds).flatMap((b) => sitios(b, era));
/** A cada uno su sitio: los de cuerpo a cuerpo desde delante y los tiradores desde atrás. `ocupados`: donde ya hay alguien con orden de estar ahí. Quien no cabe no sale. */
export function repartir(l: readonly P[], cuerpo: readonly number[], lejos: readonly number[], ocupados: readonly P[] = []): Map<number, P> {
  const libres = l.filter((q) => !ocupados.some((o) => Math.abs(o.x - q.x) < 0.3 && Math.abs(o.y - q.y) < 0.3)), m = new Map<number, P>(), n = Math.min(libres.length, cuerpo.length + lejos.length), usa = libres.slice(0, n);
  cuerpo.slice(0, n).forEach((id, i) => m.set(id, usa[i])); lejos.slice(0, n - m.size).forEach((id, i) => m.set(id, usa[n - 1 - i])); return m;
}
