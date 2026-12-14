/** v0.86: GREMIOS Y CAPITAL DE ALIANZA. El líder elige la especialidad (gremio) de su alianza y todos sus miembros
 *  reciben el bono. También elige una ciudad como capital: cuantos más miembros, más defensa tiene.
 *  Lo guarda el servidor (era_alianzas.gremio / capital); main.ts pone `Economia.gremio` y los efectos están aquí. */
export type Gremio = 'mercaderes' | 'constructores' | 'herreros' | 'granjeros' | 'exploradores';
export const GREMIOS: Record<Gremio, { nombre: string; icono: string; desc: string }> = {
  mercaderes: { nombre: 'Gremio de mercaderes', icono: '⚖', desc: 'Vendéis en el mercado un 10 % más caro.' },
  constructores: { nombre: 'Gremio de constructores', icono: '🧱', desc: 'Las obras avanzan un 15 % más rápido.' },
  herreros: { nombre: 'Gremio de herreros', icono: '⚒', desc: '+8 % de ataque para tropas y torres.' },
  granjeros: { nombre: 'Gremio de granjeros', icono: '🌾', desc: '+12 % de comida.' },
  exploradores: { nombre: 'Gremio de exploradores', icono: '🧭', desc: 'El Rey camina un 10 % más rápido.' },
};
export const LISTA_GREMIOS = Object.keys(GREMIOS) as Gremio[];
export const esGremio = (g: unknown): g is Gremio => typeof g === 'string' && g in GREMIOS;
type ConGremio = { gremio?: string | null };
export const ventaExtra = (e: ConGremio) => (e.gremio === 'mercaderes' ? 0.1 : 0);
export const ritmoObras = (e: ConGremio) => (e.gremio === 'constructores' ? 1.15 : 1);
export const ataqueExtra = (e: ConGremio) => (e.gremio === 'herreros' ? 0.08 : 0);
export const comidaExtra = (e: ConGremio) => (e.gremio === 'granjeros' ? 0.12 : 0);
export const velocidadRey = (e: ConGremio) => (e.gremio === 'exploradores' ? 1.1 : 1);
/** Defensa extra de la capital de la alianza: 12 por miembro (máximo 150). */
export const defensaCapital = (miembros: number) => Math.min(150, 12 * Math.max(0, miembros));
