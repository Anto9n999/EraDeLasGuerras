// v0.99.47: «Partida nueva+». Tras vencer al Rey Saurio se puede refundar el reino en otro sitio del MISMO mundo
// (el mapa aprobado y compartido no cambia). Se empieza de cero la ciudad, pero se hereda el legado: el bestiario
// (hordas, criaturas de la noche, descubrimientos), las medallas ganadas y los logros. A cambio, cada ciclo las hordas
// son más numerosas y más duras, y el legado da un pequeño empujón inicial. Sin DOM.

export interface Legado {
  /** ciclo de la partida actual: 0 = la primera, 1 = primera «nueva+»… */ ciclo: number;
  /** victorias contra el Rey Saurio en ciclos anteriores */ victorias: number;
  /** mejor tiempo de victoria (ms), o 0 */ mejor: number;
  /** nombres de los reinos de ciclos anteriores (para la crónica) */ reinos: string[];
}
export const nuevo = (): Legado => ({ ciclo: 0, victorias: 0, mejor: 0, reinos: [] });
export function normalizar(l?: Partial<Legado> | null): Legado {
  const r = { ...nuevo(), ...(l ?? {}) };
  r.ciclo = Math.max(0, Math.min(MAX_CICLO, Math.floor(Number(r.ciclo) || 0)));
  r.victorias = Math.max(0, Math.floor(Number(r.victorias) || 0));
  r.mejor = Math.max(0, Number(r.mejor) || 0);
  r.reinos = Array.isArray(r.reinos) ? r.reinos.filter((x) => typeof x === 'string').slice(-20) : [];
  return r;
}

export const MAX_CICLO = 10;
/** Cuántos enemigos más trae cada horda: +35 % por ciclo. */
export const multHorda = (ciclo: number) => 1 + 0.35 * Math.min(MAX_CICLO, ciclo);
/** Cuánta más vida tienen los enemigos de horda: +20 % por ciclo. */
export const multVidaHorda = (ciclo: number) => 1 + 0.2 * Math.min(MAX_CICLO, ciclo);
/** Empujón inicial del legado: oro y producción (+5 % por ciclo, hasta +25 %). */
export const oroInicial = (ciclo: number) => 250 * Math.min(MAX_CICLO, ciclo);
export const bonoProd = (ciclo: number) => Math.min(0.25, 0.05 * ciclo);

/** Nombre del ciclo para mostrarlo («Partida nueva+», «nueva++», …). */
export const nombreCiclo = (ciclo: number) => (ciclo <= 0 ? 'Primera partida' : `Partida nueva${'+'.repeat(Math.min(5, ciclo))}${ciclo > 5 ? ` (${ciclo})` : ''}`);

/** Solo tras vencer al Rey Saurio. */
export function motivoNo(victoria: number | null): string | null {
  return victoria ? null : 'Primero tienes que vencer al Rey Saurio (coronarte y ganar el asedio final).';
}

/** El legado que hereda la partida siguiente. */
export function siguiente(l: Legado, reino: string, duracionMs: number): Legado {
  return {
    ciclo: Math.min(MAX_CICLO, l.ciclo + 1), victorias: l.victorias + 1,
    mejor: duracionMs > 0 && (!l.mejor || duracionMs < l.mejor) ? duracionMs : l.mejor,
    reinos: [...l.reinos, reino].slice(-20),
  };
}

/** Lo que se guarda en el navegador entre el «borrar partida» y la partida nueva (además del legado en sí). */
export interface Herencia<T = unknown> { legado: Legado; cronica: T; noche: T; descubierto: T; medallasGanadas: string[]; logrosHechos: string[]; anales?: T }
export const CLAVE = 'era-guerras.legado';
