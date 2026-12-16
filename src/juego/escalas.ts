// v1.9.4: escalas reales. El Rey mide 1,75 m y su dibujo 16 píxeles (a 1 casilla = 16 px), así que 1 m ≈ 9,14 px.
// `LARGO_M` = lado más largo visible de cada animal (largo si va a cuatro patas, alto si es una ave/jirafa), en metros.
// El tamaño con el que se dibuja sale de aquí (ya NO de `tam`, que ahora solo decide el botín).
export const PX_POR_METRO = 16 / 1.75;
export const ALTO_REY_M = 1.75;

export const LARGO_M: Record<string, number> = {
  gallina: 0.45, gallo: 0.5, pato: 0.55, ganso: 0.8, oveja: 1.2, cabra: 1.1, cerdo: 1.5, vaca: 2.4, caballo: 2.4, burro: 1.8,
  perro: 0.9, gato: 0.55, conejo: 0.45, ciervo: 2.0, lobo: 1.5, zorro: 0.9, caballo_salvaje: 2.2, bisonte: 3.0, jabali: 1.5, oso: 2.0,
  ardilla: 0.4, buho: 0.45, mariposa: 0.1, jaguar: 1.7, mono: 0.8, loro: 0.5, tapir: 2.0, serpiente: 1.8, rana: 0.12, cebra: 2.3,
  jirafa: 5.0, leon: 2.4, elefante: 5.5, avestruz: 2.3, hiena: 1.5, antilope: 1.7, camello: 3.0, escorpion: 0.15, buitre: 1.1, lagartija: 0.2,
  fenec: 0.55, cabra_montes: 1.5, aguila: 0.9, marmota: 0.6, condor: 1.2, reno: 2.0, mamut: 5.5, zorro_artico: 0.8, oso_polar: 2.7, pinguino: 1.0,
  cocodrilo: 4.5, garza: 1.2, libelula: 0.08, cangrejo: 0.25, gaviota: 0.6, tortuga: 1.0, foca: 1.8, nutria: 1.1, castor: 0.9, pez: 0.5,
  delfin: 2.5, ballena: 14, tiburon: 4.0, medusa: 0.4, salamandra: 0.2, murcielago: 0.3, tejon: 0.8, erizo: 0.25, pavo_real: 1.3, flamenco: 1.4,
  cisne: 1.3, lince: 1.0, puma: 1.7, coyote: 1.2, nu: 2.2, rinoceronte: 3.5, hipopotamo: 3.5, gorila: 1.7, panda: 1.5, canguro: 1.8,
  lemur: 0.6, suricata: 0.4, armadillo: 0.6, perezoso: 0.7, tucan: 0.55, colibri: 0.1, pavo: 1.0, mapache: 0.7, alce: 3.0, yak: 2.4,
  llama: 2.0, luciernaga: 0.02, abeja: 0.015, escarabajo: 0.03, gloton: 0.9, saiga: 1.4, perro_pradera: 0.35, ibis: 0.8, pez_fango: 0.15,
  lagarto_cornudo: 0.12, chacal: 1.2, caracol: 0.06,
};

/**
 * Píxeles (a 16 px por casilla) que debe medir el lado largo de un animal de `m` metros. Es proporcional al Rey,
 * con una pequeña compresión para lo diminuto (una abeja real no se vería): nada baja de unos 6 px.
 */
export const pxObjetivo = (m: number) => Math.max(m * PX_POR_METRO, 5.5 + m * 3);
/** Factor con el que dibujar un sprite cuyo lado largo mide `ladoLargoPx`. */
export const escalaPara = (m: number, ladoLargoPx: number) => pxObjetivo(m) / Math.max(1, ladoLargoPx);

/** Árboles y plantas altas del suelo: factor sobre su dibujo base (los árboles miden varios Reyes). */
export const ESCALA_DECO: Record<string, number> = {
  arbol: 2.3, selva: 2.5, manglar: 2.0, pino: 2.4, pinoVerde: 2.4, arbolDesnudo: 2.3, arbolEscarcha: 2.3, arbolCerezo: 2.2, arbolBlanco: 2.3,
  arbolFlorido: 2.3, arbolOtonoN: 2.3, arbolOtonoA: 2.3, arbolOtonoR: 2.3, arbolOtonoV: 2.3, acacia: 2.0, cactus: 1.8,
};
/** Castillo: se dibuja a este factor (4,7 casillas de ancho ≈ 8 m) y ocupa CASTILLO_W × CASTILLO_H casillas. */
export const CASTILLO_K = 1.3;
export const CASTILLO_W = 5, CASTILLO_H = 4;

/** Dinosaurios, dragones y monstruos: factor sobre su dibujo base cuando son tropas/criaturas (a la montura se le aplica `escalaMontura`). */
export const ESCALA_BESTIA: Record<string, number> = {
  trex: 2.4, braquiosaurio: 3.2, estegosaurio: 1.8, espinosaurio: 2.2, triceratops: 2, anquilosaurio: 1.8, pterodactilo: 1.5,
  dragon: 1.8, dragon_fuego: 2.2, dragon_hielo: 2.2, dragon_marino: 2.2, dragon_tormenta: 2.2, dragon_ancestral: 3,
  wyvern: 1.4, wyvern_cresta: 1.6, jinete_wyvern: 1.2, hidra: 1.4, fenix: 1.4, kraken: 3, leviatan: 3,
};
/** Como montura el Rey tiene que seguir viéndose: el factor se limita. */
export const escalaMontura = (id: string) => Math.min(1.5, ESCALA_BESTIA[id] ?? 1);

/** Plantas recolectables: factor sobre su dibujo base según la forma (una flor no mide 1,5 m; un árbol frutal sí varios). */
export const ESCALA_FLORA: Record<string, number> = {
  flor: 0.5, seta: 0.45, hierba: 0.6, junco: 0.85, arbusto: 0.9, cultivo: 0.7, acuatica: 0.8, cactus: 1.1, arbol: 1.6, palmera: 1.7,
};

/** Dibujos con una escala propia (los 50 árboles de v1.9.7: cada especie tiene su altura). */
export const escalaPropia = new WeakMap<object, number>();
