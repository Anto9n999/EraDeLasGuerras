/** v0.99.408: LA INTERFAZ DE LA CIUDAD, como en los constructores de ciudades de siempre:
 *  - arriba, UNA línea fina: la ciudad, los recursos, la hora y la próxima horda;
 *  - abajo, UNA barra: a la izquierda lo que se construye (cada categoría abre una tira con sus edificios),
 *    en medio lo que se gobierna (vecinos, tropas, palacio, mundo) y al final el Rey;
 *  - nada se repite. Los botones de siempre siguen existiendo escondidos: esta barra los pulsa. */
export interface BotonCi { id: string; nombre: string; ico: string; tecla?: string; nuevo?: boolean; activo?: boolean; ayuda?: string }
export interface GrupoCi { id: string; nombre: string; ico: string; que: string; botones: BotonCi[]; extra?: string }
export interface ApCi { id: string; nombre: string; ico: string; n: number; ayuda: string; nuevo?: boolean }
export interface VistaCi {
  ciudad: boolean; rey: boolean; nombre: string; sub: string; /** lo que explica la esfera del avance al pasar por encima */ avance?: string; escudo: string;
  recursos: { /** recurso con detalle propio (de dónde sale y en qué se va) */ rec?: string; ico: string; v: string; cap?: number; /** lo que cabe en total (castillo y almacenes) */ max?: number; t: string; mal: boolean; lleno: boolean; ayuda: string }[];
  fecha: string; hora: string; /** velocidad del tiempo (solo en «Un jugador») */ tiempo?: number; fechaAyuda: string; horda: { txt: string; clase: string; ayuda: string; /** H503: por dónde viene, si ya se sabe */ lado?: string } | null; red: { clase: string; ayuda: string };
  calles: { ico: string; activo: boolean } | null; aps: ApCi[]; ap: string | null; grupos: GrupoCi[]; elegir: BotonCi | null; vista: BotonCi | null; saber: BotonCi | null;
}
export interface AccionesCi { ap(id: string): void; calles(): void; boton(id: string): void; velocidad(v: number): void; ciudad(): void; recursos(rec?: string): void; /** el ratón está encima de un recurso (o ha salido) */ sobre(rec: string | null, a: Node | null): void; horda(): void; extra(el: HTMLElement): void; icono(n: string): string; sonido(): void }

let abierto: string | null = null, firmas: Record<string, string> = {}, A: AccionesCi | null = null, ultima: VistaCi | null = null;
const attr = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const pon = (id: string, html: string) => { if (firmas[id] === html) return; firmas[id] = html; document.getElementById(id)!.innerHTML = html; };

export function montar(ac: AccionesCi) {
  A = ac;
  const top = document.createElement('header'); top.id = 'ci-top'; top.dataset.test = 'ci-top';
  top.innerHTML = '<button id="ci-ciudad" title="Ir a tu castillo (Q)"></button><button id="ci-rec" title=""></button><div id="ci-der"></div>';
  const bar = document.createElement('nav'); bar.id = 'ci-barra'; bar.dataset.test = 'ci-barra';
  document.body.append(top, bar); document.body.classList.add('ci');
  new ResizeObserver(() => document.body.style.setProperty('--ci-real', bar.offsetHeight + 'px')).observe(bar); // v0.99.499 (H051): lo que mide de verdad: al salir un botón nuevo, lo del Rey sube con ella
  document.getElementById('ci-ciudad')!.onclick = () => ac.ciudad();
  // v0.99.414: con muchos materiales la fila se desplaza a los lados (rueda, arrastrando o con el dedo)
  { const r = document.getElementById('ci-rec')!; let x0 = 0, s0 = 0, pul = false, movido = false;
    const filo = () => { r.classList.toggle('mas-i', r.scrollLeft > 4); r.classList.toggle('mas-d', r.scrollLeft < r.scrollWidth - r.clientWidth - 4); };
    r.addEventListener('wheel', (e) => { if (r.scrollWidth <= r.clientWidth) return; e.preventDefault(); r.scrollLeft += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY); }, { passive: false });
    r.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; pul = true; movido = false; x0 = e.clientX; s0 = r.scrollLeft; });
    addEventListener('pointermove', (e) => { if (!pul) return; if (Math.abs(e.clientX - x0) > 5) movido = true; if (movido) r.scrollLeft = s0 - (e.clientX - x0); }); addEventListener('pointerup', () => { pul = false; });
    r.addEventListener('scroll', filo); setInterval(filo, 700); const recDe = (e: Event) => (e.target as HTMLElement).closest<HTMLElement>('[data-rec]')?.dataset.rec; r.onclick = (e) => { if (movido) { movido = false; return; } ac.recursos(recDe(e)); };
    r.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && !pul) ac.sobre(recDe(e) ?? null, null); }); r.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') ac.sobre(null, e.relatedTarget as Node | null); }); }
  document.getElementById('ci-der')!.addEventListener('click', (e) => { const w = (e.target as HTMLElement).closest<HTMLElement>('[data-vel]'); if (w) { const v = +w.dataset.vel!, solo = w.classList.contains('activo') && w.parentElement!.querySelectorAll('button').length > 1 && [...w.parentElement!.children].filter((b) => (b as HTMLElement).offsetWidth).length === 1; ac.velocidad(solo ? [1, 2, 4, 0][[0, 1, 2, 4].indexOf(v)] : v); return; } /* en el móvil de pie solo se ve la velocidad puesta: al tocarla pasa a la siguiente */ const b = (e.target as HTMLElement).closest<HTMLElement>('[data-ci],[data-ci-horda]'); if (!b) return; if (b.dataset.ci) ac.boton(b.dataset.ci); else ac.horda(); });
  bar.addEventListener('click', (e) => {
    const t = e.target as HTMLElement, x = t.closest<HTMLElement>('[data-ci-extra],[data-ci],[data-ci-ap],[data-ci-calles],[data-ci-g]'); if (!x) return;
    if (x.dataset.ciG) { abierto = abierto === x.dataset.ciG ? null : x.dataset.ciG; ac.sonido(); if (ultima) pintar(ultima); return; }
    abierto = null;
    if (x.dataset.ciExtra !== undefined) ac.extra(x); else if (x.dataset.ci) ac.boton(x.dataset.ci); else if (x.dataset.ciAp) ac.ap(x.dataset.ciAp); else ac.calles();
    if (ultima) pintar(ultima);
  });
  document.addEventListener('pointerdown', (e) => { if (abierto && !(e.target as HTMLElement).closest('#ci-barra')) { abierto = null; if (ultima) pintar(ultima); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierto) { abierto = null; if (ultima) pintar(ultima); } });
}
/** v0.99.499 (H040): al empezar una pelea, la lista que estuviera abierta se recoge */
export function recoger() { if (!abierto) return; abierto = null; if (ultima) pintar(ultima); }
/** el tope del almacén, corto cuando es muy grande: 850, 12.5k, 120k */
export const cabeCorto = (n: number) => (n < 10000 ? `${n}` : `${Math.floor(n / (n < 1e5 ? 100 : 1000)) / (n < 1e5 ? 10 : 1)}k`);
const boton = (b: BotonCi, clase = '') => `<button class="ci-b ${clase}${b.activo ? ' activo' : ''}${b.nuevo ? ' nuevo' : ''}" data-ci="${b.id}" title="${attr(b.ayuda || b.nombre)}${b.tecla ? ` (${b.tecla})` : ''}"><img src="${b.ico}" alt=""><span>${b.nombre}</span></button>`;
function grupo(g: GrupoCi): string {
  if (g.botones.length === 1 && !g.extra) return boton(g.botones[0]);
  const ab = abierto === g.id;
  return `<div class="ci-g${ab ? ' abierto' : ''}"><button class="ci-b${g.botones.some((b) => b.nuevo) ? ' nuevo' : ''}${ab || g.botones.some((b) => b.activo) ? ' activo' : ''}" data-ci-g="${g.id}"${ab ? '' : ` title="${attr(g.que)}"`}><img src="${g.ico}" alt=""><span>${g.nombre}</span></button>${ab ? `<div class="ci-lista"><h5>${g.nombre}</h5>${g.botones.map((b) => `<button class="ci-f${b.activo ? ' activo' : ''}${b.nuevo ? ' nuevo' : ''}" data-ci="${b.id}" title="${attr(b.ayuda || '')}"><img src="${b.ico}" alt=""><span>${b.nombre}</span>${b.tecla ? `<kbd>${b.tecla}</kbd>` : ''}</button>`).join('')}${g.extra ?? ''}</div>` : ''}</div>`;
}
export function pintar(v: VistaCi) {
  if (!A) return; ultima = v;
  const top = document.getElementById('ci-top')!, bar = document.getElementById('ci-barra')!;
  top.classList.toggle('rey', v.rey); bar.classList.toggle('rey', v.rey);
  document.getElementById('ci-ciudad')!.title = v.avance ?? 'Ir a tu castillo (Q)';
  pon('ci-ciudad', v.ciudad ? `<canvas id="orbe" width="20" height="20" aria-hidden="true"></canvas><span><b>${v.nombre}</b><small>${v.sub}</small></span>` : `<img src="${v.escudo}" alt=""><span><b>Sin reino</b><small>Elige dónde vivir</small></span>`);
  const rec = document.getElementById('ci-rec')!; rec.hidden = !v.ciudad;
  if (v.ciudad) pon('ci-rec', v.recursos.map((r) => `<span class="ci-r${r.lleno ? ' lleno' : ''}" ${r.rec ? `data-rec="${r.rec}"` : `title="${attr(r.ayuda)}"`}><img src="${r.ico}" alt=""><b>${r.v}${r.max ? `<span class="ci-max">/${cabeCorto(r.max)}</span>` : ''}</b>${r.t ? `<small class="${r.mal ? 'mal' : ''}">${r.t}</small>` : ''}${r.cap === undefined ? '' : `<i><i style="width:${Math.round(Math.min(1, r.cap) * 50) * 2}%"></i></i>`}</span>`).join(''));
  pon('ci-der', `${v.tiempo === undefined ? '' : `<span class="ci-vel">${[['0', 'M4 2h3v12H4zM9 2h3v12H9z', 'Pausa (Espacio con la vista de ciudad)'], ['1', 'M5 2l8 6-8 6z', 'Velocidad normal'], ['2', 'M2 2l6 6-6 6zM8 2l6 6-6 6z', 'El doble de rápido'], ['4', 'M1 2l5 6-5 6zM6 2l5 6-5 6zM11 2h3v12h-3z', 'Cuatro veces más rápido']].map(([k, d, t]) => `<button data-vel="${k}" class="${v.tiempo === +k ? 'activo' : ''}" title="${t}${v.rey && +k > 1 ? '. Con el Rey a pie el tiempo va siempre normal' : ''}"><svg viewBox="0 0 16 16"><path d="${d}"/></svg></button>`).join('')}</span>`}<span class="ci-hora" title="${attr(v.fechaAyuda)}"><b>${v.hora}</b><small>${v.fecha}</small></span>${v.horda ? `<button class="ci-horda ${v.horda.clase}" data-ci-horda title="${attr(v.horda.ayuda)}"><img src="${A.icono('saurio')}" alt=""><span${v.horda.lado ? ' class="lado"' : ''}>${v.horda.lado ? `Por el ${v.horda.lado}` : 'Horda'}</span><b>${v.horda.txt}</b></button>` : ''}<button class="ci-m" data-ci="b-ayuda" title="Ayuda y teclas (H)"><img src="${A.icono('ayuda')}" alt=""></button><button class="ci-m" data-ci="b-opciones" title="Ajustes (O)"><img src="${A.icono('engranaje')}" alt=""><i class="ci-red ${v.red.clase}" title="${attr(v.red.ayuda)}"></i></button>`);
  let h = '';
  if (!v.ciudad) h = v.elegir ? boton(v.elegir, 'grande') : '';
  else if (v.rey) h = (v.vista ? boton(v.vista, 'cambia') : '') + v.grupos.filter((g) => g.id !== 'ciudad').map(grupo).join('') + (v.saber ? boton(v.saber) : '');
  else {
    h = (v.calles ? `<button class="ci-b${v.calles.activo ? ' activo' : ''}" data-ci-calles data-test="ci-calles" title="Trazar calles, rampas y muelles (K)"><img src="${v.calles.ico}" alt=""><span>Calles</span></button>` : '')
      + v.aps.map((a) => `<button class="ci-b ed${v.ap === a.id ? ' activo' : ''}${a.nuevo ? ' nuevo' : ''}" data-ci-ap="${a.id}" data-test="ap-${a.id}" title="${attr(a.ayuda)}"><img src="${a.ico}" alt=""><span>${a.nombre}</span></button>`).join('')
      + (v.grupos.length || v.saber ? '<hr>' : '') + v.grupos.map(grupo).join('') + (v.saber ? boton(v.saber) : '') + (v.vista ? '<hr>' + boton(v.vista, 'cambia') : '');
  }
  pon('ci-barra', h); bar.hidden = !h;
}
/** dónde está ahora lo que señala el tutorial («#b-mochila» → el botón de la barra, o el grupo que lo guarda) */
export function dondeCi(id: string): string | null {
  const v = ultima; if (!v) return null;
  if (document.querySelector(`#ci-barra [data-ci="${id}"], #ci-der [data-ci="${id}"]`)) return `[data-ci="${id}"]`;
  const g = v.grupos.find((x) => x.botones.some((b) => b.id === id)); return g ? `[data-ci-g="${g.id}"]` : null;
}
