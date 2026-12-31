// v0.99.18: LOS GRANDES ÁRBOLES. Cinco árboles enormes (Rey, Ejército, Ciudad, Mar y Poniente) con ramas de
// varios escalones. Se pagan con RENOMBRE (sube con el nivel del Rey, las islas conquistadas, las capitales
// saqueadas…) y los nodos altos, además, con saberes de las islas del Poniente y materiales del Confín.
// El árbol del Poniente guarda las llaves de las Tierras Reinadas: sin la Máscara de éter el miasma mata al Rey,
// sin el Escudo del Confín sus guarniciones pegan mucho más y sin Rompesellos sus capitales son invencibles.
import { coma } from './numeros';
import type { IdSaber } from './islas';
import type { IdMat } from './confin';

export type IdArbol = 'rey' | 'ejercito' | 'ciudad' | 'mar' | 'poniente';
export type Efecto = 'rey_vida' | 'rey_ataque' | 'rey_vel' | 'tropas_ataque' | 'impuestos' | 'venta' | 'felicidad' | 'obras' | 'investigacion'
  | 'recurso' | 'comida' | 'barco' | 'captura' | 'vida_bestias' | 'dano_confin' | 'mascara' | 'rompesellos' | 'miasma_mayor';
export interface Nodo {
  id: string; arbol: IdArbol; rama: string; fila: number; nombre: string; icono: string;
  ef: Partial<Record<Efecto, number>>; puntos: number; saberes?: Partial<Record<IdSaber, number>>; mat?: Partial<Record<IdMat, number>>;
  /** Nodo clave: necesario para superar las Tierras Reinadas. */
  llave?: boolean; desc?: string;
}
export const ARBOLES: { id: IdArbol; nombre: string; icono: string; pista: string }[] = [
  { id: 'rey', nombre: 'Árbol del Rey', icono: '👑', pista: 'Tu Rey en persona: espada, coraza y caminos.' },
  { id: 'ejercito', nombre: 'Árbol del Ejército', icono: '⚔', pista: 'Tropas, oficiales y bestias de guerra.' },
  { id: 'ciudad', nombre: 'Árbol de la Ciudad', icono: '🏙', pista: 'Tesoro, pueblo, obras y sabios.' },
  { id: 'mar', nombre: 'Árbol del Mar', icono: '⚓', pista: 'Barcos de vapor, corso y comercio de las islas. Pide saber del mar.' },
  { id: 'poniente', nombre: 'Árbol del Poniente', icono: '🗝', pista: 'Las LLAVES de las Tierras Reinadas. Solo con saberes de las islas del Poniente.' },
];

// Cada rama: nombre, icono, efecto por escalón y los nombres de sus escalones (de abajo arriba).
type Rama = { rama: string; icono: string; ef: Partial<Record<Efecto, number>>; nombres: string[]; saber?: IdSaber; mat?: IdMat };
const RAMAS: Record<IdArbol, Rama[]> = {
  rey: [
    { rama: 'Espada', icono: '🗡', ef: { rey_ataque: 3 }, nombres: ['Filo templado', 'Estocada', 'Mandoble', 'Hoja de vapor', 'Tajo de éter', 'Espada del Confín', 'Hoja de éter cantor', 'Filo de escarcha', 'Espada de la aurora'], mat: 'ascua' },
    { rama: 'Coraza', icono: '🛡', ef: { rey_vida: 25 }, nombres: ['Cuero curtido', 'Cota de malla', 'Placas remachadas', 'Coraza de latón', 'Blindaje engranado', 'Armadura del Confín', 'Coraza de éter vivo', 'Placas de hielo eterno', 'Armadura del polo'], mat: 'laton' },
    { rama: 'Caminos', icono: '🥾', ef: { rey_vel: 0.03 }, nombres: ['Paso largo', 'Botas herradas', 'Atajos', 'Botas de muelle', 'Zancada de vapor', 'Viajero de los mundos', 'Pasos de éter', 'Raquetas de los antiguos', 'Andar sobre la ventisca'] },
  ],
  ejercito: [
    { rama: 'Disciplina', icono: '🎖', ef: { tropas_ataque: 0.03 }, nombres: ['Instrucción', 'Orden cerrado', 'Veteranos', 'Fuego por descargas', 'Escuela de oficiales', 'Estado mayor', 'Mando por telégrafo de éter', 'Disciplina del hielo', 'Ejército de la aurora'], saber: 'tactica' },
    { rama: 'Bestias de guerra', icono: '🦖', ef: { vida_bestias: 0.04 }, nombres: ['Corrales firmes', 'Bardas de cuero', 'Bardas de hierro', 'Domadores veteranos', 'Bestias acorazadas', 'Señor de los titanes', 'Bestias de éter', 'Mamuts de guerra', 'Señor de las bestias del polo'], saber: 'bestias' },
    { rama: 'Capturas', icono: '🪢', ef: { captura: 0.03 }, nombres: ['Lazos', 'Redes lastradas', 'Cebos', 'Jaulas de hierro', 'Silbato de domador', 'Cazador de leyendas', 'Redes de éter', 'Trampas de hielo', 'Cazador del fin del mundo'], saber: 'bestias' },
  ],
  ciudad: [
    { rama: 'Tesoro', icono: '💰', ef: { impuestos: 0.03 }, nombres: ['Libros de cuentas', 'Recaudadores', 'Casa de la moneda', 'Bolsa de comercio', 'Banca de vapor', 'Tesoro real', 'Banca del éter', 'Oro de los glaciares', 'Tesoro del polo'] },
    { rama: 'Mercados', icono: '⚖', ef: { venta: 0.02 }, nombres: ['Pesos justos', 'Ferias', 'Lonjas', 'Gremios mercantes', 'Compañías de ultramar', 'Monopolio real', 'Lonjas aéreas', 'Rutas del hielo', 'Mercado de las auroras'], saber: 'mar' },
    { rama: 'Pueblo', icono: '🎭', ef: { felicidad: 1.5 }, nombres: ['Fiestas', 'Plazas', 'Fuentes', 'Teatros', 'Óperas de vapor', 'Edad dorada', 'Faroles de éter', 'Fiestas de la aurora', 'Paz de las nieves'] },
    { rama: 'Obras', icono: '🏗', ef: { obras: 0.04 }, nombres: ['Andamios', 'Grúas de madera', 'Grúas de vapor', 'Prefabricados', 'Brigadas de autómatas', 'Arquitectura del Confín', 'Andamios flotantes', 'Muros de hielo prensado', 'Ciudad de cristal'], mat: 'laton' },
    { rama: 'Cosechas', icono: '🌾', ef: { recurso: 0.025 }, nombres: ['Rotación', 'Arados de hierro', 'Molinos', 'Trilladoras de vapor', 'Abonos de brea', 'Tierra prometida', 'Invernaderos de éter', 'Granjas termales', 'Vergel bajo el hielo'], mat: 'brea' },
    { rama: 'Sabios', icono: '📚', ef: { investigacion: 0.04 }, nombres: ['Escribas', 'Copistas', 'Imprentas', 'Academias', 'Calculadoras de engranajes', 'Biblioteca del mundo', 'Máquinas pensantes', 'Archivos de los antiguos', 'Saber de la aurora'], saber: 'antiguo' },
  ],
  mar: [
    { rama: 'Navegación', icono: '⛵', ef: { barco: 0.06 }, nombres: ['Velas latinas', 'Cartas náuticas', 'Calderas marinas', 'Ruedas de paletas', 'Turbinas de vapor', 'Señor del mar bravo', 'Hélices de éter', 'Rompehielos de guerra', 'Señor del mar helado'], saber: 'mar' },
    { rama: 'Corso', icono: '☠', ef: { impuestos: 0.02, venta: 0.01 }, nombres: ['Patentes de corso', 'Presas', 'Puertos francos', 'Rutas del oro', 'Flota corsaria', 'Almirante corsario', 'Corsarios del aire', 'Saqueo de la banquisa', 'Rey corsario del norte'], saber: 'mar' },
    { rama: 'Islas', icono: '🏝', ef: { comida: 0.04 }, nombres: ['Pesquerías', 'Salazones', 'Especias', 'Plantaciones', 'Factorías', 'Imperio de las islas', 'Pesca con éter', 'Balleneros polares', 'Despensa del océano helado'], saber: 'bestias' },
  ],
  poniente: [], // a mano, abajo
};
const NODOS_PONIENTE: Nodo[] = [
  // Arcano: el miasma de las Tierras Reinadas
  { id: 'po_velo', arbol: 'poniente', rama: 'Éter', fila: 0, nombre: 'Velo de los ahogados', icono: '🌫', ef: { rey_vida: 20 }, puntos: 1, saberes: { arcano: 2 }, desc: '+20 de vida del Rey.' },
  { id: 'po_mascara', arbol: 'poniente', rama: 'Éter', fila: 1, nombre: 'Máscara de éter', icono: '🎭', ef: { mascara: 1 }, puntos: 2, saberes: { arcano: 6, antiguo: 2 }, llave: true, desc: 'LLAVE: el miasma de las Tierras Reinadas ya no daña a tu Rey (salvo en la tierra de la Corona). Sin ella no se puede capturar la Llama de llamas.' },
  { id: 'po_mascara_mayor', arbol: 'poniente', rama: 'Éter', fila: 2, nombre: 'Máscara del archimago', icono: '🔮', ef: { miasma_mayor: 1 }, puntos: 3, saberes: { arcano: 14, antiguo: 6 }, mat: { eter: 10 }, llave: true, desc: 'LLAVE: también resistes el miasma de la Corona del Confín (el extremo este).' },
  { id: 'po_eter_puro', arbol: 'poniente', rama: 'Éter', fila: 3, nombre: 'Éter puro', icono: '✦', ef: { investigacion: 0.1, rey_ataque: 4 }, puntos: 4, saberes: { arcano: 20 }, mat: { eter: 15, cristal: 10 }, desc: '+10 % de investigación y +4 de ataque del Rey.' },
  // Táctica: guarniciones del Confín
  { id: 'po_planos', arbol: 'poniente', rama: 'Asedio', fila: 0, nombre: 'Planos de bastión', icono: '📐', ef: { tropas_ataque: 0.04 }, puntos: 1, saberes: { tactica: 2 }, desc: '+4 % de ataque de tus tropas.' },
  { id: 'po_escudo', arbol: 'poniente', rama: 'Asedio', fila: 1, nombre: 'Escudo del Confín', icono: '🛡', ef: { dano_confin: 1 }, puntos: 2, saberes: { tactica: 6, mar: 2 }, llave: true, desc: 'LLAVE: tu Rey recibe el daño normal en las Tierras Reinadas (sin él, un 60 % más).' },
  { id: 'po_rompesellos', arbol: 'poniente', rama: 'Asedio', fila: 2, nombre: 'Rompesellos', icono: '🔨', ef: { rompesellos: 1 }, puntos: 3, saberes: { tactica: 12, arcano: 6, antiguo: 4 }, llave: true, desc: 'LLAVE: rompes el sello arcano de las capitales de los reinos (sin él, sus guarniciones son el triple de fuertes).' },
  { id: 'po_mariscal', arbol: 'poniente', rama: 'Asedio', fila: 3, nombre: 'Mariscal del Poniente', icono: '🎖', ef: { tropas_ataque: 0.1, rey_vida: 40 }, puntos: 4, saberes: { tactica: 20 }, mat: { ascua: 10, laton: 10 }, desc: '+10 % de ataque de tus tropas y +40 de vida del Rey.' },
  // Antiguo: los primeros reyes
  { id: 'po_runas', arbol: 'poniente', rama: 'Antiguos', fila: 0, nombre: 'Runas de los primeros reyes', icono: '🗿', ef: { felicidad: 3 }, puntos: 1, saberes: { antiguo: 2 }, desc: '+3 de felicidad.' },
  { id: 'po_linaje', arbol: 'poniente', rama: 'Antiguos', fila: 1, nombre: 'Linaje antiguo', icono: '👑', ef: { impuestos: 0.06, rey_vida: 30 }, puntos: 2, saberes: { antiguo: 6 }, desc: '+6 % de impuestos y +30 de vida del Rey.' },
  { id: 'po_corona_antigua', arbol: 'poniente', rama: 'Antiguos', fila: 2, nombre: 'Corona de los primeros', icono: '♛', ef: { recurso: 0.06, felicidad: 4 }, puntos: 3, saberes: { antiguo: 12 }, mat: { sello: 1 }, desc: '+6 % de recursos y +4 de felicidad.' },
  // Mar y bestias del Poniente
  { id: 'po_cartas', arbol: 'poniente', rama: 'Corsarios', fila: 0, nombre: 'Cartas de corsario', icono: '🧭', ef: { barco: 0.15 }, puntos: 1, saberes: { mar: 3 }, desc: 'Tu barco navega un 15 % más rápido.' },
  { id: 'po_titanes', arbol: 'poniente', rama: 'Corsarios', fila: 1, nombre: 'Domar titanes', icono: '🦀', ef: { captura: 0.08, vida_bestias: 0.1 }, puntos: 2, saberes: { bestias: 6 }, desc: '+8 % de captura y +10 % de vida de tus bestias.' },
  { id: 'po_almirante', arbol: 'poniente', rama: 'Corsarios', fila: 2, nombre: 'Almirante del Poniente', icono: '⚓', ef: { barco: 0.2, venta: 0.05 }, puntos: 3, saberes: { mar: 10, bestias: 4 }, desc: 'Barco un 20 % más rápido y +5 % en las ventas.' },
];

function generar(): Nodo[] {
  const out: Nodo[] = [];
  for (const a of ARBOLES) for (const r of RAMAS[a.id]) r.nombres.forEach((nombre, fila) => {
    const k = fila + 1, ef: Partial<Record<Efecto, number>> = {};
    for (const [e, v] of Object.entries(r.ef) as [Efecto, number][]) ef[e] = Math.round(v * (1 + fila * 0.35) * 1000) / 1000;
    const n: Nodo = { id: `${a.id}_${r.rama.toLowerCase().replace(/[^a-z]/g, '')}_${fila}`, arbol: a.id, rama: r.rama, fila, nombre, icono: r.icono, ef, puntos: k };
    if (fila >= 3 && r.saber) n.saberes = { [r.saber]: (fila - 2) * 2 };
    if (fila >= 4 && r.mat) n.mat = { [r.mat]: (fila - 3) * 6 };
    if (a.id === 'mar' && r.saber) n.saberes = { [r.saber]: fila + 1 };
    out.push(n);
  });
  return [...out, ...NODOS_PONIENTE];
}
export const NODOS: Nodo[] = generar();
export const NODO = Object.fromEntries(NODOS.map((n) => [n.id, n])) as Record<string, Nodo>;
export const ramasDe = (a: IdArbol) => [...new Set(NODOS.filter((n) => n.arbol === a).map((n) => n.rama))];
export const iconoRama = (a: IdArbol, rama: string) => NODOS.find((n) => n.arbol === a && n.rama === rama)?.icono ?? '•';

const NOMBRE_EF: Record<Efecto, (v: number) => string> = {
  rey_vida: (v) => `+${coma(v, 1)} de vida del Rey`, rey_ataque: (v) => `+${coma(v, 1)} de ataque del Rey`, rey_vel: (v) => `Rey +${Math.round(v * 100)} % más rápido`,
  tropas_ataque: (v) => `+${Math.round(v * 100)} % de ataque de tus tropas`, impuestos: (v) => `+${Math.round(v * 100)} % de impuestos`, venta: (v) => `+${Math.round(v * 100)} % en las ventas`,
  felicidad: (v) => `+${coma(v, 1)} de felicidad`, obras: (v) => `obras un ${Math.round(v * 100)} % más rápidas`, investigacion: (v) => `investigación un ${Math.round(v * 100)} % más rápida`,
  recurso: (v) => `+${Math.round(v * 100)} % de todos los recursos`, comida: (v) => `+${Math.round(v * 100)} % de comida`, barco: (v) => `barco un ${Math.round(v * 100)} % más rápido`,
  captura: (v) => `+${Math.round(v * 100)} % de captura`, vida_bestias: (v) => `+${Math.round(v * 100)} % de vida de tus bestias`,
  dano_confin: () => 'daño normal en las Tierras Reinadas', mascara: () => 'inmune al miasma', rompesellos: () => 'rompe los sellos de las capitales', miasma_mayor: () => 'inmune al miasma de la Corona',
};
export const textoNodo = (n: Nodo) => n.desc ?? (Object.entries(n.ef) as [Efecto, number][]).map(([e, v]) => NOMBRE_EF[e](v)).join(', ') + '.';

// ---------------- Estado y compra ----------------
export interface ConArboles { /** v0.99.289: tecnologías (sus efectos se suman aquí) */ tec?: { hechas: readonly string[] }; arboles?: string[]; saberes?: Partial<Record<IdSaber, number>>; confin?: { mat: Partial<Record<IdMat, number>>; ingenios: string[] } }
export const tiene = (e: ConArboles, id: string) => !!e.arboles?.includes(id);
export const gastados = (e: ConArboles) => (e.arboles ?? []).reduce((s, id) => s + (NODO[id]?.puntos ?? 0), 0);
/** Lo que pide antes un nodo: el escalón de debajo de su rama. */
export const previo = (n: Nodo) => NODOS.find((m) => m.arbol === n.arbol && m.rama === n.rama && m.fila === n.fila - 1);
export function motivoNo(e: ConArboles, id: string, renombre: number): string | null {
  const n = NODO[id];
  if (!n) return 'No existe.';
  if (tiene(e, id)) return 'Ya lo tienes.';
  const p = previo(n);
  if (p && !tiene(e, p.id)) return `Antes: ${p.nombre}.`;
  if (renombre - gastados(e) < n.puntos) return `Faltan puntos de renombre (${n.puntos}).`;
  for (const [s, k] of Object.entries(n.saberes ?? {}) as [IdSaber, number][]) if ((e.saberes?.[s] ?? 0) < k) return `Faltan saberes del Poniente.`;
  for (const [m, k] of Object.entries(n.mat ?? {}) as [IdMat, number][]) if ((e.confin?.mat[m] ?? 0) < k) return `Faltan materiales del Confín.`;
  return null;
}
export function aprender(e: ConArboles, id: string, renombre: number) {
  if (motivoNo(e, id, renombre)) return false;
  const n = NODO[id];
  for (const [s, k] of Object.entries(n.saberes ?? {}) as [IdSaber, number][]) e.saberes![s] = (e.saberes![s] ?? 0) - k;
  for (const [m, k] of Object.entries(n.mat ?? {}) as [IdMat, number][]) e.confin!.mat[m] = (e.confin!.mat[m] ?? 0) - k;
  (e.arboles ??= []).push(id);
  return true;
}
/** v0.99.289: efectos de las tecnologías que dan mejoras sueltas (los rellena tecnologia.ts). */
export const EF_TEC: Record<string, Partial<Record<Efecto, number>>> = {};
/** Suma de un efecto de todos los nodos aprendidos. */
export function ef(e: ConArboles, k: Efecto) {
  let s = 0;
  for (const id of e.arboles ?? []) s += NODO[id]?.ef[k] ?? 0;
  for (const id of e.tec?.hechas ?? []) s += EF_TEC[id]?.[k] ?? 0; // v0.99.289
  return s;
}
/** Renombre: los puntos de los grandes árboles. */
export function renombre(o: { nivelRey: number; islas: number; capitales: number; saqueos: number; tecnologias: number }) {
  return 2 * Math.max(0, o.nivelRey - 1) + 3 * o.islas + 5 * o.capitales + Math.floor(o.saqueos / 2) + Math.floor(o.tecnologias / 3);
}

// ---------------- Las llaves de las Tierras Reinadas ----------------
/** v0.99.495 (H023): lo mismo en la guía, en el consejo y en el aviso */
export const DONDE_MASCARA = 'se hace en el Árbol del Saber, rama del Mar, con saberes de las islas del oeste (criptas y santuarios) o de las mazmorras (Cripta olvidada y Templo de la Sierpe)';
export const LLEVA_MIASMA = `Allí el miasma quita vida, y sin la Máscara de éter la Llama no se deja capturar: ${DONDE_MASCARA}.`;
/** v0.99.495 (E054, decisión del usuario): la Llama de llamas solo se captura con la Máscara de éter (la del archimago va detrás, así que también vale). Texto de lo que falta, o null. */
export const FALTA_MASCARA = `Te falta la Máscara de éter: ${DONDE_MASCARA}.`;
export const motivoNoCaptura = (e: ConArboles, especie: string): string | null => (especie === 'llama_llamas' && !ef(e, 'mascara') ? FALTA_MASCARA : null);
/** Daño por segundo del miasma (fracción de la vida del Rey) según la dureza de la zona del Confín. */
export function miasma(e: ConArboles, tier: number, enCorona: boolean): number {
  if (tier <= 1) return 0; // la frontera del Estrecho es respirable
  if (enCorona) return ef(e, 'miasma_mayor') ? 0 : 0.03;
  return ef(e, 'mascara') ? 0 : 0.012 * tier;
}
/** v0.99.533 (H111): lo que se dice antes de viajar a donde el aire mata (`f` = vida por segundo): en el botón y al confirmar. */
export const MASCARA_MAYOR = 'la Máscara del archimago', MASCARA = 'la Máscara de éter';
export function avisoAire(f: number, enCorona: boolean): { boton: string; pregunta: string } | null {
  if (f <= 0) return null; const m = enCorona ? MASCARA_MAYOR : MASCARA, s = Math.round(1 / f / 5) * 5;
  return { boton: `el aire mata sin ${m}`, pregunta: `Allí el aire mata: sin ${m}, el Rey muere en unos ${s} segundos. Se hace en el Árbol del Saber, rama del Mar. ¿Ir de todos modos?` };
}
export const multDanoConfin = (e: ConArboles) => (ef(e, 'dano_confin') ? 1 : 1.6);
export const sellosRotos = (e: ConArboles) => ef(e, 'rompesellos') > 0;
