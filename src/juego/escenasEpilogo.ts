/** v0.99.147: EPÍLOGO jugable. Tras el final de una historia, una escena corta en el salón del trono de TU castillo:
 *  con boda (la primera mañana de casados), con legado (ella se despide) o trágico (lo que queda de ella). Texto generado
 *  con los datos de la historia (título del final, bono, protagonista), distinto para cada una de las 14 y de sus finales. */
import type { IdFinal, IdHist } from './historias';
import { HISTORIAS, textoBono, bonoFinal } from './historias';
import type { Actor, Escena, Paso } from './escenasCastillo';

const vacio: Paso[] = [];
const G = (id: string, en: Actor['en']): Actor => ({ id, nombre: 'Tu guardia', retrato: '💂', aspecto: 'guardia', en });

export type TipoEpilogo = 'boda' | 'legado' | 'tragico';
export const tipoEpilogo = (id: IdHist, fin: IdFinal): TipoEpilogo => fin === 'tragico' ? 'tragico' : HISTORIAS[id].finales[fin].esposa ? 'boda' : 'legado';

export function epilogoDe(id: IdHist, fin: IdFinal, ciudad: string): Escena {
  const h = HISTORIAS[id], f = h.finales[fin], n = h.dama.nombre, tb = textoBono(bonoFinal(id, fin)), tipo = tipoEpilogo(id, fin);
  const base = { id, cap: -3, sala: 'Tu salón del trono', lugar: 'castillo' as const, enCasa: true, tras: { a: vacio, b: vacio } };
  if (tipo === 'tragico') {
    return { ...base, sinDama: true, actores: [G('g1', 'g1'), G('g2', 'g2')],
      guion: [{ t: 'dice', q: 'narr', x: `Pasa el tiempo, pero el salón de ${ciudad} sigue callado. De «${h.titulo}» solo queda lo que cuentan los cantores: «${f.titulo}».` },
        { t: 'ir', a: 'arco', x: 'Entra en tu salón del trono.' },
        { t: 'dice', q: 'g1', x: `Majestad… han traído algo de ${n}. Lo dejaron sobre el trono sin decir nada.` },
        { t: 'dice', q: 'g2', x: 'Dicen que si hubierais llegado antes… No lo creáis. Hicisteis lo que pudisteis.' },
        { t: 'efecto', e: 'oscuro' },
        { t: 'dice', q: 'narr', x: 'La próxima vez, que no haya próxima vez: ahora sabes qué se pierde cuando el reino falla. Una historia nueva puede empezar mañana.' },
        { t: 'cumple' }],
      pistas: [{ en: 'biblio', nombre: 'Crónica', x: `Alguien ha escrito en tu libro de crónicas: «${f.titulo}». Debajo, una sola palabra: «Recuérdala».` },
        { en: 'capilla', nombre: 'Una vela', x: `Alguien ha encendido una vela por ${n}. Lleva horas ardiendo.` },
        { en: 'armeria', nombre: 'Lo que dejó', x: 'Sobre un soporte, algo suyo. Nadie se atreve a tocarlo.' }] };
  }
  const boda = tipo === 'boda';
  return { ...base, damaEn: 'vestibulo', actores: [G('g1', 'g1'), G('g2', 'g2')],
    guion: [{ t: 'dice', q: 'narr', x: boda ? `Han pasado unas semanas desde la boda. El castillo de ${ciudad} tiene otro aire: ${n} ha colgado en el salón algo de su tierra y la guardia ya la llama «Majestad».` : `Tu historia con ${n} ha terminado, pero ella pasa por tu castillo antes de despedirse.` },
      { t: 'ir', a: 'arco', x: 'Entra en tu salón del trono.' }, { t: 'mueve', q: 'dama', a: 'izq' },
      { t: 'dice', q: 'g1', x: boda ? `¡Su Majestad ${n}! La cocina pregunta si queréis lo de siempre.` : `Majestad, ${n} pidió veros antes de partir.` },
      { t: 'habla', q: 'dama', x: `Habla con ${n}.` },
      { t: 'dice', q: 'dama', x: boda ? `«${f.titulo}». Así lo cantarán, dicen. Yo solo sé que ya no tengo que huir de nadie, y que el sitio a tu lado es mío.` : `«${f.titulo}». No es todo lo que soñé, pero lo elegimos juntos y no me arrepiento.` },
      ...(tb ? [{ t: 'dice', q: 'dama', x: boda ? `Dicen que mi presencia en tu corte trae ${tb}. Que sea la primera de muchas cosas buenas.` : `Dejo algo en tu reino: ${tb}. Mientras yo viva, no se perderá.` } as Paso] : []),
      { t: 'dice', q: 'dama', x: boda ? 'Y ahora, mi rey: hay un reino que gobernar. Pero esta noche, cena conmigo.' : 'Si algún día necesitas a alguien que no mire atrás, ya sabes dónde encontrarme.' },
      boda ? { t: 'efecto', e: 'luz' } : { t: 'gesto', q: 'dama', g: 'sale' },
      boda ? { t: 'gesto', q: 'g1', g: 'salta' } : { t: 'efecto', e: 'luz' },
      { t: 'cumple' }],
    pistas: [{ en: 'biblio', nombre: 'Crónica del reino', x: `Una página nueva: «${h.titulo}. ${f.titulo}». La tinta aún está fresca.` },
      { en: 'capilla', nombre: 'Recuerdo de su tierra', x: boda ? `${n} ha colocado aquí algo de su casa. Ya huele a hogar.` : `${n} ha dejado aquí algo suyo, por si vuelve.` },
      { en: 'armeria', nombre: 'Estandarte', x: h.finales[fin].texto.slice(0, 110) + '…' }] };
}
