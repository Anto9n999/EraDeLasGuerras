/** v0.99.513 (U029): LOS MUEBLES DE LA CASA también son del jugador. Los que trae cada sala del castillo se pueden mover, girar y recoger, y los
 *  adornos se ponen en cualquier sala. El salón del trono sigue como siempre: lo usan las historias. Aquí, lo que se guarda y los nombres. Sin DOM. */

/** sitio dentro de una sala: casilla contada desde la esquina de la sala; `r`: cuartos de vuelta (lo de pared, el muro en el que cuelga) */
export interface Sitio { s: string; x: number; y: number; r: number }
export interface Puesta extends Sitio { id: string }
/** `mov`: muebles de la casa cambiados de sitio; `fuera`: los recogidos; `piezas`: adornos puestos en las salas */
export interface CasaDeco { mov: Record<string, Sitio>; fuera: string[]; piezas: Puesta[] }
export const nueva = (): CasaDeco => ({ mov: {}, fuera: [], piezas: [] });
/** de quién es una clave: «alcoba:cama:0» → cama */
export const tipoDe = (k: string) => k.split(':')[1] ?? '';
/** lo que cambia de aspecto con la era se guarda con un solo nombre */
const ALIAS: Record<string, string> = { brasero: 'luz', farol: 'luz', lampara: 'luz', caldera: 'maquina', altar: 'maquina' };
export const comun = (m: string) => ALIAS[m] ?? m;
export const NOMBRES: Record<string, string> = {
  cama: 'Cama real', mesilla: 'Mesilla', armario: 'Armario', chimenea: 'Chimenea', alfombra: 'Alfombra', baul: 'Baúl', silla: 'Silla', sillas: 'Par de sillas', planta: 'Planta', barriles: 'Barriles', fogon: 'Fogón', alacena: 'Alacena', mesaq: 'Mesa de la cocina',
  armero: 'Armero', maniqui: 'Maniquí con armadura', yunque: 'Yunque', cofre: 'Cofre', estatua: 'Estatua', oro: 'Montón de oro', vitrina: 'Vitrina', estante: 'Estantería', globo: 'Globo del mundo', escritorio: 'Escritorio', pizarra: 'Pizarra', engranaje: 'Engranajes', maquina: 'Máquina de los sabios', telescopio: 'Telescopio',
  mesa: 'Mesa larga', columna: 'Columna', luz: 'Luz de pie', estandarte: 'Estandarte', ad_arriate: 'Arriate con flores', tira: 'Alfombra larga', tapiz: 'Tapiz', cuadro: 'Cuadro', aplique: 'Luz de pared',
};
export const DE_PARED = new Set(['tapiz', 'cuadro', 'aplique']), DE_SUELO = new Set(['alfombra', 'tira']);
export type Colocacion = 'suelo' | 'pared' | 'plano';
export const comoVa = (tipo: string): Colocacion => (DE_PARED.has(tipo) ? 'pared' : DE_SUELO.has(tipo) ? 'plano' : 'suelo');
/** lo que alumbra */
export const LUZ: Record<string, number> = { chimenea: 0.9, fogon: 0.9, escritorio: 0.6, brasero: 0.8, farol: 0.8, lampara: 0.8, aplique: 0 };
/** muebles con los que se hace algo: al recogerlos se avisa */
export const SIRVE: Record<string, string> = { 'alcoba:cama:0': 'descansar', 'cocina:mesaq:0': 'comer algo', 'armeria:armero:1': 'cambiarte de equipo', 'biblioteca:estante:2': 'consultar los libros' };

const bien = (q: unknown): q is Sitio => { const p = q as Sitio; return !!p && typeof p.s === 'string' && Number.isInteger(p.x) && Number.isInteger(p.y); };
const limpio = (p: Sitio): Sitio => ({ s: p.s, x: p.x, y: p.y, r: ((Math.floor(Number(p.r) || 0) % 4) + 4) % 4 });
export function normalizar(x: Partial<CasaDeco> | null | undefined, existe: (id: string) => boolean): CasaDeco {
  const c = nueva(); for (const [k, p] of Object.entries(x?.mov ?? {})) if (NOMBRES[tipoDe(k)] && bien(p)) c.mov[k] = limpio(p);
  c.fuera = [...new Set((Array.isArray(x?.fuera) ? x!.fuera! : []).filter((k) => typeof k === 'string' && NOMBRES[tipoDe(k)] && !c.mov[k]))];
  c.piezas = (Array.isArray(x?.piezas) ? x!.piezas! : []).filter((p) => bien(p) && existe(p.id)).map((p) => ({ id: p.id, ...limpio(p) })); return c;
}
/** muebles recogidos, por tipo */
export function enBaul(c: CasaDeco): Record<string, number> { const r: Record<string, number> = {}; for (const k of c.fuera) r[tipoDe(k)] = (r[tipoDe(k)] ?? 0) + 1; return r; }
