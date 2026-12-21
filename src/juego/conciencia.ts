// v0.99.364: la conciencia del Rey. Un eje de -100 (tirano) a +100 (justo) que se mueve con cada decisión moral:
// esclavizar, liberar, saquear, desterrar, ayudar a aldeas... La gente lo recuerda: los consejeros, el compañero y el
// pueblo lo comentan, el título del Rey cambia, el final de la partida es distinto y abre clases ocultas (v0.99.365).

export type Banda = 'santo' | 'justo' | 'ambiguo' | 'duro' | 'tirano';
export interface Hecho { motivo: string; n: number; dia: number }
export interface EstadoConciencia { valor: number; hechos: Hecho[]; buenos: number; malos: number }

export const MAX = 100, HECHOS_MAX = 12;
export const nuevo = (): EstadoConciencia => ({ valor: 0, hechos: [], buenos: 0, malos: 0 });
export function normalizar(e?: Partial<EstadoConciencia>): EstadoConciencia {
  const v = Number(e?.valor);
  return {
    valor: Number.isFinite(v) ? Math.max(-MAX, Math.min(MAX, Math.round(v))) : 0,
    hechos: Array.isArray(e?.hechos) ? e!.hechos.filter((h) => h && typeof h.motivo === 'string' && Number.isFinite(h.n)).slice(-HECHOS_MAX) : [],
    buenos: Math.max(0, Math.floor(Number(e?.buenos) || 0)), malos: Math.max(0, Math.floor(Number(e?.malos) || 0)),
  };
}

/** Cuánto pesa cada decisión. Positivo = bondad, negativo = crueldad. */
export const PESO = {
  esclavizar: -8, liberar: 6, amenazar: -4, sobornar: -2,
  ayudar_aldea: 3, proteger_aldea: 4, anexionar_aldea: -3,
  infantil_si: -10, infantil_no: 4,
  conjura_comprar: -2, conjura_desterrar: -4, conjura_encarcelar: 1,
  saquear: -5, liberar_bestia: 2, liberar_dragon: 5,
  rival_ejecutar: -6, rival_perdonar: 6, rival_desterrar: 1,
} as const;
export type Motivo = keyof typeof PESO;
export const TEXTO_MOTIVO: Record<Motivo, string> = {
  esclavizar: 'esclavizaste a vecinos', liberar: 'liberaste a esclavos', amenazar: 'amenazaste al pueblo', sobornar: 'compraste voluntades con oro',
  ayudar_aldea: 'ayudaste a una aldea', proteger_aldea: 'protegiste a una aldea', anexionar_aldea: 'anexionaste una aldea',
  infantil_si: 'permitiste el trabajo infantil', infantil_no: 'prohibiste el trabajo infantil',
  conjura_comprar: 'compraste a un traidor', conjura_desterrar: 'desterraste a un noble', conjura_encarcelar: 'juzgaste a un traidor',
  saquear: 'saqueaste una ciudad', liberar_bestia: 'devolviste una bestia a la naturaleza', liberar_dragon: 'dejaste libre a un dragón',
  rival_ejecutar: 'ejecutaste a tu rival', rival_perdonar: 'perdonaste a tu rival', rival_desterrar: 'desterraste a tu rival',
};

/** Suma a la conciencia. Los extremos cuestan más de mover (rendimientos decrecientes). Devuelve el cambio real. */
export function sumar(e: EstadoConciencia, m: Motivo, dia = 0): number {
  const n = PESO[m], antes = e.valor;
  const freno = Math.sign(n) === Math.sign(e.valor) ? 1 - Math.abs(e.valor) / (MAX * 1.6) : 1;
  e.valor = Math.max(-MAX, Math.min(MAX, Math.round(e.valor + n * freno)));
  const d = e.valor - antes;
  if (n > 0) e.buenos++; else e.malos++;
  e.hechos.push({ motivo: m, n: d, dia }); if (e.hechos.length > HECHOS_MAX) e.hechos.shift();
  return d;
}

export function banda(v: number): Banda { return v >= 60 ? 'santo' : v >= 20 ? 'justo' : v > -20 ? 'ambiguo' : v > -60 ? 'duro' : 'tirano'; }
export const esBueno = (v: number) => v >= 20, esMalo = (v: number) => v <= -20, esAmbiguo = (v: number) => v > -20 && v < 20;
/** Ambiguo de verdad: muchas decisiones de los dos lados, no solo no hacer nada. */
export const esCalculador = (e: EstadoConciencia) => esAmbiguo(e.valor) && e.buenos >= 5 && e.malos >= 5;

export const TITULO: Record<Banda, string> = { santo: 'el Bienamado', justo: 'el Justo', ambiguo: 'el Astuto', duro: 'el Severo', tirano: 'el Cruel' };
export function titulo(e: EstadoConciencia): string { return e.buenos + e.malos === 0 ? 'el Nuevo' : TITULO[banda(e.valor)]; }
export const COLOR: Record<Banda, string> = { santo: '#e8d070', justo: '#7cc070', ambiguo: '#b0a890', duro: '#c08050', tirano: '#c83a2a' };

/** Efectos pequeños pero reales: el pueblo trabaja más contento con un rey justo; el miedo da más impuestos y menos ánimo. */
export function efectos(v: number): { animo: number; oro: number; reclutar: number } {
  const b = banda(v);
  return b === 'santo' ? { animo: 6, oro: 0, reclutar: 0.1 } : b === 'justo' ? { animo: 3, oro: 0, reclutar: 0.05 }
    : b === 'ambiguo' ? { animo: 0, oro: 0.03, reclutar: 0 } : b === 'duro' ? { animo: -3, oro: 0.06, reclutar: 0 } : { animo: -6, oro: 0.12, reclutar: -0.1 };
}

/** Lo que dice cada voz del reino según la conciencia. */
export const VOCES: Record<'consejero' | 'companero' | 'pueblo' | 'enemigo', Record<Banda, string[]>> = {
  consejero: {
    santo: ['Majestad, nunca había visto a la corte tan unida. Os seguirían a cualquier parte.', 'Los nobles murmuran que sois demasiado blando. Yo creo que sois lo que el reino necesitaba.'],
    justo: ['Vuestras decisiones son firmes y limpias. Eso se nota en las calles.', 'Un rey justo tiene menos enemigos dentro de sus muros.'],
    ambiguo: ['Nadie sabe a qué atenerse con vos, majestad. Eso puede ser un arma... o una debilidad.', 'Un día dais pan y al siguiente cadenas. La corte os teme y os admira a la vez.'],
    duro: ['La mano dura mantiene el orden, majestad, pero el pueblo empieza a callar cuando pasáis.', 'Recaudamos más que nunca. Aun así, os aconsejo no tensar más la cuerda.'],
    tirano: ['Majestad... he oído que en las tabernas brindan por vuestra muerte. Os lo digo porque nadie más se atreve.', 'El miedo llena las arcas, pero vacía los corazones. Cuidaos de los vuestros.'],
  },
  companero: {
    santo: ['te mira con orgullo y se pega a tu pierna.', 'ronronea a tu lado: sabe que eres de fiar.'],
    justo: ['camina contento junto a ti.', 'mueve la cola cuando pasas.'],
    ambiguo: ['te observa con la cabeza ladeada, como si no te entendiera del todo.', 'duda un momento antes de seguirte.'],
    duro: ['se aparta un poco cuando levantas la voz.', 'te sigue, pero ya no juega como antes.'],
    tirano: ['agacha la cabeza cuando te acercas.', 'tiembla al oír tus pasos.'],
  },
  pueblo: {
    santo: ['¡Larga vida al Rey! Mis hijos comen gracias a él.', 'Dicen que el Rey liberó a los esclavos con sus propias manos.'],
    justo: ['Es un buen rey. Duro cuando toca, pero justo.', 'Con este rey se puede vivir tranquilo.'],
    ambiguo: ['¿El Rey? Hoy te ayuda y mañana te cobra el doble. Nunca se sabe.', 'Unos le adoran y otros le temen. Yo no me fío.'],
    duro: ['Mejor no llamar la atención de los guardias del Rey.', 'Pago lo que me piden y callo.'],
    tirano: ['Ssst... no digas su nombre en voz alta.', 'Mi vecino desapareció. Dicen que habló mal del Rey.'],
  },
  enemigo: {
    santo: ['¡El rey bondadoso! Tu blandura será tu tumba.'], justo: ['Dicen que eres justo. Veremos si tu espada también lo es.'],
    ambiguo: ['Ni tus aliados saben qué piensas. Me gusta.'], duro: ['Tienes fama de mano de hierro. Yo también.'],
    tirano: ['Hasta los míos te llaman el Cruel. Por fin un rival a mi altura.'],
  },
};
export function voz(quien: keyof typeof VOCES, v: number, azar = Math.random()): string { const l = VOCES[quien][banda(v)]; return l[Math.floor(azar * l.length) % l.length]; }

/** El final del reino según la conciencia (se suma al final de la partida). */
export const FINAL: Record<Banda, { titulo: string; texto: string }> = {
  santo: { titulo: 'El Rey Bienamado', texto: 'Generaciones después, los niños aún cantan tu nombre. Las estatuas que el pueblo levantó en tu honor nadie las mandó hacer.' },
  justo: { titulo: 'El Rey Justo', texto: 'Tu reino se recuerda como un tiempo de leyes claras y pan en la mesa. Tus herederos tendrán un ejemplo difícil de igualar.' },
  ambiguo: { titulo: 'El Rey Astuto', texto: 'Los cronistas no se ponen de acuerdo: ¿fuiste un salvador o un calculador sin alma? Quizá las dos cosas. El reino sobrevivió, y eso es lo que cuenta.' },
  duro: { titulo: 'El Rey de Hierro', texto: 'Ganaste la guerra a golpe de orden y castigo. El reino es fuerte, pero en las calles se habla en voz baja.' },
  tirano: { titulo: 'El Rey Cruel', texto: 'Venciste, y nadie se atreve a decir lo contrario. Pero cuando caigas, nadie llorará. Ya se oyen conjuras en la sombra.' },
};
export const finalDe = (v: number) => FINAL[banda(v)];
