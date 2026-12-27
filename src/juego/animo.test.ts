import { describe, expect, it } from 'vitest';
import * as AN from './animo';
import * as CAL from './calamidades';
import * as E from './economia';
import * as EM from './emergencias';
import * as PB from './pueblo';
import * as SO from './sociedad';
const ed = (tipo: E.TipoEd, i: number, nivel = 1): E.Edificio => ({ id: i + 1, tipo, x: i * 3, y: 0, nivel, obra: 0, factor: 1 }) as E.Edificio;
const ciudad = (tipos: [E.TipoEd, number?][], x: Partial<E.Economia> = {}) => { const e = E.nuevaEconomia(); e.edificios = tipos.map(([t, n], i) => ed(t, i, n)); Object.assign(e, x); return e; };
const suma = (d: AN.Desglose) => [...d.suma, ...d.resta].reduce((a, x) => a + x.v, 0);
const CASOS: Record<string, () => E.Economia> = {
  vacia: () => ciudad([]),
  contenta: () => ciudad([['templo', 3], ['parque', 2], ['plaza', 3], ['teatro', 2], ['taberna', 1], ['casa', 1], ['casa', 1]], { era: 2 } as never),
  humo: () => ciudad([['forja', 3], ['aceria', 2], ['casa', 1], ['banos', 2]], { era: 4 } as never),
  fatal: () => ciudad([['fabrica_locomotoras', 3], ['laminadora', 3], ['bloque_pisos', 2], ['altar_sacrificio', 1]], { era: 4 } as never),
  decimales: () => ciudad([['parque', 1], ['plaza', 1], ['taberna', 1], ['templo', 1], ['forja', 3], ['aceria', 3]], { era: 3 } as never),
};
describe('COM-02: el ánimo, causa a causa', () => {
  for (const [nombre, hacer] of Object.entries(CASOS)) it(`${nombre}: la lista suma justo lo que sale arriba, también con lo que añade la partida`, () => {
    for (const pob of [0, 40, 90]) for (const extra of [false, true]) {
      const e = hacer(); e.poblacion = pob; E.vaciarAnimo(e);
      if (extra) {
        const s = (c: string, v: number, ir?: string) => E.sumarAnimo(e, c, v, ir); for (const c of SO.causas(SO.nuevaSociedad(), e)) s(c.texto, c.valor, c.ir);
        PB.animo({ ...PB.nuevo(), manif: true }, 3, s); const em = EM.nuevasEmergencias(); em.crimen = 47; em.enfermos = 0.21; EM.efectos(em, s); s('Medio punto', 0.5);
      }
      const d = AN.desgloseAnimo(e); expect(d.total).toBe(E.felicidad(e)); expect(Math.max(0, Math.min(100, suma(d)))).toBe(d.total); expect(suma(d) + d.tope).toBe(d.total);
      expect(d.suma[0]).toMatchObject({ nombre: 'Punto de partida', v: 80 }); expect([...d.suma, ...d.resta].some((x) => x.nombre === 'Otras cosas')).toBe(false);
      const corto = AN.enCorto(d, 2).split('\n').slice(0, -1).reduce((a, t) => a + Number(t.split('  ')[0].replace('−', '-')), 0); expect(corto).toBe(d.total);
    }
  });
  it('un ajuste que nadie ha explicado se ve como «Otras cosas», no se esconde', () => { const e = ciudad([]); e.ajusteAnimo = -7; expect(AN.desgloseAnimo(e).resta).toEqual([{ nombre: 'Otras cosas', v: -7 }]); });
  it('las causas malas que tienen arreglo dicen dónde, y es un edificio que existe', () => {
    const e = ciudad([['forja', 2], ['aceria', 3], ['banos', 1]], { era: 4 } as never); e.poblacion = 60; e.rec.comida = 0; e.rec.carbon = 0; E.vaciarAnimo(e); for (const c of SO.causas(SO.nuevaSociedad(), e)) E.sumarAnimo(e, c.texto, c.valor, c.ir);
    const r = AN.desgloseAnimo(e).resta; expect(r.find((x) => x.nombre === 'Humo de los talleres')!.ir).toBe('ver:aceria'); expect(r.find((x) => /hambre/.test(x.nombre))!.ir).toBe('haz:granja'); expect(r.find((x) => /Falta agua/.test(x.nombre))!.ir).toBe('haz:fuente');
    for (const x of r) { expect(x.ir, x.nombre).toBeTruthy(); const [que, id] = x.ir!.split(':'); if (que !== 'ap') expect(E.DEF[id as E.TipoEd], x.ir).toBeTruthy(); }
  });
  it('lo que apuntan las calamidades es lo mismo que devuelven', () => {
    const k = CAL.nuevasCalamidades(); k.basura = 70; k.mendigos = 9; let t = 0;
    const a = CAL.efectos(k, { niv: {}, poblacion: 60, felicidad: 50, crimen: 0, policia: 0, oro: 1, era: 4, invierno: true, casas: 12 } as never, 0, (_c, v) => { t += v; }); expect(t).toBe(a.animo); expect(t).toBeLessThan(-8);
  });
});
