// v0.99.535 (H113): LA TROPA QUE SIGUE AL REY ANTE UNA CIUDAD ENEMIGA. Asalta si asalta él: empieza al golpear él cerca de la muralla y dura mientras siga al lado
// (eran 25 s desde el último espadazo, y si paraba se quedaban mirando). Si no la ha atacado, nadie se lanza: solo devuelven el tiro, sin salirse de su sitio,
// los que tienen a su alcance una torre que les está disparando. Lógica pura.
/** Casillas del Rey a la ciudad para que su golpe sea un asalto, y para que el asalto siga; y de la tropa al Rey para ir con él. */
export const GOLPEA = 8, SIGUE = 11, CON_REY = 18;
/** Segundos de asalto por cada golpe; los que aguanta al alejarse; y los que se recuerda que las torres tiran a la tropa. */
export const DURA_S = 25, SUELTA_S = 4, TIRAN_S = 6;
/** Hasta cuándo hay asalto. `d`: distancia del Rey a la pieza en pie más cercana (Infinity si no hay ninguna a mano). */
export function asalto(hasta: number, t: number, golpea: boolean, d: number): number {
  if (golpea && d <= GOLPEA) return Math.max(hasta, t + DURA_S);
  if (hasta <= t) return hasta;
  return d <= SIGUE ? Math.max(hasta, t + SUELTA_S) : Math.min(hasta, t + SUELTA_S); // si se aparta, la tropa se va con él
}
interface P { x: number; y: number }
/** La torre a la que ese tirador llega desde donde está. */
export function torreATiro<T extends P>(torres: readonly T[], u: P, alcance: number): T | null {
  let m: T | null = null, dm = alcance + 0.9; for (const q of torres) { const d = Math.hypot(q.x - u.x, q.y - u.y); if (d <= dm) { m = q; dm = d; } } return m;
}
/** Lo que se dice al llegar con tropa a una ciudad enemiga, una vez por visita. */
export const MIN_TROPA = 5;
export const consejoAsalto = (nombre: string, asedio: number) => `Para entrar en ${nombre}, golpea la puerta o la muralla con el Rey: tu tropa la derriba mientras sigas a su lado. ${asedio ? 'Que vayan delante tus máquinas de asedio.' : 'Conviene llevar tropa que dispare y máquinas de asedio.'} Si se pone feo, aléjate y te seguirán.`;
/** Con menos de esta parte de la tropa recomendada no se explica cómo entrar: se dice que no alcanza. */
export const BASTA = 0.6;
export const consejoPocos = (nombre: string, van: number, hacen: number) => `${nombre} está bien defendida: llevas ${van} ${van === 1 ? 'soldado' : 'soldados'} y harían falta unos ${hacen}. Vuelve con más tropa.`;
