/** v0.99.115: MATRIMONIOS DIPLOMÁTICOS Y HEREDEROS. Con un reino que te aprecia (relación alta y un tratado firmado) puedes
 *  casar a la familia real: llega una dote, la relación queda blindada y, pasado un tiempo, nace un heredero que da prestigio.
 *  Es lento y caro, pero el botín es seguro. Romper el tratado es un escándalo. Los reinos hostiles no aceptan. Lógica pura. */
export interface Boda { imperio: string; desde: number; heredero: number }
export interface Matrimonios { bodas: Boda[] }
export const nuevosMatrimonios = (): Matrimonios => ({ bodas: [] });
export const normalizarMat = (x?: Partial<Matrimonios>): Matrimonios => ({ bodas: Array.isArray(x?.bodas) ? x!.bodas!.map((b) => ({ imperio: String(b.imperio), desde: +b.desde || 0, heredero: +b.heredero || 0 })) : [] });
export const REL_MIN = 50, COSTE = 300, NACE_T = 15 * 60, MAX_BODAS = 3, REL_BLINDADA = 30;
export type Voc = 'militar' | 'comercial';
export interface Dote { oro: number; hierro: number; comida: number }
export const dote = (v: Voc): Dote => v === 'militar' ? { oro: 250, hierro: 120, comida: 0 } : { oro: 450, hierro: 0, comida: 120 };
export const casada = (m: Matrimonios, id: string) => m.bodas.find((b) => b.imperio === id);
export function motivoNo(m: Matrimonios, id: string, hostilBase: boolean, rel: number, pacto: string, oro: number): string | null {
  if (casada(m, id)) return 'Ya hay boda con ese reino.';
  if (hostilBase) return 'Los reinos hostiles no casan a su familia contigo.';
  if (m.bodas.length >= MAX_BODAS) return `Máximo ${MAX_BODAS} bodas a la vez.`;
  if (pacto === 'ninguno') return 'Primero firma un tratado (paz, comercio o alianza).';
  if (rel < REL_MIN) return `Su aprecio es ${Math.round(rel)}/${REL_MIN}: hazles regalos.`;
  if (oro < COSTE) return `La boda real cuesta ${COSTE} de oro.`;
  return null;
}
export function casar(m: Matrimonios, id: string, voc: Voc): Dote { m.bodas.push({ imperio: id, desde: 0, heredero: 0 }); return dote(voc); }
export interface Aviso { texto: string; tipo: 'bien' | 'mal' }
/** Avanza el tiempo; devuelve avisos (nacimientos). `rel` y `pacto` de cada reino casado para detectar el escándalo. */
export function tick(m: Matrimonios, dt: number, estado: (id: string) => { pacto: string }, nombre: (id: string) => string): { avisos: Aviso[]; rompe: string[] } {
  const avisos: Aviso[] = [], rompe: string[] = [];
  for (const b of m.bodas) {
    if (estado(b.imperio).pacto === 'ninguno') { rompe.push(b.imperio); continue; }
    b.desde += dt;
    if (b.heredero === 0 && b.desde >= NACE_T) { b.heredero = 1; avisos.push({ texto: `👶 ¡Nace un heredero de la boda con ${nombre(b.imperio)}!`, tipo: 'bien' }); }
  }
  if (rompe.length) { m.bodas = m.bodas.filter((b) => !rompe.includes(b.imperio)); for (const id of rompe) avisos.push({ texto: `💔 Rompiste el tratado: la boda con ${nombre(id)} se anula y es un escándalo.`, tipo: 'mal' }); }
  return { avisos, rompe };
}
export const herederos = (m: Matrimonios) => m.bodas.filter((b) => b.heredero > 0).length;
/** Prestigio: cada heredero da ánimo +1 y +3 % de oro (máx. 3). */
export const efectos = (m: Matrimonios) => ({ animo: herederos(m), oro: 0.03 * herederos(m), relMin: m.bodas.map((b) => b.imperio) });
