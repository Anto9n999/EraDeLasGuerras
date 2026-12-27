// COM-02: de dónde sale el ánimo, causa a causa. Lo cuenta la propia `felicidad` de economia.ts (como `tasas` y desglose.ts con
// los recursos), así que la lista suma siempre lo que se ve arriba. Sin DOM.
import * as E from './economia';
import type { Economia, TipoEd } from './economia';

export interface Linea { nombre: string; /** puntos enteros, con su signo */ v: number; /** cuántos edificios de ese tipo */ n?: number; /** «ver:tipo», «haz:tipo» o «ap:apartado» */ ir?: string }
export interface Desglose { /** el punto de partida y lo que suma, de más a menos */ suma: Linea[]; /** lo que resta, de peor a menos malo */ resta: Linea[]; /** lo que se pierde por pasar de 100 (negativo) o se perdona por bajar de 0 */ tope: number; total: number }

export function desgloseAnimo(e: Economia): Desglose {
  const m = new Map<string, { v: number; ir?: string }>(); let bruto = 0;
  const total = E.felicidad(e, (causa, v, ir) => { bruto += v; const q = m.get(causa); if (q) q.v += v; else m.set(causa, { v, ir }); });
  const l = [...m].map(([causa, q]) => {
    const t = causa.startsWith('ed:') ? causa.slice(3) as TipoEd : null;
    return { causa, real: q.v, v: Math.round(q.v), ir: q.ir, nombre: t ? E.DEF[t].nombre : causa, ...(t ? { n: e.edificios.filter((b) => b.tipo === t && E.activo(b)).length } : {}) };
  });
  const entero = total >= 100 ? Math.max(100, Math.round(bruto)) : total <= 0 ? Math.min(0, Math.round(bruto)) : total;
  // en pantalla van números enteros: lo que se descuadra al redondear se lo lleva la causa a la que menos se le nota
  for (let falta = entero - l.reduce((a, x) => a + x.v, 0); falta && l.length; falta -= Math.sign(falta)) { const s = Math.sign(falta); l.sort((a, b) => s * ((b.real - b.v) - (a.real - a.v)))[0].v += s; }
  const linea = ({ nombre, v, n, ir }: (typeof l)[number]): Linea => ({ nombre, v, ...(n ? { n } : {}), ...(ir ? { ir } : {}) }), base = (x: { causa: string }) => +(x.causa === 'Punto de partida');
  return {
    suma: l.filter((x) => x.v > 0).sort((a, b) => base(b) - base(a) || b.v - a.v).map(linea),
    resta: l.filter((x) => x.v < 0).sort((a, b) => a.v - b.v).map(linea),
    tope: total - entero, total,
  };
}
export const signo = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
/** El aviso del tope, si lo hay. */
export const textoTope = (d: Desglose) => (d.tope < 0 ? 'Lo que pasa de 100 no cuenta' : d.tope > 0 ? 'No puede bajar de 0' : '');
/** En corto, para el cartel que sale al pasar el ratón: lo que más pesa de cada lado y el resto junto, sin dejar de sumar el total. */
export function enCorto(d: Desglose, cuantas = 5): string {
  const parte = (l: Linea[], otras: string) => [...l.slice(0, cuantas), ...(l.length > cuantas ? [{ nombre: otras, v: l.slice(cuantas).reduce((a, x) => a + x.v, 0) } as Linea] : [])];
  return [...parte(d.suma, 'otras cosas buenas'), ...parte(d.resta, 'otras cosas malas'), ...(d.tope ? [{ nombre: textoTope(d).toLowerCase(), v: d.tope }] : [])].map((x) => `${signo(x.v)}  ${x.nombre}${x.n && x.n > 1 ? ` (${x.n})` : ''}`).join('\n') + `\n=  ${d.total} de ánimo`;
}
