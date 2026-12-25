/** PIEZAS COMUNES DE LOS MENÚS: casillas, rejillas, barras y medidores, para que todas las ventanas parezcan del mismo juego.
 *  Funciones puras: devuelven HTML; el aspecto está en src/hud.css. */
export interface Casilla { /** <img> del dibujo */ img: string; /** cuántos hay (abajo a la derecha) */ n?: number | string; titulo?: string; sel?: boolean; /** aún no se tiene o no se puede: apagada */ no?: boolean; /** atributos data-… para los clics */ data?: string; /** marca pequeña arriba a la izquierda */ marca?: string; /** nombre debajo */ pie?: string }
export const casilla = (c: Casilla) => `<button type="button" class="cas${c.sel ? ' sel' : ''}${c.no ? ' no' : ''}" ${c.data ?? ''}${c.titulo ? ` title="${c.titulo.replace(/"/g, '&quot;')}"` : ''}><span class="cas-h">${c.img}${c.n === undefined ? '' : `<b>${c.n}</b>`}${c.marca ? `<i>${c.marca}</i>` : ''}</span>${c.pie ? `<small>${c.pie}</small>` : ''}</button>`;
/** cuántos huecos se enseñan: filas completas (de 6 o de 4) y nunca menos de `min` */
export const huecos = (n: number, min = 12) => Math.max(min, Math.ceil(n / 12) * 12);
/** La rejilla con sus casillas y, detrás, las vacías */
export const rejilla = (l: Casilla[], min = 12) => `<div class="cas-rej">${l.map(casilla).join('')}${'<span class="cas vacia"><span class="cas-h"></span></span>'.repeat(huecos(l.length, min) - l.length)}</div>`;
export type Tono = 'bien' | 'aviso' | 'mal' | 'oro' | 'agua' | 'rojo';
const pct = (v: number) => Math.round(Math.max(0, Math.min(1, v || 0)) * 100);
/** barra con marco (v de 0 a 1) */
export const barra = (v: number, tono: Tono = 'oro', texto = '') => `<span class="brr ${tono}"><i style="width:${pct(v)}%"></i>${texto ? `<b>${texto}</b>` : ''}</span>`;
/** color según lo bueno que sea (0–1) */
export const tonoDe = (v: number): Tono => (v >= 0.6 ? 'bien' : v >= 0.3 ? 'aviso' : 'mal');
/** icono (dirección de imagen o signo con dibujo propio), nombre, valor y barra en una placa; `nota` va debajo, pequeña */
export const medidor = (m: { ico: string; nombre: string; valor: string; v?: number; tono?: Tono; nota?: string }) => `<div class="med">${/^(data:|\.?\/|https?:)/.test(m.ico) ? `<img src="${m.ico}" alt="">` : `<i class="med-i">${m.ico}</i>`}<span><small>${m.nombre}</small><b>${m.valor}</b></span>${m.v === undefined ? '' : barra(m.v, m.tono ?? tonoDe(m.v))}${m.nota ? `<em>${m.nota}</em>` : ''}</div>`;
export const medidores = (l: Parameters<typeof medidor>[0][]) => `<div class="meds">${l.map(medidor).join('')}</div>`;
/** La ficha de lo elegido: dibujo grande, nombre, texto y botones */
export const fichaDe = (img: string, nombre: string, sub: string, texto: string, pie = '') => `<div class="fic"><span class="fic-h">${img}</span><div><b>${nombre}</b>${sub ? `<small>${sub}</small>` : ''}<p>${texto}</p></div>${pie ? `<div class="fic-pie">${pie}</div>` : ''}</div>`;
/** algo que se fabrica: dibujo en su casilla, nombre, para qué sirve, botón y lo que pide */
export const receta = (img: string, nombre: string, sub: string, boton: string, ing: string) => `<div class="rct"><span class="cas-h">${img}</span><div><b>${nombre}</b><small>${sub}</small></div>${boton}${ing ? `<div class="rct-ing">${ing}</div>` : ''}</div>`;
/** por qué está apagado un botón, a la vista (con el dedo no hay rótulo que lo cuente) */
export const porque = (no: string | null | undefined) => (no ? `<span class="falta rct-no">${no}</span>` : '');
/** «dibujo Nombre 1/2», en verde si ya se tiene y en rojo si falta */
export const pide = (img: string, nombre: string, tiene: number, n: number) => `<span class="${tiene >= n ? 'hay' : 'falta'}">${img} ${nombre} <b>${Math.min(tiene, n)}/${n}</b></span>`;
