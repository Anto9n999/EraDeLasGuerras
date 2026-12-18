// v0.99.218 — VÍVERES EN EL MAR (idea del usuario): los BARCOS GRANDES llevan los víveres en su bodega (las tropas a
// bordo no necesitan bagaje) y aguantan hasta 24 h de travesía. Sin barco grande (solo el bote del Rey o barcos
// pequeños) llevan como mucho para 6 h. Se llenan al zarpar del puerto (pagando comida) y en los puertos avanzados.
// Sin víveres aguantan 1 h y después muere un soldado de a bordo cada minuto. Lógica pura.
import { BARCOS, esBarco } from './armada';
import { AGUANTE, MAX_VIV, MUERE_CADA, COMIDA_SH } from './destacamentos';

const H = 3600;
export const MAX_MAR = 24 * H;
/** ¿Es un barco grande (lleva víveres en la bodega)? Todos menos la patrulla y la corbeta de madera. */
export const esGrande = (t: string) => esBarco(t) && !['patrulla', 'corbeta'].includes(t) && BARCOS[t].carga >= 6;
/** s de víveres que caben en la flota */
export const capacidadMar = (flota: string[]) => (flota.some(esGrande) ? MAX_MAR : MAX_VIV);
/** comida que cuesta llenar de `viv` a `cap` para tantos soldados */
export const comidaLlenar = (viv: number, cap: number, soldados: number) => Math.ceil((Math.max(0, cap - viv) / H) * Math.max(1, soldados) * COMIDA_SH);
export interface Travesia { viv: number; hambre: number }
/** Avanza dt s de travesía: en un puerto avanzado se rellena gratis (lo paga la isla); devuelve cuántos mueren. */
export function actualizarMar(tr: Travesia, dt: number, cap: number, enPuerto: boolean): number {
  if (enPuerto) { tr.viv = cap; tr.hambre = 0; return 0; }
  tr.viv = Math.min(tr.viv, cap);
  if (tr.viv > 0) { tr.viv = Math.max(0, tr.viv - dt); return 0; }
  const antes = tr.hambre; tr.hambre += dt;
  if (tr.hambre <= AGUANTE) return 0;
  return Math.floor((tr.hambre - AGUANTE) / MUERE_CADA) - Math.floor(Math.max(0, antes - AGUANTE) / MUERE_CADA);
}
