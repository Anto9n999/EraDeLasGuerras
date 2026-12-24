// EFECTOS DE COMBATE, por datos. Aquí se dice QUÉ se ve; `formas.ts` lo dibuja y `motor.ts` lo mueve.
// Cada golpe se combina: forma del ataque (la del arma o la del enemigo) + calidad (cuánto brilla) + elemento (el remate) +
// de qué está hecho quien lo recibe (chispas, astillas, sangre…). Así todo lo que hay en el juego tiene su efecto sin cientos de casos.
// `efectos.test.ts` recorre las listas de verdad (armas, calidades, estados, enemigos, clanes, torres…) y falla si algo nuevo se queda sin el suyo.
// Lógica pura, sin DOM. SOLO aspecto: nada de aquí cambia el daño ni los tiempos.
import type { IdTipoArma } from '../juego/arsenalRey';
import type { EfectoArma, FormaGolpe, IdTipoGuerra } from '../juego/armasGuerra';
import type { IdEstado } from '../juego/estadosAlterados';
import type { IdAtaque, Familia } from '../juego/ataquesJefe';
import type { IdClase } from '../juego/clasesRey';
import type { TipoArmaMaz } from '../juego/armasMazmorra';

// ---------------- elementos ----------------
export type Elem = 'fisico' | 'fuego' | 'frio' | 'rayo' | 'veneno' | 'sangre' | 'eter' | 'agua' | 'vapor' | 'sombra' | 'luz' | 'tierra' | 'planta' | 'polvora' | 'viento';
/** cinco tonos de oscuro a claro: contorno, sombra, color, luz y brillo */
export type Rampa = [string, string, string, string, string];
export const RAMPA: Record<Elem, Rampa> = {
  fisico: ['#2a2430', '#8a8478', '#d8d0bc', '#fff6dc', '#ffffff'],
  fuego: ['#4a1408', '#b83010', '#f0701c', '#ffc040', '#fff4b0'],
  frio: ['#16305a', '#3a78b8', '#7cc4ec', '#c8f0ff', '#ffffff'],
  rayo: ['#2c1c5a', '#6a4ac8', '#a88cff', '#dcd0ff', '#ffffff'],
  veneno: ['#12340e', '#2e7a24', '#66c038', '#b8f060', '#f0ffc0'],
  sangre: ['#38060c', '#8a1420', '#d02c34', '#f46a5c', '#ffd0c0'],
  eter: ['#0c3050', '#1c78a8', '#48c0e8', '#a8f0ff', '#ffffff'],
  agua: ['#0e2c50', '#2460a0', '#4a9cd8', '#a0dcf4', '#f0fcff'],
  vapor: ['#3a3a44', '#8a8a94', '#c0c0c8', '#e8e8ec', '#ffffff'],
  sombra: ['#140a20', '#3a1c5c', '#6c38a0', '#b070e0', '#ecc8ff'],
  luz: ['#5a3c08', '#c89020', '#f8d048', '#fff0a0', '#ffffff'],
  tierra: ['#2c1c10', '#6a4a2c', '#a07c4c', '#d0b080', '#f0e0c0'],
  planta: ['#142c10', '#2f6a24', '#5ca038', '#a0d860', '#e8ffb0'],
  polvora: ['#2a1c14', '#6a5c50', '#e88020', '#ffd860', '#fffce0'],
  viento: ['#3c5060', '#7c98a8', '#b0ccd8', '#e0f0f4', '#ffffff'],
};

// ---------------- calidades (0 común … 5 mítica) ----------------
export interface Calidad {
  /** segundos que se ve el golpe y en cuántos dibujos */ dura: number; dibujos: number;
  /** grueso de la estela, tonos que lleva y si deja un segundo rastro detrás */ grueso: number; tonos: number; eco: number;
  /** chispas que suelta, destello en la punta y tamaño del remate del elemento */ chispas: number; destello: number; remate: number;
  /** corona de llamas o plumas en el borde y marca que se queda en el suelo */ corona: number; huella: boolean;
}
export const CALIDADES: Calidad[] = [
  { dura: 0.2, dibujos: 5, grueso: 0.26, tonos: 2, eco: 0, chispas: 0, destello: 0, remate: 0.7, corona: 0, huella: false },
  { dura: 0.23, dibujos: 6, grueso: 0.32, tonos: 3, eco: 0, chispas: 3, destello: 0, remate: 0.8, corona: 0, huella: false },
  { dura: 0.27, dibujos: 7, grueso: 0.38, tonos: 4, eco: 0, chispas: 6, destello: 3, remate: 0.9, corona: 0, huella: false },
  { dura: 0.32, dibujos: 8, grueso: 0.44, tonos: 4, eco: 1, chispas: 9, destello: 5, remate: 1.05, corona: 0, huella: false },
  { dura: 0.38, dibujos: 10, grueso: 0.5, tonos: 5, eco: 1, chispas: 13, destello: 7, remate: 1.2, corona: 0.14, huella: true },
  { dura: 0.5, dibujos: 13, grueso: 0.58, tonos: 5, eco: 2, chispas: 20, destello: 10, remate: 1.45, corona: 0.3, huella: true },
];
export const calidad = (n: number): Calidad => CALIDADES[Math.max(0, Math.min(CALIDADES.length - 1, Math.floor(n) || 0))];

// ---------------- proyectiles ----------------
export type Proy = 'flecha' | 'virote' | 'jabalina' | 'arpon' | 'piedra' | 'bala' | 'perdigones' | 'bola' | 'obus' | 'bomba' | 'torpedo' | 'hacha' | 'chakram' | 'boomerang'
  | 'orbe' | 'orbe_vacio' | 'esquirla' | 'bola_fuego' | 'bola_nieve' | 'escupitajo' | 'dardo' | 'pluma' | 'espora' | 'haz' | 'rayo' | 'aliento' | 'chorro' | 'lengua' | 'red' | 'roca';
/** `estela`: rastro que deja · `boca`: fogonazo al salir · `llega`: qué pasa al llegar · `arco`: cuánto sube por el aire (casillas) */
export const PROY: Record<Proy, { estela: 'nada' | 'fina' | 'humo' | 'brillo' | 'gotas' | 'giro'; boca: 'cuerda' | 'fogonazo' | 'canon' | 'vapor' | 'eter' | 'aliento' | 'mano'; llega: 'clavada' | 'chispa' | 'explosion' | 'salpica' | 'elemento' | 'polvo'; arco: number; largo: number }> = {
  flecha: { estela: 'fina', boca: 'cuerda', llega: 'clavada', arco: 0.5, largo: 11 }, virote: { estela: 'fina', boca: 'cuerda', llega: 'clavada', arco: 0.15, largo: 8 },
  jabalina: { estela: 'fina', boca: 'mano', llega: 'clavada', arco: 0.8, largo: 14 }, arpon: { estela: 'fina', boca: 'vapor', llega: 'clavada', arco: 0.2, largo: 14 },
  piedra: { estela: 'nada', boca: 'mano', llega: 'polvo', arco: 0.7, largo: 3 }, bala: { estela: 'humo', boca: 'fogonazo', llega: 'chispa', arco: 0, largo: 7 },
  perdigones: { estela: 'nada', boca: 'fogonazo', llega: 'chispa', arco: 0, largo: 6 }, bola: { estela: 'humo', boca: 'canon', llega: 'explosion', arco: 0.6, largo: 5 },
  obus: { estela: 'humo', boca: 'canon', llega: 'explosion', arco: 3, largo: 7 }, bomba: { estela: 'humo', boca: 'mano', llega: 'explosion', arco: 1.6, largo: 5 },
  torpedo: { estela: 'gotas', boca: 'vapor', llega: 'explosion', arco: -0.2, largo: 11 }, hacha: { estela: 'giro', boca: 'mano', llega: 'clavada', arco: 0.6, largo: 9 },
  chakram: { estela: 'giro', boca: 'mano', llega: 'chispa', arco: 0.1, largo: 9 }, boomerang: { estela: 'giro', boca: 'mano', llega: 'chispa', arco: 0.4, largo: 9 },
  orbe: { estela: 'brillo', boca: 'eter', llega: 'elemento', arco: 0.1, largo: 7 }, orbe_vacio: { estela: 'brillo', boca: 'eter', llega: 'elemento', arco: 0.1, largo: 9 },
  esquirla: { estela: 'brillo', boca: 'eter', llega: 'elemento', arco: 0.1, largo: 9 }, bola_fuego: { estela: 'brillo', boca: 'aliento', llega: 'elemento', arco: 0.5, largo: 8 },
  bola_nieve: { estela: 'gotas', boca: 'mano', llega: 'elemento', arco: 0.9, largo: 6 }, escupitajo: { estela: 'gotas', boca: 'mano', llega: 'salpica', arco: 1, largo: 6 },
  dardo: { estela: 'fina', boca: 'mano', llega: 'clavada', arco: 0.1, largo: 6 }, pluma: { estela: 'brillo', boca: 'mano', llega: 'elemento', arco: 0.3, largo: 8 },
  espora: { estela: 'gotas', boca: 'mano', llega: 'salpica', arco: 0.8, largo: 6 }, haz: { estela: 'nada', boca: 'eter', llega: 'elemento', arco: 0, largo: 0 },
  rayo: { estela: 'nada', boca: 'eter', llega: 'elemento', arco: 0, largo: 0 }, aliento: { estela: 'nada', boca: 'aliento', llega: 'elemento', arco: 0, largo: 0 },
  chorro: { estela: 'gotas', boca: 'mano', llega: 'salpica', arco: 0.2, largo: 0 }, lengua: { estela: 'nada', boca: 'mano', llega: 'polvo', arco: 0, largo: 0 },
  red: { estela: 'nada', boca: 'mano', llega: 'polvo', arco: 0.6, largo: 9 }, roca: { estela: 'humo', boca: 'mano', llega: 'explosion', arco: 2, largo: 8 },
};

// ---------------- armas del Rey: el gesto de cada tipo ----------------
/** borde de la estela: liso, a dientes, de llamas, de chispas, de viento, de eslabones, de vapor o partido en varias hojas */
export type Borde = 'liso' | 'dientes' | 'llamas' | 'chispas' | 'viento' | 'eslabones' | 'vapor' | 'gancho' | 'estrella';
export interface GestoArma {
  /** forma si el arma no trae la suya (las básicas) */ forma: FormaGolpe;
  /** cuántas hojas paralelas deja el tajo, cuánto engorda y el dibujo del borde */ hojas: number; peso: number; borde: Borde;
  /** lo que lanza, si dispara */ proy?: Proy; /** el suelo se queja: polvo y grietas */ suelo?: boolean; /** elemento propio del arma, tenga el material que tenga */ elem?: Elem;
}
const g = (forma: FormaGolpe, hojas: number, peso: number, borde: Borde, x: Partial<GestoArma> = {}): GestoArma => ({ forma, hojas, peso, borde, ...x });
export const GESTO_ARMA: Record<IdTipoArma | IdTipoGuerra, GestoArma> = {
  espada: g('arco', 1, 1, 'liso'), hacha: g('arco', 1, 1.35, 'gancho', { suelo: true }), maza: g('arco', 1, 1.5, 'estrella', { suelo: true }), lanza: g('arco', 1, 0.7, 'liso'),
  sable: g('arco', 1, 0.75, 'viento'), martillo: g('arco', 1, 1.7, 'estrella', { suelo: true }), arco: g('arco', 2, 0.5, 'viento', { proy: 'flecha' }), mosquete: g('arco', 1, 0.9, 'vapor', { proy: 'bala', elem: 'polvora' }),
  espada_larga: g('arco', 1, 1.1, 'liso'), sable_caballeria: g('arco', 1, 0.8, 'viento'), florete: g('estocada', 1, 0.6, 'liso'), ropera: g('estocada', 1, 0.8, 'chispas'),
  daga: g('tajo_corto', 2, 0.6, 'liso'), cuchillas: g('giro', 2, 0.6, 'liso'), hacha_batalla: g('barrido', 1, 1.4, 'gancho', { suelo: true }), mandoble: g('barrido', 1, 1.5, 'liso', { suelo: true }),
  alabarda: g('lanza', 1, 1.3, 'gancho'), pica: g('lanza', 1, 0.8, 'liso'), guadana: g('guadana', 1, 1.3, 'gancho'), maza_armas: g('aplastar', 1, 1, 'estrella', { suelo: true }),
  martillo_pesado: g('aplastar', 1, 1.4, 'estrella', { suelo: true }), mangual: g('giro', 1, 1, 'eslabones', { suelo: true }), latigo: g('latigo', 1, 0.8, 'liso'), arco_largo: g('disparo', 1, 1, 'liso', { proy: 'flecha' }),
  ballesta: g('disparo', 1, 1, 'liso', { proy: 'virote' }), mosquete_largo: g('disparo', 1, 1, 'vapor', { proy: 'bala' }), trabuco: g('cono', 1, 1, 'chispas', { proy: 'perdigones', elem: 'polvora' }), lanzallamas: g('cono', 1, 1, 'llamas', { proy: 'aliento', elem: 'fuego' }),
  katana: g('arco', 1, 0.7, 'chispas'), tridente: g('lanza', 3, 0.8, 'liso'), boomerang: g('disparo', 1, 1, 'liso', { proy: 'boomerang' }), jabalinas: g('disparo', 1, 1, 'liso', { proy: 'jabalina' }),
  garras: g('tajo_corto', 4, 0.5, 'liso'), cimitarra: g('arco', 1, 1.2, 'viento'), baston_guerra: g('giro', 2, 0.7, 'viento'), chakram: g('disparo', 1, 1, 'liso', { proy: 'chakram' }),
  pistola_eter: g('disparo', 1, 1, 'liso', { proy: 'orbe', elem: 'eter' }), canon_mano: g('cono', 1, 1.3, 'chispas', { proy: 'bola', elem: 'polvora', suelo: true }),
  espada_bastarda: g('arco', 1, 1.25, 'liso'), estoque: g('estocada', 1, 0.9, 'liso'), falcata: g('tajo_corto', 1, 1.2, 'gancho'), hoz_guerra: g('guadana', 1, 0.9, 'gancho'), kusarigama: g('latigo', 1, 1, 'gancho'),
  maza_estrella: g('aplastar', 1, 1.1, 'dientes', { suelo: true }), rompeespadas: g('tajo_corto', 1, 0.8, 'dientes'), hacha_arrojadiza: g('disparo', 1, 1, 'liso', { proy: 'hacha' }), honda_guerra: g('disparo', 1, 1, 'liso', { proy: 'piedra' }),
  arco_compuesto: g('disparo', 1, 1, 'viento', { proy: 'flecha' }), lanza_justa: g('lanza', 1, 1.6, 'viento'), partesana: g('lanza', 1, 1.1, 'dientes'), bisarma: g('barrido', 1, 1.2, 'dientes', { suelo: true }),
  martillo_vapor: g('aplastar', 1, 1.4, 'vapor', { suelo: true, elem: 'vapor' }), sierra_vapor: g('cono', 1, 1, 'dientes', { elem: 'vapor' }), ballesta_repeticion: g('disparo', 1, 1, 'liso', { proy: 'virote' }), hoja_tesla: g('arco', 1, 1, 'chispas', { elem: 'rayo' }),
  abanico_guerra: g('giro', 3, 0.8, 'viento', { elem: 'viento' }), canon_vapor: g('disparo', 1, 1.4, 'vapor', { proy: 'bola' }), canon_vapor_metralla: g('cono', 1, 1.2, 'vapor', { proy: 'perdigones', elem: 'polvora' }), canon_vapor_rotativo: g('disparo', 1, 1, 'vapor', { proy: 'bala' }),
  vara_eter: g('disparo', 1, 1, 'liso', { proy: 'orbe', elem: 'eter' }), vara_escarcha: g('cono', 1, 1, 'chispas', { proy: 'aliento', elem: 'frio' }), vara_vacio: g('disparo', 1, 1, 'liso', { proy: 'orbe_vacio', elem: 'sombra' }), vara_tormenta: g('giro', 1, 1, 'chispas', { elem: 'rayo' }), vara_luz: g('estocada', 1, 1.4, 'liso', { elem: 'luz' }),
  hacha_doble: g('giro', 2, 1.3, 'gancho', { suelo: true }), espada_dentada: g('arco', 1, 1.1, 'dientes'), tonfas: g('tajo_corto', 2, 1, 'viento'), lanza_ignea: g('lanza', 1, 1.1, 'llamas', { elem: 'fuego' }), pistola_vapor: g('disparo', 1, 1, 'vapor', { proy: 'bala' }), arpon_vapor: g('disparo', 1, 1, 'vapor', { proy: 'arpon' }),
};
export const gestoArma = (tipo: string): GestoArma | null => (GESTO_ARMA as Record<string, GestoArma | undefined>)[tipo] ?? null;

/** Remate de cada efecto de arma: qué se dibuja encima del golpeado. */
export type Remate = 'gotas' | 'llamas' | 'burbujas' | 'estrellas' | 'cristales' | 'relampago' | 'almas' | 'onda' | 'atraviesa' | 'columna' | 'aspa';
export const REMATE: Record<EfectoArma, { remate: Remate; elem: Elem }> = {
  sangrado: { remate: 'gotas', elem: 'sangre' }, quemadura: { remate: 'llamas', elem: 'fuego' }, veneno: { remate: 'burbujas', elem: 'veneno' }, aturdir: { remate: 'estrellas', elem: 'luz' },
  congelar: { remate: 'cristales', elem: 'frio' }, rayo: { remate: 'relampago', elem: 'rayo' }, robo: { remate: 'almas', elem: 'sangre' }, retroceso: { remate: 'onda', elem: 'viento' },
  perforar: { remate: 'atraviesa', elem: 'fisico' }, bendito: { remate: 'columna', elem: 'luz' }, critico: { remate: 'aspa', elem: 'luz' },
};
/** Golpe y aura de cada estado alterado (el Rey y las unidades). */
export const ESTADO: Record<IdEstado, { remate: Remate; elem: Elem; aura: string }> = {
  quemadura: { remate: 'llamas', elem: 'fuego', aura: 'llamas' }, veneno: { remate: 'burbujas', elem: 'veneno', aura: 'burbujas' }, sangrado: { remate: 'gotas', elem: 'sangre', aura: 'goteo' },
  congelar: { remate: 'cristales', elem: 'frio', aura: 'hielo' }, aturdir: { remate: 'estrellas', elem: 'luz', aura: 'estrellas' }, rayo: { remate: 'relampago', elem: 'rayo', aura: 'chispazos' },
};
/** Armas de mazmorra (reliquias): no se ven en la mano, así que su calidad enciende un segundo rastro en cada golpe. */
export const RELIQUIA: Record<TipoArmaMaz, Elem> = { latigo: 'fisico', guadana: 'planta', mangual: 'tierra', arpon: 'agua', ancla: 'agua', sable_pistola: 'polvora', lanza_canon: 'polvora', guantelete: 'vapor', chakram: 'frio', baculo_aurora: 'luz' };

// ---------------- clases del Rey: su golpe especial ----------------
export type Especial = 'torbellino' | 'dardos' | 'nova' | 'carga' | 'columna' | 'siega' | 'nube';
export const ESPECIAL: Record<IdClase, { que: Especial; elem: Elem }> = {
  guerrero: { que: 'torbellino', elem: 'fuego' }, cazador: { que: 'dardos', elem: 'planta' }, arcanista: { que: 'nova', elem: 'eter' }, caudillo: { que: 'carga', elem: 'sangre' },
  paladin: { que: 'columna', elem: 'luz' }, sombrio: { que: 'siega', elem: 'sombra' }, embaucador: { que: 'nube', elem: 'veneno' },
};

// ---------------- enemigos, tropas, vehículos y bestias ----------------
/** Cómo ataca de cerca */
export type Garra = 'mordisco' | 'garras' | 'cornada' | 'coletazo' | 'pisoton' | 'picotazo' | 'aguijon' | 'tentaculo' | 'pinza' | 'placaje' | 'aletazo' | 'punetazo' | 'grito' | 'absorber' | 'taladro' | 'llamarada' | 'vaporazo'
  | 'tajo' | 'cuchillada' | 'hachazo' | 'mazazo' | 'lanzada' | 'bastonazo';
/** De qué está hecho: lo que salta al golpearlo */
export type Materia = 'carne' | 'escama' | 'piedra' | 'metal' | 'madera' | 'hueso' | 'cristal' | 'hielo' | 'espectro' | 'quitina' | 'planta' | 'barro' | 'agua' | 'fuego' | 'pluma';
export const MATERIA: Record<Materia, { colores: [string, string, string]; trozo: 'gota' | 'chispa' | 'piedra' | 'astilla' | 'esquirla' | 'humo' | 'hoja' | 'brasa' | 'pluma'; n: number }> = {
  carne: { colores: ['#8a1c18', '#c83028', '#f07858'], trozo: 'gota', n: 4 }, escama: { colores: ['#4a7a34', '#8a1c18', '#c8d870'], trozo: 'gota', n: 4 }, piedra: { colores: ['#5c5a64', '#94929a', '#ccc8cc'], trozo: 'piedra', n: 5 },
  metal: { colores: ['#f0a030', '#ffe070', '#ffffff'], trozo: 'chispa', n: 7 }, madera: { colores: ['#5a3a1c', '#a0703a', '#e0b070'], trozo: 'astilla', n: 5 }, hueso: { colores: ['#8a7c60', '#d8ccb0', '#fff8e4'], trozo: 'astilla', n: 5 },
  cristal: { colores: ['#7a58d8', '#c0a4ff', '#ffffff'], trozo: 'esquirla', n: 6 }, hielo: { colores: ['#4a94cc', '#a8e0f8', '#ffffff'], trozo: 'esquirla', n: 6 }, espectro: { colores: ['#5a5c98', '#a0b4e8', '#e8f4ff'], trozo: 'humo', n: 4 },
  quitina: { colores: ['#3a2c1c', '#8ca03c', '#d8e070'], trozo: 'gota', n: 4 }, planta: { colores: ['#2f6a24', '#6ab03c', '#c0e870'], trozo: 'hoja', n: 5 }, barro: { colores: ['#3c2a18', '#6a4c2c', '#94744c'], trozo: 'gota', n: 5 },
  agua: { colores: ['#2c70b0', '#70bce8', '#e8fbff'], trozo: 'gota', n: 6 }, fuego: { colores: ['#d04414', '#ff9a2c', '#fff0a0'], trozo: 'brasa', n: 6 }, pluma: { colores: ['#8a7a68', '#d0c4b0', '#ffffff'], trozo: 'pluma', n: 4 },
};
type Regla<T> = [RegExp, T];
const busca = <T>(l: Regla<T>[], t: string): T | null => { for (const [r, v] of l) if (r.test(t)) return v; return null; };

/** Barcos y máquinas voladoras: disparan andanadas */
const RE_BARCO = /^z[23]_|^jefe_z|^saga_|fragata|corbeta|crucero|transporte|portazepelines|acorazado$|^acorazado_celeste|leviatan_eter|patrulla|destructor|carguero|ciudadela|canon/;
// las reglas miran el nombre interno; gana la primera que acierta. Lo que no acierte ninguna hace fallar el test (y en el juego usa un golpe corriente).
const DE_LEJOS: Regla<Proy>[] = [
  [/obus|morter|catapulta/, 'obus'], [/ametrallador|coche_blindado|zepelin_cazador|automata_centinela|autogiro|rompevientos/, 'bala'], [/globo_bombas|bombardero$|zepelin_bombardero|dirigible/, 'bomba'], [/submarino/, 'torpedo'],
  [/arponero|arpon/, 'arpon'], [/lanzarrayos|vidente|tejedor_eter|anguila|arcanista|saurio_arcano|ave_trueno|cuervo_trueno|dragon_tormenta|centinela_vapor|archivista|espectro_prisma/, 'rayo'],
  [/ojo_|lente|serafin|oruga_cristal|devoradora_de_estrellas|brujo_cristal|draco_aurora|sierpe_aurora|polilla_aurora/, 'haz'], [/z2_\w+_eter|z3_eter|jefe_z\d_eter|leviatan_eter|archimago|hechicera_luna|espectro_cripta|yeti_chaman|mago_escarcha|fusilero_eter|exorcista/, 'orbe'],
  [/vagoneta|arana_laton|oruga_vapor/, 'bola'], [RE_BARCO, 'bola'], [/artiller|tanque|fortaleza|lomo_polvora|cuerpo_asedio/, 'bola'],
  [/bruja|hechicera_pantano|bombardero_brea|saurio_brea|alquitran|reina_del_moho|hongo|escupidor|basilisco|gran_sierpe/, 'escupitajo'], [/ponzonoso|trampero|manticora/, 'dardo'], [/tejedor/, 'red'],
  [/dragon_marino|salamandra_vapor|rey_fumarola|draco_vapor|kraken|leviatan/, 'chorro'], [/dragon|draco|wyrm|sierpe|wyvern|titan_grieta|rey_del_invierno|quimera|emperatriz/, 'aliento'], [/fenix/, 'pluma'],
  [/incendiario|bomba|granadero|saboteador/, 'bomba'], [/elemental_de_fuego|fuego_/, 'bola_fuego'], [/garza|dama_|driade|elemental_de_hielo|reina_hielo|z4_|trineo_vapor|rompenieves/, 'esquirla'], [/yeti_lanzador/, 'roca'], [/trasgo_hondero/, 'bola_nieve'],
  [/hondero|macaco|inventor/, 'piedra'], [/lanzador|jabalin|tirador_ceniza|centauro/, 'jabalina'], [/ballestero/, 'virote'], [/arquer|guardabosques|vigia_lunar|cazador_perdido|domadora|caballito/, 'flecha'],
  [/mosqueter|fusilero|arcabuc|tirador|marino_bastion|pirata|infante|husar|desertor/, 'bala'], [/camaleon/, 'lengua'], [/chaman|animero|sirena|horror/, 'orbe_vacio'],
];
const DE_CERCA: Regla<Garra>[] = [
  // animales que llevan en el nombre algo que despista
  [/^(mz_)?(lobo|huargo|hiena|rata|perro|automata_perro|mimico)_?/, 'mordisco'], [/^(mz_)?(oso|gloton|aguila|condor|buho|lince|tigre)_(?!corteza)|usurpador/, 'garras'], [/ciempies|manticora/, 'aguijon'], [/murcielago_(?!vampiro)/, 'aletazo'], [/^varano/, 'coletazo'], [/cangrejo|percebe/, 'pinza'],
  [/sanguijuela|vampiro/, 'absorber'], [/colibri/, 'picotazo'], [/tesla/, 'punetazo'], [/engranero|acorazado$|de_la_veta/, 'mazazo'],
  // personas y saurios con arma
  [/taladro|zapador|barrenador/, 'taladro'], [/lanzallamas|igneo|llama_fatua|chatarrero|tizon|brulote/, 'llamarada'], [/caldera|gas_|elemental_vapor|cieno_|homunculo|mezcla/, 'vaporazo'],
  [/capitan|espadachin|alabardero_|oficial|maestro_jade|coracero|paladin|caballero|cortesano|sosias|duelista|abordador|desertor|jinete_dunas|general|senor_guerra|guardia_reloj|usurpador|rey_noche|rey_del|rey_sin|sombra_coronada|heraldo|naufrago|cazasombras|jinete_grieta|jinete_eter|saurio_cristal|guardian_nacar|guardia_topo|emperador|eco_cristal|serafin|reina_hielo|saurio_escarcha/, 'tajo'],
  [/cuchillo|agente|velado|lamesombras|trepatejados|cambiapiel|acechador|batidor|guerrillero|salteador_jinete|infante_marina|marinero|ladron|saqueador|incursor|mercenario|flanqueador|cazadora|duende|trasgo|esqueleto|ahogado|zombi|escalador|asaltador|espadachin|kobold|explorador|minero_hueco/, 'cuchillada'],
  [/hach|berserk|desguazador|bruto|montero|carambano_vivo|rompesaurios|cabrero|excavador|gnomo|marinero_ahogado/, 'hachazo'], [/monje|farolero|farero|animero|plañidera|chaman|vara|campanero|jardinero|capataz|ingeniero|heroe_general|doctor|vigia_de/, 'bastonazo'],
  [/lanc|jinete$|alabard|pica|legionario|pretoriano|centinela(?!_vapor|_tesla)|guardia_real|guardia$|guardia_|guardian_|montaraz|cazador|cazabestias|tridente|marfil|husar|soldado|lagarto_explorador|caballeria|jinete_|lomo|rodelero|escudero|jefe$|orden_|vigilante|contramaestre|inquisidor/, 'lanzada'],
  // golpes grandes
  [/garrote|maza|maton|mazo|cabecilla|caudillo|matagigantes|golem|coloso|yeti|ogro|troll|gigante(?!s)|minotauro|titan|mecha|automata|estatua|elemental|musgoso|ent_|senor_|tumulo|gargola|momia|gran_|behemot|guardian|aparecido|behemoth/, 'mazazo'], [/ariete|torre_asedio|rompemuros|vagoneta|calavera|erizo|estandarte|rompedor|globo|aeronave|dirigible|ornitoptero|carro/, 'placaje'],
  [/triceratops|toro|ciervo|rinoceronte|uro_|mamut|jabali|morsa|trompapala|iguana|carabao|desgarra_|jinete_mamut|cornudo|caballito/, 'cornada'],
  [/braquio|braquiosaurio|tortuga|corteza|megaterio/, 'pisoton'], [/estego|anquilo|cocodrilo|varano|salamandra|lagarto|basilisco|camaleon|lagartija/, 'coletazo'],
  [/cangrejo|percebe|ostra|escarabajo|mantis|pinza/, 'pinza'], [/kraken|pulpo|tentaculo|enredadera|medusa|sanguijuela|anguila|horror|raices|estrella_del/, 'tentaculo'], [/arana|aranha|aracnido|tarantula|escorpion|abeja|mosquito|escolopendra|ciempies|hormiga|manticora|avispa|dron|dardo|madre_del_nido|reina_de_las/, 'aguijon'],
  [/banshee|sirena|cantor|aullador|sonido|grillo/, 'grito'], [/bruma|sombra|espectro|devorador|espiritu|hada|chispa|fatuo|ventisca$|hechicera|dama|tejedor|desenterrador|corrupto|ojo_|vampiro|animas/, 'absorber'],
  [/grifo|hipogrifo|arpia|aguila|halcon|roc_|buho|lechuza|wyvern|quebranta/, 'garras'], [/pterodactilo|vencejo|gorrion|chova|colibri|cormoran|gaviota|alcatraz|frailecillo|cuervo|condor|garza|fenix|ave_|gallo/, 'picotazo'], [/polilla|murcielago|albatros|mariposa/, 'aletazo'],
  [/oso|tigre|lince|gloton|quimera|dientes_sable|llama_llamas|topo|tejon|garra|lobo_espino|draco|macaco|monstruo/, 'garras'],
  [/raptor|trex|espino|lobo|huargo|hiena|perro|rata|dragon|drake|serpiente|sierpe|wyrm|gusano|hidra|tiburon|morena|pez|mimo|cria_|madre|cocofre|carcoma|sapo|rana|reptil|desgarrador|jefe_|ahogapozos|coral|leviatan/, 'mordisco'],
  [/zancudo/, 'pisoton'], [/setilla|slime|hongo|seta|polvo/, 'placaje'],
];
const ELEMENTO: Regla<Elem>[] = [
  [/dragon_sombra/, 'sombra'], [/dragon_cristal|estelar/, 'luz'], [/dragon_azufre/, 'veneno'], [/espinosaurio|garza_hueso|desgarrador_rio/, 'agua'], [/archivista|exorcista|trasgo_chaman|^chaman/, 'eter'], [/^orden_|quebranta/, 'viento'],
  [/dragon_hielo|albo|cristal_eter/, 'frio'], [/marino|kraken|leviatan(?!_eter)|marea|ahogad|sentina|bodega|coral|marinero|naufrago|pecio|nacar|tiburon|sirena|medusa_flot|_sal(_|$)/, 'agua'], [/tormenta|trueno|rayo|tesla|electric|chispa(?!_de_aurora)/, 'rayo'],
  [/aurora|luna(r|$|s)|luz|estrella|serafin|faro|boreal|lente|farol/, 'luz'], [/escarcha|hielo|nieve|glaci|ventisca|helad|polar|invierno|carambano|banquisa|tundra|mamut|yeti|trineo|rompenieves|blanco|frio|congelado|glaciar/, 'frio'],
  [/vapor|caldera|laton|engranaj|geiser|fumarola|termal|automata|homunculo|zancudo|(^|_)dron|mecanic|gas_/, 'vapor'], [/venen|ponzo|basilisc|arana|aranha|tarantula|escorp|serpiente|varano|sapo|pantano|manticora|sierpe|cieno|slime|moho|brea|alquitran|turbera|cienaga|topo_ferreo|acido|mosquito|sed$|pozos/, 'veneno'],
  [/fuego|brasa|llama|dragon|draco|drake|volc|lava|igne|incend|ceniza|tizon|fenix|ascuas|grieta|brulote|carbon/, 'fuego'], [/(^|_)eter(_|$)|arcan|runic|prisma|archimago|amatista|cuarzo|cristal|abismo|horror/, 'eter'],
  [/sombra|espectr|fantasma|negra|negro|bruma|muert|coronada|banshee|osario|nocturn|noche|cripta|maldit|ahorcad|oscuridad|vampiro|hechicera|animero|tejedor|esqueleto|momia/, 'sombra'], [/seta|hongo|espora|raices|enredadera|jardin|musgo|driade|ent_|bosque|corteza|espino|liquen|selva|carcoma/, 'planta'],
  [/bomba|mortero|polvora|artiller|tanque|canon|mosquet|fusil|arcabuc|granader|saboteador|obus|humo|asedio/, 'polvora'], [/golem|roca|piedra|gusano|topo|excavador|obsidiana|titan|coloso|barro|elemental|grisu/, 'tierra'], [/sangr|desgarr|raptor|colmillo|lobo|hach|tiburon/, 'sangre'], [/grifo|aguila|halcon|arpia|buho|roc_|condor|albatros|wyvern|cielo|globo/, 'viento'],
];
const HECHO_DE: Regla<Materia>[] = [
  [/sosias/, 'cristal'], [/titan_grieta|desgarrador|saurio_(?!cristal|esc|acor)|_vapor$(?<=(salamandra|draco)_vapor)/, 'escama'],
  [/^z[23]_|^jefe_z[23]|^saga_|torre_asedio|ariete|catapulta|globo|aeronave|dirigible|carcoma|estandarte|mimo|percebe/, 'madera'], [/(golem|elemental|estatua|coloso|gigante|centinela)_(de_)?(hielo|glaciar|helada|escarcha|carambano)|carambano_vivo/, 'hielo'], [/coloso_marea/, 'agua'], [/cristal|cuarzo|amatista|prisma|lente|vidrio|gemas/, 'cristal'],
  [/tanque|mecha|automata|coche|blindado|acorazado|crucero|fragata|corbeta|patrulla|transporte|portazep|leviatan_eter|submarino|fortaleza|obus|artiller|zepelin|ornitop|vagoneta|taladro|arana_laton|oruga|fundicion|laton|(caballero|coloso|fusilero|lanzallamas|chatarrero|centinela|trineo|oruga)_(de_)?vapor|caldera|engranaje|zancudo|(^|_)dron|tesla|mecanic|ciudadela|destructor|carguero|trineo|rompe(nieves|vientos)|autogiro|coracero|caballero|paladin|guardia_(reloj|dorado|real|hielo|eter|del|osario|sal)|pretoriano|escudero|chatarr|acero|rodelero|centinela_hierro|heraldo_de_bronce/, 'metal'],
  [/golem|elemental_de_piedra|gargola|titan_de_obsidiana|cangrejo_roca|estatua|coloso|runico|pedrera|titan_de/, 'piedra'], [/golem_de_barro|cieno|slime|homunculo|mezcla|musgo/, 'barro'], [/esqueleto|osario|hueso|calavera|momia|animero|desenterrador|jinete_grieta/, 'hueso'],
  [/espectr|fantasma|espiritu|banshee|sombra|bruma|gas_|dama_|hada|aparecido|reina_hielo|hechicera_luna|fatuo|tejedor$|devorador_polar|sin_|elemental_vapor|coronada|chispa|serafin|eco_|velado|devorador|ojo_/, 'espectro'], [/elemental_de_fuego|llama_fatua|fuego|elemental_brasa|tizon|fenix$/, 'fuego'],
  [/arana|aranha|aracnido|tarantula|escorp|escarabajo|cangrejo|abeja|hormiga|mantis|escolop|ciempies|polilla|mosquito|grillo|ostra/, 'quitina'], [/seta|hongo|driade|ent_|enredadera|raices|liquen|moho|jardin|senor_bosque|setilla/, 'planta'], [/medusa|pulpo|kraken|anguila|sanguijuela|percebe|tentaculo/, 'agua'],
  [/gorrion|vencejo|chova|colibri|cormoran|gaviota|alcatraz|frailecillo|halcon|aguila|buho|cuervo|quebranta|condor|garza|roc_|albatros|ave_|grifo|arpia|hipogrifo|fenix/, 'pluma'], [/raptor|trex|saurio|dragon|draco|wyvern|wyrm|sierpe|serpiente|varano|iguana|estego|braqui|espino|triceratops|anquilo|basilisc|camaleon|lagart|hidra|cocodrilo|reptil|salamandra|sapo|(^|_)rana|tortuga|pterod|lanzador|saqueador|jefe|bruto|chaman/, 'escama'],
];
export interface Perfil { cerca: Garra; lejos: Proy | null; elem: Elem; hecho: Materia; /** 1 persona, 1,5 bestia grande, 2+ coloso */ talla: number; /** algo falló al buscar: usa el corriente */ falta?: string }
export interface Ficha { distancia?: boolean; vida: number }
const cache = new Map<string, Perfil>();
/** Cómo se ve atacar y recibir a cualquier unidad del juego. */
export function perfil(tipo: string, d?: Ficha): Perfil {
  let p = cache.get(tipo); if (p) return p;
  const lejos = d?.distancia ? busca(DE_LEJOS, tipo) : null, cerca = d?.distancia ? null : busca(DE_CERCA, tipo), vida = d?.vida ?? 60;
  p = { cerca: cerca ?? 'tajo', lejos: d?.distancia ? lejos ?? 'piedra' : null, elem: busca(ELEMENTO, tipo) ?? 'fisico', hecho: busca(HECHO_DE, tipo) ?? 'carne', talla: vida >= 1000 ? 2.4 : vida >= 450 ? 1.9 : vida >= 200 ? 1.5 : vida >= 90 ? 1.2 : 1 };
  if (d?.distancia ? !lejos : !cerca) p.falta = d?.distancia ? 'disparo' : 'golpe';
  if (d) cache.set(tipo, p); return p;
}
/** Clanes de la horda: tiñen el golpe de los suyos. */
export const CLAN: Record<string, Elem> = { barro: 'tierra', colmillo: 'sangre', ceniza: 'fuego', escarcha: 'frio', pantano: 'veneno', hueso: 'fisico', tormenta: 'rayo', engranaje: 'vapor', humo: 'polvora', eter: 'eter' };
/** Papeles de un clan que pelean distinto que su dibujo de base. */
export const PAPEL: Record<string, Partial<Perfil>> = { saqueador: {}, lanzador: {}, jinete: { cerca: 'mordisco' }, escudero: { cerca: 'placaje', hecho: 'metal' }, berserker: { cerca: 'hachazo' }, chaman: {}, rastreador: { cerca: 'garras' }, tirador: { lejos: 'jabalina' }, coloso: { cerca: 'pisoton' }, caudillo: { cerca: 'tajo' } };

// ---------------- jefes ----------------
/** Cada ataque avisado de los jefes: el color del aviso y lo que revienta al soltarlo. */
export type Golpazo = 'barrida' | 'surco' | 'pisoton' | 'aliento' | 'lluvia' | 'crater' | 'llamada' | 'curacion' | 'rugido' | 'remolino' | 'charco' | 'relampagos';
export const ATAQUE_JEFE: Record<IdAtaque, { golpe: Golpazo; elem: Elem | null; sacude: number }> = {
  barrido: { golpe: 'barrida', elem: null, sacude: 0.25 }, embestida: { golpe: 'surco', elem: 'tierra', sacude: 0.35 }, onda: { golpe: 'pisoton', elem: 'tierra', sacude: 0.5 }, aliento: { golpe: 'aliento', elem: 'fuego', sacude: 0.2 },
  lluvia: { golpe: 'lluvia', elem: null, sacude: 0.35 }, salto: { golpe: 'crater', elem: 'tierra', sacude: 0.55 }, refuerzos: { golpe: 'llamada', elem: 'sombra', sacude: 0.1 }, curar: { golpe: 'curacion', elem: 'planta', sacude: 0 },
  rugido: { golpe: 'rugido', elem: 'sangre', sacude: 0.35 }, remolino: { golpe: 'remolino', elem: null, sacude: 0.25 }, veneno: { golpe: 'charco', elem: 'veneno', sacude: 0.15 }, rayo: { golpe: 'relampagos', elem: 'rayo', sacude: 0.35 },
};
/** Muerte de los jefes, según su familia. */
export const MUERTE_JEFE: Record<Familia, { elem: Elem; trozos: Materia }> = { bestia: { elem: 'fuego', trozos: 'escama' }, guerrero: { elem: 'luz', trozos: 'metal' }, mar: { elem: 'agua', trozos: 'agua' }, mago: { elem: 'eter', trozos: 'cristal' }, maquina: { elem: 'polvora', trozos: 'metal' } };

// ---------------- torres y lo que no es una unidad ----------------
export const TORRE: Record<'torre' | 'canon' | 'tesla' | 'ballesta' | 'trampa' | 'barco', { proy: Proy | null; elem: Elem; calidad: number }> = {
  torre: { proy: 'flecha', elem: 'fisico', calidad: 1 }, canon: { proy: 'bola', elem: 'polvora', calidad: 3 }, tesla: { proy: 'rayo', elem: 'rayo', calidad: 4 }, ballesta: { proy: 'virote', elem: 'fisico', calidad: 3 }, trampa: { proy: null, elem: 'fisico', calidad: 2 }, barco: { proy: 'flecha', elem: 'fisico', calidad: 2 },
};
/** Golpes del Rey que no son un arma: defensa, esquiva y grito. */
export type Gesto = 'parada' | 'parada_perfecta' | 'guardia_rota' | 'escudo_roto' | 'esquiva' | 'grito' | 'furia' | 'explosion' | 'cura';
export const GESTO: Record<Gesto, Elem> = { parada: 'fisico', parada_perfecta: 'luz', guardia_rota: 'sangre', escudo_roto: 'tierra', esquiva: 'viento', grito: 'fuego', furia: 'sangre', explosion: 'polvora', cura: 'planta' };
