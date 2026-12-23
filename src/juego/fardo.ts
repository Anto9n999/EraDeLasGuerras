// v0.99.415 — LO QUE CARGA EL REY: la madera que tala no aparece por arte de magia en el almacén: la lleva a cuestas y
// se guarda al acercarse al castillo o a un almacén (regla del usuario: nada cuenta hasta que alguien lo entrega).
import type { Economia, Recurso } from './economia';
export type Fardo = Partial<Record<Recurso, number>>;
/** lo que aguanta de cada cosa */
export const TOPE_FARDO = 80;
/** desde cuántas casillas de la puerta lo descarga */
export const ALCANCE_ENTREGA = 3.5;
/** Echa n al fardo; devuelve lo que ha cabido. */
export function echar(e: Economia, r: Recurso, n: number) {
  const f = (e.fardo ??= {}), q = Math.max(0, Math.min(n, TOPE_FARDO - (f[r] ?? 0)));
  if (q > 0) f[r] = (f[r] ?? 0) + q;
  return q;
}
/** Descarga en el almacén lo que quepa; lo demás se queda en el fardo. Devuelve lo entregado. */
export function descargar(e: Economia, cap: number): Fardo {
  const f = e.fardo ?? {}, dado: Fardo = {};
  for (const r of Object.keys(f) as Recurso[]) {
    const q = Math.min(f[r] ?? 0, r === 'oro' ? Infinity : Math.max(0, cap - e.rec[r]));
    if (!(q > 0)) continue;
    e.rec[r] += q; dado[r] = q; f[r]! -= q; if (!(f[r]! > 0)) delete f[r];
  }
  return dado;
}
export const lleva = (e: Economia) => Object.values(e.fardo ?? {}).some((v) => (v ?? 0) >= 1);
