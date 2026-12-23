// v0.99.285: EL RITMO DEL REINO. Las mecánicas que ponen las cosas difíciles no llegan todas de golpe: cada una se activa cuando
// el jugador lleva un rato JUGANDO DE VERDAD (tiempo activo: con la ventana delante y tocando algo, no el reloj real)
// y su ciudad tiene cierta gente. Avisa unos minutos antes para que dé tiempo a prepararse. Una sola tabla para todo.
import type { Economia } from './economia';

export type IdRitmo = 'ferias' | 'rarezas' | 'asaltadores' | 'augurios' | 'forasteros' | 'rival' | 'hordas' | 'incendios' | 'noches' | 'crisis' | 'crimen' | 'luna' | 'calamidades' | 'naturaleza' | 'traiciones' | 'espias';
export interface DefRitmo { id: IdRitmo; nombre: string; min: number; pob: number; /** v0.99.388: era mínima (la de los edificios que lo previenen) */ era?: number; aviso: string; llega: string }
/** minutos de juego activo y habitantes que hacen falta (las dos cosas); desde la Era del Vapor todo está activo */
export const RITMO: DefRitmo[] = [
  // v0.99.413: lo que antes pasaba desde el primer minuto (ferias, bandidos, augurios, forasteros, el Rey Rival) también espera su momento
  { id: 'ferias', nombre: 'Ferias y sucesos del mapa', min: 6, pob: 8, aviso: '', llega: 'por los caminos ya pasan ferias, caravanas y otras cosas que ver. Salen marcadas en el mapa.' },
  { id: 'hordas', nombre: 'Hordas de saurios', min: 10, pob: 0, aviso: 'Los saurios de la horda rondan tus tierras: levanta empalizada y entrena lanceros.', llega: 'Las hordas de saurios ya atacan tu ciudad.' },
  { id: 'rarezas', nombre: 'Rarezas del mundo', min: 14, pob: 0, aviso: '', llega: 'fíjate al pasear: hay plantas y animales que salen muy pocas veces.' },
  { id: 'asaltadores', nombre: 'Bandidos', min: 18, pob: 12, aviso: 'Se habla de bandidos en los caminos: no te alejes de la ciudad sin un arma y algo de escolta.', llega: 'los bandidos ya asaltan a quien anda lejos de su ciudad.' },
  { id: 'incendios', nombre: 'Incendios', min: 25, pob: 20, era: 2, aviso: 'Con tanta gente y tanta leña, pronto habrá incendios: piensa en un parque de bomberos y en pozos.', llega: 'Desde ahora puede haber incendios.' },
  { id: 'augurios', nombre: 'Augurios', min: 30, pob: 20, aviso: '', llega: 'la gente mira al cielo y se asusta con lo que no entiende. Un oratorio ayuda a explicarlo.' },
  { id: 'forasteros', nombre: 'Forasteros', min: 35, pob: 24, aviso: '', llega: 'llegan viajeros, refugiados y predicadores de otras tierras. Las leyes de acogida están en Ciudadanía.' },
  { id: 'noches', nombre: 'Monstruos de la noche', min: 40, pob: 25, aviso: 'De noche se oyen cosas raras fuera de la muralla: pronto llegarán los monstruos nocturnos y los impostores. Un cuerpo de guardia ayuda.', llega: 'Las noches ya traen monstruos e impostores.' },
  { id: 'crisis', nombre: 'Crisis de temporada', min: 60, pob: 35, aviso: 'Los viejos del pueblo temen un mal año: guarda comida en el almacén.', llega: 'Ya puede haber crisis de temporada (sequías, heladas, plagas).' },
  { id: 'rival', nombre: 'El Rey Rival', min: 70, pob: 40, aviso: 'Otro rey ha oído hablar de ti y no le gusta lo que oye.', llega: 'un rey enemigo te ha elegido como rival: aprenderá de cada pelea contigo.' },
  { id: 'crimen', nombre: 'Delincuencia y bandas', min: 80, pob: 50, era: 2, aviso: 'Con la riqueza llegan los ladrones: pronto hará falta policía.', llega: 'Ya hay delincuencia: si el pueblo está pobre y sin policía, crecerán las bandas.' },
  { id: 'luna', nombre: 'Lunas rojas', min: 110, pob: 60, aviso: 'Los sabios ven la luna teñirse de rojo: pronto habrá noches de luna roja, mucho más peligrosas.', llega: 'Ya puede salir la luna roja.' },
  { id: 'calamidades', nombre: 'Calamidades', min: 140, pob: 80, era: 2, aviso: 'Tus consejeros temen inundaciones, epidemias y derrumbes: prepara la ciudad.', llega: 'Ya puede haber calamidades (se previenen con los edificios adecuados).' },
  { id: 'naturaleza', nombre: 'Volcanes y migraciones', min: 170, pob: 90, aviso: 'La tierra tiembla y las manadas se mueven: pronto llegarán erupciones y migraciones de bestias.', llega: 'Ya hay erupciones y migraciones de bestias.' },
  { id: 'espias', nombre: 'Justicia y espionaje', min: 200, pob: 110, era: 2, aviso: 'Otros reinos empiezan a mandar espías: pronto harán falta juzgados y cárcel.', llega: 'Ya hay espías, contrabando y presos que juzgar.' },
  { id: 'traiciones', nombre: 'Traiciones', min: 240, pob: 140, aviso: 'Hay murmullos en la corte: alguien podría traicionarte pronto.', llega: 'Ya puede haber traiciones en la corte.' },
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
/** Partidas de antes del ritmo: si ya tenían algo de ciudad, todo sigue como estaba (activo y sin avisos). */
export function iniciar(e: Economia, nueva: boolean) {
  if (e.tActivo !== undefined) return;
  if (nueva || (e.poblacion < 30 && (e.era ?? 1) === 1 && e.edificios.length < 12)) { e.tActivo = 0; e.ritmoVisto = []; return; }
  e.tActivo = 60 * 60 * 10; e.ritmoVisto = RITMO.flatMap((d) => ['a:' + d.id, 'l:' + d.id]);
}
/** La siguiente novedad y cuántos minutos faltan (para mostrarlo). */
export function siguiente(e: Economia): { d: DefRitmo; faltan: number } | null {
  const d = RITMO.find((r) => !activa(e, r.id)); if (!d) return null;
  return { d, faltan: Math.max(0, Math.ceil(d.min - minutos(e))) };
}
