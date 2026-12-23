/** Ningún panel debe ser un muro de texto: si un menú no cabe, los apartados (un título y lo que lleva debajo) que empiezan más allá de la
 *  primera pantalla se quedan en su título y se abren al tocarlos. Lo de arriba no se pliega nunca. Se trabaja sobre el HTML ya puesto.
 *  `abiertas` recuerda cuáles abrió el jugador; `antes`, la decisión de cada apartado, para que no cambie mientras se usa el menú. */
const antes = new Map<string, boolean>();
export const MARGEN = 1.35; // hasta 1,35 pantallas no merece la pena plegar nada
export function plegarSecciones(caja: HTMLElement | null, menu: string, abiertas: Set<string>) {
  if (!caja || !caja.clientHeight) return;
  const alto = caja.clientHeight, largo = caja.scrollHeight > alto * MARGEN, tam = `${menu}|${innerWidth}x${Math.round(innerHeight / 60)}|`, arriba = caja.getBoundingClientRect().top - caja.scrollTop;
  const tit = [...caja.children].filter((e): e is HTMLElement => /^H[34]$/.test(e.tagName)).slice(1), pos = tit.map((h) => h.getBoundingClientRect().top - arriba);
  tit.forEach((h, i) => {
    const nombre = (h.textContent ?? '').replace(/[\d.,/()%+·]+/g, '').replace(/\s+/g, ' ').trim(), k = `sec:${menu}:${nombre.slice(0, 32)}`;
    if (!antes.has(tam + k) && largo) antes.set(tam + k, pos[i] > alto * 0.8);
    if (!antes.get(tam + k)) return;
    const d = document.createElement('details'), s = document.createElement('summary'), dentro: Node[] = [];
    for (let n = h.nextSibling; n && !(n instanceof HTMLElement && (/^H[34R]$/.test(n.tagName) || n.matches('details.plegable:not(.mas), .acciones:last-child'))); n = n.nextSibling) dentro.push(n);
    if (!dentro.some((n) => n.textContent?.trim() || n instanceof HTMLElement)) return;
    d.className = 'plegable'; d.dataset.k = k; d.open = abiertas.has(k); s.className = 'tec-titulo'; s.append(...h.childNodes);
    if (dentro.some((n) => n instanceof HTMLElement && n.querySelector('button.primario:enabled'))) { const p = document.createElement('i'); p.className = 'pl-ya'; p.title = 'Hay algo que puedes hacer'; s.append(p); }
    h.replaceWith(d); d.append(s, ...dentro);
  });
}
