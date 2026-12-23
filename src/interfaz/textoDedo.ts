/** Con el dedo no hay teclado ni ratón: los textos del juego que nombran teclas o clics se cambian al pintarlos («pulsa E» → «toca el
 *  botón de acción»). Función pura; la usan los avisos, los rótulos del mapa y todo el HTML (render/iconos.ts, `vigilar`). */
const TECLA = '(?:[A-ZÑ]|Esc|Enter|Intro|Tab|Espacio|F\\d{1,2}|(?:Mayús|Ctrl)\\s?\\+\\s?[A-Z]|⇧[A-Z])';
/** criba rápida: casi ningún texto nombra teclas, y esto se mira en cada letrero */
const CRIBA = new RegExp(`[Cc]lic|[Rr]atón|[Cc]ursor|\\b(?:Esc|Enter|Intro|Mayús|Ctrl)\\b|⇧|[Rr]ueda|[Pp]ulsa|\\(${TECLA}[ ),]|· [A-Z]\\d?$|· R para`);
const may = (m: string, t: string) => (/^[A-ZÁÉÍÓÚÑ]/.test(m) ? t[0].toUpperCase() + t.slice(1) : t);
type Regla = [RegExp, string | ((m: string, ...r: string[]) => string)];
const REGLAS: Regla[] = [
  [/\bIntro o (?:haz )?clic en/g, 'toca'],
  [/¿Perdido\? Pulsa H o el botón \?/, '¿Perdido? Toca el botón ?'],
  [new RegExp(`\\s*\\((?:o )?(?:con la |tecla )?${TECLA}(?: (?:o|/) ${TECLA})*(?: o clic[^)]*)?\\)`, 'g'), ''],
  [/\s*\(clic (?:izquierdo|derecho)[^)]*\)/g, ''],
  [new RegExp(`^(Cerrar|Volver)\\s*·\\s*${TECLA}$`), '$1'],
  [new RegExp(`\\s*·\\s*${TECLA} (?:para|=) [^·.]+`, 'g'), ''],
  [/\s*(?:Clic derecho o )?Esc (?:otra vez )?(?:para|=) [^.·]+\.?/g, ''],
  [/([Pp])asa el (?:ratón|cursor) por (?:encima (?:de )?)?(?=para)/g, (m) => may(m, 'toca ')],
  [/[Pp]asa el (?:ratón|cursor) por (?:encima de )?/g, (m) => may(m, 'toca ')],
  [/[Mm]ueve el ratón y haz clic/g, (m) => may(m, 'toca')],
  [/[Mm]antén el clic derecho/g, (m) => may(m, 'mantén el botón')],
  [/[Hh]az clic en (?=(?:el|la|los|las|un|una|tu|tus|su) )/g, (m) => may(m, 'toca ')],
  [/[Hh]az clic/g, (m) => may(m, 'toca')],
  [/\bclic sobre\b/g, 'toca'],
  [/\b[Cc]lic en\b/g, (m) => may(m, 'toca en')],
  [/\b[Cc]lics?\b/g, (m) => may(m, m.endsWith('s') ? 'toques' : 'toque')],
  [/\bbajo el ratón\b/gi, (m) => may(m, 'donde tocas')],
  [/\s*Rueda para el zoom\.?/g, ' Dos dedos para acercar.'],
  [/[Pp]ulsa(r)? (?:la tecla )?E\b/g, (m, r) => may(m, r ? 'tocar el botón de acción' : 'toca el botón de acción')],
  [/[Pp]ulsa(r)? (?:la tecla )?(?:[A-Z]|Esc|Enter|Mayús\s?\+\s?[A-Z])\b(?! de)/g, (m, r) => may(m, r ? 'usar su botón' : 'usa su botón')],
];
export function textoDedo(t: string): string {
  if (!CRIBA.test(t)) return t;
  let r = t; for (const [a, b] of REGLAS) r = typeof b === 'string' ? r.replace(a, b) : r.replace(a, b);
  return r === t ? t : r.replace(/ {2,}/g, ' ');
}
