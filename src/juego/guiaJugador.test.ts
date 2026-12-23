import { describe, expect, it } from 'vitest';
import { DEF, type TipoEd } from './economia';
import { DEFU, ENTRENABLES, type TipoU } from './combate';
import { POLAR_EN_RESERVA } from './ascenso';
import { MODULOS, ORDEN_MODULOS } from './modulos';
import { ESPECIES } from './bestias';
import { APARTADOS } from './menuConstruir';
import { ERA_TRAZO } from './caminos';
import { CATALOGO } from './modelos';
import { LOCOS, ORDEN_VAGONES } from './ferrocarril';
import { ORDEN_VAGONES_POLARES } from './trenPolar';
import { ORDEN_BAGAJES } from './bagajes';
import { CONVOYES } from './colonias';
import { NODO_S } from './arbolSaber';
import { cosasDe, llegaEd, type Fila } from './guiaDatos';
import { BESTIAS, CLASES_EJ, EJERCITO } from './guiaMilitar';
import { CLASES_TR, TRANSPORTE } from './guiaTransporte';

const ids = (F: Fila[]) => new Set(cosasDe(F).map((c) => c.id)), EJ = ids([...EJERCITO, ...BESTIAS]), TR = ids(TRANSPORTE);
const faltan = (l: string[], S: Set<string>) => l.filter((x) => !S.has(x));
const deApartado = (a: string, s?: string) => APARTADOS.find((x) => x.id === a)!.subs.filter((x) => !s || x.id === s).flatMap((x) => x.eds);
/** Módulos que no son para la guerra: las facultades de la Universidad. Uno de otro edificio tiene que salir en la guía. */
const CIVILES = new Set(['universidad']);

describe('Guía del Jugador: Ejército', () => {
  it('salen todas las tropas que se pueden entrenar', () => expect(faltan(ENTRENABLES.map((t) => 'tr:' + t), EJ)).toEqual([]));
  it('no hay tropas con precio que no se puedan entrenar (menos las guardadas a propósito), y las guardadas no salen', () => {
    expect((Object.keys(DEFU) as TipoU[]).filter((t) => DEFU[t].coste && !ENTRENABLES.includes(t) && !(POLAR_EN_RESERVA as Set<string>).has(t))).toEqual([]);
    expect([...POLAR_EN_RESERVA].filter((t) => EJ.has('tr:' + t))).toEqual([]);
  });
  it('salen todos los edificios de los apartados Ejército, Defensa y Bestias, y los que dan tropas', () => {
    expect(faltan([...deApartado('ejercito'), ...deApartado('defensa'), ...deApartado('bestias'), ...ENTRENABLES.map((t) => DEFU[t].en ?? 'cuartel')].map((t) => 'ed:' + t), EJ)).toEqual([]);
  });
  it('salen todos los módulos militares y todas las bestias que se capturan', () => {
    expect(faltan(ORDEN_MODULOS.filter((m) => !CIVILES.has(MODULOS[m].ed)).map((m) => 'mo:' + m), EJ)).toEqual([]);
    expect(faltan(ESPECIES.map((s) => 'be:' + s), EJ)).toEqual([]);
  });
  it('ninguna tropa sale antes que su edificio ni que su era, y todas se pueden aprender', () => {
    for (const c of cosasDe(EJERCITO)) if (c.id.startsWith('tr:')) { const t = c.id.slice(3) as TipoU; expect(c.llega.pob, t).toBeGreaterThanOrEqual(llegaEd((DEFU[t].en ?? 'cuartel') as TipoEd).pob); expect(c.llega.era, t).toBeGreaterThanOrEqual(DEFU[t].era ?? 1); expect(NODO_S[c.id], t).toBeTruthy(); }
  });
});

describe('Guía del Jugador: Transporte', () => {
  it('salen todos los trazos, vehículos, barcos mercantes, trenes, vagones y transportes de víveres', () => {
    expect(faltan([...Object.keys(ERA_TRAZO).map((k) => 'vi:' + k), ...CATALOGO.linea.map((m) => 'li:' + m.id), ...CATALOGO.barco.map((m) => 'bm:' + m.id), ...LOCOS.map((m) => 'lo:' + m.id), ...ORDEN_VAGONES.map((v) => 'va:' + v), ...ORDEN_VAGONES_POLARES.map((v) => 'vp:' + v), ...ORDEN_BAGAJES.map((b) => 'bg:' + b)], TR)).toEqual([]);
  });
  it('salen los edificios de transporte del menú', () => expect(faltan([...deApartado('comercio', 'transporte'), 'puerto', 'terminal_carga', 'aeropuerto'].map((t) => 'ed:' + t).filter((x) => x !== 'ed:cochera'), TR)).toEqual([]));
  it('salen los convoyes que se llegan a ver: desde la era en que se puede tener una colonia', () => {
    const e = llegaEd('colonia').era; expect(CONVOYES.map((_, i) => i + 1).filter((i) => TR.has('cv:' + i))).toEqual(CONVOYES.map((_, i) => i + 1).filter((i) => i >= e));
    expect(TR.has('co:' + llegaEd('cochera').era)).toBe(true);
  });
});

describe('las dos secciones', () => {
  it.each([['Ejército', [...EJERCITO, ...BESTIAS], CLASES_EJ], ['Transporte', TRANSPORTE, CLASES_TR]] as const)('%s: ordenada, sin repetir y sin textos rotos', (_n, F, clases) => {
    const c = F.flatMap((f) => f.grupos.flatMap((g) => g.cosas)), veces = c.map((x) => x.id); expect(veces.filter((x, i) => veces.indexOf(x) !== i)).toEqual([]);
    for (const x of cosasDe([...F])) { expect(x.nombre && x.texto, x.id).toBeTruthy(); expect(`${x.nombre} ${x.texto} ${x.pide.join()}`, x.id).not.toMatch(/undefined|NaN|\[object|\p{Extended_Pictographic}/u); expect(clases.some((k) => k.id === x.clase), x.id + ' ' + x.clase).toBe(true); expect(x.texto.length, x.id).toBeLessThan(420); }
    for (const x of c) if (x.foto.startsWith('ed:')) expect(DEF[x.foto.split(':')[1] as TipoEd], x.foto).toBeTruthy();
  });
  it('las filas van por orden de llegada', () => { for (const F of [EJERCITO, TRANSPORTE]) for (let i = 1; i < F.length; i++) expect(F[i].llega.pob >= F[i - 1].llega.pob).toBe(true); });
});
