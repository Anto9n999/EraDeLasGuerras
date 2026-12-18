// v0.99.214 — DESTACAMENTOS (idea del usuario). Solo con OFICIALES se puede dividir el ejército: cada compañía puede
// quedarse protegiendo un enclave (GUARDIA) o montar un PUNTO DE CONTROL. Lejos de casa gastan víveres; si no pisan
// un sitio donde abastecerse (la ciudad o un puesto avanzado) y no les mandas suministros (convoyes con comida que
// tardan en llegar), pasan hambre y van muriendo. Sin oficial, las tropas solo siguen al Rey o defienden el castillo.
// Lógica pura.
import type { Compania } from './mando';

/** s que aguantan los víveres llenos lejos de casa */
export const DURA = 240;
/** s para reponerlos del todo en casa */
export const REPONE = 15;
/** con víveres a 0, muere un soldado cada tantos s */
export const MUERE_CADA = 15;
/** el convoy lleva comida para tantos s de puesto */
export const SEG_CONVOY = 300;
/** comida por soldado y minuto de reserva */
export const COMIDA_MIN = 0.5;
/** radio alrededor de su puesto en el que comen de la reserva */
export const RADIO_PUESTO = 6;

export const costeConvoy = (soldados: number, seg = SEG_CONVOY) => Math.max(5, Math.ceil(soldados * (seg / 60) * COMIDA_MIN));
/** s que tarda un convoy desde la ciudad (6 casillas/s y 5 s de cargar) */
export const viajeConvoy = (dist: number) => Math.round(5 + dist / 6);

export function mandarConvoy(c: Compania, dist: number, seg = SEG_CONVOY): boolean {
  if (!c.mision || c.convoy) return false;
  c.convoy = { t: viajeConvoy(dist), seg };
  return true;
}
/**
 * Avanza los víveres de una compañía. `abastecida`: pisa la ciudad o un puesto avanzado. `enPuesto`: está junto a su
 * punto de misión. Devuelve cuántos soldados mueren de hambre este paso (0, 1…) y si ha llegado un convoy.
 */
export function actualizar(c: Compania, dt: number, abastecida: boolean, enPuesto: boolean, soldados: number): { muertos: number; llega: boolean } {
  let llega = false;
  if (c.convoy) { c.convoy.t -= dt; if (c.convoy.t <= 0) { c.reserva = (c.reserva ?? 0) + c.convoy.seg; delete c.convoy; llega = true; } }
  let p = c.prov ?? 1;
  if (soldados <= 0) { c.prov = 1; c.hambre = 0; return { muertos: 0, llega }; }
  if (abastecida) p = Math.min(1, p + dt / REPONE);
  else if (enPuesto && (c.reserva ?? 0) > 0) { c.reserva = Math.max(0, (c.reserva ?? 0) - dt); p = Math.min(1, p + dt / REPONE); }
  else p = Math.max(0, p - dt / DURA);
  c.prov = p;
  let muertos = 0;
  if (p <= 0) { c.hambre = (c.hambre ?? 0) + dt; while (c.hambre >= MUERE_CADA) { c.hambre -= MUERE_CADA; muertos++; } } else c.hambre = 0;
  return { muertos: Math.min(muertos, soldados), llega };
}
/** Texto corto del estado de los víveres. */
export function estadoViveres(c: Compania): string {
  const p = Math.round((c.prov ?? 1) * 100), r = Math.round((c.reserva ?? 0) / 60);
  return `víveres ${p} %${r ? ` · reserva ${r} min` : ''}${c.convoy ? ` · convoy en ${Math.ceil(c.convoy.t)} s` : ''}${(c.prov ?? 1) <= 0 ? ' · ¡HAMBRE!' : ''}`;
}
