// v0.99.414: cambia el contenido de un menú tocando SOLO lo que ha cambiado (sin borrarlo y volverlo a hacer). Así no
// parpadea, no pierde el sitio por el que ibas bajando ni lo que estabas escribiendo, y las animaciones no vuelven a empezar.
// Solo para menús cuyos clics se escuchan desde fuera (data-…): los elementos se reutilizan.
export function morfo(raiz: Element, html: string) {
  const t = document.createElement('template'); t.innerHTML = html; hijos(raiz, t.content);
}
const clave = (n: Node) => (n instanceof Element ? n.id || n.getAttribute('data-k') || '' : '');
const casa = (a: Node, b: Node) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && clave(a) === clave(b);
function hijos(de: Node, a: Node) {
  let v = de.firstChild;
  for (let n = a.firstChild; n;) {
    const sig = n.nextSibling;
    if (v && !casa(v, n) && clave(n)) { let q: ChildNode | null = v; while (q && !casa(q, n)) q = q.nextSibling; if (q) while (v !== q) { const s: ChildNode | null = v!.nextSibling; v!.remove(); v = s; } }
    if (!v) de.appendChild(n);
    else if (!casa(v, n)) { const s: ChildNode | null = v.nextSibling; (v as ChildNode).replaceWith(n); v = s; }
    else { const s: ChildNode | null = v.nextSibling; igualar(v, n); v = s; }
    n = sig;
  }
  while (v) { const s: ChildNode | null = v.nextSibling; v.remove(); v = s; }
}
function igualar(v: Node, n: Node) {
  if (!(v instanceof Element) || !(n instanceof Element)) { if (v.nodeValue !== n.nodeValue) v.nodeValue = n.nodeValue; return; }
  if (v.isEqualNode(n) && !(v instanceof HTMLInputElement)) return;
  if (v instanceof HTMLCanvasElement) { v.replaceWith(n); return; }
  for (const at of [...v.attributes]) if (!n.hasAttribute(at.name) && !(v instanceof HTMLDetailsElement && at.name === 'open')) v.removeAttribute(at.name);
  for (const at of [...n.attributes]) if (v.getAttribute(at.name) !== at.value) v.setAttribute(at.name, at.value);
  if (v instanceof HTMLInputElement && n instanceof HTMLInputElement) { if (v !== document.activeElement) v.value = n.value; v.checked = n.checked; return; }
  hijos(v, n);
}
