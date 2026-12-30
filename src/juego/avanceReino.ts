// v0.99.518: EL AVANCE DEL REINO en un solo número, para la esfera de arriba: cuánto falta para la siguiente meta grande (mejorar el castillo o,
// si ya no da más en esta era, pasar a la siguiente). Sale de los mismos requisitos que pide el juego. Sin DOM.
import * as E from './economia';
import type { Ciudad, Coste, Economia, TipoEd } from './economia';

export interface Avance { /** «Castillo de nivel 3», «Era del Vapor» */ meta: string; /** 0 a 1; 1 = se puede hacer ya */ parte: number; /** lo que falta, en palabras */ faltan: string[] }
/** null = no queda nada por encima (castillo y era al máximo). */
export function avance(e: Economia, c: Ciudad): Avance | null {
  const sig = E.CASTILLO[c.nivel], era = E.eraDe(e), aEra = !sig || sig.era > era ? E.ERAS[era] : null; if (!sig && !aEra) return null;
  const partes: { peso: number; v: number; falta?: string }[] = [], terminado = (t: TipoEd) => e.edificios.some((b) => b.tipo === t && E.enPie(b));
  const ed = (t: TipoEd) => partes.push({ peso: 2, v: terminado(t) ? 1 : 0, falta: E.DEF[t].nombre.toLowerCase() });
  const casas = (n: number) => { const h = e.edificios.filter((b) => b.tipo === 'casa' && E.enPie(b)).length; partes.push({ peso: 3, v: Math.min(1, h / n), falta: `${n - h} ${n - h === 1 ? 'casa' : 'casas'}` }); };
  const paga = (k: Coste) => { for (const r of E.RECURSOS) if (k[r]) partes.push({ peso: 1, v: Math.min(1, e.rec[r] / k[r]!), falta: `${Math.ceil(k[r]! - e.rec[r])} de ${E.NOMBRE_RECURSO[r].toLowerCase()}` }); };
  if (aEra) { if (aEra.requiere) ed(aEra.requiere); for (const t of E.faltanServicios(e)) ed(t); paga(aEra.coste); }
  else { if (sig.req?.casas) casas(sig.req.casas); for (const t of sig.req?.ed ?? []) ed(t); paga(sig.coste); }
  const total = partes.reduce((a, p) => a + p.peso, 0), parte = total ? partes.reduce((a, p) => a + p.peso * p.v, 0) / total : 1;
  const no = aEra ? E.motivoNoEra(e, c) : E.motivoNoCastillo(e, c), faltan = partes.filter((p) => p.v < 1).map((p) => p.falta!);
  if (no && !faltan.length) faltan.push(no.replace(/\.$/, ''));
  return { meta: aEra ? aEra.nombre : `Castillo de nivel ${c.nivel + 1}`, parte: faltan.length ? Math.min(0.99, parte) : 1, faltan };
}
