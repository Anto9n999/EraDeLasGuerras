/** v0.99.253 (petición del usuario): el CALABOZO. Misiones para secuestrar capitanes piratas del Poniente y sacarles la
 *  verdad con minijuegos de interrogatorio. Lo que confiesan: fragmentos de la Carta de Mareas, mapas que señalan dónde
 *  están los reinos de las Tierras Reinadas (Z3), el paradero de nobles secuestrados y escondites de oro.
 *  Módulo puro: main.ts pinta el panel del Calabozo y el diálogo del interrogatorio. */
import type { IdReino } from './reinos';

export interface Preso { id: number; nombre: string; isla: string; /** 0-2: cuanto más duro, más difícil que hable */ rudeza: number; fallos: number; espera: number; importante?: boolean }
export interface Mision { clave: string; isla: string; x: number; y: number }
export interface Rescate { isla: string; nombre: string; id: import('./noblesCautivos').IdCautivo; x: number; y: number }
export interface EstadoCalabozo { presos: Preso[]; sig: number; mision: Mision | null; mapas: IdReino[]; pistasNobles: number; confesiones: number; /** v0.99.255 */ rescate?: Rescate | null; rescatados?: string[] }
export const nuevo = (): EstadoCalabozo => ({ presos: [], sig: 1, mision: null, mapas: [], pistasNobles: 0, confesiones: 0 });
export function normalizar(x?: Partial<EstadoCalabozo> | null): EstadoCalabozo {
  const e = { ...nuevo(), ...(x ?? {}) };
  e.presos = (e.presos ?? []).filter((p) => p && typeof p.id === 'number');
  e.mapas = [...new Set(e.mapas ?? [])];
  return e;
}
/** Celdas del calabozo según su era (valor de mejorasEra). */
export const capacidad = (valorEra: number) => Math.round(1.5 + valorEra);
export const ESPERA = 120; // segundos entre interrogatorios del mismo preso
export const MAX_FALLOS = 3; // tras 3 interrogatorios sin hablar, lo mandas a galeras
export const BOTIN_MISION = 400;

const NOMBRES = ['Garfio Mendaz', 'Barbagris', 'el Tuerto Salvatierra', 'Ojo de Brea', 'Calavera Ruiz', 'la Marrajo', 'Diente de Oro', 'Mano Negra', 'el Cojo Anclas', 'Pata de Palo Ferrán', 'Sable Rojo', 'la Viuda del Arrecife'];
export function capturar(e: EstadoCalabozo, isla: string, cap: number, r: () => number, importante = false): Preso | null {
  if (e.presos.length >= cap) return null;
  const p: Preso = { id: e.sig++, nombre: NOMBRES[Math.floor(r() * NOMBRES.length)], isla, rudeza: importante ? 0 : Math.floor(r() * 3), fallos: 0, espera: 0, importante };
  e.presos.push(p);
  return p;
}
export function tick(e: EstadoCalabozo, dt: number) { for (const p of e.presos) p.espera = Math.max(0, p.espera - dt); }

// ---------------- minijuegos ----------------
export type Juego = 'aguante' | 'mentira' | 'secuencia';
export const JUEGOS: Record<Juego, { nombre: string; ayuda: string }> = {
  aguante: { nombre: 'Presión justa', ayuda: 'Para la aguja en la franja verde: si aprietas poco se ríe de ti; si te pasas, se desmaya y no dice nada.' },
  mentira: { nombre: '¿Dónde miente?', ayuda: 'Te cuenta tres cosas. Una contradice lo que ya sabes: señala la mentira.' },
  secuencia: { nombre: 'Sus tics', ayuda: 'Cuando miente repite siempre los mismos gestos. Memoriza la serie y repítela.' },
};
export const ORDEN_JUEGOS = Object.keys(JUEGOS) as Juego[];
export interface Aguante { tipo: 'aguante'; desde: number; ancho: number; vel: number }
export interface Mentira { tipo: 'mentira'; frases: string[]; falsa: number; pista: string }
export interface Secuencia { tipo: 'secuencia'; serie: number[] }
export type Reto = Aguante | Mentira | Secuencia;
export const GESTOS = ['Ojo', 'Mano', 'Boca', 'Sudor'];
const HECHOS: [string, string, string][] = [ // [lo que ya sabes, verdad, mentira]
  ['Su barco se llama «La Gaviota Negra».', 'Mi barco es la Gaviota Negra, la más rápida del Poniente.', 'Nunca he tenido barco: soy pescador.'],
  ['Le detuvieron en una guarida pirata.', 'Me cogisteis en la guarida, por un descuido.', 'Me cogisteis paseando por la playa de mi aldea.'],
  ['Lleva un tatuaje de ancla en el brazo.', 'Este ancla me la tatuaron en mi primer abordaje.', 'No llevo ningún tatuaje.'],
  ['Su contramaestre ya ha confesado.', 'Mi contramaestre es un bocazas.', 'No tengo contramaestre, navego solo.'],
  ['En su bolsa había monedas de las Reinadas.', 'Esas monedas son de un saqueo en el Estrecho.', 'Jamás he visto una moneda de las Reinadas.'],
  ['Huele a brea y a pólvora.', 'Llevo media vida cargando cañones.', 'Odio la pólvora, nunca la he tocado.'],
];
export function reto(tipo: Juego, rudeza: number, r: () => number): Reto {
  if (tipo === 'aguante') return { tipo, desde: 0.15 + r() * 0.55, ancho: [0.24, 0.18, 0.13][rudeza] ?? 0.13, vel: 0.9 + rudeza * 0.35 };
  if (tipo === 'secuencia') return { tipo, serie: Array.from({ length: 4 + rudeza }, () => Math.floor(r() * GESTOS.length)) };
  const idx = [...HECHOS.keys()].sort(() => r() - 0.5).slice(0, 3), falsa = Math.floor(r() * 3);
  const h = HECHOS[idx[falsa]];
  return { tipo, falsa, pista: h[0], frases: idx.map((k, i) => (i === falsa ? HECHOS[k][2] : HECHOS[k][1])) };
}
/** ¿Ha acertado? `resp`: posición 0-1 de la aguja / índice de la frase / serie repetida. */
export function acierta(t: Reto, resp: number | number[]): boolean {
  if (t.tipo === 'aguante') return typeof resp === 'number' && resp >= t.desde && resp <= t.desde + t.ancho;
  if (t.tipo === 'mentira') return resp === t.falsa;
  return Array.isArray(resp) && resp.length === t.serie.length && resp.every((v, i) => v === t.serie[i]);
}
/** Posición de la aguja (va y viene) a los `t` segundos. */
export const aguja = (a: Aguante, t: number) => { const f = (t * a.vel) % 2; return f < 1 ? f : 2 - f; };
export const RONDAS = 3;

// ---------------- recompensas ----------------
export type Recompensa = { tipo: 'carta' } | { tipo: 'mapa'; reino: IdReino } | { tipo: 'noble' } | { tipo: 'oro'; oro: number };
/** Lo que confiesa con `aciertos` de 3 (con 2 habla; con 3, dos cosas). `faltaCarta`: fragmentos que te faltan. */
export function confesar(e: EstadoCalabozo, p: Preso, aciertos: number, faltaCarta: number, reinos: IdReino[], r: () => number): Recompensa[] {
  if (aciertos < 2) { p.fallos++; p.espera = ESPERA; return []; }
  const out: Recompensa[] = [], sinMapa = reinos.filter((x) => !e.mapas.includes(x));
  let carta = faltaCarta;
  const n = aciertos >= 3 || p.importante ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const t = r();
    if (carta > 0 && (t < 0.5 || i === 0 && p.importante)) { out.push({ tipo: 'carta' }); carta--; }
    else if (sinMapa.length && t < 0.8) { const m = sinMapa.splice(Math.floor(r() * sinMapa.length), 1)[0]; e.mapas.push(m); out.push({ tipo: 'mapa', reino: m }); }
    else if (t < 0.93) { e.pistasNobles++; out.push({ tipo: 'noble' }); }
    else out.push({ tipo: 'oro', oro: 150 + Math.floor(r() * 250) });
  }
  e.confesiones++;
  e.presos = e.presos.filter((x) => x.id !== p.id); // tras confesar se pide rescate por él
  return out;
}
export const RESCATE = 120;
/** Tras demasiados fallos se le manda a galeras (libera la celda). */
export const aGaleras = (e: EstadoCalabozo, p: Preso) => { if (p.fallos < MAX_FALLOS) return false; e.presos = e.presos.filter((x) => x.id !== p.id); return true; };
