/** v0.99.148: cada historia tiene su música en sus escenas de interior (castillo, consejo, epílogo). Sólo pistas CC0 que ya están en el juego (public/CREDITOS.txt). */
import type { IdHist } from './historias';
export const MUSICA_HIST: Record<IdHist, string> = {
  marfil: 'corte.mp3', escudo: 'bards-tale.mp3', jade: 'cosecha.mp3', sal: 'mar.mp3', vapor: 'vapor.mp3', ambar: 'mercado.mp3', ceniza: 'festin.mp3',
  laton: 'minstrel-dance.mp3', brea: 'noche.mp3', eter: 'eter.mp3', tormenta: 'exploracion.mp3', legion: 'batalla.mp3', draconis: 'lamento.mp3', corona: 'old-tower-inn.mp3',
};
export const pistaDe = (id: IdHist): string => MUSICA_HIST[id] ?? 'corte.mp3';
