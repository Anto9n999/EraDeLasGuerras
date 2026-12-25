/** v0.99.415: MENÚS POR APARTADOS (pedido del usuario: «subdividir en carpetas… que no se vea estéticamente carpetas, sino con iconos»).
 *  A la izquierda, los apartados con su icono, su nombre y un dato corto; a la derecha, solo el apartado elegido. Función pura: devuelve el HTML. */
export interface Apartado { id: string; ico: string; nombre: string; /** dato corto debajo del nombre */ dato?: string; /** punto rojo: hay algo que mirar */ ojo?: boolean; /** letrero que agrupa varios seguidos (solo en el ordenador) */ grupo?: string; html: () => string }
export function apartados(menu: string, l: Apartado[], elegido: string): string {
  const s = l.find((a) => a.id === elegido) ?? l[0];
  return `<div class="apartados"><nav>${l.map((a, i) => `${a.grupo && a.grupo !== l[i - 1]?.grupo ? `<h6>${a.grupo}</h6>` : ''}<button class="apt${a === s ? ' sel' : ''}" data-apt="${menu}:${a.id}"><img src="${a.ico}" alt=""><span><b>${a.nombre}</b>${a.dato ? `<small>${a.dato}</small>` : ''}</span>${a.ojo ? '<i></i>' : ''}</button>`).join('')}</nav><section>${s.html()}</section></div>`;
}
/** apartado que se ha pulsado en ese menú (null si no se pulsó ninguno) */
export function pulsado(menu: string, t: HTMLElement): string | null { const b = t.closest<HTMLElement>('[data-apt]'), [m, id] = b?.dataset.apt?.split(':') ?? []; return m === menu ? id : null; }
