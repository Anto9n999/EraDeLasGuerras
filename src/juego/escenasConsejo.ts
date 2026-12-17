/** v0.99.134: SALA DEL CONSEJO de tu propio castillo, para los capítulos de «operación secreta» del modo historia.
 *  En vez de pulsar un botón, el Rey entra en su castillo, habla con su jefe de espías, lee los informes escondidos por las
 *  salas (cada uno sube la probabilidad de éxito) y da la orden. La orden es la MISMA que el botón del panel
 *  (`lanzarOperacion`): si no entras, la historia sigue igual. Usa el motor de escenas del castillo. */
import type { IdHist } from './historias';
import type { Escena } from './escenasCastillo';

/** Probabilidad extra por cada informe leído (hasta 3). */
export const EXTRA_INFORME = 0.05;
export interface DatosOperacion { nombre: string; icono: string; ayuda: { tipo: string; nombre: string }[] }

export function consejoDe(id: IdHist, cap: number, op: DatosOperacion, texto: string, reino: string, prob: number, faltan: string[]): Escena {
  const pr = Math.round(prob * 100);
  return { id, cap, lugar: 'castillo', sala: 'Sala del consejo', sinDama: true,
    actores: [{ id: 'espia', nombre: 'Tu jefe de espías', retrato: '🕵️', aspecto: 'consejero', en: 'mapas' },
      { id: 'capitan', nombre: 'Capitán de tu guardia', retrato: '💂', aspecto: 'guardia', en: 'g1' },
      { id: 'escriba', nombre: 'Escriba real', retrato: '📜', aspecto: 'criado', en: 'izq2' }],
    guion: [{ t: 'dice', q: 'narr', x: `Tu propio castillo. En la sala de mapas te espera el jefe de espías con un plan: «${op.icono} ${op.nombre}».` },
      { t: 'ir', a: 'arco', x: 'Entra en el salón del trono.' },
      { t: 'dice', q: 'capitan', x: 'Majestad. El jefe de espías os espera en la sala de mapas, a la derecha. Dice que no puede esperar.' },
      { t: 'habla', q: 'espia', x: 'Ve a la sala de mapas y habla con el jefe de espías.' },
      { t: 'dice', q: 'espia', x: texto },
      { t: 'dice', q: 'espia', x: `Ahora mismo hay un ${pr} % de que salga bien.${faltan.length ? ` Con ${faltan.join(' y ')} sería más fácil.` : ' Tenemos todo lo que hace falta.'} Hay informes de ${reino} en la biblioteca, en la armería y en la capilla: cada uno que leas, mejor saldrá.` },
      { t: 'ir', a: 'pie_trono', x: 'Cuando hayas leído los informes que quieras, ve al pie del trono a dar la orden.' },
      { t: 'dice', q: 'rey', x: 'Adelante. Y que nadie sepa nunca que la orden salió de esta sala.' },
      { t: 'cumple' }],
    tras: { a: [], b: [] },
    pistas: [{ en: 'biblio', nombre: 'Informe de un infiltrado', x: `Un infiltrado en ${reino} cuenta a qué hora cambian las guardias y quién bebe de más. (+${Math.round(EXTRA_INFORME * 100)} % de éxito)` },
      { en: 'armeria', nombre: 'Mapa de patrullas', x: `Las patrullas de ${reino}, marcadas con alfileres: hay un hueco cada noche, justo antes del alba. (+${Math.round(EXTRA_INFORME * 100)} % de éxito)` },
      { en: 'capilla', nombre: 'Lista de sobornos', x: `Nombres de gente de ${reino} que acepta oro sin hacer preguntas. Caros, pero útiles. (+${Math.round(EXTRA_INFORME * 100)} % de éxito)` }] };
}
