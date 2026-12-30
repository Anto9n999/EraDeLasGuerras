// v0.99.500 (H068): APRENDER UN PUNTO DEL ÁRBOL, con todo lo que cuesta. Se mira una sola vez, se apunta y después se cobra: antes se cobraba
// primero y se volvía a mirar si llegaba, así que con lo justo para pagar una vez se perdían los recursos sin aprender nada.
import * as E from './economia';
import * as IG from './confin';
import * as SAB from './arbolSaber';
import * as TC from './tecnologia';

export const contexto = (eco: E.Economia, polar = false): SAB.Ctx => ({ era: E.eraDe(eco), polar, pob: eco.poblacion, puedePagar: (c) => E.puedePagar(eco, c), tengo: (r) => eco.rec[r as E.Recurso] ?? 0, tieneSaberes: (sb) => Object.entries(sb).every(([k, q]) => (eco.saberes?.[k as keyof typeof eco.saberes] ?? 0) >= (q as number)), tieneMat: (m) => IG.tienePara(eco, m) });
/** Aprende el punto y cobra fama, recursos, saberes y materiales. Devuelve por qué no se puede (y entonces no cobra nada) o null. */
export function aprender(eco: E.Economia, id: string, c: SAB.Ctx): string | null {
  const s = eco.saber; if (!s) return 'Funda antes tu ciudad.';
  const no = SAB.motivoNo(s, id, c); if (no) return no;
  if (!SAB.aprender(s, id, c)) return 'Ahora no se puede aprender.';
  const n = SAB.NODO_S[id];
  if (n.recursos) E.pagar(eco, n.recursos);
  for (const [k, q] of Object.entries(n.saberes ?? {})) (eco.saberes as Record<string, number>)[k] = ((eco.saberes as Record<string, number>)[k] ?? 0) - (q as number);
  if (n.mat) IG.gastar(eco, n.mat);
  if (n.tipo === 'tec' && !TC.tiene(eco, n.ref as TC.IdTec)) TC.inv(eco).hechas.push(n.ref as TC.IdTec);
  if (n.tipo === 'hab' && !id.startsWith('rs:')) (eco.habil ??= []).push(n.ref as never); // rs: cuerpo del Rey (SAB.bonoRey)
  if (n.tipo === 'arb') (eco.arboles ??= []).push(n.ref);
  return null;
}
/** Los avances que ya se tienen (planos de ruinas, partidas que pagaron sin aprender) y el Árbol no marca: se dan por aprendidos, sin gastar puntos. */
export function ponerAlDia(eco: E.Economia): string[] {
  const s = eco.saber; if (!s) return [];
  const faltan = (eco.tec?.hechas ?? []).map((id) => 'tec:' + id).filter((id) => SAB.NODO_S[id] && !s.ap.includes(id));
  s.ap.push(...faltan); return faltan;
}
