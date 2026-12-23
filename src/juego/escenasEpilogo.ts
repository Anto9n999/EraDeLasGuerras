/** v0.99.147: EPÍLOGO jugable. Tras el final de una historia, una escena corta en el salón del trono de TU castillo:
 *  con boda (la primera mañana de casados), con legado (ella se despide) o trágico (lo que queda de ella). Texto generado
 *  con los datos de la historia (título del final, bono, protagonista), distinto para cada una de las 14 y de sus finales. */
import type { IdFinal, IdHist } from './historias';
import { HISTORIAS, textoBono, bonoFinal } from './historias';
import type { Actor, Escena, Paso } from './escenasCastillo';

const vacio: Paso[] = [];
const G = (id: string, en: Actor['en']): Actor => ({ id, nombre: 'Tu guardia', retrato: '💂', aspecto: 'guardia', en });

/** Las primeras frases enteras de un texto (sin cortar palabras ni comillas). */
export function recorte(t: string, max = 170): string {
  let r = ''; for (const f of t.match(/[^.!?…]*(?:«[^»]*»[^.!?…]*)*[.!?…]+»?\s*/g) ?? [t]) { if (r && (r + f).length > max) break; r += f; }
  return r.trim();
}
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
      { en: 'armeria', nombre: 'Estandarte', x: recorte(h.finales[fin].texto) }] };
}

/** v0.99.148: LA ESPOSA VIVE EN TU CASTILLO. Visita libre al salón del trono: ella charla (una frase suya al azar de la historia + una de su rango). */
export const FRASES_RANGO = {
  reina: ['Hoy he despachado a tres embajadores. La corona pesa menos cuando se reparte.', 'El pueblo ya no me llama «la extranjera». Me llama «la Reina». Me gusta.', 'He leído las cuentas del reino. Hablaremos de ellas… después de cenar.', 'Cada vez que te veo salir con la espada, cuento los días hasta que vuelvas. No lo repitas.'],
  consorte: ['No llevo corona, pero el reino me oye igual: aprendí que mandar es escuchar primero.', 'Dicen que la Reina es otra. Yo no me quejo: tengo tu confianza, y eso no se turna.', 'Me gusta este salón cuando no hay audiencias. Parece de verdad una casa.', 'Si necesitas consejo, no esperes a que te lo pida el trono.'],
} as const;
export function visitaDe(id: IdHist, reina: boolean, charla: string, azar = Math.random()): Escena {
  const h = HISTORIAS[id], n = h.dama.nombre, lista = FRASES_RANGO[reina ? 'reina' : 'consorte'], r = lista[Math.floor(azar * lista.length) % lista.length];
  return { id, cap: -4, sala: 'Tu salón del trono', lugar: 'castillo', enCasa: true, damaEn: 'trono', tras: { a: vacio, b: vacio }, actores: [G('g1', 'g1'), G('g2', 'g2')],
    guion: [{ t: 'dice', q: 'narr', x: `${n} está en el salón del trono, ${reina ? 'sentada junto al trono, como Reina' : 'leyendo junto a una ventana'}. Alza la vista cuando entras.` },
      { t: 'ir', a: 'arco', x: 'Entra en tu salón del trono.' }, { t: 'mueve', q: 'dama', a: 'izq' },
      { t: 'habla', q: 'dama', x: `Habla con ${n}.` },
      { t: 'dice', q: 'dama', x: r }, { t: 'dice', q: 'dama', x: charla },
      { t: 'dice', q: 'rey', x: 'Me alegra tenerte aquí.' },
      { t: 'dice', q: 'dama', x: 'Y a mí que vuelvas entero. Anda, el reino puede esperar un rato… un rato.' },
      { t: 'efecto', e: 'luz' }, { t: 'cumple' }],
    pistas: [{ en: 'biblio', nombre: 'Su libro', x: `Un libro de su tierra, con una flor seca entre las páginas. ${n} lo relee cuando cree que nadie la ve.` },
      { en: 'capilla', nombre: 'Un retrato', x: 'Alguien ha pintado un retrato de los dos, algo torcido. La guardia jura que no sabe quién fue.' },
      { en: 'armeria', nombre: 'Tu capa, remendada', x: 'Alguien ha cosido el desgarrón de tu capa. Con hilo de otro color. A propósito.' }] };
}

/** v0.99.180: tu salón del trono, sin visita: para pasearlo y DECORARLO con los muebles ganados. */
export function salonPropio(reino: string): Escena {
  return { id: 'marfil', cap: -5, sala: `Salón del trono de ${reino}`, lugar: 'castillo', enCasa: true, sinDama: true, tras: { a: vacio, b: vacio }, actores: [G('g1', 'g1'), G('g2', 'g2')],
    guion: [{ t: 'dice', q: 'narr', x: 'Tu castillo por dentro: crece al mejorar el castillo. En «Decorar» fabricas adornos y los colocas.' },
      { t: 'cumple' }],
    pistas: [] };
}
