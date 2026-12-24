/** I015: palabras de taller que no debe ver el jugador («Z4», «tier 2», «XP»). Los datos las siguen usando por dentro;
 *  aquí se cambian al pintar cualquier texto, así también valen las frases que se escriban mañana. */
const ZONA: Record<string, [el: string, nombre: string]> = { 1: ['el', 'Continente'], 2: ['el', 'Mar del Poniente'], 3: ['las', 'Tierras Reinadas'], 4: ['el', 'Norte helado'], 5: ['las', 'Cuevas del sur'] };
const mayus = (t: string) => t[0].toUpperCase() + t.slice(1);
const HAY = /\bZ[1-5]\b|\b[Tt]iers?\b|\bXP\b/;
export function palabrasClaras(t: string): string {
  if (!HAY.test(t)) return t;
  return t
    .replace(/\s*\(Z[1-5]\)/g, '') // ya va detrás del nombre del sitio
    .replace(/(?<!\bla )\bZ[1-5](?:,| ·)\s*(\p{L})/gu, (_, a: string) => a.toUpperCase()) // «Z2, el Mar del Poniente», «Z2 · Piratas»
    .replace(/\b(de|a|en|En|De|A) la Z([1-5])\b/g, (_, p: string, z: string) => { const [el, n] = ZONA[z]; return el === 'el' && /^(de|a)$/i.test(p) ? `${p === 'De' ? 'Del' : p === 'A' ? 'Al' : p === 'de' ? 'del' : 'al'} ${n}` : `${p} ${el} ${n}`; })
    .replace(/\b([Ll])a Z([1-5])\b/g, (_, l: string, z: string) => { const [el, n] = ZONA[z]; return `${l === 'L' ? mayus(el) : el} ${n}`; })
    .replace(/\bZ([1-5])\b/g, (_, z: string) => ZONA[z][1])
    .replace(/\bdel tier\b/g, 'de la categoría').replace(/\bal tier\b/g, 'a la categoría').replace(/\b([Ee])l tier\b/g, (_, e: string) => (e === 'E' ? 'La categoría' : 'la categoría')).replace(/\blos tiers\b/g, 'las categorías')
    .replace(/\btiers\b/g, 'categorías').replace(/\bTier\b/g, 'Categoría').replace(/\btier\b/g, 'categoría')
    .replace(/\bXP\b/g, 'experiencia');
}
