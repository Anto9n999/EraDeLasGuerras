// v0.99.350 — SONIDOS DE LA INTERFAZ (como en los city builders cuidados: Anno, Frostpunk, Against the Storm).
// Una sola capa para todo el juego, sin tocar cada botón:
// · pasar el ratón por un botón: «tic» muy suave (solo con ratón, y una vez por botón);
// · pulsar: clic; las pestañas suenan a hoja/selección; las pestañas de la barra de mando, a tela;
//   los botones principales (comprar, aceptar), a confirmación; lo que no se puede hacer, a error;
// · abrir y cerrar ventanas, la ficha del edificio y el menú de construir: cuero al abrir, cierre de latón al cerrar.
// Los sonidos son de papel, tela y madera (CC0; recetas en juego/efectos.ts, créditos en public/CREDITOS.txt). `sonar` ya evita que el mismo suene dos veces seguidas.
import * as A from './audio';

const PULSABLE = 'button, .acc, .dk-tab, .ed2, [data-acc], [role="button"], summary, label.op-cuenta';
const PESTANA = '.mc-cat, .mc-sub, .ix-tab, [data-cap], [role="tab"], .pestana, [data-pest], [data-tab]';
const VENTANA = '.dlg, #panel-ed, #menu-construir, .dk-hoja';

let encima: Element | null = null;

/** Qué sonido toca al pulsar este elemento (o null si no es un botón). Exportado para el test. */
export function sonidoDe(el: Element | null): A.Efecto | null {
  if (!el) return null;
  const b = el.closest(`${PULSABLE}, ${PESTANA}, input[type="checkbox"], input[type="radio"], select`);
  if (!b) return null;
  if ((b as HTMLButtonElement).disabled || b.getAttribute('aria-disabled') === 'true') return 'ui-error';
  if (b.matches('input[type="checkbox"], input[type="radio"]')) return 'interruptor';
  if (b.closest('[data-dk]')) return 'ui-tela';
  if (b.matches(PESTANA)) return 'ui-pestana';
  if (b.matches('.primario, .destacada')) return 'ui-confirmar';
  return 'clic';
}

export function montarSonidosUI() {
  document.addEventListener('pointerover', (e) => {
    if ((e as PointerEvent).pointerType !== 'mouse') return;
    const b = (e.target as Element).closest?.(`${PULSABLE}, ${PESTANA}`) ?? null;
    if (b === encima) return;
    encima = b;
    if (b && !(b as HTMLButtonElement).disabled && b.getAttribute('aria-disabled') !== 'true') A.sonar('ui-tick', 1, 45);
  }, { passive: true });
  // los botones desactivados no reciben «click»: el error se oye al apretar
  document.addEventListener('pointerdown', (e) => {
    const s = sonidoDe(e.target as Element);
    if (s === 'ui-error') A.sonar('ui-error', 1, 250);
  }, { capture: true, passive: true });
  document.addEventListener('click', (e) => {
    const s = sonidoDe(e.target as Element);
    if (s && s !== 'ui-error') A.sonar(s, s === 'clic' ? 0.7 : 1, 50);
  }, { capture: true });
  // abrir y cerrar ventanas: se vigila el atributo «hidden» de las ventanas conocidas
  new MutationObserver((cambios) => {
    for (const c of cambios) {
      const el = c.target as HTMLElement;
      if (!el.matches?.(VENTANA)) continue;
      const abierta = !el.hidden, antes = c.oldValue === null;
      if (abierta === antes) continue;
      if (el.matches('.dlg')) A.sonar(abierta ? 'menu-abrir' : 'menu-cerrar', 1, 120);
      else if (el.matches('.dk-hoja')) { if (abierta) A.sonar('ui-tela', 0.8, 120); }
      else A.sonar(abierta ? 'ui-cuero' : 'ui-cierre', 1, 150);
    }
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'], attributeOldValue: true });
}
