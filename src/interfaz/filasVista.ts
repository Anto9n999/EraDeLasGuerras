// Las secciones «Ejército» y «Transporte» de la Guía del Jugador: por eras y, en cada una, una fila por edificio o medio de transporte con sus
// dibujos. Se lee de un vistazo; el detalle (qué pide, para qué sirve, contra quién) sale al tocar. Datos: juego/guiaMilitar.ts y guiaTransporte.ts.
import { ERA_POLAR, nombreEra } from '../juego/arbolSaber';
import { textoMin } from '../juego/lineaTiempo';
import { textoLlega, yaTiene, type Cosa, type Fila } from '../juego/guiaDatos';
import { BESTIAS, CLASES_EJ, EJERCITO } from '../juego/guiaMilitar';
import { CLASES_TR, TRANSPORTE } from '../juego/guiaTransporte';
import { corto, detalle, esc, type CtxGuia, type SeccionGuia } from './guiaPiezas';

const dato = (c: Cosa) => `${textoLlega(c.llega)}.${c.pide.length ? ` Pide: ${c.pide.join(', ')}.` : ''}`;
function ficha(c: Cosa, x: CtxGuia): string {
  const img = c.foto.startsWith('ico:') ? `<img class="ico" alt="" src="${x.icono(c.foto.slice(4))}">` : `<img alt="" data-foto="${esc(c.foto)}">`;
  return `<button class="lt-f c-${c.clase}${x.tramo >= 0 && yaTiene(c, x) ? ' ya' : ''}" title="${esc(c.nombre)}" ${detalle(c.nombre, dato(c), c.texto)}>${img}<span>${esc(corto(c.nombre))}</span></button>`;
}
function fila(f: Fila, x: CtxGuia): string {
  const l = f.llega, cuando = f.nota ? `<span>${f.nota}</span>` : l.era >= ERA_POLAR ? '<span>explorando el norte</span>' : !l.pob ? '<span>al empezar</span>' : `<span>${l.pob} vecinos</span><span>hacia ${l.min < 60 ? 'el minuto ' + Math.round(l.min) : textoMin(l.min)}</span>`;
  return `<section class="lt-r e${f.era}"><header><b>${esc(f.nombre)}</b>${cuando}</header><div class="lt-c">${f.grupos.map((g) => (g.cab ? `<div class="fv-g${g.cosas.length ? '' : ' solo'}"><button class="fv-m" ${detalle(g.cab.nombre, dato(g.cab), g.cab.texto)}>${esc(g.cab.nombre)}</button><div>${g.cosas.map((c) => ficha(c, x)).join('')}</div></div>` : g.cosas.map((c) => ficha(c, x)).join(''))).join('')}</div></section>`;
}
interface Bloque { id: string; nombre: string; era: number; filas: Fila[] }
function pagina(pre: string, F: Fila[], clases: { id: string; nombre: string }[], intro: string, nota: string, extra: Bloque[] = []): (x: CtxGuia) => string {
  return (x) => {
    const B: Bloque[] = [...[1, 2, 3, 4, 5, ERA_POLAR].map((e) => ({ id: `${pre}-${e}`, nombre: nombreEra(e), era: e, filas: F.filter((f) => f.era === e) })), ...extra].filter((b) => b.filas.length);
    const aqui = (b: Bloque) => x.tramo >= 0 && b.era === x.era && b.id === `${pre}-${x.era}`;
    return `<div class="lt fv"><div class="lt-cab"><p>${intro} <b>Toca un dibujo</b> para saber más.</p>
      <div class="lt-clases">${clases.map((k) => `<button class="c-${k.id}" data-filtra="c-${k.id}">${k.nombre}</button>`).join('')}</div></div>
      <div class="fv-ir">${B.map((b) => `<button data-ir="${b.id}" class="e${b.era}${aqui(b) ? ' aqui' : ''}">${esc(b.nombre)}</button>`).join('')}</div>
      ${B.map((b) => `<a id="${b.id}"></a><h3 class="lt-era e${b.era}">${esc(b.nombre)}${aqui(b) ? '<em>Estás aquí</em>' : ''}</h3>${b.filas.map((f) => fila(f, x)).join('')}`).join('')}
      <p class="lt-nota">${nota}</p></div>`;
  };
}
const irAqui = (el: HTMLElement) => { const a = el.querySelector<HTMLElement>('.fv-ir .aqui'), q = el.querySelector<HTMLElement>('.gj-cuerpo'), h = a && el.querySelector<HTMLElement>('#' + a.dataset.ir); if (q && h && a.previousElementSibling) q.scrollTop = h.offsetTop; }; // en la primera era se queda arriba, con la introducción
const MINUTOS = 'Los minutos son lo más rápido que se puede ir; lo normal es tardar más.';

export const GUIA_EJERCITO: SeccionGuia = { id: 'ejercito', nombre: 'Ejército', alAbrir: irAqui,
  html: pagina('ej', EJERCITO, CLASES_EJ, 'Qué tropas te da cada edificio y cuándo llegan. El nombre sobre un grupo es el módulo que hay que añadir al edificio.', `Cada tropa se aprende primero en el Árbol del Saber y luego se entrena en su edificio. ${MINUTOS}`, [{ id: 'ej-be', nombre: 'Bestias que se capturan', era: 0, filas: BESTIAS }]) };
export const GUIA_TRANSPORTE: SeccionGuia = { id: 'transporte', nombre: 'Transporte', alAbrir: irAqui,
  html: pagina('tr', TRANSPORTE, CLASES_TR, 'Todo lo que lleva gente, mercancía o tropas de un sitio a otro, y cuándo llega.', `Lo que llega con una era se puede seguir usando después. ${MINUTOS}`) };
