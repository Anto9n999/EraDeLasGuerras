/** v0.99.495 (H018, regla del usuario): TREGUA DE HISTORIA. Los ataques empiezan aunque el Rey no esté en casa, menos mientras
 *  está lejos por el capítulo de una historia o de la aventura que sigue (H041: el mismo tiempo para todas). Para que no se abuse: congela el reloj de la horda (no lo reinicia), no para
 *  una horda ya anunciada, tiene un tope que solo se recarga al completar un capítulo NUEVO, y quieto no vale. */
/** Casillas más allá de la ciudad: empieza a las 250 y acaba a las 200 (así no parpadea en el borde). v0.99.504 (H088): era a 60, y picar en la cueva de al lado
 *  gastaba la tregua del viaje y paraba las hordas. El capítulo lejano más cercano está a miles (lo comprueba la prueba); 200 casillas se corren en un minuto, y la horda parada siempre tiene más de dos. */
export const SALE = 250, VUELVE = 200;
/** 40 min por capítulo: la capital más lejana está a unas 32.000 casillas, 38 min en el barco más rápido (a pie, 2 h) */
export const TOPE = 2400;
export const QUIETO = 180, MINIMO = 120, AVISO_FIN = 120;

/** v0.99.527 (H094): la tregua solo cuenta yendo de verdad al capítulo: sin acercarse `PASO` casillas más que antes,
 *  a los `MARGEN` segundos la horda vuelve a contar (da para rodear un monte o pararse en un cofre: a pie y por el mejor camino, casi todas las rutas a las capitales y por los túneles
 *  tardan menos de 160 s en volver a acercarse; con 120 se cortaban muchas). A menos de `ZONA` del sitio cuenta siempre. */
export const PASO = 40, MARGEN = 180, ZONA = 400;
/** ya apartado: hay que acercarse esto de golpe para que vuelva, y con cuánto margen: ir y venir por una mazmorra no la enciende */
export const VUELTA = 150, FIA = 60;
export interface Tregua {
  /** segundos gastados desde el último capítulo nuevo (de cualquier historia o aventura: cambiar de una a otra no recarga ni suma) */ g: number;
  /** capítulos completados alguna vez en cada historia: reiniciarla no los borra */ hechos: Record<string, number>;
  lejos: boolean; /** segundos que lleva el Rey sin moverse ni pelear, y dónde */ quieto: number; x: number; y: number;
  /** ya se explicó qué es · ya se avisó de que se acaba */ vista?: boolean; fin?: boolean; /** v0.99.499 (H052): salió por un capítulo lejano y aún no ha vuelto a casa */ vuelta?: boolean;
  /** H094: lo más cerca que ha estado de cada sitio en este viaje · segundos sin acercarse · llegó al sitio (la vuelta a casa también cuenta) */ mejor?: Record<string, number>; desvio?: number; llego?: boolean;
}
export const nueva = (): Tregua => ({ g: 0, hechos: {}, lejos: false, quieto: 0, x: 0, y: 0 });
export function normalizar(t?: Partial<Tregua>): Tregua {
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  return { g: Math.max(0, Math.min(TOPE, n(t?.g))), hechos: Object.fromEntries(Object.entries(t?.hechos ?? {}).map(([k, v]) => [k, n(v)])), lejos: !!t?.lejos, quieto: n(t?.quieto), x: n(t?.x), y: n(t?.y), ...(t?.vista ? { vista: true } : {}), ...(t?.fin ? { fin: true } : {}), ...(t?.vuelta ? { vuelta: true } : {}),
    ...(t?.desvio ? { desvio: Math.max(0, Math.min(MARGEN, n(t.desvio))) } : {}), ...(t?.llego || (t?.vuelta && !t.mejor) ? { llego: true } : {}), ...(t?.mejor && typeof t.mejor === 'object' ? { mejor: Object.fromEntries(Object.entries(t.mejor).map(([k, v]) => [k, n(v)])) } : {}) };
}
export interface Horda { proxima: number; oleada: number; prep?: unknown; avisada?: number; atraso?: number; ultTam?: number }
/** ya se ha dicho que viene (o está a punto): esa no la para nadie */
export const anunciada = (h: Horda) => h.proxima <= MINIMO || !!h.prep || h.avisada === h.oleada + 1;
export interface Ctx {
  /** capítulos completados de cada historia, ahora mismo */ hechos: Record<string, number>;
  /** hay historia activa y su capítulo se juega lejos (o es el asalto que sigue a uno lejano) */ capituloLejos: boolean; /** ese asalto está esperando */ asaltoEspera: boolean;
  x: number; y: number; /** del Rey al centro de la ciudad */ dist: number; radio: number; pelea: boolean; horda: Horda; /** hay una horda atacando */ atacan: boolean; /** v0.99.499 (H053): el capítulo pide montar guardia y la cuenta avanza: eso no es estar quieto */ guardia?: boolean;
  /** H094: los sitios del capítulo: a cuánto está el Rey, a cuánto la ciudad, y a menos de cuánto ya es estar allí. Vacío: solo queda volver a casa. Sin poner: se juega en cualquier parte y no se mira */ metas?: Meta[];
}
export interface Meta { k: string; d: number; base: number; zona?: number }
/** H094: ¿va hacia el capítulo, está en él o vuelve de él? */
export function vaDeVerdad(t: Tregua, c: Ctx, dt: number): boolean {
  if (!c.metas) return true;
  if (!t.lejos) { t.mejor = Object.fromEntries(c.metas.map((m) => [m.k, m.base])); t.desvio = 0; t.llego = undefined; return false; }
  const mejor = (t.mejor ??= {}); if (c.metas.some((m) => m.d <= (m.zona ?? ZONA))) { t.llego = true; t.desvio = 0; mejor.casa = c.dist; return true; }
  const fuera = (t.desvio ?? 0) >= MARGEN; let acerca = false;
  for (const { k, d } of [...c.metas, ...(t.llego || !c.metas.length ? [{ k: 'casa', d: c.dist }] : [])]) {
    const m = (mejor[k] ??= d); if (d <= m - (fuera ? VUELTA : PASO)) { mejor[k] = d; acerca = true; } else if (fuera && d > m) mejor[k] = d;
  }
  t.desvio = acerca ? (fuera ? MARGEN - FIA : 0) : Math.min(MARGEN, (t.desvio ?? 0) + dt);
  return t.desvio < MARGEN;
}
export interface Estado { /** el asalto de historia espera */ derecho: boolean; /** el reloj de la horda está parado */ congela: boolean; quieto: boolean; /** H094: lejos por la historia, pero no va hacia ella: la horda cuenta */ desviado?: boolean; aviso?: string; /** el aviso es de peligro */ mal?: boolean }
export const NADA: Estado = { derecho: false, congela: false, quieto: false };
export function tick(t: Tregua, c: Ctx, dt: number): Estado {
  for (const [id, n] of Object.entries(c.hechos)) {
    if (t.hechos[id] !== undefined && n > t.hechos[id]) { t.g = 0; t.fin = undefined; t.desvio = 0; if (t.lejos) t.llego = true; }
    t.hechos[id] = Math.max(t.hechos[id] ?? 0, n);
  }
  const antes = (t.desvio ?? 0) >= MARGEN, fuera = t.lejos, viaje = t.g < TOPE && (c.capituloLejos || !!t.vuelta); t.lejos = c.dist > c.radio + (t.lejos ? VUELVE : SALE);
  // H052: la vuelta a casa sigue siendo parte del viaje, aunque el capítulo siguiente sea en la ciudad o la historia se haya acabado (el tope no cambia)
  if (!t.lejos) t.vuelta = undefined; else if (c.capituloLejos) t.vuelta = true;
  if (c.pelea || c.guardia || Math.hypot(c.x - t.x, c.y - t.y) > 3) { t.quieto = 0; t.x = c.x; t.y = c.y; } else t.quieto = Math.min(QUIETO, t.quieto + dt);
  const va = vaDeVerdad(t, c, dt);
  const lejosPor = (c.capituloLejos || !!t.vuelta) && t.lejos && t.g < TOPE, desviado = lejosPor && !va, podria = lejosPor && va, quieto = podria && t.quieto >= QUIETO, derecho = podria && !quieto, congela = derecho && !c.atacan && !anunciada(c.horda);
  if (fuera && !t.lejos && viaje && !antes && !c.atacan) { // H088: al volver, la cuenta sigue: se dice, y cuánto queda
    const s = c.horda.proxima, falta = s < 90 ? `${Math.max(0, Math.round(s / 5) * 5)} s` : `${Math.floor(s / 60)} min`;
    return { derecho, congela, quieto, mal: true, aviso: `El Rey ya está cerca de casa y la tregua se para: la próxima horda llega en ${falta}.${c.asaltoEspera ? ' Y el ataque de la historia, en unos 2 min.' : ''}` };
  }
  if (!derecho || (!congela && !c.asaltoEspera)) return { derecho, congela, quieto, desviado };
  t.g = Math.min(TOPE, t.g + dt);
  if (!t.fin && t.g >= TOPE - AVISO_FIN) { t.fin = true; return { derecho, congela, quieto, aviso: 'La tregua se acaba en 2 min: tu ciudad vuelve a estar en peligro.' }; }
  if (!t.vista) { t.vista = true; return { derecho, congela, quieto, aviso: `Tregua de historia: mientras el Rey vaya a una historia o una aventura lejana, o esté en ella, las hordas esperan. Si se va a otra cosa, siguen. Dura ${TOPE / 60} min por capítulo y no para a las que ya vienen.` }; }
  return { derecho, congela, quieto };
}
export const queda = (t: Tregua) => Math.max(0, TOPE - t.g);
/** La horda parada no sale más floja: por cada hueco entero que habría pasado, la siguiente cuenta como una más. Las grandes no se saltan. */
export function ponerAlDia(h: Horda, dt: number, entre: number, grande: (oleada: number) => boolean, tope: (ultima: number | undefined) => number): void {
  if (dt) h.atraso = (h.atraso ?? 0) + dt;
  if (!h.atraso || h.atraso < entre || h.oleada < 1 || h.prep || h.avisada === h.oleada + 1 || grande(h.oleada + 1)) return;
  h.atraso -= entre; h.oleada++; if (h.ultTam) h.ultTam = tope(h.ultTam);
}
