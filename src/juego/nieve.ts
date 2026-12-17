// v0.99.152 — NIEVE Y HIELO DEL NORTE (Z4). En el continente helado todo lo pesado de las zonas de antes (monturas
// grandes, máquinas, carros, tanques…) se hunde en la nieve y va muy despacio; y si pisa el hielo de los fiordos,
// el hielo se rompe y se ahoga congelado en el agua. Los remedios: carreteras y puentes (sobre ellos se va bien),
// infantería ligera, monturas ligeras, animales del norte y los transportes nuevos del norte (que irán llegando),
// y la TROMPAPALA: un animal raro con una trompa en forma de pala que abre una senda en la nieve (20 min).
// Lógica pura (sin DOM).
import { T, BANQUISA } from '../mundo/mundo';
import type { DefU } from './combate';

/** Más al norte de esto, en tierra, es nieve profunda (el continente helado). */
export const Y_NIEVE = -BANQUISA;
/** El hielo de los fiordos y lagos del continente se puede pisar (con cuidado): el de la banquisa abierta, no. */
export const Y_HIELO_FIRME = -(BANQUISA + 600);
export const enNieve = (y: number, t: number) => y < Y_NIEVE && t !== T.MAR_HELADO;
export const hieloPisable = (y: number, t: number) => y < Y_HIELO_FIRME && t === T.MAR_HELADO;

/** Peso en la nieve: local/ligero pasan bien, medio va algo lento, pesado se hunde (y rompe el hielo). */
export type Peso = 'local' | 'ligero' | 'medio' | 'pesado';
/** Velocidad sobre nieve y sobre hielo según el peso (sobre camino, puente o senda abierta: 1). */
export const VEL_NIEVE: Record<Peso, { nieve: number; hielo: number }> = {
  local: { nieve: 1, hielo: 0.9 },
  ligero: { nieve: 0.85, hielo: 0.7 },
  medio: { nieve: 0.55, hielo: 0.5 },
  pesado: { nieve: 0.3, hielo: 0.3 },
};
/** Segundos que aguanta el hielo bajo algo pesado antes de romperse (cruje: da tiempo a salir si es un trocito). */
export const AGUANTA_HIELO = 1.5;
/** La senda que abre la trompapala dura 20 minutos; luego la nieve la vuelve a tapar. */
export const DURA_SENDA = 20 * 60;
export const RADIO_SENDA = 1.6;

/** Tropas del norte o de los tiers nuevos (no se hunden). Se amplía con cada transporte nuevo de la Z4. */
export const LOCALES = new Set<string>(['trompapala', 'trineo_vapor', 'oruga_vapor', 'rompenieves', 'obus_orugas']); // v0.99.153: + los vehículos de vapor de la Z4
/** Peso de una tropa. `local` = nacida en el norte o de un tier nuevo. */
export function pesoTropa(d: DefU, local: boolean): Peso {
  if (local || d.vuela) return 'local';
  const maquina = d.en === 'taller' || d.en === 'garaje' || !!d.asedio || (d.en === 'fabrica_automatas' && d.vida >= 300); // v0.99.165: los gigantes de la fábrica de autómatas siguen siendo pesados
  if (maquina) return 'pesado';
  if (d.montura) return d.vida <= 90 && d.vel >= 6.5 ? 'ligero' : 'pesado';
  return d.vida >= 300 ? 'medio' : 'ligero'; // infantería: la ligera pasa bien; los gigantes, no tanto
}
/** Peso de la montura del Rey (bestias.ts). Las que vuelan o vuelan bajo (sin freno en ningún terreno) no pisan la nieve. */
export function pesoMontura(m: { vida: number; vuela?: boolean; sinFreno: number[] }, todoTerreno: boolean): Peso {
  if (m.vuela || todoTerreno) return 'local';
  return m.vida <= 60 ? 'ligero' : 'pesado';
}
/** Multiplicador de velocidad en este punto. `despejado` = camino, puente o senda de trompapala. */
export function velEn(peso: Peso, y: number, t: number, despejado: boolean): number {
  if (despejado) return 1;
  if (hieloPisable(y, t)) return VEL_NIEVE[peso].hielo;
  if (enNieve(y, t)) return VEL_NIEVE[peso].nieve;
  return 1;
}
/** ¿Rompe el hielo? (solo lo pesado, sobre hielo sin puente) */
export const rompeHielo = (peso: Peso, y: number, t: number, puente: boolean) => peso === 'pesado' && !puente && hieloPisable(y, t);

// ---------------- sendas de la trompapala ----------------
/** Casillas abiertas (clave → segundos que le quedan). */
export type Sendas = Map<number, number>;
export const claveSenda = (x: number, y: number) => Math.floor(y) * 131072 + Math.floor(x);
/** La trompapala pasa por (x, y): abre la nieve a su alrededor. */
export function abrirSenda(s: Sendas, x: number, y: number) {
  const r = Math.ceil(RADIO_SENDA);
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= RADIO_SENDA * RADIO_SENDA) s.set(claveSenda(x + dx, y + dy), DURA_SENDA);
}
/** El tiempo pasa: la nieve vuelve a tapar las sendas viejas. */
export function taparSendas(s: Sendas, dt: number) {
  for (const [k, t] of s) { const r = t - dt; if (r <= 0) s.delete(k); else s.set(k, r); }
}
export const enSenda = (s: Sendas, x: number, y: number) => s.has(claveSenda(x, y));
