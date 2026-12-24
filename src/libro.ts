// v1.7: EL LIBRO DEL MUNDO — interfaz de libro (dos páginas en pantalla grande, una en móvil).
// Lo no descubierto se ve como silueta con «?»; al descubrirlo aparece la ficha completa.
import { spriteRareza } from './render/rarezas';
import type { IdRareza as RZI } from './juego/rarezas';
import * as IX from './juego/indice';
import * as DS from './juego/descubrimiento';
import { spriteF } from './render/criaturas';
import { spriteP } from './render/flora';
import { spriteU, spriteB } from './render/unidades';
import { foto } from './render/hd';
import { spriteEd } from './render/edificios';
import { spriteCriatura } from './render/criaturasCueva';
import * as MI from './juego/minerales';
import { spriteMineral } from './render/minerales';
import { iconoArmaRey } from './render/arsenalRey';
import { iconoUI } from './render/iconosUI';
import * as IM from './juego/imperios';
import { spritePez } from './render/peces'; // v0.99.358

type Fig = { img?: string; glyph?: string; color?: string };
const cacheImg = new Map<string, string>();
const url = (k: string, c?: HTMLCanvasElement) => { if (!c) return undefined; let u = cacheImg.get(k); if (!u) { u = foto(c); cacheImg.set(k, u); } return u; };
const EQ_ICONO: Record<string, string> = { arma: '🗡', armadura: '🛡' };

function figura(e: IX.Entrada): Fig {
  const a = (): any => ({});
  switch (e.cap) {
    case 'fauna': return { img: url('f' + e.id, (spriteF as any)[e.id]?.[0]) };
    case 'flora': return { img: url('p' + e.id, (spriteP as any)[e.id]) };
    case 'rarezas': return { img: url('rz' + e.id, spriteRareza(e.id as RZI, 3)) };
    case 'peces': return { img: url('pz' + e.id, spritePez(e.id, 3) ?? undefined) };
    case 'bestias': return { img: url('b' + e.id, (spriteB as any)[e.id]?.[0]?.[0] ?? (spriteU as any)[e.id]?.[0]) };
    case 'enemigos': case 'tropas': return { img: url('u' + e.id, (spriteU as any)[e.id]?.[0]) };
    case 'cuevas': return { img: url('c' + e.id, spriteCriatura(e.id)) };
    case 'edificios': return { img: url('e' + e.id, (spriteEd as any)[e.id]) };
    case 'minerales': return MI.MINERALES[e.id] ? { img: url('m' + e.id, spriteMineral(e.id)) } : { glyph: MI.MINERALES[e.id]?.icono ?? '💎', color: e.color };
    case 'armas': { const pico = MI.PICOS.find((p) => p.id === e.id); const im = pico ? null : iconoArmaRey(e.id) ?? ((e.subtitulo ?? '').startsWith('amuleto') ? iconoUI('anillo') : null); return pico ? { glyph: '⛏', color: pico.color } : im ? { img: im } : { glyph: EQ_ICONO[(e.subtitulo ?? '').split(' ')[0]] ?? '⚔' }; }
    case 'imperios': return { glyph: '🏰', color: IM.IMPERIOS.find((i) => i.id === e.id)?.color };
  }
  return a();
}
function figHtml(e: IX.Entrada, conocida: boolean, grande = false) {
  const f = figura(e);
  const cls = `ix-fig ${conocida ? '' : 'sil'} ${grande ? 'grande' : ''}`;
  const dentro = f.img ? `<img src="${f.img}" alt="" draggable="false">` : `<span class="gl" ${conocida && f.color ? `style="color:${f.color}"` : ''}>${f.glyph ?? '❓'}</span>`;
  return `<div class="${cls}">${dentro}${conocida ? '' : '<i class="int">?</i>'}</div>`;
}

export interface ContextoLibro { descubierto(): DS.Descubierto; sonar(n: string): void; sellos?(): string }
let ctx: ContextoLibro;
const est = { cap: 'fauna' as IX.Capitulo, pag: 0, sel: '' as string, detalle: false };
const esMovil = () => matchMedia('(max-width: 760px), (pointer: coarse) and (max-width: 1000px)').matches;
const porPag = () => (esMovil() ? 12 : 12);
const $ = (id: string) => document.getElementById(id)!;

/** la primera página del capítulo donde ya hay algo descubierto */
const primera = () => Math.max(0, Math.floor(IX.deCapitulo(est.cap).findIndex((e) => DS.sabe(ctx.descubierto(), e.clave)) / porPag()));
export function abrirLibro(c: ContextoLibro, cap?: IX.Capitulo) {
  ctx = c; if (cap) { est.cap = cap; est.pag = primera(); est.sel = ''; est.detalle = false; } else if (!est.sel && !est.pag) est.pag = primera();
  $('dlg-libro').hidden = false; document.body.classList.add('con-libro'); pintar(); ctx.sonar('menu-abrir');
}
export const cerrarLibro = () => { $('dlg-libro').hidden = true; document.body.classList.remove('con-libro'); };
export const libroAbierto = () => !$('dlg-libro').hidden;

function pintar() {
  const d = ctx.descubierto(), lista = IX.deCapitulo(est.cap), cap = IX.CAPITULOS.find((c) => c.id === est.cap)!;
  const pr = IX.progreso(d, est.cap), tot = IX.progreso(d);
  const paginas = Math.max(1, Math.ceil(lista.length / porPag()));
  est.pag = Math.min(est.pag, paginas - 1);
  const sel = lista.find((e) => e.id === est.sel) ?? null;
  const tabs = IX.CAPITULOS.map((c) => { const p = IX.progreso(d, c.id); return `<button class="ix-tab ${c.id === est.cap ? 'act' : ''}" data-cap="${c.id}" title="${c.nombre}"><span>${c.icono}</span><b>${c.nombre}</b><small>${p.conocidas}</small></button>`; }).join('');
  const enPag = lista.slice(est.pag * porPag(), (est.pag + 1) * porPag()), nPag = enPag.filter((e) => DS.sabe(d, e.clave)).length; // la meta es la página, no los miles del libro
  const cards = enPag.map((e) => {
    const k = DS.sabe(d, e.clave);
    return `<button class="ix-card ${k ? 'k' : ''} ${e.id === est.sel ? 'sel' : ''}" data-id="${e.id}" style="--r:${DS.COLOR_RAREZA[e.rareza]}">${figHtml(e, k)}<span class="nom">${k ? e.nombre : '???'}</span></button>`;
  }).join('');
  let ficha = `<div class="ix-vacio"><div class="ix-orn">❦</div><p>Elige una página del índice.</p><p class="ix-nota">${cap.vacio}</p></div>`;
  if (sel) {
    const k = DS.sabe(d, sel.clave), v = IX.vista(sel, k);
    ficha = `<div class="ix-ficha">${figHtml(sel, k, true)}<h3>${v.titulo}</h3>${k ? `<div class="ix-rareza" style="color:${DS.COLOR_RAREZA[sel.rareza]}">✦ ${sel.rareza} ✦</div>` : '<div class="ix-rareza apag">✦ sin descubrir ✦</div>'}${v.sub ? `<div class="ix-sub">${v.sub}</div>` : ''}<p class="ix-desc">${v.desc}</p>${v.datos.length ? `<ul class="ix-datos">${v.datos.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<p class="ix-nota">${cap.vacio}</p>`}</div>`;
  }
  $('libro-cuerpo').innerHTML = `
    <div class="ix-tabs">${tabs}</div>
    <div class="ix-libro ${est.detalle ? 'ver-ficha' : ''}">
      <section class="ix-pag izq">
        <header><h2>${cap.icono} ${cap.nombre}</h2><span class="ix-cuenta">${nPag === enPag.length ? 'Página completa' : `${nPag} de ${enPag.length} en esta página`}</span></header>
        <div class="ix-barra"><i style="width:${enPag.length ? (nPag / enPag.length) * 100 : 0}%"></i></div>
        <div class="ix-grid">${cards}</div>
        <footer><button class="ix-flip" data-flip="-1" ${est.pag === 0 ? 'disabled' : ''}>◀</button><span>Página ${est.pag + 1} de ${paginas}</span><button class="ix-flip" data-flip="1" ${est.pag >= paginas - 1 ? 'disabled' : ''}>▶</button></footer>
      </section>
      <div class="ix-lomo"></div>
      <section class="ix-pag der">${esMovil() ? '<button class="ix-volver" data-volver="1">◀ Índice</button>' : ''}${ficha}<div class="ix-total">Llevas ${tot.conocidas} descubiertas${pr.conocidas ? `, ${pr.conocidas} en ${cap.nombre}` : ''}${ctx.sellos ? `<br><small>${ctx.sellos()}</small>` : ''}</div></section>
    </div>`;
}

/** Conecta los clics del libro (una sola vez). */
export function iniciarLibro(c: ContextoLibro) {
  ctx = c;
  $('b-cerrar-libro').onclick = () => { cerrarLibro(); c.sonar('menu-cerrar'); };
  $('libro-cuerpo').addEventListener('click', (ev) => {
    const t = ev.target as HTMLElement;
    const tab = t.closest<HTMLElement>('[data-cap]'), card = t.closest<HTMLElement>('[data-id]'), fl = t.closest<HTMLElement>('[data-flip]'), vo = t.closest<HTMLElement>('[data-volver]');
    if (tab) { est.cap = tab.dataset.cap as IX.Capitulo; est.pag = primera(); est.sel = ''; est.detalle = false; c.sonar('clic'); }
    else if (card) { est.sel = card.dataset.id!; est.detalle = true; c.sonar('clic'); }
    else if (fl) { est.pag += Number(fl.dataset.flip); c.sonar('clic'); }
    else if (vo) { est.detalle = false; }
    else return;
    pintar();
  });
}
