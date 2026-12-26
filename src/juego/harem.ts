/** v0.99.136: EL HARÉN DEL REY — junta en una sola lista las esposas de las historias de los reinos y las de la corte.
 *  - Sólo una es la Reina (bono entero); las demás, consortes (un tercio). Se pueden turnar (cada ESPERA_REINA).
 *  - Si el Rey muere, la Reina que tenía guarda LUTO un buen rato (LUTO_REINA): mientras tanto no da bono ni puede ser Reina.
 *    El heredero (el siguiente hijo, la siguiente generación) reina con la siguiente esposa de la fila.
 *  - Cuando acaba el luto y no hay Reina, vuelve a serlo la primera libre. */
import * as HIS from './historias';
import * as CRT from './cortejo';

/** Segundos de luto de la Reina cuando muere el Rey (30 min). */
export const LUTO_REINA = 1800;
export interface Consorte { clave: string; tipo: 'historia' | 'corte'; id: string; nombre: string; titulo: string; reina: boolean; luto: number; /** v0.99.502 (H079): es la madre del Rey (o de uno anterior): sigue en palacio, pero no es su esposa */ madre?: boolean }

export const claveHis = (id: HIS.IdHist) => 'h:' + id, claveCorte = (o: CRT.Origen) => 'c:' + o;
/** Todas las esposas, en el orden de la fila: primero las de las historias, luego las de la corte. */
export function consortes(his: HIS.Historias, cor: CRT.Corte, ahoraSeg: number): Consorte[] {
  const lu = (k: string) => Math.max(0, Math.ceil((his.luto?.[k] ?? 0) - ahoraSeg));
  const l: Consorte[] = [
    ...his.esposas.map((id): Consorte => { const h = HIS.HISTORIAS[id]; return { clave: claveHis(id), tipo: 'historia', id, nombre: h.dama.nombre, titulo: h.dama.titulo, reina: his.reina === id, luto: lu(claveHis(id)) }; }),
    ...cor.esposas.map((e): Consorte => ({ clave: claveCorte(e.origen), tipo: 'corte', id: e.origen, nombre: e.nombre, titulo: CRT.DEF[e.origen].titulo, reina: cor.reina === e.origen, luto: lu(claveCorte(e.origen)) })),
  ];
  for (const c of l) if (his.madres?.includes(c.clave)) c.madre = true;
  return l;
}
export const reina = (his: HIS.Historias, cor: CRT.Corte, ahoraSeg: number) => consortes(his, cor, ahoraSeg).find((c) => c.reina) ?? null;
/** v0.99.502 (H079): apunta a la madre del Rey que reina. Devuelve si es nueva. */
export function anotarMadre(his: HIS.Historias, clave: string): boolean { if (his.madres?.includes(clave)) return false; (his.madres ??= []).push(clave); return true; }
export const deLuto = (his: HIS.Historias, clave: string, ahoraSeg: number) => (his.luto?.[clave] ?? 0) > ahoraSeg;

function poner(his: HIS.Historias, cor: CRT.Corte, c: Consorte | null) {
  his.reina = c?.tipo === 'historia' ? (c.id as HIS.IdHist) : null;
  cor.reina = c?.tipo === 'corte' ? (c.id as CRT.Origen) : null;
}
/** Hacer Reina a una esposa (respeta el luto y la espera entre cambios). */
export function coronar(his: HIS.Historias, cor: CRT.Corte, clave: string, ahoraSeg: number): string | null {
  const c = consortes(his, cor, ahoraSeg).find((x) => x.clave === clave);
  if (!c) return 'No es tu esposa.';
  if (c.madre) return `${c.nombre} es la Reina Madre: no puede ser tu Reina.`;
  if (c.reina) return 'Ya es la Reina.';
  if (c.luto > 0) return `${c.nombre} está de luto por el Rey caído: faltan ${Math.ceil(c.luto / 60)} min.`;
  const hay = consortes(his, cor, ahoraSeg).some((x) => x.reina);
  if (hay && ahoraSeg < his.cambioReina) return `Espera ${Math.ceil((his.cambioReina - ahoraSeg) / 60)} min para cambiar de Reina.`;
  poner(his, cor, c); his.cambioReina = ahoraSeg + HIS.ESPERA_REINA; return null;
}
/** El Rey ha muerto: su Reina guarda luto y el heredero reina con la siguiente esposa libre de la fila. */
export function alMorirRey(his: HIS.Historias, cor: CRT.Corte, ahoraSeg: number): { luto: Consorte | null; nueva: Consorte | null } {
  const l = consortes(his, cor, ahoraSeg), i = l.findIndex((c) => c.reina);
  if (i < 0) return { luto: null, nueva: null };
  const vieja = l[i]; his.luto = { ...(his.luto ?? {}), [vieja.clave]: ahoraSeg + LUTO_REINA };
  let nueva: Consorte | null = null;
  for (let k = 1; k < l.length; k++) { const c = l[(i + k) % l.length]; if (!c.madre && !deLuto(his, c.clave, ahoraSeg)) { nueva = c; break; } }
  poner(his, cor, nueva); his.cambioReina = 0; // el nuevo Rey elige libremente
  return { luto: { ...vieja, reina: false, luto: LUTO_REINA }, nueva: nueva ? { ...nueva, reina: true } : null };
}
/** Sin Reina (todas de luto o recién casado): la primera esposa libre pasa a serlo. Limpia lutos acabados. Devuelve la nueva Reina. */
export function revisar(his: HIS.Historias, cor: CRT.Corte, ahoraSeg: number): Consorte | null {
  if (his.luto) for (const [k, v] of Object.entries(his.luto)) if (v <= ahoraSeg) delete his.luto[k];
  const l = consortes(his, cor, ahoraSeg);
  if (his.reina && cor.reina) cor.reina = null; // sólo hay una Reina
  if (l.some((c) => c.reina && !c.madre)) return null;
  if (l.some((c) => c.reina)) poner(his, cor, null); // la Reina de antes es la madre del Rey nuevo
  const c = l.find((x) => x.luto <= 0 && !x.madre); if (!c) return null;
  poner(his, cor, c); return { ...c, reina: true };
}
