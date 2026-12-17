/** v0.99.148: EXPRESIONES de los retratos. La emoción de una frase se adivina por sus palabras (lógica pura, con test). */
export type Emocion = 'normal' | 'alegre' | 'triste' | 'enfadada' | 'sorpresa';
export const EMOCIONES: Emocion[] = ['normal', 'alegre', 'triste', 'enfadada', 'sorpresa'];
const REGLAS: [Emocion, RegExp][] = [
  ['sorpresa', /\?!|!\?|¿qué\b|increíble|no puede ser|¿tú\?|¿cómo\?/i],
  ['enfadada', /traici|mentir|maldit|castig|venganza|arder|ardan|quemar|sangre|exijo|exigi|no perdono|¡no\b|insolen|desertor|a los hornos|os clavar|te hundo/i],
  ['triste', /muert|perd[ií]|lágrim|llor|lo siento|huir|miedo|adiós|culpa|sola\b|no volver|cadena|jaula|hambre|fiebre|ya no tengo|lamento|olvid/i],
  ['alegre', /gracias|boda|casar|feliz|juntos|hogar|viva\b|¡viva|amor|sonr|brindis|fiesta|cena conmigo|mi rey|no me arrepiento|me alegro|bien hecho|victoria/i],
];
export function emocionDe(texto: string): Emocion { for (const [e, r] of REGLAS) if (r.test(texto)) return e; return 'normal'; }
