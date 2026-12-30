// La línea del tiempo de la Guía del Jugador: una fila por rato de juego, de arriba abajo, con un dibujo por cada cosa nueva. Las filas van
// centradas, así que la forma se ve sola: empieza estrecha y se abre poco a poco. Los datos salen de juego/lineaTiempo.ts (nada a mano).
import { conFalta } from '../juego/faltaGente';
import { AL_DESCUBRIR, CLASES, POLAR, TRAMOS, llegada, textoMin, type Novedad } from '../juego/lineaTiempo';
import { nombreEra } from '../juego/arbolSaber';
import { ENTRENABLES, DEFU } from '../juego/combate';
import { corto, detalle, eraPlegable, esc, imgEd, imgTropa, type CtxGuia, type SeccionGuia } from './guiaPiezas';

/** icono de lo que no es un edificio ni una tropa; lo nuevo que no esté aquí lleva el de su clase */
const ICONO: Record<string, string> = { construir: 'martillo', caminos: 'camino', vista: 'pantalla', minimapa: 'mapa', capas: 'mapa', saber: 'pergamino', orden: 'bandera', tactico: 'marcha', mando: 'escudo', mochila: 'mochila', libro: 'libro', diario: 'lista', salon: 'trono', rey: 'corona', ciudadanos: 'aldea',
  genealogia: 'linaje', guia_mina: 'pico', imperios: 'mundo', reinos: 'mundo', harem: 'anillo', panteon: 'tridente', fama: 'bandera', hordas: 'saurio', asaltadores: 'espadas', ferias: 'farolillo', rarezas: 'hoja', augurios: 'e_rayo', incendios: 'e_quemadura', crimen: 'candado', crisis: 'plato', forasteros: 'mochila',
  noches: 'e_aturdir', luna: 'e_sangrado', rival: 'espadas', calamidades: 'e_rayo', naturaleza: 'e_quemadura', espias: 'lista', traiciones: 'e_veneno' };
const nombreFicha = (v: Novedad) => corto(v.tropas ? v.tropas[0] + (v.tropas.length > 1 ? ` y ${v.tropas.length - 1} más` : '') : v.nombre);
const tropaDe = (v: Novedad) => ENTRENABLES.find((t) => DEFU[t].nombre === v.tropas?.[0]) ?? 'lancero';
function ficha(v: Novedad, c: CtxGuia, eraFila: number) {
  const img = v.clase === 'edificio' ? imgEd(v.ed!, Math.min(5, eraFila)) : v.clase === 'tropas' ? imgTropa(tropaDe(v)) : `<img class="ico" alt="" src="${c.icono(ICONO[v.ref] ?? (v.clase === 'menu' ? 'pergamino' : 'destello'))}">`;
  const ya = c.tramo >= 0 && llegada(v, c);
  return `<button class="lt-f c-${v.clase}${ya ? ' ya' : ''}" title="${esc(v.nombre)}" ${detalle(v.nombre, ya || !v.pob ? v.como : v.como.replace(`${v.pob} habitantes`, conFalta(v.pob, c.pob)), v.desc)}>${img}<span>${esc(nombreFicha(v))}</span></button>`;
}
const rango = (a: number, b: number) => (a >= b ? `${b}` : `${a} a ${b}`);

function html(c: CtxGuia): string {
  const max = Math.max(...TRAMOS.map((t) => t.nov.length)), eras = [...new Set(TRAMOS.map((t) => t.era))], mia = TRAMOS.find((t) => t.n === c.tramo)?.era ?? eras[0];
  const fila = (t: (typeof TRAMOS)[number]) => {
    const aqui = t.n === c.tramo;
    return `<section id="lt-${t.n}" class="lt-r e${t.era}${aqui ? ' aqui' : ''}"><header><b>${esc(t.nombre)}</b><span>${rango(t.desdePob, t.hastaPob)} vecinos</span><span>${t.n ? `hacia ${t.desde < 60 ? 'el minuto ' + Math.round(t.desde) : textoMin(t.desde)}` : 'al empezar'}</span>${aqui ? '<em>Estás aquí</em>' : ''}</header>
      <div class="lt-c">${t.nov.map((v) => ficha(v, c, t.era)).join('')}</div></section>`;
  };
  const filas = eras.map((e) => { const T = TRAMOS.filter((t) => t.era === e); return eraPlegable(c, e, nombreEra(e), T.map(fila).join(''), e === mia, T.reduce((a, t) => a + t.nov.length, 0)); }).join('');
  const silueta = TRAMOS.map((t) => `<button data-ir="lt-${t.n}" class="e${t.era}${t.n === c.tramo ? ' aqui' : ''}" style="--a:${Math.round((t.nov.length / max) * 100)}%" title="${esc(t.nombre)}: ${t.nov.length} cosas nuevas"><i></i><small>${t.nov.length}</small></button>`).join('');
  return `<div class="lt">
    <div class="lt-cab"><p>Cada fila es un rato de juego, de arriba abajo, y cada dibujo es algo nuevo. <b>Toca un dibujo</b> para saber qué es.</p>
      <div class="lt-clases">${CLASES.map((k) => `<span class="c-${k.id}">${k.nombre}</span>`).join('')}</div></div>
    <div class="lt-sil" aria-label="Cuántas cosas nuevas llegan en cada rato">${silueta}</div>
    ${filas}
    ${eraPlegable(c, 6, nombreEra(6), `<section class="lt-r e6"><header><b>El continente helado</b><span>explorando</span></header><div class="lt-c">${POLAR.map((v) => ficha(v, c, 5)).join('')}</div></section>`, false, POLAR.length)}
    ${eraPlegable(c, 0, 'Cuando te pase', `<section class="lt-r"><header><b>Menús que esperan algo</b><span>en cualquier momento</span></header><div class="lt-c">${AL_DESCUBRIR.map((v) => ficha(v, c, 1)).join('')}</div></section>`, false, AL_DESCUBRIR.length)}
    <p class="lt-nota">Los minutos son aproximados: lo más rápido que puede crecer una ciudad si nunca faltan casas ni comida. Lo normal es tardar más. Lo que manda de verdad es cuántos vecinos tienes y en qué era estás.</p></div>`;
}
export const LINEA_TIEMPO: SeccionGuia = { id: 'linea', nombre: 'Línea del tiempo', html, alAbrir: (el) => { const a = el.querySelector<HTMLElement>('.lt-r.aqui'), q = el.querySelector<HTMLElement>('.gj-cuerpo'); if (a && q && a.offsetTop + a.offsetHeight > q.clientHeight) q.scrollTop = a.offsetTop - q.clientHeight / 3; } };
