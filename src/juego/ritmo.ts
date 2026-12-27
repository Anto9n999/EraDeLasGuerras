// v0.99.285: EL RITMO DEL REINO. Las mecánicas que ponen las cosas difíciles no llegan todas de golpe: cada una se activa cuando
// el jugador lleva un rato JUGANDO DE VERDAD (tiempo activo: con la ventana delante y tocando algo, no el reloj real)
// y su ciudad tiene cierta gente. Avisa unos minutos antes para que dé tiempo a prepararse. Una sola tabla para todo.
import type { Economia, TipoEd } from './economia';

export type IdRitmo = 'ferias' | 'rarezas' | 'asaltadores' | 'augurios' | 'forasteros' | 'rival' | 'hordas' | 'incendios' | 'noches' | 'crisis' | 'crimen' | 'luna' | 'calamidades' | 'naturaleza' | 'traiciones' | 'espias';
export interface DefRitmo { id: IdRitmo; nombre: string; min: number; pob: number; /** v0.99.388: era mínima (la de los edificios que lo previenen) */ era?: number; /** edificios que lo previenen o lo arreglan: llegan antes que él (lo vigila el test de lineaTiempo) */ antes?: TipoEd[]; aviso: string; llega: string }
/** minutos de juego activo y habitantes que hacen falta (las dos cosas); desde la Era del Vapor todo está activo */
export const RITMO: DefRitmo[] = [
  // v0.99.425: repartidos para que en cada rato lleguen uno o dos, y siempre después de los edificios que los previenen (`antes`)
  // v0.99.413: lo que antes pasaba desde el primer minuto (ferias, bandidos, augurios, forasteros, el Rey Rival) también espera su momento
  { id: 'hordas', nombre: 'Hordas de saurios', min: 29, pob: 14, antes: ['cuartel'], aviso: 'Los saurios de la horda rondan tus tierras: levanta empalizada y entrena lanceros.', llega: 'Desde ahora vendrán a destruir tu ciudad cada cierto tiempo: el reloj de arriba dice cuánto falta.' },
  { id: 'asaltadores', nombre: 'Bandidos', min: 39, pob: 15, aviso: 'Se habla de bandidos en los caminos: no te alejes de la ciudad sin un arma y algo de escolta.', llega: 'ya asaltan a quien anda lejos de su ciudad.' },
  { id: 'ferias', nombre: 'Ferias y sucesos del mapa', min: 61, pob: 7, aviso: '', llega: 'ya pasan por los caminos. Salen marcados en el mapa.' },
  { id: 'noches', nombre: 'Monstruos de la noche', min: 67, pob: 32, antes: ['farola', 'torre'], aviso: 'De noche se oyen cosas raras fuera de la muralla: pronto llegarán los monstruos nocturnos y los impostores. Un cuerpo de guardia ayuda.', llega: 'desde hoy salen al oscurecer. Pon farolas y un cuerpo de guardia.' },
  { id: 'rarezas', nombre: 'Rarezas del mundo', min: 71, pob: 0, aviso: '', llega: 'fíjate al pasear: hay plantas y animales que salen muy pocas veces.' },
  { id: 'forasteros', nombre: 'Forasteros', min: 94, pob: 48, aviso: '', llega: 'llegan viajeros, refugiados y predicadores. Decide en Vecinos si los acoges.' },
  { id: 'augurios', nombre: 'Augurios', min: 106, pob: 56, era: 2, antes: ['oratorio'], aviso: '', llega: 'la gente mira al cielo y se asusta con lo que no entiende. Un oratorio ayuda a explicarlo.' },
  { id: 'incendios', nombre: 'Incendios', min: 117, pob: 51, era: 2, antes: ['bomberos', 'fuente'], aviso: 'Con tanta gente y tanta leña, pronto habrá incendios: piensa en un parque de bomberos y en pozos.', llega: 'Ya puede haber: un parque de bomberos los apaga.' },
  { id: 'crisis', nombre: 'Crisis de temporada', min: 129, pob: 74, era: 2, antes: ['despensa', 'hospital', 'biblioteca', 'fuente'], aviso: 'Los viejos del pueblo temen un mal año: guarda comida en el almacén.', llega: 'ya puede haber sequías, heladas y plagas.' },
  { id: 'crimen', nombre: 'Delincuencia y bandas', min: 140, pob: 74, era: 2, antes: ['comisaria'], aviso: 'Con la riqueza llegan los ladrones: pronto hará falta policía.', llega: 'Ya hay delincuencia: si el pueblo está pobre y sin policía, crecerán las bandas.' },
  { id: 'luna', nombre: 'Lunas rojas', min: 151, pob: 86, era: 2, antes: ['cuerpo_guardia', 'muralla'], aviso: 'Los sabios ven la luna teñirse de rojo: pronto habrá noches de luna roja, mucho más peligrosas.', llega: 'Ya puede salir la luna roja.' },
  { id: 'calamidades', nombre: 'Calamidades', min: 163, pob: 96, era: 2, antes: ['dique', 'hospital', 'refugio', 'molino'], aviso: 'Tus consejeros temen inundaciones, epidemias y derrumbes: prepara la ciudad.', llega: 'ya puede haber inundaciones, epidemias y derrumbes.' },
  { id: 'rival', nombre: 'El Rey Rival', min: 174, pob: 72, aviso: 'Otro rey ha oído hablar de ti y no le gusta lo que oye.', llega: 'te ha elegido como enemigo y aprende de cada pelea contigo.' },
  { id: 'naturaleza', nombre: 'Volcanes y migraciones', min: 186, pob: 96, era: 2, antes: ['refugio'], aviso: 'La tierra tiembla y las manadas se mueven: pronto llegarán erupciones y migraciones de bestias.', llega: 'ya puede haber erupciones y manadas de paso.' },
  { id: 'espias', nombre: 'Justicia y espionaje', min: 200, pob: 118, era: 2, antes: ['comisaria', 'calabozo'], aviso: 'Otros reinos empiezan a mandar espías: pronto harán falta juzgados y cárcel.', llega: 'Ya hay espías, contrabando y presos que juzgar.' },
  { id: 'traiciones', nombre: 'Traiciones', min: 250, pob: 116, aviso: 'Hay murmullos en la corte: alguien podría traicionarte pronto.', llega: 'alguien de la corte ya puede conspirar contra ti.' },
];
export const RIT: Record<IdRitmo, DefRitmo> = Object.fromEntries(RITMO.map((r) => [r.id, r])) as never;
/** minutos de aviso antes de que llegue */
export const AVISO_MIN = 5;
/** era desde la que todo está activo (por si alguien avanza muy deprisa) */
export const ERA_TODO = 3;

const minutos = (e: Economia) => (e.tActivo ?? 0) / 60;
/** ¿Está ya activa esta mecánica? Sin ritmo guardado (pruebas, partidas sin ciudad) todo está activo. */
export function activa(e: Economia, id: IdRitmo): boolean {
  if (e.tActivo === undefined) return true;
  const d = RIT[id];
  if (e.ritmoFijo?.includes(id) && e.poblacion >= 12) return true; // partida de un calendario anterior: lo que ya había llegado se queda
  return (e.era ?? 1) >= ERA_TODO || ((e.era ?? 1) >= (d.era ?? 1) && minutos(e) >= d.min && e.poblacion >= d.pob);
}
/** Suma tiempo activo y devuelve los avisos nuevos (lo que llega pronto y lo que ya llegó), una sola vez cada uno. */
export function paso(e: Economia, dt: number): string[] {
  if (e.tActivo === undefined) return [];
  e.tActivo += dt;
  const vistos = (e.ritmoVisto ??= []), av: string[] = [];
  for (const d of RITMO) {
    if (!vistos.includes('a:' + d.id) && !activa(e, d.id) && (e.era ?? 1) >= (d.era ?? 1) && minutos(e) >= d.min - AVISO_MIN && e.poblacion >= d.pob * 0.8) { vistos.push('a:' + d.id); if (d.aviso) av.push(`Pronto: ${d.aviso}`); }
    if (!vistos.includes('l:' + d.id) && activa(e, d.id)) { vistos.push('l:' + d.id, 'a:' + d.id); av.push(`${d.nombre}: ${d.llega}`); }
  }
  return av;
}
/** Al cambiar los minutos o los habitantes de RITMO, subir en uno: las partidas guardadas conservan los sucesos que ya tenían. 2: principio alargado. */
export const VERSION_RITMO = 5;
/** Partidas de antes del ritmo: si ya tenían algo de ciudad, todo sigue como estaba (activo y sin avisos). */
export function iniciar(e: Economia, nueva: boolean) {
  if (e.tActivo !== undefined) { if (e.ritmoV !== VERSION_RITMO) { e.ritmoV = VERSION_RITMO; const ya = (e.ritmoVisto ?? []).filter((x) => x.startsWith('l:')).map((x) => x.slice(2)); if (ya.length) e.ritmoFijo = ya; } return; }
  e.ritmoV = VERSION_RITMO;
  if (nueva || (e.poblacion < 30 && (e.era ?? 1) === 1 && e.edificios.length < 12)) { e.tActivo = 0; e.ritmoVisto = []; return; }
  e.tActivo = 60 * 60 * 10; e.ritmoVisto = RITMO.flatMap((d) => ['a:' + d.id, 'l:' + d.id]);
}
/** La siguiente novedad y cuántos minutos faltan (para mostrarlo). */
export function siguiente(e: Economia): { d: DefRitmo; faltan: number } | null {
  const d = RITMO.find((r) => !activa(e, r.id)); if (!d) return null;
  return { d, faltan: Math.max(0, Math.ceil(d.min - minutos(e))) };
}
