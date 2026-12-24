/** «Tu ciudad pide»: las tarjetas de quien pide algo (una abierta, las demás plegadas en una línea) y los problemas en casillas.
 *  Funciones puras: devuelven HTML; el aspecto está en src/hud.css. */
export interface Tarjeta { id: string; /** signo con dibujo propio, o <img> */ ico: string; nombre: string; /** tiempo que queda, escrito */ reloj?: string; /** lo que queda del plazo, de 0 a 1 */ f?: number; prisa?: boolean; nueva?: boolean; cuerpo: string; pie: string }
/** La que se enseña abierta: la que eligió el jugador si sigue ahí; si no, la primera con prisa; si no, la primera. */
export function abiertaDe(l: Tarjeta[], elegida: string | null): string | null {
  return (l.find((t) => t.id === elegida) ?? l.find((t) => t.prisa) ?? l[0])?.id ?? null;
}
export const tarjeta = (t: Tarjeta, abierta: boolean) => `<div class="peticion${abierta ? ' abierta' : ''}${t.prisa ? ' prisa' : ''}${t.nueva ? ' nueva' : ''}"><button type="button" class="pt-cab" data-pet="${t.id}" aria-expanded="${abierta}"><span class="pt-ico">${t.ico}</span><b>${t.nombre}</b>${t.reloj ? `<span class="pt-reloj">${t.reloj}</span>` : ''}</button>` +
  (t.f === undefined ? '' : `<i class="barra"><i style="width:${Math.round(Math.max(0, Math.min(1, t.f)) * 100)}%"></i></i>`) +
  (abierta ? `<div class="pt-cuerpo">${t.cuerpo}</div><div class="pt-pie">${t.pie}</div>` : '') + '</div>';
export const tarjetas = (l: Tarjeta[], elegida: string | null) => { const a = abiertaDe(l, elegida); return l.map((t) => tarjeta(t, t.id === a)).join(''); };
/** «coste → premio», con dibujos */
export const trueque = (da: string, recibe: string) => `<div class="pt-trueque"><span>${da}</span><em>▶</em><span class="gana">${recibe}</span></div>`;
/** el número con el que empieza el texto («28 vecinos sin casa» → 28), para la esquina de la casilla */
export const cifra = (texto: string) => /^(\d+)\s/.exec(texto)?.[1];
/** Un problema (o algo que va bien) en una casilla: marco rojo, amarillo o apagado */
export const casillaBal = (d: { id: string; icono: string; nivel: string; texto: string }, sel: boolean) => { const n = d.nivel === 'bien' ? undefined : cifra(d.texto); return `<button type="button" class="bq ${d.nivel}${sel ? ' sel' : ''}" data-bal="${d.id}" title="${d.texto.replace(/"/g, '&quot;')}"><span>${d.icono}</span>${n ? `<b>${n}</b>` : ''}</button>`; };
