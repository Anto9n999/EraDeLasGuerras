/** v0.99.140: la protagonista de la historia caminando por el mapa (4 direcciones), con los colores y el peinado de su retrato (retratos.ts DAMAS).
 *  Dirección: 0 abajo, 1 arriba, 2 derecha, 3 izquierda (como el Rey). Es la misma persona de los vecinos (personas.ts), en el hueco de 16×16 casillas. */
import { DAMAS, tono, type Ficha } from './retratos';
import { conPoses } from './animar';
import { marcar } from './hd';
import { persona, type Persona } from './personas';

const cache = new Map<string, HTMLCanvasElement[][]>(), Z = 3;
/** alto en casillas (16 de una persona y el sitio del pelo recogido, la corona o el sombrero) */
export const DAMA_H = 19;
const PEINA: Record<Ficha['peinado'], Persona['peinado']> = { largo: 'largo', corto: 'corto', mono: 'mono', trenza: 'trenzas', calvo: 'calvo', melena: 'largo', capucha: 'corto', rizos: 'rizado', coleta: 'coleta', recogido: 'mono', dobleMono: 'mono', ondas: 'largo', trenzaCorona: 'trenzas' };
/** los colores de su retrato, puestos en la persona del mapa */
export function personaFicha(f: Ficha): Persona {
  const ex = f.extras ?? [], largo = f.torso === 'vestido' || f.torso === 'gala' || f.torso === 'tunica', q: Persona = { piel: f.piel, pelo: f.pelo, ojos: f.ojos, ropa: f.ropa, ropa2: f.ropa2, calza: tono(f.ropa, -0.45), bota: '#3a2a22', cinto: tono(f.ropa, -0.5), hebilla: f.ropa2, peinado: PEINA[f.peinado], ella: f.mujer !== false, vestido: largo, cuello: f.torso === 'gala' ? '#fff6e8' : undefined };
  if (f.torso === 'capa') q.capa = tono(f.ropa, -0.3); if (f.torso === 'armadura') { q.camisa = '#a8b0bc'; q.calza = '#7d8694'; q.capa = f.ropa; }
  if (ex.includes('collar')) q.joyaCuello = f.ropa2; if (ex.includes('barba')) q.barba = 'barba'; else if (ex.includes('bigote')) q.barba = 'bigote';
  q.marca = ex.includes('cicatriz') ? 'cicatriz' : ex.includes('pintura') ? 'pintura' : ex.includes('escamas') || f.especie === 'saurio' ? 'escamas' : f.rasgos?.pecas ? 'pecas' : undefined;
  q.complemento = ex.includes('parche') ? 'parche' : ex.includes('gafas') || ex.includes('monoculo') ? 'gafas' : ex.includes('cuernos') ? 'cuernos' : ex.includes('tiara') || ex.includes('flor') ? 'diadema' : ex.includes('pendientes') ? 'pendiente' : undefined;
  if (ex.includes('corona')) { q.sombrero = 'coronilla'; q.tocado = '#f2c230'; q.tocado2 = '#c8901c'; } else if (ex.includes('copa')) { q.sombrero = 'chistera'; q.tocado = '#34363e'; } else if (ex.includes('casco')) { q.sombrero = 'yelmo'; q.tocado = '#c8d0d8'; q.tocado2 = '#8a94a0'; }
  else if (ex.includes('tricornio')) { q.sombrero = 'boina'; q.tocado = f.ropa2; q.tocado2 = '#22222c'; } else if (f.peinado === 'capucha') { q.sombrero = 'capucha'; q.tocado = tono(f.ropa, -0.2); } else if (ex.includes('pluma')) { q.sombrero = 'dama'; q.tocado = tono(f.ropa, -0.15); }
  return q;
}

/** Cuadros [dir][paso] de la protagonista de una historia (null si no tiene ficha). */
export function spriteDama(id: string): HTMLCanvasElement[][] | null {
  const f = DAMAS[id]; if (!f) return null;
  return spriteFicha(id, f);
}
/** v0.99.332: cuadros [dir][paso] de cualquier ficha (la princesa arcana en su cita); el primero de cada dirección lleva sus poses de andar y respirar. */
export function spriteFicha(id: string, f: Ficha): HTMLCanvasElement[][] {
  const ya = cache.get(id); if (ya) return ya; const q = personaFicha(f);
  const r = [0, 1, 2, 3].map((d) => { const fr = [0, 2, 1, 3, 4].map((n) => marcar(persona(q, d, n, Z, undefined, DAMA_H - 16), Z)), pie = fr[0]; conPoses(pie, (a, i) => (a === 'andar' ? [fr[1], fr[2], fr[3], fr[2]][Math.floor(i) & 3] : a === 'reposo' && i >= 2 ? fr[4] : pie)); return [pie, fr[1]]; });
  cache.set(id, r); return r;
}
