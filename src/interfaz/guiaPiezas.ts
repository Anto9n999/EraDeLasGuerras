// Piezas comunes de las secciones de la Guía del Jugador (guiaJugador.ts).
import type { TipoEd } from '../juego/economia';

/** Lo que la guía necesita de la partida (lo da main.ts). */
export interface CtxGuia {
  /** rato de la línea del tiempo en que va la partida (-1 si no hay ciudad) */ tramo: number;
  /** habitantes de la partida, para decir cuántos faltan */ pob?: number; era: number; sabe: (id: string) => boolean; menu: (id: string) => boolean; activo: (id: string) => boolean;
  icono: (nombre: string) => string;
}
export interface SeccionGuia { id: string; nombre: string; html: (c: CtxGuia) => string; /** al terminar de pintarla (por ejemplo, para bajar hasta «estás aquí») */ alAbrir?: (caja: HTMLElement) => void }

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
/** el nombre corto de debajo de un dibujo: las palabras largas se pueden partir con guion */
/** Una era de la guía: solo se ve abierta la tuya; las demás, en su título (en la página suelta, todas abiertas). */
export const eraPlegable = (c: CtxGuia, era: number, titulo: string, cuerpo: string, aqui: boolean, cuantas: number, id = '') => `<details class="lt-e"${c.tramo < 0 || aqui ? ' open' : ''}${c.tramo < 0 ? '' : ' name="guia-era"'}${id ? ` id="${id}"` : ''}><summary class="lt-era e${era}"><b>${esc(titulo)}</b>${aqui && c.tramo >= 0 ? '<em>Estás aquí</em>' : ''}<small>${cuantas}</small></summary>${cuerpo}</details>`;
export const corto = (s: string) => s.replace(/[\p{L}]{10,}/gu, (p) => p.replace(/(?<=..[aeiouáéíóú])(?=[bcdfgjklmnpqrstvz][aeiouáéíóú])/gi, '\u00AD'));
export const imgEd = (t: TipoEd, era = 1) => `<img alt="" data-foto="ed:${t}:${era}">`;
export const imgTropa = (t: string) => `<img alt="" data-foto="tr:${t}">`;
/** atributos de un botón que, al tocarlo, enseña abajo su título, un dato corto y la explicación */
export const detalle = (titulo: string, dato: string, texto: string) => `data-det="${esc(titulo)}" data-dato="${esc(dato)}" data-texto="${esc(texto)}"`;
