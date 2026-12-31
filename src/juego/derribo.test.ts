import { expect, it } from 'vitest';
import * as E from './economia';
import * as DRB from './derribo';
it('H103: dejar una mejora devuelve todo si no han empezado; a medias, lo que falta por llevar y la mitad del resto', () => {
  const c = E.costeMejora('almacen', 1), b = { tipo: 'almacen' as const, nivel: 2, obra: 30, obraTotal: 30, falta: E.materiales(c) };
  expect(DRB.dejarMejora(b)).toEqual(c); expect(DRB.dejarMejora({ ...b, falta: undefined })).toEqual(Object.fromEntries(Object.entries(c).map(([r, v]) => [r, Math.floor(v! / 2)])));
  const m = DRB.dejarMejora({ ...b, falta: { madera: c.madera } }); expect(m.madera).toBe(c.madera); expect(m.piedra).toBe(Math.floor(c.piedra! / 2));
  for (const t of E.ORDEN_ED) for (const [r, v] of Object.entries(DRB.dejarMejora({ tipo: t, nivel: 3, obra: 1, obraTotal: 9 }))) expect(v).toBeLessThanOrEqual(E.costeMejora(t, 2)[r as E.Recurso]!);
});
it('levantar tras una horda y derribar a media obra devuelve la mitad de lo pagado ahora, nunca más', () => {
  for (const t of E.ORDEN_ED) for (const nivel of [1, 3, 5]) {
    const levanta = nivel > 1 ? E.costeMejora(t, nivel - 1) : { ...E.DEF[t].coste }, b = { tipo: t, nivel, obra: 5, levanta };
    for (const r of E.RECURSOS) expect(DRB.devuelve(b)[r] ?? 0).toBe(Math.floor((levanta[r] ?? 0) / 2));
    expect(DRB.devuelve({ ...b, obra: 0 })).toEqual(DRB.devuelve({ tipo: t, nivel, obra: 0 })); expect(DRB.devuelve({ ...b, enMejora: true })).toEqual(DRB.devuelve({ tipo: t, nivel, obra: 0 }));
  }
});
