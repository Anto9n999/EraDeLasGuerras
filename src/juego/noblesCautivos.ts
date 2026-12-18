/** v0.99.255 (petición del usuario): NOBLES SECUESTRADOS por los piratas del Poniente. Sus pistas salen de los
 *  interrogatorios del Calabozo; se rescatan venciendo la isla donde los tienen. Si la rescatada es una dama, puede
 *  aceptar casarse con el Rey; si es un noble, puede darte la mano de su hija en agradecimiento (si no, paga oro).
 *  Como esposas están entre las damas de la corte (≈3-5 %) y las princesas de la Z3/Z4 (25-40 %). */
export interface Bono { prod?: number; oro?: number; comida?: number; ataque?: number; animo?: number; consumo?: number }
export type IdCautivo = 'ondina' | 'salinas' | 'brisa' | 'coral' | 'perla' | 'ancla' | 'marea' | 'faro';
export interface DefCautivo { nombre: string; titulo: string; mujer: boolean; desc: string; /** si es un noble: su hija */ hija?: string;
  /** probabilidad de boda al rescatarlo (ella acepta / él te da a su hija) */ prob: number; bono: Bono; oro: number }
export const CAUTIVOS: Record<IdCautivo, DefCautivo> = {
  ondina: { nombre: 'Dama Ondina de Marbella', titulo: 'dama rescatada de los piratas', mujer: true, prob: 0.8, oro: 300, bono: { oro: 0.1, animo: 2 }, desc: 'Hija de armadores: sabe de rutas y de dinero.' },
  salinas: { nombre: 'Conde de las Salinas', titulo: 'hija del conde de las Salinas', mujer: false, hija: 'Lady Salmira', prob: 0.5, oro: 500, bono: { comida: 0.12, consumo: -0.05 }, desc: 'Dueño de salinas y pesquerías: su casa nunca pasa hambre.' },
  brisa: { nombre: 'Marquesa Brisa de Altamar', titulo: 'marquesa rescatada', mujer: true, prob: 0.7, oro: 350, bono: { prod: 0.1, animo: 1 }, desc: 'Llevaba los astilleros de su marido: ordena talleres como nadie.' },
  coral: { nombre: 'Barón del Arrecife', titulo: 'hija del barón del Arrecife', mujer: false, hija: 'Doña Coralina', prob: 0.45, oro: 450, bono: { prod: 0.06, oro: 0.06 }, desc: 'Comercia con coral y perlas en todos los puertos.' },
  perla: { nombre: 'Condesa Perla de Gaviotas', titulo: 'condesa rescatada', mujer: true, prob: 0.75, oro: 300, bono: { animo: 4, oro: 0.05 }, desc: 'Querida por el pueblo de la costa: donde va, hay fiesta.' },
  ancla: { nombre: 'Duque del Ancla', titulo: 'hija del duque del Ancla', mujer: false, hija: 'Lady Anclara', prob: 0.4, oro: 700, bono: { ataque: 0.1, animo: 1 }, desc: 'Viejo almirante: su hija creció entre marinos de guerra.' },
  marea: { nombre: 'Dama Marea de Corvo', titulo: 'dama rescatada', mujer: true, prob: 0.85, oro: 250, bono: { comida: 0.08, prod: 0.05 }, desc: 'Criada en una isla de huertos colgantes: hace florecer cualquier campo.' },
  faro: { nombre: 'Vizconde del Faro', titulo: 'hija del vizconde del Faro', mujer: false, hija: 'Doña Lucerna', prob: 0.55, oro: 400, bono: { ataque: 0.06, prod: 0.06 }, desc: 'Guardián de la costa: su hija sabe de vigías y de defensas.' },
};
export const ORDEN_CAUTIVOS = Object.keys(CAUTIVOS) as IdCautivo[];
export type OrigenCautiva = `cautiva_${IdCautivo}`;
export const origenDe = (id: IdCautivo) => `cautiva_${id}` as OrigenCautiva;
export const ORIGENES_CAUTIVAS = ORDEN_CAUTIVOS.map(origenDe);
export const cautivoDeOrigen = (o: string): IdCautivo | null => { const id = o.startsWith('cautiva_') ? o.slice(8) : ''; return (ORDEN_CAUTIVOS as string[]).includes(id) ? (id as IdCautivo) : null; };
export const novia = (id: IdCautivo) => { const d = CAUTIVOS[id]; return d.mujer ? d.nombre : d.hija!; };
/** El siguiente noble del que se tiene pista (los ya rescatados no se repiten). */
export const siguiente = (rescatados: string[], r: () => number): IdCautivo | null => { const q = ORDEN_CAUTIVOS.filter((x) => !rescatados.includes(x)); return q.length ? q[Math.floor(r() * q.length)] : null; };
/** Rescate: ¿hay boda? (si no, solo oro). */
export const rescatar = (id: IdCautivo, r: () => number) => ({ boda: r() < CAUTIVOS[id].prob, oro: CAUTIVOS[id].oro });
export const sumaBono = (b: Bono) => (b.prod ?? 0) + (b.oro ?? 0) + (b.comida ?? 0) + (b.ataque ?? 0) + (b.animo ?? 0) / 40 + -(b.consumo ?? 0);
