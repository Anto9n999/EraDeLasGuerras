// La interfaz escribe sus datos muchas veces por segundo aunque no hayan cambiado, y cada escritura obliga al navegador
// a recalcular estilos (con las reglas :has de interfaz.css, los de la página entera). Aquí se saltan las que no cambian nada:
//  - textContent igual al que hay: no se toca; si solo cambia el texto, se cambia el que hay en vez de quitarlo y poner otro.
//  - hidden y title iguales: no se tocan.

/** Cambia el texto de un nodo solo si hace falta. Devuelve false si tiene que hacerse por el camino normal. */
export function ponerTexto(n: { firstChild: { nodeType: number; nextSibling: unknown; data?: string } | null }, v: string): boolean {
  const t = n.firstChild;
  if (!t) return v === '';
  if (t.nodeType !== 3 || t.nextSibling || v === '') return false; // con hijos de verdad (iconos, etiquetas) o vaciar: lo de siempre
  if (t.data !== v) t.data = v;
  return true;
}
let hecho = false;
export function aquietarDom() {
  if (hecho || typeof Node === 'undefined') return; hecho = true;
  const tc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent')!;
  Object.defineProperty(Element.prototype, 'textContent', { configurable: true, enumerable: true, get: tc.get, set(this: Element, v: unknown) {
    const s = v === null || v === undefined ? '' : String(v); if (!ponerTexto(this as never, s)) tc.set!.call(this, s);
  } });
  for (const [k, atr] of [['hidden', 'hidden'], ['title', 'title']] as const) {
    const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, k); if (!d?.set) continue;
    Object.defineProperty(HTMLElement.prototype, k, { ...d, set(this: HTMLElement, v: unknown) {
      const a = this.getAttribute(atr); if (k === 'hidden' ? (v === true && a === '') || (v === false && a === null) : a !== null && a === String(v)) return; d.set!.call(this, v);
    } });
  }
}
