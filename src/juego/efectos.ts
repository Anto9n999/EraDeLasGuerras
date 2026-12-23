/** Recetas de los efectos: golpes de madera, piedra, papel y tela (Kenney y rubberduck, CC0) y notas de cuerda pulsada (Kenney, CC0). Sin DOM (lo usa audio.ts).
 *  Todas las notas salen de una sola escala (do mayor pentatónica): suene lo que suene a la vez, no choca. */
export type Efecto =
  | 'clic' | 'interruptor' | 'menu-abrir' | 'menu-cerrar' | 'construir' | 'obra' | 'terminado' | 'colocar' | 'borrar' | 'mejorar' | 'girar'
  | 'golpe' | 'entrenar' | 'botin' | 'monedas' | 'horda' | 'objetivo' | 'derrota' | 'victoria'
  /** v0.99.128: escenas de castillo y ciudades NPC */
  | 'puerta' | 'paso' | 'pagina' | 'campana' | 'fuego' | 'trueno' | 'gente' | 'gaviota' | 'aplauso' | 'maquina'
  /** v0.99.350: interfaz */
  | 'ui-tick' | 'ui-pestana' | 'ui-error' | 'ui-confirmar' | 'ui-tela' | 'ui-cuero' | 'ui-cierre';
export interface Receta {
  /** grabaciones: suena una al azar, nunca dos veces seguidas la misma */ de?: string[];
  /** fuerza a la que se deja la grabación (LUFS del tramo de 0,4 s más fuerte) */ a?: number;
  /** velocidad (más grave por debajo de 1) y a qué segundos se repite */ ritmo?: number; veces?: number[];
  /** notas (MIDI) una tras otra, separación en segundos y volumen de cada una; `una`: solo una de ellas, al azar */
  notas?: number[]; sep?: number; vol?: number; una?: boolean;
}
/** do mayor pentatónica, de sol3 a do7 */
export const ESCALA = [55, 57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96];
const MADERA = ['madera1', 'madera2', 'madera3'], TOQUE = ['toque1', 'toque2', 'toque3'], PIEDRA = ['piedra1', 'piedra2', 'piedra3'], MONEDA = ['moneda1', 'moneda2', 'moneda3'], HOJA = ['hoja1', 'hoja2'], LIBRO = ['libro1', 'libro2', 'libro3'], TELA = ['tela1', 'tela2'];
export const RECETAS: Record<Efecto, Receta> = {
  // construir
  colocar: { de: TOQUE, a: -23, notas: [60, 62, 64, 67, 69, 72, 74, 76], vol: 0.2, una: true },
  borrar: { de: TELA, a: -23, notas: [60, 57], sep: 0.06, vol: 0.2 },
  construir: { de: MADERA, a: -20, notas: [60, 62, 64, 67], vol: 0.24, una: true },
  girar: { de: TOQUE, a: -22, ritmo: 0.9 },
  obra: { de: ['martillo', 'madera3'], a: -20, veces: [0, 0.19] },
  mejorar: { de: PIEDRA, a: -21, notas: [60, 64, 67, 72], sep: 0.075, vol: 0.3 },
  terminado: { de: MADERA, a: -22, notas: [67, 72, 76], sep: 0.09, vol: 0.32 },
  // recompensas y combate
  monedas: { de: MONEDA, a: -21 },
  botin: { de: MONEDA, a: -23, notas: [72, 76], sep: 0.07, vol: 0.2 },
  objetivo: { notas: [72, 79], sep: 0.11, vol: 0.46 },
  victoria: { notas: [60, 64, 67, 72, 76, 79], sep: 0.085, vol: 0.28 },
  derrota: { notas: [69, 67, 64, 57], sep: 0.19, vol: 0.32 },
  horda: { de: ['madera1'], a: -23, ritmo: 0.55, veces: [0, 0.26, 0.52], notas: [57, 64], sep: 0.26, vol: 0.3 },
  entrenar: { de: ['entrenar'], a: -25 },
  golpe: { de: ['golpe1', 'golpe2', 'golpe3'], a: -19 },
  // menús: papel y madera, sin notas (son los que más se oyen)
  clic: { de: ['toque4', 'toque1'], a: -23 },
  interruptor: { de: ['toque3'], a: -23 },
  'menu-abrir': { de: HOJA, a: -23 },
  'menu-cerrar': { de: LIBRO, a: -22 },
  'ui-tick': { de: ['ui-tick'], a: -36 },
  'ui-pestana': { de: HOJA, a: -27 },
  'ui-tela': { de: TELA, a: -28 },
  'ui-cuero': { de: ['cuero'], a: -26 },
  'ui-cierre': { de: LIBRO, a: -23 },
  'ui-confirmar': { de: ['toque2'], a: -26, notas: [67, 72], sep: 0.07, vol: 0.24 },
  'ui-error': { de: ['madera2'], a: -24, ritmo: 0.8, veces: [0, 0.12], notas: [57], vol: 0.18 },
  // escenas
  puerta: { de: ['puerta'], a: -18 }, paso: { de: ['paso'], a: -27 }, pagina: { de: ['pagina'], a: -23 }, campana: { de: ['campana'], a: -19, ritmo: 1.06 }, fuego: { de: ['fuego'], a: -31 }, trueno: { de: ['trueno'], a: -17 },
  gente: { de: ['gente'], a: -20 }, gaviota: { de: ['gaviota'], a: -31 }, aplauso: { de: ['aplauso'], a: -21 }, maquina: { de: ['maquina'], a: -28 },
};
/** medido en cada archivo: [LUFS del tramo más fuerte, pico en dB] */
export const FUERZA: Record<string, [number, number]> = {
  madera1: [-14.8, 0.1], madera2: [-14.3, 0.1], madera3: [-14.9, 0.1], martillo: [-15, 0], toque1: [-22, -0.5], toque2: [-16.8, 0.1], toque3: [-17.5, 0], toque4: [-21, -0.4], piedra1: [-17.8, -0.2], piedra2: [-20.8, -2.4], piedra3: [-21.1, -0.2],
  moneda1: [-22.7, 0.4], moneda2: [-20.4, -0.9], moneda3: [-20.2, -1.5], tela1: [-27.8, -10.1], tela2: [-26.6, -7.9], hoja1: [-30.8, -8.1], hoja2: [-26, -4.8], libro1: [-15, 0.6], libro2: [-14.3, 1], libro3: [-16.2, 0.8], cuero: [-33.2, -11.8], entrenar: [-33.5, -11.3],
  golpe1: [-13.6, -1.3], golpe2: [-11.4, 0.5], golpe3: [-7.3, 1.8], 'ui-tick': [-13.4, -1.2], puerta: [-13.7, 1.3], paso: [-17.6, 0.2], pagina: [-21.3, 0.8], campana: [-13.7, 2], fuego: [-28.2, -6.5], trueno: [-15, -0.3], gente: [-12.2, -4.1], gaviota: [-26.3, -1.9], aplauso: [-20.2, -1.4], maquina: [-22.2, -10.8],
};
/** por cuánto se multiplica una grabación para dejarla a la fuerza `a` sin que sature */
export const ajuste = (n: string, a: number) => { const [f, p] = FUERZA[n] ?? [-18, 0]; return Math.min(10 ** ((a - f) / 20), 10 ** ((1 - p) / 20)); };
/** la nota que queda `pasos` más arriba (o abajo) en la escala */
export function subir(nota: number, pasos: number): number { const i = ESCALA.indexOf(nota); return ESCALA[Math.max(0, Math.min(ESCALA.length - 1, i + pasos))]; }
/** casillas marcadas de seguido: la nota sube por la escala y vuelve a bajar */
export const notaTrazo = (n: number, notas: readonly number[]) => { const u = notas.length - 1, k = n % (2 * u); return notas[k <= u ? k : 2 * u - k]; };

export type Tintineo = 'recoger' | 'moneda' | 'subir' | 'racha' | 'cofre' | 'mision' | 'critico';
export const TINTINEOS: Record<Tintineo, { notas: number[]; sep: number; vol: number }> = {
  recoger: { notas: [76, 79], sep: 0.06, vol: 0.18 },
  moneda: { notas: [79, 84], sep: 0.07, vol: 0.13 },
  subir: { notas: [60, 64, 67, 72, 76], sep: 0.08, vol: 0.28 },
  racha: { notas: [72], sep: 0.05, vol: 0.16 },
  cofre: { notas: [55, 60, 64, 67, 72, 79], sep: 0.08, vol: 0.3 },
  mision: { notas: [67, 72, 74, 79], sep: 0.09, vol: 0.26 },
  critico: { notas: [57], sep: 0.05, vol: 0.3 },
};
