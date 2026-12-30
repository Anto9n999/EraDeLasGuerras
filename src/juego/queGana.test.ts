import { describe, expect, it } from 'vitest';
import * as C from './combate';
import * as K from './caminos';
import * as E from './economia';
import { coma } from './numeros';
import { produccionDe } from './produccionFicha';
import * as QG from './queGana';
const castillo = { x: 10, y: 10, nivel: 3 } as E.Ciudad;
const ed = (tipo: E.TipoEd, id: number, x: Partial<E.Edificio> = {}): E.Edificio => ({ id, tipo, x: 10 + id, y: 14, nivel: 1, obra: 0, factor: 1, asig: E.puestos({ tipo, nivel: 1 } as E.Edificio), ...(tipo === 'mina_yac' ? { yac: { kind: 'hierro', riq: 1, x: 1, y: 1 } } : {}), ...x }) as E.Edificio;
const ciudad = (b: E.Edificio, era = 3, pob = 60) => { const e = E.nuevaEconomia(); e.era = era; e.poblacion = pob; for (const r of E.RECURSOS) e.rec[r] = 200; e.edificios = [b, ed('casa', 50, { nivel: 3 }), ed('granja', 51)]; return e; };
/** mejora de verdad: sube el nivel, acaba la obra y los vecinos libres llenan los puestos */
const subir = (e: E.Economia, b: E.Edificio) => { b.nivel++; b.obra = 0; E.asignar(e, b.id, 99); };
const TODOS = (Object.keys(E.DEF) as E.TipoEd[]).filter((t) => E.nivelMax(t, 5) > 1);
describe('COM-03: qué se gana al mejorar', () => {
  it('todos los edificios que se pueden mejorar dicen algo, y sin tocar la ciudad', () => {
    for (const t of TODOS) for (const era of [1, 3, 5]) for (const nivel of [1, 2]) {
      const b = ed(t, 1, { nivel }), e = ciudad(b, era), antes = JSON.stringify(e), g = QG.queGana(e, castillo, b);
      expect(g.lineas.length + g.avisos.length, t).toBeGreaterThan(0); expect(JSON.stringify(e)).toBe(antes);
      for (const l of g.lineas) { expect(l.antes + l.despues, `${t}: ${l.nombre}`).not.toMatch(/NaN|undefined|Infinity/); expect(l.antes).not.toBe(l.despues); }
    }
  });
  it('lo prometido es lo que hay después de mejorar, en todos', () => {
    for (const t of TODOS) for (const pob of [8, 200]) {
      const b = ed(t, 1), e = ciudad(b, 4, pob), d = QG.mejorada(e, b), dicho = QG.medidas(d.e, castillo, d.b); subir(e, b);
      expect(QG.medidas(e, castillo, b), t).toEqual(dicho);
    }
  });
  it('y coincide con lo que enseña la ficha: producción, vivienda, almacén, trabajadores y daño', () => {
    for (const t of TODOS) {
      const b = ed(t, 1), e = ciudad(b, 3, 200), g = QG.queGana(e, castillo, b), l = (n: string) => g.lineas.find((x) => x.nombre === n)?.despues; subir(e, b);
      const p = produccionDe(e, castillo, b); if (p && t !== 'fabrica') expect(l(E.NOMBRE_RECURSO[p.r]), t).toBe(coma(p.v, 1));
      if (E.DEF[t].vivienda && t !== 'bloque_pisos') expect(l('Caben'), t).toBe(String(E.DEF[t].vivienda! * 2));
      if (E.DEF[t].almacen) expect(l('Almacén'), t).toBe('+' + Math.round(E.cabeAlmacen(b, 3)));
      if (E.puestos(b) !== E.puestos({ ...b, nivel: 1 })) expect(l('Trabajadores'), t).toBe(String(E.puestos(b)));
      if (t === 'torre' || t === 'canon') expect(l('Daño'), t).toBe(String(Math.round(C.danoDefensa(t, 2, 3) * E.bonoAtaque(e))));
    }
  });
  it('avisa de lo que hace que ahora no sirva', () => {
    const av = (b: E.Edificio, pob = 200, x?: (e: E.Economia) => void) => { const e = ciudad(b, 2, pob); x?.(e); return QG.queGana(e, castillo, b).avisos.join(' '); };
    expect(av(ed('aserradero', 1))).toBe('');
    expect(av(ed('aserradero', 1, { vial: K.CASTIGO_AISLADO }))).toContain('Primero ponle calle: hoy rinde la mitad.');
    expect(av(ed('aserradero', 1), 200, (e) => { e.rec.madera = 1e6; })).toContain('El almacén de madera está lleno');
    expect(av(ed('aserradero', 1), 5)).toContain('Faltan vecinos libres: se quedarían 2 puestos vacíos y rendiría menos que ahora.');
    expect(av(ed('aserradero', 1, { tope: 3 }))).toContain('límite de 3 trabajadores');
    expect(av(ed('cuartel', 1))).toContain('no crece con el nivel'); expect(av(ed('ahumadero', 1))).not.toContain('no crece');
  });
});
