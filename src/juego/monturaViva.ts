// v0.99.478: la montura del Rey tiene vida, aguante, curación y ataque PROPIOS (antes solo sumaba números a los del Rey).
// Los golpes que llegan montado los recibe ella; si cae, el Rey queda a pie y ella descansa hasta poder volver. Módulo puro.
import { MULT_RAREZA, multEntreno, DEFE, type Bestia } from './bestias';
import type { Golpe } from './armasGuerra';

/** `salud` va en la bestia guardada: 0-1 (sin poner = entera) */
export const salud = (b: Bestia) => Math.max(0, Math.min(1, b.salud ?? 1));
/** la vida de la montura: la suya de animal, por su rareza, su adiestramiento y su barda */
export const vidaMaxMontura = (extraVida: number) => Math.round(50 + extraVida * 1.4);
/** con menos de esto no se la puede montar: está recuperándose */
export const SALUD_MONTAR = 0.4;
/** parte de vida que recupera por segundo: descansando, o montada y sin que le peguen un rato */
export const REPOSO = 1 / 150, MONTADA = 1 / 240, CALMA_S = 7;
export const COMIDA_CURA = 20, CURA = 0.35, CURA_CD = 6;

/** Le quita vida. Devuelve lo que le sobra al golpe si ha caído (se lo lleva el Rey) o -1 si sigue en pie. */
export function golpear(b: Bestia, dano: number, max: number): number {
  const v = salud(b) * max - dano; b.salud = Math.max(0, v / max); return v > 0 ? -1 : -v;
}
export function curar(b: Bestia, parte: number) { const v = Math.min(1, salud(b) + parte); if (v >= 1) delete b.salud; else b.salud = v; }
/** Todas las del establo se van curando. Devuelve las que ya pueden volver a montarse. */
export function descansar(l: Bestia[], montada: number | null, sinGolpe: number, dt: number): Bestia[] {
  const listas: Bestia[] = [];
  for (const b of l) {
    if (b.salud === undefined) continue; const antes = salud(b);
    if (b.id === montada) { if (sinGolpe > CALMA_S) curar(b, MONTADA * dt); } else curar(b, REPOSO * dt);
    if (antes < SALUD_MONTAR && salud(b) >= SALUD_MONTAR) listas.push(b);
  }
  return listas;
}

export type EstiloAtaque = 'aliento' | 'pisoton' | 'garras' | 'mordisco';
export const NOMBRE_ATAQUE: Record<EstiloAtaque, string> = { aliento: 'Aliento', pisoton: 'Pisotón', garras: 'Garras', mordisco: 'Mordisco' };
/** cómo ataca cada una: los dragones echan su aliento, las pesadas pisotean, las que vuelan arañan y las demás muerden */
export function estilo(b: Bestia, vidaTropa: number, vuela: boolean): EstiloAtaque {
  const d = DEFE[b.especie]; if (d.familia === 'dragon' || d.voz === 'llama') return 'aliento';
  return vidaTropa >= 170 && !vuela ? 'pisoton' : vuela ? 'garras' : 'mordisco';
}
const FORMA: Record<EstiloAtaque, Omit<Golpe, 'mult' | 'cd'> & { cd: number; k: number }> = {
  aliento: { forma: 'cono', alcance: 4.6, min: 0, ancho: 0.72, empuje: 0.2, sonido: 'pesado', cd: 2.6, k: 1.5 },
  pisoton: { forma: 'giro', alcance: 2.6, min: 0, ancho: -1, empuje: 1, sonido: 'pesado', cd: 2.2, k: 1.5 },
  garras: { forma: 'arco', alcance: 2.5, min: 0, ancho: 0.2, empuje: 0.3, sonido: 'tajo', cd: 1.2, k: 1.2 },
  mordisco: { forma: 'arco', alcance: 2.2, min: 0, ancho: 0.45, empuje: 0.3, sonido: 'tajo', cd: 1, k: 1.3 },
};
/** el golpe y el daño de la montura */
export function ataque(b: Bestia, tropa: { ataque: number; vida: number }, vuela: boolean): { estilo: EstiloAtaque; dano: number; golpe: Golpe } {
  const e = estilo(b, tropa.vida, vuela), { k, ...f } = FORMA[e];
  return { estilo: e, dano: Math.round(tropa.ataque * MULT_RAREZA[b.rareza] * multEntreno(b) * k), golpe: { ...f, mult: 1 } };
}
