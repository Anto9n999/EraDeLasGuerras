// HOGARES (pedido del usuario): cada casa es para 2 adultos y 2 niños por planta. Los niños nacen en las casas, no trabajan y,
// al hacerse mayores, necesitan casa propia: hasta que la tienen siguen con sus padres y la ciudad pide más casas.
// Todas las viviendas siguen la misma regla: la mitad de las plazas son de adultos y la mitad de niños. Las mejores tienen más.
// `eco.ninos` sin definir = simulaciones y pruebas sin niños (todos son adultos). Lógica pura.

export interface ConHogares {
  poblacion: number;
  /** niños que hay entre los vecinos (los demás son adultos) */ ninos?: number;
  /** parte del próximo niño que se hace mayor, y segundos que llevan esperando los que no tienen casa */ madura?: number; espera?: number;
  /** partidas de antes: plazas que se perdonan mientras la ciudad se adapta, y segundos que quedan */ adapta?: { n: number; t: number };
}
/** segundos que tarda un niño en hacerse mayor (15 años de 120 s) */
export const CRECER = 1800;
/** niños por adulto que nacen mientras haya sitio para adultos nuevos */
export const POR_ADULTO = 0.75;
/** segundos de adaptación de una partida de antes (dos horas de juego) */
export const ADAPTA_S = 7200;
/** de cada vecino nuevo, cuántos niños pueden hacerse mayores: en una ciudad grande, si crecieran todos a la vez, solo quedarían adultos sin casa */
export const MADURAN = 0.6;
/** cada cuánto se va uno de los mayores sin casa cuando ya son demasiados */
export const SE_VA_S = 240;

export const plazas = (viv: number) => ({ adultos: Math.ceil(viv / 2), ninos: Math.floor(viv / 2) });
export const ninos = (e: ConHogares) => Math.min(e.ninos ?? 0, Math.max(0, Math.floor(e.poblacion) - 1));
export const adultos = (e: ConHogares) => Math.floor(e.poblacion) - ninos(e);
/** hijos ya mayores que siguen en casa de sus padres porque no hay casa libre (los que duermen fuera se cuentan aparte) */
export const sinCasaPropia = (e: ConHogares, viv: number) => (e.ninos === undefined || e.adapta ? 0 : Math.max(0, adultos(e) - plazas(viv).adultos - Math.max(0, Math.floor(e.poblacion) - viv)));
/** cuántos mayores aguantan en casa de sus padres antes de empezar a marcharse */
export const aguantan = (viv: number) => Math.max(2, Math.ceil(plazas(viv).adultos * 0.2));
/** el próximo vecino, ¿nace o llega de fuera? */
export function naceNino(e: ConHogares, viv: number): boolean {
  if (e.ninos === undefined) return false; const p = plazas(viv), n = ninos(e), a = adultos(e);
  return a >= 2 && n < p.ninos && (n < a * POR_ADULTO || a >= p.adultos);
}
/** Se va un vecino por hambre: si hay muchos niños por adulto, se va uno de ellos con su familia (si solo se fueran adultos, nadie trabajaría el campo). */
export function seMarcha(e: ConHogares) { if (e.ninos !== undefined && ninos(e) > adultos(e) * POR_ADULTO) e.ninos = ninos(e) - 1; }
/** Pasa el tiempo: los niños crecen y, si hay demasiados mayores sin casa, alguno se va. `llegada`: segundos entre un vecino nuevo y el siguiente. Devuelve lo que ha pasado. */
export function crecer(e: ConHogares, viv: number, dt: number, llegada = 0): ('mayor' | 'se-va')[] {
  const out: ('mayor' | 'se-va')[] = []; if (e.ninos === undefined) return out;
  if (e.adapta) { e.adapta.t -= dt; if (e.adapta.t <= 0) delete e.adapta; }
  e.ninos = ninos(e); e.madura = (e.madura ?? 0) + dt * Math.min(e.ninos / CRECER, llegada ? MADURAN / llegada : Infinity);
  while (e.madura >= 1 && e.ninos > 0) { e.madura--; e.ninos--; if (sinCasaPropia(e, viv) > 0) out.push('mayor'); }
  if (sinCasaPropia(e, viv) > aguantan(viv)) { e.espera = (e.espera ?? 0) + dt; if (e.espera >= SE_VA_S) { e.espera = 0; e.poblacion--; out.push('se-va'); } } else e.espera = 0;
  return out;
}
/** plazas que se perdonan ahora mismo a una partida de antes: todas la primera hora; la segunda, van bajando hasta cero */
export const perdon = (e: ConHogares) => (e.adapta ? Math.ceil(e.adapta.n * Math.min(1, (2 * Math.max(0, e.adapta.t)) / ADAPTA_S)) : 0);
/** Partidas de antes: parte de los vecinos pasan a ser niños y las plazas que pierden las casas se perdonan durante la adaptación. */
export function adoptar(e: ConHogares, plazasPerdidas: number): boolean {
  if (e.ninos !== undefined) return false;
  e.ninos = Math.floor(e.poblacion * 0.35); if (plazasPerdidas > 0) e.adapta = { n: plazasPerdidas, t: ADAPTA_S };
  return true;
}
/** «2 adultos y 2 niños» */
export const texto = (viv: number) => { const p = plazas(viv); return `${p.adultos} adultos y ${p.ninos} niños`; };
