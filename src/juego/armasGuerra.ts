// v0.99.65 — LA ARMERÍA DE GUERRA (idea del usuario): 400 armas y armaduras más para el Rey.
// · 20 TIPOS DE ARMA × 12 materiales = 240. Cada tipo golpea a su manera (forma del golpe, alcance, cadencia),
//   tiene su efecto especial y su sonido: el florete y la ropera pinchan en línea recta muy fina y lejos; la daga
//   golpea en un abanico ancho pero muy corto y muy rápido; la guadaña NO alcanza de cerca pero de lejos hace muchísimo
//   daño; el martillo aplasta en un círculo delante y aturde; el mangual gira alrededor del Rey; el látigo llega lejísimos
//   y frena; el arco, la ballesta y el mosquete disparan al más cercano; el trabuco escupe un cono; el lanzallamas quema…
// · 16 TIPOS DE ARMADURA × 10 materiales = 160. Genéricas (un poco contra todo) y ESPECIALIZADAS: contra el fuego,
//   contra golpes contundentes, contra el filo, contra flechas y balas, contra el éter, contra el frío y el veneno, y
//   de púas (devuelven daño).
// · Los materiales piden de TODO: recursos de la ciudad (cobre, hierro, carbón, acero, latón, éter, oro, piedra…) y los
//   materiales del Confín de las Tierras Reinadas (brea, ascua, cristal, sello). Para tenerlas todas hay que tenerlo todo.
// Lógica pura. combate.ts aplica la forma del golpe, los efectos y las resistencias.
import type { Coste } from './economia';
import type { Materiales } from './confin';

export type FormaGolpe = 'arco' | 'estocada' | 'tajo_corto' | 'guadana' | 'barrido' | 'aplastar' | 'lanza' | 'latigo' | 'disparo' | 'cono' | 'giro';
export type EfectoArma = 'sangrado' | 'quemadura' | 'veneno' | 'aturdir' | 'congelar' | 'rayo' | 'robo' | 'retroceso' | 'perforar' | 'bendito' | 'critico';
export type SonidoArma = 'silbido' | 'tajo' | 'pesado' | 'disparo' | 'cuerda' | 'fuego' | 'rayo' | 'cadena' | 'chasquido' | 'perforar';
export type TipoDano = 'filo' | 'contundente' | 'perforante' | 'fuego' | 'eter' | 'frio' | 'veneno';
export const TIPOS_DANO: TipoDano[] = ['filo', 'contundente', 'perforante', 'fuego', 'eter', 'frio', 'veneno'];
export const NOMBRE_DANO: Record<TipoDano, string> = { filo: 'filo', contundente: 'golpes', perforante: 'flechas y balas', fuego: 'fuego', eter: 'éter', frio: 'frío', veneno: 'veneno' };

/** C010: a cuántos corta el ataque un mismo golpe: el que pega a todo el mundo no puede dejar quieta a la horda entera. */
export const CORTA_MAX: Partial<Record<FormaGolpe, number>> = { barrido: 4, giro: 4 };
/** De los golpeados, a cuáles se les corta el ataque (los más cercanos). */
export const cortados = <U extends { x: number; y: number }>(forma: FormaGolpe, rey: { x: number; y: number }, l: U[]): U[] => { const n = CORTA_MAX[forma]; return n === undefined || l.length <= n ? l : [...l].sort((a, b) => Math.hypot(a.x - rey.x, a.y - rey.y) - Math.hypot(b.x - rey.x, b.y - rey.y)).slice(0, n); };
/** Cómo golpea un arma (lo lee combate.ts espadazo). */
export interface Golpe {
  forma: FormaGolpe;
  /** alcance máximo y mínimo (casillas): la guadaña no da a quien está pegado */
  alcance: number; min: number;
  /** para 'arco'/'cono'/'barrido'/'guadana': coseno mínimo del ángulo; para líneas: medio ancho (casillas) */
  ancho: number;
  /** multiplicador del daño del Rey y segundos entre golpes */
  mult: number; cd: number;
  empuje: number;
  efecto?: EfectoArma;
  sonido: SonidoArma;
  /** a cuántos alcanza como mucho (disparos: 1 si no perfora) */
  max?: number;
}

export type IdTipoGuerra =
  | 'espada_larga' | 'sable_caballeria' | 'florete' | 'ropera' | 'daga' | 'cuchillas' | 'hacha_batalla' | 'mandoble'
  | 'alabarda' | 'pica' | 'guadana' | 'maza_armas' | 'martillo_pesado' | 'mangual' | 'latigo' | 'arco_largo'
  | 'ballesta' | 'mosquete_largo' | 'trabuco' | 'lanzallamas'
  // v0.99.66: 10 más
  | 'katana' | 'tridente' | 'boomerang' | 'jabalinas' | 'garras' | 'cimitarra' | 'baston_guerra' | 'chakram' | 'pistola_eter' | 'canon_mano'
  // v0.99.71: 18 más
  | 'espada_bastarda' | 'estoque' | 'falcata' | 'hoz_guerra' | 'kusarigama' | 'maza_estrella' | 'rompeespadas' | 'hacha_arrojadiza' | 'honda_guerra'
  | 'arco_compuesto' | 'lanza_justa' | 'partesana' | 'bisarma' | 'martillo_vapor' | 'sierra_vapor' | 'ballesta_repeticion' | 'hoja_tesla' | 'abanico_guerra'
  // v0.99.72: cañones de vapor (Era Industrial), varas de éter (Era del Éter) y 6 más
  | 'canon_vapor' | 'canon_vapor_metralla' | 'canon_vapor_rotativo'
  | 'vara_eter' | 'vara_escarcha' | 'vara_vacio' | 'vara_tormenta' | 'vara_luz'
  | 'hacha_doble' | 'espada_dentada' | 'tonfas' | 'lanza_ignea' | 'pistola_vapor' | 'arpon_vapor';
export const TIPOS_GUERRA: Record<IdTipoGuerra, { nombre: string; desc: string; g: Golpe; base: number; vel?: number; /** v0.99.72: era mínima para forjarla */ era?: number }> = {
  espada_larga: { nombre: 'Espada larga', base: 5, desc: 'tajo en arco delante del Rey: la de siempre, pero mejor', g: { forma: 'arco', alcance: 2.4, min: 0, ancho: 0.3, mult: 1, cd: 0.36, empuje: 0.45, sonido: 'tajo' } },
  sable_caballeria: { nombre: 'Sable de caballería', base: 4, vel: 0.05, desc: 'tajo rápido y ancho; el Rey corre más', g: { forma: 'arco', alcance: 2.2, min: 0, ancho: 0.1, mult: 0.85, cd: 0.26, empuje: 0.3, sonido: 'silbido', efecto: 'sangrado' } },
  florete: { nombre: 'Florete', base: 4, vel: 0.04, desc: 'ESTOCADA en línea recta, muy fina y lejos: atraviesa a todos los que estén en la línea', g: { forma: 'estocada', alcance: 3.4, min: 0, ancho: 0.5, mult: 1.5, cd: 0.28, empuje: 0.5, sonido: 'silbido', efecto: 'critico' } },
  ropera: { nombre: 'Ropera', base: 5, vel: 0.02, desc: 'estocada aún más larga y certera (línea finísima)', g: { forma: 'estocada', alcance: 3.9, min: 0, ancho: 0.45, mult: 1.65, cd: 0.34, empuje: 0.55, sonido: 'silbido', efecto: 'perforar' } },
  daga: { nombre: 'Daga', base: 3, vel: 0.06, desc: 'abanico MUY ancho pero muy corto, y rapidísima', g: { forma: 'tajo_corto', alcance: 1.45, min: 0, ancho: -0.45, mult: 0.75, cd: 0.17, empuje: 0.1, sonido: 'tajo', efecto: 'sangrado' } },
  cuchillas: { nombre: 'Cuchillas gemelas', base: 3, vel: 0.05, desc: 'giro rápido a tu alrededor, de corto alcance', g: { forma: 'giro', alcance: 1.6, min: 0, ancho: -1, mult: 0.7, cd: 0.22, empuje: 0.15, sonido: 'tajo', efecto: 'sangrado' } },
  hacha_batalla: { nombre: 'Hacha de batalla', base: 6, vel: -0.02, desc: 'barrido pesado: hace sangrar', g: { forma: 'barrido', alcance: 2.5, min: 0, ancho: 0.05, mult: 1.1, cd: 0.5, empuje: 0.4, sonido: 'pesado', efecto: 'sangrado' } },
  mandoble: { nombre: 'Mandoble', base: 7, vel: -0.04, desc: 'espadón a dos manos: barrido enorme y lento', g: { forma: 'barrido', alcance: 3, min: 0, ancho: -0.25, mult: 1.2, cd: 0.62, empuje: 0.5, sonido: 'pesado', efecto: 'retroceso' } },
  alabarda: { nombre: 'Alabarda', base: 6, desc: 'pincha en línea y engancha: empuja lejos', g: { forma: 'lanza', alcance: 3.1, min: 0.6, ancho: 0.55, mult: 1.2, cd: 0.45, empuje: 1.2, sonido: 'perforar', efecto: 'retroceso' } },
  pica: { nombre: 'Pica', base: 5, desc: 'larguísima en línea: para tener lejos a los jinetes', g: { forma: 'lanza', alcance: 3.8, min: 0.8, ancho: 0.45, mult: 1.1, cd: 0.42, empuje: 0.9, sonido: 'perforar', efecto: 'perforar' } },
  guadana: { nombre: 'Guadaña', base: 8, vel: -0.02, desc: 'NO golpea de cerca (menos de 1 casilla), pero de lejos siega con muchísimo daño', g: { forma: 'guadana', alcance: 3.6, min: 1.7, ancho: -0.1, mult: 1.9, cd: 0.6, empuje: 0.2, sonido: 'silbido', efecto: 'robo' } },
  maza_armas: { nombre: 'Maza de armas', base: 6, vel: -0.02, desc: 'aplasta en un círculo delante y ATURDE', g: { forma: 'aplastar', alcance: 1.3, min: 0, ancho: 1.3, mult: 1.35, cd: 0.5, empuje: 0.35, sonido: 'pesado', efecto: 'aturdir' } },
  martillo_pesado: { nombre: 'Martillo pesado', base: 8, vel: -0.05, desc: 'el golpe más bruto: círculo grande y aturde más', g: { forma: 'aplastar', alcance: 1.6, min: 0, ancho: 1.75, mult: 1.7, cd: 0.72, empuje: 0.6, sonido: 'pesado', efecto: 'aturdir' } },
  mangual: { nombre: 'Mangual', base: 6, vel: -0.02, desc: 'bola con cadena: GIRA alrededor del Rey', g: { forma: 'giro', alcance: 2.3, min: 0.5, ancho: -1, mult: 1.05, cd: 0.5, empuje: 0.6, sonido: 'cadena', efecto: 'aturdir' } },
  latigo: { nombre: 'Látigo de guerra', base: 3, vel: 0.03, desc: 'llega lejísimos en línea y FRENA al enemigo', g: { forma: 'latigo', alcance: 4.4, min: 0, ancho: 0.5, mult: 0.8, cd: 0.34, empuje: 0, sonido: 'chasquido', efecto: 'congelar' } },
  arco_largo: { nombre: 'Arco largo', base: 4, vel: 0.03, desc: 'DISPARA al enemigo más cercano en la dirección del golpe (hasta 8 casillas)', g: { forma: 'disparo', alcance: 8, min: 0, ancho: 0.75, mult: 1.1, cd: 0.55, empuje: 0.1, sonido: 'cuerda', max: 1 } },
  ballesta: { nombre: 'Ballesta pesada', base: 6, desc: 'virote que ATRAVIESA a todos los de la línea (9 casillas)', g: { forma: 'disparo', alcance: 9, min: 0, ancho: 0.85, mult: 1.35, cd: 0.85, empuje: 0.3, sonido: 'cuerda', efecto: 'perforar', max: 6 } },
  mosquete_largo: { nombre: 'Mosquete largo', base: 7, desc: 'balazo lejano y potentísimo, lento de recargar', g: { forma: 'disparo', alcance: 10, min: 0, ancho: 0.8, mult: 1.8, cd: 1.05, empuje: 0.5, sonido: 'disparo', efecto: 'critico', max: 1 } },
  trabuco: { nombre: 'Trabuco', base: 6, desc: 'perdigones en CONO corto: barre a un grupo', g: { forma: 'cono', alcance: 3.4, min: 0, ancho: 0.55, mult: 1.9, cd: 0.9, empuje: 0.9, sonido: 'disparo', efecto: 'retroceso' } },
  // ---- v0.99.66: 10 tipos más ----
  katana: { nombre: 'Katana', base: 5, vel: 0.04, desc: 'corte rapidísimo y largo en arco estrecho: muchos críticos', g: { forma: 'arco', alcance: 2.7, min: 0, ancho: 0.55, mult: 1.15, cd: 0.24, empuje: 0.2, sonido: 'silbido', efecto: 'critico' } },
  tridente: { nombre: 'Tridente', base: 5, desc: 'tres puntas: estocada ANCHA en línea que atraviesa', g: { forma: 'lanza', alcance: 3, min: 0.3, ancho: 0.95, mult: 1.1, cd: 0.42, empuje: 0.6, sonido: 'perforar', efecto: 'perforar' } },
  boomerang: { nombre: 'Bumerán de guerra', base: 3, vel: 0.03, desc: 'se lanza y golpea a los 3 más cercanos del camino', g: { forma: 'disparo', alcance: 6, min: 0, ancho: 0.5, mult: 1.35, cd: 0.5, empuje: 0.3, sonido: 'silbido', max: 3 } },
  jabalinas: { nombre: 'Jabalinas', base: 6, desc: 'lanzamiento potentísimo a media distancia que derriba', g: { forma: 'disparo', alcance: 7, min: 1, ancho: 0.8, mult: 1.6, cd: 0.8, empuje: 0.8, sonido: 'perforar', efecto: 'retroceso', max: 1 } },
  garras: { nombre: 'Garras de combate', base: 3, vel: 0.06, desc: 'zarpazos dobles muy rápidos y cortos: desgarran', g: { forma: 'tajo_corto', alcance: 1.3, min: 0, ancho: -0.2, mult: 0.65, cd: 0.14, empuje: 0, sonido: 'tajo', efecto: 'sangrado' } },
  cimitarra: { nombre: 'Cimitarra', base: 5, vel: 0.03, desc: 'tajo curvo muy ancho, rápido', g: { forma: 'arco', alcance: 2.3, min: 0, ancho: -0.15, mult: 0.95, cd: 0.3, empuje: 0.35, sonido: 'tajo', efecto: 'sangrado' } },
  baston_guerra: { nombre: 'Bastón de guerra', base: 4, vel: 0.02, desc: 'molinete: gira y aturde a los que te rodean', g: { forma: 'giro', alcance: 2, min: 0, ancho: -1, mult: 0.85, cd: 0.42, empuje: 0.7, sonido: 'pesado', efecto: 'aturdir' } },
  chakram: { nombre: 'Chakram', base: 4, vel: 0.03, desc: 'aro afilado que vuela lejos y corta a 2', g: { forma: 'disparo', alcance: 7.5, min: 0, ancho: 0.6, mult: 1.05, cd: 0.45, empuje: 0.1, sonido: 'silbido', efecto: 'sangrado', max: 2 } },
  pistola_eter: { nombre: 'Pistola de éter', base: 4, vel: 0.02, desc: 'disparos rápidos de éter a media distancia', g: { forma: 'disparo', alcance: 6, min: 0, ancho: 0.75, mult: 0.8, cd: 0.3, empuje: 0.1, sonido: 'rayo', max: 1 } },
  canon_mano: { nombre: 'Cañón de mano', base: 9, vel: -0.06, desc: 'un cañón a cuestas: cono enorme, lentísimo y brutal', g: { forma: 'cono', alcance: 4.5, min: 0, ancho: 0.45, mult: 2.4, cd: 1.6, empuje: 1.4, sonido: 'disparo', efecto: 'aturdir' } },
  // ---- v0.99.71: 18 tipos más ----
  espada_bastarda: { nombre: 'Espada bastarda', base: 6, desc: 'a mano y media: arco algo más largo y pesado que la espada larga', g: { forma: 'arco', alcance: 2.7, min: 0, ancho: 0.2, mult: 1.15, cd: 0.42, empuje: 0.55, sonido: 'tajo' } },
  estoque: { nombre: 'Estoque', base: 5, desc: 'estocada que ATRAVIESA armaduras: perfora y busca el hueco', g: { forma: 'estocada', alcance: 3.2, min: 0, ancho: 0.6, mult: 1.55, cd: 0.36, empuje: 0.55, sonido: 'perforar', efecto: 'perforar' } },
  falcata: { nombre: 'Falcata', base: 5, vel: 0.02, desc: 'hoja curvada hacia dentro: tajo corto y brutal que hace sangrar mucho', g: { forma: 'tajo_corto', alcance: 1.9, min: 0, ancho: -0.1, mult: 1.2, cd: 0.3, empuje: 0.3, sonido: 'tajo', efecto: 'sangrado' } },
  hoz_guerra: { nombre: 'Hoz de guerra', base: 6, desc: 'guadaña corta: NO da pegado (a menos de media casilla), siega a media distancia', g: { forma: 'guadana', alcance: 2.8, min: 1, ancho: -0.05, mult: 1.5, cd: 0.45, empuje: 0.15, sonido: 'silbido', efecto: 'sangrado' } },
  kusarigama: { nombre: 'Kusarigama', base: 4, vel: 0.03, desc: 'hoz con cadena: latigazo larguísimo que engancha y hace sangrar', g: { forma: 'latigo', alcance: 4.8, min: 0, ancho: 0.45, mult: 0.95, cd: 0.4, empuje: -0.4, sonido: 'cadena', efecto: 'sangrado' } },
  maza_estrella: { nombre: 'Lucero del alba', base: 7, vel: -0.03, desc: 'maza de púas: aplasta, aturde y desgarra', g: { forma: 'aplastar', alcance: 1.4, min: 0, ancho: 1.45, mult: 1.5, cd: 0.58, empuje: 0.45, sonido: 'pesado', efecto: 'sangrado' } },
  rompeespadas: { nombre: 'Rompeespadas', base: 3, vel: 0.05, desc: 'daga dentada de parar: abanico corto y rapidísimo que ATURDE (desarma)', g: { forma: 'tajo_corto', alcance: 1.4, min: 0, ancho: -0.35, mult: 0.7, cd: 0.2, empuje: 0.1, sonido: 'tajo', efecto: 'aturdir' } },
  hacha_arrojadiza: { nombre: 'Hacha arrojadiza', base: 6, desc: 'se lanza a media distancia: golpe fuerte que hace sangrar', g: { forma: 'disparo', alcance: 5, min: 0, ancho: 0.7, mult: 1.4, cd: 0.6, empuje: 0.4, sonido: 'silbido', efecto: 'sangrado', max: 1 } },
  honda_guerra: { nombre: 'Honda de guerra', base: 3, vel: 0.04, desc: 'piedras a 7 casillas que ATURDEN', g: { forma: 'disparo', alcance: 7, min: 0, ancho: 0.7, mult: 0.85, cd: 0.4, empuje: 0.3, sonido: 'cuerda', efecto: 'aturdir', max: 1 } },
  arco_compuesto: { nombre: 'Arco compuesto', base: 4, vel: 0.04, desc: 'arco de cuerno y madera: dispara MUY rápido a 7 casillas', g: { forma: 'disparo', alcance: 7, min: 0, ancho: 0.7, mult: 0.85, cd: 0.32, empuje: 0.1, sonido: 'cuerda', max: 1 } },
  lanza_justa: { nombre: 'Lanza de justa', base: 7, vel: -0.02, desc: 'lanza de jinete: estocada larguísima que DERRIBA (empuja muchísimo)', g: { forma: 'lanza', alcance: 4.2, min: 1, ancho: 0.45, mult: 1.5, cd: 0.7, empuje: 1.8, sonido: 'perforar', efecto: 'retroceso' } },
  partesana: { nombre: 'Partesana', base: 6, desc: 'moharra ancha en un asta: pincha y corta en una línea gruesa', g: { forma: 'lanza', alcance: 3.3, min: 0.4, ancho: 0.75, mult: 1.2, cd: 0.46, empuje: 0.6, sonido: 'perforar', efecto: 'sangrado' } },
  bisarma: { nombre: 'Bisarma', base: 7, vel: -0.03, desc: 'hacha en un asta largo: barrido enorme a distancia', g: { forma: 'barrido', alcance: 3.4, min: 0.8, ancho: -0.1, mult: 1.15, cd: 0.62, empuje: 0.45, sonido: 'pesado', efecto: 'retroceso' } },
  martillo_vapor: { nombre: 'Martillo de vapor', base: 10, vel: -0.07, desc: 'pistón de vapor: el golpe más grande del juego, aturde a todo lo que pilla', g: { forma: 'aplastar', alcance: 2, min: 0, ancho: 2, mult: 2.1, cd: 1.1, empuje: 1.2, sonido: 'pesado', efecto: 'aturdir' } },
  sierra_vapor: { nombre: 'Sierra de vapor', base: 4, vel: -0.02, desc: 'disco dentado a motor: cono corto que corta sin parar', g: { forma: 'cono', alcance: 1.9, min: 0, ancho: 0.5, mult: 0.6, cd: 0.13, empuje: 0, sonido: 'cadena', efecto: 'sangrado' } },
  ballesta_repeticion: { nombre: 'Ballesta de repetición', base: 3, desc: 'cargador de virotes: ráfaga rapidísima a 7 casillas', g: { forma: 'disparo', alcance: 7, min: 0, ancho: 0.75, mult: 0.6, cd: 0.18, empuje: 0, sonido: 'cuerda', max: 1 } },
  hoja_tesla: { nombre: 'Hoja tesla', base: 5, desc: 'espada de bobinas: cada tajo lanza un RAYO que salta entre enemigos', g: { forma: 'arco', alcance: 2.4, min: 0, ancho: 0.3, mult: 1, cd: 0.4, empuje: 0.2, sonido: 'rayo', efecto: 'rayo' } },
  abanico_guerra: { nombre: 'Abanico de guerra', base: 3, vel: 0.05, desc: 'varillas de acero: gira a tu alrededor muy rápido y corta', g: { forma: 'giro', alcance: 1.8, min: 0, ancho: -1, mult: 0.7, cd: 0.2, empuje: 0.25, sonido: 'silbido', efecto: 'critico' } },
  // ---- v0.99.72: CAÑÓN DE VAPOR (solo desde la Era Industrial): 3 variantes ----
  canon_vapor: { nombre: 'Cañón de vapor de campaña', era: 4, base: 12, vel: -0.08, desc: 'ERA INDUSTRIAL · bala de vapor a 10 casillas: atraviesa a todos los de la línea y ATURDE. Lentísimo de recargar', g: { forma: 'disparo', alcance: 10, min: 0, ancho: 0.9, mult: 2.6, cd: 1.7, empuje: 1.5, sonido: 'disparo', efecto: 'aturdir', max: 5 } },
  canon_vapor_metralla: { nombre: 'Cañón de vapor de metralla', era: 4, base: 10, vel: -0.07, desc: 'ERA INDUSTRIAL · escupe metralla al rojo en un CONO enorme: quema a todo el grupo', g: { forma: 'cono', alcance: 5, min: 0, ancho: 0.4, mult: 1.9, cd: 1.3, empuje: 1.1, sonido: 'disparo', efecto: 'quemadura' } },
  canon_vapor_rotativo: { nombre: 'Cañón de vapor rotativo', era: 4, base: 5, vel: -0.06, desc: 'ERA INDUSTRIAL · seis cañones que giran con vapor: ráfaga continua a 8 casillas', g: { forma: 'disparo', alcance: 8, min: 0, ancho: 0.8, mult: 0.42, cd: 0.12, empuje: 0.15, sonido: 'disparo', max: 1 } },
  // ---- v0.99.72: VARA DE ÉTER (solo en la Era del Éter): 5 variantes ----
  vara_eter: { nombre: 'Vara de éter', era: 5, base: 6, desc: 'ERA DEL ÉTER · lanza un RAYO de éter que salta de enemigo en enemigo (hasta 3)', g: { forma: 'disparo', alcance: 8, min: 0, ancho: 0.8, mult: 1.2, cd: 0.45, empuje: 0.2, sonido: 'rayo', efecto: 'rayo', max: 3 } },
  vara_escarcha: { nombre: 'Vara de escarcha etérea', era: 5, base: 5, desc: 'ERA DEL ÉTER · aliento helado en cono: CONGELA a todos', g: { forma: 'cono', alcance: 4, min: 0, ancho: 0.5, mult: 0.9, cd: 0.4, empuje: 0, sonido: 'rayo', efecto: 'congelar' } },
  vara_vacio: { nombre: 'Vara del vacío', era: 5, base: 6, desc: 'ERA DEL ÉTER · un orbe oscuro que ROBA la vida del enemigo para el Rey', g: { forma: 'disparo', alcance: 7, min: 0, ancho: 0.7, mult: 1.3, cd: 0.6, empuje: -0.3, sonido: 'rayo', efecto: 'robo', max: 1 } },
  vara_tormenta: { nombre: 'Vara de la tormenta', era: 5, base: 5, desc: 'ERA DEL ÉTER · el Rey gira la vara y suelta RAYOS a todo su alrededor', g: { forma: 'giro', alcance: 3, min: 0, ancho: -1, mult: 0.9, cd: 0.55, empuje: 0.5, sonido: 'rayo', efecto: 'rayo' } },
  vara_luz: { nombre: 'Vara de luz sólida', era: 5, base: 7, desc: 'ERA DEL ÉTER · haz de luz en línea recta larguísima: BENDITA (×1,5 contra la noche)', g: { forma: 'estocada', alcance: 6, min: 0, ancho: 0.35, mult: 1.4, cd: 0.5, empuje: 0.3, sonido: 'rayo', efecto: 'bendito' } },
  // ---- v0.99.72: 6 armas más ----
  hacha_doble: { nombre: 'Hacha doble', base: 6, vel: -0.02, desc: 'dos hojas: gira a tu alrededor y hace sangrar', g: { forma: 'giro', alcance: 2.2, min: 0, ancho: -1, mult: 1.1, cd: 0.55, empuje: 0.5, sonido: 'pesado', efecto: 'sangrado' } },
  espada_dentada: { nombre: 'Espada dentada', base: 5, desc: 'filo de sierra: arco que desgarra (sangrado fuerte)', g: { forma: 'arco', alcance: 2.3, min: 0, ancho: 0.25, mult: 1.05, cd: 0.38, empuje: 0.3, sonido: 'tajo', efecto: 'sangrado' } },
  tonfas: { nombre: 'Tonfas', base: 3, vel: 0.05, desc: 'dos bastones cortos: golpes rapidísimos que ATURDEN', g: { forma: 'tajo_corto', alcance: 1.4, min: 0, ancho: -0.2, mult: 0.7, cd: 0.16, empuje: 0.3, sonido: 'pesado', efecto: 'aturdir' } },
  lanza_ignea: { nombre: 'Lanza ígnea', era: 3, base: 6, desc: 'ERA DEL VAPOR · punta con caldera: pincha en línea y QUEMA', g: { forma: 'lanza', alcance: 3.2, min: 0.4, ancho: 0.55, mult: 1.15, cd: 0.45, empuje: 0.5, sonido: 'fuego', efecto: 'quemadura' } },
  pistola_vapor: { nombre: 'Pistola de vapor', era: 3, base: 5, vel: 0.02, desc: 'ERA DEL VAPOR · tiros rápidos a media distancia', g: { forma: 'disparo', alcance: 6, min: 0, ancho: 0.75, mult: 0.95, cd: 0.36, empuje: 0.2, sonido: 'disparo', max: 1 } },
  arpon_vapor: { nombre: 'Arpón de vapor', era: 4, base: 7, desc: 'ERA INDUSTRIAL · dispara un arpón con cadena que ATRAE al enemigo hacia el Rey', g: { forma: 'disparo', alcance: 7, min: 0, ancho: 0.7, mult: 1.4, cd: 0.8, empuje: -2, sonido: 'cadena', efecto: 'perforar', max: 1 } },
  lanzallamas: { nombre: 'Lanzallamas de vapor', base: 4, desc: 'chorro de fuego en cono que QUEMA durante unos segundos', g: { forma: 'cono', alcance: 3.2, min: 0, ancho: 0.65, mult: 0.7, cd: 0.3, empuje: 0, sonido: 'fuego', efecto: 'quemadura' } },
};

export type IdTipoArm = 'gambeson_guerra' | 'cota_guerra' | 'coraza_guerra' | 'placas_guerra' | 'ignifuga' | 'salamandra' | 'acolchada' | 'placas_gruesas'
  | 'anillas' | 'escamas_guerra' | 'brigantina_guerra' | 'blindaje_vapor' | 'manto_runico' | 'traje_aislante' | 'pelliza' | 'puas'
  | 'jubon_seda' | 'armadura_hueso' | 'coraza_vapor' | 'escafandra' | 'armadura_tesla' | 'capa_eter'
  | 'cuero_tachonado' | 'espejo' | 'trinchera' | 'sombras'; // v0.99.66
/** Armaduras: vida base y lo que paran (fracción del daño de ese tipo que se quitan, ANTES de multiplicar por el material). */
export const TIPOS_ARM: Record<IdTipoArm, { nombre: string; vida: number; vel?: number; desc: string; resist: Partial<Record<TipoDano, number>>; espinas?: number; era?: number }> = {
  gambeson_guerra: { nombre: 'Gambesón de campaña', vida: 22, vel: 0.04, desc: 'genérico y ligero', resist: { filo: 0.05, contundente: 0.05, perforante: 0.05 } },
  cota_guerra: { nombre: 'Cota de guerra', vida: 32, vel: 0.01, desc: 'genérica', resist: { filo: 0.08, contundente: 0.04, perforante: 0.06 } },
  coraza_guerra: { nombre: 'Coraza de guerra', vida: 44, desc: 'genérica', resist: { filo: 0.08, contundente: 0.08, perforante: 0.08, fuego: 0.04 } },
  placas_guerra: { nombre: 'Arnés de placas', vida: 60, vel: -0.05, desc: 'genérica pesada: un poco contra todo', resist: { filo: 0.1, contundente: 0.1, perforante: 0.1, fuego: 0.06, eter: 0.06, frio: 0.06, veneno: 0.06 } },
  ignifuga: { nombre: 'Capa ignífuga', vida: 24, vel: 0.02, desc: 'especial contra el FUEGO', resist: { fuego: 0.3 } },
  salamandra: { nombre: 'Armadura de salamandra', vida: 46, vel: -0.02, desc: 'especial contra el FUEGO (pesada)', resist: { fuego: 0.42, filo: 0.04 } },
  acolchada: { nombre: 'Peto acolchado doble', vida: 30, desc: 'especial contra los GOLPES (mazas, brutos, rocas)', resist: { contundente: 0.3 } },
  placas_gruesas: { nombre: 'Placas gruesas', vida: 58, vel: -0.06, desc: 'especial contra los GOLPES (pesada)', resist: { contundente: 0.42, filo: 0.06 } },
  anillas: { nombre: 'Cota de anillas finas', vida: 30, vel: 0.02, desc: 'especial contra el FILO', resist: { filo: 0.3 } },
  escamas_guerra: { nombre: 'Loriga de escamas de guerra', vida: 48, vel: -0.02, desc: 'especial contra el FILO (pesada)', resist: { filo: 0.42, perforante: 0.06 } },
  brigantina_guerra: { nombre: 'Brigantina reforzada', vida: 36, desc: 'especial contra FLECHAS Y BALAS', resist: { perforante: 0.3 } },
  blindaje_vapor: { nombre: 'Blindaje antibalas de vapor', vida: 56, vel: -0.05, desc: 'especial contra FLECHAS Y BALAS (pesada)', resist: { perforante: 0.42, contundente: 0.06 } },
  manto_runico: { nombre: 'Manto rúnico', vida: 26, vel: 0.03, desc: 'especial contra el ÉTER y la magia', resist: { eter: 0.32 } },
  traje_aislante: { nombre: 'Traje aislante de válvulas', vida: 44, vel: -0.02, desc: 'especial contra el ÉTER (pesada)', resist: { eter: 0.42, fuego: 0.08 } },
  pelliza: { nombre: 'Pelliza de tundra encerada', vida: 34, desc: 'especial contra el FRÍO y el VENENO', resist: { frio: 0.36, veneno: 0.36 } },
  // ---- v0.99.66: 4 más ----
  cuero_tachonado: { nombre: 'Cuero tachonado', vida: 26, vel: 0.05, desc: 'genérica muy ligera', resist: { filo: 0.06, perforante: 0.06, veneno: 0.04 } },
  espejo: { nombre: 'Armadura de espejos', vida: 40, desc: 'especial contra el FUEGO y el ÉTER (los refleja)', resist: { fuego: 0.24, eter: 0.24 } },
  trinchera: { nombre: 'Blindaje de trinchera', vida: 64, vel: -0.07, desc: 'especial contra GOLPES y BALAS (la más pesada)', resist: { contundente: 0.28, perforante: 0.28 } },
  sombras: { nombre: 'Capa de las sombras', vida: 18, vel: 0.1, desc: 'casi no protege, pero el Rey vuela (+10 % velocidad)', resist: { frio: 0.1, veneno: 0.1 } },
  // ---- v0.99.72: 6 armaduras más ----
  jubon_seda: { nombre: 'Jubón de seda de araña', vida: 20, vel: 0.07, desc: 'ligerísimo: algo contra flechas y veneno', resist: { perforante: 0.12, veneno: 0.12 } },
  armadura_hueso: { nombre: 'Armadura de huesos', vida: 42, desc: 'especial contra FILO y GOLPES', resist: { filo: 0.2, contundente: 0.2 } },
  coraza_vapor: { nombre: 'Coraza de vapor', era: 3, vida: 62, vel: -0.04, desc: 'ERA DEL VAPOR · calderas en la espalda: contra golpes, balas y frío', resist: { contundente: 0.2, perforante: 0.2, frio: 0.2 } },
  escafandra: { nombre: 'Escafandra blindada', era: 4, vida: 70, vel: -0.06, desc: 'ERA INDUSTRIAL · cerrada del todo: contra fuego, frío y veneno', resist: { fuego: 0.28, frio: 0.28, veneno: 0.4 } },
  armadura_tesla: { nombre: 'Armadura tesla', era: 5, vida: 56, desc: 'ERA DEL ÉTER · bobinas que paran el éter y DEVUELVEN descargas a quien te pega', resist: { eter: 0.36, perforante: 0.1 }, espinas: 0.3 },
  capa_eter: { nombre: 'Capa de éter', era: 5, vida: 30, vel: 0.08, desc: 'ERA DEL ÉTER · flota: el Rey corre más y el éter casi no le toca', resist: { eter: 0.3, frio: 0.12 } },
  puas: { nombre: 'Armadura de púas', vida: 40, vel: -0.02, desc: 'DEVUELVE parte del daño a quien te pega cuerpo a cuerpo', resist: { filo: 0.05 }, espinas: 0.25 },
};

export type IdMatGuerra = 'bronce' | 'hierro' | 'acero' | 'plata' | 'laton' | 'obsidiana' | 'hueso' | 'brea' | 'ascua' | 'cristal' | 'eter' | 'sello'
  | 'cobre' | 'colmillo' | 'coral' | 'meteorito' | 'escama_dragon' | 'mithril';
/** Tier 1-5 · rareza 0-4 · multiplicador de daño/vida · nivel del Rey · efecto que añade · coste (ciudad + Confín). */
export const MATS_GUERRA: Record<IdMatGuerra, { nombre: string; de: string; tier: number; rareza: number; mult: number; nivel: number; color: string; luz: string; efecto?: EfectoArma; resistExtra?: Partial<Record<TipoDano, number>>; coste: Coste; mat?: Materiales;
  /** v0.99.71: cómo cambia el golpe (cadencia, alcance, empuje) y la velocidad del Rey */ cd?: number; alcance?: number; empuje?: number; vel?: number; rasgo?: string }> = {
  bronce: { nombre: 'Bronce', de: 'de bronce', tier: 1, rareza: 0, mult: 1.05, nivel: 1, color: '#b8803a', luz: '#e8b060', coste: { cobre: 40, madera: 30, oro: 40 } },
  hierro: { rasgo: 'pesado: empuja más', empuje: 0.1, nombre: 'Hierro forjado', de: 'de hierro forjado', tier: 1, rareza: 1, mult: 1.55, nivel: 3, color: '#6a707c', luz: '#9aa0aa', coste: { hierro: 80, carbon: 30, oro: 80 } },
  acero: { rasgo: 'templado: equilibrado y algo más rápido', cd: 0.95, nombre: 'Acero templado', de: 'de acero templado', tier: 2, rareza: 1, mult: 2.15, nivel: 6, color: '#8a96a8', luz: '#d0d8e4', coste: { acero: 60, carbon: 50, oro: 180 } },
  plata: { nombre: 'Plata bendita', de: 'de plata bendita', tier: 2, rareza: 2, mult: 2.3, nivel: 7, color: '#c8ccd4', luz: '#ffffff', efecto: 'bendito', resistExtra: { eter: 0.08 }, coste: { oro: 450, piedra: 120, acero: 30 } },
  laton: { rasgo: 'con resortes de vapor: golpea más rápido', cd: 0.9, nombre: 'Latón de vapor', de: 'de latón', tier: 3, rareza: 2, mult: 2.75, nivel: 9, color: '#c8902c', luz: '#f2c230', coste: { laton: 90, cobre: 60, carbon: 60, oro: 220 } },
  obsidiana: { rasgo: 'vidrio volcánico: el filo más afilado, pero frágil y lento', cd: 1.08, nombre: 'Obsidiana', de: 'de obsidiana', tier: 3, rareza: 2, mult: 2.9, nivel: 10, color: '#2a2234', luz: '#8a6aa8', efecto: 'sangrado', resistExtra: { fuego: 0.08 }, coste: { piedra: 400, carbon: 80, oro: 260 } },
  hueso: { rasgo: 'ligero y duro', vel: 0.02, nombre: 'Hueso de dragón', de: 'de hueso de dragón', tier: 3, rareza: 3, mult: 3.1, nivel: 11, color: '#e0d8c0', luz: '#fff8e0', efecto: 'robo', resistExtra: { fuego: 0.1 }, coste: { acero: 80, oro: 400, comida: 300 }, mat: { ascua: 2 } },
  brea: { nombre: 'Hierro embreado', de: 'de hierro embreado', tier: 4, rareza: 3, mult: 3.3, nivel: 12, color: '#3a3028', luz: '#7a6a4a', efecto: 'veneno', resistExtra: { veneno: 0.12 }, coste: { hierro: 200, acero: 80, oro: 300 }, mat: { brea: 4 } },
  ascua: { nombre: 'Acero de ascua', de: 'de ascua', tier: 4, rareza: 3, mult: 3.5, nivel: 13, color: '#c84a1a', luz: '#ffb040', efecto: 'quemadura', resistExtra: { fuego: 0.14, frio: 0.08 }, coste: { acero: 120, carbon: 150, oro: 350 }, mat: { ascua: 4 } },
  cristal: { rasgo: 'el cristal alarga el golpe', alcance: 1.08, nombre: 'Cristal arcano', de: 'de cristal arcano', tier: 4, rareza: 4, mult: 3.75, nivel: 14, color: '#8a6aff', luz: '#d0c0ff', efecto: 'congelar', resistExtra: { eter: 0.14, frio: 0.1 }, coste: { eter: 60, piedra: 300, oro: 400 }, mat: { cristal: 4 } },
  eter: { rasgo: 'casi no pesa y llega más lejos', alcance: 1.1, cd: 0.92, nombre: 'Éter forjado', de: 'de éter', tier: 5, rareza: 4, mult: 4.3, nivel: 15, color: '#5fc8f0', luz: '#c8f4ff', efecto: 'rayo', resistExtra: { eter: 0.18 }, coste: { eter: 150, laton: 120, acero: 120, oro: 500 }, mat: { eter: 4, cristal: 2 } },
  // ---- v0.99.71: 6 materiales más (solo para armas): cada uno cambia el golpe ----
  cobre: { nombre: 'Cobre', de: 'de cobre', tier: 1, rareza: 0, mult: 1, nivel: 1, color: '#d8803a', luz: '#f0b080', rasgo: 'blando pero conduce: chispea', cd: 1.05, coste: { cobre: 60, madera: 20, oro: 30 } },
  colmillo: { nombre: 'Colmillo de bestia', de: 'de colmillo', tier: 2, rareza: 1, mult: 1.95, nivel: 5, color: '#e8dcc0', luz: '#fff8e8', efecto: 'sangrado', rasgo: 'ligero y afilado: más rápido', cd: 0.9, vel: 0.02, coste: { comida: 200, hierro: 40, oro: 140 } },
  coral: { nombre: 'Coral del Poniente', de: 'de coral', tier: 3, rareza: 2, mult: 2.6, nivel: 9, color: '#e87a8a', luz: '#ffd0d8', efecto: 'congelar', rasgo: 'del fondo del mar: frena al enemigo y llega más lejos', alcance: 1.1, coste: { piedra: 200, comida: 150, oro: 260 }, mat: { brea: 1 } },
  meteorito: { nombre: 'Hierro de meteorito', de: 'de meteorito', tier: 4, rareza: 3, mult: 3.6, nivel: 13, color: '#4a4048', luz: '#a898a8', efecto: 'perforar', rasgo: 'PESADÍSIMO: pega más y empuja, pero es más lento', cd: 1.15, empuje: 0.4, vel: -0.02, coste: { hierro: 300, carbon: 120, oro: 420 }, mat: { ascua: 2, cristal: 1 } },
  escama_dragon: { nombre: 'Escama de dragón', de: 'de escama de dragón', tier: 5, rareza: 4, mult: 4.1, nivel: 15, color: '#c83a2a', luz: '#ffb060', efecto: 'quemadura', rasgo: 'arde por dentro: quema y aguanta el fuego', resistExtra: { fuego: 0.15 }, coste: { acero: 150, comida: 400, oro: 600 }, mat: { ascua: 4, sello: 1 } },
  mithril: { nombre: 'Mithril', de: 'de mithril', tier: 5, rareza: 4, mult: 4.4, nivel: 16, color: '#9ad8f0', luz: '#ffffff', efecto: 'critico', rasgo: 'ligerísimo: golpea mucho más rápido y el Rey corre más', cd: 0.82, vel: 0.05, coste: { acero: 200, eter: 120, oro: 800 }, mat: { cristal: 4, eter: 2 } },
  sello: { nombre: 'Sello real', de: 'del Sello Real', tier: 5, rareza: 4, mult: 4.8, nivel: 17, color: '#f2c230', luz: '#fff4c0', efecto: 'critico', coste: { oro: 1500, eter: 120, acero: 150, laton: 150 }, mat: { sello: 3, ascua: 2, brea: 2, cristal: 2 } },
};
export const ORDEN_MAT_G = Object.keys(MATS_GUERRA) as IdMatGuerra[];
/** Las armas usan los 12; las armaduras, 10 (sin obsidiana ni sello, que no se pueden llevar encima). */
export const MATS_ARMA = ORDEN_MAT_G;
/** v0.99.71: los 6 materiales nuevos son solo para armas */
const SOLO_ARMA = new Set<IdMatGuerra>(['cobre', 'colmillo', 'coral', 'meteorito', 'escama_dragon', 'mithril']);
export const MATS_ARMADURA = ORDEN_MAT_G.filter((m) => m !== 'obsidiana' && m !== 'sello' && !SOLO_ARMA.has(m));

export const NOMBRE_EFECTO: Record<EfectoArma, string> = {
  sangrado: 'hace sangrar', quemadura: 'quema', veneno: 'envenena', aturdir: 'aturde', congelar: 'congela y frena', rayo: 'el rayo salta a 2 enemigos más',
  robo: 'roba vida', retroceso: 'empuja lejos', perforar: 'atraviesa', bendito: '×1,5 contra las criaturas de la noche', critico: '25 % de golpe crítico (×2)',
};
/** Los efectos que el texto no ha dicho ya («barrido pesado: hace sangrar» no repite «hace sangrar»). */
export function conEfectos(texto: string, ef: EfectoArma[]): string {
  const l = ef.map((e) => NOMBRE_EFECTO[e]).filter((t) => !texto.includes(t));
  return l.length ? `${texto} · ${l.join(', ')}` : texto;
}
const pct = (v: number) => `${Math.round(v * 100)} %`;

export interface PiezaGuerra {
  id: string; hueco: 'arma' | 'armadura'; nombre: string; desc: string; nivel: number; coste: Coste; mat?: Materiales;
  ataque?: number; vida?: number; vel?: number; rareza: number; tier: number; material: IdMatGuerra; tipo: IdTipoGuerra | IdTipoArm;
  golpe?: Golpe; efectos?: EfectoArma[]; resist?: Partial<Record<TipoDano, number>>; espinas?: number; soloBotin: boolean;
  /** v0.99.72: era mínima del reino para forjarla */ era?: number;
}
function generar(): PiezaGuerra[] {
  const out: PiezaGuerra[] = [];
  for (const m of MATS_ARMA) {
    const M = MATS_GUERRA[m];
    for (const [t, d] of Object.entries(TIPOS_GUERRA) as [IdTipoGuerra, typeof TIPOS_GUERRA[IdTipoGuerra]][]) {
      const ataque = Math.round(d.base * M.mult), ef = [...new Set([d.g.efecto, M.efecto].filter(Boolean) as EfectoArma[])];
      // v0.99.71: el material cambia el golpe (más rápido, más largo, empuja más…)
      const golpe = M.cd || M.alcance || M.empuje ? { ...d.g, cd: Math.round(d.g.cd * (M.cd ?? 1) * 100) / 100, alcance: Math.round(d.g.alcance * (M.alcance ?? 1) * 100) / 100, empuje: Math.round((d.g.empuje + (M.empuje ?? 0)) * 100) / 100 } : d.g;
      const vel = Math.round(((d.vel ?? 0) + (M.vel ?? 0)) * 100) / 100 || undefined;
      out.push({ id: `rg_${t}_${m}`, hueco: 'arma', nombre: `${d.nombre} ${M.de}`, nivel: M.nivel, coste: M.coste, mat: M.mat, ataque, vel, rareza: M.rareza, tier: M.tier, material: m, tipo: t, era: d.era,
        golpe, efectos: ef, soloBotin: false,
        desc: conEfectos(`T${M.tier} · +${ataque} de ataque${vel ? ` · ${vel > 0 ? '+' : ''}${Math.round(vel * 100)} % velocidad` : ''} · ${d.desc}${M.rasgo ? ` · ${M.nombre.toLowerCase()}: ${M.rasgo}` : ''}`, ef) });
    }
  }
  for (const m of MATS_ARMADURA) {
    const M = MATS_GUERRA[m], k = 1 + (M.tier - 1) * 0.18; // las resistencias suben con el tier
    for (const [t, d] of Object.entries(TIPOS_ARM) as [IdTipoArm, typeof TIPOS_ARM[IdTipoArm]][]) {
      const vida = Math.round(d.vida * M.mult), resist: Partial<Record<TipoDano, number>> = {};
      for (const td of TIPOS_DANO) { const v = (d.resist[td] ?? 0) * k + (M.resistExtra?.[td] ?? 0); if (v > 0) resist[td] = Math.min(0.75, Math.round(v * 100) / 100); }
      const esp = d.espinas ? Math.round(d.espinas * k * 100) / 100 : undefined;
      out.push({ id: `rg_${t}_${m}`, hueco: 'armadura', nombre: `${d.nombre} ${M.de}`, nivel: M.nivel, coste: M.coste, mat: M.mat, vida, vel: d.vel, rareza: M.rareza, tier: M.tier, material: m, tipo: t, resist, espinas: esp, soloBotin: false, era: d.era,
        desc: `T${M.tier} · +${vida} de vida${d.vel ? ` · ${d.vel > 0 ? '+' : ''}${Math.round(d.vel * 100)} % velocidad` : ''} · ${d.desc} · para ${(Object.entries(resist) as [TipoDano, number][]).map(([td, v]) => `${pct(v)} de ${NOMBRE_DANO[td]}`).join(', ')}${esp ? ` · devuelve ${pct(esp)} del daño` : ''}` });
    }
  }
  return out;
}
export const PIEZAS_GUERRA: PiezaGuerra[] = generar();
export const PIEZA_GUERRA: Record<string, PiezaGuerra> = Object.fromEntries(PIEZAS_GUERRA.map((p) => [p.id, p]));

/** Golpe por defecto (la espada de siempre, = combate.ts ESPADA). */
/** el mismo golpe, más corto y más estrecho */
export function acortar(g: Golpe): Golpe {
  const recto = g.forma === 'estocada' || g.forma === 'lanza' || g.forma === 'latigo' || g.forma === 'aplastar';
  return { ...g, alcance: Math.max(1.2, Math.round(g.alcance * 70) / 100), min: Math.round(g.min * 60) / 100, ancho: g.forma === 'giro' ? g.ancho : recto ? Math.round(g.ancho * 75) / 100 : Math.round((g.ancho + (1 - g.ancho) * 0.3) * 100) / 100 };
}
export const GOLPE_BASE: Golpe = { forma: 'arco', alcance: 1.55, min: 0, ancho: 0.5, mult: 1, cd: 0.36, empuje: 0.45, sonido: 'tajo' };

/**
 * ¿Le da el golpe a un enemigo que está en (dx, dy) respecto al Rey, mirando hacia (vx, vy) (unitario)?
 * Devuelve false o true. Las formas:
 * arco/barrido/tajo_corto/guadana/cono: distancia entre min y alcance y ángulo (coseno ≥ ancho);
 * estocada/lanza/latigo: dentro de una línea recta de medio ancho `ancho`; aplastar: círculo de radio `ancho` centrado a
 * `alcance` delante; giro: anillo entero alrededor; disparo: lo decide combate.ts (el más cercano del cono).
 */
export function alcanza(g: Golpe, dx: number, dy: number, vx: number, vy: number): boolean {
  const d = Math.hypot(dx, dy);
  switch (g.forma) {
    case 'estocada': case 'lanza': case 'latigo': {
      const a = dx * vx + dy * vy, p = Math.abs(dx * vy - dy * vx);
      return a >= g.min - 0.2 && a <= g.alcance && p <= g.ancho;
    }
    case 'aplastar': return Math.hypot(dx - vx * g.alcance, dy - vy * g.alcance) <= g.ancho;
    case 'giro': return d <= g.alcance && d >= g.min;
    default:
      if (d > g.alcance || d < g.min) return false;
      return d <= 0.45 && g.min === 0 ? true : (dx * vx + dy * vy) / Math.max(d, 1e-6) >= g.ancho;
  }
}

/** Tipo de daño de un atacante (por cómo se llama y si ataca a distancia): lo paran las armaduras especializadas. */
export function tipoDanoDe(tipo: string, distancia = false): TipoDano {
  if (/dragon|fuego|llama|ascua|lanzallamas|fenix|volcan|salamandra|ifrit|ceniza|brasa|igneo|magma/.test(tipo)) return 'fuego';
  if (/hielo|helad|escarcha|yeti|glacia|nieve/.test(tipo)) return 'frio';
  if (/basilisco|veneno|arana|escorpion|brea|hidra|ponzo|toxi|ciénaga|cienaga|pantano/.test(tipo)) return 'veneno';
  if (/chaman|mago|eter|arcano|tesla|espectro|fantasma|bruja|hechi|rayo|tormenta|cristal|runa/.test(tipo)) return 'eter';
  if (distancia) return /hondero|catapulta|lanzador|canon|obus|artiller|mortero/.test(tipo) ? 'contundente' : 'perforante';
  if (/bruto|ogro|ariete|troll|golem|triceratops|martillo|maza|garrote|mamut|tanque|gigante|anquilo|automata|mecha|estego/.test(tipo)) return 'contundente';
  return 'filo';
}

/** Para el panel: cuántas piezas hay de cada cosa. */
export const RESUMEN = { armas: PIEZAS_GUERRA.filter((p) => p.hueco === 'arma').length, armaduras: PIEZAS_GUERRA.filter((p) => p.hueco === 'armadura').length };
