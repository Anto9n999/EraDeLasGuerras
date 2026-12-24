// U006 (v0.99.458): las piedras del campo se pican como se talan los árboles. Cuanto más grande la piedra, más golpes y más piedra da;
// con un pico mejor hacen falta menos golpes. Lo picado va a la espalda del Rey (fardo.ts), y al cabo de dos días asoman otras.
export interface Piedra { nombre: string; golpes: number; piedra: number }
/** por el modelo con que se dibuja (render/mapa.ts, DE_ROCA) */
export const PIEDRAS: Record<string, Piedra> = {
  p_piedras: { nombre: 'Piedras sueltas', golpes: 2, piedra: 6 },
  p_penasco: { nombre: 'Peñasco', golpes: 4, piedra: 16 },
  p_risco: { nombre: 'Risco', golpes: 7, piedra: 32 },
};
export const golpesDe = (p: Piedra, nivelPico: number) => Math.max(1, Math.ceil(p.golpes * (1 - 0.12 * Math.max(0, nivelPico))));
