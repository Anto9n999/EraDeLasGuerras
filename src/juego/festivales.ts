/** v0.99.110: FESTIVALES POR ESTACIÓN (lógica pura). Una vez por estación puedes celebrar el festival de la temporada:
 *  siembra (primavera), sol (verano), cosecha (otoño) y luces (invierno). Cuesta comida y oro según los vecinos,
 *  dura un rato y da ánimo, algo de oro y una ciudad llena de luces, confeti y fuegos por la noche. */
export type EstFes = 'primavera' | 'verano' | 'otono' | 'invierno';
export interface Festival { nombre: string; icono: string; desc: string; colores: string[]; animo: number; oro: number }
export const FESTIVALES: Record<EstFes, Festival> = {
  primavera: { nombre: 'Fiesta de la Siembra', icono: '🌸', desc: 'Flores en las calles y bailes en la plaza.', colores: ['#f08ab8', '#fff0a0', '#a8e070'], animo: 6, oro: 0.08 },
  verano: { nombre: 'Festival del Sol', icono: '☀', desc: 'Torneos, música y farolillos hasta la madrugada.', colores: ['#ffd24a', '#ff8a3a', '#fff6c0'], animo: 7, oro: 0.12 },
  otono: { nombre: 'Fiesta de la Cosecha', icono: '🍂', desc: 'Mesas largas con lo recogido: la comida alegra a todos.', colores: ['#e08a2a', '#c8502a', '#e8c04a'], animo: 6, oro: 0.08 },
  invierno: { nombre: 'Fiesta de las Luces', icono: '🎄', desc: 'Antorchas y fuegos para vencer a la noche más larga.', colores: ['#9fd8ff', '#ffffff', '#ffd870'], animo: 8, oro: 0.1 },
};
export interface EstadoFes { fin: number; tipo: EstFes | null; ultimaIdx: number; celebrados: number }
export const nuevoFes = (): EstadoFes => ({ fin: 0, tipo: null, ultimaIdx: -1, celebrados: 0 });
export const normalizarFes = (x?: Partial<EstadoFes>): EstadoFes => ({ ...nuevoFes(), ...(x ?? {}) });
/** Segundos (reales) que dura el festival. */
export const DURACION = 240;
export const coste = (poblacion: number) => ({ comida: Math.max(40, poblacion * 3), oro: Math.max(60, poblacion * 4) });
export const enCurso = (s: EstadoFes, ahora: number) => !!s.tipo && s.fin > ahora;
export type Resultado = { ok: boolean; aviso: string };
/** Empieza el festival de la estación si no hay otro y no se celebró ya en esta estación. */
export function celebrar(s: EstadoFes, est: EstFes, idxEstacion: number, ahora: number, tiene: { comida: number; oro: number }, poblacion: number): Resultado & { coste?: { comida: number; oro: number } } {
  if (enCurso(s, ahora)) return { ok: false, aviso: 'Ya hay un festival en marcha.' };
  if (s.ultimaIdx === idxEstacion) return { ok: false, aviso: 'Ya celebraste el festival de esta estación: espera a la siguiente.' };
  const c = coste(poblacion);
  if (tiene.comida < c.comida || tiene.oro < c.oro) return { ok: false, aviso: `Un festival cuesta ${c.comida} de comida y ${c.oro} de oro.` };
  s.tipo = est; s.fin = ahora + DURACION * 1000; s.ultimaIdx = idxEstacion; s.celebrados++;
  return { ok: true, aviso: `${FESTIVALES[est].icono} ¡${FESTIVALES[est].nombre}! ${FESTIVALES[est].desc}`, coste: c };
}
export function efectos(s: EstadoFes, ahora: number): { animo: number; oro: number } {
  if (!enCurso(s, ahora) || !s.tipo) return { animo: 0, oro: 0 };
  return { animo: FESTIVALES[s.tipo].animo, oro: FESTIVALES[s.tipo].oro };
}
