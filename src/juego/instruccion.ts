/** v0.99.288: INSTRUCCIÓN DE SOLDADOS (lógica pura). La Academia de oficiales crece con ESCUELAS (módulos) que instruyen a
 *  las tropas que descansan dentro del reino. Cada grado de instrucción las hace más fuertes; la esgrima ayuda más a las de
 *  cuerpo a cuerpo y el tiro a las de distancia. Es distinto del rango (que se gana matando): se gana entrenando. */
export type IdEscuela = 'maniobras' | 'esgrima' | 'tiro' | 'tacticas' | 'estado_mayor';
export const GRADOS = ['Bisoña', 'Instruida', 'Adiestrada', 'Disciplinada'];
/** Grado máximo que permiten las escuelas que tienes. */
export function tope(hechas: ReadonlySet<string>) {
  if (!hechas.has('maniobras')) return 0;
  if (!hechas.has('tacticas')) return 1;
  return hechas.has('estado_mayor') ? 3 : 2;
}
/** Soldados que se instruyen a la vez y grados por minuto de cada uno. */
export const plazas = (nivelAcademia: number) => Math.max(0, Math.round(6 * nivelAcademia));
export const GRADO_MIN = 0.25; // un grado cada 4 min
export const grado = (u: { ins?: number }) => Math.floor(u.ins ?? 0);
export interface Alumno { ins?: number }
/** Instruye a las tropas que pueden (las de menos grado primero). Devuelve las que han subido de grado. */
export function tick<T extends Alumno>(tropas: readonly T[], hechas: ReadonlySet<string>, nivelAcademia: number, dt: number): T[] {
  const max = tope(hechas), n = plazas(nivelAcademia), sube: T[] = [];
  if (max <= 0 || n <= 0) return sube;
  const cola = tropas.filter((u) => (u.ins ?? 0) < max).sort((a, b) => (a.ins ?? 0) - (b.ins ?? 0)).slice(0, n);
  for (const u of cola) {
    const g0 = grado(u);
    u.ins = Math.min(max, (u.ins ?? 0) + (GRADO_MIN * dt) / 60);
    if (grado(u) > g0) sube.push(u);
  }
  return sube;
}
export interface Bono { ataque: number; vida: number }
/** Cada grado: +7 % de vida y de ataque; con Sala de esgrima (cuerpo a cuerpo) o Galería de tiro (distancia), +5 % más de ataque. */
export function bono(u: Alumno, distancia: boolean, hechas: ReadonlySet<string>): Bono {
  const g = grado(u); if (g <= 0) return { ataque: 1, vida: 1 };
  const esp = distancia ? hechas.has('tiro') : hechas.has('esgrima');
  return { ataque: 1 + g * (0.07 + (esp ? 0.05 : 0)), vida: 1 + g * 0.07 };
}
