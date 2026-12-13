/** v1.4: todo hay que descubrirlo. Aquí vive la lógica pura (rareza y registro de lo descubierto). */
export type Descubierto = Record<string, 1>;
export const RAREZAS = ['Común', 'Poco común', 'Raro', 'Muy raro', 'Legendario'] as const;
export type Rareza = (typeof RAREZAS)[number];
/** Cuanto menor es el «peso» de aparición, más raro es. */
export function rarezaDe(peso: number): Rareza {
  if (peso >= 6) return 'Común';
  if (peso >= 3) return 'Poco común';
  if (peso >= 1.5) return 'Raro';
  if (peso >= 0.6) return 'Muy raro';
  return 'Legendario';
}
export const COLOR_RAREZA: Record<Rareza, string> = { 'Común': '#cfd8c8', 'Poco común': '#7fd07f', 'Raro': '#6aa8ff', 'Muy raro': '#c47aff', 'Legendario': '#ffb830' };
/** Distancia (casillas) a la que el Rey «ve» algo y lo descubre. */
export const DIST_VISTA = 9;
export const sabe = (d: Descubierto, clave: string) => d[clave] === 1;
/** Marca como descubierto. Devuelve true si es nuevo. */
export function descubrir(d: Descubierto, clave: string): boolean { if (d[clave]) return false; d[clave] = 1; return true; }
export const claveFauna = (id: string) => 'f:' + id;
export const clavePlanta = (id: string) => 'p:' + id;
export const claveBestia = (id: string) => 'b:' + id;
export const claveImperio = (id: string) => 'i:' + id;
/** Texto del cartel al pasar el cursor. */
export function cartel(nombre: string, rareza: Rareza, conocido: boolean, desc: string) {
  if (!conocido) return { titulo: '❓ Desconocido', sub: 'Acércate con el Rey para descubrirlo.', color: '#aaa' };
  return { titulo: nombre, sub: `${rareza} — ${desc}`, color: COLOR_RAREZA[rareza] };
}
