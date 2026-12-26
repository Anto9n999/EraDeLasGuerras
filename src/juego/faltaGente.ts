// U010: siempre que algo pida gente se dice CUÁNTA falta, y con las mismas palabras en todos los avisos, carteles y menús.
/** gente que falta para llegar a `pide` */
export const cuantos = (pide: number, hay: number) => Math.max(0, Math.ceil(pide) - Math.floor(hay));
/** «te faltan 12» o «te falta 1» (vacío si ya llega) */
export const teFaltan = (pide: number, hay: number) => { const n = cuantos(pide, hay); return !n ? '' : n === 1 ? 'te falta 1' : `te faltan ${n}`; };
/** «40 habitantes (te faltan 12)» */
export const conFalta = (pide: number, hay: number | undefined, que = 'habitantes') => { const t = hay === undefined ? '' : teFaltan(pide, hay); return `${pide} ${que}${t ? ` (${t})` : ''}`; };
/** para quien no puede mirar el Árbol del Saber sin dar vueltas (economia.ts): con cuántos habitantes se abre un edificio, y en qué era */
export const hitos: { de?: (tipo: string) => { pob: number; era: number } | undefined } = {};
