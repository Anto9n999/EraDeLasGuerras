/** v0.99.177 (Frostpunk, idea C): Libro de Leyes del Norte. Se firman en la Casa de Ultramar (oficina colonial) y
 *  valen para TODAS las colonias. Cambian lo que se permite en el horario de cada colonia (horas de trabajo máximas)
 *  y cómo se viven los turnos: heridos, muertos y ocio. Algunas leyes son incompatibles entre sí (se elige una).
 *  Módulo puro. */

export type IdLey = 'turnos_largos' | 'turno_emergencia' | 'casa_curacion' | 'tratamiento_radical' | 'cementerio' | 'fosa_nieve' | 'arena_pelea' | 'taberna_colonos';
export interface Ley { nombre: string; icono: string; desc: string; oro: number; requiere?: IdLey; contra?: IdLey }
export const LEYES: Record<IdLey, Ley> = {
  turnos_largos: { nombre: 'Turnos largos', icono: '⏱', desc: 'El horario de las colonias puede tener hasta 14 h de trabajo (sin ley, 10 h).', oro: 400 },
  turno_emergencia: { nombre: 'Turno de emergencia', icono: '🚨', desc: 'Hasta 18 h de trabajo. Cada hora por encima de 14 enfada el doble.', oro: 900, requiere: 'turnos_largos' },
  casa_curacion: { nombre: 'Casa de curación', icono: '🛏', desc: 'Cada cama atiende a dos heridos, pero se curan más despacio (×1,5).', oro: 500, contra: 'tratamiento_radical' },
  tratamiento_radical: { nombre: 'Tratamiento radical', icono: '🪚', desc: 'Los heridos con cama se curan en la mitad de tiempo y a los que no tienen cama se les amputa en vez de dejarlos morir (con el Taller de Prótesis vuelven a trabajar). A la gente le da miedo: +0,3 % de descontento por minuto.', oro: 500, contra: 'casa_curacion' },
  cementerio: { nombre: 'Cementerio', icono: '✝', desc: 'Enterrar a los muertos con respeto: cada muerto enfada la mitad.', oro: 600, contra: 'fosa_nieve' },
  fosa_nieve: { nombre: 'Fosa en la nieve', icono: '❄', desc: 'Barata: cada muerto enfada un 25 % menos y se olvida antes.', oro: 200, contra: 'cementerio' },
  arena_pelea: { nombre: 'Arena de peleas', icono: '🥊', desc: 'Las horas de ocio calman el doble, pero hay un 10 % más de accidentes.', oro: 350, contra: 'taberna_colonos' },
  taberna_colonos: { nombre: 'Taberna de colonos', icono: '🍺', desc: 'Las horas de ocio calman el doble, pero se produce un 5 % menos (resaca).', oro: 350, contra: 'arena_pelea' },
};
export const IDS_LEY = Object.keys(LEYES) as IdLey[];

export interface EfLeyes { maxTrabajo: number; camasMult: number; curaMult: number; muertoMult: number; olvidoMult: number; ocioMult: number; accMult: number; prodMult: number; animoExtra: number; emergencia: boolean }
export function efectos(leyes: readonly string[] = []): EfLeyes {
  const t = (id: IdLey) => leyes.includes(id);
  return {
    maxTrabajo: t('turno_emergencia') ? 18 : t('turnos_largos') ? 14 : 10,
    camasMult: t('casa_curacion') ? 2 : 1,
    curaMult: t('casa_curacion') ? 1.5 : t('tratamiento_radical') ? 0.5 : 1,
    muertoMult: t('cementerio') ? 0.5 : t('fosa_nieve') ? 0.75 : 1,
    olvidoMult: t('fosa_nieve') ? 0.7 : 1,
    ocioMult: t('arena_pelea') || t('taberna_colonos') ? 2 : 1,
    accMult: t('arena_pelea') ? 1.1 : 1,
    prodMult: t('taberna_colonos') ? 0.95 : 1,
    animoExtra: t('tratamiento_radical') ? 0.3 : 0,
    emergencia: t('turno_emergencia'),
  };
}
/** Por qué no se puede firmar (o null). */
export function motivoFirmar(leyes: readonly string[], id: IdLey, oro: number, casaUltramar: boolean): string | null {
  const l = LEYES[id];
  if (!casaUltramar) return 'Las leyes se firman en la Casa de Ultramar: constrúyela primero.';
  if (leyes.includes(id)) return 'Ya está firmada.';
  if (l.requiere && !leyes.includes(l.requiere)) return `Antes hay que firmar «${LEYES[l.requiere].nombre}».`;
  if (l.contra && leyes.includes(l.contra)) return `Es incompatible con «${LEYES[l.contra].nombre}».`;
  if (oro < l.oro) return `Cuesta ${l.oro} de oro.`;
  return null;
}
/** Las leyes no se pueden derogar (como en Frostpunk): se firma pensándolo bien. */
export const normalizarLeyes = (x: unknown): IdLey[] => (Array.isArray(x) ? x.filter((k): k is IdLey => IDS_LEY.includes(k as IdLey)) : []);
