// v0.99.77 — SONIDOS DE CADA ARMA. Cada tipo de arma pertenece a una FAMILIA de sonido (espadas, estoques, sables,
// hachas, mazas, martillos, astas, cadenas, arcos, ballestas, pólvora, cañones de vapor, fuego, tesla, varas de éter,
// arrojadizas…) y el MATERIAL le da el timbre: el acero y el mithril «cantan», el bronce y el latón suenan cálidos,
// el hueso y el colmillo secos, el cristal tintinea, el éter vibra, el ascua chisporrotea. Todo sintetizado (sin
// archivos), así que no hay problema de licencias. Lógica pura: audio.ts hace el sonido.
export type FamiliaSonido = 'espada' | 'mandoble' | 'fina' | 'curva' | 'daga' | 'hacha' | 'maza' | 'martillo' | 'vapor' | 'asta' | 'guadana'
  | 'cadena' | 'baston' | 'arco' | 'ballesta' | 'polvora' | 'canon' | 'arpon' | 'fuego' | 'tesla' | 'vara' | 'arrojadiza' | 'abanico';
const FAM: Record<string, FamiliaSonido> = {
  espada: 'espada', espada_larga: 'espada', espada_dentada: 'espada',
  mandoble: 'mandoble', espada_bastarda: 'mandoble',
  florete: 'fina', estoque: 'fina', ropera: 'fina', rompeespadas: 'fina',
  sable: 'curva', sable_caballeria: 'curva', cimitarra: 'curva', katana: 'curva', falcata: 'curva', hoz_guerra: 'curva',
  daga: 'daga', cuchillas: 'daga', garras: 'daga',
  hacha: 'hacha', hacha_batalla: 'hacha', hacha_doble: 'hacha', bisarma: 'hacha',
  maza: 'maza', maza_armas: 'maza', maza_estrella: 'maza',
  martillo: 'martillo', martillo_pesado: 'martillo',
  martillo_vapor: 'vapor', sierra_vapor: 'vapor',
  lanza: 'asta', pica: 'asta', alabarda: 'asta', partesana: 'asta', lanza_justa: 'asta', tridente: 'asta',
  guadana: 'guadana',
  mangual: 'cadena', kusarigama: 'cadena', latigo: 'cadena',
  baston_guerra: 'baston', tonfas: 'baston',
  arco: 'arco', arco_largo: 'arco', arco_compuesto: 'arco',
  ballesta: 'ballesta', ballesta_repeticion: 'ballesta',
  mosquete: 'polvora', mosquete_largo: 'polvora', trabuco: 'polvora', pistola_vapor: 'polvora', canon_mano: 'polvora',
  canon_vapor: 'canon', canon_vapor_metralla: 'canon', canon_vapor_rotativo: 'canon',
  arpon_vapor: 'arpon',
  lanzallamas: 'fuego', lanza_ignea: 'fuego',
  hoja_tesla: 'tesla', vara_tormenta: 'tesla',
  vara_eter: 'vara', vara_escarcha: 'vara', vara_vacio: 'vara', vara_luz: 'vara', pistola_eter: 'vara',
  boomerang: 'arrojadiza', chakram: 'arrojadiza', jabalinas: 'arrojadiza', hacha_arrojadiza: 'arrojadiza', honda_guerra: 'arrojadiza',
  abanico_guerra: 'abanico',
};
export const familia = (tipo: string): FamiliaSonido => FAM[tipo] ?? 'espada';

/** Timbre del material: `agudo` multiplica la afinación, `metal` cuánto resuena (0 seco … 1 campana), `cuerpo` lo grave
 *  que pega (0 ligero … 1 pesado) y `extra` un adorno propio. */
export interface Timbre { agudo: number; metal: number; cuerpo: number; extra?: 'cristal' | 'eter' | 'brasa' | 'veneno' | 'hielo' }
const TIM: Record<string, Timbre> = {
  bronce: { agudo: 0.85, metal: 0.55, cuerpo: 0.5 }, cobre: { agudo: 0.8, metal: 0.45, cuerpo: 0.45 },
  hierro: { agudo: 0.9, metal: 0.5, cuerpo: 0.7 }, acero: { agudo: 1.1, metal: 0.85, cuerpo: 0.5 },
  plata: { agudo: 1.3, metal: 0.95, cuerpo: 0.35 }, laton: { agudo: 0.95, metal: 0.7, cuerpo: 0.55 },
  obsidiana: { agudo: 1.25, metal: 0.2, cuerpo: 0.4, extra: 'cristal' }, hueso: { agudo: 0.75, metal: 0.05, cuerpo: 0.6 },
  colmillo: { agudo: 0.8, metal: 0.05, cuerpo: 0.5 }, coral: { agudo: 1.05, metal: 0.15, cuerpo: 0.4, extra: 'veneno' },
  brea: { agudo: 0.7, metal: 0.3, cuerpo: 0.85, extra: 'veneno' }, ascua: { agudo: 0.95, metal: 0.5, cuerpo: 0.65, extra: 'brasa' },
  meteorito: { agudo: 0.65, metal: 0.6, cuerpo: 1 }, cristal: { agudo: 1.45, metal: 0.4, cuerpo: 0.3, extra: 'cristal' },
  escama_dragon: { agudo: 0.85, metal: 0.35, cuerpo: 0.8, extra: 'brasa' }, eter: { agudo: 1.35, metal: 0.6, cuerpo: 0.3, extra: 'eter' },
  mithril: { agudo: 1.5, metal: 1, cuerpo: 0.3 }, sello: { agudo: 1.2, metal: 0.9, cuerpo: 0.6, extra: 'eter' },
};
/** Timbre de un material (los minerales de fusión y lo desconocido suenan como el hierro, algo más vivo o apagado). */
export function timbre(material: string): Timbre {
  const t = TIM[material];
  if (t) return t;
  if (/hielo|escarcha|nieve/.test(material)) return { agudo: 1.3, metal: 0.4, cuerpo: 0.35, extra: 'hielo' };
  if (/cristal|cuarzo|amatista|zafiro|rubi|esmeralda|diamante|gema|opalo|topacio/.test(material)) return { agudo: 1.4, metal: 0.4, cuerpo: 0.3, extra: 'cristal' };
  if (/oro|plata|platino/.test(material)) return { agudo: 1.25, metal: 0.95, cuerpo: 0.4 };
  return { agudo: 1, metal: 0.55, cuerpo: 0.6 };
}
