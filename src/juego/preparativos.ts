// v0.99.39: preparativos de defensa ENTRE hordas. Mientras no hay horda, el Rey compra preparativos de un solo uso
// que se gastan en la siguiente: aceite hirviendo en las murallas, estacas afiladas, cañón de vapor, tambores de
// guerra y curanderos. Así cada horda se prepara (decisión con coste), no solo se aguanta.
import type { Recurso } from './economia';

export type IdPrep = 'aceite' | 'estacas' | 'canon_vapor' | 'tambores' | 'curanderos';
export interface DefPrep { nombre: string; icono: string; desc: string; era: number; muro?: boolean; coste: (era: number) => Partial<Record<Recurso, number>> }
export const PREPS: Record<IdPrep, DefPrep> = {
  estacas: { icono: '🪵', nombre: 'Estacas afiladas', era: 1, desc: 'Cada enemigo que entra en tu territorio se clava unas estacas: daño grande una vez.', coste: (e) => ({ madera: 60 * e }) },
  curanderos: { icono: '🌿', nombre: 'Curanderos', era: 1, desc: 'Tus tropas recuperan vida poco a poco durante la horda.', coste: (e) => ({ comida: 80 * e }) },
  aceite: { icono: '🫕', nombre: 'Aceite hirviendo', era: 2, muro: true, desc: 'Los enemigos pegados a tus murallas se queman cada segundo.', coste: (e) => ({ madera: 40 * e, comida: 40 * e }) },
  tambores: { icono: '🥁', nombre: 'Tambores de guerra', era: 2, desc: '+20 % de ataque a todas tus tropas durante la horda.', coste: (e) => ({ oro: 60 * e }) },
  canon_vapor: { icono: '💥', nombre: 'Cañón de vapor', era: 3, desc: 'Un cañón en el castillo dispara cada 2,5 s al enemigo más cercano dentro del territorio.', coste: (e) => ({ hierro: 30 * e, carbon: 30 * e }) },
};
export const ORDEN_PREPS = Object.keys(PREPS) as IdPrep[];

/** Valores de combate (por era). */
export const ACEITE_DPS = (era: number) => 6 + 4 * era;
export const ACEITE_R = 2.2;
export const ESTACAS_DANO = (era: number) => 25 + 15 * era;
export const CANON_DANO = (era: number) => 40 + 25 * era, CANON_CADA = 2.5;
export const TAMBORES = 0.2;
export const CURA_PS = (era: number) => 1.5 + era;

export interface EstadoPrep { listos: IdPrep[]; activos: IdPrep[]; usados: number }
export const nuevo = (): EstadoPrep => ({ listos: [], activos: [], usados: 0 });
export const normalizar = (e?: Partial<EstadoPrep>): EstadoPrep => ({ listos: (e?.listos ?? []).filter((p) => p in PREPS), activos: (e?.activos ?? []).filter((p) => p in PREPS), usados: e?.usados ?? 0 });

export function motivoNo(e: EstadoPrep, id: IdPrep, era: number, hordaEnCurso: boolean, tieneMuro: boolean): string | null {
  const d = PREPS[id];
  if (hordaEnCurso) return 'Hay una horda en curso: se prepara entre hordas';
  if (era < d.era) return `Desde la era ${d.era}`;
  if (d.muro && !tieneMuro) return 'Necesitas murallas';
  if (e.listos.includes(id)) return 'Ya está listo para la próxima horda';
  return null;
}
export function comprar(e: EstadoPrep, id: IdPrep) { if (!e.listos.includes(id)) e.listos.push(id); }
/** Empieza la horda: lo preparado entra en acción. */
export function empezar(e: EstadoPrep) { e.activos = e.listos; e.listos = []; e.usados += e.activos.length; return e.activos; }
export function acabar(e: EstadoPrep) { e.activos = []; }
export const activo = (e: EstadoPrep, id: IdPrep) => e.activos.includes(id);
