/** v0.99.262 (petición del usuario, PLAN Z2 «después»): FAUNA MARINA y BESTIAS MARINAS.
 *  - Fauna: bancos de peces, delfines, tortugas, focas (en la costa), ballenas y tiburones nadan por todos los mares.
 *    Algunas se cazan con el barco (E): tortugas, focas y ballenas dan comida y oro.
 *  - Bestias marinas (solo en el Poniente): serpiente marina y kraken joven. Se CAZAN (gran botín) o se DOMAN si tienes
 *    sitio en el Criadero: cada bestia domada tira de tu barco (+10 % de velocidad, hasta 3). Los tiburones y las bestias
 *    salvajes muerden al Rey si navega muy cerca (nunca lo matan).
 *  Todo es determinista por zonas (igual para todos); lo cazado reaparece a los 10 minutos. */
export type Especie = 'peces' | 'delfin' | 'tortuga' | 'foca' | 'ballena' | 'tiburon' | 'serpiente' | 'kraken';
export interface DefEspecie { nombre: string; cazable: boolean; domable?: boolean; muerde?: number; costa?: boolean; poniente?: boolean; comida: number; oro: number; prob: number }
export const ESPECIES: Record<Especie, DefEspecie> = {
  peces: { nombre: 'Banco de peces', cazable: true, comida: 25, oro: 0, prob: 0.3 },
  delfin: { nombre: 'Delfines', cazable: false, comida: 0, oro: 0, prob: 0.14 },
  tortuga: { nombre: 'Tortuga marina', cazable: true, comida: 40, oro: 15, prob: 0.12 },
  foca: { nombre: 'Focas', cazable: true, costa: true, comida: 35, oro: 20, prob: 0.12 },
  ballena: { nombre: 'Ballena', cazable: true, comida: 150, oro: 120, prob: 0.08 },
  tiburon: { nombre: 'Tiburón', cazable: true, muerde: 6, comida: 30, oro: 40, prob: 0.12 },
  serpiente: { nombre: 'Serpiente marina', cazable: true, domable: true, muerde: 10, poniente: true, comida: 60, oro: 300, prob: 0.06 },
  kraken: { nombre: 'Kraken joven', cazable: true, domable: true, muerde: 12, poniente: true, comida: 80, oro: 450, prob: 0.06 },
};
export const ORDEN = Object.keys(ESPECIES) as Especie[];
export const CELDA = 48, REAPARECE = 600, RADIO_E = 5, RADIO_MORDISCO = 3, MAX_DOMADAS = 3, PROB_DOMAR = 0.45;
const hs = (i: number, j: number, s: number) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
export interface Animal { clave: string; especie: Especie; x: number; y: number; ax: number; ay: number }
/** El animal de una celda (o null). `tipo` dice si una casilla es mar ('mar' | 'costa' | null). */
export function animalDe(i: number, j: number, tipo: (x: number, y: number) => 'mar' | 'costa' | null): Animal | null {
  if (hs(i, j, 501) > 0.55) return null;
  const ax = i * CELDA + Math.floor(hs(i, j, 502) * CELDA), ay = j * CELDA + Math.floor(hs(i, j, 503) * CELDA), t = tipo(ax, ay);
  if (!t) return null;
  const pon = ax < 0, r = hs(i, j, 504); let acc = 0;
  const lista = ORDEN.filter((e) => (!ESPECIES[e].poniente || pon) && (!ESPECIES[e].costa || t === 'costa'));
  const total = lista.reduce((s, e) => s + ESPECIES[e].prob, 0);
  for (const e of lista) { acc += ESPECIES[e].prob / total; if (r < acc) return { clave: `fm:${i},${j}`, especie: e, x: ax, y: ay, ax, ay }; }
  return null;
}
/** Posición del animal en el instante t (da vueltas alrededor de su sitio). */
export function mover(a: Animal, t: number) {
  const f = hs(a.ax, a.ay, 7) * 6, rad = a.especie === 'foca' ? 1.5 : a.especie === 'ballena' ? 14 : 8;
  a.x = a.ax + Math.cos(t / 9 + f) * rad; a.y = a.ay + Math.sin(t / 13 + f) * rad * 0.7;
}
export interface EstadoFauna { cazados: Record<string, number>; domadas: Especie[] }
export const nuevo = (): EstadoFauna => ({ cazados: {}, domadas: [] });
export function normalizar(x?: Partial<EstadoFauna> | null): EstadoFauna { const e = { ...nuevo(), ...(x ?? {}) }; e.cazados = e.cazados ?? {}; e.domadas = e.domadas ?? []; return e; }
export const libre = (e: EstadoFauna, clave: string, ahora: number) => (e.cazados[clave] ?? 0) <= ahora;
export function cazar(e: EstadoFauna, a: Animal, ahora: number, era: number): { comida: number; oro: number } | null {
  const d = ESPECIES[a.especie]; if (!d.cazable || !libre(e, a.clave, ahora)) return null;
  e.cazados[a.clave] = ahora + REAPARECE;
  return { comida: Math.round(d.comida * (1 + 0.25 * (era - 1))), oro: d.oro };
}
export function motivoNoDomar(e: EstadoFauna, a: Animal, hayPlaza: boolean): string | null {
  if (!ESPECIES[a.especie].domable) return 'Este animal no se doma.';
  if (e.domadas.length >= MAX_DOMADAS) return `Ya tienes ${MAX_DOMADAS} bestias marinas tirando del barco.`;
  if (!hayPlaza) return 'No queda sitio en tu Criadero de reptiles.';
  return null;
}
/** Intento de doma: si sale bien, la bestia se une a ti; si no, huye herida (y reaparece más tarde). */
export function domar(e: EstadoFauna, a: Animal, ahora: number, r: () => number): boolean {
  e.cazados[a.clave] = ahora + REAPARECE;
  if (r() >= PROB_DOMAR) return false;
  e.domadas.push(a.especie); return true;
}
export const velBarco = (e: EstadoFauna) => 1 + 0.1 * Math.min(MAX_DOMADAS, e.domadas.length);
