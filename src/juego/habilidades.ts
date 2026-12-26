// v0.99.10: ÁRBOL DE HABILIDADES DEL REY. Cada nivel del Rey (a partir del 2) da 1 punto de habilidad.
// 3 ramas × 5 habilidades; cada una pide la anterior de su rama (o las que diga `requiere`).
// Los efectos los leen tecnologia.ts (impuestos, obras, velocidad, investigación, bestias, producción),
// economia.ts (felicidad) y main.ts (vida y ataque del Rey, capturas).
import * as PD from './padres';
export type RamaHab = 'guerrero' | 'senor' | 'explorador';
export type IdHab =
  | 'filo' | 'coraza' | 'hoja_dragon' | 'piel_escamas' | 'maestro_armas'
  | 'recaudador' | 'arquitecto' | 'carisma' | 'mercader' | 'rey_sabio'
  | 'botas' | 'domador' | 'recolector' | 'trotamundos' | 'senor_bestias';

export interface DefHab { rama: RamaHab; nombre: string; icono: string; desc: string; fila: number; requiere?: IdHab[]; coste?: number }

export const RAMAS_HAB: { id: RamaHab; nombre: string; icono: string; pista: string }[] = [
  { id: 'guerrero', nombre: 'Guerrero', icono: '⚔', pista: 'Tu Rey pega más fuerte y aguanta más en la batalla.' },
  { id: 'senor', nombre: 'Señor del reino', icono: '👑', pista: 'Gobierna mejor: más impuestos, obras rápidas y vecinos contentos.' },
  { id: 'explorador', nombre: 'Explorador', icono: '🧭', pista: 'Viaja más rápido, doma bestias y saca más de la tierra.' },
];

export const HAB: Record<IdHab, DefHab> = {
  filo: { rama: 'guerrero', icono: '🗡', nombre: 'Filo afilado', desc: '+4 de ataque del Rey.', fila: 0 },
  coraza: { rama: 'guerrero', icono: '🛡', nombre: 'Coraza', desc: '+40 de vida del Rey.', fila: 0 },
  hoja_dragon: { rama: 'guerrero', icono: '🔥', nombre: 'Hoja de dragón', desc: '+8 de ataque del Rey.', fila: 1, requiere: ['filo'] },
  piel_escamas: { rama: 'guerrero', icono: '🦎', nombre: 'Piel de escamas', desc: '+80 de vida del Rey.', fila: 1, requiere: ['coraza'] },
  maestro_armas: { rama: 'guerrero', icono: '⚔', nombre: 'Maestro de armas', desc: 'Tu ejército aprende de ti: +10 % de ataque de tropas y torres.', fila: 2, requiere: ['hoja_dragon', 'piel_escamas'], coste: 2 },
  recaudador: { rama: 'senor', icono: '💰', nombre: 'Recaudador', desc: '+10 % de oro de los impuestos.', fila: 0 },
  arquitecto: { rama: 'senor', icono: '🔨', nombre: 'Arquitecto real', desc: 'Las obras van un 15 % más rápido.', fila: 0 },
  carisma: { rama: 'senor', icono: '😊', nombre: 'Carisma', desc: '+5 de felicidad en la ciudad.', fila: 1, requiere: ['recaudador'] },
  mercader: { rama: 'senor', icono: '⚖', nombre: 'Buen negociante', desc: 'El mercado paga un 8 % más al vender.', fila: 1, requiere: ['arquitecto'] },
  rey_sabio: { rama: 'senor', icono: '📚', nombre: 'Rey sabio', desc: 'La investigación avanza un 20 % más rápido.', fila: 2, requiere: ['carisma', 'mercader'], coste: 2 },
  botas: { rama: 'explorador', icono: '👢', nombre: 'Botas de viaje', desc: 'Tu Rey camina un 10 % más rápido.', fila: 0 },
  domador: { rama: 'explorador', icono: '🦖', nombre: 'Mano de domador', desc: '+10 % de probabilidad de capturar bestias.', fila: 0 },
  recolector: { rama: 'explorador', icono: '🌾', nombre: 'Ojo para la tierra', desc: '+8 % de comida, madera y piedra.', fila: 1, requiere: ['botas'] },
  trotamundos: { rama: 'explorador', icono: '🧭', nombre: 'Trotamundos', desc: 'Tu Rey camina otro 10 % más rápido.', fila: 1, requiere: ['botas'] },
  senor_bestias: { rama: 'explorador', icono: '🐉', nombre: 'Señor de las bestias', desc: 'Las bestias de tu ejército tienen +15 % de vida.', fila: 2, requiere: ['domador', 'recolector'], coste: 2 },
};
export const ORDEN_HAB = Object.keys(HAB) as IdHab[];

/** v0.99.83: los padres del Rey (padres.ts) suman sus bonos a estos mismos efectos. */
type ConHab = { habil?: string[]; padres?: PD.Origen; donRey?: PD.Don; /** v0.99.256: lo que dan los hijos del Rey */ hijosEf?: import('./hijos').Efectos };
export const tiene = (e: ConHab, id: IdHab) => !!e.habil?.includes(id);
export const costeDe = (id: IdHab) => HAB[id].coste ?? 1;
/** Puntos ganados con el nivel del Rey (1 por nivel a partir del 2). */
export const puntosGanados = (nivelRey: number) => Math.max(0, nivelRey - 1);
export const puntosGastados = (e: ConHab) => (e.habil ?? []).reduce((a, h) => a + (HAB[h as IdHab] ? costeDe(h as IdHab) : 0), 0);
export const puntosLibres = (e: ConHab, nivelRey: number) => puntosGanados(nivelRey) - puntosGastados(e);

/** Motivo por el que no se puede aprender (o null). */
export function motivoNoAprender(e: ConHab, id: IdHab, nivelRey: number): string | null {
  const d = HAB[id];
  if (tiene(e, id)) return 'Ya la tiene.';
  const falta = (d.requiere ?? []).filter((r) => !tiene(e, r));
  if (falta.length) return `Antes: ${falta.map((r) => HAB[r].nombre).join(' y ')}.`;
  if (puntosLibres(e, nivelRey) < costeDe(id)) return costeDe(id) > 1 ? `Necesita ${costeDe(id)} puntos (sube de nivel al Rey).` : 'No te quedan puntos: sube de nivel al Rey.';
  return null;
}
export function aprender(e: ConHab, id: IdHab, nivelRey: number) {
  if (motivoNoAprender(e, id, nivelRey)) return false;
  (e.habil ??= []).push(id);
  return true;
}
/** Olvida todas las habilidades (devuelve los puntos). */
export function olvidar(e: ConHab) { e.habil = []; }

// ---------------- efectos ----------------
export const reyExtra = (e: ConHab) => ({
  ataque: (tiene(e, 'filo') ? 4 : 0) + (tiene(e, 'hoja_dragon') ? 8 : 0) + PD.bono(e, 'ataque') + (e.hijosEf?.ataqueRey ?? 0),
  vida: (tiene(e, 'coraza') ? 40 : 0) + (tiene(e, 'piel_escamas') ? 80 : 0) + PD.bono(e, 'vida') + (e.hijosEf?.vidaRey ?? 0),
});
export const ataqueTropas = (e: ConHab) => (tiene(e, 'maestro_armas') ? 0.1 : 0) + PD.bono(e, 'tropas') + (e.hijosEf?.tropas ?? 0);
export const impuestos = (e: ConHab) => (tiene(e, 'recaudador') ? 0.1 : 0) + PD.bono(e, 'impuestos') + (e.hijosEf?.impuestos ?? 0);
export const obras = (e: ConHab) => (tiene(e, 'arquitecto') ? 1.15 : 1) + PD.bono(e, 'obras') + (e.hijosEf?.obras ?? 0);
export const felicidad = (e: ConHab) => (tiene(e, 'carisma') ? 5 : 0) + PD.bono(e, 'felicidad') + (e.hijosEf?.felicidad ?? 0);
export const venta = (e: ConHab) => (tiene(e, 'mercader') ? 0.08 : 0) + PD.bono(e, 'venta');
export const investigacion = (e: ConHab) => (tiene(e, 'rey_sabio') ? 1.2 : 1) + PD.bono(e, 'investigacion');
export const velocidad = (e: ConHab) => (tiene(e, 'botas') ? 1.1 : 1) * (tiene(e, 'trotamundos') ? 1.1 : 1) + PD.bono(e, 'vel');
export const captura = (e: ConHab) => (tiene(e, 'domador') ? 0.1 : 0) + PD.bono(e, 'captura');
export const recurso = (e: ConHab, r: string) => (r === 'comida' || r === 'madera' || r === 'piedra' ? (tiene(e, 'recolector') ? 0.08 : 0) + PD.bono(e, 'recurso') : 0);
export const vidaBestias = (e: ConHab) => (tiene(e, 'senor_bestias') ? 1.15 : 1) + PD.bono(e, 'bestias');
