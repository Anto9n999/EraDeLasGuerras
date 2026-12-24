import { describe, it, expect } from 'vitest';
import { ponerTexto, ponerHTML } from './domQuieto';
const texto = (d: string) => { let escrituras = 0; const t = { nodeType: 3, nextSibling: null as unknown, get data() { return d; }, set data(v: string) { d = v; escrituras++; } }; return { t, n: () => escrituras }; };
describe('DOM quieto', () => {
  it('el recuadro solo se rehace si cambia', () => {
    let n = 0; const el = { set innerHTML(_v: string) { n++; }, get innerHTML() { return ''; } };
    expect([ponerHTML(el, 'a'), ponerHTML(el, 'a'), ponerHTML(el, 'b')]).toEqual([true, false, true]); expect(n).toBe(2);
  });
  it('no toca el texto si es el mismo y solo cambia el dato si es otro', () => {
    const q = texto('120'), el = { firstChild: q.t };
    expect(ponerTexto(el, '120')).toBe(true); expect(q.n()).toBe(0);
    expect(ponerTexto(el, '121')).toBe(true); expect(q.t.data).toBe('121'); expect(q.n()).toBe(1);
  });
  it('si hay iconos o etiquetas dentro, o hay que vaciar, va por el camino normal', () => {
    const q = texto('a'); q.t.nextSibling = {}; expect(ponerTexto({ firstChild: q.t }, 'b')).toBe(false);
    expect(ponerTexto({ firstChild: { nodeType: 1, nextSibling: null } }, 'b')).toBe(false);
    expect(ponerTexto({ firstChild: texto('a').t }, '')).toBe(false);
    expect(ponerTexto({ firstChild: null }, '')).toBe(true); expect(ponerTexto({ firstChild: null }, 'a')).toBe(false);
  });
});
