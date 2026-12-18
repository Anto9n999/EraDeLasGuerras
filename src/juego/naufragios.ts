/** v0.99.261 (petición del usuario, PLAN Z2 «después»): MAPAS DE NAUFRAGIO. Llevan a un PECIO hundido en aguas profundas
 *  del Poniente. Allí, con el barco encima, los BUZOS de la Escuela de Capitanes bajan (E) y suben el tesoro tras una
 *  inmersión. Cuanto más al oeste, mejor botín. Los mapas se compran en los puertos libres o los confiesan los presos.
 *  Una tormenta encima del pecio corta la inmersión (los buzos suben con las manos vacías). */
export interface Pecio { id: number; x: number; y: number; nombre: string }
export interface EstadoNaufragios { mapas: Pecio[]; sig: number; buceo: { id: number; t: number } | null; hallados: number }
export const nuevo = (): EstadoNaufragios => ({ mapas: [], sig: 1, buceo: null, hallados: 0 });
export function normalizar(x?: Partial<EstadoNaufragios> | null): EstadoNaufragios { const e = { ...nuevo(), ...(x ?? {}) }; e.mapas = e.mapas ?? []; return e; }
export const MAX_MAPAS = 5, RADIO = 6, PRECIO_MAPA = 250;
/** Segundos de inmersión: menos con mejor Escuela de Capitanes (valor de era 1-5). */
export const duracion = (valorEra: number) => Math.max(8, 26 - 3 * valorEra);
const BARCOS = ['la Gaviota Negra', 'el Galeón de Plata', 'la Doncella del Viento', 'el Mercante de Ámbar', 'la Fragata Perdida', 'el Corsario Rojo', 'la Nao del Rey', 'el Bergantín de Sal'];
/** Crea un mapa a un pecio en agua profunda a 400-1500 casillas de (x0, y0), siempre en el Poniente. */
export function nuevoMapa(e: EstadoNaufragios, x0: number, y0: number, profunda: (x: number, y: number) => boolean, r: () => number, xMin = -16384, alto = 32768): Pecio | null {
  if (e.mapas.length >= MAX_MAPAS) return null;
  for (let k = 0; k < 60; k++) {
    const a = r() * Math.PI * 2, d = 400 + r() * 1100;
    const x = Math.round(Math.max(xMin + 600, Math.min(-600, x0 + Math.cos(a) * d))), y = Math.round(Math.max(600, Math.min(alto - 600, y0 + Math.sin(a) * d)));
    if (!profunda(x, y)) continue;
    const p: Pecio = { id: e.sig++, x, y, nombre: BARCOS[Math.floor(r() * BARCOS.length)] };
    e.mapas.push(p); return p;
  }
  return null;
}
export const cerca = (e: EstadoNaufragios, x: number, y: number) => e.mapas.find((p) => Math.hypot(p.x - x, p.y - y) < RADIO) ?? null;
export const tierPecio = (x: number) => Math.max(1, Math.min(4, 1 + Math.floor(-x / 4096)));
export interface Botin { oro: number; coral: number; pasta: number; saber: boolean; reliquia: boolean }
export function botin(p: Pecio, r: () => number): Botin {
  const t = tierPecio(p.x);
  return { oro: Math.round(250 * t * (0.8 + r() * 0.6)), coral: Math.floor(r() * 3) + t, pasta: r() < 0.3 ? t : 0, saber: r() < 0.5, reliquia: r() < 0.08 * t };
}
export function bucear(e: EstadoNaufragios, id: number, escuela: number): string | null {
  if (escuela <= 0) return 'Hacen falta buzos: construye la Escuela de Capitanes de Navío.';
  if (e.buceo) return 'Los buzos ya están abajo.';
  if (!e.mapas.some((p) => p.id === id)) return 'No tienes ese mapa.';
  e.buceo = { id, t: duracion(escuela) }; return null;
}
/** Avanza la inmersión. Devuelve el pecio terminado (y lo quita de los mapas) o 'tormenta' si se corta. */
export function tick(e: EstadoNaufragios, dt: number, sigueEncima: boolean, tormenta: boolean): Pecio | 'tormenta' | 'lejos' | null {
  if (!e.buceo) return null;
  if (tormenta) { e.buceo = null; return 'tormenta'; }
  if (!sigueEncima) { e.buceo = null; return 'lejos'; }
  if ((e.buceo.t -= dt) > 0) return null;
  const p = e.mapas.find((m) => m.id === e.buceo!.id) ?? null; e.buceo = null;
  if (p) { e.mapas = e.mapas.filter((m) => m !== p); e.hallados++; }
  return p;
}
