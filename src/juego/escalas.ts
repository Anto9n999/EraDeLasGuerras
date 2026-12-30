import { FICHAS_ZONA } from './bestiasZona';
import { FAUNA_NORTE } from './vidaPolar';
import { FAUNA_Z5 } from './vidaZ5';
import { FAUNA_ZONAS } from './vidaZonas';
// v1.9.4: escalas reales. El Rey mide 1,75 m y su dibujo 16 píxeles (a 1 casilla = 16 px), así que 1 m ≈ 9,14 px.
// `LARGO_M` = lado más largo visible de cada animal (largo si va a cuatro patas, alto si es una ave/jirafa), en metros.
// El tamaño con el que se dibuja sale de aquí (ya NO de `tam`, que ahora solo decide el botín).
export const PX_POR_METRO = 16 / 1.75;
export const ALTO_REY_M = 1.75;

/** v0.99.190: medidas de los animales del norte (las grandes, a mano; el resto, por su tamaño en casillas). */
const LARGO_NORTE: Record<string, number> = { ballena_boreal: 18, ballena_aurora: 20, beluga: 4.5, elefante_marino: 5, leon_marino: 2.6, foca_leopardo: 3.2, mamut_cristal: 5, mamutillo: 2.2,
  rinoceronte_lanudo: 3.8, megaloceros: 3, bisonte_estepa: 3.2, camello_lanudo: 3.2, uro_lanudo: 2.9, perezoso_gigante: 4, oso_cavernas: 3, oso_termal: 2.4, oso_escarcha: 2.6, tigre_sable: 2.5,
  leon_cavernas: 2.6, alce_blanco: 3, alce_aurora: 3, unicornio_escarcha: 2.4, grifo_nival: 2.6, caballo_estepa: 2.2, caribu: 2.1, yeti_menor: 1.9 };
export const LARGO_M: Record<string, number> = {
  ...Object.fromEntries(Object.entries(FAUNA_NORTE).map(([id, f]) => [id, LARGO_NORTE[id] ?? Math.round(f.tam * 150) / 100])),
  corzo: 1.2, comadreja: 0.3, mofeta: 0.5, gineta: 0.55, coati: 0.6, quokka: 0.5, wombat: 1.0, lagarto_ocelado: 0.6, abubilla: 0.3, urogallo: 0.85, perdiz: 0.35, codorniz: 0.2, ciervo_cristal: 2.0, lobo_eter: 1.5, jabali_vapor: 1.5, tortuga_laton: 0.9, // v0.99.66
  buey: 2.6, conejo_casero: 0.45, pavo_casero: 1.0, alpaca: 1.5, uro: 2.9, muflon: 1.2, gallo_bankiva: 0.5, asno_salvaje: 2.0, gato_montes: 0.75, anade: 0.55, ansar: 0.8, // v0.99.64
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
  // v1.11
  gamo: 1.5, liebre: 0.6, topo: 0.15, armino: 0.3, raton: 0.1, oso_negro: 1.8, lobo_blanco: 1.6, dingo: 1.2,
  licaon: 1.1, tigre: 2.8, leopardo: 1.9, guepardo: 2.0, leopardo_nieves: 2.0, ocelote: 1.0, caracal: 1.0, gacela: 1.2,
  kudu: 2.2, bufalo: 3.0, bufalo_agua: 2.8, buey_almizclero: 2.3, oryx: 1.9, dromedario: 3.0, vicuna: 1.5, rebeco: 1.2,
  okapi: 2.2, jabali_verrugoso: 1.4, hormiguero: 2.0, capibara: 1.2, puercoespin: 0.8, koala: 0.75, ornitorrinco: 0.5, chimpance: 1.2,
  orangutan: 1.4, mandril: 0.9, murcielago_frutero: 0.4, iguana: 1.4, camaleon: 0.3, dragon_komodo: 3.0, monstruo_gila: 0.5, caiman: 2.5,
  tortuga_gigante: 1.5, cobra: 2.0, cascabel: 1.4, piton: 5.0, anaconda: 6.0, vibora_nieve: 0.7, sapo: 0.15, rana_dardo: 0.04,
  ajolote: 0.25, petirrojo: 0.14, cuervo: 0.6, pajaro_carpintero: 0.25, martin_pescador: 0.17, halcon: 0.5, quebrantahuesos: 1.1, lechuza: 0.35,
  buho_nival: 0.6, grulla: 1.2, ciguena: 1.0, pelicano: 1.6, marabu: 1.4, avutarda: 1.0, faisan: 0.8, kiwi: 0.45,
  emu: 1.8, casuario: 1.7, pinguino_emperador: 1.2, frailecillo: 0.3, pato_mandarin: 0.45, albatros: 1.2, salmon: 0.8, pirana: 0.3,
  pez_globo: 0.3, pez_espada: 3.0, manta: 5.0, pulpo: 0.9, calamar_gigante: 10.0, orca: 7.0, narval: 4.5, morsa: 3.0,
  nutria_marina: 1.2, caballito_mar: 0.15, langosta: 0.5, mariposa_monarca: 0.1, mariposa_azul: 0.15, polilla_luna: 0.1, avispa: 0.02, mantis: 0.08,
  saltamontes: 0.05, hormiga_roja: 0.05, tarantula: 0.15, grifo_menor: 1.6, salamandra_hielo: 0.6, escarabajo_vapor: 0.2, polilla_eter: 0.2, lagarto_cristal: 0.6,
  fenix_menor: 0.6, basilisco: 1.5, unicornio: 2.3, pegaso: 2.4, sapo_trueno: 0.3,
};

// v0.99.309: criaturas de las cuevas de la Z5 (metros según su tam: monstruos grandes, animales pequeños)
for (const [id, d] of Object.entries({ ...FAUNA_Z5, ...FAUNA_ZONAS })) LARGO_M[id] = Math.round((0.15 + d.tam * 0.9) * 100) / 100;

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
/** v0.99.22: el castillo crece en CADA nivel (1-15), de 5×4 casillas a 11×8: ya no vuelve a ser pequeño al cambiar de era. */
export function tamCastillo(nivel: number): { w: number; h: number } {
  const t = Math.max(0, Math.min(14, Math.round(nivel) - 1));
  return { w: 5 + Math.floor((t * 6) / 14 + 0.5), h: 4 + Math.floor((t * 4) / 14 + 0.5) };
}
/** Rectángulo (casillas) del castillo de tamaño `tam` con la puerta en (cx, cy+1.5): crece hacia arriba y a los lados. */
export function rectDeCastillo(cx: number, cy: number, tam: number, rot = 0): RectCastillo {
  const { w, h } = tamCastillo(tam), X = Math.floor(cx), Y = Math.floor(cy), l = Math.floor(w / 2);
  if (rot === 1) return { x: X - 1, y: Y - l, w: h, h: w, rot };
  if (rot === 2) return { x: X + l - w + 1, y: Y - 1, w, h, rot };
  if (rot === 3) return { x: X + 2 - h, y: Y + l - w + 1, w: h, h: w, rot };
  return { x: X - l, y: Math.round(cy + 1.5) - h, w, h };
}
/** v0.99.528 (H100): ¿cae dentro del castillo o de su muro? (1 casilla de muro por delante de la puerta) */
export function enCastillo(c: { x: number; y: number; tam?: number; nivel?: number; rot?: number }, x: number, y: number, margen = 1) {
  const r = rectDeCastillo(c.x, c.y, c.tam ?? c.nivel ?? 1, c.rot); return x > r.x - margen && x < r.x + r.w + margen && y > r.y - margen && y < r.y + r.h + margen;
}
/** `rot`: hacia dónde mira la puerta (0 sur, 1 oeste, 2 norte, 3 este; sin poner = sur, como siempre) */
export interface RectCastillo { x: number; y: number; w: number; h: number; rot?: number }
/** v0.99.513 (U031): casillas que se guardan para el castillo: lo que ocupará su núcleo cuando acabe de crecer y MARGEN_CASTILLO alrededor para las estancias (2 delante de la puerta) */
export const MARGEN_CASTILLO = 4;
export function reservaCastillo(cx: number, cy: number, tam: number, rot = 0) {
  const r = rectDeCastillo(cx, cy, Math.max(4, tam), rot), m = MARGEN_CASTILLO, d = [0, 1, 2, 3].map((k) => (k === rot ? 2 : m)); // sur, oeste, norte, este
  return { x: r.x - d[1], y: r.y - d[2], w: r.w + d[1] + d[3], h: r.h + d[2] + d[0] };
}
/** ¿cae la casilla en lo que se guarda para el castillo? */
export function enReserva(c: { x: number; y: number; nivel: number; tam?: number; rot?: number }, x: number, y: number) { const q = reservaCastillo(c.x, c.y, c.tam ?? c.nivel, c.rot); return x + 1 > q.x && x < q.x + q.w && y + 1 > q.y && y < q.y + q.h; }
/** gira (dx, dy), pensado con la puerta al sur, a como mira el castillo */
export const girado = (dx: number, dy: number, rot = 0): [number, number] => (rot === 1 ? [-dy, dx] : rot === 2 ? [-dx, -dy] : rot === 3 ? [dy, -dx] : [dx, dy]);
/** punto delante de la puerta: a `lejos` casillas del centro (la pared está a 1,5) y `lado` hacia un lado */
export function frenteCastillo(c: { x: number; y: number; rot?: number }, lejos: number, lado = 0) { const [a, b] = girado(lado, lejos, c.rot); return { x: c.x + a, y: c.y + b }; }
/** las `n` filas de casillas de delante de la puerta */
export function pasoCastillo(r: RectCastillo, n: number): { x: number; y: number; w: number; h: number } {
  if (r.rot === 1) return { x: r.x - n, y: r.y, w: n, h: r.h };
  if (r.rot === 2) return { x: r.x, y: r.y - n, w: r.w, h: n };
  if (r.rot === 3) return { x: r.x + r.w, y: r.y, w: n, h: r.h };
  return { x: r.x, y: r.y + r.h, w: r.w, h: n };
}
/** la casilla (i, j) del castillo, contada con la puerta en la última fila, en el mapa */
export function casillaCastillo(r: RectCastillo, i: number, j: number): [number, number] {
  if (r.rot === 1) return [r.x + r.w - 1 - j, r.y + i];
  if (r.rot === 2) return [r.x + r.w - 1 - i, r.y + r.h - 1 - j];
  if (r.rot === 3) return [r.x + j, r.y + r.h - 1 - i];
  return [r.x + i, r.y + j];
}
/** ancho y fondo con la puerta de frente */
export const deFrente = (r: RectCastillo) => (r.rot && r.rot % 2 ? { w: r.h, h: r.w } : { w: r.w, h: r.h });

/** Dinosaurios, dragones y monstruos: factor sobre su dibujo base cuando son tropas/criaturas (a la montura se le aplica `escalaMontura`). */
export const ESCALA_BESTIA: Record<string, number> = {
  trex: 2.4, braquiosaurio: 3.2, estegosaurio: 1.8, espinosaurio: 2.2, triceratops: 2, triceratops_carga: 2, anquilosaurio: 1.8, pterodactilo: 1.5,
  dragon: 1.8, dragon_fuego: 2.2, dragon_hielo: 2.2, dragon_marino: 2.2, dragon_tormenta: 2.2, dragon_ancestral: 3,
  wyvern: 1.4, wyvern_cresta: 1.6, jinete_wyvern: 1.2, hidra: 1.4, fenix: 1.4, kraken: 3, leviatan: 3,
};
for (const f of FICHAS_ZONA) ESCALA_BESTIA[f.id] = f.escala; // v0.99.297
/** Como montura el Rey tiene que seguir viéndose: el factor se limita. */
export const escalaMontura = (id: string) => Math.min(1.5, ESCALA_BESTIA[id] ?? 1);

/** Plantas recolectables: factor sobre su dibujo base según la forma (una flor no mide 1,5 m; un árbol frutal sí varios). */
export const ESCALA_FLORA: Record<string, number> = {
  cristal: 0.75, liquen: 0.45, // v0.99.190
  flor: 0.5, seta: 0.45, hierba: 0.6, junco: 0.85, arbusto: 0.9, cultivo: 0.7, acuatica: 0.8, cactus: 1.1, arbol: 1.6, palmera: 1.7,
};
export const escalaPropia = new WeakMap<object, number>();
