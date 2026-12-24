// v0.53: MANTENIMIENTO. Los edificios que producen se gastan con el uso (herramientas rotas, tejados con goteras…).
// Hasta la mitad no se nota; a partir de ahí producen menos (hasta −40 %). Al llegar al 60 % la ciudad encarga una
// reparación: los materiales salen del almacén y los obreros los llevan andando y lo arreglan allí (como una obra).
// Nada sale de la nada: si no hay materiales, no se repara. Sin DOM.
import type { Economia, Edificio, Recurso } from './economia';
import { DEF, activo, RECURSOS, ritmoObra, desgasteF, efectosClases } from './economia';
import { multDesgaste } from './distritos';

/** % de desgaste por minuto de trabajo (≈ 100 min hasta romperse del todo). */
export const DESGASTE_MIN = 1;
/** A partir de este % se encarga la reparación. */
export const UMBRAL_REPARAR = 60;
/** Segundos de trabajo de un obrero para dejarlo como nuevo (con más obreros, antes). */
export const TRABAJO_REPARAR = 8;

/** ¿Este edificio se gasta? (los que producen algo o explotan una veta) */
export const seGasta = (b: Edificio) => !!(DEF[b.tipo].produce || b.yac);
/** Multiplicador de producción por el desgaste: 1 hasta el 50 %, baja hasta 0,6 al 100 %. */
export const factorDesgaste = desgasteF;
/** Materiales de una reparación: el 15 % de lo que costó (sin oro), al menos 5 de cada uno, por nivel. */
export function costeReparar(b: Edificio): Partial<Record<Recurso, number>> {
  const o: Partial<Record<Recurso, number>> = {};
  for (const [r, v] of Object.entries(DEF[b.tipo].coste) as [Recurso, number][]) if (r !== 'oro' && v > 0) o[r] = Math.max(5, Math.round(v * 0.15)) * b.nivel;
  if (!Object.keys(o).length) o.madera = 10 * b.nivel;
  return o;
}
const puede = (e: Economia, c: Partial<Record<Recurso, number>>) => (Object.entries(c) as [Recurso, number][]).every(([r, v]) => (e.rec[r] ?? 0) >= v);

/**
 * Gasta los edificios que trabajan, encarga reparaciones (pagando los materiales) y avanza las que ya tienen todo
 * y obreros. Devuelve avisos.
 */
export function mantener(e: Economia, dt: number): string[] {
  const av: string[] = [];
  const ing = efectosClases(e).desgaste; // v0.54: los ingenieros cuidan las máquinas
  for (const b of e.edificios) {
    if (!activo(b) || !seGasta(b)) continue;
    if (!b.repara) b.desgaste = Math.min(100, (b.desgaste ?? 0) + (DESGASTE_MIN * ing * (e.distritos?.length ? multDesgaste(e, b) : 1) * dt) / 60);
    if (!b.repara && (b.desgaste ?? 0) >= UMBRAL_REPARAR) {
      const c = costeReparar(b);
      if (puede(e, c)) {
        for (const [r, v] of Object.entries(c) as [Recurso, number][]) e.rec[r] -= v;
        b.repara = { falta: c, t: TRABAJO_REPARAR };
      }
    }
    if (b.repara) {
      const vacia = !RECURSOS.some((r) => (b.repara!.falta?.[r] ?? 0) > 0);
      if (vacia) b.repara.t -= dt * ritmoObra(e, b.id, b.repara.falta);
      if (b.repara.t <= 0) { b.repara = undefined; b.desgaste = 0; av.push(`🔧 Reparación terminada: ${DEF[b.tipo].nombre}. Vuelve a producir a tope.`); }
    }
  }
  return av;
}
/** v0.99.460 (D005): una horda que llega al castillo sin que nadie la pare estropea de 1 a 3 talleres (no los tira): hay que repararlos. Las dos primeras no, que se está aprendiendo */
export function destrozar(e: Economia, oleada: number, azar: () => number = Math.random): Edificio[] {
  if (oleada <= 2) return [];
  const l = e.edificios.filter((b) => activo(b) && seGasta(b) && !b.repara && (b.desgaste ?? 0) < 90), out: Edificio[] = [];
  for (let n = Math.min(3, 1 + Math.floor(oleada / 6)); n > 0 && l.length; n--) { const [b] = l.splice(Math.floor(azar() * l.length) % l.length, 1); b.desgaste = 90; out.push(b); }
  return out;
}
