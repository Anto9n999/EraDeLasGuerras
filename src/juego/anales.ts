// v0.99.36: «Crónica del reino». Un libro que se escribe solo con lo que te pasa (fundación, eras, castillo,
// hordas, crisis, medallas, mazmorras, campañas…). Cada hecho se redacta con estilo de cronista medieval y
// con varias frases posibles para que no se repita. (Archivo «anales» porque «cronica» ya son las hordas.)

export type TipoHecho = 'fundacion' | 'era' | 'castillo' | 'horda' | 'saqueo' | 'crisis' | 'crisis_fin' | 'medalla' | 'camino'
  | 'consejo_bien' | 'consejo_mal' | 'mazmorra' | 'fortaleza' | 'campana' | 'luna' | 'edicto' | 'traicion' | 'rebelion' | 'coronacion' | 'asedio' | 'victoria' | 'hito' | 'conciencia';
export interface Hecho { dia: number; era: number; tipo: TipoHecho; texto: string }
export interface EstadoAnales { hechos: Hecho[] }
export const MAX = 300;
export const nuevo = (): EstadoAnales => ({ hechos: [] });
export const normalizar = (e?: Partial<EstadoAnales>): EstadoAnales => ({ hechos: (e?.hechos ?? []).filter((h) => h && typeof h.texto === 'string').slice(-MAX) });

export const ICONO: Record<TipoHecho, string> = {
  fundacion: '🏰', era: '🌅', castillo: '🧱', horda: '⚔', saqueo: '🔥', crisis: '⚠', crisis_fin: '🌤', medalla: '🏅', camino: '🧭',
  consejo_bien: '📜', consejo_mal: '📜', mazmorra: '🗝', fortaleza: '🏴', campana: '🚩', luna: '🔴', edicto: '📯', traicion: '🗡', rebelion: '⚔', coronacion: '👑', asedio: '🏰', victoria: '🏆', hito: '🎉', conciencia: '⚖',
};

/** Plantillas: {a} y {b} se rellenan con los datos. */
const FRASES: Record<TipoHecho, string[]> = {
  fundacion: ['Aquí empieza la historia de {a}: el Rey clavó su estandarte en tierra virgen y juró defenderla.', 'Un puñado de valientes levantó la empalizada de {a}. Nadie sabía aún lo lejos que llegaría.'],
  era: ['El reino entró en la {a}. Los viejos dijeron que nada volvería a ser igual.', 'Con la {a} llegaron oficios nuevos, humo nuevo y nuevos peligros.'],
  castillo: ['El castillo creció hasta ser {a}. Desde sus muros se veía más lejos que nunca.', 'Los canteros terminaron la obra: el castillo es ahora {a}.'],
  horda: ['La horda de {a} chocó contra nuestras defensas y huyó. Esa noche hubo cerveza para todos.', 'Rechazamos a {a}. Los bardos ya cantan la batalla.', '{a} vino a por nosotros y se llevó una lección.'],
  saqueo: ['{a} rompió nuestras defensas y saqueó la ciudad. Fue un día negro.', 'Ardieron graneros cuando {a} entró en la ciudad. No lo olvidaremos.'],
  crisis: ['Llegó la desgracia: {a}. El pueblo miró al Rey esperando respuestas.', 'Año difícil: {a}. Se oían lamentos en los barrios.'],
  crisis_fin: ['Pasó {a}. El reino salió más fuerte.', 'Terminó {a}; {b}.'],
  conciencia: ['Desde que {b}, el pueblo empezó a llamar al Rey «{a}».', 'Se corrió la voz de que el Rey {b}. Desde entonces le llaman «{a}».'],
  hito: ['La ciudad creció hasta ser {a}. Hubo fiesta en todas las calles.', 'Los pregoneros lo anunciaron: ya éramos {a}.'],
  medalla: ['El reino ganó la distinción «{a}». Los heraldos la pregonaron por los caminos.', 'Por todo el reino se habló de «{a}».'],
  camino: ['El Rey eligió el camino de {a} para la {b}. Así se escribió el destino.', 'En la {b} el reino tomó el rumbo de {a}.'],
  consejo_bien: ['{a} tuvo razón, y el tesoro lo agradeció.', 'Un buen consejo de {a} llenó los almacenes.'],
  consejo_mal: ['{a} se equivocó, y el reino pagó su error.', 'El plan de {a} salió mal. El Rey tomó nota.'],
  mazmorra: ['El Rey bajó a la {a} y volvió con la cabeza del {b}.', 'En lo más hondo de la {a} cayó el {b}.'],
  fortaleza: ['La fortaleza del clan {a} fue arrasada. Ese clan no volverá a atacarnos.', 'Cayó el bastión de {a}. Sus estandartes arden.'],
  campana: ['Terminó la campaña «{a}». Las crónicas la recordarán.', 'Gloria eterna: la campaña «{a}» llegó a su fin con victoria.'],
  luna: ['La luna se tiñó de rojo y el reino resistió hasta el alba.', 'Noche de luna roja: monstruos sin fin, y aun así amaneció.'],
  traicion: ['{a} conspiró contra la corona; {b}.', 'Se descubrió la conjura de {a}; {b}.'],
  rebelion: ['{a} se alzó con parte del ejército contra el Rey. {b}', 'Hubo sangre en las calles: {a} se rebeló. {b}'],
  coronacion: ['{a} fue coronado Emperador ante todo el pueblo. A lo lejos, el Rey Saurio rugió.', 'Campanas en todo el reino: {a} se ciñó la corona imperial.'],
  asedio: ['El Rey Saurio llegó hasta la ciudad y hubo que retroceder. {a}', 'El asedio final fracasó: {a}'],
  victoria: ['El Rey Saurio cayó ante los muros de {a}. Las tribus se dispersaron para siempre. Fin de la guerra.', 'Cayó el Rey Saurio. {a} es libre y la Era de las Guerras ha terminado.'],
  edicto: ['El Rey proclamó «{a}» desde el balcón del castillo.', 'Se leyó en las plazas el edicto «{a}».'],
};

export function redactar(tipo: TipoHecho, a = '', b = '', azar: () => number = Math.random): string {
  const l = FRASES[tipo];
  return l[Math.floor(azar() * l.length) % l.length].replace('{a}', a).replace('{b}', b).replace(/\b([Aa]) el /g, '$1l ').replace(/\b([Dd]e) el /g, '$1l ').replace(/^\p{Ll}/u, (c) => c.toUpperCase());
}

/** Anota un hecho. Evita duplicados exactos el mismo día. */
export function anotar(e: EstadoAnales, h: Omit<Hecho, 'texto'> & { a?: string; b?: string }, azar: () => number = Math.random): Hecho | null {
  const texto = redactar(h.tipo, h.a, h.b, azar);
  const ult = e.hechos.slice(-8);
  if (ult.some((x) => x.dia === h.dia && x.tipo === h.tipo && (h.tipo === 'horda' || h.tipo === 'luna' ? false : x.texto === texto))) return null;
  if (h.tipo === 'horda' && ult.some((x) => x.dia === h.dia && x.tipo === 'horda' && x.texto.includes(h.a ?? '\u0000'))) return null;
  const hecho: Hecho = { dia: h.dia, era: h.era, tipo: h.tipo, texto };
  e.hechos.push(hecho);
  if (e.hechos.length > MAX) e.hechos.splice(0, e.hechos.length - MAX);
  return hecho;
}

/** Capítulos por era (para el libro). */
export function capitulos(e: EstadoAnales): { era: number; hechos: Hecho[] }[] {
  const r: { era: number; hechos: Hecho[] }[] = [];
  for (const h of e.hechos) { const ult = r[r.length - 1]; if (ult && ult.era === h.era) ult.hechos.push(h); else r.push({ era: h.era, hechos: [h] }); }
  return r;
}
