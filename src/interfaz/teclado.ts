/** ¿El campo queda debajo del teclado (o por encima de lo que se ve)? `alto` es el alto que se ve y `desde` dónde empieza. */
export const campoTapado = (arriba: number, abajo: number, alto: number, desde = 0) => abajo > desde + alto - 6 || arriba < desde;

/** Al salir el teclado del móvil, el campo en el que se escribe se queda a la vista. */
export function vigilarTeclado() {
  const vv = window.visualViewport;
  const mira = () => {
    const c = document.activeElement as HTMLElement | null;
    if (!c?.matches('input:not([type=range]):not([type=checkbox]):not([type=color]):not([type=file]), textarea')) return;
    const r = c.getBoundingClientRect();
    if (campoTapado(r.top, r.bottom, vv?.height ?? innerHeight, vv?.offsetTop ?? 0)) c.scrollIntoView({ block: 'center' });
  };
  let t = 0; const luego = () => { clearTimeout(t); t = window.setTimeout(mira, 120); };
  vv?.addEventListener('resize', luego); window.addEventListener('resize', luego); document.addEventListener('focusin', () => { clearTimeout(t); t = window.setTimeout(mira, 350); });
}
