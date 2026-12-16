/** v0.99.101: CIUDAD SITIADA (lógica pura). Si una horda te rodea mucho rato, la gente pasa miedo y hambre.
 *  Se evita (o se aguanta) con previsión: muralla cerrada, torres, cuerpo de guardia y despensas reducen el miedo,
 *  y un RACIONAMIENTO activado a tiempo ahorra comida a cambio de algo de ánimo. */
export interface Sitio { t: number; racion: boolean; max: number; sitios: number; /** soldados propios caídos en total (monumento) */ caidos: number }
export const nuevoSitio = (): Sitio => ({ t: 0, racion: false, max: 0, sitios: 0, caidos: 0 });
export const normalizarSitio = (x?: Partial<Sitio>): Sitio => ({ ...nuevoSitio(), ...(x ?? {}) });
export interface EntSitio { enemigosCerca: number; cerrada: boolean; torres: number; guardia: number; despensas: number; comida: number; poblacion: number }
/** Enemigos a la vez junto a la ciudad para que cuente como asedio. */
export const MIN_ENEMIGOS = 3;
export const sitiada = (s: Sitio) => s.t >= 15;
/** Reducción del miedo (0 a 0,7) por lo que construiste antes. */
export const proteccion = (e: EntSitio) => Math.min(0.7, (e.cerrada ? 0.3 : 0) + (e.torres >= 3 ? 0.2 : 0) + (e.guardia > 0 ? 0.1 : 0) + Math.min(0.2, e.despensas * 0.1));
export const costeRacion = 3;
export interface EfectosSitio { animo: number; consumoMult: number; aviso?: string }
/** Pasa `dt` segundos. Con enemigos cerca el asedio crece; sin ellos se disipa rápido. */
export function tick(s: Sitio, e: EntSitio, dt: number): EfectosSitio {
  const antes = sitiada(s);
  if (e.enemigosCerca >= MIN_ENEMIGOS) s.t += dt; else s.t = Math.max(0, s.t - dt * 3);
  s.max = Math.max(s.max, s.t);
  let aviso: string | undefined;
  if (!antes && sitiada(s)) { s.sitios++; aviso = s.racion ? '🏰 ¡Ciudad sitiada! El racionamiento está activado.' : '🏰 ¡Ciudad sitiada! La gente tiene miedo: activa el racionamiento y mantén las defensas.'; }
  if (!sitiada(s)) return { animo: 0, consumoMult: s.racion ? -0.25 : 0 };
  const miedo = Math.min(10, s.t / 30) * (1 - proteccion(e));
  const hambre = e.comida < e.poblacion * 3 ? 4 : 0; // sin reservas el hambre se nota ya
  const racion = s.racion ? costeRacion : 0;
  return { animo: -(miedo + hambre + racion), consumoMult: s.racion ? -0.25 : 0, aviso };
}
