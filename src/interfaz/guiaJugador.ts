// LA GUÍA DEL JUGADOR (Ayuda, tecla H): un apartado con varias secciones. PARA AÑADIR UNA SECCIÓN: escribe un archivo como lineaTiempoVista.ts
// que exporte un `SeccionGuia` (piezas en guiaPiezas.ts) y apúntalo en SECCIONES, nada más: el botón, el cambio de sección y las fotos salen solos.
//  · Un dibujo de edificio: `imgEd('cuartel', era)`; de tropa: `imgTropa('lancero')`. Se pintan solos al verse (hacerlos todos de golpe daría un tirón).
//  · Botones con `data-ir` (bajar hasta un id) y `data-filtra` (dejar encendidos solo los dibujos con esa clase; otra vez, todos).
//  · Algo que al tocarlo cuente más abajo: cualquier botón con `data-det` hecho con `detalle(...)`.
import { LINEA_TIEMPO } from './lineaTiempoVista';
import { GUIA_EJERCITO, GUIA_TRANSPORTE } from './filasVista';
import { esc, type CtxGuia, type SeccionGuia } from './guiaPiezas';
import './guia.css';

export { type CtxGuia, type SeccionGuia } from './guiaPiezas';
export const SECCIONES: SeccionGuia[] = [LINEA_TIEMPO, GUIA_EJERCITO, GUIA_TRANSPORTE];

/** Clics de la guía. No usa nada de fuera a propósito: la página suelta (scripts/guia-jugador.mjs) se lleva esta misma función copiada. */
export function escuchar(raiz: HTMLElement) {
  raiz.addEventListener('click', (e) => {
    const t = e.target as HTMLElement, b = t.closest<HTMLElement>('[data-det]'), ir = t.closest<HTMLElement>('[data-ir]'), fi = t.closest<HTMLElement>('[data-filtra]'), caja = raiz.querySelector<HTMLElement>('.gj-det')!;
    if (ir) { const q = raiz.querySelector('#' + ir.dataset.ir), er = q?.closest('details'); if (er) er.open = true; q?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    if (fi) { const c = fi.classList.contains('on') ? '' : fi.dataset.filtra!, z = fi.closest('.gj-cuerpo')!; z.querySelectorAll('[data-filtra]').forEach((x) => x.classList.toggle('on', x === fi && !!c)); z.querySelectorAll('.lt-f').forEach((x) => x.classList.toggle('apaga', !!c && !x.classList.contains(c))); }
    if (!b && !t.closest('.gj-det-x')) return;
    raiz.querySelectorAll('[data-det].sel').forEach((x) => x.classList.remove('sel'));
    caja.hidden = !b; if (!b) return;
    b.classList.add('sel');
    const im = caja.querySelector('img')!, de = b.querySelector('img'); im.hidden = !de; if (de) im.src = de.src;
    caja.querySelector('b')!.textContent = b.dataset.det!; caja.querySelector('i')!.textContent = b.dataset.dato!; caja.querySelector('p')!.textContent = b.dataset.texto!;
  });
}
/** el marco: botones de sección, hueco que se desplaza y la explicación de abajo */
export const marco = (cuerpo: string, sel: string) => `${SECCIONES.length > 1 ? `<nav class="gj-secs">${SECCIONES.map((s) => `<button data-gsec="${s.id}" class="${s.id === sel ? 'on' : ''}">${esc(s.nombre)}</button>`).join('')}</nav>` : ''}
  <div class="gj-cuerpo">${cuerpo}</div><div class="gj-det" hidden><img alt=""><div><b></b><i></i><p></p></div><button class="gj-det-x">Cerrar</button></div>`;

let actual = SECCIONES[0].id;
/** Pinta la guía dentro de `el`. `foto` hace el dibujo de una clave («ed:cuartel:2», «tr:lancero», «ve:barco:1»). */
export function pintarGuia(el: HTMLElement, c: CtxGuia, foto: (clave: string) => string) {
  const s = SECCIONES.find((x) => x.id === actual) ?? SECCIONES[0];
  el.innerHTML = marco(s.html(c), s.id);
  if (!el.dataset.listo) { el.dataset.listo = '1'; escuchar(el); el.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-gsec]'); if (b) { actual = b.dataset.gsec!; el.dispatchEvent(new Event('cambio')); } }); }
  // los dibujos, de pocos en pocos y solo los que se ven
  const cola: HTMLImageElement[] = []; let andando = false;
  const sigue = () => { const t0 = performance.now(); while (cola.length && performance.now() - t0 < 8) { const im = cola.shift()!; im.src = foto(im.dataset.foto!); } if (cola.length) requestAnimationFrame(sigue); else andando = false; };
  const ojo = new IntersectionObserver((v) => { for (const x of v) if (x.isIntersecting) { ojo.unobserve(x.target); cola.push(x.target as HTMLImageElement); } if (cola.length && !andando) { andando = true; requestAnimationFrame(sigue); } }, { root: el.querySelector('.gj-cuerpo'), rootMargin: '200px' });
  el.querySelectorAll('img[data-foto]').forEach((i) => ojo.observe(i));
  s.alAbrir?.(el);
}
