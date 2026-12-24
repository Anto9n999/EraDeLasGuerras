// EFECTOS DE COMBATE, los encargos: cada dibujo se pide con su nombre y sus datos (nada de funciones), para poder mandarlo a otro
// hilo (hilo.ts). Lo usan el hilo aparte, el motor cuando no hay hilo y los tests.
import * as F from './formas';
import * as T from './tablas';
import { Trama } from './trama';

const rumbo = (V: F.Vista, a: number): [number, number] => { const c = Math.cos(a), s = Math.sin(a), X = V.ux * c + V.vx * s, Y = V.uy * c + V.vy * s, n = Math.hypot(X, Y) || 1; return [X / n, Y / n]; };
/** p = momento (0..1), i = número de fotograma, V = cómo se ve el suelo; lo demás, los datos de cada uno */
export const OBRAS = {
  tajo: (p: number, i: number, V: F.Vista, a: F.Tajo) => F.tajo(V, a, p, i),
  especial: (p: number, i: number, V: F.Vista, que: T.Especial, dir: number, al: number, R: T.Rampa) => F.especial(que, V, dir, al, p, i, R),
  impacto: (p: number, i: number, _V: F.Vista, mat: T.Materia, S: number, fu: number, crit: boolean, s: number, a: number, G?: T.Rampa) => F.impacto(mat, p, i, S, fu, crit, s, Math.cos(a), Math.sin(a), G),
  remate: (p: number, i: number, _V: F.Vista, que: T.Remate, el: T.Elem, S: number, k: number, s: number, a: number) => F.remate(que, T.RAMPA[el], p, i, S, k, s, Math.cos(a), Math.sin(a)),
  cifra: (p: number, _i: number, _V: F.Vista, n: string) => F.cifra(n, p),
  muerteJefe: (p: number, i: number, _V: F.Vista, S: number, R: T.Rampa, mat: T.Materia, s: number) => F.muerteJefe(p, i, S, R, mat, s),
  muerte: (p: number, i: number, _V: F.Vista, S: number, R: T.Rampa, mat: T.Materia, s: number) => F.muerte(p, i, S, R, mat, s),
  gesto: (p: number, i: number, V: F.Vista, que: T.Gesto, a: number) => { const [x, y] = rumbo(V, a); return F.gesto(que, p, i, x, y, T.RAMPA[T.GESTO[que]], V); },
  boca: (p: number, _i: number, _V: F.Vista, que: string, a: number, R: T.Rampa, cal: number) => { const t = new Trama(-24, -24, 24, 24); F.boca(t, que, 0, 0, Math.cos(a), Math.sin(a), p, R, R, cal); return t.contorno(0xff1c1018); },
  llegada: (p: number, i: number, V: F.Vista, que: Parameters<typeof F.llegada>[0], S: number, R: T.Rampa, s: number) => F.llegada(que, p, i, S, R, s, V),
  pinchos: (p: number, i: number, V: F.Vista, r: number, s: number) => F.pinchos(V, r, p, i, s),
  garra: (p: number, i: number, V: F.Vista, que: T.Garra, a: number, el: T.Elem, ta: number) => { const [x, y] = rumbo(V, a); return F.garra(que, p, i, x, y, T.RAMPA[el], ta, V); },
  golpazo: (p: number, i: number, V: F.Vista, que: T.Golpazo, r: number, R: T.Rampa, s: number, d: number) => F.golpazo(que, V, r, p, i, R, s, d),
  aura: (_p: number, i: number, _V: F.Vista, que: string, S: number, W: number, el: T.Elem) => F.aura(que, i, S, W, T.RAMPA[el]),
  aviso: (p: number, i: number, V: F.Vista, r: number, el: T.Elem) => F.aviso(V, r, p, i, T.RAMPA[el]),
  union: (p: number, i: number, _V: F.Vista, que: 'rayo' | 'haz' | 'lengua' | 'cadena', x: number, y: number, R: T.Rampa, cal: number) => F.union(que, x, y, p, i, R, cal),
  proyectil: (_p: number, i: number, _V: F.Vista, que: T.Proy, a: number, R: T.Rampa, cal: number) => F.proyectil(que, Math.cos(a), Math.sin(a), i, R, cal),
};
type Datos<X> = X extends (p: number, i: number, V: F.Vista, ...a: infer A) => Trama ? A : never;
export type Obra = { [K in keyof typeof OBRAS]: [que: K, ...datos: Datos<(typeof OBRAS)[K]>] }[keyof typeof OBRAS];
export interface Encargo { k: string; o: Obra; p: number; i: number; V: F.Vista }
/** hace el dibujo, ya sin márgenes vacíos */
export function hace(e: Encargo): Trama { const [que, ...a] = e.o; return (OBRAS[que] as (p: number, i: number, V: F.Vista, ...a: unknown[]) => Trama)(e.p, e.i, e.V, ...a).ajusta(); }
