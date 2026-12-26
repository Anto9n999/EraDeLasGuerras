/** v0.99.508: EL SALÓN DEL TRONO, DENTRO DEL CASTILLO EN 3D (pedido del usuario: «no está en 3D, y debería ser una parte propia del castillo donde está la
 *  cama y todo eso»). El mismo plano que ya se decoraba (juego/salonRey.ts) se monta al fondo del castillo: el salón y las alas que haya abierto el nivel.
 *  Así los adornos guardados siguen en su sitio y las historias, que usan el plano de siempre, ven lo mismo. Funciones puras. */
import * as EC from './escenasCastillo';
import * as SR from './salonRey';
import * as DCO from './decoracion';
import * as AD from './adornosCastillo';

export type IdZona = 'trono' | SR.Ala;
/** trozo del plano de siempre (casillas de suelo x0..x1, y0..y1) y cuánto se corre para caer en su sitio del castillo */
export interface Zona { id: IdZona; x0: number; y0: number; x1: number; y1: number; dx: number; dy: number }
const RECT: Record<IdZona, [number, number, number, number]> = { trono: [7, 1, 19, 13], galeria: [-12, 2, -2, 12], banquetes: [28, 2, 38, 12], jardin: [-12, 15, -2, 28], tesoro: [28, 15, 38, 28] };
export const NOMBRE_ZONA: Record<IdZona, string> = { trono: 'Salón del trono', galeria: SR.ALAS.galeria.nombre, banquetes: SR.ALAS.banquetes.nombre, jardin: SR.ALAS.jardin.nombre, tesoro: SR.ALAS.tesoro.nombre };
/** Las zonas abiertas con ese nivel, con el salón centrado en la columna `cx` y su muro del sur en la fila `sur`. La galería y el banquete, a los lados; el jardín y el tesoro, detrás. */
export function zonas(nivel: number, cx: number, sur: number): Zona[] {
  const dx = cx - 13, dy = sur - 14, alas = SR.alasDe(nivel), D: Record<IdZona, [number, number]> = { trono: [dx, dy], galeria: [dx + 7, dy], banquetes: [dx - 7, dy], jardin: [dx + 7, dy - 28], tesoro: [dx - 7, dy - 28] };
  return (['trono', ...alas] as IdZona[]).map((id) => { const [x0, y0, x1, y1] = RECT[id]; return { id, x0, y0, x1, y1, dx: D[id][0], dy: D[id][1] }; });
}
/** sitio que necesita a la izquierda del centro y por encima del muro del sur */
export const mide = (nivel: number) => { const a = SR.alasDe(nivel); return { lado: a.length ? 18 : 6, alto: a.includes('jardin') ? 27 : 13 }; };
/** la casilla del plano de siempre que hay en (x, y) del castillo, contando el muro del norte de cada zona (ahí se cuelgan los cuadros) */
export function aPlano(z: Zona[], x: number, y: number): { x: number; y: number; zona: IdZona } | null {
  for (const q of z) { const a = x - q.dx, b = y - q.dy; if (a >= q.x0 && a <= q.x1 && b >= q.y0 - 1 && b <= q.y1) return { x: a, y: b, zona: q.id }; } return null;
}
export const zonaDe = (z: Zona[], p: { x: number; y: number }) => z.find((q) => p.x >= q.x0 && p.x <= q.x1 && p.y >= q.y0 - 1 && p.y <= q.y1) ?? null;
/** Los adornos puestos en salas que el castillo ya no tiene (la biblioteca y la armería de antes) o en un hueco de paso. */
export const sinSitio = (piezas: readonly DCO.Pieza[], z: Zona[]) => piezas.filter((p) => { const q = zonaDe(z, p); return !q || (DCO.colocacion(p.id) === 'pared' ? HUECOS.some(([a, b]) => a === p.x && b === p.y) : p.y < q.y0); });
/** casillas de muro (plano de siempre) por las que se pasa del ala de delante a la de detrás */
export const HUECOS: [number, number][] = [[-7, 1], [31, 1]];

/** modelo y colores de cada pieza */
const GANADOS: Record<DCO.IdMueble, [string, string?, string?]> = {
  maceta: ['planta'], alfombra: ['ad_alfombra_rica', '#a01c1c', '#f0c040'], librero: ['estante'], armadura: ['ad_armadura_pie', '#a8b0bc', '#a82a2a'], trofeo_bestia: ['ad_poste_bestia', '#8a5a2a', '#e8dcb8'], cabeza_jefe: ['ad_cabeza_jefe'], cofre: ['ad_cofre_deco', '#8a5a22', '#f0c040'],
  cuadro_reina: ['ad_busto', '#e8d0b8', '#c8a040'], estatua: ['estatua'], fuente: ['ad_fuente_salon'], reloj: ['ad_reloj'], organo: ['ad_organo'], barco: ['ad_recuerdo', '#6a4022', '#f2ecd8'], cabeza_dragon: ['ad_craneo_dragon'], globo: ['ad_globo', '#3a6ac8', '#3a8a3a'], colmillo_mamut: ['ad_colmillos'] };
const LUCES = new Set(['candelabro', 'farol_pie', 'brasero_deco', 'candil_pared']);
export const daLuz = (id: string) => LUCES.has(AD.ADORNO[id]?.fam.id ?? '');
export function modelo(id: string): { m: string; t?: [string, string, string] } {
  const a = AD.ADORNO[id]; if (a) return { m: 'ad_' + a.fam.id, t: [a.c1, a.c2, daLuz(id) ? a.c2 : '#f0c040'] };
  const [m, c, r] = GANADOS[id as DCO.IdMueble]; return c && r ? { m, t: [c, r, '#f0c040'] } : { m };
}
export const planta = (nivel: number) => SR.plantaSalon(nivel);
/** qué hay de obra en una casilla del plano de siempre */
export const casilla = (pl: EC.Planta, x: number, y: number) => { const X = x + (pl.ox ?? 0), Y = y + (pl.oy ?? 0); return X < 0 || Y < 0 || X >= pl.w || Y >= pl.h ? EC.MURO : pl.t[Y * pl.w + X]; };
/** sitios donde están las esposas que se quedan en casa: los de las historias, que nunca se tapan */
export const SITIOS_DAMA = (['izq', 'der', 'izq2', 'der2', 'g3', 'g4', 'g1', 'g2'] as const).map((k) => EC.PUNTOS[k]);
