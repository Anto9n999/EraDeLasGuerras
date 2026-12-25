/** Qué pieza suena y cuánto se descansa entre una y otra. Sin DOM (lo usa audio.ts). */
/** Piezas tranquilas, de lo sencillo (arpa y flauta) a lo orquestal según avanza la era (1-5). Suenan igual en la ciudad que de paseo: así no se corta al salir. */
export const CALMA_ERA: string[][] = [
  ['cancion-tribal.mp3', 'era-alba.mp3', 'era-huerto.mp3', 'era-vega.mp3', 'era-camino.mp3', 'calma-arpa-sola.mp3', 'calma-flauta.mp3', 'calma-flores.ogg'],
  ['cancion-cosecha.mp3', 'era-vega.mp3', 'era-huerto.mp3', 'era-molino.mp3', 'era-camino.mp3', 'era-puente.mp3', 'calma-flauta.mp3', 'calma-pueblo.mp3', 'calma-arpa.mp3'],
  ['cancion-amor.mp3', 'cancion-explora.mp3', 'era-puente.mp3', 'era-molino.mp3', 'era-corte.mp3', 'era-camino.mp3', 'era-fragua.mp3', 'cancion-tren.mp3', 'cancion-forja.mp3', 'calma-aria.ogg', 'calma-margarita.mp3', 'calma-nomeolvides.mp3'],
  ['cancion-vapor.mp3', 'cancion-amor.mp3', 'cancion-forja.mp3', 'cancion-tren.mp3', 'era-fragua.mp3', 'era-corte.mp3', 'era-torre.mp3', 'era-faroles.mp3', 'era-puente.mp3', 'calma-junio.ogg', 'calma-nomeolvides.mp3'],
  ['cancion-eter.mp3', 'era-torre.mp3', 'era-corte.mp3', 'era-faroles.mp3', 'era-fragua.mp3', 'era-alba.mp3', 'calma-junio.ogg', 'calma-aria.ogg'],
];
/** de noche, lo más suave: arpa y viento */
export const NOCHE = ['cancion-nana.mp3', 'cancion-hielo.mp3', 'era-nana.mp3', 'era-estrellas.mp3', 'era-faroles.mp3', 'calma-nomeolvides.mp3', 'calma-margarita.mp3', 'calma-arpa-sola.mp3'];
/** En combate, en el mar y en las fiestas se turnan las piezas ajenas y las canciones propias (scripts/musica/canciones). */
/** con un jefe delante, solo esta */
export const JEFE = ['cancion-jefe.mp3'];
export const BATALLA = ['cancion-marcha.mp3', 'cancion-horda.mp3', 'batalla.mp3'];
export const MAR = ['cancion-puerto.mp3', 'mar.mp3'];
export const FIESTA = ['cancion-amor.mp3', 'cancion-juglar.mp3', 'cancion-boda.mp3', 'fiesta.mp3', 'cancion-taberna.mp3'];
/** Escenas que tienen más de una pieza: se elige una al entrar. */
const ESCENAS: Record<string, string[]> = { 'old-tower-inn.mp3': ['cancion-taberna.mp3', 'old-tower-inn.mp3'], 'batalla.mp3': BATALLA, 'mar.mp3': MAR, 'fiesta.mp3': FIESTA,
  'corte.mp3': ['cancion-corte.mp3', 'corte.mp3'], 'lamento.mp3': ['cancion-lamento.mp3', 'lamento.mp3'], 'noche.mp3': ['cancion-mazmorra.mp3', 'noche.mp3'], 'mercado.mp3': ['cancion-mercado.mp3', 'mercado.mp3'], 'eter.mp3': ['cancion-eter.mp3', 'eter.mp3'], 'cosecha.mp3': ['cancion-cosecha.mp3', 'cosecha.mp3'], 'bards-tale.mp3': ['cancion-bardo.mp3', 'bards-tale.mp3'], 'minstrel-dance.mp3': ['cancion-juglar.mp3', 'minstrel-dance.mp3'], 'festin.mp3': ['cancion-juglar.mp3', 'festin.mp3'], 'exploracion.mp3': ['cancion-explora.mp3', 'exploracion.mp3'], 'vapor.mp3': ['cancion-vapor.mp3', 'vapor.mp3'] };
/** Todas las piezas que suenan en alguna escena. */
export const DE_ESCENA = [...new Set(Object.values(ESCENAS).flat())];
export const deEscena = (n: string): readonly string[] => ESCENAS[n] ?? [n];
/** Tono de cada pieza: semitonos desde do mayor (las menores, su relativa mayor). Las notas de menús y premios se mueven a ese tono mientras suena, para no chocar. */
export const TONO: Record<string, number> = {
  'era-alba.mp3': 2, 'era-huerto.mp3': -5, 'era-vega.mp3': 5, 'era-molino.mp3': 0, 'era-camino.mp3': 0, 'era-puente.mp3': -5, 'era-fragua.mp3': 2, 'era-corte.mp3': 5, 'era-torre.mp3': 0, 'era-faroles.mp3': 0, 'era-nana.mp3': 5, 'era-estrellas.mp3': 2,
  'cancion-taberna.mp3': -5, 'cancion-marcha.mp3': 3, 'cancion-forja.mp3': 2, 'cancion-tren.mp3': 5, 'cancion-puerto.mp3': 0, 'cancion-horda.mp3': -2, 'cancion-boda.mp3': -5,
  'cancion-corte.mp3': 5, 'cancion-lamento.mp3': 4, 'cancion-mazmorra.mp3': -2, 'cancion-mercado.mp3': 5, 'cancion-tribal.mp3': 2, 'cancion-eter.mp3': -2, 'cancion-hielo.mp3': -3, 'cancion-cosecha.mp3': -3, 'cancion-bardo.mp3': -2,
  'cancion-juglar.mp3': -5, 'cancion-explora.mp3': 4, 'cancion-amor.mp3': 3, 'cancion-nana.mp3': 1, 'cancion-jefe.mp3': 1, 'cancion-vapor.mp3': 3,
  'calma-arpa-sola.mp3': 0, 'calma-arpa.mp3': -3, 'calma-flauta.mp3': 0, 'calma-flores.ogg': 0, 'calma-pueblo.mp3': -5, 'calma-aria.ogg': -5, 'calma-margarita.mp3': 2, 'calma-junio.ogg': 0, 'calma-nomeolvides.mp3': 5,
  'batalla.mp3': 3, 'fiesta.mp3': -2, 'mar.mp3': 0, 'bards-tale.mp3': -5, 'corte.mp3': 0, 'cosecha.mp3': -5, 'eter.mp3': -2, 'festin.mp3': -2, 'lamento.mp3': -5, 'mercado.mp3': 3, 'noche.mp3': 3, 'old-tower-inn.mp3': 1, 'minstrel-dance.mp3': -5, 'vapor.mp3': 4, 'exploracion.mp3': 2,
};
/** Las que suben de tono a mitad: desde qué segundo y a cuál. */
export const TRAMOS_TONO: Record<string, [segundo: number, tono: number][]> = { 'cancion-corte.mp3': [[81, 7]], 'cancion-mercado.mp3': [[94.8, 7]], 'cancion-hielo.mp3': [[96.2, -1]], 'cancion-juglar.mp3': [[129.4, 4]], 'cancion-explora.mp3': [[47.9, -5], [66.8, 4], [85.6, -5], [123.4, 4]], 'cancion-amor.mp3': [[24.9, 0], [41.2, 3], [75.8, 0]], 'cancion-jefe.mp3': [[115.4, 4]] };
export const tonoEn = (n: string, seg: number) => (TRAMOS_TONO[n] ?? []).reduce((t, [s, nuevo]) => (seg >= s ? nuevo : t), TONO[n] ?? 0);
/** cuánto suena cada archivo de fuerte (LUFS, medido): se igualan todos */
export const FUERTE: Record<string, number> = {
  'mercado.mp3': -8.6, 'cosecha.mp3': -11.6, 'old-tower-inn.mp3': -13.4, 'mar.mp3': -13.7, 'batalla.mp3': -13.9, 'eter.mp3': -14.1, 'vapor.mp3': -14.2, 'festin.mp3': -14.5, 'noche.mp3': -15.1, 'fiesta.mp3': -15.1, 'minstrel-dance.mp3': -16.7, 'lamento.mp3': -17, 'bards-tale.mp3': -17.2, 'corte.mp3': -25.2, 'exploracion.mp3': -22.5,
  'era-alba.mp3': -18.4, 'era-camino.mp3': -22.2, 'era-corte.mp3': -19.8, 'era-estrellas.mp3': -18.7, 'era-faroles.mp3': -18.3, 'era-fragua.mp3': -17.9, 'era-huerto.mp3': -18.7, 'era-molino.mp3': -19, 'era-nana.mp3': -20.4, 'era-puente.mp3': -20.3, 'era-torre.mp3': -20.6, 'era-vega.mp3': -17.1,
  'cancion-taberna.mp3': -16.5, 'cancion-marcha.mp3': -16.4, 'cancion-forja.mp3': -16.4, 'cancion-tren.mp3': -16.4, 'cancion-puerto.mp3': -16.4, 'cancion-horda.mp3': -16.4, 'cancion-boda.mp3': -16.4,
  'cancion-corte.mp3': -16.5, 'cancion-lamento.mp3': -16.5, 'cancion-mazmorra.mp3': -16.5, 'cancion-mercado.mp3': -16.5, 'cancion-tribal.mp3': -16.4, 'cancion-eter.mp3': -16.4, 'cancion-hielo.mp3': -16.5, 'cancion-cosecha.mp3': -16.5,
  'cancion-bardo.mp3': -16.5, 'cancion-juglar.mp3': -16.4, 'cancion-explora.mp3': -16.4, 'cancion-amor.mp3': -16.5, 'cancion-nana.mp3': -16.5, 'cancion-jefe.mp3': -16.4, 'cancion-vapor.mp3': -16.4,
  'calma-arpa-sola.mp3': -15.7, 'calma-flauta.mp3': -26.2, 'calma-flores.ogg': -21.4, 'calma-aria.ogg': -22.9, 'calma-margarita.mp3': -21.3, 'calma-junio.ogg': -17.9,
  'calma-arpa.mp3': -21.5, 'calma-nomeolvides.mp3': -20.1, 'calma-pueblo.mp3': -20.1,
};
/** por cuánto se multiplica cada archivo para que todos suenen igual (las de combate, algo por debajo) */
export const ganancia = (n: string) => 10 ** (((BATALLA.includes(n) || JEFE.includes(n) ? -23 : -21) - (FUERTE[n] ?? -20)) / 20);
/** la siguiente pieza: ninguna de las últimas que han sonado */
export function elegir(lista: readonly string[], ultimas: readonly string[], azar = Math.random()): string {
  const evita = new Set(ultimas.slice(-Math.min(3, lista.length - 1))), l = lista.filter((n) => !evita.has(n));
  return (l.length ? l : lista)[Math.floor(azar * (l.length || lista.length))];
}
/** segundos sin música entre pieza y pieza: que se oiga el campo */
export const descanso = (batalla: boolean, azar = Math.random()) => (batalla ? 14 + azar * 12 : 45 + azar * 55);
/** las piezas que este aparato sabe leer (los iPhone antiguos, solo .mp3) */
export const legibles = (l: readonly string[], ogg: boolean) => { const q = ogg ? l : l.filter((n) => !n.endsWith('.ogg')); return q.length ? q : l; };

/** Sala de música de la portada: todas las piezas, por grupos, con su nombre y cuándo suenan. */
export type Pieza = { n: string; titulo: string; cuando: string };
const pz = (n: string, titulo: string, cuando: string): Pieza => ({ n, titulo, cuando });
export const SALA: { grupo: string; piezas: Pieza[] }[] = [
  { grupo: 'Canciones en latín, hechas para el juego', piezas: [
    pz('cancion-taberna.mp3', 'Funde, funde (Sirve, sirve)', 'Tabernas y fiestas'), pz('cancion-marcha.mp3', 'Porta stabit (La puerta aguantará)', 'En combate'), pz('cancion-forja.mp3', 'Tunde, tunde, vapor (Golpea, golpea, vapor)', 'Eras 3 y 4'), pz('cancion-tren.mp3', 'Equus ferreus (El caballo de hierro)', 'Eras 3 y 4'),
    pz('cancion-puerto.mp3', 'Sal, sal, ad mare (Sal, sal, a la mar)', 'Navegando'), pz('cancion-horda.mp3', 'Veniunt (Ya vienen)', 'En combate'), pz('cancion-boda.mp3', 'Sic, volo (Sí, quiero)', 'Fiestas y ceremonias'), pz('cancion-corte.mp3', 'Saltat rex (El rey baila)', 'Castillos e historias'),
    pz('cancion-mercado.mp3', 'Quanti constat? (¿Cuánto cuesta?)', 'Mercado y almacenes'), pz('cancion-tribal.mp3', 'Terra pulsat (La tierra late)', 'Era 1'), pz('cancion-mazmorra.mp3', 'Nemo redit (Nadie vuelve)', 'Mazmorras e historias'), pz('cancion-lamento.mp3', 'Cinis et rosa (Ceniza y rosa)', 'Templos, criptas y finales tristes'),
    pz('cancion-eter.mp3', 'Veni, lumen (Ven, luz)', 'Era 5 e historias'), pz('cancion-hielo.mp3', 'Nix cadit (Cae la nieve)', 'De noche'),
    pz('cancion-cosecha.mp3', 'Falx et spica (La hoz y la espiga)', 'Era 2 e historias'),
    pz('cancion-bardo.mp3', 'Lucerna parva (Una luz pequeña)', 'Historias'),
    pz('cancion-juglar.mp3', 'Salta, stulte! (¡Salta, loco!)', 'Fiestas e historias'),
    pz('cancion-explora.mp3', 'Ultra montes (Más allá de los montes)', 'Era 3 e historias'),
    pz('cancion-amor.mp3', 'Hortus noster (Nuestro jardín)', 'Eras 3 y 4, fiestas y ceremonias'),
    pz('cancion-nana.mp3', 'Dormi, regnum (Duerme, reino)', 'De noche'),
    pz('cancion-jefe.mp3', 'Solus stabo (Estaré en pie, solo)', 'Contra un jefe'),
    pz('cancion-vapor.mp3', 'Urbs surgit (La ciudad se levanta)', 'Era 4 e historias'),
  ] },
  { grupo: 'Nuevas, hechas para el juego', piezas: [
    pz('era-alba.mp3', 'Alba en el valle', 'Eras 1 y 5'), pz('era-huerto.mp3', 'El huerto', 'Eras 1 y 2'), pz('era-vega.mp3', 'La vega', 'Eras 1 y 2'), pz('era-camino.mp3', 'Camino viejo', 'Eras 1 a 3'),
    pz('era-molino.mp3', 'El molino', 'Eras 2 y 3'), pz('era-puente.mp3', 'El puente de piedra', 'Eras 2 a 4'), pz('era-fragua.mp3', 'Brasas de la fragua', 'Eras 3 a 5'), pz('era-corte.mp3', 'Baile en la corte', 'Eras 3 a 5'),
    pz('era-torre.mp3', 'La torre alta', 'Eras 4 y 5'), pz('era-faroles.mp3', 'Faroles', 'Eras 4 y 5, y de noche'), pz('era-nana.mp3', 'Nana del reino', 'De noche'), pz('era-estrellas.mp3', 'Cielo de estrellas', 'De noche'),
  ] },
  { grupo: 'Tranquilas, de otros autores', piezas: [
    pz('calma-arpa-sola.mp3', 'Arpa sola', 'Era 1 y de noche'), pz('calma-flauta.mp3', 'Flauta', 'Eras 1 y 2'), pz('calma-flores.ogg', 'Flores amarillas', 'Era 1'), pz('calma-arpa.mp3', 'Arpa de la pradera', 'Era 2'), pz('calma-pueblo.mp3', 'Aldea callada', 'Era 2'),
    pz('calma-aria.ogg', 'Aria', 'Eras 3 y 5'), pz('calma-margarita.mp3', 'Margarita', 'Era 3 y de noche'), pz('calma-nomeolvides.mp3', 'Nomeolvides', 'Eras 3 y 4, y de noche'), pz('calma-junio.ogg', 'Junio', 'Eras 4 y 5'),
  ] },
  { grupo: 'Combate, mar, fiestas e historias', piezas: [
    pz('batalla.mp3', 'Batalla', 'En combate'), pz('mar.mp3', 'Mar', 'Navegando'), pz('fiesta.mp3', 'Fiesta', 'Fiestas y ceremonias'), pz('corte.mp3', 'Corte del rey', 'Castillos e historias'), pz('lamento.mp3', 'Lamento', 'Finales tristes'),
    pz('bards-tale.mp3', 'Cuento del bardo', 'Historias'), pz('cosecha.mp3', 'Cosecha', 'Historias'), pz('mercado.mp3', 'Mercado', 'Historias'), pz('festin.mp3', 'Festín', 'Historias'), pz('minstrel-dance.mp3', 'Danza del juglar', 'Historias'),
    pz('noche.mp3', 'Buenas noches', 'Historias'), pz('old-tower-inn.mp3', 'Posada de la torre', 'Historias'), pz('exploracion.mp3', 'Exploración', 'Historias'), pz('vapor.mp3', 'Vapor', 'Historias'), pz('eter.mp3', 'Éter', 'Historias'),
  ] },
];
