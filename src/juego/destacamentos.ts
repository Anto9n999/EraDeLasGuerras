// v0.99.214 — DESTACAMENTOS (idea del usuario). Solo con OFICIALES se puede dividir el ejército: cada compañía puede
// quedarse protegiendo un enclave (GUARDIA) o montar un PUNTO DE CONTROL.
// v0.99.216 — VÍVERES POR TIEMPO REAL: una compañía lejos de casa come de los víveres que CARGA en sus ACÉMILAS
// (mulas de carga: cuantos más soldados, más mulas hacen falta); como mucho lleva para 6 h. Sin víveres AGUANTAN 1 h
// y después van muriendo de hambre. Se reabastecen al pisar la ciudad o un puesto avanzado (pagando comida) o con
// los convoyes que les mandes a su puesto. Sin oficial, las tropas solo siguen al Rey o defienden el castillo.
// Lógica pura.
import type { Compania } from './mando';
import { cargaDe, totalBagaje } from './bagajes';

const H = 3600;
/** víveres máximos que puede cargar una compañía (s) */
export const MAX_VIV = 6 * H;
/** sin víveres aguantan esto antes de empezar a morir (s) */
export const AGUANTE = 1 * H;
/** pasada la hora de hambre, muere un soldado cada tantos s */
export const MUERE_CADA = 60;
/** s para llenar las alforjas en casa */
export const REPONE = 15;
/** cada acémila carga comida para tantos soldados·hora */
export const CARGA = 20;
/** comida por soldado y hora de víveres */
export const COMIDA_SH = 1;
/** lo que cuesta comprar una acémila */
export const COSTE_ACEMILA = { oro: 30, comida: 10 };
/** el convoy lleva comida para tantos s de puesto */
export const SEG_CONVOY = 2 * H;
/** radio alrededor de su puesto en el que comen de la reserva del convoy */
export const RADIO_PUESTO = 6;

/** s de víveres que caben en las alforjas de esa compañía */
/** s de víveres para esa carga (soldados·hora) */
export const capacidad = (soldados: number, cargaSH: number) => Math.min(MAX_VIV, Math.floor((cargaSH / Math.max(1, soldados)) * H));
/** soldados·hora que hace falta cargar para 6 h */
export const cargaParaMax = (soldados: number) => soldados * (MAX_VIV / H);
/** acémilas que hacen falta para llevar víveres de 6 h */
export const acemilasParaMax = (soldados: number) => Math.ceil((soldados * (MAX_VIV / H)) / CARGA);
export const comidaPara = (soldados: number, seg: number) => Math.ceil(soldados * (seg / H) * COMIDA_SH);
export const costeConvoy = (soldados: number, seg = SEG_CONVOY) => Math.max(5, comidaPara(soldados, seg));
/** s que tarda un convoy desde la ciudad (6 casillas/s y 5 s de cargar) */
export const viajeConvoy = (dist: number) => Math.round(5 + dist / 6);

export function mandarConvoy(c: Compania, dist: number, seg = SEG_CONVOY): boolean {
  if (!c.mision || c.convoy) return false;
  c.convoy = { t: viajeConvoy(dist), seg };
  return true;
}
/**
 * Avanza los víveres de una compañía. `abastecida`: pisa la ciudad o un puesto avanzado. `enPuesto`: junto a su sitio.
 * `comida`: la que hay en el almacén (para llenar las alforjas). Devuelve los soldados que mueren, si llega un convoy
 * y la comida gastada del almacén.
 */
export function actualizar(c: Compania, dt: number, abastecida: boolean, enPuesto: boolean, soldados: number, comida = Infinity, enNieve = false): { muertos: number; llega: boolean; gasto: number } {
  let llega = false, gasto = 0;
  if (c.convoy) { c.convoy.t -= dt; if (c.convoy.t <= 0) { c.reserva = (c.reserva ?? 0) + c.convoy.seg; delete c.convoy; llega = true; } }
  const cap = capacidad(soldados, cargaDe(c, enNieve));
  let viv = Math.min(c.viv ?? cap, cap);
  if (soldados <= 0) { c.viv = cap; c.hambre = 0; c.prov = 1; return { muertos: 0, llega, gasto }; }
  let muertos = 0;
  if (abastecida) {
    const sube = Math.min(cap - viv, (dt / REPONE) * cap, comida === Infinity ? Infinity : (comida / Math.max(1, soldados * COMIDA_SH)) * H);
    if (sube > 0) { viv += sube; gasto = (soldados * sube * COMIDA_SH) / H; }
    c.hambre = 0;
  } else if (enPuesto && (c.reserva ?? 0) > 0) { c.reserva = Math.max(0, (c.reserva ?? 0) - dt); c.hambre = 0; }
  else if (viv > 0) { viv = Math.max(0, viv - dt); c.hambre = 0; }
  else {
    const antes = c.hambre ?? 0; c.hambre = antes + dt;
    if (c.hambre > AGUANTE) muertos = Math.floor((c.hambre - AGUANTE) / MUERE_CADA) - Math.floor(Math.max(0, antes - AGUANTE) / MUERE_CADA);
  }
  c.viv = viv;
  c.prov = cap > 0 ? viv / cap : 0; // para pintar (0-1)
  return { muertos: Math.min(Math.max(0, muertos), soldados), llega, gasto };
}
const hm = (s: number) => { const h = Math.floor(s / H), m = Math.floor((s % H) / 60); return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`; };
/** ¿Está en apuros? (sin víveres) */
export const enApuros = (c: Compania) => (c.viv ?? 1) <= 0 && !(c.reserva ?? 0);
/** Texto corto del estado de los víveres. */
export function estadoViveres(c: Compania): string {
  const r = c.reserva ?? 0, ac = totalBagaje(c);
  const base = (c.viv ?? 0) > 0 ? `víveres para ${hm(c.viv ?? 0)}` : (c.hambre ?? 0) > AGUANTE ? '¡MURIENDO DE HAMBRE!' : `sin víveres: aguantan ${hm(AGUANTE - (c.hambre ?? 0))}`;
  return `${base} · ${ac} de bagaje${r ? ` · reserva ${hm(r)}` : ''}${c.convoy ? ` · convoy en ${Math.ceil(c.convoy.t)} s` : ''}`;
}
